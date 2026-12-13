import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

export type JjkVfxType = 'domain' | 'blackflash' | 'purple' | null;

interface JujutsuCursedVfxProps {
  type: JjkVfxType;
  onComplete: () => void;
}

/** 递归分形黑闪（黑核 + 猩红电浆边缘，还原 MAPPA 手绘粗墨闪电质感） */
function drawBlackFlashBranch(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  disp: number,
  depth: number,
  width: number
) {
  if (depth === 0) {
    ctx.save();
    ctx.lineCap = 'round';
    // 外层猩红咒力电浆
    ctx.strokeStyle = '#FF1E42';
    ctx.lineWidth = width * 2.5;
    ctx.shadowBlur = 24;
    ctx.shadowColor = '#FF1E42';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    // 极黑中核（黑闪最核心视觉标识！）
    ctx.strokeStyle = '#060103';
    ctx.lineWidth = width * 1.05;
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
    return;
  }

  const mx = (x1 + x2) / 2 + (Math.random() - 0.5) * disp;
  const my = (y1 + y2) / 2 + (Math.random() - 0.5) * disp;
  drawBlackFlashBranch(ctx, x1, y1, mx, my, disp * 0.58, depth - 1, width);
  drawBlackFlashBranch(ctx, mx, my, x2, y2, disp * 0.58, depth - 1, width);

  if (depth >= 2 && Math.random() > 0.4) {
    const bx = mx + (Math.random() - 0.5) * disp * 2.2;
    const by = my + (Math.random() - 0.5) * disp * 2.2;
    drawBlackFlashBranch(ctx, mx, my, bx, by, disp * 0.45, depth - 2, width * 0.55);
  }
}

/**
 * MAPPA 剧场版级《咒术回战》Canvas 特效引擎：
 * 1. 领域展开 · 无量空处：黑帐垂落 → 六眼苍蓝虹膜聚焦 → 320 颗弯曲星海 + 多层旋转吸积盘白黑洞视界 + 无限信息碎片
 * 2. 黑闪（BLACK FLASH）：3 帧黑白高反差冲击帧（Impact Frames）+ 空间蛛网碎裂纹 + 分形黑核猩红闪电 + 180 颗咒力火星
 * 3. 虚式「茈」（HOLLOW PURPLE）：苍蓝引力内吸漩涡 × 赫红斥力爆炎对撞 → 黑核炽紫湮灭冲击波
 */
export const JujutsuCursedVfx: React.FC<JujutsuCursedVfxProps> = ({
  type,
  onComplete,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!type) return;

    const start = performance.now();
    const duration = type === 'blackflash' ? 1150 : type === 'purple' ? 2150 : 2500;
    let animId = 0;

    // 预生成星场 / 碎片 / 粒子数据
    const stars = Array.from({ length: 260 }, () => ({
      angle: Math.random() * Math.PI * 2,
      dist: 40 + Math.random() * 820,
      speed: 2.8 + Math.random() * 9.5,
      size: 1 + Math.random() * 2.4,
      color: Math.random() > 0.65 ? '#A855F7' : Math.random() > 0.3 ? '#38BDF8' : '#FFFFFF',
    }));

    const shards = Array.from({ length: 26 }, () => ({
      angle: Math.random() * Math.PI * 2,
      dist: 70 + Math.random() * 450,
      w: 18 + Math.random() * 44,
      h: 4 + Math.random() * 14,
      rot: Math.random() * Math.PI,
      speed: 2 + Math.random() * 5,
    }));

    const sparks = Array.from({ length: 160 }, () => {
      const a = Math.random() * Math.PI * 2;
      const spd = 4 + Math.random() * 16;
      return {
        x: 0,
        y: 0,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: 2 + Math.random() * 4.5,
        dark: Math.random() > 0.55,
      };
    });

    const purpleOrbs = Array.from({ length: 140 }, (_, i) => ({
      side: i < 70 ? -1 : 1, // -1 苍蓝引力，+1 赫红斥力
      angle: Math.random() * Math.PI * 2,
      radius: 25 + Math.random() * 140,
      vAngle: (0.06 + Math.random() * 0.08) * (i < 70 ? 1 : -1),
      size: 2 + Math.random() * 3.8,
    }));

    const render = () => {
      const canvas = canvasRef.current;
      const elapsed = performance.now() - start;
      const p = Math.min(1, elapsed / duration);

      if (canvas) {
        if (canvas.width !== window.innerWidth || canvas.height !== window.innerHeight) {
          canvas.width = window.innerWidth;
          canvas.height = window.innerHeight;
        }
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const w = canvas.width;
          const h = canvas.height;
          const cx = w / 2;
          const cy = h / 2;
          const fadeOut = p > 0.82 ? 1 - (p - 0.82) / 0.18 : 1;

          ctx.clearRect(0, 0, w, h);

          if (type === 'domain') {
            // ==================== 领域展开 · 无量空处 ====================
            if (p < 0.2) {
              // 阶段 1：黑帐自顶垂落 + 六眼苍蓝虹膜爆闪
              const vp = p / 0.2;
              ctx.fillStyle = 'rgba(4, 5, 12, 0.94)';
              ctx.fillRect(0, 0, w, h * vp);

              ctx.save();
              ctx.translate(cx, cy);
              ctx.strokeStyle = '#38BDF8';
              ctx.lineWidth = 3;
              ctx.shadowBlur = 32;
              ctx.shadowColor = '#38BDF8';
              ctx.beginPath();
              ctx.arc(0, 0, 20 + vp * 110, 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();
            } else {
              // 阶段 2：MAPPA 无量空处宇宙白黑洞吸积盘视界
              const dp = (p - 0.2) / 0.8;
              ctx.fillStyle = `rgba(3, 4, 11, ${0.95 * fadeOut})`;
              ctx.fillRect(0, 0, w, h);

              // 高速弯曲径向星海流
              ctx.save();
              ctx.globalCompositeOperation = 'lighter';
              for (const s of stars) {
                s.dist += s.speed * (1 + dp * 1.4);
                if (s.dist > Math.max(w, h) * 0.78) s.dist = 50;
                const x1 = cx + Math.cos(s.angle) * s.dist;
                const y1 = cy + Math.sin(s.angle) * s.dist;
                const x2 = cx + Math.cos(s.angle) * (s.dist + s.speed * 4.5);
                const y2 = cy + Math.sin(s.angle) * (s.dist + s.speed * 4.5);

                ctx.strokeStyle = s.color;
                ctx.globalAlpha = 0.72 * fadeOut;
                ctx.lineWidth = s.size;
                ctx.beginPath();
                ctx.moveTo(x1, y1);
                ctx.lineTo(x2, y2);
                ctx.stroke();
              }

              // 倾斜旋转的多层电离吸积盘光环
              const holeR = 62 + Math.sin(dp * Math.PI) * 32;
              [
                { sx: 2.35, sy: 0.62, rot: -0.32 + dp * 0.5, color: '#38BDF8', w: 9 },
                { sx: 1.95, sy: 0.82, rot: 0.45 - dp * 0.7, color: '#A855F7', w: 6 },
                { sx: 1.5, sy: 1.45, rot: dp * 1.1, color: '#E0F2FE', w: 3 },
              ].forEach((ring) => {
                ctx.save();
                ctx.translate(cx, cy);
                ctx.rotate(ring.rot);
                ctx.scale(ring.sx, ring.sy);
                ctx.strokeStyle = ring.color;
                ctx.lineWidth = ring.w;
                ctx.globalAlpha = 0.82 * fadeOut;
                ctx.shadowBlur = 34;
                ctx.shadowColor = ring.color;
                ctx.beginPath();
                ctx.arc(0, 0, holeR * 1.18, 0, Math.PI * 2);
                ctx.stroke();
                ctx.restore();
              });
              ctx.restore();

              // 无限信息几何碎片飞掠
              ctx.save();
              for (const sh of shards) {
                sh.dist += sh.speed;
                if (sh.dist > Math.max(w, h) * 0.7) sh.dist = 80;
                const sx = cx + Math.cos(sh.angle) * sh.dist;
                const sy = cy + Math.sin(sh.angle) * sh.dist;
                ctx.save();
                ctx.translate(sx, sy);
                ctx.rotate(sh.rot + dp * 1.5);
                ctx.strokeStyle = 'rgba(224, 242, 254, 0.55)';
                ctx.globalAlpha = fadeOut;
                ctx.lineWidth = 1.4;
                ctx.strokeRect(-sh.w / 2, -sh.h / 2, sh.w, sh.h);
                ctx.restore();
              }
              ctx.restore();

              // 中央绝对漆黑事件视界 + 炽白光环边界
              ctx.save();
              ctx.globalAlpha = fadeOut;
              ctx.beginPath();
              ctx.arc(cx, cy, holeR, 0, Math.PI * 2);
              ctx.fillStyle = '#010104';
              ctx.fill();
              ctx.lineWidth = 4;
              ctx.strokeStyle = '#FFFFFF';
              ctx.shadowBlur = 40;
              ctx.shadowColor = '#38BDF8';
              ctx.stroke();
              ctx.restore();
            }
          } else if (type === 'blackflash') {
            // ==================== 黑闪（BLACK FLASH × 2.5） ====================
            // 阶段 1：MAPPA 标志性 3 帧黑白高反差冲击帧（Impact Frames）
            if (p < 0.06) {
              ctx.fillStyle = '#FFFFFF';
              ctx.fillRect(0, 0, w, h);
            } else if (p < 0.12) {
              ctx.fillStyle = '#050103';
              ctx.fillRect(0, 0, w, h);
            } else if (p < 0.17) {
              ctx.fillStyle = '#FF1E42';
              ctx.fillRect(0, 0, w, h);
            } else {
              ctx.fillStyle = `rgba(8, 2, 5, ${0.82 * fadeOut})`;
              ctx.fillRect(0, 0, w, h);
            }

            // 空间蛛网碎裂纹（Spatial Shatter）
            ctx.save();
            ctx.translate(cx, cy);
            ctx.globalAlpha = Math.max(0, 1 - p * 0.9);
            ctx.strokeStyle = p < 0.12 ? '#000000' : 'rgba(255, 46, 84, 0.55)';
            ctx.lineWidth = 2;
            for (let c = 0; c < 14; c++) {
              const a = (c / 14) * Math.PI * 2 + 0.15;
              ctx.beginPath();
              ctx.moveTo(0, 0);
              ctx.lineTo(Math.cos(a) * 180, Math.sin(a) * 180);
              ctx.lineTo(Math.cos(a + 0.14) * 380, Math.sin(a + 0.14) * 380);
              ctx.stroke();
            }
            ctx.restore();

            // 8 股分形黑核猩红闪电狂暴炸裂
            ctx.save();
            ctx.globalAlpha = fadeOut;
            for (let b = 0; b < 8; b++) {
              const ang = (b / 8) * Math.PI * 2 + (b % 2 === 0 ? 0.15 : -0.15);
              const reach = Math.min(w, h) * (0.45 + p * 0.35);
              drawBlackFlashBranch(
                ctx,
                cx,
                cy,
                cx + Math.cos(ang) * reach,
                cy + Math.sin(ang) * reach,
                85,
                3,
                5.5 * (1 - p * 0.45)
              );
            }
            ctx.restore();

            // 黑红咒力火花飞溅
            for (const sp of sparks) {
              sp.x += sp.vx;
              sp.y += sp.vy;
              sp.vx *= 0.95;
              sp.vy *= 0.95;
              ctx.save();
              ctx.globalAlpha = fadeOut;
              ctx.fillStyle = sp.dark ? '#080103' : '#FF2E54';
              ctx.shadowBlur = sp.dark ? 10 : 18;
              ctx.shadowColor = '#FF1E42';
              ctx.beginPath();
              ctx.arc(cx + sp.x, cy + sp.y, sp.size, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
          } else {
            // ==================== 虚式「茈」（苍蓝引力 + 赫红斥力融合湮灭） ====================
            ctx.fillStyle = `rgba(6, 4, 14, ${0.84 * fadeOut})`;
            ctx.fillRect(0, 0, w, h);

            if (p < 0.46) {
              // 阶段 1：苍蓝 & 赫红双球携旋转粒子流高速逼近对撞
              const mp = p / 0.46;
              const ease = mp * mp;
              const offset = w * 0.32 * (1 - ease);
              const bx = cx - offset;
              const rx = cx + offset;

              // 苍蓝球
              const blueG = ctx.createRadialGradient(bx, cy, 8, bx, cy, 85);
              blueG.addColorStop(0, '#FFFFFF');
              blueG.addColorStop(0.35, '#38BDF8');
              blueG.addColorStop(0.75, 'rgba(37, 99, 235, 0.55)');
              blueG.addColorStop(1, 'transparent');
              ctx.fillStyle = blueG;
              ctx.beginPath();
              ctx.arc(bx, cy, 85, 0, Math.PI * 2);
              ctx.fill();

              // 赫红球
              const redG = ctx.createRadialGradient(rx, cy, 8, rx, cy, 85);
              redG.addColorStop(0, '#FFFFFF');
              redG.addColorStop(0.35, '#FF2E54');
              redG.addColorStop(0.75, 'rgba(185, 28, 28, 0.55)');
              redG.addColorStop(1, 'transparent');
              ctx.fillStyle = redG;
              ctx.beginPath();
              ctx.arc(rx, cy, 85, 0, Math.PI * 2);
              ctx.fill();

              // 环绕漩涡粒子
              ctx.save();
              ctx.globalCompositeOperation = 'lighter';
              for (const o of purpleOrbs) {
                o.angle += o.vAngle * 2.2;
                const ox = (o.side < 0 ? bx : rx) + Math.cos(o.angle) * o.radius * (1 - ease * 0.5);
                const oy = cy + Math.sin(o.angle) * o.radius * (1 - ease * 0.5);
                ctx.fillStyle = o.side < 0 ? '#7DD3FC' : '#FDA4AF';
                ctx.beginPath();
                ctx.arc(ox, oy, o.size, 0, Math.PI * 2);
                ctx.fill();
              }
              ctx.restore();
            } else {
              // 阶段 2：虚式「茈」碰撞爆发 —— 漆黑奇点核心 + 炽烈紫电光环 + 湮灭冲击波
              const pp = (p - 0.46) / 0.54;
              const blastR = 70 + Math.pow(pp, 0.72) * Math.max(w, h) * 0.85;

              if (pp < 0.08) {
                ctx.fillStyle = 'rgba(245, 224, 255, 0.9)';
                ctx.fillRect(0, 0, w, h);
              }

              // 紫色湮灭巨球
              const purpG = ctx.createRadialGradient(cx, cy, blastR * 0.15, cx, cy, blastR);
              purpG.addColorStop(0, `rgba(18, 4, 34, ${0.95 * fadeOut})`);
              purpG.addColorStop(0.32, `rgba(147, 51, 234, ${0.9 * fadeOut})`);
              purpG.addColorStop(0.68, `rgba(216, 180, 254, ${0.55 * fadeOut})`);
              purpG.addColorStop(1, 'transparent');
              ctx.fillStyle = purpG;
              ctx.beginPath();
              ctx.arc(cx, cy, blastR, 0, Math.PI * 2);
              ctx.fill();

              // 空间撕裂紫白冲击环
              ctx.save();
              ctx.globalAlpha = fadeOut;
              ctx.strokeStyle = '#F3E8FF';
              ctx.lineWidth = 6 * fadeOut;
              ctx.shadowBlur = 45;
              ctx.shadowColor = '#A855F7';
              ctx.beginPath();
              ctx.arc(cx, cy, blastR * 0.82, 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();

              // 紫红残秽粒子迸发
              ctx.save();
              ctx.globalCompositeOperation = 'lighter';
              for (const sp of sparks) {
                sp.x += sp.vx * 1.15;
                sp.y += sp.vy * 1.15;
                ctx.globalAlpha = fadeOut;
                ctx.fillStyle = sp.dark ? '#C084FC' : '#F472B6';
                ctx.beginPath();
                ctx.arc(cx + sp.x, cy + sp.y, sp.size * 1.2, 0, Math.PI * 2);
                ctx.fill();
              }
              ctx.restore();
            }
          }
        }
      }

      if (p < 1) {
        animId = window.requestAnimationFrame(render);
      } else {
        onComplete();
      }
    };

    animId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(animId);
  }, [type, onComplete]);

  if (!type) return null;

  return (
    <div
      className={`fixed inset-0 z-[135] pointer-events-none flex items-center justify-center ${
        type === 'blackflash' || type === 'purple' ? 'blood-moon-shake' : ''
      }`}
    >
      <canvas ref={canvasRef} className="w-full h-full" />

      {type === 'domain' && (
        <motion.div
          initial={{ scale: 1.3, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.35, duration: 0.45 }}
          className="absolute right-6 sm:right-16 top-1/2 -translate-y-1/2 flex items-start gap-4 px-4 py-5 bg-black/65 border-y border-[#38BDF8]/80 backdrop-blur-xs"
        >
          <div
            className="kimetsu-vertical font-hyrule text-3xl sm:text-5xl font-bold tracking-[0.25em] text-white"
            style={{ textShadow: '0 0 26px #38BDF8' }}
          >
            領域展開
          </div>
          <div
            className="kimetsu-vertical font-hyrule text-2xl sm:text-4xl font-bold tracking-[0.22em] text-[#7DD3FC] pt-3"
            style={{ textShadow: '0 0 22px #A855F7' }}
          >
            無量空処
          </div>
        </motion.div>
      )}

      {type === 'blackflash' && (
        <motion.div
          initial={{ scale: 2.1, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.22 }}
          className="absolute text-center"
        >
          <div
            className="font-hyrule text-6xl sm:text-8xl font-black text-white tracking-widest"
            style={{ textShadow: '0 0 32px #FF1E42, 6px 6px 0 #000' }}
          >
            黒閃!!
          </div>
          <div className="font-mono-tech text-xs sm:text-sm font-black text-[#FF6B86] tracking-[0.4em] mt-1 bg-black/80 px-3 py-1 border border-[#FF2E54]">
            BLACK FLASH · 0.000001s × 2.5
          </div>
        </motion.div>
      )}

      {type === 'purple' && (
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1.05 }}
          transition={{ delay: 0.85, duration: 0.35 }}
          className="absolute text-center"
        >
          <div className="font-mono-tech text-xs tracking-[0.42em] text-[#E9D5FF] uppercase">
            HOLLOW TECHNIQUE : PURPLE
          </div>
          <div
            className="font-hyrule text-5xl sm:text-7xl font-bold text-white mt-1"
            style={{ textShadow: '0 0 36px #A855F7, 4px 4px 0 #000' }}
          >
            虚式「茈」
          </div>
        </motion.div>
      )}
    </div>
  );
};
