import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';

export type AnimeShaderVfxId =
  | 'jjk_void'
  | 'jjk_shrine'
  | 'jjk_hakari'
  | 'jjk_shadow'
  | 'jjk_love'
  | 'jjk_blackflash'
  | 'jjk_purple'
  | 'ds_hinokami'
  | 'ds_rengoku'
  | 'ds_water'
  | 'ds_thunder'
  | 'ds_insect'
  | null;

interface WebglAnimeShaderVfxProps {
  vfxId: AnimeShaderVfxId;
  onComplete: () => void;
}

interface VfxMeta {
  mode: number;
  durationMs: number;
  jpMain: string;
  jpSub: string;
  cutInLine: string;
  enTag: string;
  accent: string;
  particleColorA: string;
  particleColorB: string;
  cutInPortrait: string;
  backdropImage?: string;
  shake?: boolean;
  seal?: string;
}

const VFX_META: Record<Exclude<AnimeShaderVfxId, null>, VfxMeta> = {
  jjk_void: {
    mode: 0,
    durationMs: 3100,
    jpMain: '領域展開',
    jpSub: '無量空処',
    cutInLine: '「領域展開 —— 無量空処」',
    enTag: 'UNLIMITED VOID · GOJO SATORU',
    accent: '#38BDF8',
    particleColorA: '#BAE6FD',
    particleColorB: '#C084FC',
    cutInPortrait: '/art/jjk-sorcerer-standee.webp',
    backdropImage: '/art/domain-unlimited-void.webp?v=1',
  },
  jjk_shrine: {
    mode: 1,
    durationMs: 3100,
    jpMain: '領域展開',
    jpSub: '伏魔御廚子',
    cutInLine: '「領域展開 —— 伏魔御廚子」',
    enTag: 'MALEVOLENT SHRINE · RYOMEN SUKUNA',
    accent: '#FF1E42',
    particleColorA: '#FF2E54',
    particleColorB: '#FDE047',
    cutInPortrait: '/art/jjk-char-sukuna.webp?v=1',
    backdropImage: '/art/domain-malevolent-shrine.webp?v=1',
    shake: true,
  },
  jjk_hakari: {
    mode: 2,
    durationMs: 3800,
    jpMain: '坐殺博徒',
    jpSub: '私鉄純愛列車',
    cutInLine: '「領域展開 —— 坐殺博徒!!」',
    enTag: 'IDLE DEATH GAMBLE · 4m11s JACKPOT',
    accent: '#10B981',
    particleColorA: '#34D399',
    particleColorB: '#FACC15',
    cutInPortrait: '/art/jjk-char-hakari.webp?v=3',
    backdropImage: '/art/domain-hakari-station.webp?v=1',
  },
  jjk_shadow: {
    mode: 3,
    durationMs: 3000,
    jpMain: '領域展開',
    jpSub: '嵌合暗翳庭',
    cutInLine: '「領域展開 —— 嵌合暗翳庭」',
    enTag: 'CHIMERA SHADOW GARDEN · TEN SHADOWS',
    accent: '#2DD4BF',
    particleColorA: '#2DD4BF',
    particleColorB: '#FACC15',
    cutInPortrait: '/art/jjk-char-megumi.webp?v=1',
  },
  jjk_love: {
    mode: 4,
    durationMs: 2900,
    jpMain: '領域展開',
    jpSub: '真贋相愛',
    cutInLine: '「領域展開 —— 真贋相愛」',
    enTag: 'AUTHENTIC MUTUAL LOVE · YUTA OKKOTSU',
    accent: '#A855F7',
    particleColorA: '#E9D5FF',
    particleColorB: '#38BDF8',
    cutInPortrait: '/art/jjk-char-yuta.webp?v=1',
  },
  jjk_blackflash: {
    mode: 5,
    durationMs: 1650,
    jpMain: '黒閃!!',
    jpSub: '二点五乗',
    cutInLine: '「誤差 0.000001 秒 —— 黒閃!!」',
    enTag: 'BLACK FLASH · 2.5 POWER IMPACT',
    accent: '#FF1E42',
    particleColorA: '#FF1E42',
    particleColorB: '#FFFFFF',
    cutInPortrait: '/art/jjk-sorcerer-standee.webp',
    shake: true,
  },
  jjk_purple: {
    mode: 6,
    durationMs: 2800,
    jpMain: '虚式「茈」',
    jpSub: '蒼 × 赫',
    cutInLine: '「順転と反転 —— 虚式『茈』」',
    enTag: 'HOLLOW TECHNIQUE : PURPLE',
    accent: '#C084FC',
    particleColorA: '#38BDF8',
    particleColorB: '#FF2E54',
    cutInPortrait: '/art/jjk-sorcerer-standee.webp',
    backdropImage: '/art/domain-unlimited-void.webp?v=1',
    shake: true,
  },
  ds_hinokami: {
    mode: 7,
    durationMs: 3100,
    jpMain: 'ヒノカミ神楽',
    jpSub: '日暈の龍・頭舞い',
    cutInLine: '「ヒノカミ神楽 —— 日暈の龍・頭舞い!!」',
    enTag: 'HINOKAMI KAGURA · SUN DRAGON HALO',
    accent: '#F97316',
    particleColorA: '#FEF08A',
    particleColorB: '#EF4444',
    cutInPortrait: '/art/kn-char-tanjiro.webp?v=1',
    backdropImage: '/art/domain-hinokami-dragon.webp?v=1',
    seal: '日',
  },
  ds_rengoku: {
    mode: 8,
    durationMs: 3000,
    jpMain: '炎の呼吸 奥義',
    jpSub: '玖ノ型・煉獄',
    cutInLine: '「心を燃やせ —— 玖ノ型・煉獄!!」',
    enTag: 'FLAME BREATHING 9TH FORM · RENGOKU',
    accent: '#EF4444',
    particleColorA: '#FDE047',
    particleColorB: '#DC2626',
    cutInPortrait: '/art/kn-char-rengoku.webp?v=1',
    backdropImage: '/art/domain-hinokami-dragon.webp?v=1',
    shake: true,
    seal: '炎',
  },
  ds_water: {
    mode: 9,
    durationMs: 2950,
    jpMain: '水の呼吸',
    jpSub: '拾壹ノ型・凪',
    cutInLine: '「水の呼吸 拾壹ノ型 —— 凪」',
    enTag: 'WATER BREATHING 11TH FORM · DEAD CALM',
    accent: '#38BDF8',
    particleColorA: '#BAE6FD',
    particleColorB: '#FFFFFF',
    cutInPortrait: '/art/kn-char-giyu.webp?v=1',
    seal: '水',
  },
  ds_thunder: {
    mode: 10,
    durationMs: 2350,
    jpMain: '雷の呼吸 壹ノ型',
    jpSub: '霹靂一閃・神速',
    cutInLine: '「雷の呼吸 壹ノ型 —— 霹靂一閃・神速!!」',
    enTag: 'THUNDERCLAP AND FLASH · GODSPEED',
    accent: '#FACC15',
    particleColorA: '#FEF08A',
    particleColorB: '#38BDF8',
    cutInPortrait: '/art/kn-char-zenitsu.webp?v=1',
    shake: true,
    seal: '雷',
  },
  ds_insect: {
    mode: 11,
    durationMs: 2950,
    jpMain: '蟲の呼吸',
    jpSub: '蝶ノ舞・戯れ',
    cutInLine: '「蟲の呼吸 —— 蝶ノ舞・戯れ」',
    enTag: 'INSECT BREATHING · BUTTERFLY DANCE',
    accent: '#C084FC',
    particleColorA: '#E9D5FF',
    particleColorB: '#2DD4BF',
    cutInPortrait: '/art/kn-char-shinobu.webp?v=1',
    seal: '蟲',
  },
};

const VERTEX_SHADER = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

/**
 * 剧场版级 GPU GLSL 光效叠加着色器（与手绘领域/火龙原画底图 screen 融合，彻底消除“塑料纯噪声”感）
 */
const FRAGMENT_SHADER = `
precision highp float;

varying vec2 vUv;
uniform float uTime;
uniform float uProgress;
uniform vec2 uResolution;
uniform int uMode;

const float PI = 3.14159265359;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = rot * p * 2.04 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

float ridgeFbm(vec2 p) {
  float v = 0.0;
  float a = 0.55;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 5; i++) {
    float n = 1.0 - abs(noise(p) * 2.0 - 1.0);
    v += a * n * n;
    p = rot * p * 2.15 + vec2(3.1, 5.4);
    a *= 0.5;
  }
  return v;
}

float voronoi(vec2 x) {
  vec2 n = floor(x);
  vec2 f = fract(x);
  float md = 8.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j));
      vec2 o = vec2(hash21(n + g), hash21(n + g + 17.3));
      o = 0.5 + 0.45 * sin(uTime * 1.9 + 6.2831 * o);
      vec2 r = g + o - f;
      md = min(md, dot(r, r));
    }
  }
  return sqrt(md);
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution.xy) / min(uResolution.x, uResolution.y);
  float r = length(uv);
  float ang = atan(uv.y, uv.x);
  float p = uProgress;
  float t = uTime;

  float env = smoothstep(0.0, 0.08, p) * (1.0 - smoothstep(0.86, 1.0, p));
  vec3 col = vec3(0.0);
  float alpha = 0.0;

  // MODE 0: 无量空处 —— 爱因斯坦光子环 + 极速星光射线（叠加在手绘宇宙视界之上）
  if (uMode == 0) {
    float holeR = mix(0.06, 0.19, smoothstep(0.08, 0.45, p));
    float ringDist = abs(r - holeR);
    float photon = 0.0045 / (ringDist + 0.0038);
    float rays = pow(max(0.0, sin(ang * 32.0 + fbm(vec2(ang * 3.0, t)) * 4.0 - t * 2.8)), 12.0) * smoothstep(holeR, 0.72, r) * exp(-r * 1.7);
    float wave = exp(-abs(r - p * 1.05) * 26.0) * (1.0 - p);

    col += vec3(0.75, 0.96, 1.0) * photon * 0.75;
    col += vec3(0.62, 0.36, 1.0) * exp(-abs(r - (holeR + 0.04)) * 22.0) * 0.8;
    col += vec3(0.9, 0.98, 1.0) * (rays * 0.85 + wave * 1.8);
    // 初期纯白六眼瞬闪
    col += vec3(0.85, 0.96, 1.0) * exp(-pow((p - 0.24) * 18.0, 2.0)) * 0.85;
    alpha = clamp(length(col) * 0.85 * env, 0.0, 0.95);
  }

  // MODE 1: 伏魔御厨子 —— 18 连极致锐利解/捌空间斩击裂痕（叠加在血狱伏魔殿原画之上）
  else if (uMode == 1) {
    float slashSum = 0.0;
    for (int i = 0; i < 18; i++) {
      float fi = float(i);
      float triggerP = 0.16 + fi * 0.04;
      float dt = p - triggerP;
      if (dt > 0.0 && dt < 0.22) {
        float life = 1.0 - dt / 0.22;
        float a = hash21(vec2(fi, 19.3)) * PI;
        vec2 nDir = vec2(cos(a), sin(a));
        float off = (hash21(vec2(fi, 47.1)) - 0.5) * 0.85;
        float d = abs(dot(uv, nDir) - off);
        slashSum += (0.002 / (d + 0.0014)) * pow(life, 1.3);
      }
    }
    col += vec3(1.0, 0.95, 0.94) * slashSum * 1.25;
    col += vec3(1.0, 0.08, 0.18) * clamp(slashSum, 0.0, 2.5) * 0.85;
    // 高速斩击红白反闪
    float impact = exp(-pow((p - 0.22) * 20.0, 2.0));
    col += vec3(1.0, 0.2, 0.25) * impact * 0.9;
    alpha = clamp(length(col) * 0.9 * env, 0.0, 0.96);
  }

  // MODE 2: 秤金次 坐杀搏徒 —— 翡翠电浆射线 + 777 确变冲击波（叠加在私铁纯爱列车站台原画之上）
  else if (uMode == 2) {
    float beams = pow(max(0.0, sin(ang * 14.0 + t * 4.5)), 10.0) * smoothstep(0.15, 0.85, r);
    float spark = pow(ridgeFbm(vec2(ang * 3.0, r * 6.0 - t * 3.8)), 2.8) * smoothstep(0.2, 0.9, r);
    float jackpotBoost = smoothstep(0.46, 0.58, p);

    col += vec3(0.06, 0.95, 0.58) * (beams * 0.65 + spark * 0.75);
    col += vec3(1.0, 0.86, 0.28) * beams * 0.45 * jackpotBoost;

    // 777 中奖瞬间双环冲击波
    float w1 = (p - 0.48) * 2.4;
    if (w1 > 0.0) {
      float ring = exp(-abs(r - w1) * 28.0) * (1.0 - smoothstep(0.45, 1.0, w1));
      col += vec3(0.65, 1.0, 0.78) * ring * 2.4;
    }
    alpha = clamp(length(col) * 0.78 * env, 0.0, 0.92);
  }

  // MODE 3: 伏黑惠 嵌合暗翳庭 —— 沸腾液态黑影海 + 幽蓝灵光浪缘
  else if (uMode == 3) {
    float floodY = mix(-0.65, 0.32, smoothstep(0.12, 0.58, p));
    float wave = fbm(vec2(uv.x * 4.0 + t * 0.6, uv.y * 2.6 - t * 0.95)) * 0.18;
    float inShadow = smoothstep(floodY + wave + 0.03, floodY + wave - 0.03, uv.y);
    float inkSwirl = fbm(uv * 5.0 + vec2(sin(t), cos(t)) * 0.45);
    vec3 darkSky = mix(vec3(0.01, 0.025, 0.05), vec3(0.03, 0.12, 0.16), inkSwirl);
    vec3 liquidInk = mix(vec3(0.004, 0.006, 0.01), vec3(0.02, 0.18, 0.22), pow(inkSwirl, 2.8));
    float rim = exp(-abs(uv.y - (floodY + wave)) * 34.0);
    col = mix(darkSky, liquidInk, inShadow) + vec3(0.18, 0.95, 0.84) * rim * 1.45;
    alpha = clamp(0.88 * env, 0.0, 0.94);
  }

  // MODE 4: 乙骨忧太 真赝相爱 —— 无限发光咒剑光柱地平线
  else if (uMode == 4) {
    float mist = fbm(vec2(uv.x * 2.8 - t * 0.4, uv.y * 2.2 + t * 0.25));
    col = mix(vec3(0.04, 0.015, 0.09), vec3(0.22, 0.08, 0.42), mist);
    float pillars = pow(max(0.0, sin(uv.x * 42.0 + fbm(vec2(uv.x * 6.0, 1.0)) * 5.0)), 18.0);
    float heightMask = smoothstep(0.42, -0.35, uv.y) * smoothstep(-0.52, -0.05, uv.y);
    col += mix(vec3(0.45, 0.92, 1.0), vec3(0.88, 0.62, 1.0), mist) * pillars * heightMask * 2.4;
    float horizon = 0.009 / (abs(uv.y + 0.05) + 0.009);
    col += vec3(0.8, 0.95, 1.0) * horizon * 0.7;
    alpha = clamp(0.86 * env, 0.0, 0.94);
  }

  // MODE 5: 黑闪 BLACK FLASH × 2.5 —— MAPPA 前 3 帧极简黑白闪 + 极锐利黑核猩红电浆
  else if (uMode == 5) {
    if (p < 0.08) {
      col = vec3(1.0);
      alpha = 0.96;
    } else if (p < 0.14) {
      col = vec3(0.01, 0.0, 0.008);
      alpha = 0.97;
    } else {
      float localP = (p - 0.14) / 0.86;
      float radial = abs(sin(ang * 4.0 + fbm(uv * 6.2 + t * 3.2) * 3.2));
      float boltDist = radial * (r + 0.1);
      float crimsonGlow = 0.012 / (boltDist + 0.008) * exp(-r * 1.1);
      float blackCore = smoothstep(0.014, 0.003, boltDist) * smoothstep(0.025, 0.11, r);
      float shock = exp(-abs(r - localP * 0.98) * 32.0) * (1.0 - localP);

      col = vec3(0.02, 0.002, 0.008);
      col += vec3(1.0, 0.06, 0.22) * crimsonGlow * (1.2 - localP * 0.55);
      col += vec3(1.0, 0.88, 0.92) * shock * 2.2;
      col = mix(col, vec3(0.005, 0.0, 0.004), clamp(blackCore * 0.96, 0.0, 0.96));
      alpha = clamp(0.92 * (1.0 - smoothstep(0.76, 1.0, p)), 0.0, 0.96);
    }
  }

  // MODE 6: 虚式「茈」—— 苍蓝与赫红双涡旋高速对撞 + 贯穿横幅紫光湮灭柱
  else if (uMode == 6) {
    float mergeT = smoothstep(0.14, 0.48, p);
    float sep = mix(0.48, 0.0, mergeT * mergeT);
    float orbit = mergeT * 1.15;
    vec2 bluePos = vec2(-cos(orbit), sin(orbit) * 0.3) * sep;
    vec2 redPos = -bluePos;

    if (p < 0.49) {
      float db = length(uv - bluePos);
      float dr = length(uv - redPos);
      vec3 cBlue = vec3(0.15, 0.78, 1.0) * (0.032 / (db + 0.018));
      vec3 cRed = vec3(1.0, 0.12, 0.26) * (0.032 / (dr + 0.018));
      col = cBlue + cRed + vec3(1.0) * (smoothstep(0.048, 0.008, db) + smoothstep(0.048, 0.008, dr));
    } else {
      float bp = (p - 0.49) / 0.51;
      float n = fbm(vec2(ang * 3.5, r * 5.5 - t * 5.2));
      float wave = exp(-abs(r - bp * 1.2) * 22.0) * (1.0 - bp);
      float beam = 0.014 / (abs(uv.y) + 0.012) * (1.0 - bp) * (0.75 + 0.4 * n);
      float flash = exp(-bp * 12.0);
      col = vec3(0.68, 0.22, 1.0) * (exp(-r * 3.8) * (1.3 + n) + wave * 2.5 + beam * 1.35);
      col += vec3(0.98, 0.88, 1.0) * (smoothstep(0.14, 0.0, r) * (1.0 - bp * 0.7) + flash * 1.8);
    }
    alpha = clamp(length(col) * 0.88 * env, 0.0, 0.96);
  }

  // MODE 7: 火之神神乐 —— 极锐利炽白日轮斩弧 + 浮世绘烈焰光晕（叠加在手绘 Ufotable 火龙原画上！）
  else if (uMode == 7) {
    float targetR = mix(0.2, 0.39, smoothstep(0.15, 0.52, p));
    float spinAng = ang - t * 4.8;
    vec2 pPolar = vec2(cos(spinAng), sin(spinAng)) * 3.0 + uv * 1.8;
    float flameN = fbm(pPolar * 2.0 - vec2(t * 1.8, 0.0));

    float sweep = smoothstep(0.14, 0.6, p) * 2.0 * PI;
    float normA = mod(ang + PI + t * 3.0, 2.0 * PI);
    float arcMask = smoothstep(sweep + 0.25, sweep - 0.12, normA);

    // 极锐利炽白刀光环 + 紧致金红火舌（不再糊成一团大橙饼！）
    float blade = exp(-abs(r - targetR) * 85.0) * mix(arcMask, 1.0, smoothstep(0.55, 0.72, p));
    float fireRibbon = exp(-abs(r - targetR + (flameN - 0.5) * 0.11) * 26.0) * flameN * mix(arcMask, 1.0, smoothstep(0.55, 0.72, p));
    float shock = exp(-abs(r - (p - 0.2) * 1.25) * 28.0) * (1.0 - p);

    col += vec3(1.0, 0.28, 0.03) * fireRibbon * 1.8;
    col += vec3(1.0, 0.85, 0.28) * pow(fireRibbon, 1.6) * 1.6;
    col += vec3(1.0, 0.98, 0.90) * (blade * 1.85 + shock * 1.1);
    alpha = clamp(length(col) * 0.82 * env, 0.0, 0.92);
  }

  // MODE 8: 炎之呼吸 玖之型·炼狱 —— 炽焰冲击波纹 + 中心炽白爆发（叠加在火龙原画上）
  else if (uMode == 8) {
    float rays = pow(max(0.0, sin(ang * 18.0 + fbm(vec2(ang * 4.0, r * 4.0 - t * 5.0)) * 4.0)), 8.0);
    float wave1 = exp(-abs(r - p * 1.15) * 22.0) * (1.0 - p);
    float wave2 = exp(-abs(r - max(0.0, p - 0.18) * 1.25) * 26.0) * (1.0 - p);
    float core = exp(-r * 6.5) * (1.2 - p * 0.6);

    col += vec3(1.0, 0.35, 0.04) * rays * exp(-r * 1.3) * 1.1;
    col += vec3(1.0, 0.78, 0.25) * (wave1 + wave2) * 1.8;
    col += vec3(1.0, 0.96, 0.85) * core * 1.5;
    alpha = clamp(length(col) * 0.85 * env, 0.0, 0.92);
  }

  // MODE 9: 水之呼吸 拾壹之型·凪 —— 深蓝静谧镜面焦散 + 同心清冽水纹 + 8 连寒冰斩弧
  else if (uMode == 9) {
    vec2 waterUv = vec2(uv.x * 4.6, uv.y * 5.8 - t * 0.45);
    float caust = pow(1.0 - voronoi(waterUv), 3.8);
    float deepNoise = fbm(uv * 3.2 + vec2(t * 0.22, -t * 0.18));

    col = mix(vec3(0.008, 0.04, 0.12), vec3(0.03, 0.18, 0.42), deepNoise);
    col += vec3(0.28, 0.84, 1.0) * caust * 0.8;

    for (int i = 0; i < 4; i++) {
      float fi = float(i);
      float ripR = fract(p * 1.35 + fi * 0.25) * 0.92;
      float ring = exp(-abs(r - ripR) * 52.0) * (1.0 - ripR);
      col += vec3(0.76, 0.97, 1.0) * ring * 1.55;
    }

    for (int j = 0; j < 8; j++) {
      float fj = float(j);
      float sp = p - (0.28 + fj * 0.07);
      if (sp > 0.0 && sp < 0.2) {
        float life = 1.0 - sp / 0.2;
        float a = 0.28 + fj * 0.45;
        float d = abs(dot(uv, vec2(cos(a), sin(a))) - (fj - 3.5) * 0.09);
        col += vec3(0.88, 0.99, 1.0) * (0.0022 / (d + 0.0018)) * life;
      }
    }
    alpha = clamp(0.86 * env, 0.0, 0.94);
  }

  // MODE 10: 雷之呼吸 霹雳一闪·神速 —— 漆黑蓄力一闪 + 极锐利高压金青分形电弧
  else if (uMode == 10) {
    if (p < 0.2) {
      float chargeLine = 0.0028 / (abs(uv.y) + 0.0022) * smoothstep(0.0, 0.2, p);
      col = vec3(0.008, 0.01, 0.025) + vec3(1.0, 0.9, 0.35) * chargeLine * 1.7;
      alpha = 0.94;
    } else {
      float lp = (p - 0.2) / 0.8;
      float rotA = -0.3;
      vec2 ruv = vec2(uv.x * cos(rotA) - uv.y * sin(rotA), uv.x * sin(rotA) + uv.y * cos(rotA));
      float j1 = (fbm(vec2(ruv.x * 8.5 - t * 16.0, 1.2)) - 0.5) * 0.22;
      float j2 = (fbm(vec2(ruv.x * 13.0 + t * 18.0, 4.7)) - 0.5) * 0.34;

      float d1 = abs(ruv.y + j1);
      float d2 = abs(ruv.y + j2 - 0.07);
      float d3 = abs(ruv.y - j1 * 1.25 + 0.1);

      float boltMain = 0.01 / (d1 + 0.0045);
      float boltSub = 0.005 / (d2 + 0.005) + 0.0045 / (d3 + 0.005);
      float flash = exp(-lp * 12.0);

      col = vec3(0.01, 0.015, 0.045);
      col += vec3(1.0, 0.86, 0.20) * (boltMain * 1.2 + boltSub * 0.85) * (1.1 - lp * 0.72);
      col += vec3(0.28, 0.88, 1.0) * boltSub * 0.85 * (1.0 - lp * 0.6);
      col += vec3(1.0, 0.99, 0.94) * (smoothstep(0.014, 0.0018, d1) + flash * 1.5);
      alpha = clamp(0.92 * (1.0 - smoothstep(0.76, 1.0, p)), 0.0, 0.96);
    }
  }

  // MODE 11: 虫之呼吸 蝶之舞·戏弄 —— 紫藤幽雾 + 青紫蝶翼流光穿刺
  else {
    vec2 q = vec2(fbm(uv * 2.8 + vec2(t * 0.45, -t * 0.3)), fbm(uv * 2.8 + vec2(-t * 0.35, t * 0.4)));
    float mist = fbm(uv * 3.2 + q * 2.1);
    float swirlRing = exp(-abs(r - (0.28 + 0.08 * sin(ang * 4.0 + t * 3.0))) * 16.0);
    col = mix(vec3(0.035, 0.015, 0.08), vec3(0.62, 0.28, 0.95) * 0.7, mist);
    col = mix(col, vec3(0.14, 0.92, 0.84), smoothstep(0.56, 0.88, mist) * 0.65);
    col += vec3(0.96, 0.76, 1.0) * swirlRing * 1.3;
    float thrust = 0.006 / (abs(uv.y - uv.x * 0.42) + 0.006) * exp(-pow((p - 0.45) * 9.0, 2.0));
    col += vec3(0.95, 0.99, 1.0) * thrust * 1.75;
    alpha = clamp(0.84 * env, 0.0, 0.92);
  }

  col = 1.0 - exp(-col * 1.2);
  gl_FragColor = vec4(col, alpha);
}
`;

// 零 Emoji！纯日系柏青哥「CR 私铁纯爱列车」金属滚轮符号
const HAKARI_REEL_SYMBOLS = [
  { label: '7', sub: 'FEVER', tone: 'gold' as const },
  { label: '確', sub: 'KAKUHEN', tone: 'emerald' as const },
  { label: '虹', sub: 'RAINBOW', tone: 'crimson' as const },
  { label: '鉄', sub: 'TRAIN', tone: 'emerald' as const },
  { label: '7', sub: 'JACKPOT', tone: 'gold' as const },
];

/**
 * 剧场版级 4 层合成动漫大招引擎：
 * 1) 2.39:1 宽银幕电影黑边压入
 * 2) Persona / JJK / 鬼灭剧场版人物斜切特写 Cut-In 分镜（带日文语音台词条）
 * 3) 16:9 电影原画领域底图（伏魔御厨子 / 无量空处 / 坐杀搏徒站台 / 火之神神乐火龙）缓慢运镜
 * 4) 实时 60fps WebGL GPU 着色器 + 精细圆形星芒 3D 粒子流 screen 混合叠加
 */
export const WebglAnimeShaderVfx: React.FC<WebglAnimeShaderVfxProps> = ({
  vfxId,
  onComplete,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [showCutIn, setShowCutIn] = useState(false);
  const [impactFlash, setImpactFlash] = useState(false);
  const [hakariStage, setHakariStage] = useState<'doors' | 'reach' | 'jackpot'>('doors');
  const [reels, setReels] = useState([
    HAKARI_REEL_SYMBOLS[1],
    HAKARI_REEL_SYMBOLS[2],
    HAKARI_REEL_SYMBOLS[3],
  ]);
  const [wheelStep, setWheelStep] = useState(0);

  // Stage 1 人物特写 Cut-In（0ms ~ 920ms）+ 1 帧高对比冲击白闪
  useEffect(() => {
    if (!vfxId) return;
    setShowCutIn(true);
    setImpactFlash(false);

    const tFlashOn = window.setTimeout(() => setImpactFlash(true), 760);
    const tFlashOff = window.setTimeout(() => setImpactFlash(false), 870);
    const tCutOut = window.setTimeout(() => setShowCutIn(false), 920);
    return () => {
      window.clearTimeout(tFlashOn);
      window.clearTimeout(tFlashOff);
      window.clearTimeout(tCutOut);
    };
  }, [vfxId]);

  // 秤金次「坐杀搏徒」柏青哥机械滚轮演出（绿门 → リーチ听牌 → 7-7-7 確変大当たり!!）
  useEffect(() => {
    if (vfxId !== 'jjk_hakari') return;
    setHakariStage('doors');
    const spinTimer = window.setInterval(() => {
      setReels([
        HAKARI_REEL_SYMBOLS[Math.floor(Math.random() * HAKARI_REEL_SYMBOLS.length)],
        HAKARI_REEL_SYMBOLS[Math.floor(Math.random() * HAKARI_REEL_SYMBOLS.length)],
        HAKARI_REEL_SYMBOLS[Math.floor(Math.random() * HAKARI_REEL_SYMBOLS.length)],
      ]);
    }, 75);

    const t1 = window.setTimeout(() => setHakariStage('reach'), 1050);
    const t2 = window.setTimeout(() => {
      window.clearInterval(spinTimer);
      setReels([HAKARI_REEL_SYMBOLS[0], HAKARI_REEL_SYMBOLS[0], HAKARI_REEL_SYMBOLS[0]]);
      setHakariStage('jackpot');
    }, 1850);

    return () => {
      window.clearInterval(spinTimer);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [vfxId]);

  // 伏黑惠「嵌合暗翳庭」魔虚罗八握剑法轮顿挫旋转
  useEffect(() => {
    if (vfxId !== 'jjk_shadow') return;
    setWheelStep(0);
    const t1 = window.setTimeout(() => setWheelStep(1), 850);
    const t2 = window.setTimeout(() => setWheelStep(2), 1450);
    const t3 = window.setTimeout(() => setWheelStep(3), 2100);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [vfxId]);

  useEffect(() => {
    if (!vfxId || !mountRef.current) return;
    const container = mountRef.current;
    const meta = VFX_META[vfxId];

    const width = window.innerWidth;
    const height = window.innerHeight;

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.autoClear = false;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const bgScene = new THREE.Scene();
    const bgCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const uniforms = {
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uResolution: {
        value: new THREE.Vector2(
          width * renderer.getPixelRatio(),
          height * renderer.getPixelRatio()
        ),
      },
      uMode: { value: meta.mode },
    };

    const shaderMat = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      transparent: true,
      depthWrite: false,
    });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), shaderMat);
    bgScene.add(quad);

    // 精致锐利圆形星芒 3D 粒子流（更细腻，告别雾蒙蒙大圆团）
    const pScene = new THREE.Scene();
    const pCam = new THREE.PerspectiveCamera(60, width / height, 0.1, 100);
    pCam.position.z = 14;

    const pCount = 1600;
    const positions = new Float32Array(pCount * 3);
    const colors = new Float32Array(pCount * 3);
    const speeds = new Float32Array(pCount);
    const cA = new THREE.Color(meta.particleColorA);
    const cB = new THREE.Color(meta.particleColorB);

    for (let i = 0; i < pCount; i++) {
      const ang = Math.random() * Math.PI * 2;
      const rad = 1.6 + Math.random() * 14;
      positions[i * 3] = Math.cos(ang) * rad;
      positions[i * 3 + 1] = Math.sin(ang) * rad * 0.72;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 26;
      speeds[i] = 0.4 + Math.random() * 1.3;

      const mixC = cA.clone().lerp(cB, Math.random());
      colors[i * 3] = mixC.r;
      colors[i * 3 + 1] = mixC.g;
      colors[i * 3 + 2] = mixC.b;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const spriteCanvas = document.createElement('canvas');
    spriteCanvas.width = 64;
    spriteCanvas.height = 64;
    const sCtx = spriteCanvas.getContext('2d');
    if (sCtx) {
      const grad = sCtx.createRadialGradient(32, 32, 0, 32, 32, 30);
      grad.addColorStop(0, 'rgba(255,255,255,1)');
      grad.addColorStop(0.16, 'rgba(255,255,255,0.92)');
      grad.addColorStop(0.42, 'rgba(255,255,255,0.22)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, 64, 64);
    }
    const sparkTex = new THREE.CanvasTexture(spriteCanvas);

    const pMat = new THREE.PointsMaterial({
      size: vfxId === 'ds_insect' ? 0.24 : 0.16,
      map: sparkTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const points = new THREE.Points(pGeo, pMat);
    pScene.add(points);

    const start = performance.now();
    let animId = 0;

    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setSize(w, h);
      const dpr = renderer.getPixelRatio();
      uniforms.uResolution.value.set(w * dpr, h * dpr);
      pCam.aspect = w / h;
      pCam.updateProjectionMatrix();
    };
    window.addEventListener('resize', handleResize);

    const animate = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / meta.durationMs);
      const sec = elapsed * 0.001;

      uniforms.uTime.value = sec;
      uniforms.uProgress.value = progress;

      const posAttr = pGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < pCount; i++) {
        let x = posAttr.getX(i);
        let y = posAttr.getY(i);
        let z = posAttr.getZ(i);
        const sp = speeds[i];

        if (vfxId === 'jjk_void' || vfxId === 'ds_rengoku' || vfxId === 'jjk_hakari') {
          z += sp * 0.44;
          if (z > 14) z = -14;
        } else if (vfxId === 'ds_hinokami' || vfxId === 'jjk_purple') {
          const a = 0.03 * sp;
          const nx = x * Math.cos(a) - y * Math.sin(a);
          const ny = x * Math.sin(a) + y * Math.cos(a);
          x = nx;
          y = ny + 0.04 * sp;
          if (y > 10) y = -10;
        } else if (vfxId === 'ds_water') {
          y += 0.018 * sp;
          x += Math.sin(sec * 2 + i) * 0.012;
          if (y > 9) y = -9;
        } else if (vfxId === 'ds_insect') {
          x += Math.cos(sec * 1.8 + i) * 0.055;
          y += Math.sin(sec * 2.2 + i * 0.7) * 0.045 + 0.018;
          if (y > 10) y = -10;
        } else {
          z += sp * 0.28;
          x *= 1.008;
          y *= 1.008;
          if (z > 14 || Math.abs(x) > 18) {
            const ang = Math.random() * Math.PI * 2;
            x = Math.cos(ang) * 1.5;
            y = Math.sin(ang) * 1.5;
            z = -8;
          }
        }
        posAttr.setXYZ(i, x, y, z);
      }
      posAttr.needsUpdate = true;

      const env =
        Math.min(1, progress / 0.1) * (progress > 0.84 ? 1 - (progress - 0.84) / 0.16 : 1);
      pMat.opacity = 0.88 * Math.max(0, env);

      renderer.clear();
      renderer.render(bgScene, bgCam);
      renderer.clearDepth();
      renderer.render(pScene, pCam);

      if (progress < 1) {
        animId = window.requestAnimationFrame(animate);
      } else {
        onComplete();
      }
    };

    animId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      pGeo.dispose();
      pMat.dispose();
      sparkTex.dispose();
      quad.geometry.dispose();
      shaderMat.dispose();
      renderer.dispose();
    };
  }, [vfxId, onComplete]);

  if (!vfxId) return null;
  const meta = VFX_META[vfxId];

  return (
    <div
      className={`fixed inset-0 z-[220] pointer-events-none flex items-center justify-center overflow-hidden ${
        meta.shake ? 'blood-moon-shake' : ''
      }`}
    >
      {/* ==================== 层 1：全屏剧场版 16:9 领域/奥义原画底图（运镜推近） ==================== */}
      {meta.backdropImage ? (
        <motion.div
          initial={{ opacity: 0, scale: 1.02 }}
          animate={{ opacity: [0, 0.94, 0.94, 0], scale: [1.02, 1.13] }}
          transition={{ duration: meta.durationMs / 1000, ease: 'easeOut' }}
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url('${meta.backdropImage}')`,
            filter: 'contrast(1.12) saturate(1.18)',
          }}
        >
          <div className="absolute inset-0 bg-radial from-transparent via-black/25 to-black/80" />
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.78, 0.78, 0] }}
          transition={{ duration: meta.durationMs / 1000 }}
          className="absolute inset-0 bg-[#04040A]"
        />
      )}

      {/* ==================== 层 2：WebGL GPU 着色器 + 圆形星芒 3D 粒子（Screen 光学融合） ==================== */}
      <div
        ref={mountRef}
        className={`absolute inset-0 w-full h-full ${
          meta.backdropImage ? 'mix-blend-screen' : ''
        }`}
      />

      {/* ==================== 层 3：1 帧高对比度剧场冲击白闪 ==================== */}
      {impactFlash && (
        <div
          className="absolute inset-0 z-40"
          style={{
            background: `radial-gradient(circle, #FFFFFF 0%, ${meta.accent}99 65%, transparent 100%)`,
          }}
        />
      )}

      {/* ==================== 层 4：阶段一 · 剧场版人物斜切特写 Cut-In 分镜 ==================== */}
      <AnimatePresence>
        {showCutIn && (
          <motion.div
            initial={{ x: '-100%', opacity: 0 }}
            animate={{ x: '0%', opacity: 1 }}
            exit={{ x: '115%', opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-x-0 top-1/2 -translate-y-1/2 z-30 h-44 sm:h-56 overflow-hidden border-y-[3px] shadow-[0_0_80px_rgba(0,0,0,0.95)]"
            style={{
              borderColor: meta.accent,
              clipPath: 'polygon(0 12%, 100% 0%, 100% 88%, 0% 100%)',
              background: '#05050B',
            }}
          >
            {/* 高速集中速度线背景 */}
            <div className="absolute inset-0 jojo-speedlines opacity-50" />
            {/* 人物立绘面部/结印电影特写 */}
            <motion.img
              src={meta.cutInPortrait}
              alt={meta.jpSub}
              initial={{ scale: 1.25, x: -30 }}
              animate={{ scale: 1.08, x: 18 }}
              transition={{ duration: 0.85, ease: 'easeOut' }}
              className="absolute inset-0 w-full h-full object-cover object-[50%_22%] opacity-90"
            />
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(90deg, rgba(4,4,10,0.92) 0%, rgba(4,4,10,0.35) 45%, ${meta.accent}35 100%)`,
              }}
            />
            <div className="relative z-10 h-full max-w-6xl mx-auto px-6 sm:px-14 flex flex-col justify-center">
              <div
                className="font-mono-tech text-[11px] sm:text-xs font-bold tracking-[0.38em] uppercase"
                style={{ color: meta.accent }}
              >
                {meta.enTag}
              </div>
              <div
                className="font-hyrule text-2xl sm:text-5xl font-black text-white tracking-[0.16em] mt-1.5"
                style={{ textShadow: `0 0 26px ${meta.accent}, 3px 3px 0 #000` }}
              >
                {meta.cutInLine}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ==================== 秤金次 · CR 私铁纯爱列车 日系金属柏青哥机台（零 Emoji！） ==================== */}
      {vfxId === 'jjk_hakari' && !showCutIn && (
        <motion.div
          initial={{ scale: 0.78, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-20 p-[3px] rounded-xl bg-gradient-to-b from-[#FDE047] via-[#10B981] to-[#F59E0B] shadow-[0_0_80px_rgba(16,185,129,0.75)] max-w-[92vw]"
        >
          <div className="relative px-5 sm:px-7 py-4 sm:py-5 rounded-[10px] bg-gradient-to-b from-[#071A14] via-[#040E0B] to-[#071A14] flex flex-col items-center gap-3">
            {/* 顶部走马灯 LED 状态栏 */}
            <div className="flex items-center gap-2.5 font-mono-tech text-[11px] sm:text-xs font-black tracking-[0.24em]">
              <span className="px-2.5 py-0.5 bg-[#064E3B] border border-[#34D399] text-[#6EE7B7]">
                CR 私鉄純愛列車 · 1/239
              </span>
              <span className={hakariStage === 'jackpot' ? 'text-[#FEF08A] animate-pulse' : 'text-[#34D399]'}>
                {hakariStage === 'doors'
                  ? '扉予告：緑 → 赤 → 金扉'
                  : hakariStage === 'reach'
                    ? '激熱リーチ!! 確変突入!!'
                    : '確変大当たり · 4分11秒 不死身!!'}
              </span>
            </div>

            {/* 3 轴精密金属滚轮（纯日式柏青哥字标 + 立体高光玻璃罩） */}
            <div className="flex items-center gap-3 sm:gap-4 p-3 rounded-lg bg-[#020705] border-2 border-[#D97706] shadow-[inset_0_8px_24px_rgba(0,0,0,0.95)]">
              {reels.map((item, idx) => {
                const jackpot = hakariStage === 'jackpot';
                return (
                  <div
                    key={idx}
                    className={`relative w-20 h-24 sm:w-24 sm:h-28 rounded-md flex flex-col items-center justify-center border-2 overflow-hidden transition-all ${
                      jackpot
                        ? 'bg-gradient-to-b from-[#FFFBEB] via-[#FACC15] to-[#10B981] border-white shadow-[0_0_36px_#FACC15] scale-105'
                        : 'bg-gradient-to-b from-[#0F2920] via-[#081712] to-[#0F2920] border-[#34D399]/60'
                    }`}
                  >
                    {/* 滚轮玻璃高光条 */}
                    <div className="pointer-events-none absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-white/25 to-transparent" />
                    <span
                      className={`font-hyrule text-4xl sm:text-5xl font-black leading-none ${
                        jackpot
                          ? 'text-[#052E16]'
                          : item.tone === 'gold'
                            ? 'text-[#FDE047]'
                            : item.tone === 'crimson'
                              ? 'text-[#FB7185]'
                              : 'text-[#6EE7B7]'
                      }`}
                      style={{
                        textShadow: jackpot
                          ? '0 2px 0 rgba(255,255,255,0.65)'
                          : '0 0 18px currentColor',
                      }}
                    >
                      {item.label}
                    </span>
                    <span
                      className={`font-mono-tech text-[9px] tracking-[0.22em] font-bold mt-1 ${
                        jackpot ? 'text-[#064E3B]' : 'text-white/60'
                      }`}
                    >
                      {item.sub}
                    </span>
                  </div>
                );
              })}
            </div>

            <div
              className="font-hyrule text-2xl sm:text-4xl font-black tracking-[0.22em]"
              style={{
                color: hakariStage === 'jackpot' ? '#FEF08A' : '#6EE7B7',
                textShadow: '0 0 28px #10B981, 0 0 48px #FACC15',
              }}
            >
              {hakariStage === 'jackpot' ? '大当たり!! 7・7・7 FEVER!!' : '領域展開 · 坐殺博徒'}
            </div>
          </div>
        </motion.div>
      )}

      {/* 伏黑惠 · 嵌合暗翳庭专属 魔虚罗八握剑金色法轮 */}
      {vfxId === 'jjk_shadow' && !showCutIn && (
        <motion.svg
          viewBox="0 0 220 220"
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 0.94, rotate: wheelStep * 45 }}
          transition={{ type: 'spring', stiffness: 220, damping: 16 }}
          className="relative z-10 w-56 h-56 sm:w-72 sm:h-72 drop-shadow-[0_0_32px_rgba(250,204,21,0.85)]"
        >
          <circle cx="110" cy="110" r="64" fill="none" stroke="#FACC15" strokeWidth="7" />
          <circle cx="110" cy="110" r="22" fill="none" stroke="#FDE047" strokeWidth="5" />
          {Array.from({ length: 8 }).map((_, i) => {
            const a = (i * Math.PI) / 4;
            const x1 = 110 + Math.cos(a) * 22;
            const y1 = 110 + Math.sin(a) * 22;
            const x2 = 110 + Math.cos(a) * 94;
            const y2 = 110 + Math.sin(a) * 94;
            const bx = 110 + Math.cos(a) * 98;
            const by = 110 + Math.sin(a) * 98;
            return (
              <g key={i}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="#FACC15"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                <circle cx={bx} cy={by} r="9" fill="#FEF08A" stroke="#CA8A04" strokeWidth="2.5" />
              </g>
            );
          })}
        </motion.svg>
      )}

      {/* 黑闪 / 虚式「茈」居中巨幅冲击字效 */}
      {(vfxId === 'jjk_blackflash' || vfxId === 'jjk_purple') && !showCutIn && (
        <motion.div
          initial={{ scale: 1.75, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.25 }}
          className="relative z-20 text-center px-4"
        >
          <div
            className="font-hyrule text-5xl sm:text-7xl font-black text-white tracking-[0.2em]"
            style={{ textShadow: `0 0 36px ${meta.accent}, 4px 4px 0 #000` }}
          >
            {meta.jpMain}
          </div>
          <div
            className="mt-2 inline-block px-3.5 py-1 bg-black/85 border font-mono-tech text-xs sm:text-sm font-black tracking-[0.34em]"
            style={{ borderColor: meta.accent, color: meta.accent }}
          >
            {meta.enTag}
          </div>
        </motion.div>
      )}

      {/* 其余领域展开 & 呼吸法奥义：右侧竖排剧场版日文毛笔匾额 */}
      {!showCutIn &&
        vfxId !== 'jjk_hakari' &&
        vfxId !== 'jjk_blackflash' &&
        vfxId !== 'jjk_purple' && (
          <motion.div
            initial={{ opacity: 0, x: 36, scale: 0.94 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{ duration: 0.36 }}
            className="absolute right-4 sm:right-12 top-1/2 -translate-y-1/2 z-20 flex items-center gap-3 sm:gap-5 px-4 sm:px-6 py-5 sm:py-7 bg-[#08070E]/86 border-y-2 backdrop-blur-md shadow-[0_24px_65px_rgba(0,0,0,0.94)]"
            style={{ borderColor: `${meta.accent}CC` }}
          >
            <div
              className="kimetsu-vertical font-hyrule text-3xl sm:text-5xl font-black tracking-[0.26em] text-white"
              style={{ textShadow: `0 0 28px ${meta.accent}, 2px 3px 0 #000` }}
            >
              {meta.jpMain}
            </div>
            <div
              className="kimetsu-vertical font-hyrule text-xl sm:text-3xl font-bold tracking-[0.24em]"
              style={{ color: meta.accent, textShadow: `0 0 22px ${meta.accent}` }}
            >
              {meta.jpSub}
            </div>
            {meta.seal && (
              <div className="absolute bottom-2.5 right-2.5 w-7 h-7 border border-[#DC2626] bg-[#7F1D1D]/92 flex items-center justify-center font-hyrule text-xs font-bold text-[#FEF2F2]">
                {meta.seal}
              </div>
            )}
          </motion.div>
        )}

      {/* ==================== 2.39:1 宽银幕电影黑边上下压入 ==================== */}
      <motion.div
        initial={{ y: '-100%' }}
        animate={{ y: '0%' }}
        transition={{ duration: 0.32, ease: 'easeOut' }}
        className="fixed top-0 inset-x-0 h-10 sm:h-14 bg-black z-50 border-b border-white/10"
      />
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: '0%' }}
        transition={{ duration: 0.32, ease: 'easeOut' }}
        className="fixed bottom-0 inset-x-0 h-10 sm:h-14 bg-black z-50 border-t border-white/10 flex items-center justify-center"
      >
        <span className="font-mono-tech text-[10px] sm:text-xs tracking-[0.42em] text-white/65 uppercase">
          {meta.enTag}
        </span>
      </motion.div>
    </div>
  );
};
