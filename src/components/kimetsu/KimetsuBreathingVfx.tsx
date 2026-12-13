import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { playThunderFlash } from '../../utils/sound';

export type BreathingType = 'water' | 'flame' | 'thunder';

interface KimetsuBreathingVfxProps {
  type: BreathingType | null;
  onComplete: () => void;
}

interface EmberParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  rot: number;
  vRot: number;
  kind: 'flame' | 'ember' | 'droplet' | 'crest' | 'spark';
  hue: number;
}

/** 递归分形金色雷电绘制（霹雳一闪 · 六连核心） */
function drawFractalLightning(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  displace: number,
  depth: number,
  width: number,
  glowColor: string,
  coreColor: string
) {
  if (depth === 0) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = glowColor;
    ctx.lineWidth = width * 2.6;
    ctx.shadowBlur = 26;
    ctx.shadowColor = glowColor;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.strokeStyle = coreColor;
    ctx.lineWidth = width;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
    return;
  }

  const mx = (x1 + x2) / 2 + (Math.random() - 0.5) * displace;
  const my = (y1 + y2) / 2 + (Math.random() - 0.5) * displace;
  drawFractalLightning(ctx, x1, y1, mx, my, displace * 0.56, depth - 1, width, glowColor, coreColor);
  drawFractalLightning(ctx, mx, my, x2, y2, displace * 0.56, depth - 1, width, glowColor, coreColor);

  // 分叉支电弧
  if (depth >= 2 && Math.random() > 0.45) {
    const bx = mx + (Math.random() - 0.5) * displace * 2.1;
    const by = my + (Math.random() - 0.5) * displace * 2.1;
    drawFractalLightning(
      ctx,
      mx,
      my,
      bx,
      by,
      displace * 0.45,
      depth - 2,
      width * 0.5,
      glowColor,
      coreColor
    );
  }
}

/** 绘制浮世绘水墨描边火舌（火之神神乐不塑料的灵魂：黑墨描边 + 绯红 + 炽金内核） */
function drawUkiyoeFlameLick(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  angle: number,
  alpha: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

  // 1. 最外层：浮世绘粗黑墨线轮廓（Sumi-e Ink Edge）
  ctx.beginPath();
  ctx.moveTo(-size * 0.45, 0);
  ctx.bezierCurveTo(-size * 0.3, -size * 0.85, size * 0.55, -size * 0.65, size * 1.35, -size * 0.15);
  ctx.bezierCurveTo(size * 0.72, size * 0.48, -size * 0.15, size * 0.75, -size * 0.45, 0);
  ctx.closePath();
  ctx.fillStyle = '#180503';
  ctx.fill();

  // 2. 中层：深绯红 → 炽橙渐变火焰羽
  const grad = ctx.createLinearGradient(-size * 0.3, 0, size * 1.15, 0);
  grad.addColorStop(0, '#991B1B');
  grad.addColorStop(0.42, '#EA580C');
  grad.addColorStop(0.78, '#FACC15');
  grad.addColorStop(1, '#FFFBEB');

  ctx.beginPath();
  ctx.moveTo(-size * 0.32, 0);
  ctx.bezierCurveTo(-size * 0.2, -size * 0.68, size * 0.48, -size * 0.52, size * 1.18, -size * 0.1);
  ctx.bezierCurveTo(size * 0.62, size * 0.36, -size * 0.08, size * 0.58, -size * 0.32, 0);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  // 3. 白炽金黄核心火脉
  ctx.beginPath();
  ctx.moveTo(-size * 0.12, 0);
  ctx.quadraticCurveTo(size * 0.32, -size * 0.22, size * 0.78, -size * 0.04);
  ctx.quadraticCurveTo(size * 0.3, size * 0.16, -size * 0.12, 0);
  ctx.fillStyle = '#FFFDF0';
  ctx.fill();

  ctx.restore();
}

/** 绘制葛饰北斋浮世绘钩状浪花（水之呼吸灵魂！） */
function drawHokusaiCrest(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  angle: number,
  alpha: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

  // 墨线外框 + 浪花勾爪
  ctx.beginPath();
  ctx.moveTo(-size * 0.7, size * 0.2);
  ctx.bezierCurveTo(-size * 0.3, -size * 0.9, size * 0.7, -size * 0.85, size * 0.95, -size * 0.15);
  ctx.bezierCurveTo(size * 0.6, -size * 0.38, size * 0.2, -size * 0.25, size * 0.35, size * 0.18);
  ctx.bezierCurveTo(size * 0.05, -size * 0.12, -size * 0.32, 0, -size * 0.7, size * 0.2);
  ctx.closePath();

  ctx.fillStyle = '#F0F9FF';
  ctx.fill();
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = '#071B30';
  ctx.stroke();

  // 浪花内青蓝阴影纹
  ctx.beginPath();
  ctx.arc(size * 0.25, -size * 0.32, size * 0.16, 0, Math.PI * 2);
  ctx.fillStyle = '#38BDF8';
  ctx.fill();
  ctx.restore();
}

/**
 * Ufotable 剧场版级《鬼灭之刃》浮世绘呼吸法 Canvas 物理特效引擎：
 * - 火之神神乐（碧罗之天）：满月日轮火环 + 320+ 浮世绘黑墨描边火舌 + 灼热火星灰烬风暴
 * - 水之呼吸（生生流转）：普鲁士蓝螺旋巨浪带 + 北斋钩状白浪花 + 抛物线飞溅水墨水滴
 * - 雷之呼吸（霹雳一闪 · 六连）：连续 6 道不同角度分形金雷居合斩 + 黑白反差冲击帧
 */
export const KimetsuBreathingVfx: React.FC<KimetsuBreathingVfxProps> = ({
  type,
  onComplete,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!type) return;

    const start = performance.now();
    const duration = type === 'thunder' ? 1350 : 2050;
    const particles: EmberParticle[] = [];
    let thunderFired = 0;
    let animId = 0;

    // 霹雳一闪 · 六连预设 6 道凌厉斩击轨迹（归一化坐标）
    const sixfoldCuts = [
      { x1: 0.02, y1: 0.82, x2: 0.98, y2: 0.26, t: 0.08 },
      { x1: 0.96, y1: 0.72, x2: 0.08, y2: 0.18, t: 0.2 },
      { x1: 0.15, y1: 0.05, x2: 0.85, y2: 0.95, t: 0.32 },
      { x1: 0.95, y1: 0.42, x2: 0.04, y2: 0.56, t: 0.44 },
      { x1: 0.08, y1: 0.22, x2: 0.92, y2: 0.82, t: 0.56 },
      { x1: 0.0, y1: 0.65, x2: 1.0, y2: 0.22, t: 0.68 },
    ];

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
          const fadeOut = p > 0.78 ? 1 - (p - 0.78) / 0.22 : 1;

          ctx.clearRect(0, 0, w, h);

          if (type === 'flame') {
            // ==================== 火之神神乐 · 碧罗之天 满月浮世绘火环 ====================
            // 深红暗幕 + 炽热日轮光晕
            const bgGrad = ctx.createRadialGradient(cx, cy, 40, cx, cy, Math.max(w, h) * 0.72);
            bgGrad.addColorStop(0, `rgba(120, 22, 6, ${0.58 * fadeOut})`);
            bgGrad.addColorStop(0.55, `rgba(28, 6, 4, ${0.78 * fadeOut})`);
            bgGrad.addColorStop(1, `rgba(8, 2, 2, ${0.9 * fadeOut})`);
            ctx.fillStyle = bgGrad;
            ctx.fillRect(0, 0, w, h);

            // 沿巨大满月日轮轨迹（旋转 420°）持续喷涌浮世绘黑墨描边火舌与炽热火星
            const radius = Math.min(w, h) * 0.34;
            const headAngle = -Math.PI * 0.85 + Math.min(1, p * 1.28) * Math.PI * 2.35;

            if (p < 0.82) {
              for (let k = 0; k < 6; k++) {
                const a = headAngle - k * 0.06;
                const px = cx + Math.cos(a) * radius * 1.15;
                const py = cy + Math.sin(a) * radius * 0.78;
                const tangent = a + Math.PI / 2;

                particles.push({
                  x: px + (Math.random() - 0.5) * 26,
                  y: py + (Math.random() - 0.5) * 26,
                  vx: Math.cos(tangent + (Math.random() - 0.5) * 0.8) * (2.2 + Math.random() * 4.5),
                  vy: Math.sin(tangent + (Math.random() - 0.5) * 0.8) * (2.2 + Math.random() * 4.5) - 1.2,
                  size: 28 + Math.random() * 42,
                  life: 0,
                  maxLife: 24 + Math.random() * 18,
                  rot: tangent + (Math.random() - 0.5) * 0.45,
                  vRot: (Math.random() - 0.5) * 0.06,
                  kind: 'flame',
                  hue: 20,
                });
              }
              // 伴随火星灰烬喷射
              for (let e = 0; e < 7; e++) {
                const a = headAngle + (Math.random() - 0.5) * 0.5;
                const px = cx + Math.cos(a) * radius * 1.15;
                const py = cy + Math.sin(a) * radius * 0.78;
                particles.push({
                  x: px,
                  y: py,
                  vx: (Math.random() - 0.5) * 9,
                  vy: -2 - Math.random() * 6,
                  size: 2 + Math.random() * 4,
                  life: 0,
                  maxLife: 32 + Math.random() * 24,
                  rot: 0,
                  vRot: 0,
                  kind: 'ember',
                  hue: 40,
                });
              }
            }

            // 刀锋炽热赫刀内弧线
            if (p < 0.85) {
              ctx.save();
              ctx.translate(cx, cy);
              ctx.scale(1.15, 0.78);
              ctx.globalAlpha = fadeOut;
              // 黑墨刀迹底边
              ctx.strokeStyle = '#180402';
              ctx.lineWidth = 24;
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.arc(0, 0, radius, Math.max(-Math.PI * 0.85, headAngle - 2.1), headAngle);
              ctx.stroke();

              // 炽金白热赫刀刃光
              ctx.strokeStyle = '#FFF7D6';
              ctx.lineWidth = 6;
              ctx.shadowBlur = 32;
              ctx.shadowColor = '#F97316';
              ctx.beginPath();
              ctx.arc(0, 0, radius, Math.max(-Math.PI * 0.85, headAngle - 1.5), headAngle);
              ctx.stroke();
              ctx.restore();
            }

            // 渲染全部浮世绘火舌与炽热火星
            for (let i = particles.length - 1; i >= 0; i--) {
              const pt = particles[i];
              pt.life += 1;
              pt.x += pt.vx;
              pt.y += pt.vy;
              pt.rot += pt.vRot;
              if (pt.kind === 'ember') {
                pt.vx *= 0.97;
                pt.vy += 0.06;
              } else {
                pt.vx *= 0.94;
                pt.vy *= 0.94;
              }

              const ratio = 1 - pt.life / pt.maxLife;
              if (ratio <= 0) {
                particles.splice(i, 1);
                continue;
              }

              if (pt.kind === 'flame') {
                drawUkiyoeFlameLick(ctx, pt.x, pt.y, pt.size * (0.55 + ratio * 0.65), pt.rot, ratio * fadeOut);
              } else {
                ctx.save();
                ctx.globalCompositeOperation = 'lighter';
                ctx.globalAlpha = ratio * fadeOut;
                ctx.fillStyle = ratio > 0.5 ? '#FEF08A' : '#FB923C';
                ctx.shadowBlur = 12;
                ctx.shadowColor = '#F97316';
                ctx.beginPath();
                ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
              }
            }
          } else if (type === 'water') {
            // ==================== 水之呼吸 · 拾之型 生生流转（葛饰北斋浮世绘水龙） ====================
            ctx.fillStyle = `rgba(5, 16, 30, ${0.65 * fadeOut})`;
            ctx.fillRect(0, 0, w, h);

            const headT = Math.min(1, p * 1.25);
            const sampleWave = (t: number) => ({
              x: -w * 0.06 + t * w * 1.12,
              y: h * 0.82 - t * h * 0.64 + Math.sin(t * Math.PI * 3.2 - p * 3.5) * (h * 0.11),
            });

            // 1. 构建带黑墨轮廓的变宽浮世绘水龙躯干多边形
            const steps = 46;
            const limit = Math.max(2, Math.floor(steps * headT));
            const upperPts: { x: number; y: number }[] = [];
            const lowerPts: { x: number; y: number }[] = [];

            for (let i = 0; i <= limit; i++) {
              const t = i / steps;
              const cur = sampleWave(t);
              const next = sampleWave(Math.min(1, t + 0.015));
              const ang = Math.atan2(next.y - cur.y, next.x - cur.x);
              const nx = -Math.sin(ang);
              const ny = Math.cos(ang);
              // 头部宽大、尾部收尖的有机水龙宽度
              const halfW = (12 + Math.sin((i / limit) * Math.PI) * 44) * (0.8 + 0.2 * Math.sin(i * 0.7));
              upperPts.push({ x: cur.x + nx * halfW, y: cur.y + ny * halfW });
              lowerPts.push({ x: cur.x - nx * halfW, y: cur.y - ny * halfW });
            }

            if (upperPts.length > 2) {
              const waterGrad = ctx.createLinearGradient(0, h, w, 0);
              waterGrad.addColorStop(0, '#0C4A6E');
              waterGrad.addColorStop(0.45, '#0284C7');
              waterGrad.addColorStop(0.8, '#38BDF8');
              waterGrad.addColorStop(1, '#E0F2FE');

              ctx.save();
              ctx.globalAlpha = fadeOut;
              ctx.beginPath();
              upperPts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
              for (let i = lowerPts.length - 1; i >= 0; i--) {
                ctx.lineTo(lowerPts[i].x, lowerPts[i].y);
              }
              ctx.closePath();
              ctx.fillStyle = waterGrad;
              ctx.fill();
              // 浮世绘粗黑墨线外轮廓
              ctx.lineWidth = 5;
              ctx.strokeStyle = '#071B30';
              ctx.stroke();

              // 内部白色水流筋脉（木刻版画刀纹）
              ctx.strokeStyle = 'rgba(240, 249, 255, 0.85)';
              ctx.lineWidth = 3;
              ctx.setLineDash([28, 16]);
              ctx.beginPath();
              for (let i = 0; i <= limit; i++) {
                const pt = sampleWave(i / steps);
                if (i === 0) ctx.moveTo(pt.x, pt.y);
                else ctx.lineTo(pt.x, pt.y);
              }
              ctx.stroke();
              ctx.restore();
            }

            // 沿水龙背脊生成北斋钩状白浪花与水滴飞沫
            if (p < 0.78) {
              const tip = sampleWave(headT);
              for (let c = 0; c < 2; c++) {
                particles.push({
                  x: tip.x + (Math.random() - 0.5) * 44,
                  y: tip.y + (Math.random() - 0.5) * 44,
                  vx: (Math.random() - 0.5) * 4,
                  vy: -1.5 - Math.random() * 3.5,
                  size: 18 + Math.random() * 22,
                  life: 0,
                  maxLife: 28 + Math.random() * 14,
                  rot: -0.7 + (Math.random() - 0.5) * 1.1,
                  vRot: (Math.random() - 0.5) * 0.05,
                  kind: 'crest',
                  hue: 200,
                });
              }
              for (let d = 0; d < 6; d++) {
                particles.push({
                  x: tip.x + (Math.random() - 0.5) * 50,
                  y: tip.y + (Math.random() - 0.5) * 50,
                  vx: (Math.random() - 0.5) * 9,
                  vy: -3 - Math.random() * 6,
                  size: 3 + Math.random() * 5.5,
                  life: 0,
                  maxLife: 30 + Math.random() * 20,
                  rot: 0,
                  vRot: 0,
                  kind: 'droplet',
                  hue: 200,
                });
              }
            }

            for (let i = particles.length - 1; i >= 0; i--) {
              const pt = particles[i];
              pt.life += 1;
              pt.x += pt.vx;
              pt.y += pt.vy;
              pt.rot += pt.vRot;
              if (pt.kind === 'droplet') pt.vy += 0.22;

              const ratio = 1 - pt.life / pt.maxLife;
              if (ratio <= 0) {
                particles.splice(i, 1);
                continue;
              }
              if (pt.kind === 'crest') {
                drawHokusaiCrest(ctx, pt.x, pt.y, pt.size, pt.rot, ratio * fadeOut);
              } else {
                ctx.save();
                ctx.globalAlpha = ratio * fadeOut;
                ctx.fillStyle = '#F0F9FF';
                ctx.strokeStyle = '#071B30';
                ctx.lineWidth = 1.6;
                ctx.beginPath();
                ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
                ctx.restore();
              }
            }
          } else {
            // ==================== 雷之呼吸 · 壹之型 霹雳一闪 · 六连 ====================
            // 检测当前是否正好触发某一道斩击的 1 帧黑白高反差冲击帧（Impact Frame）
            let isImpactFrame = false;
            sixfoldCuts.forEach((cut, idx) => {
              if (p >= cut.t && idx >= thunderFired) {
                thunderFired = idx + 1;
                if (idx > 0 && idx % 2 === 0) playThunderFlash();
              }
              if (Math.abs(p - cut.t) < 0.025) {
                isImpactFrame = true;
              }
            });

            if (isImpactFrame) {
              // Ufotable 标志性黑白反闪冲击帧！
              ctx.fillStyle = 'rgba(255, 253, 232, 0.92)';
              ctx.fillRect(0, 0, w, h);
            } else {
              ctx.fillStyle = `rgba(6, 7, 15, ${0.84 * fadeOut})`;
              ctx.fillRect(0, 0, w, h);
            }

            // 绘制所有已触发的 6 道金雷残影斩
            sixfoldCuts.forEach((cut) => {
              if (p < cut.t) return;
              const age = (p - cut.t) / 0.35;
              if (age > 1.25) return;
              const localAlpha = Math.max(0, 1 - age * 0.85) * fadeOut;

              ctx.save();
              ctx.globalAlpha = localAlpha;
              drawFractalLightning(
                ctx,
                cut.x1 * w,
                cut.y1 * h,
                cut.x2 * w,
                cut.y2 * h,
                75,
                3,
                4.2 * (1 - age * 0.4),
                isImpactFrame ? '#120F1F' : '#FACC15',
                isImpactFrame ? '#000000' : '#FFFFFF'
              );
              ctx.restore();

              // 伴随金色电火花
              if (age < 0.15) {
                for (let s = 0; s < 5; s++) {
                  const t = Math.random();
                  particles.push({
                    x: (cut.x1 + (cut.x2 - cut.x1) * t) * w,
                    y: (cut.y1 + (cut.y2 - cut.y1) * t) * h,
                    vx: (Math.random() - 0.5) * 14,
                    vy: (Math.random() - 0.5) * 14,
                    size: 2.5 + Math.random() * 3.5,
                    life: 0,
                    maxLife: 18 + Math.random() * 12,
                    rot: 0,
                    vRot: 0,
                    kind: 'spark',
                    hue: 50,
                  });
                }
              }
            });

            // 渲染电火花
            for (let i = particles.length - 1; i >= 0; i--) {
              const pt = particles[i];
              pt.life += 1;
              pt.x += pt.vx;
              pt.y += pt.vy;
              pt.vx *= 0.92;
              pt.vy *= 0.92;
              const ratio = 1 - pt.life / pt.maxLife;
              if (ratio <= 0) {
                particles.splice(i, 1);
                continue;
              }
              ctx.save();
              ctx.globalCompositeOperation = 'lighter';
              ctx.globalAlpha = ratio * fadeOut;
              ctx.fillStyle = '#FEF08A';
              ctx.shadowBlur = 14;
              ctx.shadowColor = '#FACC15';
              ctx.beginPath();
              ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
              ctx.fill();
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
      className={`fixed inset-0 z-[130] pointer-events-none flex items-center justify-center ${
        type === 'thunder' ? 'blood-moon-shake' : ''
      }`}
    >
      <canvas ref={canvasRef} className="w-full h-full" />

      {/* 精致和纸毛笔竖排落款 + 朱红印章 */}
      <motion.div
        initial={{ scale: 1.25, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="absolute right-6 sm:right-14 top-1/2 -translate-y-1/2 flex items-start gap-3 px-4 py-5 bg-[#120E1A]/78 border-y-2 border-[#E8C47A] backdrop-blur-xs shadow-[0_12px_40px_rgba(0,0,0,0.8)]"
      >
        <div className="kimetsu-vertical font-hyrule text-3xl sm:text-5xl font-bold tracking-[0.22em] text-[#FAF5E8]">
          {type === 'water'
            ? '水の呼吸'
            : type === 'flame'
            ? 'ヒノカミ神楽'
            : '雷の呼吸'}
        </div>
        <div
          className="kimetsu-vertical font-hyrule text-xl sm:text-3xl font-bold tracking-[0.18em] pt-3"
          style={{
            color: type === 'water' ? '#7DD3FC' : type === 'flame' ? '#FDBA74' : '#FEF08A',
          }}
        >
          {type === 'water'
            ? '拾ノ型・生生流転'
            : type === 'flame'
            ? '碧羅の天'
            : '壱ノ型・霹靂一閃六連'}
        </div>
        {/* 朱红方印 */}
        <div className="self-end w-7 h-7 border-2 border-[#DC2626] bg-[#991B1B]/80 text-[#FFE4E6] flex items-center justify-center font-hyrule text-xs font-bold">
          柱
        </div>
      </motion.div>
    </div>
  );
};
