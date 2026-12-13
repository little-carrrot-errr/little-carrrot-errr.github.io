import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Flame,
  RotateCcw,
  Shuffle,
  Sparkles,
  Swords,
  Users,
  X,
  Zap,
} from 'lucide-react';
import {
  ARENA_STAGES,
  ArenaStageId,
  FighterRole,
  JOJO_FIGHTERS,
  JoJoFighter,
} from './jojoFighterRoster';
import {
  CANVAS_H,
  CANVAS_W,
  FighterRenderState,
  GROUND_Y,
  GameMode,
  RenderAfterimage,
  RenderCutIn,
  RenderFieldEntity,
  RenderFloatingText,
  RenderParticle,
  RenderProjectile,
  RenderRoadRoller,
  RenderSmashBall,
  RenderVfxEffect,
  SMASH_PLATFORMS,
  drawArcadeHud,
  drawArenaStage,
  drawCutIn,
  drawFieldEntity,
  drawFighterEntity,
  drawProjectile,
  drawRoadRoller,
  drawSmashBall,
  drawSmashHud,
  drawSmashPlatforms,
  drawVfxEffect,
} from './jojoFighterRenderer';
import {
  getFighterActionSheet,
  getFighterSprite,
  preloadFighterSprites,
} from './jojoSpriteLoader';
import {
  playBlackFlash,
  playDomainShatter,
  playJojoSlam,
  playOraPunch,
  playTabSwitch,
  playThunderFlash,
  playZaWarudo,
} from '../../utils/sound';

interface JoJoFighterArenaModalProps {
  open: boolean;
  onClose: () => void;
}

type AiLevel = 'dummy' | 'normal' | 'master';
type Phase = 'select' | 'fight';

interface FighterState extends FighterRenderState {
  hitApplied: boolean;
  hitConnected: boolean;
  comboStep: number;
  comboResetTimer: number;
  dashCooldown: number;
  airDashUsed: boolean;
  jumpsLeft: number;
  dropThroughTimer: number;
  maxCombo: number;
  totalDamageDealt: number;
  superArmorTimer: number;
  undergroundTargetX: number;
}

interface InputState {
  left: boolean;
  right: boolean;
  up: boolean;
  jumpPressed: boolean;
  down: boolean;
  dash: boolean;
  attack: boolean;
  skill: boolean;
  ultimate: boolean;
}

const GRAVITY = 0.76;
const STAGE_LEFT = 54;
const STAGE_RIGHT = CANVAS_W - 54;

const ROLE_META: Record<FighterRole, { label: string; bg: string; text: string }> = {
  jojo: { label: 'JOJO 主角', bg: '#FFD23F', text: '#1A1310' },
  ally: { label: '核心配角', bg: '#0FA3B1', text: '#FFFFFF' },
  villain: { label: '大反派 BOSS', bg: '#E62958', text: '#FFFFFF' },
};

// ==================== 选人卡片高清荒木立绘头像 ====================
const FighterAvatarCanvas: React.FC<{ fighter: JoJoFighter; size?: number }> = ({
  fighter,
  size = 56,
}) => {
  return (
    <div
      style={{ width: size, height: size }}
      className="relative border-2 border-[#1A1310] bg-[#FAF3E0] overflow-hidden shrink-0"
    >
      <img
        src={fighter.portraitUrl}
        alt={fighter.name}
        className="w-full h-full object-cover object-top scale-110 block"
      />
    </div>
  );
};

// ==================== 主模态框组件 ====================
export const JoJoFighterArenaModal: React.FC<JoJoFighterArenaModalProps> = ({
  open,
  onClose,
}) => {
  const [phase, setPhase] = useState<Phase>('select');
  const [gameMode, setGameMode] = useState<GameMode>('smash');
  const [p1Id, setP1Id] = useState<string>('jotaro');
  const [p2Id, setP2Id] = useState<string>('dio3');
  const [pickingSlot, setPickingSlot] = useState<'p1' | 'p2'>('p1');
  const [partFilter, setPartFilter] = useState<number | 'all'>('all');
  const [roleFilter, setRoleFilter] = useState<FighterRole | 'all'>('all');
  const [stage, setStage] = useState<ArenaStageId>('cairo');
  const [aiLevel, setAiLevel] = useState<AiLevel>('normal');
  const [matchResult, setMatchResult] = useState<{
    winner: 'p1' | 'p2' | 'draw';
    winnerFighter: JoJoFighter;
    maxCombo: number;
    damageDealt: number;
  } | null>(null);
  const [hudSnapshot, setHudSnapshot] = useState<{
    p1Meter: number;
    p1Hp: number;
    p2Hp: number;
  }>({ p1Meter: 50, p1Hp: 100, p2Hp: 100 });
  const [matchSeed, setMatchSeed] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const inputRef = useRef<InputState>({
    left: false,
    right: false,
    up: false,
    jumpPressed: false,
    down: false,
    dash: false,
    attack: false,
    skill: false,
    ultimate: false,
  });
  const pendingActionRef = useRef<{
    jump: number;
    attack: number;
    skill: number;
    ultimate: number;
    dash: number;
    dashDir: -1 | 0 | 1;
    fillMeter: boolean;
  }>({
    jump: 0,
    attack: 0,
    skill: 0,
    ultimate: 0,
    dash: 0,
    dashDir: 0,
    fillMeter: false,
  });
  const lastDirTapRef = useRef<{ dir: -1 | 1 | 0; ts: number }>({ dir: 0, ts: 0 });

  const p1Fighter = useMemo(
    () => JOJO_FIGHTERS.find((f) => f.id === p1Id) ?? JOJO_FIGHTERS[6],
    [p1Id]
  );
  const p2Fighter = useMemo(
    () => JOJO_FIGHTERS.find((f) => f.id === p2Id) ?? JOJO_FIGHTERS[9],
    [p2Id]
  );

  const filteredRoster = useMemo(
    () =>
      JOJO_FIGHTERS.filter((f) => {
        if (partFilter !== 'all' && f.part !== partFilter) return false;
        if (roleFilter !== 'all' && f.role !== roleFilter) return false;
        return true;
      }),
    [partFilter, roleFilter]
  );

  const handleRandomMatch = useCallback(() => {
    playTabSwitch();
    const idx1 = Math.floor(Math.random() * JOJO_FIGHTERS.length);
    let idx2 = Math.floor(Math.random() * JOJO_FIGHTERS.length);
    if (idx2 === idx1) idx2 = (idx2 + 1) % JOJO_FIGHTERS.length;
    setP1Id(JOJO_FIGHTERS[idx1].id);
    setP2Id(JOJO_FIGHTERS[idx2].id);
    const stageIdx = Math.floor(Math.random() * ARENA_STAGES.length);
    setStage(ARENA_STAGES[stageIdx].id);
  }, []);

  const startFight = useCallback(() => {
    playJojoSlam();
    setMatchResult(null);
    setPhase('fight');
    setMatchSeed((s) => s + 1);
  }, []);

  // 打开格斗场或切换角色时提前预加载高清原画立绘 + 2×2 四姿态格斗精灵图！
  useEffect(() => {
    if (!open) return;
    preloadFighterSprites(
      [p1Fighter.portraitUrl, p2Fighter.portraitUrl],
      [p1Fighter.sheetUrl, p2Fighter.sheetUrl]
    );
  }, [open, p1Fighter.portraitUrl, p2Fighter.portraitUrl, p1Fighter.sheetUrl, p2Fighter.sheetUrl]);

  // 键盘输入监听（双击 A/D 冲刺 + 输入缓冲）
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
        return;
      }
      if (phase !== 'fight') return;

      const k = e.key.toLowerCase();
      if (
        ['a', 'd', 'w', 's', 'j', 'k', 'l', ' ', 'arrowleft', 'arrowright', 'arrowup', 'arrowdown'].includes(
          k
        )
      ) {
        e.preventDefault();
        e.stopPropagation();
      }
      if (e.repeat) return;

      const now = performance.now();
      if (k === 'a' || k === 'arrowleft') {
        if (lastDirTapRef.current.dir === -1 && now - lastDirTapRef.current.ts < 230) {
          pendingActionRef.current.dash = 12;
          pendingActionRef.current.dashDir = -1;
          lastDirTapRef.current = { dir: 0, ts: 0 };
        } else {
          lastDirTapRef.current = { dir: -1, ts: now };
        }
        inputRef.current.left = true;
      }
      if (k === 'd' || k === 'arrowright') {
        if (lastDirTapRef.current.dir === 1 && now - lastDirTapRef.current.ts < 230) {
          pendingActionRef.current.dash = 12;
          pendingActionRef.current.dashDir = 1;
          lastDirTapRef.current = { dir: 0, ts: 0 };
        } else {
          lastDirTapRef.current = { dir: 1, ts: now };
        }
        inputRef.current.right = true;
      }
      if (k === 'w' || k === 'arrowup') {
        inputRef.current.up = true;
        pendingActionRef.current.jump = 10; // 独立跳跃缓冲，与攻击完全解耦！
      }
      if (k === 's' || k === 'arrowdown') inputRef.current.down = true;
      if (k === ' ') {
        inputRef.current.dash = true;
        pendingActionRef.current.dash = 12;
        pendingActionRef.current.dashDir = 0;
      }
      if (k === 'j') {
        inputRef.current.attack = true;
        pendingActionRef.current.attack = 12;
      }
      if (k === 'k') {
        inputRef.current.skill = true;
        pendingActionRef.current.skill = 15;
      }
      if (k === 'l') {
        inputRef.current.ultimate = true;
        pendingActionRef.current.ultimate = 20;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === 'a' || k === 'arrowleft') inputRef.current.left = false;
      if (k === 'd' || k === 'arrowright') inputRef.current.right = false;
      if (k === 'w' || k === 'arrowup') inputRef.current.up = false;
      if (k === 's' || k === 'arrowdown') inputRef.current.down = false;
      if (k === ' ') inputRef.current.dash = false;
      if (k === 'j') inputRef.current.attack = false;
      if (k === 'k') inputRef.current.skill = false;
      if (k === 'l') inputRef.current.ultimate = false;
    };

    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('keyup', onKeyUp, true);
    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('keyup', onKeyUp, true);
    };
  }, [open, phase, onClose]);

  // ==================== 60fps 街机格斗核心循环（18 套独立机制！） ====================
  useEffect(() => {
    if (!open || phase !== 'fight') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = CANVAS_W * dpr;
    canvas.height = CANVAS_H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const makeFighterState = (fighter: JoJoFighter, slot: 'p1' | 'p2'): FighterState => ({
      fighter,
      slot,
      x: slot === 'p1' ? 245 : CANVAS_W - 245,
      y: GROUND_Y,
      vx: 0,
      vy: 0,
      facing: slot === 'p1' ? 1 : -1,
      hp: fighter.maxHp,
      trailHp: fighter.maxHp,
      meter: 50,
      action: 'idle',
      actionTimer: 0,
      actionDuration: 0,
      hitApplied: false,
      hitConnected: false,
      comboStep: 0,
      comboResetTimer: 0,
      comboHits: 0,
      comboDisplayTimer: 0,
      invulnTimer: 0,
      standAuraTimer: 0,
      dashCooldown: 0,
      airDashUsed: false,
      jumpsLeft: 2,
      dropThroughTimer: 0,
      walkCycle: 0,
      maxCombo: 0,
      totalDamageDealt: 0,
      frozenTimer: 0,
      iceFrozenTimer: 0,
      stringBoundTimer: 0,
      counterTimer: 0,
      undergroundTimer: 0,
      undergroundTargetX: 0,
      buffTimer: 0,
      buffKind: 'none',
      superArmorTimer: 0,
      guardHoldFrames: 0,
      damagePct: 0,
      stocks: 3,
    });

    const p1 = makeFighterState(p1Fighter, 'p1');
    const p2 = makeFighterState(p2Fighter, 'p2');
    let smashBall: RenderSmashBall = {
      x: CANVAS_W / 2,
      y: 135,
      vx: 2.2,
      vy: 0.9,
      hp: 3,
      active: false,
    };
    let smashBallCooldown = 340;
    let projectiles: RenderProjectile[] = [];
    let fieldEntities: RenderFieldEntity[] = [];
    let vfxList: RenderVfxEffect[] = [];
    let particles: RenderParticle[] = [];
    let sfxs: RenderFloatingText[] = [];
    let afterimages: RenderAfterimage[] = [];
    let roadRoller: RenderRoadRoller | null = null;
    let cutIn: RenderCutIn | null = null;
    let entityIdSeq = 1;
    let frame = 0;
    let hitstop = 0;
    let shakeMag = 0;
    let timeStopTimer = 0;
    let timeEraseTimer = 0;
    let roundTimer = 99;
    let finished = false;
    let aiDecisionTimer = 16;
    let aiMoveDir: -1 | 0 | 1 = 0;
    let aiGuardTimer = 0;
    let animId = 0;

    // 延迟触发队列（用于冰封碎冰、二乔扫射、银色战车三分身、承太郎时停爆发等！）
    let delayedEvents: { delay: number; fn: () => void }[] = [];

    const pushText = (
      x: number,
      y: number,
      text: string,
      color: string,
      scale = 1,
      isDamage = false
    ) => {
      sfxs.push({
        x,
        y,
        vy: isDamage ? -1.45 : -1.05,
        text,
        color,
        scale,
        life: isDamage ? 28 : 40,
        maxLife: isDamage ? 28 : 40,
        tilt: isDamage ? 0 : (Math.random() - 0.5) * 0.28,
        isDamage,
      });
    };

    const healFighter = (target: FighterState, amount: number, label?: string) => {
      if (target.action === 'ko') return;
      const before = target.hp;
      target.hp = Math.min(target.fighter.maxHp, target.hp + amount);
      target.trailHp = Math.max(target.trailHp, target.hp);
      const gained = Math.round(target.hp - before);
      if (gained > 0 || label) {
        pushText(target.x, target.y - 102, label ?? `+${gained} HP`, '#4ADE80', 1.0, true);
        spawnBurst(target.x, target.y - 52, '#4ADE80', 10, 5);
      }
    };

    const spawnBurst = (x: number, y: number, color: string, count = 12, speed = 7.5) => {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const spd = (0.4 + Math.random() * 0.85) * speed;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd - 1.5,
          size: 3 + Math.random() * 5,
          color,
          life: 15 + Math.floor(Math.random() * 14),
          maxLife: 29,
          shape: i % 2 === 0 ? 'shard' : 'spark',
          rot: Math.random() * Math.PI,
        });
      }
      particles.push({
        x,
        y,
        vx: 0,
        vy: 0,
        size: 16,
        color,
        life: 13,
        maxLife: 13,
        shape: 'ring',
      });
    };

    const applyDamage = (
      attacker: FighterState,
      defender: FighterState,
      rawDamage: number,
      knockbackX: number,
      knockbackY: number,
      sfxText?: string,
      heavy = false,
      guardBreak = false
    ) => {
      if (
        finished ||
        defender.action === 'ko' ||
        defender.invulnTimer > 0 ||
        defender.undergroundTimer > 0
      ) {
        return;
      }

      // ===== 迪亚波罗：墓志铭预知反击触发！！（被攻击时瞬间删时无伤闪到背后暴击！）=====
      if (defender.counterTimer > 0) {
        defender.counterTimer = 0;
        defender.invulnTimer = 22;
        timeEraseTimer = 30;
        const destX = Math.max(
          STAGE_LEFT + 16,
          Math.min(STAGE_RIGHT - 16, attacker.x - attacker.facing * 68)
        );
        afterimages.push({
          x: defender.x,
          y: defender.y,
          facing: defender.facing,
          color: '#EF4444',
          life: 24,
          maxLife: 24,
          action: 'idle',
          portraitUrl: defender.fighter.portraitUrl,
        });
        defender.x = destX;
        defender.facing = attacker.x >= defender.x ? 1 : -1;
        vfxList.push({
          kind: 'slash_ribbon',
          x: attacker.x,
          y: attacker.y - 54,
          color: '#EF4444',
          glow: '#FACC15',
          angle: -0.55,
          life: 22,
          maxLife: 22,
        });
        pushText(defender.x, defender.y - 118, 'EPITAPH COUNTER!!', '#EF4444', 1.3);
        playZaWarudo(true);
        applyDamage(defender, attacker, 138, 11, -8, '时间已删除!!', true, true);
        return;
      }

      const isGuarding =
        !guardBreak &&
        (defender.action === 'guard' || defender.action === 'just_guard') &&
        defender.frozenTimer <= 0 &&
        defender.iceFrozenTimer <= 0;

      // ===== 精准防御 JUST GUARD =====
      if (isGuarding && defender.guardHoldFrames <= 10) {
        defender.action = 'just_guard';
        defender.actionTimer = 14;
        defender.meter = Math.min(100, defender.meter + 18);
        attacker.vx = -attacker.facing * 8;
        hitstop = 6;
        shakeMag = 6;
        vfxList.push({
          kind: 'just_guard_ring',
          x: defender.x + defender.facing * 18,
          y: defender.y - 50,
          color: '#FFD23F',
          life: 16,
          maxLife: 16,
        });
        spawnBurst(defender.x + defender.facing * 18, defender.y - 50, '#FFD23F', 14, 7);
        pushText(defender.x, defender.y - 110, 'JUST GUARD!!', '#FFD23F', 1.15);
        playJojoSlam();
        return;
      }

      const buffMult =
        attacker.buffTimer > 0 && (attacker.buffKind === 'rage' || attacker.buffKind === 'ultimate_kars')
          ? 1.22
          : 1.0;
      const scaling = Math.max(0.45, 1 - attacker.comboHits * 0.055);
      const dmg = Math.max(
        5,
        Math.round(
          rawDamage * attacker.fighter.attackPower * buffMult * scaling * (isGuarding ? 0.2 : 1)
        )
      );

      if (gameMode === 'smash') {
        const pctGain = Math.max(2, Math.round(dmg * 0.24));
        defender.damagePct = Math.min(300, defender.damagePct + pctGain);
      } else {
        defender.hp = Math.max(0, defender.hp - dmg);
      }
      attacker.totalDamageDealt += dmg;
      attacker.hitConnected = true;

      attacker.meter = Math.min(100, attacker.meter + (heavy ? 12 : 9));
      defender.meter = Math.min(100, defender.meter + (isGuarding ? 6 : 8));

      if (isGuarding) {
        defender.vx = attacker.facing * Math.max(3, knockbackX * 0.4);
        spawnBurst(defender.x - defender.facing * 18, defender.y - 50, '#38BDF8', 7, 4.5);
        pushText(defender.x, defender.y - 96, 'GUARD', '#38BDF8', 0.85);
        pushText(defender.x + 22, defender.y - 72, `-${dmg}`, '#94A3B8', 0.72, true);
        playTabSwitch();
      } else {
        attacker.comboHits += 1;
        attacker.comboDisplayTimer = 96;
        if (attacker.comboHits > attacker.maxCombo) attacker.maxCombo = attacker.comboHits;

        if (
          defender.frozenTimer <= 0 &&
          defender.iceFrozenTimer <= 0 &&
          defender.superArmorTimer <= 0
        ) {
          const smashMult =
            gameMode === 'smash' ? 1 + (defender.damagePct / 68) * (heavy ? 1.35 : 0.72) : 1;
          defender.action = 'hurt';
          defender.actionTimer = Math.min(36, Math.round((heavy ? 22 : 14) * Math.min(1.7, smashMult)));
          const launchDir = attacker.x <= defender.x ? 1 : -1;
          defender.vx = launchDir * knockbackX * smashMult;
          const baseVy = defender.y < GROUND_Y ? Math.min(-5.2, knockbackY * 0.78) : knockbackY;
          defender.vy = baseVy * (gameMode === 'smash' ? 1 + defender.damagePct / 110 : 1);
        }
        hitstop = heavy ? 7 : 3;
        shakeMag = heavy ? 11 : 4.5;
        spawnBurst(
          defender.x,
          defender.y - 54,
          attacker.fighter.standGlow,
          heavy ? 18 : 10,
          heavy ? 9.5 : 6.2
        );
        pushText(
          defender.x + (Math.random() - 0.5) * 28,
          defender.y - 102,
          guardBreak ? 'GUARD BREAK!!' : sfxText ?? attacker.fighter.sfx,
          guardBreak ? '#38BDF8' : heavy ? '#FFD23F' : '#FFFFFF',
          heavy || guardBreak ? 1.2 : 0.92
        );
        pushText(
          defender.x + 26,
          defender.y - 72,
          gameMode === 'smash' ? `+${Math.max(2, Math.round(dmg * 0.24))}%` : `-${dmg}`,
          heavy ? '#FB7185' : '#FEF08A',
          heavy ? 0.95 : 0.78,
          true
        );

        if (heavy) playBlackFlash();
        else playOraPunch(attacker.comboHits);
      }

      if (gameMode === 'street_fighter' && defender.hp <= 0) {
        defender.action = 'ko';
        defender.vx = attacker.facing * 12;
        defender.vy = -10.5;
        finished = true;
        hitstop = 15;
        shakeMag = 16;
        pushText(CANVAS_W / 2, 204, 'K.O.!! RETIRED!!', '#FFD23F', 1.85);
        playDomainShatter();
        window.setTimeout(() => {
          setMatchResult({
            winner: attacker.slot,
            winnerFighter: attacker.fighter,
            maxCombo: p1.maxCombo,
            damageDealt: p1.totalDamageDealt,
          });
        }, 760);
      }
    };

    // ==================== 18 位角色完全独立的 [K] 专属技能 ====================
    const triggerSkill = (actor: FighterState, enemy: FighterState) => {
      const f = actor.fighter;

      // 吉良吉影特殊交互：若场上已有自己的穿心攻击战车，再按 K 只需 0 气即可拇指「カチッ!!」遥控引爆！
      if (f.id === 'kira') {
        const existingTank = projectiles.find(
          (pr) => pr.owner === actor.slot && pr.style === 'homing_bomb'
        );
        if (existingTank) {
          existingTank.life = 0;
          playDomainShatter();
          vfxList.push({
            kind: 'explosion_dome',
            x: existingTank.x,
            y: existingTank.y - 24,
            color: '#F59E0B',
            life: 26,
            maxLife: 26,
          });
          spawnBurst(existingTank.x, existingTank.y - 20, '#FACC15', 28, 11);
          pushText(actor.x, actor.y - 110, 'カチッ!! 引爆!!', '#FACC15', 1.25);
          if (Math.hypot(existingTank.x - enemy.x, existingTank.y - (enemy.y - 45)) < 165) {
            applyDamage(actor, enemy, 148, 12, -10.5, '第一炸弹·起爆!!', true, true);
          }
          return;
        }
      }

      if (actor.meter < 30) return;
      actor.meter -= 30;
      actor.action = 'skill';
      actor.actionTimer = 24;
      actor.actionDuration = 24;
      actor.hitApplied = false;
      actor.hitConnected = false;
      actor.standAuraTimer = 36;
      pushText(actor.x, actor.y - 114, f.skillName, f.skillColor, 1.05);
      playThunderFlash();

      switch (f.id) {
        case 'jonathan': {
          // 大乔：霸体烈焰突进冲锋 + 地面留下 3.5 秒燃烧波纹火墙！
          actor.superArmorTimer = 26;
          actor.vx = actor.facing * 15;
          for (let i = 0; i < 3; i++) {
            fieldEntities.push({
              id: entityIdSeq++,
              owner: actor.slot,
              kind: 'fire_zone',
              x: Math.max(STAGE_LEFT + 20, Math.min(STAGE_RIGHT - 20, actor.x + actor.facing * (45 + i * 58))),
              y: GROUND_Y,
              radius: 36,
              life: 210,
              maxLife: 210,
              color: '#F97316',
            });
          }
          delayedEvents.push({
            delay: 8,
            fn: () => {
              if (Math.abs(actor.x - enemy.x) < 135) {
                applyDamage(actor, enemy, 108, 10, -7, '绯红波纹!!', true, true);
              }
            },
          });
          break;
        }
        case 'zeppeli': {
          // 齐贝林男爵：真实伸长 320px 关节伸缩拳直击！
          const reachX = Math.max(STAGE_LEFT, Math.min(STAGE_RIGHT, actor.x + actor.facing * 320));
          vfxList.push({
            kind: 'zoom_punch',
            x: actor.x + actor.facing * 16,
            y: actor.y - 54,
            x2: reachX,
            y2: actor.y - 54,
            color: '#FBBF24',
            life: 18,
            maxLife: 18,
          });
          const dist = (enemy.x - actor.x) * actor.facing;
          if (dist > 0 && dist < 335 && Math.abs(enemy.y - actor.y) < 80) {
            applyDamage(actor, enemy, 96, 12, -5.5, 'ZOOM PUNCH!!', true);
          }
          break;
        }
        case 'dio1': {
          // Part 1 迪奥：近身直接吸血回血 +90 HP；中远距射出双道贯穿红眼激光！
          const dist = Math.abs(actor.x - enemy.x);
          if (dist < 130 && Math.abs(actor.y - enemy.y) < 75) {
            applyDamage(actor, enemy, 92, 6, -4, '吸血!! WRYYY!!', true, true);
            healFighter(actor, 90, '+90 吸血!!');
          } else {
            projectiles.push({
              id: entityIdSeq++,
              owner: actor.slot,
              style: 'eye_beam',
              x: actor.x + actor.facing * 36,
              y: actor.y - 76,
              vx: actor.facing * 18,
              vy: 0,
              radius: 20,
              damage: 98,
              color: '#EF4444',
              glow: '#EC4899',
              life: 44,
              maxLife: 44,
              piercing: true,
            });
          }
          break;
        }
        case 'joseph': {
          // 二乔：后空翻拉距并抛出一串 3 枚延迟 0.65s 弹跳诡计波纹手雷！
          actor.vx = -actor.facing * 7.5;
          actor.vy = -8.5;
          for (let i = 0; i < 3; i++) {
            fieldEntities.push({
              id: entityIdSeq++,
              owner: actor.slot,
              kind: 'grenade',
              x: actor.x + actor.facing * 24,
              y: actor.y - 58,
              vx: actor.facing * (6.2 + i * 2.4),
              vy: -7.5 - i * 1.4,
              radius: 16,
              life: 40 + i * 10,
              maxLife: 50,
              color: '#F97316',
            });
          }
          break;
        }
        case 'caesar': {
          // 西撒：布下 4 枚悬停在空中 5 秒的彩虹肥皂泡地雷，封锁对手走位！
          for (let i = 0; i < 4; i++) {
            fieldEntities.push({
              id: entityIdSeq++,
              owner: actor.slot,
              kind: 'bubble_mine',
              x: Math.max(
                STAGE_LEFT + 30,
                Math.min(STAGE_RIGHT - 30, actor.x + actor.facing * (72 + i * 74))
              ),
              y: GROUND_Y - 46 - (i % 2) * 44,
              radius: 19,
              life: 300,
              maxLife: 300,
              color: '#38BDF8',
            });
          }
          break;
        }
        case 'kars': {
          // 卡兹：展翼腾空 + 45° 高速虹彩滑刀俯冲劈斩！
          actor.vy = -13.5;
          actor.vx = actor.facing * 4;
          actor.invulnTimer = 12;
          delayedEvents.push({
            delay: 14,
            fn: () => {
              actor.vx = actor.facing * 16;
              actor.vy = 14;
              vfxList.push({
                kind: 'slash_ribbon',
                x: actor.x + actor.facing * 50,
                y: actor.y - 20,
                color: '#F0ABFC',
                glow: '#38BDF8',
                angle: actor.facing * 0.72,
                life: 20,
                maxLife: 20,
              });
              projectiles.push({
                id: entityIdSeq++,
                owner: actor.slot,
                style: 'light_blade',
                x: actor.x + actor.facing * 36,
                y: GROUND_Y - 36,
                vx: actor.facing * 13.5,
                vy: 0,
                radius: 20,
                damage: 88,
                color: '#F0ABFC',
                glow: '#C084FC',
                life: 38,
                maxLife: 38,
                angle: actor.facing === 1 ? 0 : Math.PI,
              });
              if (Math.abs(actor.x - enemy.x) < 125) {
                applyDamage(actor, enemy, 94, 9, -7, '辉彩滑刀!!', true);
              }
            },
          });
          break;
        }
        case 'jotaro': {
          // 承太郎：白金之星「流星指刺」360px 瞬间贯穿 + 强制破防！
          projectiles.push({
            id: entityIdSeq++,
            owner: actor.slot,
            style: 'star_finger',
            x: actor.x + actor.facing * 44,
            y: actor.y - 54,
            vx: actor.facing * 20,
            vy: 0,
            radius: 22,
            damage: 98,
            color: '#38BDF8',
            glow: '#A855F7',
            life: 24,
            maxLife: 24,
            piercing: true,
          });
          break;
        }
        case 'kakyoin': {
          // 花京院：高密度 7 枚绿宝石水花三波连射压制！
          const angles = [-0.26, -0.17, -0.08, 0, 0.08, 0.17, 0.26];
          angles.forEach((ang, idx) => {
            delayedEvents.push({
              delay: Math.floor(idx / 3) * 4,
              fn: () => {
                projectiles.push({
                  id: entityIdSeq++,
                  owner: actor.slot,
                  style: 'emerald',
                  x: actor.x + actor.facing * 34,
                  y: actor.y - 56,
                  vx: Math.cos(ang) * 14 * actor.facing,
                  vy: Math.sin(ang) * 14,
                  radius: 12,
                  damage: 24,
                  color: '#22C55E',
                  glow: '#10B981',
                  life: 60,
                  maxLife: 60,
                  angle: actor.facing === 1 ? ang : Math.PI - ang,
                });
              },
            });
          });
          break;
        }
        case 'polnareff': {
          // 波鲁纳雷夫：银色战车原地 7 连星形银光刺 + 结尾穿空剑气！
          for (let i = 0; i < 6; i++) {
            delayedEvents.push({
              delay: i * 2,
              fn: () => {
                vfxList.push({
                  kind: 'slash_ribbon',
                  x: actor.x + actor.facing * (54 + i * 12),
                  y: actor.y - 68 + (i % 3) * 16,
                  color: '#FFFFFF',
                  glow: '#38BDF8',
                  angle: ((i % 3) - 1) * 0.22,
                  life: 10,
                  maxLife: 10,
                });
                const dx = (enemy.x - actor.x) * actor.facing;
                if (dx > -10 && dx < 165 && Math.abs(enemy.y - actor.y) < 85) {
                  applyDamage(actor, enemy, 20, 2.2, -1.2, 'ホラァ!!', false);
                }
              },
            });
          }
          delayedEvents.push({
            delay: 12,
            fn: () => {
              projectiles.push({
                id: entityIdSeq++,
                owner: actor.slot,
                style: 'light_blade',
                x: actor.x + actor.facing * 42,
                y: actor.y - 54,
                vx: actor.facing * 16,
                vy: 0,
                radius: 18,
                damage: 54,
                color: '#E2E8F0',
                glow: '#38BDF8',
                life: 36,
                maxLife: 36,
                angle: actor.facing === 1 ? 0 : Math.PI,
              });
            },
          });
          break;
        }
        case 'dio3': {
          // DIO (世界)：0.3s 黄色微时停！在对手头顶前后半圆悬停 6 把银飞刀，随后同时向对手心口齐射！
          timeStopTimer = Math.max(timeStopTimer, 18);
          enemy.frozenTimer = Math.max(enemy.frozenTimer, 18);
          playZaWarudo(true);
          for (let i = 0; i < 6; i++) {
            const ang = Math.PI + (i / 5) * Math.PI; // 上半圆包围对手！
            const kx = Math.max(STAGE_LEFT + 12, Math.min(STAGE_RIGHT - 12, enemy.x + Math.cos(ang) * 115));
            const ky = Math.max(70, enemy.y - 52 + Math.sin(ang) * 95);
            const aimAngle = Math.atan2(enemy.y - 50 - ky, enemy.x - kx);
            fieldEntities.push({
              id: entityIdSeq++,
              owner: actor.slot,
              kind: 'hover_knife',
              x: kx,
              y: ky,
              radius: 12,
              life: 20,
              maxLife: 20,
              color: '#F8FAFC',
              angle: aimAngle,
              targetX: enemy.x,
              targetY: enemy.y - 50,
            });
          }
          break;
        }
        case 'josuke': {
          // 东方仗助：砸地立起可挡敌方弹幕的疯狂钻石岩壁 + 修复自身回血 +65 HP + 轰出碎石弹！
          fieldEntities.push({
            id: entityIdSeq++,
            owner: actor.slot,
            kind: 'rock_wall',
            x: Math.max(STAGE_LEFT + 30, Math.min(STAGE_RIGHT - 30, actor.x + actor.facing * 72)),
            y: GROUND_Y,
            radius: 30,
            hp: 3, // 可挡 3 发敌方弹幕
            life: 240,
            maxLife: 240,
            color: '#F472B6',
          });
          healFighter(actor, 65, '+65 修复!!');
          projectiles.push({
            id: entityIdSeq++,
            owner: actor.slot,
            style: 'fist_ghost',
            x: actor.x + actor.facing * 76,
            y: actor.y - 56,
            vx: actor.facing * 13,
            vy: -1.5,
            radius: 18,
            damage: 78,
            color: '#F472B6',
            glow: '#38BDF8',
            life: 44,
            maxLife: 44,
          });
          break;
        }
        case 'okuyasu': {
          // 虹村亿泰：轰炸空间蓝白空间削去裂隙，直接把远处对手瞬间拉到身前并暴力上挑！
          vfxList.push({
            kind: 'space_tear',
            x: (actor.x + enemy.x) / 2,
            y: enemy.y - 54,
            color: '#38BDF8',
            life: 24,
            maxLife: 24,
          });
          enemy.x = Math.max(
            STAGE_LEFT + 20,
            Math.min(STAGE_RIGHT - 20, actor.x + actor.facing * 70)
          );
          enemy.y = GROUND_Y;
          applyDamage(actor, enemy, 102, 3.5, -10.5, 'ガオン!!', true, true);
          break;
        }
        case 'kira': {
          // 吉良吉影：派出自动巡航追敌的穿心攻击小战车（再按 K 可手动引爆！）
          projectiles.push({
            id: entityIdSeq++,
            owner: actor.slot,
            style: 'homing_bomb',
            x: actor.x + actor.facing * 42,
            y: GROUND_Y - 12,
            vx: actor.facing * 4.5,
            vy: 0,
            radius: 18,
            damage: 118,
            color: '#FACC15',
            glow: '#EF4444',
            life: 220,
            maxLife: 220,
          });
          break;
        }
        case 'giorno': {
          // 乔鲁诺：在身前种出 4.5 秒「黄金生命树」，挡弹幕 + 触敌反伤 + 回复 +55 HP！
          fieldEntities.push({
            id: entityIdSeq++,
            owner: actor.slot,
            kind: 'life_tree',
            x: Math.max(STAGE_LEFT + 34, Math.min(STAGE_RIGHT - 34, actor.x + actor.facing * 78)),
            y: GROUND_Y,
            radius: 36,
            hp: 4,
            life: 270,
            maxLife: 270,
            color: '#FACC15',
          });
          healFighter(actor, 55, '+55 生命赋予');
          if (Math.abs(actor.x + actor.facing * 78 - enemy.x) < 88) {
            applyDamage(actor, enemy, 76, 8, -8, '生命暴走!!', true);
          }
          break;
        }
        case 'bucciarati': {
          // 布加拉提：拉开地面拉链潜入地下无敌 0.45s，从对手脚下破土上勾拳！
          vfxList.push({
            kind: 'zipper',
            x: actor.x - 36,
            y: GROUND_Y,
            x2: actor.x + 36,
            y2: GROUND_Y,
            color: '#FACC15',
            life: 20,
            maxLife: 20,
          });
          actor.undergroundTimer = 26;
          actor.undergroundTargetX = enemy.x;
          actor.invulnTimer = 30;
          break;
        }
        case 'diavolo': {
          // 迪亚波罗：开启 0.7s「墓志铭预知反击架势」——期间受击立即无伤删时反杀；若未受击则自动瞬移突袭！
          actor.counterTimer = 42;
          actor.actionTimer = 42;
          pushText(actor.x, actor.y - 118, '墓志铭预知中…', '#EF4444', 1.0);
          delayedEvents.push({
            delay: 40,
            fn: () => {
              if (actor.counterTimer > 0 && !finished && actor.action !== 'ko') {
                actor.counterTimer = 0;
                actor.x = Math.max(
                  STAGE_LEFT + 18,
                  Math.min(STAGE_RIGHT - 18, enemy.x - enemy.facing * 66)
                );
                actor.facing = enemy.x >= actor.x ? 1 : -1;
                if (Math.abs(actor.x - enemy.x) < 115) {
                  applyDamage(actor, enemy, 88, 8, -5, '时间跳跃!!', true);
                }
              }
            },
          });
          break;
        }
        case 'jolyne': {
          // 空条徐伦：射出荧光丝线拉近对手，同时自己荡空跃起准备凌空追击！
          vfxList.push({
            kind: 'string_tether',
            x: actor.x + actor.facing * 24,
            y: actor.y - 54,
            x2: enemy.x,
            y2: enemy.y - 54,
            color: '#A3E635',
            life: 22,
            maxLife: 22,
          });
          enemy.x = enemy.x + (actor.x + actor.facing * 88 - enemy.x) * 0.65;
          actor.vy = -12.5;
          actor.vx = actor.facing * 5.2;
          applyDamage(actor, enemy, 82, 2, -9.5, '丝线牵引!!', true);
          break;
        }
        case 'pucci': {
          // 恩里克·普奇：在对手脚下张开 2.5 秒「C-MOON 重力反转场」，强行吹飞浮空并持续压伤！
          fieldEntities.push({
            id: entityIdSeq++,
            owner: actor.slot,
            kind: 'gravity_field',
            x: enemy.x,
            y: GROUND_Y,
            radius: 78,
            life: 150,
            maxLife: 150,
            color: '#A855F7',
          });
          enemy.vy = -14.5;
          applyDamage(actor, enemy, 84, 4, -13.5, 'C-MOON 反重力!!', true);
          break;
        }
      }
    };

    // ==================== 18 位角色完全独立的 [L] 终极必杀奥义 ====================
    const triggerUltimate = (actor: FighterState, enemy: FighterState) => {
      if (actor.meter < 100) return;
      actor.meter = 0;
      actor.action = 'ultimate';
      actor.actionTimer = 46;
      actor.actionDuration = 46;
      actor.invulnTimer = 48;
      actor.standAuraTimer = 80;

      cutIn = {
        fighter: actor.fighter,
        slot: actor.slot,
        timer: 40,
        maxTimer: 40,
      };
      const f = actor.fighter;

      switch (f.id) {
        case 'jonathan': {
          // 山吹色波纹疾走：瞬移贴脸 10 连拳 + 冲天黄金太阳光柱！
          playJojoSlam();
          actor.x = Math.max(STAGE_LEFT + 22, Math.min(STAGE_RIGHT - 22, enemy.x - actor.facing * 76));
          actor.facing = enemy.x >= actor.x ? 1 : -1;
          for (let i = 0; i < 8; i++) {
            projectiles.push({
              id: entityIdSeq++,
              owner: actor.slot,
              style: 'fist_ghost',
              x: actor.x + actor.facing * (28 + i * 14),
              y: actor.y - 78 + (i % 3) * 18,
              vx: actor.facing * 13,
              vy: 0,
              radius: 19,
              damage: 16,
              color: '#FDE047',
              glow: '#F59E0B',
              life: 24 + i * 2,
              maxLife: 42,
            });
          }
          delayedEvents.push({
            delay: 20,
            fn: () => {
              vfxList.push({
                kind: 'sun_pillar',
                x: enemy.x,
                y: GROUND_Y,
                color: '#FACC15',
                life: 32,
                maxLife: 32,
              });
              applyDamage(actor, enemy, 145, 11, -13, 'SUNLIGHT YELLOW!!', true, true);
            },
          });
          break;
        }
        case 'zeppeli': {
          // 波纹红酒切割：跃空喷射 10 道金刃风暴 + 自身仙道波纹回血 +110 HP！
          playThunderFlash();
          actor.vy = -12;
          healFighter(actor, 110, '+110 仙道波纹');
          for (let i = 0; i < 10; i++) {
            const ang = -0.35 + (i / 9) * 0.7;
            projectiles.push({
              id: entityIdSeq++,
              owner: actor.slot,
              style: 'light_blade',
              x: actor.x + actor.facing * 32,
              y: actor.y - 78,
              vx: Math.cos(ang) * 15 * actor.facing,
              vy: Math.sin(ang) * 15 + 2.2,
              radius: 16,
              damage: 28,
              color: '#FBBF24',
              glow: '#F59E0B',
              life: 52,
              maxLife: 52,
              angle: actor.facing === 1 ? ang : Math.PI - ang,
            });
          }
          break;
        }
        case 'dio1': {
          // 气化冷冻法：全场寒流冰封对手 1.5s 形成冰雕，随后重拳震碎冰雕造成巨额碎冰爆破！
          playZaWarudo(true);
          enemy.iceFrozenTimer = 85;
          vfxList.push({
            kind: 'explosion_dome',
            x: enemy.x,
            y: enemy.y - 54,
            color: '#38BDF8',
            life: 26,
            maxLife: 26,
          });
          pushText(enemy.x, enemy.y - 120, '气化冷冻!! FROZEN!!', '#7DD3FC', 1.3);
          delayedEvents.push({
            delay: 42,
            fn: () => {
              if (finished || actor.action === 'ko') return;
              actor.x = Math.max(STAGE_LEFT + 20, Math.min(STAGE_RIGHT - 20, enemy.x - actor.facing * 64));
              actor.facing = enemy.x >= actor.x ? 1 : -1;
              enemy.iceFrozenTimer = 0;
              spawnBurst(enemy.x, enemy.y - 54, '#E0F2FE', 34, 12);
              applyDamage(actor, enemy, 235, 14, -12, '碎冰绝杀!!', true, true);
            },
          });
          break;
        }
        case 'joseph': {
          // 二乔：掏出汤姆逊冲锋枪连续 18 发乱射扫射 + 结尾巨型定时手雷！
          playThunderFlash();
          for (let i = 0; i < 18; i++) {
            delayedEvents.push({
              delay: i * 2,
              fn: () => {
                if (finished || actor.action === 'ko') return;
                const spread = (Math.random() - 0.5) * 0.24;
                projectiles.push({
                  id: entityIdSeq++,
                  owner: actor.slot,
                  style: 'bullet',
                  x: actor.x + actor.facing * 36,
                  y: actor.y - 56 + (Math.random() - 0.5) * 18,
                  vx: Math.cos(spread) * 18 * actor.facing,
                  vy: Math.sin(spread) * 18,
                  radius: 12,
                  damage: 14,
                  color: '#FACC15',
                  glow: '#F97316',
                  life: 45,
                  maxLife: 45,
                  angle: actor.facing === 1 ? spread : Math.PI - spread,
                });
                playOraPunch(i);
              },
            });
          }
          delayedEvents.push({
            delay: 34,
            fn: () => {
              fieldEntities.push({
                id: entityIdSeq++,
                owner: actor.slot,
                kind: 'grenade',
                x: actor.x + actor.facing * 36,
                y: actor.y - 60,
                vx: actor.facing * 10,
                vy: -8,
                radius: 26,
                life: 24,
                maxLife: 24,
                color: '#EF4444',
              });
            },
          });
          break;
        }
        case 'caesar': {
          // 西撒：天空布置 5 枚折射棱镜泡泡，齐射 10 道交叉烈日激光轰炸！
          playThunderFlash();
          for (let i = 0; i < 5; i++) {
            const px = 140 + i * 170;
            const py = 92 + (i % 2) * 34;
            vfxList.push({
              kind: 'web_telegraph',
              x: px,
              y: py,
              x2: enemy.x,
              y2: enemy.y - 46,
              color: '#FACC15',
              life: 26,
              maxLife: 26,
            });
            delayedEvents.push({
              delay: 12 + i * 3,
              fn: () => {
                const dx = enemy.x - px;
                const dy = enemy.y - 46 - py;
                const len = Math.hypot(dx, dy) || 1;
                projectiles.push({
                  id: entityIdSeq++,
                  owner: actor.slot,
                  style: 'web_ray',
                  x: px,
                  y: py,
                  vx: (dx / len) * 18,
                  vy: (dy / len) * 18,
                  radius: 18,
                  damage: 44,
                  color: '#FDE047',
                  glow: '#38BDF8',
                  life: 52,
                  maxLife: 52,
                });
              },
            });
          }
          break;
        }
        case 'kars': {
          // 卡兹：究极生物觉醒！自身获得 5 秒移速+22%攻强 Buff + 8 发追踪光羽轰炸！
          playJojoSlam();
          actor.buffTimer = 300;
          actor.buffKind = 'ultimate_kars';
          pushText(actor.x, actor.y - 122, '究极生物觉醒!! +22%攻速', '#F0ABFC', 1.15);
          for (let i = 0; i < 8; i++) {
            delayedEvents.push({
              delay: i * 3,
              fn: () => {
                const sy = 90 + (i % 4) * 55;
                const sx = actor.x - actor.facing * 20;
                const dx = enemy.x - sx;
                const dy = enemy.y - 48 - sy;
                const len = Math.hypot(dx, dy) || 1;
                projectiles.push({
                  id: entityIdSeq++,
                  owner: actor.slot,
                  style: 'light_blade',
                  x: sx,
                  y: sy,
                  vx: (dx / len) * 16.5,
                  vy: (dy / len) * 16.5,
                  radius: 16,
                  damage: 28,
                  color: '#F0ABFC',
                  glow: '#C084FC',
                  life: 62,
                  maxLife: 62,
                  angle: Math.atan2(dy, dx),
                });
              },
            });
          }
          break;
        }
        case 'jotaro': {
          // 承太郎：白金之星·世界！专属 1.5s 时停冻结对手 + 贴脸 16 连欧拉拳雨！
          playZaWarudo(true);
          timeStopTimer = 85;
          enemy.frozenTimer = 85;
          vfxList.push({
            kind: 'time_ring',
            x: actor.x,
            y: actor.y - 54,
            color: '#A855F7',
            life: 28,
            maxLife: 28,
          });
          actor.x = Math.max(STAGE_LEFT + 22, Math.min(STAGE_RIGHT - 22, enemy.x - actor.facing * 82));
          actor.facing = enemy.x >= actor.x ? 1 : -1;
          for (let i = 0; i < 16; i++) {
            delayedEvents.push({
              delay: 4 + i * 3,
              fn: () => {
                if (finished) return;
                projectiles.push({
                  id: entityIdSeq++,
                  owner: actor.slot,
                  style: 'fist_ghost',
                  x: actor.x + actor.facing * 36,
                  y: actor.y - 80 + ((i * 21) % 52),
                  vx: actor.facing * 15,
                  vy: 0,
                  radius: 19,
                  damage: 16,
                  color: '#A855F7',
                  glow: '#38BDF8',
                  life: 16,
                  maxLife: 16,
                });
              },
            });
          }
          break;
        }
        case 'kakyoin': {
          // 花京院：半径 20 米绿宝石结界！全屏 12 方位翠绿蛛网锁敌齐射！
          playThunderFlash();
          for (let i = 0; i < 12; i++) {
            const ang = (i / 12) * Math.PI * 2;
            const sx = Math.max(24, Math.min(CANVAS_W - 24, enemy.x + Math.cos(ang) * 320));
            const sy = Math.max(48, Math.min(GROUND_Y - 12, enemy.y - 50 + Math.sin(ang) * 240));
            vfxList.push({
              kind: 'web_telegraph',
              x: sx,
              y: sy,
              x2: enemy.x,
              y2: enemy.y - 50,
              color: '#4ADE80',
              life: 24,
              maxLife: 24,
            });
            delayedEvents.push({
              delay: 14,
              fn: () => {
                const dx = enemy.x - sx;
                const dy = enemy.y - 50 - sy;
                const len = Math.hypot(dx, dy) || 1;
                projectiles.push({
                  id: entityIdSeq++,
                  owner: actor.slot,
                  style: 'emerald',
                  x: sx,
                  y: sy,
                  vx: (dx / len) * 16.5,
                  vy: (dy / len) * 16.5,
                  radius: 15,
                  damage: 22,
                  color: '#22C55E',
                  glow: '#10B981',
                  life: 48,
                  maxLife: 48,
                  angle: Math.atan2(dy, dx),
                });
              },
            });
          }
          break;
        }
        case 'polnareff': {
          // 波鲁纳雷夫：卸甲分身光速剑舞！3 个残影分身同时从左/右/上穿刺 + 5 秒超高速状态！
          playBlackFlash();
          actor.buffTimer = 300;
          actor.buffKind = 'speed';
          const angles = [-0.65, 0.65, 0];
          angles.forEach((a, idx) => {
            afterimages.push({
              x: Math.max(STAGE_LEFT, Math.min(STAGE_RIGHT, enemy.x + (idx - 1) * 78)),
              y: enemy.y - (idx === 2 ? 48 : 0),
              facing: idx === 0 ? 1 : -1,
              color: '#E2E8F0',
              life: 42,
              maxLife: 42,
              action: 'attack3',
              portraitUrl: f.portraitUrl,
            });
            vfxList.push({
              kind: 'slash_ribbon',
              x: enemy.x,
              y: enemy.y - 52,
              color: '#E2E8F0',
              glow: '#38BDF8',
              angle: a,
              life: 28,
              maxLife: 28,
            });
          });
          applyDamage(actor, enemy, 218, 11, -10, '卸甲三分身!!', true, true);
          break;
        }
        case 'dio3': {
          // DIO (世界)：THE WORLD 时停钟盘 + 压路机天降狂砸核爆！
          playZaWarudo(true);
          timeStopTimer = 115;
          enemy.frozenTimer = 104;
          vfxList.push({
            kind: 'time_ring',
            x: actor.x,
            y: actor.y - 54,
            color: '#FACC15',
            life: 32,
            maxLife: 32,
          });
          roadRoller = {
            owner: actor.slot,
            targetX: enemy.x,
            y: -125,
            vy: 0,
            timer: 84,
            impacted: false,
            punchPhase: 0,
          };
          break;
        }
        case 'josuke': {
          // 东方仗助：发型暴走！开启 5 秒霸体红光暴走状态 + 贴脸 14 连嘟啦啦重殴！
          playJojoSlam();
          actor.buffTimer = 300;
          actor.buffKind = 'rage';
          actor.superArmorTimer = 60;
          actor.x = Math.max(STAGE_LEFT + 22, Math.min(STAGE_RIGHT - 22, enemy.x - actor.facing * 78));
          actor.facing = enemy.x >= actor.x ? 1 : -1;
          for (let i = 0; i < 14; i++) {
            projectiles.push({
              id: entityIdSeq++,
              owner: actor.slot,
              style: 'fist_ghost',
              x: actor.x + actor.facing * (28 + i * 14),
              y: actor.y - 82 + ((i * 23) % 54),
              vx: actor.facing * 14,
              vy: 0,
              radius: 20,
              damage: 18,
              color: '#F472B6',
              glow: '#38BDF8',
              life: 22 + i * 2,
              maxLife: 48,
            });
          }
          break;
        }
        case 'okuyasu': {
          // 虹村亿泰：二段削空间闪现交叉撕裂！
          playBlackFlash();
          for (let step = 0; step < 2; step++) {
            delayedEvents.push({
              delay: step * 14,
              fn: () => {
                if (finished || actor.action === 'ko') return;
                const side = step === 0 ? -1 : 1;
                actor.x = Math.max(STAGE_LEFT + 20, Math.min(STAGE_RIGHT - 20, enemy.x + side * 66));
                actor.facing = enemy.x >= actor.x ? 1 : -1;
                vfxList.push({
                  kind: 'space_tear',
                  x: enemy.x,
                  y: enemy.y - 54,
                  color: '#38BDF8',
                  life: 24,
                  maxLife: 24,
                });
                applyDamage(actor, enemy, 118, side * -6, -9, 'ガオン!! 空间抹消!!', true, true);
              },
            });
          }
          break;
        }
        case 'kira': {
          // 吉良吉影：败者食尘！时间倒流回复自身 +120 HP + 对手位置巨型核爆！
          playDomainShatter();
          healFighter(actor, 120, '+120 败者食尘回溯');
          vfxList.push({
            kind: 'explosion_dome',
            x: enemy.x,
            y: enemy.y - 54,
            color: '#EF4444',
            life: 32,
            maxLife: 32,
          });
          spawnBurst(enemy.x, enemy.y - 54, '#FACC15', 38, 13);
          applyDamage(actor, enemy, 220, 14, -12, 'BITES THE DUST!!', true, true);
          break;
        }
        case 'giorno': {
          // 乔鲁诺 GER 归零：全屏金环直接把对手替身气槽清零 + 强制定身 + 黄金七页木大连打！
          playZaWarudo(true);
          enemy.meter = 0; // 招牌归零机制：清空对手全部替身能量！
          enemy.frozenTimer = 42;
          vfxList.push({
            kind: 'ger_zero',
            x: actor.x,
            y: actor.y - 54,
            color: '#FFD23F',
            life: 36,
            maxLife: 36,
          });
          pushText(enemy.x, enemy.y - 122, '归零!! 敌气清空!!', '#FFD23F', 1.3);
          actor.x = Math.max(STAGE_LEFT + 22, Math.min(STAGE_RIGHT - 22, enemy.x - actor.facing * 82));
          actor.facing = enemy.x >= actor.x ? 1 : -1;
          for (let i = 0; i < 12; i++) {
            projectiles.push({
              id: entityIdSeq++,
              owner: actor.slot,
              style: 'fist_ghost',
              x: actor.x + actor.facing * (30 + i * 15),
              y: actor.y - 80 + ((i * 21) % 52),
              vx: actor.facing * 14,
              vy: 0,
              radius: 20,
              damage: 19,
              color: '#FDE047',
              glow: '#EC4899',
              life: 24 + i * 2,
              maxLife: 48,
            });
          }
          break;
        }
        case 'bucciarati': {
          // 布加拉提：巨型交叉金属拉链空间分解终结！
          playBlackFlash();
          actor.x = Math.max(STAGE_LEFT + 20, Math.min(STAGE_RIGHT - 20, enemy.x - actor.facing * 68));
          actor.facing = enemy.x >= actor.x ? 1 : -1;
          vfxList.push({
            kind: 'zipper',
            x: enemy.x - 90,
            y: enemy.y - 118,
            x2: enemy.x + 90,
            y2: enemy.y + 8,
            color: '#FACC15',
            life: 34,
            maxLife: 34,
          });
          vfxList.push({
            kind: 'zipper',
            x: enemy.x + 90,
            y: enemy.y - 118,
            x2: enemy.x - 90,
            y2: enemy.y + 8,
            color: '#38BDF8',
            life: 34,
            maxLife: 34,
          });
          applyDamage(actor, enemy, 232, 13, -10.5, 'ARRIVEDERCI!!', true, true);
          break;
        }
        case 'diavolo': {
          // 迪亚波罗：绯红之王 10 秒时间删除！碎红天空 + 6 道残影连斩！
          playZaWarudo(true);
          timeEraseTimer = 86;
          for (let i = 0; i < 6; i++) {
            const side = i % 2 === 0 ? -1 : 1;
            afterimages.push({
              x: Math.max(STAGE_LEFT, Math.min(STAGE_RIGHT, enemy.x + side * (55 + i * 8))),
              y: enemy.y - (i % 2) * 18,
              facing: side === -1 ? 1 : -1,
              color: '#EF4444',
              life: 40 + i * 4,
              maxLife: 68,
              action: 'attack3',
              portraitUrl: f.portraitUrl,
            });
            vfxList.push({
              kind: 'slash_ribbon',
              x: enemy.x + (i - 2.5) * 16,
              y: enemy.y - 54 + (i % 2 === 0 ? -16 : 16),
              color: '#EF4444',
              glow: '#FACC15',
              angle: side * 0.62,
              life: 26 + i * 2,
              maxLife: 38,
            });
          }
          actor.x = Math.max(STAGE_LEFT + 18, Math.min(STAGE_RIGHT - 18, enemy.x - enemy.facing * 72));
          actor.facing = enemy.x >= actor.x ? 1 : -1;
          applyDamage(actor, enemy, 238, 12, -10.5, '只剩下结果!!', true, true);
          break;
        }
        case 'jolyne': {
          // 空条徐伦：莫比乌斯环丝线五花大绑束缚对手 1.3s + 16 连丝线欧拉轰飞！
          playJojoSlam();
          enemy.stringBoundTimer = 72;
          pushText(enemy.x, enemy.y - 122, '丝线束缚!!', '#A3E635', 1.25);
          actor.x = Math.max(STAGE_LEFT + 22, Math.min(STAGE_RIGHT - 22, enemy.x - actor.facing * 84));
          actor.facing = enemy.x >= actor.x ? 1 : -1;
          for (let i = 0; i < 16; i++) {
            delayedEvents.push({
              delay: 4 + i * 2,
              fn: () => {
                if (finished) return;
                projectiles.push({
                  id: entityIdSeq++,
                  owner: actor.slot,
                  style: 'fist_ghost',
                  x: actor.x + actor.facing * 36,
                  y: actor.y - 82 + ((i * 19) % 52),
                  vx: actor.facing * 15,
                  vy: 0,
                  radius: 18,
                  damage: 15,
                  color: '#2DD4BF',
                  glow: '#A3E635',
                  life: 16,
                  maxLife: 16,
                });
              },
            });
          }
          break;
        }
        case 'pucci': {
          // 恩里克·普奇：天堂制造！5 秒超神速加速状态 + 6 连光速全屏穿刺！
          playZaWarudo(true);
          timeEraseTimer = 95;
          actor.buffTimer = 320;
          actor.buffKind = 'speed';
          pushText(actor.x, actor.y - 122, '时间无限加速!!', '#38BDF8', 1.3);
          for (let i = 0; i < 6; i++) {
            delayedEvents.push({
              delay: i * 5,
              fn: () => {
                if (finished || actor.action === 'ko') return;
                const side = i % 2 === 0 ? -1 : 1;
                actor.x = Math.max(STAGE_LEFT + 20, Math.min(STAGE_RIGHT - 20, enemy.x + side * 68));
                actor.facing = enemy.x >= actor.x ? 1 : -1;
                vfxList.push({
                  kind: 'slash_ribbon',
                  x: enemy.x,
                  y: enemy.y - 54,
                  color: '#F8FAFC',
                  glow: '#38BDF8',
                  angle: side * 0.48,
                  life: 18,
                  maxLife: 18,
                });
                applyDamage(actor, enemy, 38, side * -3, -3, '加速!!', i === 5, true);
              },
            });
          }
          break;
        }
      }
    };

    // ==================== 街霸 / 大乱斗方向搓招（普攻三连 / W+J 升龙拳 / S+J 扫堂腿 / 空中飞踢） ====================
    const triggerNormalAttack = (actor: FighterState, controls: InputState, isGrounded: boolean) => {
      if (controls.up && isGrounded) {
        actor.action = 'uppercut';
        actor.actionTimer = 22;
        actor.actionDuration = 22;
        actor.hitApplied = false;
        actor.hitConnected = false;
        actor.invulnTimer = 8;
        actor.vx = actor.facing * 5.8;
        actor.vy = -13.6;
        actor.jumpsLeft = Math.max(0, actor.jumpsLeft - 1);
        actor.standAuraTimer = Math.max(actor.standAuraTimer, 18);
        pushText(actor.x, actor.y - 122, '升龙破空!!', '#FFD23F', 1.05);
        playThunderFlash();
        return;
      }

      if (!isGrounded) {
        actor.action = 'air_attack';
        actor.actionTimer = 14;
        actor.actionDuration = 14;
        actor.hitApplied = false;
        actor.hitConnected = false;
        actor.vx += actor.facing * 2.4;
        return;
      }

      if (controls.down) {
        actor.action = 'sweep';
        actor.actionTimer = 16;
        actor.actionDuration = 16;
        actor.hitApplied = false;
        actor.hitConnected = false;
        actor.vx = actor.facing * 8.8;
        pushText(actor.x, actor.y - 96, '下段扫堂!!', '#38BDF8', 0.9);
        return;
      }

      const nextStep = actor.comboResetTimer > 0 ? (actor.comboStep % 3) + 1 : 1;
      actor.comboStep = nextStep;
      actor.comboResetTimer = 36;
      actor.action = nextStep === 1 ? 'attack1' : nextStep === 2 ? 'attack2' : 'attack3';
      const dur = nextStep === 1 ? 12 : nextStep === 2 ? 14 : 20;
      actor.actionTimer = dur;
      actor.actionDuration = dur;
      actor.hitApplied = false;
      actor.hitConnected = false;
      actor.vx = actor.facing * (nextStep === 3 ? 7.2 : 3.8);
      if (nextStep >= 2) actor.standAuraTimer = Math.max(actor.standAuraTimer, 20);
    };

    // ==================== 角色物理、取消连招与异常状态推进 ====================
    const updateFighter = (actor: FighterState, enemy: FighterState, controls: InputState) => {
      if (actor.trailHp > actor.hp) {
        actor.trailHp = Math.max(actor.hp, actor.trailHp - 4.8);
      }

      if (!finished && actor.action !== 'ko') {
        actor.meter = Math.min(100, actor.meter + 0.06);
      }

      if (actor.invulnTimer > 0) actor.invulnTimer--;
      if (actor.standAuraTimer > 0) actor.standAuraTimer--;
      if (actor.dashCooldown > 0) actor.dashCooldown--;
      if (actor.comboResetTimer > 0) actor.comboResetTimer--;
      if (actor.superArmorTimer > 0) actor.superArmorTimer--;
      if (actor.counterTimer > 0) actor.counterTimer--;
      if (actor.buffTimer > 0) {
        actor.buffTimer--;
        if (actor.buffTimer === 0) actor.buffKind = 'none';
      }
      if (actor.comboDisplayTimer > 0) {
        actor.comboDisplayTimer--;
        if (actor.comboDisplayTimer === 0) actor.comboHits = 0;
      }

      // 布加拉提地底潜行推进
      if (actor.undergroundTimer > 0) {
        actor.undergroundTimer--;
        actor.x += (enemy.x - actor.x) * 0.22;
        actor.y = GROUND_Y;
        if (actor.undergroundTimer === 0) {
          // 破土而出上勾拳！
          vfxList.push({
            kind: 'zipper',
            x: actor.x,
            y: GROUND_Y + 4,
            x2: actor.x,
            y2: GROUND_Y - 115,
            color: '#FACC15',
            life: 22,
            maxLife: 22,
          });
          actor.vy = -12;
          actor.facing = enemy.x >= actor.x ? 1 : -1;
          if (Math.abs(actor.x - enemy.x) < 110) {
            applyDamage(actor, enemy, 112, 6, -11, '破土拉链拳!!', true, true);
          }
        }
        return;
      }

      // 时停 / 冰雕 / 丝线束缚状态
      if (actor.frozenTimer > 0) {
        actor.frozenTimer--;
        return;
      }
      if (actor.iceFrozenTimer > 0) {
        actor.iceFrozenTimer--;
        return;
      }
      if (actor.stringBoundTimer > 0) {
        actor.stringBoundTimer--;
        actor.vx = 0;
        return;
      }

      if (actor.dropThroughTimer > 0) actor.dropThroughTimer--;

      const onPlatform =
        gameMode === 'smash' &&
        actor.vy >= 0 &&
        actor.dropThroughTimer <= 0 &&
        SMASH_PLATFORMS.some(
          (pl) =>
            actor.x >= pl.x - 14 &&
            actor.x <= pl.x + pl.w + 14 &&
            Math.abs(actor.y - pl.y) <= 4
        );
      const isGrounded = actor.y >= GROUND_Y || onPlatform;
      if (isGrounded) {
        actor.airDashUsed = false;
        actor.jumpsLeft = 2;
      }

      if (actor.action === 'guard') actor.guardHoldFrames++;
      else actor.guardHoldFrames = 0;

      const isNormalAttack =
        actor.action === 'attack1' ||
        actor.action === 'attack2' ||
        actor.action === 'attack3' ||
        actor.action === 'air_attack' ||
        actor.action === 'uppercut' ||
        actor.action === 'sweep';
      const canCancelIntoNormal =
        !finished &&
        (actor.action === 'attack1' || actor.action === 'attack2') &&
        actor.hitConnected &&
        actor.actionTimer <= actor.actionDuration - 4;
      const canCancelIntoSpecial =
        !finished &&
        isNormalAttack &&
        actor.hitConnected &&
        actor.actionTimer <= actor.actionDuration - 4;
      const canCancelIntoUltimate =
        !finished &&
        (isNormalAttack || actor.action === 'skill') &&
        actor.actionTimer <= actor.actionDuration - 4;

      const canFreeAct =
        !finished &&
        (actor.action === 'idle' ||
          actor.action === 'walk' ||
          actor.action === 'jump' ||
          actor.action === 'guard');

      // 自由左右转向（按 A 面朝左，按 D 面朝右，绝不倒走太空步！）
      if (canFreeAct || actor.action === 'air_attack') {
        if (controls.left && !controls.right) actor.facing = -1;
        else if (controls.right && !controls.left) actor.facing = 1;
      }

      if (actor.actionTimer > 0) {
        actor.actionTimer--;

        if (isNormalAttack && !actor.hitApplied && actor.actionTimer <= actor.actionDuration - 3) {
          actor.hitApplied = true;
          const reach =
            actor.action === 'attack3' || actor.action === 'sweep'
              ? 112
              : actor.action === 'uppercut'
              ? 96
              : actor.action === 'air_attack'
              ? 96
              : 90;
          const dx = (enemy.x - actor.x) * actor.facing;
          const dy = Math.abs(enemy.y - actor.y);
          if (dx > -18 && dx < reach && dy < (actor.action === 'uppercut' ? 115 : 88)) {
            const dmg =
              actor.action === 'attack1'
                ? 42
                : actor.action === 'attack2'
                ? 54
                : actor.action === 'air_attack'
                ? 62
                : actor.action === 'sweep'
                ? 68
                : actor.action === 'uppercut'
                ? 92
                : 80;
            const kbX =
              actor.action === 'attack3'
                ? 10.5
                : actor.action === 'uppercut'
                ? 6.2
                : actor.action === 'sweep'
                ? 7.5
                : 4.4;
            const kbY =
              actor.action === 'uppercut'
                ? -13.5
                : actor.action === 'sweep'
                ? -8.5
                : actor.action === 'attack3'
                ? -8.8
                : actor.action === 'air_attack'
                ? -4.5
                : -2;
            applyDamage(
              actor,
              enemy,
              dmg,
              kbX,
              kbY,
              actor.fighter.sfx,
              actor.action === 'attack3' ||
                actor.action === 'uppercut' ||
                actor.action === 'sweep'
            );
          }

          if (
            gameMode === 'smash' &&
            smashBall.active &&
            Math.hypot(actor.x + actor.facing * 48 - smashBall.x, actor.y - 68 - smashBall.y) < 76
          ) {
            smashBall.hp--;
            spawnBurst(smashBall.x, smashBall.y, '#FFD23F', 12, 7);
            playOraPunch(3);
            if (smashBall.hp <= 0) {
              smashBall.active = false;
              smashBallCooldown = 520;
              actor.meter = 100;
              pushText(actor.x, actor.y - 132, 'FINAL SMASH READY!!', '#FFD23F', 1.35);
              playDomainShatter();
            }
          }
        }

        if (actor.actionTimer === 0 && actor.action !== 'ko') {
          if (actor.action === 'hurt' && isGrounded) {
            actor.invulnTimer = Math.max(actor.invulnTimer, 10);
          }
          actor.action = !isGrounded ? 'jump' : 'idle';
        }
      }

      const speedMult =
        actor.buffTimer > 0 && (actor.buffKind === 'speed' || actor.buffKind === 'ultimate_kars')
          ? 1.42
          : 1.0;

      const kiraCanDetonate =
        actor.fighter.id === 'kira' &&
        projectiles.some((pr) => pr.owner === actor.slot && pr.style === 'homing_bomb');

      // 1. 独立跳跃与二段跳处理（与攻击彻底解耦！）
      if (
        canFreeAct &&
        controls.jumpPressed &&
        actor.jumpsLeft > 0 &&
        !(controls.attack && isGrounded)
      ) {
        if (actor.slot === 'p1') pendingActionRef.current.jump = 0;
        const isDoubleJump = !isGrounded;
        actor.vy = isDoubleJump ? -13.8 : -15.2;
        actor.jumpsLeft--;
        actor.action = 'jump';
        if (isDoubleJump) {
          vfxList.push({
            kind: 'double_jump_ring',
            x: actor.x,
            y: actor.y,
            color: '#FFD23F',
            life: 16,
            maxLife: 16,
          });
          playTabSwitch();
        }
      }

      // 2. 大乱斗浮空平台按 S 下穿
      if (onPlatform && controls.down && !controls.attack && canFreeAct) {
        actor.dropThroughTimer = 14;
        actor.y += 6;
      }

      // 3. 攻击 / 技能 / 必杀 / 闪避
      if ((canFreeAct || canCancelIntoUltimate) && controls.ultimate && actor.meter >= 100) {
        if (actor.slot === 'p1') pendingActionRef.current.ultimate = 0;
        triggerUltimate(actor, enemy);
      } else if (
        (canFreeAct || canCancelIntoSpecial) &&
        controls.skill &&
        (actor.meter >= 30 || kiraCanDetonate)
      ) {
        if (actor.slot === 'p1') pendingActionRef.current.skill = 0;
        triggerSkill(actor, enemy);
      } else if ((canFreeAct || canCancelIntoNormal) && controls.attack) {
        if (actor.slot === 'p1') pendingActionRef.current.attack = 0;
        if (actor.slot === 'p1' && controls.up && isGrounded) pendingActionRef.current.jump = 0;
        triggerNormalAttack(actor, controls, isGrounded);
      } else if (
        canFreeAct &&
        controls.dash &&
        actor.dashCooldown === 0 &&
        (isGrounded || !actor.airDashUsed)
      ) {
        if (actor.slot === 'p1') pendingActionRef.current.dash = 0;
        if (!isGrounded) actor.airDashUsed = true;
        actor.action = 'dash';
        actor.actionTimer = 11;
        actor.actionDuration = 11;
        actor.dashCooldown = 26;
        actor.invulnTimer = 10;
        const overrideDir = actor.slot === 'p1' ? pendingActionRef.current.dashDir : 0;
        const dir =
          overrideDir !== 0 ? overrideDir : controls.left ? -1 : controls.right ? 1 : actor.facing;
        actor.facing = dir;
        actor.vx = dir * (actor.fighter.speed * speedMult * 2.55);
        if (!isGrounded) actor.vy = -1.2;
        afterimages.push({
          x: actor.x,
          y: actor.y,
          facing: actor.facing,
          color: actor.fighter.standGlow,
          life: 16,
          maxLife: 16,
          action: 'dash',
          portraitUrl: actor.fighter.sheetUrl,
        });
      }

      // 4. 水平移动 & 空中攻击持续方向微调
      if (canFreeAct) {
        if (controls.down && isGrounded && !onPlatform) {
          actor.action = 'guard';
          actor.vx *= 0.45;
        } else {
          const targetSpeed = controls.left
            ? -actor.fighter.speed * speedMult * 1.12
            : controls.right
            ? actor.fighter.speed * speedMult * 1.12
            : 0;
          if (targetSpeed !== 0) {
            actor.vx = actor.vx + (targetSpeed - actor.vx) * (isGrounded ? 0.5 : 0.28);
            if (isGrounded) actor.action = 'walk';
            actor.walkCycle += 0.36;
          } else {
            actor.vx *= isGrounded ? 0.52 : 0.9;
            if (Math.abs(actor.vx) < 0.25) actor.vx = 0;
            if (isGrounded) actor.action = 'idle';
          }
        }
      } else if (actor.action === 'air_attack' || actor.action === 'uppercut') {
        if (controls.left) actor.vx = Math.max(-actor.fighter.speed * 1.1, actor.vx - 0.55);
        else if (controls.right) actor.vx = Math.min(actor.fighter.speed * 1.1, actor.vx + 0.55);
        else actor.vx *= 0.94;
      } else {
        actor.vx *= actor.action === 'dash' ? 0.92 : 0.86;
      }

      // 5. 位置积分 + 平台落脚 + 大乱斗出界星爆检测
      const prevY = actor.y;
      actor.x += actor.vx;
      actor.y += actor.vy;

      let landedOnPlat = false;
      if (gameMode === 'smash' && actor.vy >= 0 && actor.dropThroughTimer <= 0) {
        for (const pl of SMASH_PLATFORMS) {
          if (
            actor.x >= pl.x - 14 &&
            actor.x <= pl.x + pl.w + 14 &&
            prevY <= pl.y + 8 &&
            actor.y >= pl.y
          ) {
            actor.y = pl.y;
            actor.vy = 0;
            landedOnPlat = true;
            if (
              actor.action === 'jump' ||
              actor.action === 'air_attack' ||
              actor.action === 'uppercut'
            ) {
              actor.action = 'idle';
            }
            break;
          }
        }
      }

      if (!landedOnPlat) {
        if (actor.y < GROUND_Y) {
          actor.vy += actor.action === 'dash' ? GRAVITY * 0.3 : GRAVITY;
        } else {
          actor.y = GROUND_Y;
          actor.vy = 0;
          if (
            actor.action === 'jump' ||
            actor.action === 'air_attack' ||
            actor.action === 'uppercut'
          ) {
            actor.action = 'idle';
          }
        }
      }

      if (gameMode === 'smash') {
        const outLeft = actor.x < -38;
        const outRight = actor.x > CANVAS_W + 38;
        const outTop = actor.y < -75 && actor.action === 'hurt';
        if ((outLeft || outRight || outTop) && !finished && actor.action === 'hurt') {
          const blastX = outLeft ? 0 : outRight ? CANVAS_W : actor.x;
          const blastY = outTop ? 0 : Math.max(60, Math.min(CANVAS_H - 60, actor.y - 40));
          const blastAngle = outLeft ? 0 : outRight ? Math.PI : Math.PI / 2;
          vfxList.push({
            kind: 'blast_ko',
            x: blastX,
            y: blastY,
            angle: blastAngle,
            color: actor.slot === 'p1' ? '#38BDF8' : '#FFD23F',
            life: 28,
            maxLife: 28,
          });
          shakeMag = 18;
          hitstop = 10;
          playDomainShatter();
          actor.stocks = Math.max(0, actor.stocks - 1);
          pushText(CANVAS_W / 2, 165, 'BLAST K.O.!!', '#FFD23F', 1.75);

          if (actor.stocks <= 0) {
            actor.action = 'ko';
            finished = true;
            window.setTimeout(() => {
              setMatchResult({
                winner: enemy.slot,
                winnerFighter: enemy.fighter,
                maxCombo: p1.maxCombo,
                damageDealt: p1.totalDamageDealt,
              });
            }, 780);
          } else {
            actor.x = CANVAS_W / 2 + (actor.slot === 'p1' ? -120 : 120);
            actor.y = 110;
            actor.vx = 0;
            actor.vy = 0;
            actor.damagePct = 0;
            actor.action = 'jump';
            actor.actionTimer = 0;
            actor.invulnTimer = 90;
            actor.jumpsLeft = 2;
          }
        } else if (actor.action !== 'hurt') {
          actor.x = Math.max(STAGE_LEFT, Math.min(STAGE_RIGHT, actor.x));
        }
      } else {
        actor.x = Math.max(STAGE_LEFT, Math.min(STAGE_RIGHT, actor.x));
      }
    };

    // ==================== 电脑 AI 决策器 ====================
    const computeAiControls = (): InputState => {
      const out: InputState = {
        left: false,
        right: false,
        up: false,
        jumpPressed: false,
        down: false,
        dash: false,
        attack: false,
        skill: false,
        ultimate: false,
      };
      if (finished || p2.action === 'ko' || p2.frozenTimer > 0 || p2.iceFrozenTimer > 0) return out;
      if (aiLevel === 'dummy') return out;

      const dx = p1.x - p2.x;
      const dist = Math.abs(dx);
      const aggr = aiLevel === 'master' ? 1.55 : 0.95;

      if (aiGuardTimer > 0) {
        aiGuardTimer--;
        out.down = true;
        return out;
      }

      const p1Attacking =
        p1.action === 'attack1' ||
        p1.action === 'attack2' ||
        p1.action === 'attack3' ||
        p1.action === 'skill';
      if (p1Attacking && dist < 130 && Math.random() < (aiLevel === 'master' ? 0.14 : 0.05)) {
        aiGuardTimer = 18;
        out.down = true;
        return out;
      }

      aiDecisionTimer--;
      if (aiDecisionTimer <= 0) {
        aiDecisionTimer = aiLevel === 'master' ? 10 : 18;
        if (dist > 112) aiMoveDir = dx > 0 ? 1 : -1;
        else if (dist < 64) aiMoveDir = Math.random() < 0.38 ? (dx > 0 ? -1 : 1) : 0;
        else aiMoveDir = 0;

        if (p2.meter >= 100 && dist < 420 && Math.random() < 0.25 * aggr) {
          out.ultimate = true;
          return out;
        }
        if (p2.meter >= 30 && dist < 460 && Math.random() < 0.22 * aggr) {
          out.skill = true;
          return out;
        }
        if (dist < 96 && Math.random() < 0.52 * aggr) {
          out.attack = true;
          return out;
        }
        const incoming = projectiles.some(
          (pr) => pr.owner === 'p1' && Math.abs(pr.x - p2.x) < 125
        );
        if (incoming && Math.random() < 0.45 * aggr) {
          out.up = true;
          out.jumpPressed = true;
        }
        if (gameMode === 'smash' && p1.y < p2.y - 45 && Math.random() < 0.35) {
          out.up = true;
          out.jumpPressed = true;
        }
      }

      if (aiMoveDir === -1) out.left = true;
      if (aiMoveDir === 1) out.right = true;
      return out;
    };

    // ==================== 60fps 主循环 ====================
    const tick = () => {
      frame++;

      if (pendingActionRef.current.fillMeter) {
        pendingActionRef.current.fillMeter = false;
        p1.meter = 100;
        pushText(p1.x, p1.y - 114, 'STAND MAX!!', '#FFD23F', 1.25);
        spawnBurst(p1.x, p1.y - 52, '#FFD23F', 18, 8);
        playJojoSlam();
      }

      if (cutIn) {
        cutIn.timer--;
        drawArenaStage(ctx, stage, frame, timeStopTimer > 0, timeEraseTimer > 0);
      if (gameMode === 'smash') {
        drawSmashPlatforms(ctx);
        drawSmashBall(ctx, smashBall, frame);
      }
        drawFighterEntity(ctx, p1, frame);
        drawFighterEntity(ctx, p2, frame);
        drawCutIn(ctx, cutIn, frame);
        if (cutIn.timer <= 0) cutIn = null;
        animId = requestAnimationFrame(tick);
        return;
      }

      if (hitstop > 0) {
        hitstop--;
      } else {
        // 推进延迟技能事件队列
        for (const ev of delayedEvents) {
          ev.delay--;
          if (ev.delay <= 0) ev.fn();
        }
        delayedEvents = delayedEvents.filter((ev) => ev.delay > 0);

        if (!finished && timeStopTimer <= 0) {
          roundTimer -= 1 / 60;
          if (roundTimer <= 0) {
            roundTimer = 0;
            finished = true;
            const winSlot: 'p1' | 'p2' | 'draw' =
              p1.hp > p2.hp ? 'p1' : p2.hp > p1.hp ? 'p2' : 'draw';
            pushText(CANVAS_W / 2, 200, 'TIME UP!!', '#FFD23F', 1.6);
            window.setTimeout(() => {
              setMatchResult({
                winner: winSlot,
                winnerFighter: winSlot === 'p2' ? p2.fighter : p1.fighter,
                maxCombo: p1.maxCombo,
                damageDealt: p1.totalDamageDealt,
              });
            }, 600);
          }
        }

        if (timeStopTimer > 0) timeStopTimer--;
        if (timeEraseTimer > 0) timeEraseTimer--;

        const p1Controls: InputState = {
          left: inputRef.current.left,
          right: inputRef.current.right,
          up: inputRef.current.up,
          jumpPressed: pendingActionRef.current.jump > 0,
          down: inputRef.current.down,
          dash: pendingActionRef.current.dash > 0,
          attack: pendingActionRef.current.attack > 0,
          skill: pendingActionRef.current.skill > 0,
          ultimate: pendingActionRef.current.ultimate > 0,
        };
        if (pendingActionRef.current.jump > 0) pendingActionRef.current.jump--;
        if (pendingActionRef.current.dash > 0) pendingActionRef.current.dash--;
        if (pendingActionRef.current.attack > 0) pendingActionRef.current.attack--;
        if (pendingActionRef.current.skill > 0) pendingActionRef.current.skill--;
        if (pendingActionRef.current.ultimate > 0) pendingActionRef.current.ultimate--;

        const p2Controls = computeAiControls();

        updateFighter(p1, p2, p1Controls);
        updateFighter(p2, p1, p2Controls);

        if (gameMode === 'smash' && !finished) {
          if (!smashBall.active) {
            smashBallCooldown--;
            if (smashBallCooldown <= 0) {
              smashBall = {
                x: 240 + Math.random() * 480,
                y: 120 + Math.random() * 110,
                vx: (Math.random() < 0.5 ? -1 : 1) * 2.1,
                vy: 0.85,
                hp: 3,
                active: true,
              };
            }
          } else {
            smashBall.x += smashBall.vx;
            smashBall.y += Math.sin(frame * 0.06) * 1.4;
            if (smashBall.x < 120 || smashBall.x > CANVAS_W - 120) smashBall.vx *= -1;
          }
        }

        // 防重叠轻推
        if (p1.undergroundTimer <= 0 && p2.undergroundTimer <= 0) {
          const overlap = 44 - Math.abs(p1.x - p2.x);
          if (overlap > 0 && Math.abs(p1.y - p2.y) < 64) {
            const push = overlap * 0.36;
            if (p1.x <= p2.x) {
              p1.x = Math.max(STAGE_LEFT, p1.x - push);
              p2.x = Math.min(STAGE_RIGHT, p2.x + push);
            } else {
              p1.x = Math.min(STAGE_RIGHT, p1.x + push);
              p2.x = Math.max(STAGE_LEFT, p2.x - push);
            }
          }
        }

        // ===== 更新所有战场独立实体（火墙/岩壁/生命树/气泡雷/手雷/反重力场/悬停飞刀）=====
        for (const ent of fieldEntities) {
          ent.life--;
          const ownerSt = ent.owner === 'p1' ? p1 : p2;
          const enemySt = ent.owner === 'p1' ? p2 : p1;

          if (ent.kind === 'fire_zone') {
            if (
              frame % 18 === 0 &&
              Math.abs(enemySt.x - ent.x) < ent.radius &&
              enemySt.y >= GROUND_Y - 30
            ) {
              applyDamage(ownerSt, enemySt, 18, 2, -2, '灼烧!!', false);
            }
          } else if (ent.kind === 'bubble_mine') {
            if (Math.hypot(enemySt.x - ent.x, enemySt.y - 48 - ent.y) < ent.radius + 26) {
              ent.life = 0;
              spawnBurst(ent.x, ent.y, '#38BDF8', 16, 8);
              applyDamage(ownerSt, enemySt, 48, 6, -7, 'シャボン爆破!!', true);
            }
          } else if (ent.kind === 'grenade') {
            ent.x += ent.vx ?? 0;
            ent.y += ent.vy ?? 0;
            ent.vy = (ent.vy ?? 0) + 0.55;
            if (ent.y >= GROUND_Y - 10) {
              ent.y = GROUND_Y - 10;
              ent.vy = -(ent.vy ?? 0) * 0.55;
              ent.vx = (ent.vx ?? 0) * 0.72;
            }
            if (ent.life <= 0) {
              vfxList.push({
                kind: 'explosion_dome',
                x: ent.x,
                y: ent.y - 16,
                color: '#F97316',
                life: 18,
                maxLife: 18,
              });
              playBlackFlash();
              if (Math.hypot(enemySt.x - ent.x, enemySt.y - 45 - ent.y) < 110) {
                applyDamage(ownerSt, enemySt, 58, 7, -9.5, '诡计手雷!!', true);
              }
            }
          } else if (ent.kind === 'gravity_field') {
            if (Math.abs(enemySt.x - ent.x) < ent.radius && frame % 20 === 0) {
              enemySt.vy = -8.5;
              applyDamage(ownerSt, enemySt, 22, 2, -7.5, '重力失衡!!', false);
            }
          } else if (ent.kind === 'hover_knife') {
            if (ent.life <= 0) {
              const ang = ent.angle ?? 0;
              projectiles.push({
                id: entityIdSeq++,
                owner: ent.owner,
                style: 'knife',
                x: ent.x,
                y: ent.y,
                vx: Math.cos(ang) * 16,
                vy: Math.sin(ang) * 16,
                radius: 12,
                damage: 24,
                color: '#F8FAFC',
                glow: '#FACC15',
                life: 44,
                maxLife: 44,
                angle: ang,
              });
            }
          } else if (ent.kind === 'life_tree') {
            // 乔鲁诺生命树：靠近自己缓慢回血；敌人贴近受到反伤！
            if (frame % 45 === 0 && Math.abs(ownerSt.x - ent.x) < 90) {
              healFighter(ownerSt, 12);
            }
            if (frame % 26 === 0 && Math.abs(enemySt.x - ent.x) < ent.radius + 16) {
              applyDamage(ownerSt, enemySt, 24, 5, -4, '生命反伤!!', false);
            }
          }
        }
        fieldEntities = fieldEntities.filter((ent) => ent.life > 0 && (ent.hp === undefined || ent.hp > 0));

        // DIO 压路机
        if (roadRoller) {
          roadRoller.timer--;
          if (!roadRoller.impacted) {
            roadRoller.vy += 1.75;
            roadRoller.y += roadRoller.vy;
            if (roadRoller.y >= GROUND_Y - 52) {
              roadRoller.y = GROUND_Y - 52;
              roadRoller.impacted = true;
              const attacker = roadRoller.owner === 'p1' ? p1 : p2;
              const defender = roadRoller.owner === 'p1' ? p2 : p1;
              vfxList.push({
                kind: 'explosion_dome',
                x: roadRoller.targetX,
                y: GROUND_Y - 36,
                color: '#FACC15',
                life: 24,
                maxLife: 24,
              });
              spawnBurst(roadRoller.targetX, GROUND_Y - 26, '#FACC15', 36, 12);
              applyDamage(attacker, defender, 255, 12, -10.5, 'ROAD ROLLER DA!!', true, true);
              playDomainShatter();
            }
          } else if (roadRoller.timer % 8 === 0) {
            pushText(
              roadRoller.targetX + (Math.random() - 0.5) * 80,
              GROUND_Y - 115,
              '無駄!!',
              '#FFD23F',
              1.05
            );
            playOraPunch(roadRoller.timer);
          }
          if (roadRoller.timer <= 0) roadRoller = null;
        }

        // 弹幕推进 + 岩壁/生命树挡弹幕拦截！
        for (const pr of projectiles) {
          pr.life--;
          const target = pr.owner === 'p1' ? p2 : p1;
          const attacker = pr.owner === 'p1' ? p1 : p2;

          if (pr.style === 'homing_bomb') {
            const dir = target.x >= pr.x ? 1 : -1;
            pr.vx += dir * 0.28;
            pr.vx = Math.max(-5.5, Math.min(5.5, pr.vx));
            pr.x += pr.vx;
            pr.y = GROUND_Y - 12;
          } else {
            pr.x += pr.vx;
            pr.y += pr.vy;
          }

          // 检查是否被对方「仗助岩壁」或「乔鲁诺反伤生命树」挡下！
          const blocker = fieldEntities.find(
            (ent) =>
              ent.owner !== pr.owner &&
              (ent.kind === 'rock_wall' || ent.kind === 'life_tree') &&
              Math.abs(pr.x - ent.x) < ent.radius + 10 &&
              pr.y > GROUND_Y - 96
          );
          if (blocker && !pr.hitDone) {
            pr.life = 0;
            blocker.hp = (blocker.hp ?? 1) - 1;
            spawnBurst(blocker.x, pr.y, blocker.color, 10, 6);
            if (blocker.kind === 'life_tree') {
              // 生命树反弹伤害给攻击者！
              pushText(blocker.x, GROUND_Y - 108, '生命反伤!!', '#FACC15', 1.0);
              applyDamage(target, attacker, 36, 4, -4, '伤害反弹!!', false);
            } else {
              pushText(blocker.x, GROUND_Y - 104, '岩壁格挡!', '#F472B6', 0.9);
            }
            continue;
          }

          const hitDist = Math.hypot(pr.x - target.x, pr.y - (target.y - 48));
          if (hitDist < pr.radius + 26 && !pr.hitDone) {
            if (pr.style === 'homing_bomb') {
              vfxList.push({
                kind: 'explosion_dome',
                x: pr.x,
                y: pr.y - 16,
                color: '#EF4444',
                life: 20,
                maxLife: 20,
              });
            }
            applyDamage(
              attacker,
              target,
              pr.damage,
              pr.style === 'homing_bomb' ? 11.5 : 4.2,
              pr.style === 'homing_bomb' ? -9.5 : -2.2,
              pr.style === 'homing_bomb' ? 'コッチヲ見ロ!!' : attacker.fighter.sfx,
              pr.style === 'homing_bomb' ||
                pr.style === 'star_finger' ||
                pr.style === 'hamon_wave' ||
                pr.style === 'eye_beam',
              pr.style === 'star_finger' // 承太郎流星指刺强制破防！
            );
            if (!pr.piercing) pr.life = 0;
            else pr.hitDone = true;
          }
        }
        projectiles = projectiles.filter(
          (pr) => pr.life > 0 && pr.x > -90 && pr.x < CANVAS_W + 90
        );

        for (const fx of vfxList) fx.life--;
        vfxList = vfxList.filter((fx) => fx.life > 0);

        for (const pt of particles) {
          pt.life--;
          pt.x += pt.vx;
          pt.y += pt.vy;
          if (pt.shape === 'ring') pt.size += 5.8;
          else pt.vy += 0.22;
        }
        particles = particles.filter((pt) => pt.life > 0);

        for (const s of sfxs) {
          s.life--;
          s.y += s.vy;
        }
        sfxs = sfxs.filter((s) => s.life > 0);

        for (const a of afterimages) a.life--;
        afterimages = afterimages.filter((a) => a.life > 0);
      }

      if (frame % 8 === 0) {
        setHudSnapshot({
          p1Meter: Math.floor(p1.meter),
          p1Hp: Math.ceil((p1.hp / p1.fighter.maxHp) * 100),
          p2Hp: Math.ceil((p2.hp / p2.fighter.maxHp) * 100),
        });
      }

      // ==================== 绘制整帧 ====================
      ctx.save();
      if (shakeMag > 0.4) {
        ctx.translate(
          (Math.random() - 0.5) * shakeMag,
          (Math.random() - 0.5) * shakeMag
        );
        shakeMag *= 0.8;
      } else {
        shakeMag = 0;
      }

      drawArenaStage(ctx, stage, frame, timeStopTimer > 0, timeEraseTimer > 0);
      if (gameMode === 'smash') {
        drawSmashPlatforms(ctx);
        drawSmashBall(ctx, smashBall, frame);
      }

      // 战场独立实体（火墙/岩壁/生命树/气泡雷/手雷/反重力场/悬停飞刀）
      for (const ent of fieldEntities) {
        drawFieldEntity(ctx, ent, frame);
      }

      // 残影（优先使用四姿态精灵图冲刺动作残影！）
      for (const a of afterimages) {
        const sheet = a.portraitUrl?.includes('/sheets/')
          ? getFighterActionSheet(a.portraitUrl)
          : null;
        const b = !sheet && a.portraitUrl ? getFighterSprite(a.portraitUrl) : null;
        ctx.save();
        ctx.globalAlpha = (a.life / a.maxLife) * 0.44;
        ctx.translate(a.x, a.y);
        ctx.scale(a.facing, 1);
        if (sheet && sheet.ready) {
          const rf = sheet.poses.run;
          const sh = 146;
          const sw = Math.min(185, sh * rf.aspect);
          ctx.shadowColor = a.color;
          ctx.shadowBlur = 16;
          ctx.drawImage(rf.canvas, -sw / 2, -sh, sw, sh);
        } else if (b && b.ready) {
          const sh = 156;
          const sw = Math.min(185, sh * b.aspect);
          ctx.shadowColor = a.color;
          ctx.shadowBlur = 16;
          ctx.drawImage(b.sprite, -sw / 2, -sh, sw, sh);
        } else {
          ctx.fillStyle = a.color;
          ctx.beginPath();
          ctx.moveTo(-16, -64);
          ctx.lineTo(16, -64);
          ctx.lineTo(11, -4);
          ctx.lineTo(-11, -4);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      drawFighterEntity(ctx, p1, frame);
      drawFighterEntity(ctx, p2, frame);

      if (roadRoller) drawRoadRoller(ctx, roadRoller, frame);

      for (const fx of vfxList) drawVfxEffect(ctx, fx);
      for (const pr of projectiles) drawProjectile(ctx, pr, frame);

      for (const pt of particles) {
        ctx.save();
        ctx.globalAlpha = pt.life / pt.maxLife;
        if (pt.shape === 'ring') {
          ctx.strokeStyle = pt.color;
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
          ctx.stroke();
        } else if (pt.shape === 'shard') {
          ctx.translate(pt.x, pt.y);
          ctx.rotate(pt.rot ?? 0);
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.moveTo(pt.size, 0);
          ctx.lineTo(-pt.size * 0.6, -pt.size * 0.5);
          ctx.lineTo(-pt.size * 0.6, pt.size * 0.5);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.fillStyle = pt.color;
          ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
        }
        ctx.restore();
      }

      for (const s of sfxs) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, s.life / 10);
        ctx.translate(s.x, s.y);
        ctx.rotate(s.tilt);
        ctx.font = s.isDamage
          ? `900 ${Math.round(18 * s.scale)}px monospace`
          : `900 ${Math.round(22 * s.scale)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.lineWidth = s.isDamage ? 3 : 4;
        ctx.strokeStyle = '#100914';
        ctx.strokeText(s.text, 0, 0);
        ctx.fillStyle = s.color;
        ctx.fillText(s.text, 0, 0);
        ctx.restore();
      }

      ctx.restore();

      if (gameMode === 'smash') {
        drawSmashHud(ctx, p1, p2, roundTimer, frame);
      } else {
        drawArcadeHud(ctx, p1, p2, roundTimer, frame);
      }

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [open, phase, gameMode, p1Fighter, p2Fighter, stage, aiLevel, matchSeed]);

  if (!open) return null;

  const holdKey = (key: 'left' | 'right' | 'up' | 'down') => ({
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.currentTarget.blur();
      inputRef.current[key] = true;
      if (key === 'up') pendingActionRef.current.jump = 10;
    },
    onPointerUp: () => {
      inputRef.current[key] = false;
    },
    onPointerLeave: () => {
      inputRef.current[key] = false;
    },
    onPointerCancel: () => {
      inputRef.current[key] = false;
    },
  });

  const tapAction =
    (act: 'attack' | 'skill' | 'ultimate' | 'dash' | 'fillMeter') =>
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.currentTarget.blur();
      if (act === 'fillMeter') {
        pendingActionRef.current.fillMeter = true;
      } else {
        pendingActionRef.current[act] = act === 'ultimate' ? 20 : 14;
        if (act === 'dash') pendingActionRef.current.dashDir = 0;
      }
    };

  return (
    <div
      className="fixed inset-0 z-[140] bg-black/84 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="JOJO 替身格斗场"
    >
      <div className="w-full max-w-[1060px] max-h-[95vh] flex flex-col bg-[#160B24] text-white border-[3px] border-[#FFD23F] shadow-[10px_10px_0_#E62958] overflow-hidden">
        {/* ==================== 顶部街机标题栏 ==================== */}
        <div className="px-4 py-2.5 bg-[#0D0618] border-b-2 border-[#FFD23F]/50 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="px-2 py-0.5 bg-[#E62958] text-white font-mono-tech text-[11px] font-black border border-[#FFD23F]">
              {gameMode === 'smash' ? 'SMASH 大乱斗' : 'SF 街霸模式'}
            </span>
            <h2 className="font-jojo text-lg sm:text-xl tracking-wider text-[#FFD23F] truncate">
              JOJO 替身格斗场 · 4姿态动作 × 18人机制
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {phase === 'fight' && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    setMatchResult(null);
                    setGameMode((m) => (m === 'smash' ? 'street_fighter' : 'smash'));
                    setMatchSeed((s) => s + 1);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#FFD23F] hover:bg-white text-[#1A1310] text-xs font-black border-2 border-[#1A1310] cursor-pointer"
                  title="一键切换任天堂大乱斗模式 / 街霸经典血条模式"
                >
                  <span>{gameMode === 'smash' ? '切街霸血条' : '切大乱斗击飞'}</span>
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    setMatchResult(null);
                    setPhase('select');
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#2635A8] hover:bg-[#3B4DD8] text-white text-xs font-black border-2 border-[#FFD23F] cursor-pointer"
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>更换角色</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#E62958] hover:bg-[#FF4274] text-white text-xs font-black border-2 border-[#1A1310] cursor-pointer"
              title="关闭格斗场 (ESC)"
            >
              <X className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">退出</span>
            </button>
          </div>
        </div>

        {/* ==================== PHASE 1：18 人选人 & 专属机制预览 ==================== */}
        {phase === 'select' && (
          <div className="p-3 sm:p-5 overflow-y-auto space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
              {/* P1 卡片 */}
              <div
                onClick={() => setPickingSlot('p1')}
                className={`lg:col-span-5 p-3.5 border-[3px] transition-all cursor-pointer ${
                  pickingSlot === 'p1'
                    ? 'bg-[#24133A] border-[#FFD23F] shadow-[4px_4px_0_#FFD23F]'
                    : 'bg-[#1C0F2E] border-white/20 hover:border-[#FFD23F]/60'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2 py-0.5 bg-[#FFD23F] text-[#1A1310] font-mono-tech text-[11px] font-black">
                    P1 · 我方操控 {pickingSlot === 'p1' ? '（选人中）' : ''}
                  </span>
                  <span className="px-2 py-0.5 bg-white/10 text-[#38BDF8] text-[10px] font-black border border-[#38BDF8]/40">
                    ✦ {p1Fighter.mechanicTag}
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <FighterAvatarCanvas fighter={p1Fighter} size={66} />
                  <div className="min-w-0 flex-1">
                    <div className="text-lg font-black text-white leading-tight truncate">
                      {p1Fighter.name}
                    </div>
                    <div className="text-xs font-bold text-[#FFD23F] truncate">
                      替身：{p1Fighter.standName}
                    </div>
                    <div className="text-[11px] text-white/70 italic mt-0.5 line-clamp-1">
                      {p1Fighter.introQuote}
                    </div>
                  </div>
                </div>
                <div className="mt-2.5 grid grid-cols-2 gap-1.5 text-[11px]">
                  <div className="px-2 py-1.5 bg-black/45 border border-[#0FA3B1]/60">
                    <div className="text-[10px] text-[#38BDF8] font-black truncate">
                      [K] {p1Fighter.skillName}
                    </div>
                    <div className="text-[10px] text-white/75 leading-snug mt-0.5">
                      {p1Fighter.skillDesc}
                    </div>
                  </div>
                  <div className="px-2 py-1.5 bg-black/45 border border-[#FFD23F]/70">
                    <div className="text-[10px] text-[#FFD23F] font-black truncate">
                      [L] {p1Fighter.ultimateName}
                    </div>
                    <div className="text-[10px] text-white/75 leading-snug mt-0.5">
                      {p1Fighter.ultimateDesc}
                    </div>
                  </div>
                </div>
              </div>

              {/* 中央开战控制台 */}
              <div className="lg:col-span-2 flex flex-col justify-between gap-2 bg-[#0F071C] p-3 border-2 border-white/15">
                <div className="text-center">
                  <div className="font-jojo text-3xl text-[#E62958] tracking-widest leading-none">
                    VS
                  </div>
                  <div className="text-[10px] text-white/60 mt-1">
                    点击左右卡切换选人
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="text-[10px] font-mono-tech text-white/60 text-center">格斗规则</div>
                  <div className="grid grid-cols-2 gap-1">
                    <button
                      type="button"
                      onClick={() => setGameMode('smash')}
                      className={`py-1 text-[10px] font-black border cursor-pointer ${
                        gameMode === 'smash'
                          ? 'bg-[#E62958] text-white border-[#FFD23F]'
                          : 'bg-white/5 text-white/75 border-white/15 hover:bg-white/15'
                      }`}
                      title="浮空跳台 + % 百分比击飞出界 + 3条命 + 乱斗球"
                    >
                      💥 大乱斗
                    </button>
                    <button
                      type="button"
                      onClick={() => setGameMode('street_fighter')}
                      className={`py-1 text-[10px] font-black border cursor-pointer ${
                        gameMode === 'street_fighter'
                          ? 'bg-[#0FA3B1] text-white border-[#FFD23F]'
                          : 'bg-white/5 text-white/75 border-white/15 hover:bg-white/15'
                      }`}
                      title="经典 1v1 血条 KO + 升龙拳/扫堂腿连招"
                    >
                      ⚔️ 街霸
                    </button>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="text-[10px] font-mono-tech text-white/60 text-center">对手难度</div>
                  <div className="grid grid-cols-3 gap-1">
                    {(
                      [
                        { id: 'dummy', label: '木桩' },
                        { id: 'normal', label: '标准' },
                        { id: 'master', label: '大师' },
                      ] as { id: AiLevel; label: string }[]
                    ).map((lv) => (
                      <button
                        key={lv.id}
                        type="button"
                        onClick={() => setAiLevel(lv.id)}
                        className={`py-1 text-[10px] font-black border cursor-pointer ${
                          aiLevel === lv.id
                            ? 'bg-[#FFD23F] text-[#1A1310] border-[#FFD23F]'
                            : 'bg-white/5 text-white/75 border-white/15 hover:bg-white/15'
                        }`}
                      >
                        {lv.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <button
                    type="button"
                    onClick={handleRandomMatch}
                    className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/25 cursor-pointer"
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                    <span>随机宿命对决</span>
                  </button>
                  <button
                    type="button"
                    onClick={startFight}
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 bg-[#E62958] hover:bg-[#FF3B6B] text-white font-black text-sm border-2 border-[#FFD23F] shadow-[4px_4px_0_#FFD23F] active:translate-y-0.5 transition-all cursor-pointer"
                  >
                    <Swords className="w-4 h-4" />
                    <span>开始格斗!!</span>
                  </button>
                </div>
              </div>

              {/* P2 卡片 */}
              <div
                onClick={() => setPickingSlot('p2')}
                className={`lg:col-span-5 p-3.5 border-[3px] transition-all cursor-pointer ${
                  pickingSlot === 'p2'
                    ? 'bg-[#2E1128] border-[#E62958] shadow-[4px_4px_0_#E62958]'
                    : 'bg-[#1C0F2E] border-white/20 hover:border-[#E62958]/60'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2 py-0.5 bg-[#E62958] text-white font-mono-tech text-[11px] font-black">
                    P2 · 电脑对手 {pickingSlot === 'p2' ? '（选人中）' : ''}
                  </span>
                  <span className="px-2 py-0.5 bg-white/10 text-[#FDA4AF] text-[10px] font-black border border-[#E62958]/50">
                    ✦ {p2Fighter.mechanicTag}
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <FighterAvatarCanvas fighter={p2Fighter} size={66} />
                  <div className="min-w-0 flex-1">
                    <div className="text-lg font-black text-white leading-tight truncate">
                      {p2Fighter.name}
                    </div>
                    <div className="text-xs font-bold text-[#FDA4AF] truncate">
                      替身：{p2Fighter.standName}
                    </div>
                    <div className="text-[11px] text-white/70 italic mt-0.5 line-clamp-1">
                      {p2Fighter.introQuote}
                    </div>
                  </div>
                </div>
                <div className="mt-2.5 grid grid-cols-2 gap-1.5 text-[11px]">
                  <div className="px-2 py-1.5 bg-black/45 border border-[#0FA3B1]/60">
                    <div className="text-[10px] text-[#38BDF8] font-black truncate">
                      [K] {p2Fighter.skillName}
                    </div>
                    <div className="text-[10px] text-white/75 leading-snug mt-0.5">
                      {p2Fighter.skillDesc}
                    </div>
                  </div>
                  <div className="px-2 py-1.5 bg-black/45 border border-[#E62958]/70">
                    <div className="text-[10px] text-[#FDA4AF] font-black truncate">
                      [L] {p2Fighter.ultimateName}
                    </div>
                    <div className="text-[10px] text-white/75 leading-snug mt-0.5">
                      {p2Fighter.ultimateDesc}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 筛选栏 */}
            <div className="flex flex-wrap items-center justify-between gap-2 bg-[#0F071C] px-3 py-2 border border-white/15">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPartFilter('all')}
                  className={`px-2.5 py-1 text-xs font-black border cursor-pointer ${
                    partFilter === 'all'
                      ? 'bg-[#FFD23F] text-[#1A1310] border-[#FFD23F]'
                      : 'bg-white/5 text-white/80 border-white/15 hover:bg-white/15'
                  }`}
                >
                  全部 18 人
                </button>
                {[1, 2, 3, 4, 5, 6].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPartFilter(p)}
                    className={`px-2 py-1 text-xs font-black border cursor-pointer ${
                      partFilter === p
                        ? 'bg-[#0FA3B1] text-white border-[#FFD23F]'
                        : 'bg-white/5 text-white/75 border-white/15 hover:bg-white/15'
                    }`}
                  >
                    第{p}部
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'all', label: '全阵营' },
                    { id: 'jojo', label: 'JOJO主角' },
                    { id: 'ally', label: '核心配角' },
                    { id: 'villain', label: '大反派' },
                  ] as { id: FighterRole | 'all'; label: string }[]
                ).map((rf) => (
                  <button
                    key={rf.id}
                    type="button"
                    onClick={() => setRoleFilter(rf.id)}
                    className={`px-2 py-1 text-[11px] font-bold border cursor-pointer ${
                      roleFilter === rf.id
                        ? 'bg-[#E62958] text-white border-[#FFD23F]'
                        : 'bg-white/5 text-white/75 border-white/15 hover:bg-white/15'
                    }`}
                  >
                    {rf.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 18 位角色矩阵（含专属机制微标！） */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
              {filteredRoster.map((f) => {
                const isP1 = f.id === p1Id;
                const isP2 = f.id === p2Id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      playTabSwitch();
                      if (pickingSlot === 'p1') setP1Id(f.id);
                      else setP2Id(f.id);
                    }}
                    className={`relative text-left p-2 border-2 transition-all cursor-pointer ${
                      isP1 && isP2
                        ? 'bg-[#2C1647] border-[#FFD23F] ring-2 ring-[#E62958]'
                        : isP1
                        ? 'bg-[#2C1A42] border-[#FFD23F] shadow-[3px_3px_0_#FFD23F]'
                        : isP2
                        ? 'bg-[#351328] border-[#E62958] shadow-[3px_3px_0_#E62958]'
                        : 'bg-[#1D1030] border-white/15 hover:border-[#FFD23F]/70 hover:-translate-y-0.5'
                    }`}
                  >
                    <div className="absolute top-1.5 right-1.5 flex gap-1">
                      {isP1 && (
                        <span className="px-1.5 py-0.5 bg-[#FFD23F] text-[#1A1310] font-mono-tech text-[9px] font-black">
                          P1
                        </span>
                      )}
                      {isP2 && (
                        <span className="px-1.5 py-0.5 bg-[#E62958] text-white font-mono-tech text-[9px] font-black">
                          P2
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <FighterAvatarCanvas fighter={f} size={46} />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1">
                          <span className="text-[9px] font-mono-tech text-white/60">
                            {f.partLabel}
                          </span>
                          <span
                            className="w-2 h-2 rounded-full inline-block"
                            style={{ backgroundColor: ROLE_META[f.role].bg }}
                          />
                        </div>
                        <div className="text-xs font-black text-white truncate">{f.name}</div>
                        <div className="text-[9px] text-[#38BDF8] font-bold truncate">
                          {f.mechanicTag}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* 舞台选择 */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-black text-white/70">战斗舞台：</span>
                {ARENA_STAGES.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      playTabSwitch();
                      setStage(st.id);
                    }}
                    className={`px-3 py-1.5 text-xs font-black border-2 cursor-pointer ${
                      stage === st.id
                        ? 'bg-[#FFD23F] text-[#1A1310] border-white'
                        : 'bg-white/5 text-white/80 border-white/20 hover:bg-white/15'
                    }`}
                  >
                    {st.name}
                  </button>
                ))}
              </div>
              <div className="text-[11px] text-white/75 font-mono-tech">
                支持 <strong className="text-[#FFD23F]">J→J→J→K→L 取消连招</strong> ·{' '}
                <strong className="text-[#38BDF8]">双击 A/D 或 Space 闪避</strong> ·{' '}
                <strong className="text-[#FFD23F]">瞬间按 S 零伤弹反</strong>
              </div>
            </div>
          </div>
        )}

        {/* ==================== PHASE 2：60fps 实时格斗竞技场 ==================== */}
        {phase === 'fight' && (
          <div className="p-2.5 sm:p-4 flex flex-col items-center gap-2.5 overflow-y-auto">
            <div className="relative w-full max-w-[960px] aspect-[960/460] border-[3px] border-[#FFD23F] bg-black overflow-hidden select-none">
              <canvas ref={canvasRef} className="w-full h-full block touch-none" />

              {matchResult && (
                <div className="absolute inset-0 bg-black/78 backdrop-blur-xs flex items-center justify-center p-4">
                  <div className="max-w-md w-full bg-[#1C0E30] border-[3px] border-[#FFD23F] shadow-[8px_8px_0_#E62958] p-5 text-center space-y-3">
                    <div className="font-mono-tech text-xs font-black tracking-[0.25em] text-[#FFD23F]">
                      {matchResult.winner === 'p1'
                        ? '★ VICTORY · RETIRED!! ★'
                        : matchResult.winner === 'p2'
                        ? 'DEFEAT · 再起不能'
                        : 'DRAW GAME'}
                    </div>
                    <div className="flex items-center justify-center gap-3">
                      <FighterAvatarCanvas fighter={matchResult.winnerFighter} size={64} />
                      <div className="text-left">
                        <div className="text-xl font-black text-white">
                          {matchResult.winnerFighter.name} 胜出！
                        </div>
                        <div className="text-xs text-[#FFD23F] font-bold">
                          {matchResult.winnerFighter.standName}
                        </div>
                      </div>
                    </div>
                    <p className="text-xs italic text-white/80">
                      {matchResult.winnerFighter.introQuote}
                    </p>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="p-2 bg-black/40 border border-white/15">
                        <div className="text-[10px] text-white/55">我方最高连击</div>
                        <div className="text-base font-black text-[#FFD23F]">
                          {matchResult.maxCombo} HIT
                        </div>
                      </div>
                      <div className="p-2 bg-black/40 border border-white/15">
                        <div className="text-[10px] text-white/55">累计造成伤害</div>
                        <div className="text-base font-black text-[#38BDF8]">
                          {matchResult.damageDealt}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-center gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={startFight}
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#E62958] hover:bg-[#FF4274] text-white font-black text-xs border-2 border-[#FFD23F] cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>再战一局</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMatchResult(null);
                          setPhase('select');
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#FFD23F] hover:bg-white text-[#1A1310] font-black text-xs border-2 border-[#1A1310] cursor-pointer"
                      >
                        <Users className="w-3.5 h-3.5" />
                        <span>换人重选</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 街机实体控制条 */}
            <div className="w-full max-w-[960px] flex flex-wrap items-center justify-between gap-2 bg-[#0E071B] p-2.5 border-2 border-white/20 select-none">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  {...holdKey('left')}
                  className="px-3 py-2 bg-white/10 active:bg-[#FFD23F] active:text-[#1A1310] text-xs font-black border border-white/25 cursor-pointer"
                >
                  ◀ A
                </button>
                <button
                  type="button"
                  {...holdKey('right')}
                  className="px-3 py-2 bg-white/10 active:bg-[#FFD23F] active:text-[#1A1310] text-xs font-black border border-white/25 cursor-pointer"
                >
                  D ▶
                </button>
                <button
                  type="button"
                  {...holdKey('up')}
                  className="px-3 py-2 bg-white/10 active:bg-[#FFD23F] active:text-[#1A1310] text-xs font-black border border-white/25 cursor-pointer"
                >
                  ▲ 跳 W
                </button>
                <button
                  type="button"
                  {...holdKey('down')}
                  className="px-3 py-2 bg-white/10 active:bg-[#38BDF8] active:text-[#1A1310] text-xs font-black border border-white/25 cursor-pointer"
                >
                  🛡 弹反/防 S
                </button>
                <button
                  type="button"
                  onClick={tapAction('dash')}
                  className="px-2.5 py-2 bg-white/10 hover:bg-white/20 text-xs font-black border border-white/25 cursor-pointer"
                >
                  ⚡ 闪避 Space
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={tapAction('attack')}
                  className="inline-flex items-center gap-1 px-3 py-2 bg-[#2635A8] hover:bg-[#3B4DD8] text-white text-xs font-black border-2 border-white/70 cursor-pointer"
                >
                  <Swords className="w-3.5 h-3.5" />
                  <span>[J] {p1Fighter.normalName}</span>
                </button>
                <button
                  type="button"
                  onClick={tapAction('skill')}
                  disabled={hudSnapshot.p1Meter < 30 && p1Fighter.id !== 'kira'}
                  className={`inline-flex items-center gap-1 px-3 py-2 text-xs font-black border-2 transition-all cursor-pointer ${
                    hudSnapshot.p1Meter >= 30 || p1Fighter.id === 'kira'
                      ? 'bg-[#0FA3B1] hover:bg-[#19BFD0] text-white border-[#FFD23F]'
                      : 'bg-white/5 text-white/40 border-white/15 cursor-not-allowed'
                  }`}
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>[K] {p1Fighter.skillName}</span>
                </button>
                <button
                  type="button"
                  onClick={tapAction('ultimate')}
                  disabled={hudSnapshot.p1Meter < 100}
                  className={`inline-flex items-center gap-1 px-3.5 py-2 text-xs font-black border-2 transition-all cursor-pointer ${
                    hudSnapshot.p1Meter >= 100
                      ? 'bg-[#E62958] hover:bg-[#FF3B6B] text-white border-[#FFD23F] shadow-[0_0_16px_rgba(255,210,63,0.75)] animate-pulse'
                      : 'bg-white/5 text-white/40 border-white/15 cursor-not-allowed'
                  }`}
                >
                  <Flame className="w-3.5 h-3.5" />
                  <span>[L] {p1Fighter.ultimateName}</span>
                </button>

                <button
                  type="button"
                  onClick={tapAction('fillMeter')}
                  className="inline-flex items-center gap-1 px-2.5 py-2 bg-[#FFD23F] hover:bg-white text-[#1A1310] text-xs font-black border-2 border-[#1A1310] cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>满气</span>
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    startFight();
                  }}
                  className="p-2 bg-white/10 hover:bg-white/20 text-white border border-white/25 cursor-pointer"
                  title="重新开始本局"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* 当前角色专属机制 + 街霸/大乱斗方向搓招速查条 */}
            <div className="w-full max-w-[960px] flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-tech text-white/80 bg-white/5 px-3 py-1.5 border border-white/15">
              <span>
                <strong className="text-[#FFD23F]">搓招：</strong>W+J 升龙拳 · S+J 下扫堂 · 跳+J 凌空踢 · 连按W 二段跳 · A/D 自由转向
              </span>
              <span>
                <strong className="text-[#38BDF8]">[K]</strong> {p1Fighter.skillDesc} ｜{' '}
                <strong className="text-[#FFD23F]">[L]</strong> {p1Fighter.ultimateDesc}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
