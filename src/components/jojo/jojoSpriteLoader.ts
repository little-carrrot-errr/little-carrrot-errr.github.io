/**
 * 高清荒木风多姿态格斗精灵图（2×2 四动作 Sprite Sheet + 原画立绘）加载与实时抠图引擎
 * - 每个角色支持 4 套独立格斗姿态（严格朝右，左移按 scale(-1,1) 自由镜像翻转！）：
 *   [0] idle  (左上): 格斗架势待机 / 防御
 *   [1] run   (右上): 前倾疾跑 / 冲刺
 *   [2] punch (左下): 爆发直拳 / 扫堂 / 替身技挥击
 *   [3] upper (右下): 跃空 / 升龙上勾拳 / 凌空飞踢 / 必杀腾空
 * - 同时加载原画全身+替身立绘，用于释放技能/大招时背后浮现「替身实体召唤」与全屏 Cut-In！
 */

export type SpritePose = 'idle' | 'run' | 'punch' | 'upper';

export interface SingleSpriteFrame {
  canvas: HTMLCanvasElement;
  whiteFlash: HTMLCanvasElement;
  width: number;
  height: number;
  aspect: number;
}

export interface FighterSpriteBundle {
  ready: boolean;
  sprite: HTMLCanvasElement;
  whiteFlash: HTMLCanvasElement;
  rawImg: HTMLImageElement;
  width: number;
  height: number;
  aspect: number;
}

export interface FighterActionSheet {
  ready: boolean;
  poses: Record<SpritePose, SingleSpriteFrame>;
}

const portraitCache = new Map<string, FighterSpriteBundle>();
const portraitLoading = new Set<string>();
const sheetCache = new Map<string, FighterActionSheet>();
const sheetLoading = new Set<string>();

function createSilhouetteCanvas(
  source: HTMLCanvasElement,
  fillStyle: string
): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = source.width;
  c.height = source.height;
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  ctx.drawImage(source, 0, 0);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = fillStyle;
  ctx.fillRect(0, 0, c.width, c.height);
  return c;
}

/** 通用四边 BFS 智能透明抠图 + 白色纸立绘微描边 + 紧致贴地裁切 */
function extractCleanCutoutFromRegion(
  img: HTMLImageElement,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  targetH = 260
): SingleSpriteFrame {
  const scale = targetH / Math.max(1, sh);
  const w = Math.max(1, Math.round(sw * scale));
  const h = targetH;

  const work = document.createElement('canvas');
  work.width = w;
  work.height = h;
  const ctx = work.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    return { canvas: work, whiteFlash: work, width: w, height: h, aspect: w / h };
  }

  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;

  // 采样四角均值作为纸底背景色
  const corners = [
    0,
    (w - 1) * 4,
    ((h - 1) * w) * 4,
    ((h - 1) * w + (w - 1)) * 4,
  ];
  let bgR = 0;
  let bgG = 0;
  let bgB = 0;
  for (const idx of corners) {
    bgR += data[idx];
    bgG += data[idx + 1];
    bgB += data[idx + 2];
  }
  bgR /= 4;
  bgG /= 4;
  bgB /= 4;

  const visited = new Uint8Array(w * h);
  const isBg = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const HARD_TOL = 46;
  const colorDist = (pIdx: number) => {
    const o = pIdx * 4;
    const dr = data[o] - bgR;
    const dg = data[o + 1] - bgG;
    const db = data[o + 2] - bgB;
    return Math.sqrt(dr * dr + dg * dg + db * db);
  };

  const tryEnqueue = (x: number, y: number) => {
    const p = y * w + x;
    if (visited[p]) return;
    visited[p] = 1;
    if (colorDist(p) <= HARD_TOL) {
      isBg[p] = 1;
      queue[tail++] = p;
    }
  };

  for (let x = 0; x < w; x++) {
    tryEnqueue(x, 0);
    tryEnqueue(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    tryEnqueue(0, y);
    tryEnqueue(w - 1, y);
  }

  while (head < tail) {
    const p = queue[head++];
    const x = p % w;
    const y = (p - x) / w;
    if (x > 0) tryEnqueue(x - 1, y);
    if (x < w - 1) tryEnqueue(x + 1, y);
    if (y > 0) tryEnqueue(x, y - 1);
    if (y < h - 1) tryEnqueue(x, y + 1);
  }

  for (let p = 0; p < w * h; p++) {
    if (isBg[p]) {
      data[p * 4 + 3] = 0;
    } else {
      const x = p % w;
      const y = (p - x) / w;
      const nearBg =
        (x > 0 && isBg[p - 1]) ||
        (x < w - 1 && isBg[p + 1]) ||
        (y > 0 && isBg[p - w]) ||
        (y < h - 1 && isBg[p + w]);
      if (nearBg) {
        const d = colorDist(p);
        if (d < HARD_TOL + 24) {
          data[p * 4 + 3] = Math.max(0, Math.min(255, Math.round(((d - HARD_TOL) / 24) * 255)));
        }
      }
    }
  }
  ctx.putImageData(imgData, 0, 0);

  let minX = w;
  let minY = h;
  let maxX = 0;
  let maxY = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 32) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX <= minX || maxY <= minY) {
    minX = 0;
    minY = 0;
    maxX = w - 1;
    maxY = h - 1;
  }

  const pad = 5;
  const cropW = maxX - minX + 1;
  const cropH = maxY - minY + 1;

  const finalCanvas = document.createElement('canvas');
  finalCanvas.width = cropW + pad * 2;
  finalCanvas.height = cropH + pad * 2;
  const fCtx = finalCanvas.getContext('2d');
  if (fCtx) {
    const rim = document.createElement('canvas');
    rim.width = cropW;
    rim.height = cropH;
    const rCtx = rim.getContext('2d');
    if (rCtx) {
      rCtx.drawImage(work, minX, minY, cropW, cropH, 0, 0, cropW, cropH);
      rCtx.globalCompositeOperation = 'source-in';
      rCtx.fillStyle = 'rgba(255, 250, 236, 0.9)';
      rCtx.fillRect(0, 0, cropW, cropH);
      for (const [ox, oy] of [
        [-1.8, 0],
        [1.8, 0],
        [0, -1.8],
        [0, 1.8],
      ]) {
        fCtx.drawImage(rim, pad + ox, pad + oy);
      }
    }
    fCtx.drawImage(work, minX, minY, cropW, cropH, pad, pad, cropW, cropH);
  }

  const whiteFlash = createSilhouetteCanvas(finalCanvas, '#FFFFFF');
  return {
    canvas: finalCanvas,
    whiteFlash,
    width: finalCanvas.width,
    height: finalCanvas.height,
    aspect: finalCanvas.width / Math.max(1, finalCanvas.height),
  };
}

/** 获取单张全身+替身立绘（用于替身召唤虚影与必杀全屏 Cut-In） */
export function getFighterSprite(portraitUrl: string): FighterSpriteBundle | null {
  const cached = portraitCache.get(portraitUrl);
  if (cached) return cached;

  if (!portraitLoading.has(portraitUrl) && typeof window !== 'undefined') {
    portraitLoading.add(portraitUrl);
    const img = new Image();
    img.onload = () => {
      try {
        const frame = extractCleanCutoutFromRegion(
          img,
          0,
          0,
          img.naturalWidth,
          img.naturalHeight,
          290
        );
        portraitCache.set(portraitUrl, {
          ready: true,
          sprite: frame.canvas,
          whiteFlash: frame.whiteFlash,
          rawImg: img,
          width: frame.width,
          height: frame.height,
          aspect: frame.aspect,
        });
      } catch {
        // ignore
      } finally {
        portraitLoading.delete(portraitUrl);
      }
    };
    img.onerror = () => {
      portraitLoading.delete(portraitUrl);
    };
    img.src = portraitUrl;
  }
  return null;
}

/** 获取 2×2 四姿态格斗动作精灵表（待机/疾跑/出拳/升龙跃空） */
export function getFighterActionSheet(sheetUrl: string): FighterActionSheet | null {
  const cached = sheetCache.get(sheetUrl);
  if (cached) return cached;

  if (!sheetLoading.has(sheetUrl) && typeof window !== 'undefined') {
    sheetLoading.add(sheetUrl);
    const img = new Image();
    img.onload = () => {
      try {
        const hw = Math.floor(img.naturalWidth / 2);
        const hh = Math.floor(img.naturalHeight / 2);
        const idle = extractCleanCutoutFromRegion(img, 0, 0, hw, hh, 250);
        const run = extractCleanCutoutFromRegion(img, hw, 0, hw, hh, 250);
        const punch = extractCleanCutoutFromRegion(img, 0, hh, hw, hh, 250);
        const upper = extractCleanCutoutFromRegion(img, hw, hh, hw, hh, 250);
        sheetCache.set(sheetUrl, {
          ready: true,
          poses: { idle, run, punch, upper },
        });
      } catch {
        // ignore
      } finally {
        sheetLoading.delete(sheetUrl);
      }
    };
    img.onerror = () => {
      sheetLoading.delete(sheetUrl);
    };
    img.src = sheetUrl;
  }
  return null;
}

/** 预加载角色的原画立绘与 2×2 四姿态精灵表 */
export function preloadFighterSprites(portraitUrls: string[], sheetUrls: string[] = []) {
  for (const url of portraitUrls) getFighterSprite(url);
  for (const url of sheetUrls) getFighterActionSheet(url);
}
