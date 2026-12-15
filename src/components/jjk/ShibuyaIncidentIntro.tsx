import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { playBlackFlash, playDomainExpansion, playWorldIntro } from '../../utils/sound';

interface ShibuyaIncidentIntroProps {
  onComplete: () => void;
}

/**
 * 《咒术回战 · 涩谷事变》名场面剧场版入场动画：
 * 还原 MAPPA 第二季第 9 话「2018年10月31日 20:31 涩谷站 B5F · 五条悟 0.2 秒领域展开·无量空处」：
 * - 阶段 1 (0.0s–1.05s)：经典黑底白字涉谷事变时间戳 + 地铁暗红结界闪烁
 * - 阶段 2 (1.05s–1.90s)：五条悟扯下眼罩 · 苍蓝六眼横幅电影特写切入 +「領域展開」
 * - 阶段 3 (1.90s–3.25s)：1 帧极白冲击闪 + 0.000s → 0.200s 实时毫秒计时器 + 无量空处宇宙星流爆发！
 */
export const ShibuyaIncidentIntro: React.FC<ShibuyaIncidentIntroProps> = ({ onComplete }) => {
  const [stage, setStage] = useState<'timestamp' | 'sixeyes' | 'void'>('timestamp');
  const [impactFlash, setImpactFlash] = useState(false);
  const [timerMs, setTimerMs] = useState(0);
  const [fadeOut, setFadeOut] = useState(false);

  const warpCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    playWorldIntro('jjk');

    const t1 = window.setTimeout(() => {
      playBlackFlash();
      setStage('sixeyes');
    }, 1050);

    const tFlashOn = window.setTimeout(() => {
      setImpactFlash(true);
      playDomainExpansion();
    }, 1860);

    const tVoid = window.setTimeout(() => {
      setImpactFlash(false);
      setStage('void');
    }, 1960);

    const tFade = window.setTimeout(() => setFadeOut(true), 3180);
    const tDone = window.setTimeout(() => onCompleteRef.current(), 3620);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === ' ') onCompleteRef.current();
    };
    window.addEventListener('keydown', onKey);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(tFlashOn);
      window.clearTimeout(tVoid);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  // 0.000s → 0.200s 标志性毫秒计时器 + 60fps 宇宙星流爆发画布
  useEffect(() => {
    if (stage !== 'void') return;
    const canvas = warpCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const stars = Array.from({ length: 220 }, (_, i) => ({
      ang: Math.random() * Math.PI * 2,
      dist: 0.05 + Math.random() * 0.9,
      speed: 0.025 + Math.random() * 0.055,
      color: i % 3 === 0 ? '#FFFFFF' : i % 2 === 0 ? '#38BDF8' : '#C084FC',
      width: i % 5 === 0 ? 2.4 : 1.2,
    }));

    const start = performance.now();
    let animId = 0;

    const render = (now: number) => {
      const elapsed = Math.max(0, now - start);
      const frac = Math.min(1, elapsed / 1100);
      setTimerMs(Math.round(frac * 200));

      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2;
      const maxR = Math.hypot(w, h) * 0.65;

      ctx.clearRect(0, 0, w, h);
      ctx.lineCap = 'round';
      for (const s of stars) {
        s.dist += s.speed;
        if (s.dist > 1.25) {
          s.dist = 0.04 + Math.random() * 0.14;
          s.ang = Math.random() * Math.PI * 2;
        }
        const r1 = s.dist * maxR;
        const r2 = (s.dist + 0.16) * maxR;
        ctx.strokeStyle = s.color;
        ctx.globalAlpha = Math.min(0.9, s.dist * 1.1);
        ctx.lineWidth = s.width * (0.7 + s.dist);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(s.ang) * r1, cy + Math.sin(s.ang) * r1);
        ctx.lineTo(cx + Math.cos(s.ang) * r2, cy + Math.sin(s.ang) * r2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      animId = window.requestAnimationFrame(render);
    };

    animId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(animId);
  }, [stage]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: fadeOut ? 0 : 1 }}
      transition={{ duration: 0.44, ease: 'easeInOut' }}
      className="fixed inset-0 z-[260] bg-[#020206] overflow-hidden select-none flex items-center justify-center"
    >
      {/* ==================== 阶段 1：涉谷事变经典黑底白字时间戳 ==================== */}
      <AnimatePresence mode="wait">
        {stage === 'timestamp' && (
          <motion.div
            key="ts"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="relative w-full h-full flex items-center justify-center"
          >
            {/* 涉谷暗夜结界若隐若现闪烁背景 */}
            <div
              className="absolute inset-0 bg-cover bg-center opacity-22"
              style={{
                backgroundImage: "url('/art/jjk-bg-shibuya.webp')",
                filter: 'grayscale(0.55) contrast(1.35)',
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/85 via-black/55 to-black/90" />

            <div className="relative z-10 text-center px-6 space-y-4">
              <motion.div
                initial={{ opacity: 0, letterSpacing: '0.55em' }}
                animate={{ opacity: 1, letterSpacing: '0.32em' }}
                transition={{ duration: 0.55 }}
                className="font-mono-tech text-xs sm:text-sm text-[#FF2E54] font-bold"
              >
                SHIBUYA INCIDENT · 帳 降下確認
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.15 }}
                className="font-hyrule text-3xl sm:text-6xl font-black text-white tracking-[0.22em]"
                style={{ textShadow: '0 0 28px rgba(255,255,255,0.35)' }}
              >
                2018年10月31日 20:31
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4, delay: 0.4 }}
                className="font-hyrule text-base sm:text-2xl text-slate-300 tracking-[0.3em]"
              >
                東京メトロ副都心線 · 渋谷駅 B5F
              </motion.div>

              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.5, delay: 0.52 }}
                className="mx-auto w-56 h-[1.5px] bg-gradient-to-r from-transparent via-[#FF2E54] to-transparent"
              />
            </div>
          </motion.div>
        )}

        {/* ==================== 阶段 2：五条悟扯下眼罩 · 苍蓝六眼横幅特写切入 ==================== */}
        {stage === 'sixeyes' && (
          <motion.div
            key="eyes"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="relative w-full h-full bg-[#02030A] flex items-center justify-center overflow-hidden"
          >
            <motion.div
              initial={{ scaleY: 0.1, opacity: 0 }}
              animate={{ scaleY: 1, opacity: 1 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full h-56 sm:h-80 overflow-hidden border-y-2 border-[#38BDF8] shadow-[0_0_90px_rgba(56,189,248,0.65)]"
            >
              <motion.img
                src="/art/jjk-six-eyes-closeup.webp?v=1"
                alt="五条悟六眼觉醒"
                initial={{ scale: 1.05 }}
                animate={{ scale: 1.24 }}
                transition={{ duration: 0.85, ease: 'easeOut' }}
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/82 via-transparent to-black/75" />

              <div className="absolute inset-0 max-w-6xl mx-auto px-6 sm:px-14 flex items-center justify-between">
                <div className="space-y-1.5">
                  <div className="font-mono-tech text-[11px] sm:text-xs font-bold tracking-[0.38em] text-[#38BDF8]">
                    SIX EYES AWAKENING · 0.2 SECONDS
                  </div>
                  <div
                    className="font-hyrule text-3xl sm:text-6xl font-black text-white tracking-[0.2em]"
                    style={{ textShadow: '0 0 32px #38BDF8, 3px 3px 0 #000' }}
                  >
                    領域展開
                  </div>
                </div>
                <div className="hidden sm:block text-right">
                  <div className="font-mono-tech text-xs tracking-[0.3em] text-[#7DD3FC]">
                    DURATION LIMIT
                  </div>
                  <div
                    className="font-mono-tech text-5xl font-black text-white"
                    style={{ textShadow: '0 0 26px #38BDF8' }}
                  >
                    0.2s
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* ==================== 阶段 3：0.2 秒无量空处宇宙爆发 + 实时毫秒计时 ==================== */}
        {stage === 'void' && (
          <motion.div
            key="void"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="relative w-full h-full flex items-center justify-center overflow-hidden"
          >
            <motion.div
              initial={{ scale: 1.02 }}
              animate={{ scale: 1.32 }}
              transition={{ duration: 1.6, ease: 'easeOut' }}
              className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage: "url('/art/domain-unlimited-void.webp?v=1')",
                filter: 'contrast(1.18) saturate(1.22)',
              }}
            />
            <canvas
              ref={warpCanvasRef}
              className="pointer-events-none absolute inset-0 w-full h-full mix-blend-screen"
            />

            {/* 左上角实时 0.000s → 0.200s 涉谷经典毫秒计时器 */}
            <div className="absolute top-16 left-5 sm:left-10 z-20 px-4 py-2 bg-black/78 border-l-2 border-[#38BDF8] backdrop-blur-sm">
              <div className="font-mono-tech text-[10px] tracking-[0.3em] text-[#7DD3FC]">
                UNLIMITED VOID · SHIBUYA B5F
              </div>
              <div className="font-mono-tech text-2xl sm:text-4xl font-black text-white tracking-wider">
                0.{(timerMs / 1000).toFixed(3).slice(2)}s
              </div>
            </div>

            {/* 右侧竖排剧场标题 */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.35 }}
              className="relative z-20 flex items-center gap-5 px-7 py-6 bg-[#04050C]/82 border-y-2 border-[#38BDF8] backdrop-blur-sm shadow-[0_24px_80px_rgba(0,0,0,0.92)]"
            >
              <div
                className="kimetsu-vertical font-hyrule text-4xl sm:text-6xl font-black tracking-[0.26em] text-white"
                style={{ textShadow: '0 0 32px #38BDF8, 0 0 64px #A855F7' }}
              >
                無量空処
              </div>
              <div className="space-y-1.5 border-l border-[#38BDF8]/45 pl-5">
                <div className="font-mono-tech text-[11px] tracking-[0.34em] text-[#38BDF8] font-bold">
                  JUJUTSU KAISEN · 渋谷事変
                </div>
                <div className="font-hyrule text-2xl sm:text-4xl font-black text-white tracking-[0.18em]">
                  呪術廻戦
                </div>
                <div className="text-xs text-[#D8B4FE]">
                  五条悟 / 宿傩 / 秤金次 / 伏黑惠 / 乙骨忧太 · 五大领域全开
                </div>
                <div className="inline-block px-2 py-0.5 border border-[#DC2626] bg-[#450A0A]/90 font-hyrule text-xs font-black text-[#FCA5A5] tracking-widest">
                  特級指定
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 1 帧极高反差纯白冲击闪 */}
      {impactFlash && <div className="absolute inset-0 z-40 bg-white" />}

      {/* 2.39:1 电影宽银幕黑边 */}
      <div className="pointer-events-none fixed top-0 inset-x-0 h-10 sm:h-12 bg-black z-30 border-b border-sky-400/20" />
      <div className="pointer-events-none fixed bottom-0 inset-x-0 h-10 sm:h-12 bg-black z-30 border-t border-sky-400/20 flex items-center justify-center">
        <span className="font-mono-tech text-[10px] tracking-[0.42em] text-sky-200/70">
          JUJUTSU KAISEN · SHIBUYA INCIDENT · 0.2s DOMAIN EXPANSION
        </span>
      </div>

      {/* 跳过按钮 */}
      <button
        type="button"
        onClick={onComplete}
        className="fixed top-2.5 right-4 z-[270] px-3 py-1 rounded bg-black/80 hover:bg-[#38BDF8] hover:text-black text-sky-100 border border-sky-400/45 font-mono-tech text-xs transition-colors"
      >
        跳过入场 [ESC]
      </button>
    </motion.div>
  );
};
