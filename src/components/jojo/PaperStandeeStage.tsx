import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RotateCw, Sparkles } from 'lucide-react';
import { playJojoSlam } from '../../utils/sound';

export type StandeeStyleId =
  | 'jonathan'
  | 'joseph'
  | 'jotaro'
  | 'polnareff'
  | 'giorno'
  | 'jolyne'
  | 'dio';

export interface StandeeSpec {
  id: StandeeStyleId;
  partNo: string;
  tabLabel: string;
  image: string;
  title: string;
  standName: string;
  sfx: string;
  quote: string;
  auraHex: number;
  badgeColor: string;
}

export const STANDEE_SPECS: StandeeSpec[] = [
  {
    id: 'jonathan',
    partNo: 'PART 01',
    tabLabel: '大乔',
    image: '/art/jojo-araki-jonathan.webp?v=3',
    title: 'PHANTOM BLOOD GENTLEMAN',
    standName: 'SUNLIGHT HAMON',
    sfx: 'メメタァ!!',
    quote: '「人类的赞歌就是勇气的赞歌！以最扎实的 Java/Python 高并发根基守护三地零 P0！」',
    auraHex: 0xf5b700,
    badgeColor: '#1E40AF',
  },
  {
    id: 'joseph',
    partNo: 'PART 02',
    tabLabel: '二乔',
    image: '/art/jojo-araki-joseph.webp?v=3',
    title: 'BATTLE TENDENCY TRICKSTER',
    standName: 'HERMIT ARCHITECT',
    sfx: 'ドドドド!!',
    quote: '「你的下一句话是——『多云沙箱唤醒只要 1.6 秒、三地零 P0 事故，这简历直接约一面！』」',
    auraHex: 0x0fa3b1,
    badgeColor: '#0F766E',
  },
  {
    id: 'jotaro',
    partNo: 'PART 03',
    tabLabel: '承太郎',
    image: '/art/jojo-araki-jotaro.webp?v=3',
    title: 'STARDUST ARCHITECT',
    standName: 'CLOUD PLATINUM',
    sfx: 'オラオラ!!',
    quote: '「やれやれだぜ……你的高并发延迟与死锁，就由我的多云沙箱来欧拉清零！」',
    auraHex: 0x38bdf8,
    badgeColor: '#2635A8',
  },
  {
    id: 'polnareff',
    partNo: 'PART 03',
    tabLabel: '波鲁纳雷夫',
    image: '/art/jojo-araki-polnareff.webp?v=4',
    title: 'SILVER CHARIOT FENCER',
    standName: 'SILVER GATEWAY',
    sfx: 'ブラボー!!',
    quote: '「Bravo! Oh, Bravo!! 卸下盔甲后的银色战车，速度堪比 P99 削减 61% 的推荐接口！」',
    auraHex: 0x94a3b8,
    badgeColor: '#475569',
  },
  {
    id: 'giorno',
    partNo: 'PART 05',
    tabLabel: '乔鲁诺',
    image: '/art/jojo-araki-giorno.webp?v=3',
    title: 'GOLDEN WIND DEV',
    standName: 'CLOUD REQUIEM',
    sfx: 'ゴゴゴゴ',
    quote: '「我王卓航有一个梦想——把 AI Agent 与 MCP 锻造成三地零 P0 黄金架构！」',
    auraHex: 0xe62958,
    badgeColor: '#E62958',
  },
  {
    id: 'jolyne',
    partNo: 'PART 06',
    tabLabel: '徐伦',
    image: '/art/jojo-araki-jolyne.webp?v=4',
    title: 'STONE OCEAN THREADS',
    standName: 'STONE FREE MCP',
    sfx: 'オラァ!!',
    quote: '「用石之自由的丝线编织 22 个无状态 MCP 工具与三地长连接——任何边界都困不住我！」',
    auraHex: 0x2dd4bf,
    badgeColor: '#0D9488',
  },
  {
    id: 'dio',
    partNo: 'THE WORLD',
    tabLabel: 'DIO',
    image: '/art/jojo-araki-dio.webp?v=3',
    title: 'OVER HEAVEN OPS',
    standName: 'THE CLOUD WORLD',
    sfx: 'WRYYYY!!',
    quote: '「99.9% 的端到端成功率、三地生产零 P0 事故——连时间都无法动摇！」',
    auraHex: 0xffd23f,
    badgeColor: '#B45309',
  },
];

/** 动态绘制立牌背面：乔斯达五星胎记 + 漫画典藏铭牌纹理（旋转 180° 可欣赏背面细节！） */
function createBackplateTexture(spec: StandeeSpec): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 682;
  const ctx = canvas.getContext('2d')!;

  // 复古烫金黑卡底
  ctx.fillStyle = '#150C22';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // 斜向荒木排线底纹
  ctx.strokeStyle = 'rgba(255, 210, 63, 0.12)';
  ctx.lineWidth = 2;
  for (let i = -682; i < 682; i += 18) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 682, 682);
    ctx.stroke();
  }

  // 双层金色边框
  ctx.strokeStyle = '#FFD23F';
  ctx.lineWidth = 10;
  ctx.strokeRect(20, 20, 472, 642);
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, 440, 610);

  // 中央经典乔斯达五星胎记
  const drawStar = (cx: number, cy: number, outerR: number, innerR: number, fill: string) => {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = '#FFD23F';
    ctx.lineWidth = 4;
    ctx.stroke();
  };

  drawStar(256, 260, 108, 44, '#E62958');

  ctx.fillStyle = '#FFD23F';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(spec.partNo, 256, 118);

  ctx.fillStyle = '#FAF5E8';
  ctx.font = 'bold 36px Impact, sans-serif';
  ctx.fillText(spec.standName, 256, 440);

  ctx.fillStyle = '#FFD23F';
  ctx.font = 'italic bold 22px sans-serif';
  ctx.fillText('JOJO 3D COLLECTOR STANDEE', 256, 495);

  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('WANG ZHUOHANG · ARAKI EDITION', 256, 595);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** 创建 3D 五角星几何体（乔斯达星辰挂饰） */
function createStarGeometry(outerR = 0.22, innerR = 0.095, depth = 0.06): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i * Math.PI) / 5 + Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSize: 0.015,
    bevelThickness: 0.015,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

interface PaperStandeeStageProps {
  paperMode: boolean;
  accent: string;
  secondary: string;
  onStyleChange?: (spec: StandeeSpec) => void;
  onTriggerUltimate?: (spec: StandeeSpec) => void;
}

/**
 * 真·Three.js 360° 可自由旋转 3D JOJO 荒木线实体亚克力/纸模立牌舞台！
 * - 完整收录 5 大经典角色：大乔（幻影之血）/ 二乔（战斗潮流）/ 承太郎（星尘斗士）/ 乔鲁诺（黄金之风）/ DIO（世界）
 * - 鼠标/触屏任意 360° 拖拽旋转观赏正面荒木线水彩立绘与背面乔斯达烫金星印典藏背板！
 * - 内置 3D 底座、发光波纹/替身光环、公转 3D 乔斯达金星与飘升粒子，支持自动旋转展台开关
 */
export const PaperStandeeStage: React.FC<PaperStandeeStageProps> = ({
  paperMode,
  accent,
  onStyleChange,
  onTriggerUltimate,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [activeId, setActiveId] = useState<StandeeStyleId>('jotaro');
  const [autoSpin, setAutoSpin] = useState(true);
  const [imgError, setImgError] = useState(false);

  const activeSpec = STANDEE_SPECS.find((s) => s.id === activeId) ?? STANDEE_SPECS[2];
  const autoSpinRef = useRef(autoSpin);
  const specRef = useRef(activeSpec);
  const triggerFrontSpinRef = useRef<(() => void) | null>(null);
  const updateTextureRef = useRef<((spec: StandeeSpec) => void) | null>(null);

  useEffect(() => {
    autoSpinRef.current = autoSpin;
  }, [autoSpin]);

  useEffect(() => {
    specRef.current = activeSpec;
    updateTextureRef.current?.(activeSpec);
  }, [activeSpec]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 380;
    const height = container.clientHeight || 430;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 0.45, 6.2);
    camera.lookAt(0, 0.05, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    // 柔和展馆级三点光
    scene.add(new THREE.AmbientLight(0xffffff, 1.35));
    const keyLight = new THREE.DirectionalLight(0xfff7e6, 1.45);
    keyLight.position.set(3.5, 5, 5);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(specRef.current.auraHex, 3.6, 12);
    rimLight.position.set(-2.6, 1.5, -2.2);
    scene.add(rimLight);

    const standeeRoot = new THREE.Group();
    scene.add(standeeRoot);

    // ===== 1. 实体 3D 典藏立牌本体（厚白边卡纸 + 透明亚克力镶边 + 烫金背面） =====
    const loader = new THREE.TextureLoader();

    const edgeMat = new THREE.MeshStandardMaterial({
      color: 0x161110,
      roughness: 0.35,
      metalness: 0.35,
    });
    const frontMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.38,
      metalness: 0.06,
    });
    const backMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.32,
      metalness: 0.22,
    });

    // 6 个面材质顺序：[+X, -X, +Y, -Y, +Z(正面), -Z(背面)]
    const slabGeo = new THREE.BoxGeometry(2.26, 3.02, 0.11);
    const slabMesh = new THREE.Mesh(slabGeo, [
      edgeMat,
      edgeMat,
      edgeMat,
      edgeMat,
      frontMat,
      backMat,
    ]);
    slabMesh.position.y = 0.24;
    standeeRoot.add(slabMesh);

    // 外圈立体白色模切卡纸框 + 金色细框
    const outerFrameGeo = new THREE.BoxGeometry(2.42, 3.18, 0.065);
    const outerFrameMat = new THREE.MeshStandardMaterial({
      color: 0xfaf5e8,
      roughness: 0.55,
      metalness: 0.05,
    });
    const outerFrame = new THREE.Mesh(outerFrameGeo, outerFrameMat);
    outerFrame.position.y = 0.24;
    standeeRoot.add(outerFrame);

    // 顶部金属卡扣微光边
    const goldEdgeMat = new THREE.MeshStandardMaterial({
      color: 0xffd23f,
      metalness: 0.85,
      roughness: 0.22,
    });

    // ===== 2. 3D 展台底座（立牌真实插在底座卡槽上！） =====
    const baseMain = new THREE.Mesh(
      new THREE.CylinderGeometry(1.42, 1.56, 0.22, 36),
      new THREE.MeshStandardMaterial({ color: 0x181020, metalness: 0.45, roughness: 0.3 })
    );
    baseMain.position.y = -1.46;
    standeeRoot.add(baseMain);

    const baseTrim = new THREE.Mesh(new THREE.TorusGeometry(1.43, 0.032, 10, 48), goldEdgeMat);
    baseTrim.rotation.x = Math.PI / 2;
    baseTrim.position.y = -1.35;
    standeeRoot.add(baseTrim);

    // 卡槽
    const slotBlock = new THREE.Mesh(
      new THREE.BoxGeometry(2.48, 0.16, 0.26),
      new THREE.MeshStandardMaterial({ color: 0x22162e, metalness: 0.4, roughness: 0.35 })
    );
    slotBlock.position.y = -1.31;
    standeeRoot.add(slotBlock);

    // 发光波纹/替身能量环
    const auraRingMat = new THREE.MeshBasicMaterial({
      color: specRef.current.auraHex,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
    });
    const auraRing = new THREE.Mesh(new THREE.RingGeometry(1.56, 1.66, 48), auraRingMat);
    auraRing.rotation.x = -Math.PI / 2;
    auraRing.position.y = -1.42;
    standeeRoot.add(auraRing);

    // ===== 3. 绕立牌公转的 3D 乔斯达金星挂饰 =====
    const starGeo = createStarGeometry(0.22, 0.095, 0.06);
    const star1 = new THREE.Mesh(starGeo, goldEdgeMat);
    const star2 = new THREE.Mesh(
      starGeo,
      new THREE.MeshStandardMaterial({
        color: 0xe62958,
        emissive: new THREE.Color(0x9b1236),
        emissiveIntensity: 0.45,
        metalness: 0.65,
        roughness: 0.25,
      })
    );
    standeeRoot.add(star1, star2);

    // ===== 4. 飘升波纹/替身星尘粒子 =====
    const pCount = 52;
    const pPos = new Float32Array(pCount * 3);
    const pSpeed = new Float32Array(pCount);
    for (let i = 0; i < pCount; i++) {
      const r = 0.9 + Math.random() * 1.4;
      const a = Math.random() * Math.PI * 2;
      pPos[i * 3] = Math.cos(a) * r;
      pPos[i * 3 + 1] = -1.4 + Math.random() * 3.6;
      pPos[i * 3 + 2] = Math.sin(a) * r;
      pSpeed[i] = 0.006 + Math.random() * 0.011;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xffd23f,
      size: 0.075,
      transparent: true,
      opacity: 0.85,
    });
    const sparks = new THREE.Points(pGeo, pMat);
    standeeRoot.add(sparks);

    // 动态切换正反贴图函数
    let currentFrontTex: THREE.Texture | null = null;
    let currentBackTex: THREE.Texture | null = null;

    const applySpecTexture = (spec: StandeeSpec) => {
      setImgError(false);
      rimLight.color.setHex(spec.auraHex);
      auraRingMat.color.setHex(spec.auraHex);
      pMat.color.setHex(spec.auraHex);

      // 背面烫金乔斯达纹章
      if (currentBackTex) currentBackTex.dispose();
      currentBackTex = createBackplateTexture(spec);
      backMat.map = currentBackTex;
      backMat.needsUpdate = true;

      // 正面荒木线立绘（关闭 mipmap，秒级上传 GPU，绝不白卡！）
      loader.load(
        spec.image,
        (tex) => {
          tex.generateMipmaps = false;
          tex.minFilter = THREE.LinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.colorSpace = THREE.SRGBColorSpace;
          if (currentFrontTex) currentFrontTex.dispose();
          currentFrontTex = tex;
          frontMat.map = tex;
          frontMat.needsUpdate = true;
        },
        undefined,
        () => {
          setImgError(true);
        }
      );
    };

    updateTextureRef.current = applySpecTexture;
    applySpecTexture(specRef.current);

    // ===== 360° 拖拽自由旋转控制（支持左右 360° + 上下俯仰） =====
    let dragging = false;
    let prevX = 0;
    let prevY = 0;
    let targetRotY = -0.16;
    let curRotY = -0.16;
    let targetRotX = 0.04;
    let curRotX = 0.04;

    // 切换角色时优雅旋转一整圈并精准停回正面（始终正面展示新角色！）
    triggerFrontSpinRef.current = () => {
      const twoPi = Math.PI * 2;
      const baseTurn = Math.floor(targetRotY / twoPi) * twoPi;
      targetRotY = baseTurn + twoPi - 0.16;
      targetRotX = 0.04;
    };

    const onDown = (e: PointerEvent) => {
      dragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    };

    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      targetRotY += dx * 0.011;
      targetRotX = Math.max(-0.42, Math.min(0.42, targetRotX + dy * 0.007));
      prevX = e.clientX;
      prevY = e.clientY;
    };

    const onUp = () => {
      dragging = false;
    };

    renderer.domElement.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 380;
      const h = container.clientHeight || 430;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // 主动画循环
    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      const t = clock.getElapsedTime();

      if (!dragging && autoSpinRef.current) {
        targetRotY += 0.0055;
      }

      curRotY += (targetRotY - curRotY) * 0.1;
      curRotX += (targetRotX - curRotX) * 0.1;
      standeeRoot.rotation.y = curRotY;
      standeeRoot.rotation.x = curRotX;

      // 微微呼吸浮空感
      standeeRoot.position.y = Math.sin(t * 2.0) * 0.05;

      // 公转 3D 乔斯达双星
      star1.position.set(Math.cos(t * 1.1) * 1.75, 0.95 + Math.sin(t * 1.8) * 0.22, Math.sin(t * 1.1) * 1.1);
      star1.rotation.y = t * 2.2;
      star2.position.set(
        Math.cos(t * 1.1 + Math.PI) * 1.7,
        -0.35 + Math.cos(t * 1.6) * 0.25,
        Math.sin(t * 1.1 + Math.PI) * 1.1
      );
      star2.rotation.y = -t * 2.0;

      // 能量环脉冲
      const s = 1 + Math.sin(t * 3.0) * 0.03;
      auraRing.scale.set(s, s, 1);

      // 飘升粒子
      const posAttr = pGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < pCount; i++) {
        let py = posAttr.getY(i) + pSpeed[i];
        if (py > 2.2) py = -1.4;
        posAttr.setY(i, py);
      }
      posAttr.needsUpdate = true;

      renderer.render(scene, camera);
      animId = window.requestAnimationFrame(animate);
    };

    animId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(animId);
      renderer.domElement.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('resize', onResize);
      if (currentFrontTex) currentFrontTex.dispose();
      if (currentBackTex) currentBackTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const selectCharacter = (spec: StandeeSpec) => {
    playJojoSlam();
    setActiveId(spec.id);
    // 切换角色时顺滑转一圈并精准停在正面展示立绘！
    triggerFrontSpinRef.current?.();
    onStyleChange?.(spec);
  };

  return (
    <div className="relative w-full flex flex-col items-center select-none">
      {/* 3D WebGL 可 360° 自由旋转舞台（支持手机单指旋转 + 上下顺滑滚动） */}
      <div className="relative w-full h-[350px] sm:h-[440px] overflow-hidden border-[3px] border-[#120D0A] bg-[#EFE3C6]">
        {/* 漫画集中线 + 荒木排线背景 */}
        <div
          className={`absolute inset-0 ${
            paperMode ? 'bg-[#EFE3C6]' : 'bg-[#170A29]'
          }`}
        />
        <div className="absolute inset-0 araki-ink-burst opacity-85 pointer-events-none" />
        <div className="absolute inset-0 araki-hatch-corner opacity-50 pointer-events-none" />

        {/* Three.js 3D 实时画布 */}
        <div
          ref={mountRef}
          style={{ touchAction: 'pan-y' }}
          className="relative z-10 w-full h-full cursor-grab active:cursor-grabbing"
          title="按住鼠标左右拖拽，360° 旋转观赏正面荒木线立绘与背面乔斯达星印！"
        />

        {/* 左上角漫画拟声词浮标 */}
        <div className="pointer-events-none absolute top-3 left-3 z-20 px-2.5 py-1 bg-[#FAF5E8] border-[2.5px] border-[#120D0A] shadow-[4px_4px_0_#120D0A] text-[#E62958] font-jojo text-xl leading-none -rotate-6">
          {activeSpec.sfx}
        </div>

        {/* 右上角自动旋转开关 */}
        <button
          type="button"
          onClick={() => setAutoSpin((s) => !s)}
          className={`absolute top-3 right-3 z-20 inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-black border-2 border-[#120D0A] shadow-[3px_3px_0_#120D0A] cursor-pointer ${
            autoSpin ? 'bg-[#FFD23F] text-[#120D0A]' : 'bg-[#FAF5E8] text-[#120D0A]'
          }`}
          title="切换 360° 自动展台旋转"
        >
          <RotateCw className={`w-3.5 h-3.5 ${autoSpin ? 'animate-spin' : ''}`} />
          <span>{autoSpin ? '360° 展台转' : '手动旋转'}</span>
        </button>

        {/* 底部操作提示条 */}
        <div className="pointer-events-none absolute bottom-2.5 left-1/2 -translate-x-1/2 z-20 whitespace-nowrap px-3 py-1 bg-[#120D0A]/88 border border-[#FFD23F] text-[10px] font-mono-tech text-[#FFD23F]">
          {imgError
            ? '正在重试加载立绘…'
            : `DRAG 360° 自由旋转 · ${activeSpec.partNo} · ${activeSpec.standName}`}
        </div>
      </div>

      {/* 7 大经典 JOJO 荒木线形态切换（大乔/二乔/承太郎/波鲁纳雷夫/乔鲁诺/徐伦/DIO） */}
      <div className="flex flex-wrap justify-center gap-1.5 w-full mt-2.5">
        {STANDEE_SPECS.map((item) => {
          const active = item.id === activeSpec.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => selectCharacter(item)}
              className={`px-2 py-1 text-[11px] font-black border-2 border-[#120D0A] transition-all cursor-pointer text-center leading-tight ${
                active
                  ? 'bg-[#FFD23F] text-[#120D0A] shadow-[3px_3px_0_#E62958] -translate-y-0.5'
                  : paperMode
                  ? 'bg-[#FAF5E8] text-[#120D0A] hover:bg-[#FFD23F]/45 shadow-[2px_2px_0_#120D0A]'
                  : 'bg-black/80 text-white hover:border-[#FFD23F] shadow-[2px_2px_0_#000]'
              }`}
            >
              {item.tabLabel}
            </button>
          );
        })}
      </div>

      {/* 对应角色的经典 JOJO 台词 + 专属替身必杀触发 */}
      <div
        className={`mt-2.5 w-full px-3 py-2 border-2 border-[#120D0A] text-xs font-black italic flex items-center justify-between gap-2 ${
          paperMode
            ? 'bg-[#FFFDF6] text-[#120D0A] shadow-[4px_4px_0_#120D0A]'
            : 'bg-black/80 text-[#FFD23F] shadow-[4px_4px_0_#E62958]'
        }`}
      >
        <div className="flex items-start gap-1.5 min-w-0">
          <Sparkles className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: accent }} />
          <span>{activeSpec.quote}</span>
        </div>
        {onTriggerUltimate && (
          <button
            type="button"
            onClick={() => onTriggerUltimate(activeSpec)}
            className="shrink-0 not-italic px-2.5 py-1 bg-[#E62958] hover:bg-[#FFD23F] text-white hover:text-[#120D0A] border-2 border-[#120D0A] text-[10px] font-black shadow-[2px_2px_0_#120D0A] cursor-pointer transition-colors"
          >
            发动替身
          </button>
        )}
      </div>
    </div>
  );
};
