import React, { useEffect, useRef } from 'react';
import { playWaterSlash } from '../../utils/sound';

export type PointerWorldMode = 'jojo' | 'jjk' | 'kimetsu';
export type KimetsuElement = 'tanjiro' | 'rengoku' | 'giyu' | 'zenitsu' | 'shinobu';

interface WorldPointerVfxProps {
  world: PointerWorldMode;
  /** 鬼灭之刃当前所选剑士元素（决定刀光轨迹配色） */
  kimetsuElement?: KimetsuElement;
  /** 鬼灭之刃「拔刀试斩模式」开启时，刷出可一刀劈开的线上 Bug 恶鬼 */
  slashArenaActive?: boolean;
  /** 斩杀恶鬼时的回调 */
  onDemonSliced?: (demonLabel: string) => void;
  /** 咒术回战是否处于秤金次绿焰状态 */
  jjkAccent?: 'blue' | 'crimson' | 'emerald' | 'teal' | 'violet';
}

const JOJO_SFX = ['オラ!!', 'ドドド', 'ゴゴゴ', 'WRYYY', '無駄!!', 'メメタァ!'];
const BUG_DEMONS = [
  'P99毛刺鬼',
  '内存泄漏鬼',
  '跨Pod串话鬼',
  '冷启动超时鬼',
  '缓存雪崩鬼',
  '死锁血鬼',
];

interface TrailPt {
  x: number;
  y: number;
  age: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

interface JojoStamp {
  x: number;
  y: number;
  text: string;
  rot: number;
  age: number;
  color: string;
}

interface JjkCrack {
  x: number;
  y: number;
  age: number;
  bolts: Array<{ pts: Array<[number, number]> }>;
}

interface DemonTarget {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  label: string;
  sliced: boolean;
  sliceAge: number;
  sliceAngle: number;
}

/**
 * 三大动漫次元专属鼠标/触屏交互特效层（塞尔达已有独立的 MasterSwordCursor）：
 * - JOJO：乔斯达金星光环 + 点击炸出荒木线漫画拟声词贴纸（オラ!! / ドドド / ゴゴゴ）
 * - 咒术回战：跟随指针升腾的幽蓝/猩红/翡翠咒力暗焰 + 点击局部黑闪空间裂纹
 * - 鬼灭之刃：随人物切换的日轮刀浮世绘水墨/烈焰/雷电/紫蝶尾迹 + 开启「拔刀试斩」后可划屏把线上 Bug 恶鬼一刀劈两半！
 */
export const WorldPointerVfx: React.FC<WorldPointerVfxProps> = ({
  world,
  kimetsuElement = 'tanjiro',
  slashArenaActive = false,
  onDemonSliced,
  jjkAccent = 'blue',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onDemonSlicedRef = useRef(onDemonSliced);
  onDemonSlicedRef.current = onDemonSliced;

  const elementRef = useRef(kimetsuElement);
  elementRef.current = kimetsuElement;

  const slashActiveRef = useRef(slashArenaActive);
  slashActiveRef.current = slashArenaActive;

  const jjkAccentRef = useRef(jjkAccent);
  jjkAccentRef.current = jjkAccent;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const onResize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    const trail: TrailPt[] = [];
    const sparks: Spark[] = [];
    const jojoStamps: JojoStamp[] = [];
    const jjkCracks: JjkCrack[] = [];
    const demons: DemonTarget[] = [];

    let mouseX = -200;
    let mouseY = -200;
    let prevX = -200;
    let prevY = -200;
    let pointerDown = false;
    let nextDemonId = 1;
    let spawnCooldown = 0;

    const getKimetsuPalette = () => {
      switch (elementRef.current) {
        case 'tanjiro':
          return { core: '#FFF7D6', mid: '#F97316', outer: '#DC2626', ink: '#140402' };
        case 'rengoku':
          return { core: '#FEF08A', mid: '#EF4444', outer: '#B91C1C', ink: '#1A0503' };
        case 'giyu':
          return { core: '#E0F7FF', mid: '#38BDF8', outer: '#0369A1', ink: '#061529' };
        case 'zenitsu':
          return { core: '#FFFFFF', mid: '#FACC15', outer: '#38BDF8', ink: '#1A1404' };
        case 'shinobu':
          return { core: '#F5D0FE', mid: '#C084FC', outer: '#2DD4BF', ink: '#180826' };
      }
    };

    const getJjkColor = () => {
      switch (jjkAccentRef.current) {
        case 'crimson':
          return { a: '#FF1E42', b: '#FCA5A5' };
        case 'emerald':
          return { a: '#10B981', b: '#FDE047' };
        case 'teal':
          return { a: '#2DD4BF', b: '#0F766E' };
        case 'violet':
          return { a: '#A855F7', b: '#38BDF8' };
        default:
          return { a: '#38BDF8', b: '#A855F7' };
      }
    };

    const spawnJjkCrack = (cx: number, cy: number) => {
      const bolts: Array<{ pts: Array<[number, number]> }> = [];
      for (let b = 0; b < 5; b++) {
        const ang = (b / 5) * Math.PI * 2 + Math.random() * 0.7;
        const len = 34 + Math.random() * 48;
        const pts: Array<[number, number]> = [[cx, cy]];
        for (let s = 1; s <= 4; s++) {
          const t = s / 4;
          const jitter = (Math.random() - 0.5) * 22;
          pts.push([
            cx + Math.cos(ang) * len * t + Math.cos(ang + Math.PI / 2) * jitter,
            cy + Math.sin(ang) * len * t + Math.sin(ang + Math.PI / 2) * jitter,
          ]);
        }
        bolts.push({ pts });
      }
      jjkCracks.push({ x: cx, y: cy, age: 0, bolts });
      for (let i = 0; i < 16; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 2 + Math.random() * 5.5;
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          life: 0,
          maxLife: 22 + Math.random() * 16,
          size: 2 + Math.random() * 2.5,
          color: i % 3 === 0 ? '#FFFFFF' : '#FF1E42',
        });
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      prevX = mouseX < 0 ? e.clientX : mouseX;
      prevY = mouseY < 0 ? e.clientY : mouseY;
      mouseX = e.clientX;
      mouseY = e.clientY;

      const dist = Math.hypot(mouseX - prevX, mouseY - prevY);
      if (dist > 1.5) {
        trail.push({ x: mouseX, y: mouseY, age: 0 });
        if (trail.length > 26) trail.shift();
      }

      // 咒术回战：连续飘升的暗蓝/翡翠/猩红咒力火苗
      if (world === 'jjk' && dist > 3) {
        const jc = getJjkColor();
        for (let i = 0; i < 2; i++) {
          sparks.push({
            x: mouseX + (Math.random() - 0.5) * 10,
            y: mouseY + (Math.random() - 0.5) * 10,
            vx: (Math.random() - 0.5) * 1.1,
            vy: -(1.2 + Math.random() * 2.2),
            life: 0,
            maxLife: 22 + Math.random() * 14,
            size: 2.5 + Math.random() * 3.5,
            color: Math.random() > 0.4 ? jc.a : jc.b,
          });
        }
      }

      // 鬼灭之刃：挥刀火星 / 紫蝶 + 试斩模式劈砍恶鬼检测
      if (world === 'kimetsu' && dist > 4) {
        const pal = getKimetsuPalette();
        sparks.push({
          x: mouseX + (Math.random() - 0.5) * 8,
          y: mouseY + (Math.random() - 0.5) * 8,
          vx: (mouseX - prevX) * 0.14 + (Math.random() - 0.5) * 1.4,
          vy: (mouseY - prevY) * 0.14 - 0.8 + (Math.random() - 0.5) * 1.4,
          life: 0,
          maxLife: 20 + Math.random() * 16,
          size: 2 + Math.random() * 3,
          color: Math.random() > 0.35 ? pal.mid : pal.core,
        });

        // 鬼灭拔刀试斩模式：鼠标/触屏高速划过恶鬼即一刀两断！
        if (slashActiveRef.current && (pointerDown || dist > 12)) {
          const sliceAng = Math.atan2(mouseY - prevY, mouseX - prevX);
          for (const d of demons) {
            if (d.sliced) continue;
            const dToLine = Math.hypot(d.x - mouseX, d.y - mouseY);
            if (dToLine < d.r + 18) {
              d.sliced = true;
              d.sliceAge = 0;
              d.sliceAngle = sliceAng;
              playWaterSlash();
              onDemonSlicedRef.current?.(d.label);
              for (let k = 0; k < 22; k++) {
                const a = Math.random() * Math.PI * 2;
                const sp = 2.5 + Math.random() * 6;
                sparks.push({
                  x: d.x,
                  y: d.y,
                  vx: Math.cos(a) * sp,
                  vy: Math.sin(a) * sp,
                  life: 0,
                  maxLife: 28 + Math.random() * 16,
                  size: 2.2 + Math.random() * 3.5,
                  color: k % 2 === 0 ? pal.core : pal.mid,
                });
              }
            }
          }
        }
      }

      // JOJO：金星星尘尾迹
      if (world === 'jojo' && dist > 6) {
        sparks.push({
          x: mouseX + (Math.random() - 0.5) * 8,
          y: mouseY + (Math.random() - 0.5) * 8,
          vx: (Math.random() - 0.5) * 1.2,
          vy: -(0.6 + Math.random() * 1.4),
          life: 0,
          maxLife: 18 + Math.random() * 12,
          size: 2 + Math.random() * 2.4,
          color: Math.random() > 0.4 ? '#FFD23F' : '#E62958',
        });
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDown = true;
      mouseX = e.clientX;
      mouseY = e.clientY;

      if (world === 'jojo') {
        const text = JOJO_SFX[Math.floor(Math.random() * JOJO_SFX.length)];
        const colors = ['#FFD23F', '#E62958', '#00F0FF', '#A855F7'];
        jojoStamps.push({
          x: e.clientX,
          y: e.clientY,
          text,
          rot: (Math.random() - 0.5) * 0.48,
          age: 0,
          color: colors[Math.floor(Math.random() * colors.length)],
        });
      } else if (world === 'jjk') {
        spawnJjkCrack(e.clientX, e.clientY);
      } else if (world === 'kimetsu') {
        const pal = getKimetsuPalette();
        for (let i = 0; i < 14; i++) {
          const a = Math.random() * Math.PI * 2;
          const sp = 2 + Math.random() * 5;
          sparks.push({
            x: e.clientX,
            y: e.clientY,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp,
            life: 0,
            maxLife: 20 + Math.random() * 14,
            size: 2 + Math.random() * 2.5,
            color: i % 2 === 0 ? pal.core : pal.mid,
          });
        }
      }
    };

    const onPointerUp = () => {
      pointerDown = false;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });

    let animId = 0;
    const render = () => {
      ctx.clearRect(0, 0, w, h);

      // 1. 轨迹丝带渲染（JOJO 漫画金红带 / 咒术苍紫光带 / 鬼灭浮世绘墨边刀光）
      for (let i = trail.length - 1; i >= 0; i--) {
        trail[i].age += 1;
        if (trail[i].age > 18) trail.splice(i, 1);
      }

      if (trail.length > 2) {
        if (world === 'kimetsu') {
          const pal = getKimetsuPalette();
          const thickness = slashActiveRef.current ? 15 : 8;
          // 浮世绘黑墨外轮廓
          ctx.save();
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          for (let i = 1; i < trail.length; i++) {
            const p0 = trail[i - 1];
            const p1 = trail[i];
            const ratio = i / trail.length;
            const alpha = (1 - p1.age / 18) * ratio;

            ctx.strokeStyle = pal.ink;
            ctx.globalAlpha = alpha * 0.85;
            ctx.lineWidth = thickness * ratio + 4;
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.stroke();

            ctx.strokeStyle = pal.mid;
            ctx.globalAlpha = alpha * 0.9;
            ctx.lineWidth = thickness * ratio;
            ctx.shadowBlur = 14;
            ctx.shadowColor = pal.mid;
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.stroke();

            ctx.strokeStyle = pal.core;
            ctx.globalAlpha = alpha;
            ctx.lineWidth = Math.max(1.5, thickness * ratio * 0.38);
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.stroke();
          }
          ctx.restore();
        } else if (world === 'jjk') {
          const jc = getJjkColor();
          ctx.save();
          ctx.lineCap = 'round';
          for (let i = 1; i < trail.length; i++) {
            const p0 = trail[i - 1];
            const p1 = trail[i];
            const ratio = i / trail.length;
            const alpha = (1 - p1.age / 18) * ratio;
            ctx.strokeStyle = jc.a;
            ctx.globalAlpha = alpha * 0.72;
            ctx.lineWidth = 7 * ratio;
            ctx.shadowBlur = 16;
            ctx.shadowColor = jc.a;
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.stroke();
          }
          ctx.restore();
        } else {
          // JOJO 漫画粗墨边金红丝带
          ctx.save();
          ctx.lineCap = 'round';
          for (let i = 1; i < trail.length; i++) {
            const p0 = trail[i - 1];
            const p1 = trail[i];
            const ratio = i / trail.length;
            const alpha = (1 - p1.age / 18) * ratio;
            ctx.strokeStyle = '#120D0A';
            ctx.globalAlpha = alpha * 0.75;
            ctx.lineWidth = 7 * ratio + 2.5;
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.stroke();

            ctx.strokeStyle = '#FFD23F';
            ctx.globalAlpha = alpha * 0.9;
            ctx.lineWidth = 5.5 * ratio;
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.stroke();
          }
          ctx.restore();
        }
      }

      // 2. 粒子渲染（咒力火苗 / 日轮火星 / 乔斯达星尘）
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life += 1;
        s.x += s.vx;
        s.y += s.vy;
        if (s.life >= s.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        const a = 1 - s.life / s.maxLife;
        ctx.save();
        ctx.globalAlpha = a * 0.9;
        ctx.fillStyle = s.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * a, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 3. JOJO 点击漫画拟声词爆发贴纸
      for (let i = jojoStamps.length - 1; i >= 0; i--) {
        const st = jojoStamps[i];
        st.age += 1;
        if (st.age > 42) {
          jojoStamps.splice(i, 1);
          continue;
        }
        const t = st.age / 42;
        const scale = t < 0.16 ? 0.5 + (t / 0.16) * 0.72 : 1.22 - (t - 0.16) * 0.25;
        const alpha = t > 0.65 ? 1 - (t - 0.65) / 0.35 : 1;

        ctx.save();
        ctx.translate(st.x, st.y - st.age * 0.95);
        ctx.rotate(st.rot);
        ctx.scale(scale, scale);
        ctx.globalAlpha = alpha;
        ctx.font = '900 28px "Noto Sans SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 6;
        ctx.strokeStyle = '#120D0A';
        ctx.strokeText(st.text, 0, 0);
        ctx.fillStyle = st.color;
        ctx.fillText(st.text, 0, 0);
        ctx.restore();
      }

      // 4. 咒术回战 点击局部黑闪空间裂纹（极黑中核 + 猩红电浆）
      for (let i = jjkCracks.length - 1; i >= 0; i--) {
        const ck = jjkCracks[i];
        ck.age += 1;
        if (ck.age > 24) {
          jjkCracks.splice(i, 1);
          continue;
        }
        const a = 1 - ck.age / 24;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (const bolt of ck.bolts) {
          ctx.strokeStyle = '#FF1E42';
          ctx.lineWidth = 5.5 * a;
          ctx.shadowBlur = 18;
          ctx.shadowColor = '#FF1E42';
          ctx.beginPath();
          bolt.pts.forEach(([px, py], idx) => (idx === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
          ctx.stroke();

          ctx.strokeStyle = '#060103';
          ctx.lineWidth = 2.4 * a;
          ctx.shadowBlur = 0;
          ctx.stroke();
        }
        ctx.restore();
      }

      // 5. 鬼灭之刃「拔刀试斩模式」：刷新可一刀两断的线上 Bug 恶鬼
      if (world === 'kimetsu' && slashActiveRef.current) {
        spawnCooldown -= 1;
        if (spawnCooldown <= 0 && demons.filter((d) => !d.sliced).length < 4) {
          spawnCooldown = 68;
          const fromLeft = Math.random() > 0.5;
          demons.push({
            id: nextDemonId++,
            x: fromLeft ? -30 : w + 30,
            y: 120 + Math.random() * Math.max(200, h - 260),
            vx: (fromLeft ? 1 : -1) * (1.2 + Math.random() * 1.4),
            vy: (Math.random() - 0.5) * 0.7,
            r: 34,
            label: BUG_DEMONS[Math.floor(Math.random() * BUG_DEMONS.length)],
            sliced: false,
            sliceAge: 0,
            sliceAngle: 0,
          });
        }
      } else if (demons.length > 0) {
        demons.length = 0;
      }

      for (let i = demons.length - 1; i >= 0; i--) {
        const d = demons[i];
        if (!d.sliced) {
          d.x += d.vx;
          d.y += d.vy;
          if (d.x < -80 || d.x > w + 80) {
            demons.splice(i, 1);
            continue;
          }
          // 绘制漂浮恶鬼封印靶
          ctx.save();
          ctx.translate(d.x, d.y);
          ctx.fillStyle = 'rgba(22, 10, 26, 0.88)';
          ctx.strokeStyle = '#FF2E54';
          ctx.lineWidth = 2.5;
          ctx.shadowBlur = 16;
          ctx.shadowColor = '#FF2E54';
          ctx.beginPath();
          ctx.arc(0, 0, d.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.shadowBlur = 0;
          ctx.fillStyle = '#FFE4E6';
          ctx.font = 'bold 11px "Noto Sans SC", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('惡鬼', 0, -5);
          ctx.fillStyle = '#FDE047';
          ctx.font = 'bold 10px "Noto Sans SC", sans-serif';
          ctx.fillText(d.label, 0, 12);
          ctx.restore();
        } else {
          // 一刀两断分离动画！
          d.sliceAge += 1;
          if (d.sliceAge > 28) {
            demons.splice(i, 1);
            continue;
          }
          const t = d.sliceAge / 28;
          const sep = t * 38;
          const alpha = 1 - t;
          const pal = getKimetsuPalette();

          for (const side of [-1, 1]) {
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.translate(
              d.x + Math.cos(d.sliceAngle + Math.PI / 2) * sep * side,
              d.y + Math.sin(d.sliceAngle + Math.PI / 2) * sep * side
            );
            ctx.rotate(d.sliceAngle);
            ctx.beginPath();
            if (side === -1) ctx.arc(0, 0, d.r, Math.PI, Math.PI * 2);
            else ctx.arc(0, 0, d.r, 0, Math.PI);
            ctx.closePath();
            ctx.fillStyle = 'rgba(30, 10, 24, 0.85)';
            ctx.strokeStyle = pal.core;
            ctx.lineWidth = 2;
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }

          // 斩断金白刀痕
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.strokeStyle = pal.core;
          ctx.lineWidth = 4 * alpha;
          ctx.shadowBlur = 18;
          ctx.shadowColor = pal.mid;
          ctx.beginPath();
          ctx.moveTo(d.x - Math.cos(d.sliceAngle) * 58, d.y - Math.sin(d.sliceAngle) * 58);
          ctx.lineTo(d.x + Math.cos(d.sliceAngle) * 58, d.y + Math.sin(d.sliceAngle) * 58);
          ctx.stroke();
          ctx.restore();
        }
      }

      // 6. 指针环微装饰（不隐藏原生鼠标，确保绝不丢失光标！）
      if (mouseX > 0 && mouseY > 0) {
        ctx.save();
        if (world === 'jojo') {
          ctx.strokeStyle = '#FFD23F';
          ctx.lineWidth = 2;
          ctx.shadowBlur = 10;
          ctx.shadowColor = '#E62958';
          ctx.beginPath();
          ctx.arc(mouseX, mouseY, 12, 0, Math.PI * 2);
          ctx.stroke();
        } else if (world === 'jjk') {
          const jc = getJjkColor();
          ctx.strokeStyle = jc.a;
          ctx.lineWidth = 1.8;
          ctx.shadowBlur = 14;
          ctx.shadowColor = jc.a;
          ctx.beginPath();
          ctx.arc(mouseX, mouseY, 11, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          const pal = getKimetsuPalette();
          ctx.strokeStyle = pal.core;
          ctx.lineWidth = slashActiveRef.current ? 2.5 : 1.5;
          ctx.shadowBlur = 12;
          ctx.shadowColor = pal.mid;
          ctx.beginPath();
          ctx.arc(mouseX, mouseY, slashActiveRef.current ? 15 : 10, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }

      animId = window.requestAnimationFrame(render);
    };

    animId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [world]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-[180] pointer-events-none"
      aria-hidden="true"
    />
  );
};
