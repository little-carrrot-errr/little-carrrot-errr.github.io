import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FileText, Sparkles } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { playSwordPull } from '../utils/sound';

interface HyruleOpeningCinematicProps {
  visible: boolean;
  onEnterHyrule: () => void;
  onEnterMinimal: () => void;
}

/**
 * 「一进去就屌炸天」全屏电影级《王国之泪》开场序幕：
 * - 100vw × 100vh 沉浸式大空岛天际 + 经典发光大师剑竖贯标题徽标 + 金色圣光环
 * - 点击「拔剑启程 · 俯冲海拉鲁」（或按 Enter / Space）触发 1.15s 空岛跳崖俯冲穿云速度线转场
 * - 右上角提供 0 延迟「直接进入极简简历」通道，绝不拖慢赶时间的 HR / 面试官
 */
export const HyruleOpeningCinematic: React.FC<HyruleOpeningCinematicProps> = ({
  visible,
  onEnterHyrule,
  onEnterMinimal,
}) => {
  const [diving, setDiving] = useState(false);
  const divingRef = useRef(false);

  const triggerDive = useCallback(() => {
    if (divingRef.current) return;
    divingRef.current = true;
    setDiving(true);
    playSwordPull();
    window.setTimeout(() => {
      onEnterHyrule();
      window.setTimeout(() => {
        divingRef.current = false;
        setDiving(false);
      }, 400);
    }, 980);
  }, [onEnterHyrule]);

  // 与其他三大世界统一：进入海拉鲁自动播放 1.35s 序幕后自动俯冲入场，无需再次手动点击！
  useEffect(() => {
    if (!visible) {
      divingRef.current = false;
      setDiving(false);
      return;
    }
    const autoDiveTimer = window.setTimeout(() => {
      triggerDive();
    }, 1350);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === ' ') {
        e.preventDefault();
        window.clearTimeout(autoDiveTimer);
        onEnterHyrule();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(autoDiveTimer);
      window.removeEventListener('keydown', onKey);
    };
  }, [visible, triggerDive, onEnterHyrule]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.08 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[120] overflow-hidden flex flex-col items-center justify-center select-none"
        >
          {/* 1. 全屏大空岛晨曦全景（俯冲时镜头疾速推进放大） */}
          <motion.div
            animate={
              diving
                ? { scale: 1.38, filter: 'brightness(1.35) blur(3px)' }
                : { scale: [1.03, 1.08, 1.03] }
            }
            transition={
              diving
                ? { duration: 1.05, ease: [0.55, 0.05, 0.68, 0.53] }
                : { duration: 18, repeat: Infinity, ease: 'easeInOut' }
            }
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: "url('/art/hyrule-sky-totk.webp')" }}
          />

          {/* 电影宽银幕上下柔暗渐变 */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 42%, rgba(16,22,20,0.22) 0%, rgba(10,12,11,0.72) 72%, rgba(8,9,8,0.92) 100%)',
            }}
          />

          {/* 2. 缓慢旋转的巨型佐纳乌天空圣环 */}
          <motion.svg
            viewBox="0 0 600 600"
            animate={
              diving
                ? { scale: 2.6, rotate: 95, opacity: 0 }
                : { rotate: 360, scale: 1, opacity: 0.42 }
            }
            transition={
              diving
                ? { duration: 1.0, ease: 'easeIn' }
                : { duration: 75, repeat: Infinity, ease: 'linear' }
            }
            className="absolute w-[620px] sm:w-[760px] h-[620px] sm:h-[760px] pointer-events-none"
            fill="none"
          >
            <circle cx="300" cy="300" r="260" stroke="#E8C468" strokeWidth="1.2" strokeDasharray="10 8" />
            <circle cx="300" cy="300" r="222" stroke="#4FE3B5" strokeWidth="1.6" strokeDasharray="3 10" />
            <circle cx="300" cy="300" r="185" stroke="#FFE465" strokeWidth="0.9" opacity="0.7" />
            <polygon points="300,52 515,425 85,425" stroke="#E8C468" strokeWidth="1" opacity="0.55" />
            <polygon points="300,548 85,175 515,175" stroke="#4FE3B5" strokeWidth="0.9" opacity="0.45" />
          </motion.svg>

          {/* 3. 空岛俯冲穿云速度线 + 白色圣光爆发（触发俯冲时激活） */}
          <AnimatePresence>
            {diving && (
              <>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 pointer-events-none dive-speedlines"
                />
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 0.25, 0.96] }}
                  transition={{ duration: 0.98, ease: 'easeIn' }}
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      'radial-gradient(circle at 50% 50%, #FFFBE8 0%, rgba(79,227,181,0.55) 45%, rgba(14,18,16,0.92) 100%)',
                  }}
                />
              </>
            )}
          </AnimatePresence>

          {/* 右上角：HR / 面试官 0 延迟极速直达按钮 */}
          <div className="absolute top-5 right-5 z-20 flex items-center gap-2.5">
            <button
              type="button"
              onClick={onEnterHyrule}
              className="hyrule-btn px-3 py-1.5 text-xs"
            >
              <span>跳过开场</span>
              <span className="hyrule-keycap">ESC</span>
            </button>
            <button
              type="button"
              onClick={onEnterMinimal}
              className="hyrule-btn hyrule-btn-gold px-3.5 py-1.5 text-xs"
            >
              <FileText className="w-3.5 h-3.5 text-[#FFE465]" />
              <span>极简简历直达</span>
            </button>
          </div>

          {/* 4. 电影级正中主视觉标题（经典竖贯大师剑 + 海拉鲁双环标题） */}
          <motion.div
            animate={diving ? { scale: 1.18, opacity: 0, y: -26 } : { scale: 1, opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="relative z-10 text-center px-6 max-w-3xl flex flex-col items-center"
          >
            {/* 顶部细字副标 */}
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="font-mono-tech text-[11px] sm:text-xs tracking-[0.38em] text-[#4FE3B5] uppercase mb-4 flex items-center gap-2"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>HYRULE ENGINEERING EDITION · 2026</span>
              <Sparkles className="w-3.5 h-3.5" />
            </motion.div>

            {/* 竖贯发光大师剑 SVG 标题徽标 */}
            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.1 }}
              className="relative flex flex-col items-center mb-3"
            >
              <svg
                viewBox="0 0 120 150"
                className="w-16 h-20 sm:w-20 sm:h-24 drop-shadow-[0_0_24px_rgba(79,227,181,0.65)] mb-2"
                fill="none"
              >
                {/* 衔尾双龙佐纳乌圆环 */}
                <circle
                  cx="60"
                  cy="78"
                  r="42"
                  stroke="#4FE3B5"
                  strokeWidth="2.5"
                  strokeDasharray="16 5 6 5"
                  opacity="0.88"
                />
                <circle cx="60" cy="78" r="35" stroke="#FFE465" strokeWidth="1" opacity="0.65" />
                {/* 竖立大师剑剪影 */}
                <path d="M56 12 L64 12 L63 40 L57 40 Z" fill="#1F6452" stroke="#FFE465" strokeWidth="1.2" />
                <polygon points="60,4 66,12 54,12" fill="#3B4FB8" stroke="#FFE465" strokeWidth="1.1" />
                <path
                  d="M28 45 L49 38 L60 44 L71 38 L92 45 L83 54 L67 49 L60 55 L53 49 L37 54 Z"
                  fill="#3B4FB8"
                  stroke="#FFE465"
                  strokeWidth="1.3"
                />
                <polygon points="60,43 65,48 60,54 55,48" fill="#FFE465" />
                <path
                  d="M54 54 L66 54 L64 124 L60 144 L56 124 Z"
                  fill="url(#openingBlade)"
                  stroke="#DDFBFF"
                  strokeWidth="1.2"
                />
                <defs>
                  <linearGradient id="openingBlade" x1="60" y1="54" x2="60" y2="144" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#F5FDFF" />
                    <stop offset="55%" stopColor="#8BF3DA" />
                    <stop offset="100%" stopColor="#3CD3FC" />
                  </linearGradient>
                </defs>
              </svg>

              <div className="font-hyrule text-xs sm:text-sm tracking-[0.45em] text-[#E9E1D1]/85 uppercase">
                THE LEGEND OF
              </div>
              <h1 className="font-hyrule text-4xl sm:text-6xl md:text-7xl font-bold tracking-wider text-transparent bg-clip-text bg-gradient-to-b from-[#FFF9E2] via-[#F2D179] to-[#B78B32] drop-shadow-[0_6px_28px_rgba(0,0,0,0.9)] mt-1">
                {PROFILE.name}
              </h1>
              <div className="font-hyrule text-sm sm:text-lg tracking-[0.28em] text-[#4FE3B5] mt-1.5 drop-shadow-[0_0_16px_rgba(79,227,181,0.5)]">
                TEARS OF THE CLOUD AGENT
              </div>
            </motion.div>

            {/* 装饰分割线 + 个人定位 */}
            <div className="w-64 sm:w-80 hyrule-divider my-4" />

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.25 }}
              className="text-sm sm:text-base italic font-medium text-[#E9E1D1] max-w-xl leading-relaxed drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]"
            >
              {PROFILE.role} · {PROFILE.slogan}
            </motion.p>

            {/* 自动俯冲进度提示（无需额外点击，与其他世界保持一致） */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.3 }}
              className="mt-7 flex flex-col items-center gap-2.5"
            >
              <div className="w-48 h-1 rounded-full bg-white/15 overflow-hidden">
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 1.35, ease: 'easeInOut' }}
                  style={{ transformOrigin: 'left' }}
                  className="h-full bg-gradient-to-r from-[#4FE3B5] to-[#FFE465]"
                />
              </div>
              <span className="font-mono-tech text-[11px] text-[#4FE3B5] tracking-[0.26em] uppercase">
                {diving ? 'DIVING INTO HYRULE SKY ISLANDS…' : '正在俯冲降临初始空岛…'}
              </span>
            </motion.div>
          </motion.div>

          {/* 底部特性预告 */}
          <div className="absolute bottom-5 inset-x-0 text-center px-4 pointer-events-none">
            <p className="font-mono-tech text-[11px] text-[#E9E1D1]/60">
              内置 Three.js 3D 大师剑 & 白龙 · 佐纳乌能力轮盘 [L] · Switch 王泪限定机 · 余料建造 · 血月彩蛋
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
