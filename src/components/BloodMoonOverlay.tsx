import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Flame, ShieldCheck } from 'lucide-react';
import { playBloodMoonRumble } from '../utils/sound';

interface BloodMoonOverlayProps {
  active: boolean;
  onPurify: () => void;
}

/**
 * 终极震撼彩蛋：「血月降临（THE BLOOD MOON RISES）」
 * - 激活瞬间触发 2.0s 电影级宽银幕震屏过场（上下电影黑边 + 巨型血月急升 + 诡异低频合成音 + 红字警示）
 * - 过场结束后保留全屏猩红血月与黑红瘴气（Gloom / Malice）上升粒子风暴，支持顶部一键净化
 */
export const BloodMoonOverlay: React.FC<BloodMoonOverlayProps> = ({
  active,
  onPurify,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [cutscene, setCutscene] = useState(false);

  useEffect(() => {
    if (!active) {
      setCutscene(false);
      return;
    }
    playBloodMoonRumble();
    setCutscene(true);
    const t = window.setTimeout(() => setCutscene(false), 2100);
    return () => window.clearTimeout(t);
  }, [active]);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const onResize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    // 猩红瘴气与黑烬向上翻涌粒子
    const embers = Array.from({ length: 85 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.9,
      vy: -(1.1 + Math.random() * 2.4),
      size: 2 + Math.random() * 4.5,
      dark: Math.random() > 0.68,
      alpha: 0.35 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
    }));

    const render = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      for (const e of embers) {
        e.x += e.vx + Math.sin(t * 0.002 + e.phase) * 0.7;
        e.y += e.vy;
        if (e.y < -20) {
          e.y = h + 15;
          e.x = Math.random() * w;
        }
        ctx.save();
        ctx.globalAlpha = e.alpha;
        ctx.fillStyle = e.dark ? '#1A050A' : '#FF2442';
        ctx.shadowBlur = e.dark ? 10 : 18;
        ctx.shadowColor = '#FF1E3C';
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      animId = window.requestAnimationFrame(render);
    };

    animId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
    };
  }, [active]);

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          className="fixed inset-0 pointer-events-none z-[35] overflow-hidden"
        >
          {/* 全屏猩红血月氛围滤镜 */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 82% 18%, rgba(235,28,58,0.42) 0%, rgba(92,8,20,0.46) 45%, rgba(24,4,8,0.68) 100%)',
              mixBlendMode: 'multiply',
            }}
          />

          {/* 右上角巨大猩红血月 */}
          <motion.div
            initial={{ y: 80, scale: 0.75, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 0.92 }}
            exit={{ y: -40, opacity: 0 }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            className="absolute top-16 right-[10%] w-40 h-40 sm:w-56 sm:h-56 rounded-full"
            style={{
              background:
                'radial-gradient(circle at 38% 35%, #FF6B7A 0%, #D9142F 55%, #5C0410 100%)',
              boxShadow:
                '0 0 65px rgba(255,30,60,0.85), 0 0 140px rgba(200,10,36,0.55), inset -18px -12px 35px rgba(35,0,6,0.65)',
            }}
          />

          {/* 翻涌瘴气粒子 */}
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

          {/* 2.0s 电影级宽银幕血月过场（上下黑边 + 猩红警示大字） */}
          <AnimatePresence>
            {cutscene && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
                className="fixed inset-0 z-[135] pointer-events-none flex flex-col items-center justify-center blood-moon-shake"
                style={{
                  background:
                    'radial-gradient(circle at center, rgba(160,10,28,0.45) 0%, rgba(16,2,5,0.86) 80%)',
                }}
              >
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: '11vh' }}
                  exit={{ height: 0 }}
                  className="fixed top-0 inset-x-0 bg-black"
                />
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: '11vh' }}
                  exit={{ height: 0 }}
                  className="fixed bottom-0 inset-x-0 bg-black"
                />
                <motion.div
                  initial={{ scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1.04, opacity: 1 }}
                  exit={{ scale: 1.15, opacity: 0 }}
                  transition={{ duration: 0.7 }}
                  className="text-center px-6"
                >
                  <div className="font-mono-tech text-xs sm:text-sm tracking-[0.42em] text-[#FF5C75] uppercase mb-2">
                    THE BLOOD MOON RISES ONCE AGAIN
                  </div>
                  <div className="font-hyrule text-3xl sm:text-5xl font-bold text-[#FFE5E9] drop-shadow-[0_0_28px_rgba(255,30,60,0.95)]">
                    「血月再次升起……请务必小心」
                  </div>
                  <div className="mt-3 text-xs sm:text-sm italic text-[#FF9EAB]">
                    高并发流量与线上故障正在复活 —— 三地零 P0 结界全功率展开！
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* 顶部血月试炼横幅（可一键净化） */}
          <div className="pointer-events-auto fixed top-16 left-1/2 -translate-x-1/2 z-[60] w-[92vw] max-w-xl">
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-[4px] bg-[#1E060A]/92 border border-[#FF3B5C]/75 shadow-[0_0_32px_rgba(255,30,60,0.45)] backdrop-blur-md">
              <div className="flex items-center gap-2 text-xs sm:text-sm italic font-semibold text-[#FFD6DC]">
                <Flame className="w-4 h-4 text-[#FF3B5C] animate-pulse shrink-0" />
                <span>
                  血月降临 · 线上高并发与 P0 故障试炼已触发（三地零 P0 结界守护中）
                </span>
              </div>
              <button
                type="button"
                onClick={onPurify}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[3px] bg-[#FFE465]/18 hover:bg-[#FFE465]/30 border border-[#FFE465]/75 text-xs font-semibold italic text-[#FFE465] transition-colors shrink-0"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>净化血月</span>
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
