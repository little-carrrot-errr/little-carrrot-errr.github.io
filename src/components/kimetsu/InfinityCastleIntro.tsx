import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { motion } from 'framer-motion';
import { playBiwaStrum, playWorldIntro } from '../../utils/sound';

interface InfinityCastleIntroProps {
  onComplete: () => void;
}

/** 生成高精传统日式组子障子门（和纸发光格栅）纹理 */
function createShojiTextures(): { map: THREE.CanvasTexture; emissiveMap: THREE.CanvasTexture } {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  // 温暖 backlit 和纸底色渐变
  const grad = ctx.createRadialGradient(256, 256, 30, 256, 256, 340);
  grad.addColorStop(0, '#FFF1C2');
  grad.addColorStop(0.5, '#F6B856');
  grad.addColorStop(1, '#B8621B');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // 细腻和纸纤维质感
  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(92,40,12,0.08)';
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 6 + Math.random() * 24, 1.5);
  }

  // 外框深漆木框
  ctx.strokeStyle = '#1E0D06';
  ctx.lineWidth = 22;
  ctx.strokeRect(11, 11, 490, 490);

  // 底部腰板（腰付障子）
  ctx.fillStyle = '#2B1409';
  ctx.fillRect(16, 396, 480, 100);
  ctx.strokeStyle = '#5C3118';
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 404, 464, 84);

  // 精细组子木格栅（横 6 × 竖 5）
  ctx.fillStyle = '#251107';
  for (let i = 1; i < 5; i++) {
    ctx.fillRect((512 / 5) * i - 3, 16, 6, 384);
  }
  for (let j = 1; j < 6; j++) {
    ctx.fillRect(16, (396 / 6) * j - 3, 480, 6);
  }

  // 中央双扇推拉门中缝 + 金属拉手
  ctx.fillStyle = '#140803';
  ctx.fillRect(250, 16, 12, 480);
  ctx.fillStyle = '#D99B38';
  ctx.fillRect(236, 260, 8, 28);
  ctx.fillRect(268, 260, 8, 28);

  const map = new THREE.CanvasTexture(c);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;

  // 自发光贴图（仅和纸格子发光，木格与腰板保持深暗轮廓！）
  const ec = document.createElement('canvas');
  ec.width = 512;
  ec.height = 512;
  const ectx = ec.getContext('2d')!;
  ectx.drawImage(c, 0, 0);
  ectx.fillStyle = '#000000';
  ectx.fillRect(0, 392, 512, 120);
  ectx.strokeStyle = '#000000';
  ectx.lineWidth = 24;
  ectx.strokeRect(12, 12, 488, 488);
  for (let i = 1; i < 5; i++) {
    ectx.fillRect((512 / 5) * i - 4, 16, 8, 384);
  }
  for (let j = 1; j < 6; j++) {
    ectx.fillRect(16, (396 / 6) * j - 4, 480, 8);
  }
  ectx.fillRect(248, 16, 16, 480);

  const emissiveMap = new THREE.CanvasTexture(ec);
  emissiveMap.wrapS = THREE.RepeatWrapping;
  emissiveMap.wrapT = THREE.RepeatWrapping;
  emissiveMap.colorSpace = THREE.SRGBColorSpace;

  return { map, emissiveMap };
}

/** 生成深漆桧木柱梁纹理（带榫卯木纹与鎏金饰钉） */
function createWoodTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#33180B';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 64; i++) {
    const y = i * 4;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(20,8,3,0.45)' : 'rgba(98,52,24,0.22)';
    ctx.fillRect(0, y, 256, 2);
  }
  // 拼接木板缝 + 鎏金角钉
  ctx.strokeStyle = '#180A04';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 252, 252);
  ctx.fillStyle = '#C98F34';
  [14, 242].forEach((x) => {
    [14, 242].forEach((y) => {
      ctx.beginPath();
      ctx.arc(x, y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    });
  });

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** 生成传统瓦屋根（日式青灰黛瓦）纹理 */
function createRoofTileTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#1D1821';
  ctx.fillRect(0, 0, 256, 256);

  // 纵横瓦陇高光与阴影
  for (let x = 0; x < 256; x += 24) {
    const g = ctx.createLinearGradient(x, 0, x + 24, 0);
    g.addColorStop(0, '#100C12');
    g.addColorStop(0.5, '#3A3142');
    g.addColorStop(1, '#100C12');
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, 24, 256);
  }
  ctx.strokeStyle = 'rgba(245, 178, 86, 0.2)';
  ctx.lineWidth = 2;
  for (let y = 0; y < 256; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** 生成和室榻榻米编织纹理 */
function createTatamiTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#8F7A4A';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? 'rgba(60,48,22,0.22)' : 'rgba(240,224,172,0.12)';
    ctx.fillRect(0, y, 256, 1.5);
  }
  // 榻榻米暗褐织锦包边（畳縁）
  ctx.strokeStyle = '#241409';
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, 242, 242);
  ctx.beginPath();
  ctx.moveTo(128, 0);
  ctx.lineTo(128, 256);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** 生成暖金红提灯辉光精灵贴图 */
function createLanternGlowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, 'rgba(255, 246, 200, 1)');
  g.addColorStop(0.28, 'rgba(255, 168, 52, 0.85)');
  g.addColorStop(0.6, 'rgba(234, 88, 12, 0.28)');
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 剧场版级真·3D Three.js《鬼灭之刃 · 无限城》200km/h 高速失重坠落：
 * - 彻底告别低模光秃方块 & 告别 2D 模糊贴图，采用高精程序化日式建筑贴图（组子发光障子门 + 黛瓦飞檐 + 榻榻米 + 深漆木栏杆 + 暖红提灯辉光）！
 * - 26 层循环纵深 3D 埃舍尔无限建筑井（阁楼 / 廊桥 / 实体台阶楼梯 / 倒悬屋檐 / 成串提灯），镜片 FOV 从 76° 加速冲至 95°，真实胃部失重感！
 * - 鸣女三连琵琶拨弦「ベンッ!!」触发全城 3D 障子阁楼机械横移重排 + 90° 重力空间翻转 + 外沿 200km/h 风压速度线！
 */
export const InfinityCastleIntro: React.FC<InfinityCastleIntroProps> = ({ onComplete }) => {
  const glMountRef = useRef<HTMLDivElement | null>(null);
  const windCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [biwaHit, setBiwaHit] = useState(0);
  const [biwaFlash, setBiwaFlash] = useState(false);
  const [showTitle, setShowTitle] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  // 音效与鸣女琵琶节拍时间轴（3.6s 完整坠落，随时可按 ESC 跳过）
  useEffect(() => {
    playWorldIntro('kimetsu');

    const triggerHit = (n: number) => {
      setBiwaHit(n);
      setBiwaFlash(true);
      window.setTimeout(() => setBiwaFlash(false), 150);
    };

    const t1 = window.setTimeout(() => triggerHit(1), 80);
    const t2 = window.setTimeout(() => {
      playBiwaStrum(0);
      triggerHit(2);
    }, 1150);
    const tTitle = window.setTimeout(() => setShowTitle(true), 1520);
    const t3 = window.setTimeout(() => {
      playBiwaStrum(0);
      triggerHit(3);
    }, 2400);
    const tFade = window.setTimeout(() => setFadeOut(true), 3150);
    const tDone = window.setTimeout(() => onCompleteRef.current(), 3620);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === ' ') onCompleteRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(tTitle);
      window.clearTimeout(t3);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  // 主 3D 无限城深渊高速坠落渲染管线
  useEffect(() => {
    const mount = glMountRef.current;
    const windCanvas = windCanvasRef.current;
    if (!mount || !windCanvas) return;

    const w = window.innerWidth;
    const h = window.innerHeight;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(w, h);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.22;
    mount.innerHTML = '';
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#130804');
    scene.fog = new THREE.FogExp2('#1A0B05', 0.0088);

    const camera = new THREE.PerspectiveCamera(76, w / h, 0.4, 290);
    camera.position.set(0, 0, 12);

    // 电影级暖金灯火照明系统
    const ambient = new THREE.AmbientLight('#8C4A22', 1.15);
    scene.add(ambient);

    const keyLight = new THREE.PointLight('#FFBE55', 140, 140, 1.35);
    keyLight.position.set(0, 2, -16);
    scene.add(keyLight);

    const deepAbyssLight = new THREE.PointLight('#F59E0B', 260, 220, 1.2);
    deepAbyssLight.position.set(0, 0, -135);
    scene.add(deepAbyssLight);

    // 共享高精程序化贴图与材质（高性能零卡顿！）
    const { map: shojiMap, emissiveMap: shojiEmissive } = createShojiTextures();
    const woodTex = createWoodTexture();
    const roofTex = createRoofTileTexture();
    const tatamiTex = createTatamiTexture();
    const glowTex = createLanternGlowTexture();

    const shojiMat = new THREE.MeshStandardMaterial({
      map: shojiMap,
      emissive: new THREE.Color('#FFB84D'),
      emissiveMap: shojiEmissive,
      emissiveIntensity: 1.55,
      roughness: 0.72,
    });
    const shojiWarmMat = new THREE.MeshStandardMaterial({
      map: shojiMap,
      emissive: new THREE.Color('#F97316'),
      emissiveMap: shojiEmissive,
      emissiveIntensity: 1.35,
      roughness: 0.75,
    });
    const woodMat = new THREE.MeshStandardMaterial({
      map: woodTex,
      roughness: 0.78,
      metalness: 0.12,
    });
    const darkTimberMat = new THREE.MeshStandardMaterial({
      color: '#1E0D06',
      roughness: 0.82,
    });
    const roofMat = new THREE.MeshStandardMaterial({
      map: roofTex,
      roughness: 0.65,
      metalness: 0.25,
    });
    const tatamiMat = new THREE.MeshStandardMaterial({
      map: tatamiTex,
      roughness: 0.9,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: '#F5B841',
      emissive: '#B45309',
      emissiveIntensity: 0.55,
      metalness: 0.7,
      roughness: 0.3,
    });
    const lanternBodyMat = new THREE.MeshBasicMaterial({ color: '#FFCB6B' });
    const lanternRedMat = new THREE.MeshBasicMaterial({ color: '#FB7148' });
    const glowSpriteMat = new THREE.SpriteMaterial({
      map: glowTex,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });

    // 共享几何体（极大降低内存和 DrawCall 开销）
    const shojiWallGeo = new THREE.BoxGeometry(10.5, 7.6, 0.6);
    const floorGeo = new THREE.BoxGeometry(12.2, 0.55, 8.2);
    const eaveGeo = new THREE.BoxGeometry(13.4, 0.55, 3.6);
    const pillarGeo = new THREE.BoxGeometry(0.75, 11.5, 0.75);
    const railBarGeo = new THREE.BoxGeometry(11.6, 0.28, 0.28);
    const railPostGeo = new THREE.BoxGeometry(0.24, 1.6, 0.24);
    const bridgeDeckGeo = new THREE.BoxGeometry(30, 0.65, 3.4);
    const bridgeRailGeo = new THREE.BoxGeometry(30, 0.24, 0.24);
    const stepGeo = new THREE.BoxGeometry(4.2, 0.42, 1.15);
    const lanternGeo = new THREE.CylinderGeometry(0.55, 0.52, 1.35, 10);
    const lanternCapGeo = new THREE.CylinderGeometry(0.45, 0.45, 0.18, 10);

    /** 构建一座精致的传统和风阁楼模块（发光障子门 + 榻榻米阳台 + 飞檐瓦顶 + 栏杆 + 暖红提灯） */
    const buildPavilion = (warmVariant: boolean): THREE.Group => {
      const g = new THREE.Group();

      // 发光障子门主体（双层连廊）
      const wall = new THREE.Mesh(shojiWallGeo, warmVariant ? shojiWarmMat : shojiMat);
      g.add(wall);

      // 榻榻米外廊底板
      const deck = new THREE.Mesh(floorGeo, tatamiMat);
      deck.position.set(0, -4.0, 2.8);
      g.add(deck);

      // 四根深漆桧木立柱
      [-5.3, -1.8, 1.8, 5.3].forEach((px) => {
        const p = new THREE.Mesh(pillarGeo, woodMat);
        p.position.set(px, 0.6, 0.55);
        g.add(p);
      });

      // 翘角黛瓦飞檐（上下双檐）
      const eaveTop = new THREE.Mesh(eaveGeo, roofMat);
      eaveTop.position.set(0, 4.3, 2.1);
      eaveTop.rotation.x = 0.26;
      g.add(eaveTop);

      // 阳台栏杆（扶手 + 望柱 + 鎏金宝珠）
      const rail = new THREE.Mesh(railBarGeo, woodMat);
      rail.position.set(0, -2.55, 6.4);
      g.add(rail);
      const railMid = new THREE.Mesh(railBarGeo, darkTimberMat);
      railMid.position.set(0, -3.25, 6.4);
      g.add(railMid);
      [-5.4, -2.7, 0, 2.7, 5.4].forEach((rx) => {
        const post = new THREE.Mesh(railPostGeo, woodMat);
        post.position.set(rx, -3.2, 6.4);
        g.add(post);
      });

      // 飞檐下垂挂 2 盏发光提灯（实体灯笼 + 暖金加色辉光）
      [-3.8, 3.8].forEach((lx, idx) => {
        const lGroup = new THREE.Group();
        lGroup.position.set(lx, 2.35, 3.5);
        const body = new THREE.Mesh(lanternGeo, idx === 0 ? lanternBodyMat : lanternRedMat);
        const capTop = new THREE.Mesh(lanternCapGeo, darkTimberMat);
        capTop.position.y = 0.72;
        const capBot = new THREE.Mesh(lanternCapGeo, darkTimberMat);
        capBot.position.y = -0.72;
        const glow = new THREE.Sprite(glowSpriteMat);
        glow.scale.set(5.4, 5.4, 1);
        lGroup.add(body, capTop, capBot, glow);
        g.add(lGroup);
      });

      return g;
    };

    /** 构建跨越深渊的 3D 廊桥 / 实体台阶楼梯 */
    const buildBridge = (hasStairs: boolean): THREE.Group => {
      const g = new THREE.Group();
      if (!hasStairs) {
        const deck = new THREE.Mesh(bridgeDeckGeo, woodMat);
        g.add(deck);
        [-1.55, 1.55].forEach((rz) => {
          const topRail = new THREE.Mesh(bridgeRailGeo, woodMat);
          topRail.position.set(0, 1.3, rz);
          g.add(topRail);
          const goldTrim = new THREE.Mesh(bridgeRailGeo, goldMat);
          goldTrim.scale.set(1, 0.35, 0.35);
          goldTrim.position.set(0, 1.48, rz);
          g.add(goldTrim);
        });
        // 桥两侧悬灯
        [-8, 0, 8].forEach((lx) => {
          const glow = new THREE.Sprite(glowSpriteMat);
          glow.position.set(lx, 2.1, 1.65);
          glow.scale.set(4.5, 4.5, 1);
          g.add(glow);
        });
      } else {
        // 真正带 12 级实体台阶的斜向埃舍尔楼梯！
        for (let s = 0; s < 12; s++) {
          const step = new THREE.Mesh(stepGeo, s % 2 === 0 ? woodMat : tatamiMat);
          step.position.set((s - 5.5) * 1.35, (s - 5.5) * 0.72, 0);
          g.add(step);
        }
        const sideBeamL = new THREE.Mesh(bridgeDeckGeo, darkTimberMat);
        sideBeamL.scale.set(0.65, 1.1, 0.14);
        sideBeamL.rotation.z = 0.49;
        sideBeamL.position.set(0, 0.4, 2.1);
        const sideBeamR = sideBeamL.clone();
        sideBeamR.position.z = -2.1;
        g.add(sideBeamL, sideBeamR);
      }
      return g;
    };

    // 构建 24 层无限循环 3D 无限城建筑纵深井（总纵深 264 单位，循环无缝衔接！）
    const RING_COUNT = 24;
    const RING_SPACING = 11.2;
    const SHAFT_DEPTH = RING_COUNT * RING_SPACING;

    interface CastleRing {
      group: THREE.Group;
      slideDir: number;
      baseOffsetX: number;
      baseOffsetY: number;
      slideOffset: number;
      targetSlide: number;
      spinSpeed: number;
    }

    const castleRings: CastleRing[] = [];
    const shaftGroup = new THREE.Group();
    scene.add(shaftGroup);

    for (let i = 0; i < RING_COUNT; i++) {
      const ringGroup = new THREE.Group();
      ringGroup.position.z = -i * RING_SPACING - 6;

      // 四周 4 座错落旋转的和风阁楼（形成密不透风又错综复杂的埃舍尔无限城！）
      const radius = 14.5 + (i % 3) * 2.2;
      const baseAngle = (i * Math.PI) / 4;

      for (let side = 0; side < 4; side++) {
        const a = baseAngle + (side * Math.PI) / 2;
        const pav = buildPavilion((i + side) % 3 === 0);
        pav.position.set(Math.cos(a) * radius, Math.sin(a) * radius, (side % 2 === 0 ? 1 : -1) * 1.4);
        // 面向井中央并带上埃舍尔 90°/180° 倒悬错位
        pav.rotation.z = a + Math.PI * 0.5 + (side % 2 === 0 ? 0 : Math.PI);
        pav.rotation.y = Math.PI * 0.5;
        // 直接朝向井中心最清晰
        pav.lookAt(0, 0, ringGroup.position.z);
        if ((i + side) % 4 === 1) {
          pav.rotateZ(Math.PI * 0.5);
        } else if ((i + side) % 4 === 3) {
          pav.rotateZ(Math.PI);
        }
        ringGroup.add(pav);
      }

      // 每隔一层横跨一根贯通深渊的 3D 廊桥或斜向埃舍尔实体楼梯（贴脸呼啸掠过镜头，速度感爆炸！）
      if (i % 2 === 0) {
        const bridge = buildBridge(i % 4 === 2);
        const offsetSign = i % 4 === 0 ? 1 : -1;
        bridge.position.set(0, offsetSign * 6.8, 0);
        bridge.rotation.z = ((i % 4) * Math.PI) / 4;
        ringGroup.add(bridge);
      }

      // 井壁贯穿垂直巨型漆木承重柱（极大增强纵深高速下坠的透视线收敛感！）
      if (i % 3 === 0) {
        for (let p = 0; p < 4; p++) {
          const pa = (p * Math.PI) / 2 + Math.PI / 4;
          const beam = new THREE.Mesh(pillarGeo, darkTimberMat);
          beam.scale.set(1.6, 1, 1.6);
          beam.rotation.x = Math.PI * 0.5;
          beam.scale.y = 3.2;
          beam.position.set(Math.cos(pa) * 11.2, Math.sin(pa) * 11.2, 0);
          ringGroup.add(beam);
        }
      }

      shaftGroup.add(ringGroup);
      castleRings.push({
        group: ringGroup,
        slideDir: i % 2 === 0 ? 1 : -1,
        baseOffsetX: 0,
        baseOffsetY: 0,
        slideOffset: 0,
        targetSlide: 0,
        spinSpeed: (i % 2 === 0 ? 1 : -1) * 0.04,
      });
    }

    // 深渊极远处暖金光核（视觉消失点牵引！）
    const abyssCore = new THREE.Sprite(glowSpriteMat);
    abyssCore.position.set(0, 0, -235);
    abyssCore.scale.set(95, 95, 1);
    scene.add(abyssCore);

    // 2D Canvas 外沿高速风压速度线 + 暖金火星（留出中央 65% 清晰欣赏 3D 无限城建筑！）
    windCanvas.width = w;
    windCanvas.height = h;
    const wCtx = windCanvas.getContext('2d')!;

    interface WindStreak {
      angle: number;
      dist: number;
      speed: number;
      len: number;
      width: number;
    }
    const streaks: WindStreak[] = Array.from({ length: 130 }, (_, i) => ({
      angle: Math.random() * Math.PI * 2,
      dist: 0.34 + Math.random() * 0.72,
      speed: 0.03 + Math.random() * 0.055,
      len: 0.08 + Math.random() * 0.18,
      width: i % 4 === 0 ? 2.2 : 1.0,
    }));

    const start = performance.now();
    let prevTime = start;
    let animId = 0;
    let roll = 0;
    let targetRoll = 0;
    let flashEnergy = 0.4;
    let hit2Done = false;
    let hit3Done = false;

    const handleResize = () => {
      const nw = window.innerWidth;
      const nh = window.innerHeight;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
      windCanvas.width = nw;
      windCanvas.height = nh;
    };
    window.addEventListener('resize', handleResize);

    const animate = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - prevTime) * 0.001));
      prevTime = now;
      const t = Math.max(0, (now - start) * 0.001);

      // 200km/h 高速重力加速度：一路狂飙加速下坠，永不触底！
      const plungeSpeed = 58 + Math.min(82, t * 28);

      // 鸣女琵琶拨弦瞬间：整城 90°/135° 重力空间翻转 + 所有 3D 阁楼机械横移重排！
      if (t > 1.15 && !hit2Done) {
        hit2Done = true;
        targetRoll += Math.PI * 0.5;
        flashEnergy = 1.0;
        castleRings.forEach((r, idx) => {
          r.targetSlide = r.slideDir * (2.8 + (idx % 3) * 1.4);
        });
      }
      if (t > 2.4 && !hit3Done) {
        hit3Done = true;
        targetRoll -= Math.PI * 0.75;
        flashEnergy = 0.9;
        castleRings.forEach((r) => {
          r.targetSlide = 0;
        });
      }

      flashEnergy *= 0.88;
      roll += (targetRoll - roll) * 0.14;

      // 动态广角鱼眼扩张（FOV 76° -> 95°）制造真实失重加速感！
      camera.fov = 76 + Math.min(19, t * 6.2) + flashEnergy * 5;
      camera.updateProjectionMatrix();

      // 高速风阻微震 + 失重轻微盘旋漂移
      const shake = (0.08 + t * 0.07 + flashEnergy * 0.45);
      camera.position.x = Math.sin(t * 2.1) * 1.6 + (Math.random() - 0.5) * shake;
      camera.position.y = Math.cos(t * 1.7) * 1.4 + (Math.random() - 0.5) * shake;
      camera.rotation.z = roll + Math.sin(t * 1.9) * 0.06;

      // 循环回收每一层 3D 无限城建筑模块
      for (const ring of castleRings) {
        ring.group.position.z += plungeSpeed * dt;
        if (ring.group.position.z > 14) {
          ring.group.position.z -= SHAFT_DEPTH;
        }
        ring.slideOffset += (ring.targetSlide - ring.slideOffset) * 0.14;
        ring.group.position.x = ring.baseOffsetX + ring.slideOffset;
        ring.group.rotation.z += ring.spinSpeed * dt;
      }

      keyLight.intensity = 140 + flashEnergy * 180;
      renderer.render(scene, camera);

      // 外沿风压速度线（中心留白不糊建筑，四周撕裂速度感！）
      const cw = windCanvas.width;
      const ch = windCanvas.height;
      const cx = cw * 0.5;
      const cy = ch * 0.5;
      const maxR = Math.hypot(cw, ch) * 0.64;

      wCtx.clearRect(0, 0, cw, ch);
      wCtx.lineCap = 'round';
      const speedMult = 1 + t * 0.85;
      for (const s of streaks) {
        s.dist += s.speed * speedMult;
        if (s.dist > 1.25) {
          s.dist = 0.32 + Math.random() * 0.18;
          s.angle = Math.random() * Math.PI * 2;
        }
        const r1 = s.dist * maxR;
        const r2 = (s.dist + s.len * speedMult * 0.65) * maxR;
        const alpha = Math.min(0.62, Math.max(0, (s.dist - 0.34) * 1.1));
        wCtx.strokeStyle = `rgba(254, 232, 168, ${alpha})`;
        wCtx.lineWidth = s.width * (0.6 + s.dist * 0.8);
        wCtx.beginPath();
        wCtx.moveTo(cx + Math.cos(s.angle) * r1, cy + Math.sin(s.angle) * r1);
        wCtx.lineTo(cx + Math.cos(s.angle) * r2, cy + Math.sin(s.angle) * r2);
        wCtx.stroke();
      }

      animId = window.requestAnimationFrame(animate);
    };

    animId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      shojiWallGeo.dispose();
      floorGeo.dispose();
      eaveGeo.dispose();
      pillarGeo.dispose();
      railBarGeo.dispose();
      railPostGeo.dispose();
      bridgeDeckGeo.dispose();
      bridgeRailGeo.dispose();
      stepGeo.dispose();
      lanternGeo.dispose();
      lanternCapGeo.dispose();
      shojiMap.dispose();
      shojiEmissive.dispose();
      woodTex.dispose();
      roofTex.dispose();
      tatamiTex.dispose();
      glowTex.dispose();
      shojiMat.dispose();
      shojiWarmMat.dispose();
      woodMat.dispose();
      darkTimberMat.dispose();
      roofMat.dispose();
      tatamiMat.dispose();
      goldMat.dispose();
      lanternBodyMat.dispose();
      lanternRedMat.dispose();
      glowSpriteMat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: fadeOut ? 0 : 1 }}
      transition={{ duration: 0.45, ease: 'easeInOut' }}
      className="fixed inset-0 z-[260] bg-[#130804] overflow-hidden select-none"
    >
      {/* 1. 真·Three.js 3D 高精纹理无限城纵深建筑井（零模糊、真景深、200km/h 下坠！） */}
      <div
        ref={glMountRef}
        className={`absolute inset-0 w-full h-full ${biwaFlash ? 'blood-moon-shake' : ''}`}
      />

      {/* 2. 外沿高速风压速度线画布（不遮挡中央 3D 建筑细节） */}
      <canvas
        ref={windCanvasRef}
        className="pointer-events-none absolute inset-0 w-full h-full z-10 mix-blend-screen"
      />

      {/* 3. 开场 0.35s 脚下榻榻米地板轰然劈开，坠入无限深渊！ */}
      <motion.div
        initial={{ x: '0%' }}
        animate={{ x: '-108%' }}
        transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute inset-y-0 left-0 w-1/2 z-20 border-r-4 border-[#2C1408]"
        style={{
          backgroundColor: '#190E08',
          backgroundImage:
            'linear-gradient(to right, rgba(245,180,80,0.22) 2px, transparent 2px), linear-gradient(to bottom, rgba(245,180,80,0.22) 2px, transparent 2px)',
          backgroundSize: '56px 76px',
        }}
      />
      <motion.div
        initial={{ x: '0%' }}
        animate={{ x: '108%' }}
        transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute inset-y-0 right-0 w-1/2 z-20 border-l-4 border-[#2C1408]"
        style={{
          backgroundColor: '#190E08',
          backgroundImage:
            'linear-gradient(to right, rgba(245,180,80,0.22) 2px, transparent 2px), linear-gradient(to bottom, rgba(245,180,80,0.22) 2px, transparent 2px)',
          backgroundSize: '56px 76px',
        }}
      />

      {/* 4. 鸣女琵琶拨弦瞬间金色弦光撕裂 + 巨大「ベンッ!!」 */}
      {biwaFlash && (
        <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
          <div
            className="w-full h-[3px] bg-gradient-to-r from-transparent via-[#FFF7D6] to-transparent"
            style={{ boxShadow: '0 0 36px #F59E0B, 0 0 85px #EA580C' }}
          />
        </div>
      )}

      {biwaHit > 0 && (
        <motion.div
          key={biwaHit}
          initial={{ scale: 2.4, opacity: 0 }}
          animate={{ scale: [2.4, 1.0, 0.9], opacity: [0, 0.98, 0] }}
          transition={{ duration: 0.58 }}
          className={`pointer-events-none absolute z-30 font-hyrule text-4xl sm:text-6xl font-black text-[#FEF3C7] tracking-widest ${
            biwaHit === 1
              ? 'top-[18%] left-[9%]'
              : biwaHit === 2
                ? 'bottom-[20%] right-[9%]'
                : 'top-[22%] right-[12%]'
          }`}
          style={{ textShadow: '0 0 28px #F59E0B, 3px 3px 0 #1C0A04' }}
        >
          ベンッ!!
        </motion.div>
      )}

      {/* 5. 决战标题匾额（靠右悬停，完整露出中央 3D 无限城极速纵深坠落！） */}
      {showTitle && (
        <motion.div
          initial={{ opacity: 0, x: 36 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none absolute right-5 sm:right-12 top-1/2 -translate-y-1/2 z-20 flex items-center gap-4 sm:gap-5 px-5 sm:px-7 py-5 sm:py-6 bg-[#130804]/85 border-y-2 border-[#F59E0B]/85 shadow-[0_24px_75px_rgba(0,0,0,0.92)] backdrop-blur-xs"
        >
          <div
            className="kimetsu-vertical font-hyrule text-4xl sm:text-5xl font-black tracking-[0.28em] text-[#FEF3C7]"
            style={{ textShadow: '0 0 28px rgba(245,158,11,0.95), 2px 3px 0 #1A0803' }}
          >
            無限城
          </div>
          <div className="space-y-1.5 border-l border-[#F59E0B]/45 pl-4">
            <div className="font-mono-tech text-[10px] tracking-[0.32em] text-[#FBBF24] font-bold">
              INFINITY CASTLE ARC
            </div>
            <div className="font-hyrule text-lg sm:text-2xl font-black text-white tracking-wider">
              鬼滅の刃 · 决战开幕
            </div>
            <div className="text-[11px] text-[#FDE68A]/85">
              全集中拔刀 · 坠入无限城
            </div>
            <div className="inline-flex items-center gap-1.5 pt-0.5">
              <span className="px-2 py-0.5 bg-[#991B1B] border border-[#FCA5A5]/70 text-[10px] font-hyrule text-[#FEF2F2] tracking-widest">
                惡鬼滅殺
              </span>
              <span className="w-5 h-5 border border-[#F59E0B] bg-[#451A03]/90 flex items-center justify-center font-hyrule text-[10px] font-bold text-[#FDE68A]">
                滅
              </span>
            </div>
          </div>
        </motion.div>
      )}

      {/* 2.39:1 宽银幕电影黑边 */}
      <div className="pointer-events-none fixed top-0 inset-x-0 h-10 sm:h-12 bg-black z-30 border-b border-amber-500/20" />
      <div className="pointer-events-none fixed bottom-0 inset-x-0 h-10 sm:h-12 bg-black z-30 border-t border-amber-500/20 flex items-center justify-center">
        <span className="font-mono-tech text-[10px] tracking-[0.42em] text-amber-200/75">
          DEMON SLAYER · INFINITY CASTLE 3D FREEFALL
        </span>
      </div>

      {/* 跳过按钮 */}
      <button
        type="button"
        onClick={onComplete}
        className="fixed top-2.5 right-4 z-[270] px-3 py-1 rounded bg-black/80 hover:bg-amber-500 hover:text-black text-amber-100 border border-amber-400/45 font-mono-tech text-xs transition-colors"
      >
        跳过坠落 [ESC]
      </button>
    </motion.div>
  );
};
