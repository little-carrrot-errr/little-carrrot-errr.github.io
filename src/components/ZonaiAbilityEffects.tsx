import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Hand, RotateCcw, X } from 'lucide-react';
import {
  emitParticleBurst,
  playAscendTunnel,
  playRecallRewind,
  playUltrahandGrab,
} from '../utils/sound';

interface PanelPose {
  tx: number;
  ty: number;
  rot: number;
}

interface ZonaiAbilityEffectsProps {
  ultrahandOn: boolean;
  onExitUltrahand: () => void;
  ascendTrigger: number;
  onAscendComplete: () => void;
  recallTrigger: number;
  onRecallStateChange: (active: boolean) => void;
  onRecallComplete: (rewoundPanels: number) => void;
}

/**
 * 三大真·可玩佐纳乌能力核心引擎：
 * 1. 究极手（Ultrahand）：真实隔空抓起页面任意 .hyrule-panel 卡片满屏拖拽 + 60fps 发光翠绿牵引光束 + Q/E 旋转 + R 弹回
 * 2. 通天术（Ascend）：1.75s 1:1 还原《王国之泪》顶板锁定圈 → 3D 翠绿流光穿岩隧道 → 破顶跃出空岛
 * 3. 倒转乾坤（Recall）：全站黑白时间静止 + 巨型逆转金色时钟齿轮 + 真实倒放滚动轨迹与被究极手拖乱的卡片自动飞回原位！
 */
export const ZonaiAbilityEffects: React.FC<ZonaiAbilityEffectsProps> = ({
  ultrahandOn,
  onExitUltrahand,
  ascendTrigger,
  onAscendComplete,
  recallTrigger,
  onRecallStateChange,
  onRecallComplete,
}) => {
  // ===== 1. 究极手：隔空抓取任意面板 + 发光牵引光束 =====
  const beamCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const posesRef = useRef<Map<HTMLElement, PanelPose>>(new Map());
  const grabbedRef = useRef<{
    el: HTMLElement;
    startX: number;
    startY: number;
    initPose: PanelPose;
    curPose: PanelPose;
  } | null>(null);
  const [grabbedCount, setGrabbedCount] = useState(0);
  const [isHolding, setIsHolding] = useState(false);

  // ===== 2. 通天术状态 =====
  const [ascendActive, setAscendActive] = useState(false);
  const ascendCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // ===== 3. 倒转乾坤状态 + 滚动历史录制 =====
  const [recallActive, setRecallActive] = useState(false);
  const scrollHistoryRef = useRef<number[]>([]);

  // 静默录制最近 45 帧滚动轨迹（供倒转乾坤真实倒带）
  useEffect(() => {
    const rec = window.setInterval(() => {
      if (recallActive) return;
      const y = window.scrollY;
      const arr = scrollHistoryRef.current;
      if (arr.length === 0 || Math.abs(arr[arr.length - 1] - y) > 12) {
        arr.push(y);
        if (arr.length > 45) arr.shift();
      }
    }, 140);
    return () => window.clearInterval(rec);
  }, [recallActive]);

  // 复位所有被究极手拖动过的卡片
  const resetAllPanels = useCallback((goldenTrail = false) => {
    const entries = Array.from(posesRef.current.entries());
    entries.forEach(([el]) => {
      el.style.transition = goldenTrail
        ? 'transform 0.95s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.6s ease'
        : 'transform 0.55s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.4s ease';
      if (goldenTrail) {
        el.style.boxShadow = '0 0 38px rgba(255, 228, 101, 0.85), inset 0 0 22px rgba(255, 228, 101, 0.45)';
      }
      el.style.transform = '';
      el.style.zIndex = '';
      window.setTimeout(() => {
        el.style.transition = '';
        el.style.boxShadow = '';
      }, goldenTrail ? 1050 : 600);
    });
    const count = entries.length;
    posesRef.current.clear();
    setGrabbedCount(0);
    return count;
  }, []);

  // 究极手事件监听 + 60fps 翠绿牵引光束渲染
  useEffect(() => {
    if (!ultrahandOn) {
      grabbedRef.current = null;
      setIsHolding(false);
      return;
    }

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      // 不拦截顶部究极手工具栏和轮盘按钮
      if (target.closest('[data-ultrahand-hud="true"]')) return;
      const panel = target.closest('.hyrule-panel') as HTMLElement | null;
      if (!panel) return;

      e.preventDefault();
      e.stopPropagation();

      const existing = posesRef.current.get(panel) ?? { tx: 0, ty: 0, rot: 0 };
      panel.style.transition = 'none';
      panel.style.zIndex = '75';
      panel.style.boxShadow =
        '0 24px 60px rgba(0,0,0,0.75), 0 0 36px rgba(79,227,181,0.8), inset 0 0 24px rgba(79,227,181,0.32)';

      grabbedRef.current = {
        el: panel,
        startX: e.clientX,
        startY: e.clientY,
        initPose: { ...existing },
        curPose: { ...existing },
      };
      setIsHolding(true);
      playUltrahandGrab(true);
      emitParticleBurst(e.clientX, e.clientY, 'zonai');
    };

    const onPointerMove = (e: PointerEvent) => {
      const g = grabbedRef.current;
      if (!g) return;
      const tx = g.initPose.tx + (e.clientX - g.startX);
      const ty = g.initPose.ty + (e.clientY - g.startY);
      g.curPose = { tx, ty, rot: g.curPose.rot };
      g.el.style.transform = `translate3d(${tx}px, ${ty}px, 0) rotate(${g.curPose.rot}deg) scale(1.03)`;
    };

    const onPointerUp = () => {
      const g = grabbedRef.current;
      if (!g) return;
      posesRef.current.set(g.el, { ...g.curPose });
      g.el.style.transform = `translate3d(${g.curPose.tx}px, ${g.curPose.ty}px, 0) rotate(${g.curPose.rot}deg)`;
      g.el.style.zIndex = '45';
      g.el.style.boxShadow = '0 14px 36px rgba(0,0,0,0.6), 0 0 22px rgba(79,227,181,0.5)';
      grabbedRef.current = null;
      setIsHolding(false);
      setGrabbedCount(posesRef.current.size);
      playUltrahandGrab(false);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'r') {
        playUltrahandGrab(false);
        resetAllPanels(false);
      } else if (e.key === 'Escape') {
        onExitUltrahand();
      } else if (grabbedRef.current && (e.key.toLowerCase() === 'q' || e.key.toLowerCase() === 'e')) {
        const delta = e.key.toLowerCase() === 'q' ? -8 : 8;
        const g = grabbedRef.current;
        g.curPose.rot += delta;
        g.el.style.transform = `translate3d(${g.curPose.tx}px, ${g.curPose.ty}px, 0) rotate(${g.curPose.rot}deg) scale(1.03)`;
      }
    };

    window.addEventListener('pointerdown', onPointerDown, true);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('keydown', onKeyDown);

    // 60fps 佐纳乌绿色牵引光束 Canvas
    const canvas = beamCanvasRef.current;
    let animId = 0;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      const resize = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      };
      resize();
      window.addEventListener('resize', resize);

      const renderBeam = (time: number) => {
        if (!ctx) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const g = grabbedRef.current;
        if (g) {
          const rect = g.el.getBoundingClientRect();
          const tx = rect.left + rect.width / 2;
          const ty = rect.top + rect.height / 2;

          // 光束起点（右下角林克右手位置）
          const sx = canvas.width * 0.82;
          const sy = canvas.height + 20;

          // 控制点带有机灵能摆动
          const cx = (sx + tx) / 2 + Math.sin(time * 0.008) * 55;
          const cy = (sy + ty) / 2 - 70 + Math.cos(time * 0.007) * 35;

          // 外层柔光能量束
          ctx.save();
          ctx.strokeStyle = 'rgba(79, 227, 181, 0.32)';
          ctx.lineWidth = 22;
          ctx.lineCap = 'round';
          ctx.shadowBlur = 28;
          ctx.shadowColor = '#4FE3B5';
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.quadraticCurveTo(cx, cy, tx, ty);
          ctx.stroke();

          // 内层亮核能量线
          ctx.strokeStyle = '#C9FFEC';
          ctx.lineWidth = 4.5;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.quadraticCurveTo(cx, cy, tx, ty);
          ctx.stroke();

          // 沿贝塞尔光束流动的佐纳乌符文环
          for (let i = 0; i < 6; i++) {
            const p = ((time * 0.0012 + i / 6) % 1);
            const inv = 1 - p;
            const px = inv * inv * sx + 2 * inv * p * cx + p * p * tx;
            const py = inv * inv * sy + 2 * inv * p * cy + p * p * ty;
            ctx.strokeStyle = '#4FE3B5';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(px, py, 8 + (1 - p) * 14, 0, Math.PI * 2);
            ctx.stroke();
          }

          // 卡片中心锁定旋转准星环
          ctx.translate(tx, ty);
          ctx.rotate(time * 0.003);
          ctx.strokeStyle = '#FFE465';
          ctx.lineWidth = 2.5;
          ctx.setLineDash([12, 8]);
          ctx.beginPath();
          ctx.arc(0, 0, 44, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        animId = window.requestAnimationFrame(renderBeam);
      };

      animId = window.requestAnimationFrame(renderBeam);
      return () => {
        window.cancelAnimationFrame(animId);
        window.removeEventListener('resize', resize);
        window.removeEventListener('pointerdown', onPointerDown, true);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('keydown', onKeyDown);
      };
    }

    return () => {
      window.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [ultrahandOn, onExitUltrahand, resetAllPanels]);

  // ===== 2. 通天术（Ascend）：1.75s 3D 翠绿流光穿岩隧道演出 =====
  useEffect(() => {
    if (ascendTrigger === 0) return;
    setAscendActive(true);
    playAscendTunnel();

    const startTime = performance.now();
    const totalMs = 1720;
    let scrolledToTop = false;
    let animId = 0;

    const run = () => {
      const canvas = ascendCanvasRef.current;
      const elapsed = performance.now() - startTime;
      const progress = Math.min(1, elapsed / totalMs);

      if (progress > 0.72 && !scrolledToTop) {
        scrolledToTop = true;
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      }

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
          ctx.clearRect(0, 0, w, h);

          // 阶段 1 (0 ~ 0.24)：顶板绿色锁定圈蓄力
          if (progress < 0.24) {
            const p = progress / 0.24;
            ctx.fillStyle = `rgba(6, 28, 22, ${0.45 * p})`;
            ctx.fillRect(0, 0, w, h);

            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(p * Math.PI);
            ctx.strokeStyle = '#4FE3B5';
            ctx.lineWidth = 4;
            ctx.shadowBlur = 24;
            ctx.shadowColor = '#4FE3B5';
            ctx.beginPath();
            ctx.arc(0, 0, 140 - p * 55, 0, Math.PI * 2);
            ctx.stroke();

            ctx.strokeStyle = '#FFE465';
            ctx.setLineDash([14, 10]);
            ctx.beginPath();
            ctx.arc(0, 0, 180 - p * 40, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          } else {
            // 阶段 2 & 3 (0.24 ~ 1.0)：3D 翠绿液态岩石穿行隧道 + 破顶白绿爆发
            const tp = (progress - 0.24) / 0.76;
            const fadeOut = tp > 0.78 ? 1 - (tp - 0.78) / 0.22 : 1;

            // 幽深翠绿隧道底色
            const bgGrad = ctx.createRadialGradient(cx, cy, 20, cx, cy, Math.max(w, h) * 0.75);
            bgGrad.addColorStop(0, `rgba(215, 255, 240, ${0.95 * fadeOut})`);
            bgGrad.addColorStop(0.28, `rgba(42, 198, 152, ${0.94 * fadeOut})`);
            bgGrad.addColorStop(0.68, `rgba(9, 64, 52, ${0.96 * fadeOut})`);
            bgGrad.addColorStop(1, `rgba(4, 24, 20, ${0.98 * fadeOut})`);
            ctx.fillStyle = bgGrad;
            ctx.fillRect(0, 0, w, h);

            // 高速扑面而来的 3D 透视佐纳乌圆环（真实向上穿岩速度感！）
            const ringCount = 16;
            for (let i = 0; i < ringCount; i++) {
              const z = ((i / ringCount + tp * 4.2) % 1);
              const radius = Math.pow(z, 2.2) * Math.max(w, h) * 0.85 + 16;
              ctx.save();
              ctx.translate(cx, cy);
              ctx.rotate(z * 2.4 + (i % 2 === 0 ? 0.5 : -0.5));
              ctx.strokeStyle = i % 3 === 0 ? '#FFE465' : '#A9FFE3';
              ctx.globalAlpha = Math.sin(z * Math.PI) * 0.85 * fadeOut;
              ctx.lineWidth = 1.5 + z * 5;
              ctx.setLineDash(i % 2 === 0 ? [28, 18] : []);
              ctx.beginPath();
              ctx.arc(0, 0, radius, 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();
            }

            // 高速垂直/放射穿岩液态流光束
            for (let s = 0; s < 36; s++) {
              const ang = (s / 36) * Math.PI * 2 + tp * 0.6;
              const innerR = 45 + ((s * 37 + tp * 900) % 280);
              const outerR = innerR + 120 + (s % 5) * 45;
              ctx.save();
              ctx.strokeStyle = s % 4 === 0 ? '#FFF7D6' : '#5FF5C8';
              ctx.globalAlpha = 0.55 * fadeOut;
              ctx.lineWidth = 2 + (s % 3);
              ctx.beginPath();
              ctx.moveTo(cx + Math.cos(ang) * innerR, cy + Math.sin(ang) * innerR);
              ctx.lineTo(cx + Math.cos(ang) * outerR, cy + Math.sin(ang) * outerR);
              ctx.stroke();
              ctx.restore();
            }

            // 破顶跃出瞬间强光爆闪
            if (tp > 0.68 && tp < 0.88) {
              const flashAlpha = Math.sin(((tp - 0.68) / 0.2) * Math.PI);
              ctx.fillStyle = `rgba(240, 255, 248, ${flashAlpha * 0.92})`;
              ctx.fillRect(0, 0, w, h);
            }
          }
        }
      }

      if (progress < 1) {
        animId = window.requestAnimationFrame(run);
      } else {
        setAscendActive(false);
        emitParticleBurst(window.innerWidth / 2, window.innerHeight * 0.45, 'zonai');
        onAscendComplete();
      }
    };

    animId = window.requestAnimationFrame(run);
    return () => window.cancelAnimationFrame(animId);
  }, [ascendTrigger, onAscendComplete]);

  // ===== 3. 倒转乾坤（Recall）：全站黑白静止 + 金色逆转时钟 + 真实倒放历史 =====
  useEffect(() => {
    if (recallTrigger === 0) return;

    setRecallActive(true);
    onRecallStateChange(true);
    playRecallRewind();

    // 1) 把所有被究极手拖动乱飞的卡片带金色光晕倒流飞回原位！
    const rewoundPanels = resetAllPanels(true);

    // 2) 真实倒放用户的滚动历史轨迹
    const history = [...scrollHistoryRef.current];
    if (history.length < 3) {
      // 如果用户还没怎么滚过，演示从当前位置倒流回顶部或跳往英雄的足迹
      const startY = window.scrollY;
      const targetY = startY > 200 ? 0 : Math.min(2400, document.documentElement.scrollHeight - window.innerHeight);
      for (let i = 0; i <= 18; i++) {
        const t = i / 18;
        history.push(Math.round(targetY + (startY - targetY) * t));
      }
    }

    let step = history.length - 1;
    const rewindInterval = window.setInterval(() => {
      if (step < 0) {
        window.clearInterval(rewindInterval);
        return;
      }
      window.scrollTo({ top: history[step], behavior: 'auto' });
      step -= 1;
    }, 45);

    const endTimer = window.setTimeout(() => {
      window.clearInterval(rewindInterval);
      scrollHistoryRef.current = [window.scrollY];
      setRecallActive(false);
      onRecallStateChange(false);
      onRecallComplete(rewoundPanels);
    }, 1550);

    return () => {
      window.clearInterval(rewindInterval);
      window.clearTimeout(endTimer);
    };
  }, [recallTrigger, onRecallStateChange, onRecallComplete, resetAllPanels]);

  return (
    <>
      {/* 1. 究极手激活时的绿色操控 HUD + 实时牵引光束 Canvas */}
      <AnimatePresence>
        {ultrahandOn && (
          <>
            <canvas
              ref={beamCanvasRef}
              className="fixed inset-0 z-[85] pointer-events-none"
            />
            <motion.div
              data-ultrahand-hud="true"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="fixed top-16 left-1/2 -translate-x-1/2 z-[90] w-[94vw] max-w-2xl"
            >
              <div className="flex flex-wrap items-center justify-between gap-2.5 px-4 py-2.5 rounded-[4px] bg-[#0B1C16]/94 border border-[#4FE3B5] shadow-[0_0_32px_rgba(79,227,181,0.42)] backdrop-blur-md">
                <div className="flex items-center gap-2 text-xs sm:text-sm italic font-semibold text-[#D6FFF1]">
                  <Hand className={`w-4 h-4 text-[#4FE3B5] ${isHolding ? 'scale-125' : ''}`} />
                  <span>
                    {isHolding
                      ? '隔空抓取中！拖动鼠标移动，按 [Q]/[E] 旋转卡片！'
                      : '究极手已激活 · 按住页面任意石碑/卡片即可隔空拖拽！'}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {grabbedCount > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        playUltrahandGrab(false);
                        resetAllPanels(false);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[3px] bg-[#FFE465]/18 hover:bg-[#FFE465]/30 border border-[#FFE465]/75 text-xs font-semibold italic text-[#FFE465]"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>归位 ({grabbedCount}) [R]</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onExitUltrahand}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[3px] bg-black/60 hover:bg-black/85 border border-[#4FE3B5]/55 text-xs italic text-[#4FE3B5]"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>退出 [ESC]</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* 2. 通天术（Ascend）全屏 3D 翠绿穿岩隧道 Canvas */}
      {ascendActive && (
        <div className="fixed inset-0 z-[130] pointer-events-none flex items-center justify-center">
          <canvas ref={ascendCanvasRef} className="w-full h-full" />
          <div className="absolute bottom-14 px-5 py-2 rounded-[4px] bg-black/70 border border-[#4FE3B5] text-sm font-hyrule tracking-[0.28em] text-[#4FE3B5] shadow-[0_0_24px_rgba(79,227,181,0.5)]">
            ASCEND · 通天术穿岩中…
          </div>
        </div>
      )}

      {/* 3. 倒转乾坤（Recall）巨型金色逆时针时钟投影 */}
      <AnimatePresence>
        {recallActive && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[125] pointer-events-none flex flex-col items-center justify-center"
            style={{
              background:
                'radial-gradient(circle at center, rgba(255,228,101,0.14) 0%, rgba(18,16,10,0.45) 75%)',
            }}
          >
            <motion.svg
              viewBox="0 0 320 320"
              initial={{ scale: 0.75, rotate: 45 }}
              animate={{ scale: 1.08, rotate: -180 }}
              transition={{ duration: 1.5, ease: 'easeInOut' }}
              className="w-64 h-64 sm:w-80 sm:h-80 drop-shadow-[0_0_34px_rgba(255,228,101,0.85)]"
              fill="none"
            >
              <circle cx="160" cy="160" r="142" stroke="#FFE465" strokeWidth="3" strokeDasharray="16 8" />
              <circle cx="160" cy="160" r="118" stroke="#FFE465" strokeWidth="1.8" />
              <circle cx="160" cy="160" r="90" stroke="#4FE3B5" strokeWidth="1.5" strokeDasharray="6 6" />
              {/* 12 刻度 */}
              {Array.from({ length: 12 }).map((_, i) => {
                const a = (i / 12) * Math.PI * 2;
                return (
                  <line
                    key={i}
                    x1={160 + Math.cos(a) * 102}
                    y1={160 + Math.sin(a) * 102}
                    x2={160 + Math.cos(a) * 116}
                    y2={160 + Math.sin(a) * 116}
                    stroke="#FFE465"
                    strokeWidth={i % 3 === 0 ? '3.5' : '1.6'}
                  />
                );
              })}
              {/* 逆时针指针 */}
              <line x1="160" y1="160" x2="160" y2="66" stroke="#FFF9D6" strokeWidth="4" strokeLinecap="round" />
              <line x1="160" y1="160" x2="225" y2="160" stroke="#FFE465" strokeWidth="3" strokeLinecap="round" />
              <circle cx="160" cy="160" r="9" fill="#FFE465" />
            </motion.svg>

            <div className="mt-4 px-5 py-2 rounded-[4px] bg-black/80 border border-[#FFE465] font-hyrule text-sm sm:text-base tracking-[0.26em] text-[#FFE465] shadow-[0_0_24px_rgba(255,228,101,0.5)]">
              RECALL · 倒转乾坤时光回溯中…
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
