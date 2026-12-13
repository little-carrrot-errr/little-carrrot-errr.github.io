import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RotateCcw, Sparkles, Sword } from 'lucide-react';
import { emitParticleBurst, playGoddessHeal, playSwordPull } from '../utils/sound';

export type HyruleEra = 'totk' | 'botw';

interface ThreeHyruleHeroProps {
  era: HyruleEra;
  bloodMoon?: boolean;
  swordPulled: boolean;
  onPullSword: () => void;
  onDrainStamina: (amount: number) => void;
  onDragonClick: () => void;
}

/** 创建 4 阶塞尔达赛璐璐（Cel-Shading）色阶渐变贴图 */
function createToonGradientTexture(): THREE.DataTexture {
  const colors = new Uint8Array([
    68, 72, 82, 255,
    132, 138, 146, 255,
    208, 212, 216, 255,
    255, 255, 255, 255,
  ]);
  const tex = new THREE.DataTexture(colors, 4, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

/** 创建程序化高精度 3D 大师剑（当 /models/master_sword.glb 未放置时自动渲染） */
function buildProceduralMasterSword(gradientMap: THREE.DataTexture): {
  group: THREE.Group;
  bladeMat: THREE.MeshStandardMaterial;
  gemMat: THREE.MeshStandardMaterial;
} {
  const group = new THREE.Group();

  // 1. 剑身（菱形双刃挤出 + 剑脊）
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(0, -1.65); // 剑尖（插在石座里）
  bladeShape.lineTo(0.115, -1.25);
  bladeShape.lineTo(0.145, 0.25);
  bladeShape.lineTo(0.19, 0.58); // 近护手宽刃（大师剑经典收腰扩刃轮廓）
  bladeShape.lineTo(0.145, 0.85);
  bladeShape.lineTo(-0.145, 0.85);
  bladeShape.lineTo(-0.19, 0.58);
  bladeShape.lineTo(-0.145, 0.25);
  bladeShape.lineTo(-0.115, -1.25);
  bladeShape.closePath();

  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: 0.04,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.028,
    bevelThickness: 0.032,
  });
  bladeGeo.center();

  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0xdcebf7,
    metalness: 0.78,
    roughness: 0.22,
    emissive: new THREE.Color(0x1f8fb5),
    emissiveIntensity: 0.2,
  });
  const bladeMesh = new THREE.Mesh(bladeGeo, bladeMat);
  bladeMesh.position.y = -0.35;
  bladeMesh.castShadow = true;
  group.add(bladeMesh);

  // 剑身中央亮脊
  const ridgeGeo = new THREE.BoxGeometry(0.035, 2.05, 0.11);
  const ridgeMat = new THREE.MeshStandardMaterial({
    color: 0xf4fbff,
    metalness: 0.9,
    roughness: 0.15,
    emissive: new THREE.Color(0x3cd3fc),
    emissiveIntensity: 0.28,
  });
  const ridge = new THREE.Mesh(ridgeGeo, ridgeMat);
  ridge.position.y = -0.28;
  group.add(ridge);

  // 剑身金色三角力量徽记
  const triGeo = new THREE.ConeGeometry(0.06, 0.095, 3);
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xeec967,
    metalness: 0.82,
    roughness: 0.24,
    emissive: new THREE.Color(0x9a7320),
    emissiveIntensity: 0.25,
  });
  const triTop = new THREE.Mesh(triGeo, goldMat);
  triTop.position.set(0, 0.45, 0.055);
  triTop.scale.set(1, 1, 0.22);
  group.add(triTop);

  const triTopBack = triTop.clone();
  triTopBack.position.z = -0.055;
  group.add(triTopBack);

  // 2. 经典蓝紫翼状护手（Crossguard）
  const guardMat = new THREE.MeshToonMaterial({
    color: 0x3849a8,
    gradientMap,
  });
  const guardDarkMat = new THREE.MeshStandardMaterial({
    color: 0x2d3b91,
    metalness: 0.55,
    roughness: 0.35,
  });

  const guardCenter = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 1), guardDarkMat);
  guardCenter.scale.set(1.25, 0.72, 0.75);
  guardCenter.position.y = 0.86;
  group.add(guardCenter);

  // 左右展翼护手
  [-1, 1].forEach((side) => {
    const wingGroup = new THREE.Group();

    const wingMain = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.13, 0.12), guardMat);
    wingMain.position.set(side * 0.38, 0.95, 0);
    wingMain.rotation.z = side * 0.34;
    wingGroup.add(wingMain);

    const wingTip = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.36, 4), guardDarkMat);
    wingTip.position.set(side * 0.72, 1.12, 0);
    wingTip.rotation.z = side * -0.92;
    wingGroup.add(wingTip);

    // 翼缘金饰
    const wingTrim = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.04, 0.135), goldMat);
    wingTrim.position.set(side * 0.38, 0.88, 0);
    wingTrim.rotation.z = side * 0.34;
    wingGroup.add(wingTrim);

    group.add(wingGroup);
  });

  // 护手中央镶嵌圣金宝石
  const gemMat = new THREE.MeshStandardMaterial({
    color: 0xffe465,
    emissive: new THREE.Color(0xfcc413),
    emissiveIntensity: 0.75,
    metalness: 0.3,
    roughness: 0.12,
  });
  const gemFront = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), gemMat);
  gemFront.scale.set(0.85, 1.25, 0.45);
  gemFront.position.set(0, 0.88, 0.14);
  group.add(gemFront);

  const gemBack = gemFront.clone();
  gemBack.position.z = -0.14;
  group.add(gemBack);

  // 3. 缠绳剑柄（翡翠深绿 + 金色菱纹环）
  const gripMat = new THREE.MeshToonMaterial({
    color: 0x1e5c4c,
    gradientMap,
  });
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.08, 0.76, 10), gripMat);
  grip.position.y = 1.36;
  group.add(grip);

  for (let i = 0; i < 4; i++) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.012, 6, 12), goldMat);
    band.position.y = 1.12 + i * 0.16;
    band.rotation.x = Math.PI / 2 + 0.18 * (i % 2 === 0 ? 1 : -1);
    group.add(band);
  }

  // 4. 剑首（Pommel）
  const pommel = new THREE.Mesh(new THREE.OctahedronGeometry(0.125, 0), guardDarkMat);
  pommel.scale.set(1, 1.35, 1);
  pommel.position.y = 1.82;
  group.add(pommel);

  const pommelRing = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.018, 8, 16), goldMat);
  pommelRing.position.y = 1.72;
  pommelRing.rotation.x = Math.PI / 2;
  group.add(pommelRing);

  return { group, bladeMat, gemMat };
}

/** 创建程序化 3D 王国之泪白龙（多节波浪龙躯 + 金色鬃毛 + 圣金鹿角） */
function buildProceduralLightDragon(gradientMap: THREE.DataTexture): {
  group: THREE.Group;
  segments: THREE.Mesh[];
  maneMeshes: THREE.Mesh[];
} {
  const group = new THREE.Group();
  const segments: THREE.Mesh[] = [];
  const maneMeshes: THREE.Mesh[] = [];

  const bodyMat = new THREE.MeshToonMaterial({
    color: 0xf9f6ec,
    emissive: new THREE.Color(0x52c8b0),
    emissiveIntensity: 0.22,
    gradientMap,
  });

  const maneMat = new THREE.MeshStandardMaterial({
    color: 0xf7d87c,
    emissive: new THREE.Color(0xe6b94c),
    emissiveIntensity: 0.52,
    roughness: 0.35,
  });

  const hornMat = new THREE.MeshStandardMaterial({
    color: 0xffe484,
    emissive: new THREE.Color(0x4fe3b5),
    emissiveIntensity: 0.38,
    metalness: 0.4,
    roughness: 0.25,
  });

  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x4fe3ff });

  const segCount = 34;
  for (let i = 0; i < segCount; i++) {
    const t = i / (segCount - 1);
    const radius =
      i === 0
        ? 0.145
        : Math.max(0.025, Math.sin(Math.pow(1 - t, 0.72) * Math.PI * 0.92) * 0.13);
    const seg = new THREE.Mesh(new THREE.SphereGeometry(radius, 12, 10), bodyMat);
    seg.scale.set(1.05, 0.92, 2.05);
    seg.userData.isDragon = true;
    group.add(seg);
    segments.push(seg);

    // 金色飘逸背脊鬃毛
    if (i > 0 && i < segCount - 2) {
      const mane = new THREE.Mesh(
        new THREE.ConeGeometry(radius * 0.62, radius * 2.1, 5),
        maneMat
      );
      mane.rotation.x = -0.45;
      mane.userData.isDragon = true;
      group.add(mane);
      maneMeshes.push(mane);
    }
  }

  // 龙首细节（吻部 + 圣金鹿角 + 澄澈苍青龙瞳 + 飘逸龙须）
  const head = segments[0];
  head.scale.set(1.05, 0.9, 1.45);
  const snout = new THREE.Mesh(new THREE.ConeGeometry(0.105, 0.34, 6), bodyMat);
  snout.rotation.x = Math.PI / 2;
  snout.position.set(0, -0.02, 0.2);
  snout.userData.isDragon = true;
  head.add(snout);

  [-1, 1].forEach((side) => {
    const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.026, 0.42, 6), hornMat);
    horn.position.set(side * 0.08, 0.17, -0.08);
    horn.rotation.x = -0.68;
    horn.rotation.z = side * -0.28;
    horn.userData.isDragon = true;
    head.add(horn);

    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), eyeMat);
    eye.position.set(side * 0.105, 0.04, 0.08);
    head.add(eye);
  });

  return { group, segments, maneMeshes };
}

/** 归一化外部加载的 .glb 模型尺寸并居中 */
function normalizeGlbModel(root: THREE.Object3D, targetHeight: number) {
  const box = new THREE.Box3().setFromObject(root);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);
  const maxDim = Math.max(size.x, size.y, size.z) || 1;
  const scale = targetHeight / maxDim;
  root.scale.setScalar(scale);
  root.position.sub(center.multiplyScalar(scale));
}

export const ThreeHyruleHero: React.FC<ThreeHyruleHeroProps> = ({
  era,
  bloodMoon = false,
  swordPulled,
  onPullSword,
  onDrainStamina,
  onDragonClick,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [pullProgress, setPullProgress] = useState(0);
  const [isPulling, setIsPulling] = useState(false);
  const [hasCustomGlb, setHasCustomGlb] = useState(false);
  const [dragonHovered, setDragonHovered] = useState(false);

  const swordPulledRef = useRef(swordPulled);
  const pullProgressRef = useRef(pullProgress);
  const eraRef = useRef(era);
  const bloodMoonRef = useRef(bloodMoon);
  const onDragonClickRef = useRef(onDragonClick);

  useEffect(() => {
    swordPulledRef.current = swordPulled;
  }, [swordPulled]);

  useEffect(() => {
    pullProgressRef.current = pullProgress;
  }, [pullProgress]);

  useEffect(() => {
    eraRef.current = era;
  }, [era]);

  useEffect(() => {
    bloodMoonRef.current = bloodMoon;
  }, [bloodMoon]);

  useEffect(() => {
    onDragonClickRef.current = onDragonClick;
  }, [onDragonClick]);

  // 长按 / 点击拔剑进度控制（消耗精力轮）
  useEffect(() => {
    if (!isPulling || swordPulled) return;
    const timer = window.setInterval(() => {
      onDrainStamina(5);
      setPullProgress((prev) => {
        const next = Math.min(100, prev + 6);
        if (next >= 100) {
          setIsPulling(false);
          playSwordPull();
          onPullSword();
          const rect = mountRef.current?.getBoundingClientRect();
          if (rect) {
            emitParticleBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 'zonai');
          }
        }
        return next;
      });
    }, 55);
    return () => window.clearInterval(timer);
  }, [isPulling, swordPulled, onDrainStamina, onPullSword]);

  // 松手回弹（若尚未完全拔出）
  useEffect(() => {
    if (isPulling || swordPulled || pullProgress === 0) return;
    const decay = window.setInterval(() => {
      setPullProgress((p) => Math.max(0, p - 8));
    }, 45);
    return () => window.clearInterval(decay);
  }, [isPulling, swordPulled, pullProgress]);

  // Three.js 主渲染循环
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 460;
    const height = container.clientHeight || 420;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 1.35, 6.2);
    camera.lookAt(0, 0.45, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const gradientMap = createToonGradientTexture();

    // 暖日晨曦 + 海拉鲁天光三点布光
    const hemiLight = new THREE.HemisphereLight(0xcdefff, 0x3b352a, 1.25);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff1cc, 2.2);
    sunLight.position.set(4.5, 6.5, 4.5);
    scene.add(sunLight);

    const rimLight = new THREE.PointLight(0x4fe3b5, 4.2, 12);
    rimLight.position.set(-2.5, 1.8, -1.8);
    scene.add(rimLight);

    const altarGlow = new THREE.PointLight(0x3cd3fc, 2.6, 8);
    altarGlow.position.set(0, -0.35, 0.8);
    scene.add(altarGlow);

    // 场景根组（支持拖拽 360° 观赏）
    const diorama = new THREE.Group();
    scene.add(diorama);

    // ===== 1. 海拉鲁时之石座（Pedestal of Time） =====
    const stoneMat = new THREE.MeshToonMaterial({
      color: 0x6f6c61,
      gradientMap,
    });
    const mossMat = new THREE.MeshToonMaterial({
      color: 0x4b7749,
      gradientMap,
    });
    const runeMat = new THREE.MeshBasicMaterial({
      color: 0x4fe3b5,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
    });

    const baseStep1 = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 2.05, 0.28, 8), stoneMat);
    baseStep1.position.y = -1.62;
    diorama.add(baseStep1);

    const baseStep2 = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.48, 0.34, 8), stoneMat);
    baseStep2.position.y = -1.32;
    diorama.add(baseStep2);

    const corePedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.92, 0.45, 8), stoneMat);
    corePedestal.position.y = -0.94;
    diorama.add(corePedestal);

    // 石座苔藓与小花点缀
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + 0.3;
      const moss = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18 + (i % 2) * 0.06, 0), mossMat);
      moss.scale.set(1.4, 0.45, 1.1);
      moss.position.set(Math.cos(ang) * 1.32, -1.43, Math.sin(ang) * 1.32);
      diorama.add(moss);
    }

    // 旋转佐纳乌 / 希卡符文光环
    const runeRingOuter = new THREE.Mesh(new THREE.RingGeometry(1.02, 1.1, 32), runeMat);
    runeRingOuter.rotation.x = -Math.PI / 2;
    runeRingOuter.position.y = -1.12;
    diorama.add(runeRingOuter);

    const runeRingInner = new THREE.Mesh(
      new THREE.RingGeometry(0.56, 0.61, 6),
      new THREE.MeshBasicMaterial({
        color: 0xe8c468,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
      })
    );
    runeRingInner.rotation.x = -Math.PI / 2;
    runeRingInner.position.y = -0.705;
    diorama.add(runeRingInner);

    // ===== 2. 3D 大师剑容器（支持 /models/master_sword.glb 自动热替换） =====
    const swordAnchor = new THREE.Group();
    swordAnchor.position.set(0, 0.25, 0);
    diorama.add(swordAnchor);

    const { group: procSword, bladeMat, gemMat } = buildProceduralMasterSword(gradientMap);
    swordAnchor.add(procSword);

    // 剑身环绕圣光光柱
    const auraBeamMat = new THREE.MeshBasicMaterial({
      color: 0x4fe3b5,
      transparent: true,
      opacity: 0.11,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const auraBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.65, 3.4, 16, 1, true), auraBeamMat);
    auraBeam.position.y = 0.65;
    diorama.add(auraBeam);

    // ===== 3. 远景悬浮小空岛 + 金黄银杏树冠 =====
    const floatingIslands: { mesh: THREE.Group; baseY: number; speed: number; phase: number }[] = [];
    const islandSpecs = [
      { x: -2.4, y: 1.45, z: -2.2, s: 0.62 },
      { x: 2.55, y: 1.05, z: -2.6, s: 0.72 },
      { x: -1.9, y: -0.35, z: -3.1, s: 0.48 },
    ];
    const ginkgoMat = new THREE.MeshToonMaterial({ color: 0xe8b948, gradientMap });
    const islandRockMat = new THREE.MeshToonMaterial({ color: 0x7b786c, gradientMap });

    islandSpecs.forEach((sp, idx) => {
      const ig = new THREE.Group();
      const rock = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.88, 6), islandRockMat);
      rock.rotation.x = Math.PI;
      ig.add(rock);

      const turf = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.6, 0.14, 6), mossMat);
      turf.position.y = 0.45;
      ig.add(turf);

      const tree = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), ginkgoMat);
      tree.position.set(0.12, 0.78, 0);
      ig.add(tree);

      ig.position.set(sp.x, sp.y, sp.z);
      ig.scale.setScalar(sp.s);
      diorama.add(ig);
      floatingIslands.push({ mesh: ig, baseY: sp.y, speed: 0.7 + idx * 0.2, phase: idx * 2.1 });
    });

    // ===== 4. 3D 巡游白龙（支持 /models/light_dragon.glb 热替换） =====
    const dragonHolder = new THREE.Group();
    scene.add(dragonHolder);
    const { group: procDragon, segments: dragonSegments, maneMeshes } = buildProceduralLightDragon(gradientMap);
    dragonHolder.add(procDragon);
    let customDragonLoaded = false;

    // ===== 5. 飘升海拉鲁光尘粒子 =====
    const moteCount = 65;
    const motePositions = new Float32Array(moteCount * 3);
    const moteSpeeds = new Float32Array(moteCount);
    for (let i = 0; i < moteCount; i++) {
      const r = 0.65 + Math.random() * 2.5;
      const a = Math.random() * Math.PI * 2;
      motePositions[i * 3] = Math.cos(a) * r;
      motePositions[i * 3 + 1] = -1.6 + Math.random() * 4.2;
      motePositions[i * 3 + 2] = Math.sin(a) * r;
      moteSpeeds[i] = 0.004 + Math.random() * 0.009;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
    const moteMat = new THREE.PointsMaterial({
      color: 0xffe994,
      size: 0.065,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    const motes = new THREE.Points(moteGeo, moteMat);
    diorama.add(motes);

    // ===== 静默探测 /models/*.glb（用户放入 Sketchfab 真模型后自动热替换） =====
    const gltfLoader = new GLTFLoader();
    fetch('/models/master_sword.glb', { method: 'HEAD' })
      .then((res) => {
        if (res.ok && (res.headers.get('content-type') || '').includes('model')) {
          gltfLoader.load('/models/master_sword.glb', (gltf) => {
            normalizeGlbModel(gltf.scene, 3.4);
            swordAnchor.remove(procSword);
            swordAnchor.add(gltf.scene);
            setHasCustomGlb(true);
          });
        }
      })
      .catch(() => {});

    fetch('/models/light_dragon.glb', { method: 'HEAD' })
      .then((res) => {
        if (res.ok && (res.headers.get('content-type') || '').includes('model')) {
          gltfLoader.load('/models/light_dragon.glb', (gltf) => {
            normalizeGlbModel(gltf.scene, 2.2);
            gltf.scene.traverse((child) => {
              child.userData.isDragon = true;
            });
            dragonHolder.remove(procDragon);
            dragonHolder.add(gltf.scene);
            customDragonLoaded = true;
          });
        }
      })
      .catch(() => {});

    // ===== 拖拽旋转 + Raycaster 点击 3D 白龙 =====
    let isDragging = false;
    let prevX = 0;
    let targetRotY = -0.25;
    let currentRotY = -0.25;
    let targetTiltX = 0.04;
    let currentTiltX = 0.04;
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const getPointerNDC = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      getPointerNDC(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(dragonHolder.children, true);
      if (hits.length > 0) {
        playGoddessHeal();
        emitParticleBurst(e.clientX, e.clientY, 'dragon');
        onDragonClickRef.current();
        return;
      }
      isDragging = true;
      prevX = e.clientX;
    };

    const onPointerMove = (e: PointerEvent) => {
      getPointerNDC(e);
      if (isDragging) {
        const dx = e.clientX - prevX;
        targetRotY += dx * 0.0085;
        prevX = e.clientX;
      } else {
        targetTiltX = pointer.y * 0.12;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(dragonHolder.children, true);
        setDragonHovered(hits.length > 0);
      }
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 460;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // ===== 动画主循环 =====
    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      const t = clock.getElapsedTime();
      const isTotk = eraRef.current === 'totk';
      const isBlood = bloodMoonRef.current;

      // 根据血月 / 王国之泪 / 旷野之息实时联动 3D 光照与圣光色调
      const primaryGlowHex = isBlood ? 0xff2b4a : isTotk ? 0x4fe3b5 : 0x3cd3fc;
      rimLight.color.setHex(primaryGlowHex);
      altarGlow.color.setHex(isBlood ? 0xff1e3c : isTotk ? 0xe8c468 : 0x3cd3fc);
      runeMat.color.setHex(primaryGlowHex);
      auraBeamMat.color.setHex(primaryGlowHex);
      moteMat.color.setHex(isBlood ? 0xff4d6d : isTotk ? 0xffe994 : 0x8be9ff);

      // 缓慢自转 + 拖拽阻尼
      if (!isDragging) {
        targetRotY += 0.0028;
      }
      currentRotY += (targetRotY - currentRotY) * 0.07;
      currentTiltX += (targetTiltX - currentTiltX) * 0.06;
      diorama.rotation.y = currentRotY;
      diorama.rotation.x = currentTiltX;

      // 大师剑拔出 & 悬浮觉醒动画
      const pulled = swordPulledRef.current;
      const prog = pullProgressRef.current / 100;
      const targetSwordY = pulled ? 0.92 + Math.sin(t * 2.2) * 0.1 : 0.25 + prog * 0.72;
      swordAnchor.position.y += (targetSwordY - swordAnchor.position.y) * 0.1;

      // 拔剑抖动反馈
      if (!pulled && prog > 0.05) {
        swordAnchor.position.x = (Math.random() - 0.5) * 0.045 * prog;
      } else {
        swordAnchor.position.x *= 0.85;
      }

      if (pulled) {
        swordAnchor.rotation.y += 0.015;
      } else {
        swordAnchor.rotation.y *= 0.9;
      }

      // 剑身觉醒发光
      const glowTarget = pulled ? 0.95 : 0.22 + prog * 0.7;
      bladeMat.emissive.setHex(isTotk ? 0x4fe3b5 : 0x3cd3fc);
      bladeMat.emissiveIntensity += (glowTarget - bladeMat.emissiveIntensity) * 0.1;
      gemMat.emissiveIntensity = 0.65 + Math.sin(t * 3.5) * 0.25 + (pulled ? 0.5 : 0);
      auraBeamMat.opacity = pulled ? 0.24 + Math.sin(t * 3) * 0.06 : 0.09 + prog * 0.16;

      // 石座符文环旋转
      runeRingOuter.rotation.z = t * 0.35;
      runeRingInner.rotation.z = -t * 0.55;

      // 浮空岛柔和呼吸漂浮
      floatingIslands.forEach((item) => {
        item.mesh.position.y = item.baseY + Math.sin(t * item.speed + item.phase) * 0.14;
      });

      // 3D 白龙天空盘旋波浪游动
      const dragonOrbitAngle = t * 0.32;
      if (customDragonLoaded) {
        dragonHolder.position.set(
          Math.cos(dragonOrbitAngle) * 2.5,
          1.95 + Math.sin(t * 0.9) * 0.25,
          -1.2 + Math.sin(dragonOrbitAngle) * 1.1
        );
        dragonHolder.rotation.y = -dragonOrbitAngle;
      } else {
        for (let i = 0; i < dragonSegments.length; i++) {
          const delay = i * 0.045;
          const phase = t * 0.58 - delay;
          const x = Math.cos(phase) * 2.55;
          const z = -1.15 + Math.sin(phase) * 1.45;
          const y = 1.95 + Math.sin(phase * 2.4) * 0.24;
          dragonSegments[i].position.set(x, y, z);

          // 每一节都沿运动切线朝向，形成无缝连贯的游龙身躯
          const nextPhase = phase + 0.06;
          const nx = Math.cos(nextPhase) * 2.55;
          const nz = -1.15 + Math.sin(nextPhase) * 1.45;
          const ny = 1.95 + Math.sin(nextPhase * 2.4) * 0.24;
          dragonSegments[i].lookAt(nx, ny, nz);

          if (i > 0 && i - 1 < maneMeshes.length) {
            maneMeshes[i - 1].position.set(x, y + 0.11, z);
            maneMeshes[i - 1].lookAt(nx, ny + 0.11, nz);
          }
        }
      }

      // 飘升光尘更新
      const posAttr = moteGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < moteCount; i++) {
        let py = posAttr.getY(i) + moteSpeeds[i] * (pulled ? 2.2 : 1);
        if (py > 2.6) py = -1.6;
        posAttr.setY(i, py);
      }
      posAttr.needsUpdate = true;

      renderer.render(scene, camera);
      animId = window.requestAnimationFrame(animate);
    };

    animId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(animId);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      gradientMap.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative h-[360px] sm:h-[500px] w-full select-none">
      {/* 柔和底部圣光光晕，让 3D 石座自然悬浮融入天空全景（彻底告别黑框割裂感！） */}
      <div
        className="pointer-events-none absolute inset-x-8 bottom-14 h-44 rounded-full blur-3xl opacity-55 transition-colors duration-700"
        style={{
          background: bloodMoon
            ? 'radial-gradient(circle, rgba(255,35,68,0.45) 0%, transparent 72%)'
            : era === 'totk'
            ? 'radial-gradient(circle, rgba(79,227,181,0.34) 0%, rgba(255,228,101,0.16) 45%, transparent 75%)'
            : 'radial-gradient(circle, rgba(60,211,252,0.36) 0%, rgba(255,228,101,0.14) 45%, transparent 75%)',
        }}
      />

      {/* Three.js 透明全融实时 3D 画布 */}
      <div
        ref={mountRef}
        style={{ touchAction: 'pan-y' }}
        className={`relative z-10 w-full h-full ${dragonHovered ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'}`}
        title="拖拽 360° 观赏 3D 大师剑，或点击天际盘旋的 3D 白龙"
      />

      {/* 左上角 3D 状态浮标 */}
      <div className="pointer-events-none absolute top-2 left-2 z-20 flex flex-wrap items-center gap-2">
        <span className="hyrule-chip px-2.5 py-1 text-[10px] font-mono-tech text-[#E9E1D1]">
          3D WEBGL · {hasCustomGlb ? 'CUSTOM .GLB' : 'CEL-SHADED'}
        </span>
        {dragonHovered && (
          <span className="hyrule-chip px-2.5 py-1 text-[11px] text-[#FFE465] animate-pulse">
            ✦ 点击白龙拾取「白龙之鳞」
          </span>
        )}
      </div>

      {/* 底部互动操控栏：长按拔出大师剑 */}
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2 w-[92%] max-w-xs">
        {!swordPulled ? (
          <>
            <button
              type="button"
              onMouseDown={() => setIsPulling(true)}
              onMouseUp={() => setIsPulling(false)}
              onMouseLeave={() => setIsPulling(false)}
              onTouchStart={(e) => {
                e.preventDefault();
                setIsPulling(true);
              }}
              onTouchEnd={() => setIsPulling(false)}
              onClick={() => {
                // 单击也推进 34%，方便轻量访客点 3 下即可拔出
                onDrainStamina(12);
                setPullProgress((prev) => {
                  const next = Math.min(100, prev + 36);
                  if (next >= 100) {
                    playSwordPull();
                    onPullSword();
                  }
                  return next;
                });
              }}
              className="hyrule-btn hyrule-btn-gold w-full justify-center py-2 px-4 text-xs sm:text-sm font-semibold italic"
            >
              <Sword className="w-4 h-4 text-[#FFE465]" />
              <span>
                {pullProgress > 0
                  ? `拔剑蓄力中… ${Math.round(pullProgress)}%`
                  : '长按或连点 · 拔出大师剑'}
              </span>
              <span className="hyrule-keycap">A</span>
            </button>

            {pullProgress > 0 && (
              <div className="w-full h-1.5 bg-black/70 border border-[#E2DED3]/35 overflow-hidden">
                <div
                  className="h-full transition-all duration-75"
                  style={{
                    width: `${pullProgress}%`,
                    background:
                      era === 'totk'
                        ? 'linear-gradient(90deg, #4FE3B5, #FFE465)'
                        : 'linear-gradient(90deg, #3CD3FC, #FFE465)',
                  }}
                />
              </div>
            )}
          </>
        ) : (
          <div className="hyrule-panel px-4 py-2 text-center w-full">
            <div className="flex items-center justify-center gap-1.5 text-xs font-semibold italic text-[#FFE465]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>大师剑已觉醒 · 拖拽 360° 鉴赏</span>
            </div>
          </div>
        )}

        <div className="pointer-events-none flex items-center gap-1.5 text-[11px] italic text-[#E9E1D1]/75 drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
          <RotateCcw className="w-3 h-3" />
          <span>拖拽旋转石座 · 点击高空 3D 白龙掉落鳞片</span>
        </div>
      </div>
    </div>
  );
};
