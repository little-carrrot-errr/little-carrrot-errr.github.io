import {
  ArenaStageId,
  HairStyle,
  JoJoFighter,
} from './jojoFighterRoster';
import {
  SpritePose,
  getFighterActionSheet,
  getFighterSprite,
} from './jojoSpriteLoader';

export type GameMode = 'street_fighter' | 'smash';

export interface ArenaPlatform {
  x: number;
  y: number;
  w: number;
}

export const SMASH_PLATFORMS: ArenaPlatform[] = [
  { x: 135, y: 298, w: 195 },
  { x: 382, y: 218, w: 196 },
  { x: 630, y: 298, w: 195 },
];

export type FighterAction =
  | 'idle'
  | 'walk'
  | 'jump'
  | 'air_attack'
  | 'uppercut'
  | 'sweep'
  | 'dash'
  | 'guard'
  | 'just_guard'
  | 'attack1'
  | 'attack2'
  | 'attack3'
  | 'skill'
  | 'ultimate'
  | 'hurt'
  | 'ko';

export interface FighterRenderState {
  fighter: JoJoFighter;
  slot: 'p1' | 'p2';
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  hp: number;
  trailHp: number;
  meter: number;
  action: FighterAction;
  actionTimer: number;
  actionDuration: number;
  comboHits: number;
  comboDisplayTimer: number;
  invulnTimer: number;
  standAuraTimer: number;
  walkCycle: number;
  frozenTimer: number;
  iceFrozenTimer: number;
  stringBoundTimer: number;
  counterTimer: number;
  undergroundTimer: number;
  buffTimer: number;
  buffKind: 'none' | 'speed' | 'rage' | 'ultimate_kars';
  guardHoldFrames: number;
  // 大乱斗专属状态：百分比伤害 & 剩余生命条数（Stocks）
  damagePct: number;
  stocks: number;
}

export interface RenderSmashBall {
  x: number;
  y: number;
  vx: number;
  vy: number;
  hp: number;
  active: boolean;
}

export interface RenderFieldEntity {
  id: number;
  owner: 'p1' | 'p2';
  kind:
    | 'fire_zone'
    | 'rock_wall'
    | 'life_tree'
    | 'bubble_mine'
    | 'grenade'
    | 'gravity_field'
    | 'hover_knife';
  x: number;
  y: number;
  vx?: number;
  vy?: number;
  radius: number;
  hp?: number;
  life: number;
  maxLife: number;
  color: string;
  angle?: number;
  targetX?: number;
  targetY?: number;
}

export type ProjectileStyle =
  | 'knife'
  | 'emerald'
  | 'bubble'
  | 'bullet'
  | 'light_blade'
  | 'star_finger'
  | 'hamon_wave'
  | 'eye_beam'
  | 'c_moon'
  | 'homing_bomb'
  | 'fist_ghost'
  | 'web_ray';

export interface RenderProjectile {
  id: number;
  owner: 'p1' | 'p2';
  style: ProjectileStyle;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  damage: number;
  color: string;
  glow: string;
  life: number;
  maxLife: number;
  piercing?: boolean;
  hitDone?: boolean;
  angle?: number;
  originX?: number;
  originY?: number;
}

export interface RenderVfxEffect {
  kind:
    | 'zipper'
    | 'space_tear'
    | 'string_tether'
    | 'slash_ribbon'
    | 'time_ring'
    | 'web_telegraph'
    | 'just_guard_ring'
    | 'explosion_dome'
    | 'zoom_punch'
    | 'sun_pillar'
    | 'ger_zero'
    | 'double_jump_ring'
    | 'blast_ko';
  x: number;
  y: number;
  x2?: number;
  y2?: number;
  color: string;
  glow?: string;
  life: number;
  maxLife: number;
  angle?: number;
  radius?: number;
}

export interface RenderParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  shape?: 'spark' | 'ring' | 'shard' | 'petal';
  rot?: number;
}

export interface RenderFloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  scale: number;
  life: number;
  maxLife: number;
  tilt: number;
  isDamage?: boolean;
}

export interface RenderAfterimage {
  x: number;
  y: number;
  facing: 1 | -1;
  color: string;
  life: number;
  maxLife: number;
  action: FighterAction;
  portraitUrl?: string;
}

export interface RenderRoadRoller {
  owner: 'p1' | 'p2';
  targetX: number;
  y: number;
  vy: number;
  timer: number;
  impacted: boolean;
  punchPhase: number;
}

export interface RenderCutIn {
  fighter: JoJoFighter;
  slot: 'p1' | 'p2';
  timer: number;
  maxTimer: number;
}

export const CANVAS_W = 960;
export const CANVAS_H = 460;
export const GROUND_Y = 398;

// ==================== 1. 18 位角色标志性荒木风发型 ====================
export function drawHair(
  ctx: CanvasRenderingContext2D,
  style: HairStyle,
  hairColor: string,
  accentColor: string,
  outfitPrimary: string
) {
  ctx.save();
  ctx.fillStyle = hairColor;
  ctx.strokeStyle = '#100914';
  ctx.lineWidth = 2.1;
  ctx.lineJoin = 'round';

  switch (style) {
    case 'jonathan': {
      ctx.beginPath();
      ctx.moveTo(-14, -6);
      ctx.lineTo(-18, -19);
      ctx.lineTo(-10, -17);
      ctx.lineTo(-5, -29);
      ctx.lineTo(2, -21);
      ctx.lineTo(10, -27);
      ctx.lineTo(14, -15);
      ctx.lineTo(14, -6);
      ctx.lineTo(5, -11);
      ctx.lineTo(-8, -10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'zeppeli': {
      // 黑白菱格纹高礼帽 + 绅士胡
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(-17, -18, 34, 5);
      ctx.strokeRect(-17, -18, 34, 5);
      ctx.fillRect(-11, -39, 22, 21);
      ctx.strokeRect(-11, -39, 22, 21);
      ctx.fillStyle = '#1C1917';
      ctx.fillRect(-11, -33, 7, 6);
      ctx.fillRect(4, -33, 7, 6);
      ctx.fillRect(-4, -27, 8, 6);
      // 礼帽金带
      ctx.fillStyle = '#FBBF24';
      ctx.fillRect(-11, -21, 22, 3);
      // 小胡子
      ctx.fillStyle = '#292524';
      ctx.beginPath();
      ctx.moveTo(-1, 3.5);
      ctx.lineTo(10, 1.5);
      ctx.lineTo(8, 5.5);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'dio1': {
      ctx.beginPath();
      ctx.moveTo(-16, 6);
      ctx.lineTo(-19, -15);
      ctx.lineTo(-10, -26);
      ctx.lineTo(0, -23);
      ctx.lineTo(12, -26);
      ctx.lineTo(16, -11);
      ctx.lineTo(13, -3);
      ctx.lineTo(3, -11);
      ctx.lineTo(-9, -8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'joseph': {
      ctx.beginPath();
      ctx.moveTo(-15, -6);
      ctx.lineTo(-19, -22);
      ctx.lineTo(-9, -20);
      ctx.lineTo(-2, -31);
      ctx.lineTo(5, -22);
      ctx.lineTo(16, -28);
      ctx.lineTo(16, -11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // 经典红黄纹头带 + 飘带尾
      ctx.fillStyle = '#E62958';
      ctx.fillRect(-14, -14, 28, 4.5);
      ctx.strokeRect(-14, -14, 28, 4.5);
      ctx.fillStyle = '#FFD23F';
      ctx.fillRect(-8, -14, 5, 4.5);
      ctx.fillRect(3, -14, 5, 4.5);
      break;
    }
    case 'caesar': {
      ctx.beginPath();
      ctx.moveTo(-15, 3);
      ctx.lineTo(-17, -18);
      ctx.lineTo(0, -26);
      ctx.lineTo(15, -19);
      ctx.lineTo(14, -6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(-14, -14, 28, 4.5);
      ctx.strokeRect(-14, -14, 28, 4.5);
      // 紫色面纹
      ctx.fillStyle = '#9333EA';
      ctx.fillRect(3, 1.5, 6.5, 2.5);
      break;
    }
    case 'kars': {
      ctx.beginPath();
      ctx.moveTo(-19, 20);
      ctx.lineTo(-21, -14);
      ctx.lineTo(-6, -24);
      ctx.lineTo(14, -22);
      ctx.lineTo(15, -8);
      ctx.lineTo(5, -10);
      ctx.lineTo(-9, 13);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(-15, -21, 30, 8);
      ctx.strokeRect(-15, -21, 30, 8);
      ctx.fillStyle = '#F43F5E';
      ctx.beginPath();
      ctx.arc(6, -17, 3.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'jotaro': {
      // 承太郎：融发破损学生帽 + 金徽章 + 长帽檐
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.moveTo(-16, -7);
      ctx.lineTo(-19, -22);
      ctx.lineTo(-13, -19);
      ctx.lineTo(-9, -27);
      ctx.lineTo(14, -27);
      ctx.lineTo(15, -11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-2, -13);
      ctx.lineTo(25, -9);
      ctx.lineTo(20, -5);
      ctx.lineTo(-2, -9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = accentColor;
      ctx.fillRect(3, -21, 7, 5);
      ctx.strokeRect(3, -21, 7, 5);
      break;
    }
    case 'kakyoin': {
      ctx.beginPath();
      ctx.moveTo(-15, 3);
      ctx.lineTo(-16, -20);
      ctx.lineTo(2, -26);
      ctx.lineTo(15, -18);
      ctx.lineTo(14, -8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // 标志性大卷前刘海
      ctx.beginPath();
      ctx.moveTo(8, -14);
      ctx.quadraticCurveTo(23, -3, 14, 14);
      ctx.quadraticCurveTo(8, 3, 12, -5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // 樱桃耳环
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(-5, 9, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'polnareff': {
      // 超高银色扫把头
      ctx.beginPath();
      ctx.moveTo(-12, -8);
      ctx.lineTo(-15, -43);
      ctx.lineTo(15, -43);
      ctx.lineTo(13, -8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-5, -40);
      ctx.lineTo(-5, -12);
      ctx.moveTo(4, -40);
      ctx.lineTo(4, -12);
      ctx.stroke();
      break;
    }
    case 'dio3': {
      // 狂野金发 + 绿头带爱心
      ctx.beginPath();
      ctx.moveTo(-17, 4);
      ctx.lineTo(-21, -18);
      ctx.lineTo(-12, -16);
      ctx.lineTo(-9, -31);
      ctx.lineTo(0, -21);
      ctx.lineTo(9, -31);
      ctx.lineTo(13, -18);
      ctx.lineTo(19, -20);
      ctx.lineTo(15, -5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#22C55E';
      ctx.fillRect(-14, -13, 28, 4.5);
      ctx.beginPath();
      ctx.moveTo(4, -8);
      ctx.lineTo(0, -13);
      ctx.arc(2, -13, 2.4, Math.PI, 0);
      ctx.arc(6, -13, 2.4, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'josuke': {
      // 标志性超大牛排飞机头
      ctx.beginPath();
      ctx.moveTo(-15, -5);
      ctx.lineTo(-19, -22);
      ctx.quadraticCurveTo(2, -37, 27, -21);
      ctx.quadraticCurveTo(28, -10, 12, -9);
      ctx.lineTo(-10, -7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#60A5FA';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-8, -20);
      ctx.quadraticCurveTo(6, -26, 19, -17);
      ctx.stroke();
      break;
    }
    case 'okuyasu': {
      ctx.beginPath();
      ctx.moveTo(-13, -9);
      ctx.lineTo(-14, -25);
      ctx.lineTo(14, -25);
      ctx.lineTo(14, -11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // 双脸颊疤
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(2, -3);
      ctx.lineTo(2, 8);
      ctx.moveTo(7, -3);
      ctx.lineTo(7, 8);
      ctx.stroke();
      break;
    }
    case 'kira': {
      ctx.beginPath();
      ctx.moveTo(-16, 0);
      ctx.lineTo(-18, -18);
      ctx.quadraticCurveTo(-4, -28, 15, -18);
      ctx.lineTo(14, -9);
      ctx.lineTo(-10, -9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'giorno': {
      ctx.beginPath();
      ctx.moveTo(-15, 3);
      ctx.lineTo(-16, -19);
      ctx.lineTo(12, -19);
      ctx.lineTo(14, -8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      for (const cx of [-6, 3, 12]) {
        ctx.fillStyle = hairColor;
        ctx.beginPath();
        ctx.arc(cx, -19, 6.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#B45309';
        ctx.beginPath();
        ctx.arc(cx, -19, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'bucciarati': {
      ctx.beginPath();
      ctx.moveTo(-17, 7);
      ctx.lineTo(-17, -18);
      ctx.quadraticCurveTo(0, -28, 16, -18);
      ctx.lineTo(16, 5);
      ctx.lineTo(10, 5);
      ctx.lineTo(10, -10);
      ctx.lineTo(-11, -10);
      ctx.lineTo(-11, 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(-13, -10, 6, 3);
      ctx.fillRect(7, -10, 6, 3);
      break;
    }
    case 'diavolo': {
      ctx.beginPath();
      ctx.moveTo(-19, 24);
      ctx.lineTo(-19, -18);
      ctx.quadraticCurveTo(0, -28, 16, -16);
      ctx.lineTo(15, 8);
      ctx.lineTo(8, -10);
      ctx.lineTo(-10, -10);
      ctx.lineTo(-10, 19);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1E1B4B';
      for (const [dx, dy] of [
        [-13, -12],
        [-14, 3],
        [-2, -20],
        [9, -13],
      ]) {
        ctx.beginPath();
        ctx.arc(dx, dy, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'jolyne': {
      ctx.beginPath();
      ctx.moveTo(-15, 5);
      ctx.lineTo(-15, -18);
      ctx.quadraticCurveTo(0, -25, 15, -18);
      ctx.lineTo(15, -5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      for (const bx of [-12, 11]) {
        ctx.fillStyle = outfitPrimary;
        ctx.beginPath();
        ctx.arc(bx, -23, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#A3E635';
        ctx.beginPath();
        ctx.arc(bx, -23, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'pucci': {
      ctx.beginPath();
      ctx.moveTo(-14, -9);
      ctx.lineTo(-15, -24);
      ctx.lineTo(15, -24);
      ctx.lineTo(15, -9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#F8FAFC';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-6, -11);
      ctx.lineTo(-6, -3);
      ctx.moveTo(4, -11);
      ctx.lineTo(4, -3);
      ctx.stroke();
      break;
    }
  }
  ctx.restore();
}

// ==================== 2. 专属替身 / 波纹实体渲染（按角色定制头部与装备！） ====================
function drawCustomStand(
  ctx: CanvasRenderingContext2D,
  st: FighterRenderState,
  frame: number
) {
  const f = st.fighter;
  const isPart12 = f.part <= 2;

  ctx.save();
  ctx.scale(st.facing, 1);
  const alpha = Math.min(0.88, st.standAuraTimer / 14);
  const isBurst =
    st.action === 'skill' || st.action === 'ultimate' || st.action === 'attack3';
  const surgeX = isBurst ? 34 + Math.sin(frame * 0.85) * 6 : -28;
  const hoverY = -16 + Math.sin(frame * 0.22) * 5;

  // Part 1-2：金色波纹闪电 / 紫色隐者藤蔓 / 吸血鬼冰焰 / 卡兹究极彩虹光翼
  if (isPart12) {
    ctx.globalAlpha = alpha;
    ctx.shadowColor = f.standGlow;
    ctx.shadowBlur = 20;

    if (f.id === 'kars') {
      // 究极卡兹：光翼展开！
      ctx.fillStyle = f.standColor + '99';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(-8, -55);
        ctx.lineTo(side * 58 - 10, -98 + Math.sin(frame * 0.3) * 8);
        ctx.lineTo(side * 42 - 8, -42);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    } else if (f.id === 'joseph') {
      // 紫色隐者荆棘藤蔓缠绕
      ctx.strokeStyle = '#C084FC';
      ctx.lineWidth = 3.2;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(-12, -52 + i * 10);
        ctx.bezierCurveTo(
          10,
          -72 + i * 14,
          28,
          -34 + i * 8,
          56 + Math.sin(frame * 0.5 + i) * 10,
          -52 + i * 9
        );
        ctx.stroke();
      }
    } else {
      // 太阳波纹电弧 / 迪奥暗红寒气
      ctx.strokeStyle = f.standColor;
      ctx.lineWidth = 2.8;
      for (let i = 0; i < 4; i++) {
        const a = frame * 0.25 + (i * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 14, -48 + Math.sin(a) * 20);
        ctx.lineTo(Math.cos(a + 0.5) * 34, -48 + Math.sin(a + 0.5) * 36);
        ctx.lineTo(Math.cos(a + 1.0) * 22, -48 + Math.sin(a + 1.0) * 24);
        ctx.stroke();
      }
    }
    ctx.restore();
    return;
  }

  // Part 3–6：精细人形替身实景建模！
  ctx.translate(surgeX, hoverY);
  ctx.globalAlpha = alpha;
  ctx.shadowColor = f.standGlow;
  ctx.shadowBlur = 18;
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2;

  // 倒三角肌肉上半身
  ctx.fillStyle = f.standColor;
  ctx.beginPath();
  ctx.moveTo(-21, -64);
  ctx.lineTo(21, -64);
  ctx.lineTo(12, -24);
  ctx.lineTo(-12, -24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 替身肩甲
  ctx.fillStyle = f.standGlow;
  ctx.beginPath();
  ctx.arc(-20, -59, 7, 0, Math.PI * 2);
  ctx.arc(20, -59, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 替身能量下半身虚影尾巴
  const tailGrad = ctx.createLinearGradient(0, -24, 0, 8);
  tailGrad.addColorStop(0, f.standColor);
  tailGrad.addColorStop(1, f.standColor + '00');
  ctx.fillStyle = tailGrad;
  ctx.beginPath();
  ctx.moveTo(-12, -24);
  ctx.lineTo(12, -24);
  ctx.lineTo(4, 10);
  ctx.lineTo(-16, 6);
  ctx.closePath();
  ctx.fill();

  // 替身专属头部与标志配件
  ctx.fillStyle = f.standColor;
  ctx.beginPath();
  ctx.arc(0, -78, 12.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (f.id === 'jotaro') {
    // 白金之星：飘逸紫黑长发 + 金额带
    ctx.fillStyle = '#312E81';
    ctx.beginPath();
    ctx.moveTo(-12, -84);
    ctx.lineTo(-24, -104);
    ctx.lineTo(-4, -95);
    ctx.lineTo(4, -103);
    ctx.lineTo(13, -84);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(-11, -85, 22, 3.5);
  } else if (f.id === 'dio3') {
    // 世界 THE WORLD：标志性三角潜水面罩 + 背后双氧气瓶！
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.moveTo(-12, -84);
    ctx.lineTo(0, -102);
    ctx.lineTo(12, -84);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // 背后双气瓶
    ctx.fillStyle = '#EAB308';
    ctx.fillRect(-26, -62, 6, 22);
    ctx.strokeRect(-26, -62, 6, 22);
    ctx.fillStyle = '#22C55E';
    ctx.fillRect(-5, -52, 10, 7);
  } else if (f.id === 'kira') {
    // 杀手皇后：标志性猫耳 + 骷髅腰带
    ctx.fillStyle = '#F9A8D4';
    ctx.beginPath();
    ctx.moveTo(-10, -86);
    ctx.lineTo(-13, -101);
    ctx.lineTo(-2, -90);
    ctx.moveTo(10, -86);
    ctx.lineTo(13, -101);
    ctx.lineTo(2, -90);
    ctx.fill();
    ctx.stroke();
  } else if (f.id === 'polnareff') {
    // 银色战车：骑士面甲羽饰 + 闪亮西洋剑！
    ctx.fillStyle = '#E2E8F0';
    ctx.beginPath();
    ctx.moveTo(-4, -90);
    ctx.lineTo(0, -106);
    ctx.lineTo(8, -90);
    ctx.closePath();
    ctx.fill();
    // 西洋剑剑刃
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(18, -54);
    ctx.lineTo(82, -54);
    ctx.stroke();
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.arc(20, -54, 6, 0, Math.PI * 2);
    ctx.fill();
  } else if (f.id === 'diavolo') {
    // 绯红之王：额头墓志铭小脸 + 网格纹
    ctx.fillStyle = '#FDE047';
    ctx.fillRect(-4, -90, 8, 5);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-12, -52);
    ctx.lineTo(12, -52);
    ctx.moveTo(-10, -40);
    ctx.lineTo(10, -40);
    ctx.stroke();
  } else if (f.id === 'pucci') {
    // 天堂制造：高速羽毛光环
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, -96, 18, 5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 替身发光双眼
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(2, -81, 6, 3);

  // 替身连打残影双拳（技能/大招/3段普攻时疯狂挥舞！）
  if (isBurst) {
    for (let i = 0; i < 4; i++) {
      const ext = 28 + ((frame * 11 + i * 17) % 36);
      const py = -62 + i * 11;
      ctx.fillStyle = f.standGlow;
      ctx.globalAlpha = alpha * (0.55 + (i % 2) * 0.35);
      ctx.beginPath();
      ctx.roundRect(12, py - 4, ext, 9, 4);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(14 + ext, py, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = f.standGlow;
    ctx.beginPath();
    ctx.roundRect(10, -56, 26, 11, 5);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(38, -50, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

// ==================== 3. 升级版双节肢体动漫战士模型 ====================
export function drawFighterEntity(
  ctx: CanvasRenderingContext2D,
  st: FighterRenderState,
  frame: number
) {
  const f = st.fighter;

  // 布加拉提地底拉链潜行中：只在地面绘制高速移动的金属拉链缝与拉链头！
  if (st.undergroundTimer > 0) {
    ctx.save();
    ctx.translate(st.x, GROUND_Y);
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(-36, 2);
    ctx.lineTo(36, 2);
    ctx.stroke();
    ctx.fillStyle = '#FACC15';
    for (let x = -30; x <= 30; x += 10) {
      ctx.fillRect(x, -2, 5, 4);
    }
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(st.facing * 24, -4, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.font = '900 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#38BDF8';
    ctx.fillText('ZIPPER DIVE!', 0, -18);
    ctx.restore();
    return;
  }

  ctx.save();

  // 地面椭圆阴影
  const airRatio = Math.max(0.32, 1 - (GROUND_Y - st.y) / 260);
  ctx.fillStyle = 'rgba(0,0,0,0.48)';
  ctx.beginPath();
  ctx.ellipse(st.x, GROUND_Y + 6, 33 * airRatio, 9 * airRatio, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(st.x, st.y);

  // 满气爆气火焰光环
  if (st.meter >= 100 && st.action !== 'ko') {
    ctx.save();
    const pulse = 1 + Math.sin(frame * 0.28) * 0.14;
    const aura = ctx.createRadialGradient(0, -48, 8, 0, -48, 66 * pulse);
    aura.addColorStop(0, f.standGlow + '77');
    aura.addColorStop(0.6, f.standColor + '33');
    aura.addColorStop(1, f.standGlow + '00');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -48, 66 * pulse, 0, Math.PI * 2);
    ctx.fill();
    // 升腾黄金气焰线
    ctx.strokeStyle = '#FFD23F';
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.65;
    for (let i = -2; i <= 2; i++) {
      const h = 24 + ((frame * 5 + i * 19) % 40);
      ctx.beginPath();
      ctx.moveTo(i * 12, -8);
      ctx.lineTo(i * 10, -8 - h);
      ctx.stroke();
    }
    ctx.restore();
  }

  // ===== 优先使用 2×2 四姿态街霸/大乱斗动作精灵图（真正按动作切换待机/疾跑/挥拳/升龙跃空 + 自由左右翻转！）=====
  const actionSheet = getFighterActionSheet(f.sheetUrl);
  const portraitBundle = getFighterSprite(f.portraitUrl);
  const activePose: SpritePose =
    st.action === 'walk' || st.action === 'dash'
      ? 'run'
      : st.action === 'attack1' ||
        st.action === 'attack2' ||
        st.action === 'attack3' ||
        st.action === 'sweep' ||
        st.action === 'skill'
      ? 'punch'
      : st.action === 'jump' ||
        st.action === 'air_attack' ||
        st.action === 'uppercut' ||
        st.action === 'ultimate'
      ? 'upper'
      : 'idle';

  const frameToUse = actionSheet?.ready
    ? actionSheet.poses[activePose]
    : portraitBundle?.ready
    ? {
        canvas: portraitBundle.sprite,
        whiteFlash: portraitBundle.whiteFlash,
        width: portraitBundle.width,
        height: portraitBundle.height,
        aspect: portraitBundle.aspect,
      }
    : null;

  if (frameToUse) {
    const hurtFlash = st.action === 'hurt' && frame % 4 < 2;
    const invulnBlink = st.invulnTimer > 0 && st.action !== 'ultimate' && frame % 4 < 2;
    if (invulnBlink) ctx.globalAlpha = 0.65;

    let scaleX = 1;
    let scaleY = 1;
    let rot = 0;
    let offsetX = 0;
    let offsetY = 0;

    if (st.action === 'idle') {
      const b = Math.sin(frame * 0.14);
      scaleY = 1 + b * 0.018;
      scaleX = 1 - b * 0.012;
    } else if (st.action === 'walk') {
      offsetY = -Math.abs(Math.sin(st.walkCycle)) * 6;
    } else if (st.action === 'dash') {
      rot = 0.14;
      scaleX = 1.08;
      scaleY = 0.94;
    } else if (st.action === 'guard' || st.action === 'just_guard') {
      scaleY = 0.9;
      scaleX = 1.06;
      rot = -0.06;
    } else if (st.action === 'sweep') {
      // 下段扫堂腿：压低重心前滑！
      scaleY = 0.72;
      scaleX = 1.18;
      rot = 0.18;
      offsetX = 18;
    } else if (st.action === 'uppercut') {
      // 升龙拳：腾空昂首爆发！
      scaleY = 1.12;
      rot = -0.08;
      offsetX = 10;
    } else if (st.action === 'air_attack') {
      rot = 0.24;
      offsetX = 14;
    } else if (st.action === 'attack1') {
      offsetX = 10;
    } else if (st.action === 'attack2') {
      offsetX = 18;
      scaleX = 1.05;
    } else if (st.action === 'attack3') {
      offsetX = 26;
      scaleX = 1.1;
      scaleY = 1.04;
    } else if (st.action === 'skill' || st.action === 'ultimate') {
      const pulse = Math.sin(frame * 0.5) * 0.03;
      scaleX = 1.07 + pulse;
      scaleY = 1.07 + pulse;
      offsetX = 10;
    } else if (st.action === 'hurt') {
      rot = -0.26;
      offsetX = -10;
      scaleX = 0.94;
      scaleY = 1.05;
    } else if (st.action === 'ko') {
      rot = -Math.PI / 2.15;
      offsetY = -16;
    }

    const spriteH = 146;
    const spriteW = Math.min(185, spriteH * frameToUse.aspect);

    // 释放替身技/必杀时，在角色背后召唤发光半透明原画「替身实体」虚影！
    if (st.standAuraTimer > 0 && st.action !== 'ko' && portraitBundle?.ready && actionSheet?.ready) {
      ctx.save();
      ctx.scale(st.facing, 1);
      ctx.globalAlpha = Math.min(0.58, st.standAuraTimer / 22);
      ctx.shadowColor = f.standGlow;
      ctx.shadowBlur = 24;
      const sh = 175;
      const sw = Math.min(190, sh * portraitBundle.aspect);
      ctx.drawImage(portraitBundle.sprite, -sw / 2 - 22, -sh - 8, sw, sh);
      ctx.restore();
    }

    ctx.save();
    ctx.scale(st.facing, 1);
    ctx.translate(offsetX, offsetY);
    ctx.rotate(rot);
    ctx.scale(scaleX, scaleY);

    ctx.save();
    ctx.shadowColor = st.standAuraTimer > 0 ? f.standGlow : 'rgba(0,0,0,0.65)';
    ctx.shadowBlur = st.standAuraTimer > 0 ? 18 : 10;
    const imgToDraw = hurtFlash ? frameToUse.whiteFlash : frameToUse.canvas;
    ctx.drawImage(imgToDraw, -spriteW / 2, -spriteH, spriteW, spriteH);
    ctx.restore();

    // 升龙拳 / 扫堂腿 / 普攻 / 跳踢 / 防御 专属街机打击光弧！
    if (st.action === 'uppercut') {
      ctx.save();
      ctx.shadowColor = '#FFD23F';
      ctx.shadowBlur = 22;
      ctx.strokeStyle = f.standGlow;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(16, -spriteH * 0.65, 62, -Math.PI * 0.9, 0.25);
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(16, -spriteH * 0.65, 62, -Math.PI * 0.75, 0.15);
      ctx.stroke();
      ctx.restore();
    } else if (st.action === 'sweep') {
      ctx.save();
      ctx.shadowColor = f.standGlow;
      ctx.shadowBlur = 16;
      ctx.strokeStyle = '#FFD23F';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(-10, -14);
      ctx.quadraticCurveTo(42, -2, 86, -18);
      ctx.stroke();
      ctx.restore();
    } else if (
      st.action === 'attack1' ||
      st.action === 'attack2' ||
      st.action === 'attack3' ||
      st.action === 'air_attack'
    ) {
      ctx.save();
      const arcR = st.action === 'attack3' ? 54 : st.action === 'attack2' ? 44 : 36;
      ctx.shadowColor = f.standGlow;
      ctx.shadowBlur = 16;
      ctx.strokeStyle = f.standGlow;
      ctx.lineWidth = st.action === 'attack3' ? 7 : 5;
      ctx.beginPath();
      ctx.arc(28, -spriteH * 0.52, arcR, -0.95, 0.95);
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(28, -spriteH * 0.52, arcR, -0.7, 0.7);
      ctx.stroke();
      ctx.restore();
    } else if (st.action === 'guard' || st.action === 'just_guard') {
      ctx.save();
      const isPerfect = st.action === 'just_guard';
      ctx.strokeStyle = isPerfect ? '#FFD23F' : '#38BDF8';
      ctx.fillStyle = isPerfect ? 'rgba(255,210,63,0.34)' : 'rgba(56,189,248,0.22)';
      ctx.lineWidth = isPerfect ? 4.5 : 3;
      ctx.beginPath();
      ctx.arc(34, -spriteH * 0.52, isPerfect ? 58 : 48, -Math.PI * 0.45, Math.PI * 0.45);
      ctx.stroke();
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();

    // 异常状态与 Buff 覆盖
    if (st.buffTimer > 0 && st.action !== 'ko') {
      ctx.save();
      const buffColor =
        st.buffKind === 'rage' ? '#EF4444' : st.buffKind === 'speed' ? '#38BDF8' : '#E879F9';
      ctx.strokeStyle = buffColor;
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.78;
      for (let i = 0; i < 5; i++) {
        const oy = (frame * 7 + i * 32) % 130;
        ctx.beginPath();
        ctx.moveTo(-34 + i * 17, -8 - oy);
        ctx.lineTo(-30 + i * 17, -30 - oy);
        ctx.stroke();
      }
      ctx.restore();
    }
    if (st.counterTimer > 0) {
      ctx.save();
      ctx.strokeStyle = '#EF4444';
      ctx.fillStyle = 'rgba(239,68,68,0.2)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -spriteH * 0.55, 66 + Math.sin(frame * 0.4) * 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    if (st.frozenTimer > 0) {
      ctx.save();
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(-spriteW / 2 - 4, -spriteH - 4, spriteW + 8, spriteH + 8);
      ctx.restore();
    }
    if (st.iceFrozenTimer > 0) {
      ctx.save();
      ctx.fillStyle = 'rgba(125,211,252,0.46)';
      ctx.strokeStyle = '#E0F2FE';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-46, 2);
      ctx.lineTo(-52, -spriteH * 0.88);
      ctx.lineTo(-8, -spriteH - 10);
      ctx.lineTo(46, -spriteH * 0.92);
      ctx.lineTo(50, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    if (st.stringBoundTimer > 0) {
      ctx.save();
      ctx.strokeStyle = '#A3E635';
      ctx.lineWidth = 3;
      for (let y = -spriteH * 0.8; y <= -24; y += 20) {
        ctx.beginPath();
        ctx.ellipse(0, y, 36, 7, 0.12, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 顶部 P1 / CPU 标识
    ctx.fillStyle = st.slot === 'p1' ? '#FFD23F' : '#E62958';
    ctx.strokeStyle = '#100914';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -spriteH - 8);
    ctx.lineTo(-8, -spriteH - 19);
    ctx.lineTo(8, -spriteH - 19);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.font = '900 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = st.slot === 'p1' ? '#FFD23F' : '#FDA4AF';
    ctx.fillText(st.slot === 'p1' ? 'P1' : 'CPU', 0, -spriteH - 24);

    ctx.restore();
    return;
  }

  // Fallback：立绘加载中短暂几毫秒的几何占位渲染
  // 先渲染背后的替身 / 波纹光环
  if (st.standAuraTimer > 0 && st.action !== 'ko') {
    drawCustomStand(ctx, st, frame);
  }

  ctx.scale(st.facing, 1);

  // 动作体态倾角
  if (st.action === 'ko') {
    ctx.translate(0, -14);
    ctx.rotate(-Math.PI / 2.15);
  } else if (st.action === 'hurt') {
    ctx.rotate(-0.24);
  } else if (st.action === 'dash') {
    ctx.rotate(0.28);
  } else if (st.action === 'air_attack') {
    ctx.rotate(0.22);
  }

  const hurtFlash = st.action === 'hurt' && frame % 4 < 2;
  const invulnBlink = st.invulnTimer > 0 && st.action !== 'ultimate' && frame % 4 < 2;
  if (invulnBlink) ctx.globalAlpha = 0.65;

  const bob =
    st.action === 'idle'
      ? Math.sin(frame * 0.15) * 2.2
      : st.action === 'walk'
      ? Math.abs(Math.sin(st.walkCycle)) * -4.5
      : 0;
  ctx.translate(0, bob);

  // ===== 飘动风衣下摆 / 围巾（动态物理摆动！）=====
  const hasLongCoat = ['jotaro', 'josuke', 'pucci', 'kakyoin', 'bucciarati', 'dio1'].includes(
    f.id
  );
  const wave = Math.sin(frame * 0.22) * 5 - st.vx * st.facing * 2.4;
  if (hasLongCoat) {
    ctx.fillStyle = hurtFlash ? '#FFFFFF' : f.outfitPrimary;
    ctx.strokeStyle = '#100914';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-14, -36);
    ctx.lineTo(-24 + wave, -6);
    ctx.lineTo(-4 + wave * 0.5, -10);
    ctx.lineTo(2, -34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // ===== 双节动态双腿（大腿 + 小腿 + 战靴）=====
  const drawLeg = (hipX: number, angleDeg: number, kneeBendDeg: number, isFront: boolean) => {
    ctx.save();
    ctx.translate(hipX, -32);
    ctx.rotate((angleDeg * Math.PI) / 180);
    ctx.strokeStyle = '#100914';
    ctx.lineWidth = 2.3;
    ctx.fillStyle = hurtFlash ? '#FFFFFF' : f.outfitSecondary;
    // 大腿
    ctx.beginPath();
    ctx.roundRect(-5.5, 0, 11, 17, 4);
    ctx.fill();
    ctx.stroke();
    // 小腿 + 战靴
    ctx.translate(0, 15);
    ctx.rotate((kneeBendDeg * Math.PI) / 180);
    ctx.beginPath();
    ctx.roundRect(-4.8, 0, 9.6, 15, 3);
    ctx.fill();
    ctx.stroke();
    // 靴子
    ctx.fillStyle = isFront ? '#18181B' : '#09090B';
    ctx.beginPath();
    ctx.roundRect(-4.5, 11, 13.5, 6.5, 2.5);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };

  let backLegAng = -14;
  let frontLegAng = 14;
  let backKnee = 12;
  let frontKnee = 8;

  if (st.action === 'walk') {
    const s = Math.sin(st.walkCycle);
    backLegAng = -s * 28;
    frontLegAng = s * 28;
    backKnee = Math.max(0, s * 24);
    frontKnee = Math.max(0, -s * 24);
  } else if (st.action === 'jump') {
    backLegAng = -26;
    frontLegAng = 34;
    backKnee = 38;
    frontKnee = 45;
  } else if (st.action === 'air_attack') {
    // 凌空飞踢姿势！
    backLegAng = -30;
    frontLegAng = -68;
    backKnee = 40;
    frontKnee = 6;
  } else if (st.action === 'attack2' || st.action === 'attack3') {
    backLegAng = -26;
    frontLegAng = 22;
  }

  drawLeg(-7, backLegAng, backKnee, false);
  drawLeg(7, frontLegAng, frontKnee, true);

  // ===== 雕塑感倒三角 JOJO 上身 =====
  ctx.fillStyle = hurtFlash ? '#FFFFFF' : f.outfitPrimary;
  ctx.strokeStyle = '#100914';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-18, -64); // 左宽肩
  ctx.lineTo(18, -64); // 右宽肩
  ctx.lineTo(13, -30); // 右腰
  ctx.lineTo(-13, -30); // 左腰
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 角色标志服饰细节
  if (f.id === 'giorno') {
    // 乔鲁诺爱心胸口镂空
    ctx.fillStyle = f.skinColor;
    ctx.beginPath();
    ctx.arc(-2.5, -52, 4, 0, Math.PI * 2);
    ctx.arc(3.5, -52, 4, 0, Math.PI * 2);
    ctx.lineTo(0.5, -43);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(-12, -55, 4, 4);
    ctx.fillRect(8, -55, 4, 4);
  } else if (f.id === 'jotaro') {
    // 承太郎金色粗链子 + 绿色内衬
    ctx.fillStyle = '#15803D';
    ctx.fillRect(-5, -62, 10, 26);
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(4, -61);
    ctx.quadraticCurveTo(13, -55, 16, -62);
    ctx.stroke();
  } else if (f.id === 'dio3') {
    // DIO 黑色内搭 + 绿色爱心腰带
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(-6, -62, 12, 26);
    ctx.fillStyle = '#22C55E';
    ctx.fillRect(-13, -35, 26, 5);
    ctx.beginPath();
    ctx.arc(2, -33, 4.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (f.id === 'bucciarati') {
    // 布加拉提黑色水滴斑点 + 胸前拉链
    ctx.fillStyle = '#111827';
    for (const [bx, by] of [
      [-9, -54],
      [8, -52],
      [-7, -40],
      [7, -38],
    ]) {
      ctx.beginPath();
      ctx.arc(bx, by, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -63);
    ctx.lineTo(0, -34);
    ctx.stroke();
  } else if (f.id === 'kira') {
    // 吉良吉影：白衬衫 + 骷髅领带
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.moveTo(-6, -63);
    ctx.lineTo(6, -63);
    ctx.lineTo(0, -45);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1E1B4B';
    ctx.fillRect(-2, -60, 4, 18);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(-1.5, -52, 3, 3);
  } else if (f.id === 'joseph') {
    // 二乔标志性飘逸条纹长围巾！
    ctx.fillStyle = '#E62958';
    ctx.strokeStyle = '#100914';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-12, -62);
    ctx.lineTo(-34 + wave * 1.2, -52 + Math.sin(frame * 0.3) * 4);
    ctx.lineTo(-30 + wave * 1.2, -43 + Math.sin(frame * 0.3) * 4);
    ctx.lineTo(-8, -56);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    // 通用荒木立领与胸肌阴影线
    ctx.fillStyle = f.accentColor;
    ctx.fillRect(-4, -62, 8, 22);
  }

  // 荒木漫画胸肌线
  ctx.strokeStyle = '#100914';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-11, -50);
  ctx.lineTo(-5, -45);
  ctx.moveTo(6, -50);
  ctx.lineTo(12, -45);
  ctx.stroke();

  // ===== 头部（带棱角下颌线 + 荒木五官 + 专属发型）=====
  ctx.save();
  ctx.translate(0, -76);
  ctx.fillStyle = hurtFlash ? '#FFFFFF' : f.skinColor;
  ctx.strokeStyle = '#100914';
  ctx.lineWidth = 2.3;
  // 动漫棱角脸型（告别纯圆球）
  ctx.beginPath();
  ctx.moveTo(-13, -10);
  ctx.quadraticCurveTo(0, -17, 13, -10);
  ctx.lineTo(14, 3);
  ctx.lineTo(5, 13);
  ctx.lineTo(-6, 12);
  ctx.lineTo(-13, 3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 锐利荒木眉眼 + 彩瞳
  ctx.fillStyle = '#100914';
  ctx.fillRect(2, -4, 6.5, 3.6);
  ctx.fillStyle = f.standGlow;
  ctx.fillRect(4.5, -3.5, 2.5, 2.4);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(5.2, -3.5, 1.2, 1.2);
  // 凌厉浓眉 & 鼻梁荒木阴影
  ctx.strokeStyle = '#100914';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(1, -8);
  ctx.lineTo(10.5, -5.5);
  ctx.stroke();
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-2, 0);
  ctx.lineTo(1, 3.5);
  ctx.stroke();

  // 表情嘴
  if (st.action === 'skill' || st.action === 'ultimate' || st.action === 'attack3') {
    ctx.fillStyle = '#991B1B';
    ctx.beginPath();
    ctx.ellipse(6.5, 6.5, 3.8, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (st.action === 'hurt') {
    ctx.strokeStyle = '#100914';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(2, 6);
    ctx.lineTo(9, 8);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(3, 6.5);
    ctx.lineTo(9.5, 5.5);
    ctx.stroke();
  }

  drawHair(ctx, f.hairStyle, f.hairColor, f.accentColor, f.outfitPrimary);
  ctx.restore();

  // ===== 前臂 & 打击弧光 =====
  ctx.fillStyle = hurtFlash ? '#FFFFFF' : f.outfitPrimary;
  ctx.strokeStyle = '#100914';
  ctx.lineWidth = 2.3;
  const isAttacking =
    st.action === 'attack1' ||
    st.action === 'attack2' ||
    st.action === 'attack3' ||
    st.action === 'skill' ||
    st.action === 'ultimate';

  if (st.action === 'guard' || st.action === 'just_guard') {
    ctx.beginPath();
    ctx.roundRect(6, -60, 12, 26, 5);
    ctx.fill();
    ctx.stroke();
    // 六边形能量格挡护盾
    ctx.save();
    const isPerfect = st.action === 'just_guard';
    ctx.strokeStyle = isPerfect ? '#FFD23F' : '#38BDF8';
    ctx.fillStyle = isPerfect ? 'rgba(255,210,63,0.34)' : 'rgba(56,189,248,0.22)';
    ctx.lineWidth = isPerfect ? 4.5 : 3;
    ctx.beginPath();
    ctx.arc(22, -48, isPerfect ? 34 : 28, -Math.PI * 0.48, Math.PI * 0.48);
    ctx.stroke();
    ctx.fill();
    ctx.restore();
  } else if (isAttacking) {
    const ext = st.action === 'attack1' ? 30 : st.action === 'attack2' ? 38 : 48;
    const armY = st.action === 'attack3' ? -60 : -55;
    const armTilt = st.action === 'attack3' ? -0.25 : 0;
    ctx.save();
    ctx.translate(10, armY);
    ctx.rotate(armTilt);
    ctx.beginPath();
    ctx.roundRect(0, -5, ext, 11, 5);
    ctx.fill();
    ctx.stroke();
    // 拳头
    ctx.fillStyle = f.skinColor;
    ctx.beginPath();
    ctx.arc(ext + 2, 0.5, 7.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // 双层刀光/拳风挥砍弧
    ctx.strokeStyle = f.standGlow;
    ctx.lineWidth = 5;
    ctx.globalAlpha = 0.88;
    ctx.beginPath();
    ctx.arc(8, 0, ext + 8, -0.82, 0.82);
    ctx.stroke();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(8, 0, ext + 8, -0.65, 0.65);
    ctx.stroke();
    ctx.restore();
  } else if (st.action === 'air_attack') {
    // 飞踢足底光弧
    ctx.save();
    ctx.strokeStyle = f.standGlow;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(24, -18, 22, -0.7, 0.9);
    ctx.stroke();
    ctx.restore();
  } else {
    // 经典 JOJO 格斗架势双拳
    ctx.beginPath();
    ctx.roundRect(8, -56, 20, 10, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = f.skinColor;
    ctx.beginPath();
    ctx.arc(28, -51, 6.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // 强化 Buff 光焰（卡兹究极生物 / 仗助暴走 / 普奇无限加速 / 银色战车卸甲）
  if (st.buffTimer > 0 && st.action !== 'ko') {
    ctx.save();
    const buffColor =
      st.buffKind === 'rage'
        ? '#EF4444'
        : st.buffKind === 'speed'
        ? '#38BDF8'
        : '#E879F9';
    ctx.strokeStyle = buffColor;
    ctx.lineWidth = 2.6;
    ctx.globalAlpha = 0.72;
    for (let i = 0; i < 4; i++) {
      const oy = ((frame * 6 + i * 24) % 86);
      ctx.beginPath();
      ctx.moveTo(-26 + i * 16, -6 - oy);
      ctx.lineTo(-22 + i * 16, -24 - oy);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 迪亚波罗：墓志铭预知反击架势（头顶绯红之眼 + 预警环！）
  if (st.counterTimer > 0) {
    ctx.save();
    ctx.strokeStyle = '#EF4444';
    ctx.fillStyle = 'rgba(239, 68, 68, 0.22)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -52, 42 + Math.sin(frame * 0.4) * 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // 绯红墓志铭之眼
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.ellipse(0, -104, 14, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.arc(0, -104, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 时停锁定框
  if (st.frozenTimer > 0) {
    ctx.save();
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 2.2;
    ctx.setLineDash([5, 4]);
    ctx.strokeRect(-28, -102, 56, 106);
    ctx.restore();
  }

  // Part 1 迪奥：气化冷冻法半透明冰雕囚笼！
  if (st.iceFrozenTimer > 0) {
    ctx.save();
    ctx.fillStyle = 'rgba(125, 211, 252, 0.48)';
    ctx.strokeStyle = '#E0F2FE';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-30, 2);
    ctx.lineTo(-34, -84);
    ctx.lineTo(-8, -106);
    ctx.lineTo(28, -90);
    ctx.lineTo(32, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 徐伦：石之自由荧光丝线五花大绑！
  if (st.stringBoundTimer > 0) {
    ctx.save();
    ctx.strokeStyle = '#A3E635';
    ctx.lineWidth = 2.6;
    for (let y = -76; y <= -20; y += 14) {
      ctx.beginPath();
      ctx.ellipse(0, y, 22, 5, 0.12, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 顶部 P1 / CPU 三角标
  ctx.scale(st.facing, 1);
  ctx.fillStyle = st.slot === 'p1' ? '#FFD23F' : '#E62958';
  ctx.strokeStyle = '#100914';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -108);
  ctx.lineTo(-7, -118);
  ctx.lineTo(7, -118);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.font = '900 10px monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = st.slot === 'p1' ? '#FFD23F' : '#FDA4AF';
  ctx.fillText(st.slot === 'p1' ? 'P1' : 'CPU', 0, -122);

  ctx.restore();
}

// ==================== 4. 专属技能弹幕细节渲染 ====================
export function drawProjectile(ctx: CanvasRenderingContext2D, pr: RenderProjectile, frame: number) {
  ctx.save();
  ctx.shadowColor = pr.glow;
  ctx.shadowBlur = 16;

  switch (pr.style) {
    case 'star_finger': {
      // 白金之星·流星指刺：修长紫青贯穿能量长矛！
      const len = 86;
      const dir = pr.vx >= 0 ? 1 : -1;
      const grad = ctx.createLinearGradient(pr.x - dir * len, pr.y, pr.x + dir * 24, pr.y);
      grad.addColorStop(0, pr.color + '00');
      grad.addColorStop(0.5, pr.color);
      grad.addColorStop(1, '#FFFFFF');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(pr.x - dir * len, pr.y);
      ctx.lineTo(pr.x + dir * 24, pr.y);
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(pr.x - dir * (len * 0.65), pr.y);
      ctx.lineTo(pr.x + dir * 26, pr.y);
      ctx.stroke();
      break;
    }
    case 'eye_beam': {
      // Part 1 迪奥：空裂眼刺惊双道赤红高压激光！
      const dir = pr.vx >= 0 ? 1 : -1;
      for (const dy of [-6, 6]) {
        ctx.strokeStyle = '#EF4444';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(pr.x - dir * 56, pr.y + dy);
        ctx.lineTo(pr.x + dir * 18, pr.y + dy);
        ctx.stroke();
        ctx.strokeStyle = '#FEF08A';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(pr.x - dir * 48, pr.y + dy);
        ctx.lineTo(pr.x + dir * 20, pr.y + dy);
        ctx.stroke();
      }
      break;
    }
    case 'hamon_wave': {
      // 太阳波纹电弧冲击波
      ctx.fillStyle = pr.color;
      ctx.beginPath();
      ctx.ellipse(pr.x, pr.y, 44, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.ellipse(pr.x, pr.y, 26, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      // 电弧折线
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(pr.x - 36, pr.y - 12);
      ctx.lineTo(pr.x - 10, pr.y + 14);
      ctx.lineTo(pr.x + 14, pr.y - 12);
      ctx.lineTo(pr.x + 36, pr.y + 8);
      ctx.stroke();
      break;
    }
    case 'c_moon': {
      // C-MOON 紫绿重力扭曲旋涡球
      ctx.strokeStyle = '#A855F7';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, pr.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#1E1B4B';
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, pr.radius * 0.65, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#4ADE80';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, pr.radius * 1.25, frame * 0.25, frame * 0.25 + Math.PI * 1.2);
      ctx.stroke();
      break;
    }
    case 'knife': {
      // DIO 银光飞刀（带金属反光刀刃与红柄）
      ctx.translate(pr.x, pr.y);
      ctx.rotate(pr.angle ?? 0);
      ctx.fillStyle = '#E2E8F0';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(20, 0);
      ctx.lineTo(-4, -4.5);
      ctx.lineTo(-4, 4.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // 刀柄
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(-12, -2.5, 8, 5);
      ctx.strokeRect(-12, -2.5, 8, 5);
      break;
    }
    case 'emerald': {
      // 花京院：多面体璀璨绿宝石结晶！
      ctx.translate(pr.x, pr.y);
      ctx.rotate(pr.angle ?? 0);
      ctx.fillStyle = '#10B981';
      ctx.strokeStyle = '#ECFDF5';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(18, 0);
      ctx.lineTo(4, -8);
      ctx.lineTo(-14, -4);
      ctx.lineTo(-14, 4);
      ctx.lineTo(4, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#A7F3D0';
      ctx.beginPath();
      ctx.moveTo(12, 0);
      ctx.lineTo(2, -4);
      ctx.lineTo(-6, 0);
      ctx.lineTo(2, 4);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'bubble': {
      // 西撒：彩虹波纹肥皂泡！
      const r = pr.radius + Math.sin(frame * 0.35 + pr.id) * 1.8;
      const g = ctx.createRadialGradient(pr.x - 4, pr.y - 4, 2, pr.x, pr.y, r);
      g.addColorStop(0, 'rgba(255,255,255,0.92)');
      g.addColorStop(0.55, 'rgba(56,189,248,0.45)');
      g.addColorStop(0.85, 'rgba(244,114,182,0.55)');
      g.addColorStop(1, 'rgba(250,204,21,0.85)');
      ctx.fillStyle = g;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'bullet': {
      // 二乔：汤姆逊冲锋枪金红曳光弹！
      ctx.translate(pr.x, pr.y);
      ctx.rotate(pr.angle ?? 0);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(-16, -2.5, 24, 5);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-4, -1.5, 14, 3);
      break;
    }
    case 'light_blade': {
      // 卡兹：虹彩辉彩滑刀月牙斩！
      ctx.translate(pr.x, pr.y);
      ctx.rotate(pr.angle ?? 0);
      ctx.strokeStyle = '#F43F5E';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 0, 18, -1.1, 1.1);
      ctx.stroke();
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(2, 0, 15, -0.9, 0.9);
      ctx.stroke();
      break;
    }
    case 'fist_ghost': {
      // 雕刻感替身高速重拳影 + 速度尾迹！
      const dir = pr.vx >= 0 ? 1 : -1;
      ctx.strokeStyle = pr.color + '88';
      ctx.lineWidth = pr.radius * 1.1;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(pr.x - dir * 32, pr.y);
      ctx.lineTo(pr.x, pr.y);
      ctx.stroke();
      // 拳面轮廓
      ctx.fillStyle = pr.color;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(pr.x - pr.radius * 0.9, pr.y - pr.radius * 0.72, pr.radius * 1.8, pr.radius * 1.44, 6);
      ctx.fill();
      ctx.stroke();
      // 指节线
      ctx.strokeStyle = '#100914';
      ctx.lineWidth = 1.6;
      for (const dy of [-5, 0, 5]) {
        ctx.beginPath();
        ctx.moveTo(pr.x + dir * 2, pr.y + dy);
        ctx.lineTo(pr.x + dir * (pr.radius * 0.8), pr.y + dy);
        ctx.stroke();
      }
      break;
    }
    case 'web_ray': {
      ctx.strokeStyle = pr.color;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(pr.x - pr.vx * 3.8, pr.y - pr.vy * 3.8);
      ctx.lineTo(pr.x + pr.vx * 1.6, pr.y + pr.vy * 1.6);
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(pr.x - pr.vx * 3.2, pr.y - pr.vy * 3.2);
      ctx.lineTo(pr.x + pr.vx * 1.6, pr.y + pr.vy * 1.6);
      ctx.stroke();
      break;
    }
    case 'homing_bomb': {
      // 吉良吉影：精细穿心攻击迷你战车（旋转履带 + 骷髅红眼！）
      ctx.translate(pr.x, pr.y);
      // 履带
      ctx.fillStyle = '#0F172A';
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-20, 1, 40, 11, 5);
      ctx.fill();
      ctx.stroke();
      // 履带齿轮点
      ctx.fillStyle = '#FACC15';
      for (let i = -2; i <= 2; i++) {
        const ox = ((frame * 2 + i * 8) % 32) - 16;
        ctx.fillRect(ox, 5, 3, 3);
      }
      // 蓝金装甲车体 + 骷髅头
      ctx.fillStyle = '#1E3A8A';
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-16, -13, 32, 16, 7);
      ctx.fill();
      ctx.stroke();
      // 骷髅面具与红眼
      ctx.fillStyle = '#FDE047';
      ctx.beginPath();
      ctx.arc(0, -6, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(-4.5, -8, 3.2, 3.2);
      ctx.fillRect(1.3, -8, 3.2, 3.2);
      break;
    }
  }

  ctx.restore();
}

// ==================== 5. 特殊技能场效（拉链 / 空间裂隙 / 丝线 / 斩击线 / 时停钟环） ====================
export function drawVfxEffect(ctx: CanvasRenderingContext2D, fx: RenderVfxEffect) {
  const ratio = Math.max(0, fx.life / fx.maxLife);
  ctx.save();
  ctx.globalAlpha = ratio;

  switch (fx.kind) {
    case 'zipper': {
      // 布加拉提：巨大金属拉链撕裂空间！
      const x2 = fx.x2 ?? fx.x + 120;
      const y2 = fx.y2 ?? fx.y - 80;
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 14 * ratio + 4;
      ctx.beginPath();
      ctx.moveTo(fx.x, fx.y);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      // 拉链齿
      const steps = 12;
      ctx.fillStyle = '#FACC15';
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const px = fx.x + (x2 - fx.x) * t;
        const py = fx.y + (y2 - fx.y) * t;
        ctx.fillRect(px - 4, py - 4, 8, 4);
      }
      break;
    }
    case 'space_tear': {
      // 亿泰：轰炸空间蓝白垂直空间削去裂隙！
      ctx.shadowColor = '#38BDF8';
      ctx.shadowBlur = 22;
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(fx.x, fx.y - 95);
      ctx.lineTo(fx.x + 22 * ratio, fx.y);
      ctx.lineTo(fx.x, fx.y + 75);
      ctx.lineTo(fx.x - 22 * ratio, fx.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'string_tether': {
      // 徐伦：石之自由发光丝线拉扯！
      ctx.shadowColor = '#2DD4BF';
      ctx.shadowBlur = 12;
      ctx.strokeStyle = '#A3E635';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(fx.x, fx.y);
      ctx.lineTo(fx.x2 ?? fx.x, fx.y2 ?? fx.y);
      ctx.stroke();
      break;
    }
    case 'slash_ribbon': {
      // 高速斜斩光带（银色战车 / 绯红之王 / 天堂制造）
      ctx.translate(fx.x, fx.y);
      ctx.rotate(fx.angle ?? -0.5);
      ctx.shadowColor = fx.glow ?? fx.color;
      ctx.shadowBlur = 18;
      ctx.fillStyle = fx.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, 110, 9 * ratio, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.ellipse(0, 0, 88, 3.5 * ratio, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'time_ring': {
      // DIO THE WORLD 时停扩散波纹 + 罗马时钟刻度！
      const r = (1 - ratio) * 520 + 28;
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 7 * ratio + 2;
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, r * 0.85, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case 'web_telegraph': {
      // 20m 绿宝石/光翼结界瞄准激光丝
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(fx.x, fx.y);
      ctx.lineTo(fx.x2 ?? fx.x, fx.y2 ?? fx.y);
      ctx.stroke();
      break;
    }
    case 'just_guard_ring': {
      // 精准防御黄金弹反冲击环！
      const r = (1 - ratio) * 95 + 18;
      ctx.strokeStyle = '#FFD23F';
      ctx.lineWidth = 6 * ratio + 2;
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, r, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case 'explosion_dome': {
      // 败者食尘 / 冷冻大爆破冲击球！
      const r = (1 - ratio) * 230 + 24;
      const g = ctx.createRadialGradient(fx.x, fx.y, 10, fx.x, fx.y, r);
      g.addColorStop(0, '#FFFFFF');
      g.addColorStop(0.4, fx.color);
      g.addColorStop(1, fx.color + '00');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, r, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'zoom_punch': {
      // 齐贝林男爵：真实伸长关节的伸缩拳手臂 + 金色波纹拳头！
      const x2 = fx.x2 ?? fx.x + 260;
      const y2 = fx.y2 ?? fx.y;
      ctx.shadowColor = '#F59E0B';
      ctx.shadowBlur = 14;
      ctx.strokeStyle = '#100914';
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(fx.x, fx.y);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.strokeStyle = '#F8FAFC';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(fx.x, fx.y);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      // 黄金波纹拳头
      ctx.fillStyle = '#FDE047';
      ctx.strokeStyle = '#100914';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(x2, y2, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'sun_pillar': {
      // 大乔：山吹色波纹疾走冲天黄金太阳光柱！
      const w = 96 * ratio + 24;
      const g = ctx.createLinearGradient(fx.x - w / 2, 0, fx.x + w / 2, 0);
      g.addColorStop(0, 'rgba(245,158,11,0)');
      g.addColorStop(0.3, 'rgba(250,204,21,0.85)');
      g.addColorStop(0.5, '#FFFFFF');
      g.addColorStop(0.7, 'rgba(250,204,21,0.85)');
      g.addColorStop(1, 'rgba(245,158,11,0)');
      ctx.fillStyle = g;
      ctx.fillRect(fx.x - w / 2, 0, w, GROUND_Y);
      break;
    }
    case 'ger_zero': {
      // 乔鲁诺 GER 归零逆转：同心黄金星环扩散全屏！
      for (let i = 0; i < 3; i++) {
        const r = (1 - ratio) * 440 + i * 55;
        ctx.strokeStyle = i === 1 ? '#FFFFFF' : '#FFD23F';
        ctx.lineWidth = 5 - i;
        ctx.beginPath();
        ctx.arc(fx.x, fx.y, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }
    case 'double_jump_ring': {
      // 大乱斗二段跳足底黄金气环！
      const rx = (1 - ratio) * 34 + 14;
      ctx.strokeStyle = '#FFD23F';
      ctx.lineWidth = 3 * ratio + 1;
      ctx.beginPath();
      ctx.ellipse(fx.x, fx.y, rx, 7, 0, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case 'blast_ko': {
      // 任天堂大乱斗出界星爆光柱（BLAST K.O.!!）
      ctx.save();
      ctx.translate(fx.x, fx.y);
      ctx.rotate(fx.angle ?? 0);
      const beamW = 86 * ratio + 18;
      const grad = ctx.createLinearGradient(0, -beamW / 2, 0, beamW / 2);
      grad.addColorStop(0, 'rgba(230,41,88,0)');
      grad.addColorStop(0.35, fx.color);
      grad.addColorStop(0.5, '#FFFFFF');
      grad.addColorStop(0.65, fx.color);
      grad.addColorStop(1, 'rgba(230,41,88,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, -beamW / 2, 420, beamW);
      ctx.restore();
      break;
    }
  }

  ctx.restore();
}

// ==================== 5.6 任天堂大乱斗浮空跳台 & 替身箭乱斗球 ====================
export function drawSmashPlatforms(ctx: CanvasRenderingContext2D) {
  ctx.save();
  for (const p of SMASH_PLATFORMS) {
    // 平台底部阴影光晕
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(p.x + 4, p.y + 8, p.w - 8, 6);
    // 金属浮空钢梁
    const g = ctx.createLinearGradient(p.x, p.y, p.x, p.y + 12);
    g.addColorStop(0, '#FFD23F');
    g.addColorStop(0.45, '#B45309');
    g.addColorStop(1, '#1E1B4B');
    ctx.fillStyle = g;
    ctx.strokeStyle = '#100914';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(p.x, p.y, p.w, 11, 4);
    ctx.fill();
    ctx.stroke();
    // 顶部可站立高光边线
    ctx.strokeStyle = '#FEF08A';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(p.x + 6, p.y + 2);
    ctx.lineTo(p.x + p.w - 6, p.y + 2);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawSmashBall(
  ctx: CanvasRenderingContext2D,
  ball: RenderSmashBall,
  frame: number
) {
  if (!ball.active) return;
  ctx.save();
  ctx.translate(ball.x, ball.y);
  const pulse = 1 + Math.sin(frame * 0.25) * 0.1;
  ctx.scale(pulse, pulse);
  ctx.shadowColor = '#FFD23F';
  ctx.shadowBlur = 24;

  // 彩虹星芒光环
  const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 24);
  g.addColorStop(0, '#FFFFFF');
  g.addColorStop(0.45, '#FFD23F');
  g.addColorStop(0.8, '#E62958');
  g.addColorStop(1, 'rgba(56,189,248,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, 24, 0, Math.PI * 2);
  ctx.fill();

  // 标志性十字大乱斗纹章 + 替身箭标
  ctx.strokeStyle = '#100914';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 16, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-4, -16);
  ctx.lineTo(-4, 16);
  ctx.moveTo(-16, 4);
  ctx.lineTo(16, 4);
  ctx.stroke();

  ctx.font = '900 9px monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFD23F';
  ctx.fillText('打碎满气!', 0, -24);
  ctx.restore();
}

export function drawSmashHud(
  ctx: CanvasRenderingContext2D,
  p1: FighterRenderState,
  p2: FighterRenderState,
  timerSec: number,
  frame: number
) {
  // 顶部简洁模式条与计时器
  ctx.save();
  ctx.fillStyle = 'rgba(16,9,20,0.86)';
  ctx.strokeStyle = '#FFD23F';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(CANVAS_W / 2 - 42, 12, 84, 34, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = timerSec <= 15 ? '#FB7185' : '#FFD23F';
  ctx.font = '900 20px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.max(0, Math.ceil(timerSec))).padStart(2, '0'), CANVAS_W / 2, 36);
  ctx.restore();

  // 底部双人任天堂大乱斗百分比伤害卡片（0% -> 150%+ 击飞率暴涨！）
  const drawCard = (st: FighterRenderState, x: number, accent: string) => {
    const y = CANVAS_H - 68;
    const w = 230;
    const h = 56;
    ctx.save();
    ctx.fillStyle = 'rgba(14, 7, 26, 0.9)';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 8);
    ctx.fill();
    ctx.stroke();

    // 名称 + 剩余命数（Stocks 圆点）
    ctx.font = '900 12px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(`${st.slot === 'p1' ? 'P1' : 'CPU'} ${st.fighter.name}`, x + 10, y + 18);

    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i < st.stocks ? accent : '#334155';
      ctx.beginPath();
      ctx.arc(x + 16 + i * 15, y + 32, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // 百分比大字（越高越红！）
    const pct = Math.round(st.damagePct);
    const pctColor =
      pct >= 120 ? '#EF4444' : pct >= 70 ? '#F97316' : pct >= 35 ? '#FACC15' : '#FFFFFF';
    ctx.font = '900 32px monospace';
    ctx.textAlign = 'right';
    ctx.fillStyle = '#100914';
    ctx.fillText(`${pct}%`, x + w - 8, y + 40);
    ctx.fillStyle = pctColor;
    ctx.fillText(`${pct}%`, x + w - 10, y + 38);

    // 替身气槽细条
    const fillW = (Math.min(100, st.meter) / 100) * (w - 20);
    ctx.fillStyle = '#1E1B4B';
    ctx.fillRect(x + 10, y + h - 10, w - 20, 5);
    ctx.fillStyle = st.meter >= 100 ? (frame % 8 < 4 ? '#FFD23F' : '#E62958') : st.fighter.standGlow;
    ctx.fillRect(x + 10, y + h - 10, fillW, 5);
    ctx.restore();
  };

  drawCard(p1, 165, '#FFD23F');
  drawCard(p2, CANVAS_W - 165 - 230, '#E62958');

  if (p1.comboHits >= 2 && p1.comboDisplayTimer > 0) {
    ctx.save();
    ctx.translate(46, 118);
    ctx.rotate(-0.08);
    ctx.font = '900 32px sans-serif';
    ctx.fillStyle = '#100914';
    ctx.fillText(`${p1.comboHits} HIT!!`, 3, 3);
    ctx.fillStyle = '#FFD23F';
    ctx.fillText(`${p1.comboHits} HIT!!`, 0, 0);
    ctx.restore();
  }
}

// ==================== 5.5 战场独立实体（岩壁/生命树/火墙/气泡雷/手雷/悬停飞刀/反重力场） ====================
export function drawFieldEntity(
  ctx: CanvasRenderingContext2D,
  ent: RenderFieldEntity,
  frame: number
) {
  ctx.save();
  const alpha = Math.min(1, ent.life / 20);
  ctx.globalAlpha = alpha;

  switch (ent.kind) {
    case 'fire_zone': {
      // 乔纳森：地面燃烧波纹火墙！
      for (let i = -2; i <= 2; i++) {
        const fx = ent.x + i * 20;
        const h = 24 + Math.sin(frame * 0.45 + i * 1.4) * 12;
        const g = ctx.createLinearGradient(fx, GROUND_Y, fx, GROUND_Y - h);
        g.addColorStop(0, '#EA580C');
        g.addColorStop(0.6, '#FACC15');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(fx - 12, GROUND_Y);
        ctx.quadraticCurveTo(fx, GROUND_Y - h - 10, fx + 12, GROUND_Y);
        ctx.fill();
      }
      break;
    }
    case 'rock_wall': {
      // 东方仗助：疯狂钻石粉色晶石挡弹岩壁！
      ctx.fillStyle = '#475569';
      ctx.strokeStyle = '#F472B6';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(ent.x - 18, GROUND_Y);
      ctx.lineTo(ent.x - 14, GROUND_Y - 82);
      ctx.lineTo(ent.x + 2, GROUND_Y - 94);
      ctx.lineTo(ent.x + 16, GROUND_Y - 78);
      ctx.lineTo(ent.x + 18, GROUND_Y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // 钻石裂纹高光
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ent.x - 6, GROUND_Y - 70);
      ctx.lineTo(ent.x + 4, GROUND_Y - 46);
      ctx.lineTo(ent.x - 4, GROUND_Y - 22);
      ctx.stroke();
      break;
    }
    case 'life_tree': {
      // 乔鲁诺：黄金体验反伤生命大树！
      ctx.shadowColor = '#FACC15';
      ctx.shadowBlur = 14;
      // 树干
      ctx.fillStyle = '#78350F';
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 2;
      ctx.fillRect(ent.x - 8, GROUND_Y - 62, 16, 62);
      ctx.strokeRect(ent.x - 8, GROUND_Y - 62, 16, 62);
      // 翠绿黄金树冠
      ctx.fillStyle = '#16A34A';
      ctx.beginPath();
      ctx.arc(ent.x, GROUND_Y - 76, 30, 0, Math.PI * 2);
      ctx.arc(ent.x - 18, GROUND_Y - 62, 20, 0, Math.PI * 2);
      ctx.arc(ent.x + 18, GROUND_Y - 62, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // 发光金色小花
      ctx.fillStyle = '#FEF08A';
      for (const [dx, dy] of [
        [-10, -82],
        [10, -76],
        [0, -64],
      ]) {
        ctx.beginPath();
        ctx.arc(ent.x + dx, GROUND_Y + dy, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'bubble_mine': {
      // 西撒：浮空彩虹波纹肥皂泡陷阱！
      const bobY = ent.y + Math.sin(frame * 0.14 + ent.id) * 6;
      const g = ctx.createRadialGradient(ent.x - 5, bobY - 5, 2, ent.x, bobY, ent.radius);
      g.addColorStop(0, 'rgba(255,255,255,0.95)');
      g.addColorStop(0.55, 'rgba(56,189,248,0.48)');
      g.addColorStop(0.85, 'rgba(244,114,182,0.58)');
      g.addColorStop(1, 'rgba(250,204,21,0.9)');
      ctx.fillStyle = g;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ent.x, bobY, ent.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'grenade': {
      // 二乔：闪烁滴答倒计时波纹手雷！
      ctx.translate(ent.x, ent.y);
      ctx.fillStyle = frame % 6 < 3 ? '#EF4444' : '#15803D';
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(-3, -14, 6, 5);
      break;
    }
    case 'gravity_field': {
      // 普奇 C-MOON：地面紫绿反重力涡旋场！
      ctx.strokeStyle = '#A855F7';
      ctx.fillStyle = 'rgba(168, 85, 247, 0.22)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(ent.x, GROUND_Y - 4, ent.radius, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // 上升反重力光柱线条
      ctx.strokeStyle = '#4ADE80';
      ctx.lineWidth = 2;
      for (let i = -2; i <= 2; i++) {
        const ly = ((frame * 5 + i * 25) % 110);
        ctx.beginPath();
        ctx.moveTo(ent.x + i * 24, GROUND_Y - ly);
        ctx.lineTo(ent.x + i * 24, GROUND_Y - ly - 22);
        ctx.stroke();
      }
      break;
    }
    case 'hover_knife': {
      // DIO 微时停半圆悬停银飞刀！
      ctx.translate(ent.x, ent.y);
      ctx.rotate(ent.angle ?? 0);
      ctx.shadowColor = '#FACC15';
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#F8FAFC';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(20, 0);
      ctx.lineTo(-4, -4.5);
      ctx.lineTo(-4, 4.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(-12, -2.5, 8, 5);
      break;
    }
  }

  ctx.restore();
}

// ==================== 6. 压路机终极演出渲染 ====================
export function drawRoadRoller(
  ctx: CanvasRenderingContext2D,
  rr: RenderRoadRoller,
  frame: number
) {
  ctx.save();
  const jitter = rr.impacted ? Math.sin(frame * 1.4) * 3 : 0;
  ctx.translate(rr.targetX + jitter, rr.y);
  ctx.rotate(rr.impacted ? -0.05 : 0.14);
  ctx.fillStyle = '#FACC15';
  ctx.strokeStyle = '#100914';
  ctx.lineWidth = 4;

  // 主机身 + 警示黑黄斜纹
  ctx.beginPath();
  ctx.roundRect(-86, -58, 172, 58, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#100914';
  for (let x = -72; x <= 56; x += 26) {
    ctx.fillRect(x, -14, 12, 10);
  }
  // 驾驶室与车窗
  ctx.fillStyle = '#EAB308';
  ctx.fillRect(-20, -98, 66, 40);
  ctx.strokeRect(-20, -98, 66, 40);
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(-10, -90, 44, 22);
  // 巨型钢铁压路滚筒
  ctx.fillStyle = '#475569';
  ctx.beginPath();
  ctx.arc(-56, 10, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#94A3B8';
  ctx.beginPath();
  ctx.arc(-56, 10, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.arc(58, 10, 25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#100914';
  ctx.font = '900 18px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ROAD ROLLER DA!!', 0, -28);

  // 砸下后高速木大锤击特效！
  if (rr.impacted) {
    ctx.fillStyle = '#FDE047';
    for (let i = 0; i < 4; i++) {
      const fx = -40 + i * 26;
      const fy = -76 - ((frame * 9 + i * 13) % 24);
      ctx.beginPath();
      ctx.arc(fx, fy, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  ctx.restore();
}

// ==================== 7. 三大 JOJO 经典舞台渲染 ====================
export function drawArenaStage(
  ctx: CanvasRenderingContext2D,
  stage: ArenaStageId,
  frame: number,
  timeStopActive: boolean,
  timeEraseActive: boolean
) {
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  if (timeEraseActive) {
    sky.addColorStop(0, '#3B0718');
    sky.addColorStop(0.55, '#9F1239');
    sky.addColorStop(1, '#1E0814');
  } else if (stage === 'cairo') {
    sky.addColorStop(0, '#060A22');
    sky.addColorStop(0.55, '#1B1A4B');
    sky.addColorStop(1, '#312E81');
  } else if (stage === 'morioh') {
    sky.addColorStop(0, '#4C1D95');
    sky.addColorStop(0.52, '#C026D3');
    sky.addColorStop(1, '#F59E0B');
  } else {
    sky.addColorStop(0, '#1C0A13');
    sky.addColorStop(0.55, '#7C2D12');
    sky.addColorStop(1, '#D97706');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_W, GROUND_Y);

  if (timeEraseActive) {
    ctx.strokeStyle = 'rgba(255,210,63,0.48)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 20; i++) {
      const y = (i * 21 + frame * 9) % (GROUND_Y - 16);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(CANVAS_W, y);
      ctx.stroke();
    }
  } else if (stage === 'cairo') {
    ctx.save();
    ctx.fillStyle = '#FEF08A';
    ctx.shadowColor = '#FACC15';
    ctx.shadowBlur = 36;
    ctx.beginPath();
    ctx.arc(760, 96, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#0F1333';
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    ctx.lineTo(0, 290);
    ctx.lineTo(90, 290);
    ctx.lineTo(105, 218);
    ctx.lineTo(120, 290);
    ctx.lineTo(220, 290);
    ctx.arc(270, 290, 44, Math.PI, 0);
    ctx.lineTo(420, 290);
    ctx.lineTo(420, 248);
    ctx.lineTo(520, 248);
    ctx.lineTo(520, 290);
    ctx.arc(640, 290, 52, Math.PI, 0);
    ctx.lineTo(810, 290);
    ctx.lineTo(825, 214);
    ctx.lineTo(840, 290);
    ctx.lineTo(CANVAS_W, 290);
    ctx.lineTo(CANVAS_W, GROUND_Y);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 4;
    for (let x = 100; x <= 860; x += 190) {
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y);
      ctx.lineTo(x, 195);
      ctx.stroke();
      ctx.fillStyle = '#FDE047';
      ctx.beginPath();
      ctx.arc(x, 195, 6, 0, Math.PI * 2);
      ctx.fill();
      const lg = ctx.createRadialGradient(x, 195, 2, x, 195, 60);
      lg.addColorStop(0, 'rgba(253,224,71,0.38)');
      lg.addColorStop(1, 'rgba(253,224,71,0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(x, 195, 60, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(0, GROUND_Y - 34, CANVAS_W, 8);
    ctx.fillRect(0, GROUND_Y - 14, CANVAS_W, 6);
  } else if (stage === 'morioh') {
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(480, 240, 74, 0, Math.PI * 2);
    ctx.fill();
    const houses = [
      { x: 20, w: 95, h: 115, c: '#3B0764' },
      { x: 130, w: 120, h: 88, c: '#581C87' },
      { x: 270, w: 90, h: 130, c: '#4C1D95' },
      { x: 610, w: 110, h: 105, c: '#581C87' },
      { x: 740, w: 90, h: 140, c: '#3B0764' },
      { x: 845, w: 105, h: 95, c: '#4C1D95' },
    ];
    for (const h of houses) {
      ctx.fillStyle = h.c;
      ctx.fillRect(h.x, GROUND_Y - h.h, h.w, h.h);
      ctx.fillStyle = '#FACC15';
      for (let wy = GROUND_Y - h.h + 16; wy < GROUND_Y - 26; wy += 24) {
        ctx.fillRect(h.x + 14, wy, 14, 12);
        ctx.fillRect(h.x + h.w - 28, wy, 14, 12);
      }
    }
    ctx.strokeStyle = '#1E1B4B';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 140);
    ctx.quadraticCurveTo(480, 185, CANVAS_W, 130);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#451A03';
    ctx.fillRect(40, 170, CANVAS_W - 80, GROUND_Y - 170);
    ctx.fillStyle = '#78350F';
    for (let row = 0; row < 2; row++) {
      const y = 190 + row * 95;
      for (let x = 75; x < CANVAS_W - 95; x += 82) {
        ctx.beginPath();
        ctx.arc(x + 24, y + 26, 22, Math.PI, 0);
        ctx.lineTo(x + 46, y + 72);
        ctx.lineTo(x + 2, y + 72);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.fillStyle = '#290D02';
    ctx.fillRect(0, GROUND_Y - 18, CANVAS_W, 18);
  }

  // 舞台地面
  const floor = ctx.createLinearGradient(0, GROUND_Y, 0, CANVAS_H);
  if (stage === 'cairo') {
    floor.addColorStop(0, '#334155');
    floor.addColorStop(1, '#0F172A');
  } else if (stage === 'morioh') {
    floor.addColorStop(0, '#6B21A8');
    floor.addColorStop(1, '#2E1065');
  } else {
    floor.addColorStop(0, '#B45309');
    floor.addColorStop(1, '#451A03');
  }
  ctx.fillStyle = floor;
  ctx.fillRect(0, GROUND_Y, CANVAS_W, CANVAS_H - GROUND_Y);

  ctx.strokeStyle = '#FFD23F';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  ctx.lineTo(CANVAS_W, GROUND_Y);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1.5;
  for (let i = -4; i <= 4; i++) {
    ctx.beginPath();
    ctx.moveTo(CANVAS_W / 2 + i * 95, GROUND_Y);
    ctx.lineTo(CANVAS_W / 2 + i * 165, CANVAS_H);
    ctx.stroke();
  }

  // 背景漫画拟声词
  ctx.save();
  ctx.globalAlpha = 0.14;
  ctx.fillStyle = '#FFD23F';
  ctx.font = '900 32px serif';
  const drift = Math.sin(frame * 0.03) * 8;
  ctx.fillText('ゴ', 78, 128 + drift);
  ctx.fillText('ゴ', 112, 162 - drift);
  ctx.fillText('ド', CANVAS_W - 118, 134 - drift);
  ctx.fillText('ド', CANVAS_W - 86, 170 + drift);
  ctx.restore();

  // 时停高对比滤镜 + 停摆钟盘
  if (timeStopActive) {
    ctx.save();
    ctx.fillStyle = 'rgba(12, 18, 38, 0.52)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.translate(CANVAS_W / 2, CANVAS_H / 2 - 20);
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.48)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 150, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 134, Math.sin(a) * 134);
      ctx.lineTo(Math.cos(a) * 150, Math.sin(a) * 150);
      ctx.stroke();
    }
    ctx.restore();
  }
}

// ==================== 8. 街机 HUD + 必杀全屏特写 Cut-In ====================
export function drawArcadeHud(
  ctx: CanvasRenderingContext2D,
  p1: FighterRenderState,
  p2: FighterRenderState,
  timerSec: number,
  frame: number
) {
  const barW = 365;
  const barH = 22;
  const topY = 18;

  // P1 血条
  const p1X = 34;
  ctx.fillStyle = '#100914';
  ctx.fillRect(p1X - 3, topY - 3, barW + 6, barH + 6);
  ctx.fillStyle = '#2A1B2E';
  ctx.fillRect(p1X, topY, barW, barH);
  const p1TrailW = Math.max(0, (p1.trailHp / p1.fighter.maxHp) * barW);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(p1X + (barW - p1TrailW), topY, p1TrailW, barH);
  const p1HpW = Math.max(0, (p1.hp / p1.fighter.maxHp) * barW);
  const p1Grad = ctx.createLinearGradient(p1X, topY, p1X + barW, topY);
  p1Grad.addColorStop(0, '#22C55E');
  p1Grad.addColorStop(0.55, '#84CC16');
  p1Grad.addColorStop(1, '#FACC15');
  ctx.fillStyle = p1.hp / p1.fighter.maxHp < 0.25 ? '#EF4444' : p1Grad;
  ctx.fillRect(p1X + (barW - p1HpW), topY, p1HpW, barH);

  // P2 血条
  const p2X = CANVAS_W - 34 - barW;
  ctx.fillStyle = '#100914';
  ctx.fillRect(p2X - 3, topY - 3, barW + 6, barH + 6);
  ctx.fillStyle = '#2A1B2E';
  ctx.fillRect(p2X, topY, barW, barH);
  const p2TrailW = Math.max(0, (p2.trailHp / p2.fighter.maxHp) * barW);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(p2X, topY, p2TrailW, barH);
  const p2HpW = Math.max(0, (p2.hp / p2.fighter.maxHp) * barW);
  const p2Grad = ctx.createLinearGradient(p2X, topY, p2X + barW, topY);
  p2Grad.addColorStop(0, '#E62958');
  p2Grad.addColorStop(0.6, '#FB7185');
  p2Grad.addColorStop(1, '#F97316');
  ctx.fillStyle = p2Grad;
  ctx.fillRect(p2X, topY, p2HpW, barH);

  // 计时器
  ctx.save();
  ctx.fillStyle = '#100914';
  ctx.strokeStyle = '#FFD23F';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(CANVAS_W / 2 - 34, topY - 6, 68, 42, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = timerSec <= 15 ? '#FB7185' : '#FFD23F';
  ctx.font = '900 24px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.max(0, Math.ceil(timerSec))).padStart(2, '0'), CANVAS_W / 2, topY + 23);
  ctx.restore();

  // 名称 + HP 数值
  ctx.font = '900 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(`${p1.fighter.name} · ${p1.fighter.standName}`, p1X, topY + 38);

  ctx.textAlign = 'right';
  ctx.fillText(`${p2.fighter.standName} · ${p2.fighter.name}`, p2X + barW, topY + 38);

  // 底部替身气槽
  const meterY = CANVAS_H - 25;
  const meterW = 280;
  const drawMeter = (st: FighterRenderState, x: number, alignRight: boolean) => {
    ctx.fillStyle = '#100914';
    ctx.fillRect(x - 2, meterY - 2, meterW + 4, 15);
    ctx.fillStyle = '#1E1B4B';
    ctx.fillRect(x, meterY, meterW, 11);
    const fillW = (Math.min(100, st.meter) / 100) * meterW;
    const isMax = st.meter >= 100;
    ctx.fillStyle = isMax
      ? frame % 8 < 4
        ? '#FFD23F'
        : '#E62958'
      : st.meter >= 30
      ? st.fighter.standGlow
      : '#64748B';
    if (alignRight) {
      ctx.fillRect(x + (meterW - fillW), meterY, fillW, 11);
    } else {
      ctx.fillRect(x, meterY, fillW, 11);
    }
    // 30% 技能刻度线
    const markX = alignRight ? x + meterW * 0.7 : x + meterW * 0.3;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(markX, meterY, 2, 11);

    ctx.font = '900 11px monospace';
    ctx.textAlign = alignRight ? 'right' : 'left';
    ctx.fillStyle = isMax ? '#FFD23F' : '#E2E8F0';
    const label = isMax
      ? `★ STAND MAX! [L] ${st.fighter.ultimateName}`
      : `STAND ${Math.floor(st.meter)}% ${st.meter >= 30 ? '· [K] 技能就绪' : ''}`;
    ctx.fillText(label, alignRight ? x + meterW : x, meterY - 6);
  };

  drawMeter(p1, 34, false);
  drawMeter(p2, CANVAS_W - 34 - meterW, true);

  // 连击计数器
  if (p1.comboHits >= 2 && p1.comboDisplayTimer > 0) {
    ctx.save();
    ctx.translate(64, 128);
    ctx.rotate(-0.08);
    ctx.font = '900 36px sans-serif';
    ctx.fillStyle = '#100914';
    ctx.fillText(`${p1.comboHits} HIT!!`, 3, 3);
    ctx.fillStyle = '#FFD23F';
    ctx.fillText(`${p1.comboHits} HIT!!`, 0, 0);
    ctx.font = '900 12px monospace';
    ctx.fillStyle = '#38BDF8';
    ctx.fillText(p1.comboHits >= 6 ? 'GOLDEN SPIRIT!!' : 'BIZARRE COMBO!', 2, 17);
    ctx.restore();
  }
  if (p2.comboHits >= 2 && p2.comboDisplayTimer > 0) {
    ctx.save();
    ctx.translate(CANVAS_W - 196, 128);
    ctx.rotate(0.06);
    ctx.font = '900 32px sans-serif';
    ctx.fillStyle = '#100914';
    ctx.fillText(`${p2.comboHits} HIT!!`, 3, 3);
    ctx.fillStyle = '#FB7185';
    ctx.fillText(`${p2.comboHits} HIT!!`, 0, 0);
    ctx.restore();
  }
}

export function drawCutIn(ctx: CanvasRenderingContext2D, cutIn: RenderCutIn, frame: number) {
  const f = cutIn.fighter;
  ctx.save();
  ctx.fillStyle = 'rgba(10, 4, 20, 0.74)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  const bandY = 144;
  const bandH = 154;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, bandY + 14);
  ctx.lineTo(CANVAS_W, bandY - 14);
  ctx.lineTo(CANVAS_W, bandY + bandH - 14);
  ctx.lineTo(0, bandY + bandH + 14);
  ctx.closePath();
  ctx.fillStyle = f.outfitPrimary;
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#FFD23F';
  ctx.stroke();

  ctx.clip();
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 16; i++) {
    const y = bandY - 10 + i * 11;
    const offset = ((frame * 36 + i * 71) % (CANVAS_W + 200)) - 200;
    ctx.beginPath();
    ctx.moveTo(offset, y);
    ctx.lineTo(offset + 240, y - 6);
    ctx.stroke();
  }

  // 放大高清荒木立绘特写（All-Star Battle 级必杀 Cut-In！）
  const bundle = getFighterSprite(f.portraitUrl);
  if (bundle && bundle.ready) {
    ctx.save();
    const drawW = 240;
    const drawH = 290;
    const imgX = cutIn.slot === 'p1' ? 28 : CANVAS_W - 28 - drawW;
    ctx.shadowColor = '#FFD23F';
    ctx.shadowBlur = 22;
    ctx.drawImage(
      bundle.sprite,
      0,
      0,
      bundle.width,
      Math.min(bundle.height, bundle.height * 0.72),
      imgX,
      bandY - 26,
      drawW,
      drawH * 0.72
    );
    ctx.restore();
  } else {
    ctx.save();
    const faceX = cutIn.slot === 'p1' ? 168 : CANVAS_W - 168;
    ctx.translate(faceX, bandY + 100);
    ctx.scale(cutIn.slot === 'p1' ? 2.5 : -2.5, 2.5);
    ctx.fillStyle = f.skinColor;
    ctx.strokeStyle = '#100914';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-13, -10);
    ctx.quadraticCurveTo(0, -17, 13, -10);
    ctx.lineTo(14, 3);
    ctx.lineTo(5, 13);
    ctx.lineTo(-6, 12);
    ctx.lineTo(-13, 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#100914';
    ctx.fillRect(2, -4, 6.5, 3.6);
    ctx.fillStyle = f.standGlow;
    ctx.fillRect(4.5, -3.5, 2.6, 2.4);
    drawHair(ctx, f.hairStyle, f.hairColor, f.accentColor, f.outfitPrimary);
    ctx.restore();
  }

  ctx.textAlign = cutIn.slot === 'p1' ? 'left' : 'right';
  const textX = cutIn.slot === 'p1' ? 286 : CANVAS_W - 286;
  ctx.font = '900 15px monospace';
  ctx.fillStyle = '#FFD23F';
  ctx.fillText(`★ ULTIMATE STAND ART · ${f.standName}`, textX, bandY + 46);

  ctx.font = '900 40px sans-serif';
  ctx.fillStyle = '#100914';
  ctx.fillText(f.ultimateName, textX + 4, bandY + 98);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(f.ultimateName, textX, bandY + 94);

  ctx.font = 'italic 900 22px serif';
  ctx.fillStyle = '#FFD23F';
  ctx.fillText(f.ultimateCallout, textX, bandY + 132);

  ctx.restore();
  ctx.restore();
}
