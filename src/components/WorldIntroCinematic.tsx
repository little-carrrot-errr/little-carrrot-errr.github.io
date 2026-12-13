import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { playWorldIntro } from '../utils/sound';
import { InfinityCastleIntro } from './kimetsu/InfinityCastleIntro';
import { ShibuyaIncidentIntro } from './jjk/ShibuyaIncidentIntro';

export type IntroWorldId = 'jojo' | 'jjk' | 'kimetsu';

interface WorldIntroCinematicProps {
  world: IntroWorldId;
  onComplete: () => void;
}

/**
 * 三大动漫次元专属入场过场动画（塞尔达已拥有独立的 HyruleOpeningCinematic）：
 * - JOJO：荒木线漫画分镜对角撕裂 + 巨大ゴゴゴゴ冲击 + 黄金星芒标题拍击
 * - 咒术回战：「由暗而明，黑于漆黑」墨黑帐幕垂降 + 结界咒文展开 + 红蓝瞬闪
 * - 鬼灭之刃：大正木格和纸障子门双开 + 日轮刀拔刀斩裂金光 + 紫藤花瓣飞舞
 */
export const WorldIntroCinematic: React.FC<WorldIntroCinematicProps> = ({
  world,
  onComplete,
}) => {
  // 鬼灭之刃：GPU 4 层指数无限城 200km/h 高速坠落引擎
  if (world === 'kimetsu') {
    return <InfinityCastleIntro onComplete={onComplete} />;
  }
  // 咒术回战：涉谷事变 2018.10.31 20:31 涉谷站 B5F · 五条悟 0.2 秒无量空处名场面
  if (world === 'jjk') {
    return <ShibuyaIncidentIntro onComplete={onComplete} />;
  }

  return <JoJoComicIntro onComplete={onComplete} />;
};

const JoJoComicIntro: React.FC<{ onComplete: () => void }> = ({
  onComplete,
}) => {
  const world = 'jojo' as const;
  const [phase, setPhase] = useState<'enter' | 'climax' | 'exit'>('enter');

  useEffect(() => {
    playWorldIntro(world);
    const t1 = window.setTimeout(() => setPhase('climax'), 720);
    const t2 = window.setTimeout(() => setPhase('exit'), 1950);
    const t3 = window.setTimeout(() => onComplete(), 2480);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === ' ') {
        onComplete();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.removeEventListener('keydown', onKey);
    };
  }, [world, onComplete]);

  return (
    <AnimatePresence>
      <motion.div
        key={world}
        initial={{ opacity: 1 }}
        animate={{ opacity: phase === 'exit' ? 0 : 1 }}
        transition={{ duration: 0.48, ease: 'easeInOut' }}
        className="fixed inset-0 z-[260] overflow-hidden select-none"
      >
        {/* ==================== 1. JOJO 荒木线漫画分镜入场 ==================== */}
        {world === 'jojo' && (
          <div className="relative w-full h-full bg-[#130622] flex items-center justify-center overflow-hidden">
            {/* 强烈辐射速度线 */}
            <motion.div
              initial={{ scale: 0.6, rotate: -14, opacity: 0 }}
              animate={{ scale: 1.3, rotate: 6, opacity: 0.9 }}
              transition={{ duration: 1.8, ease: 'easeOut' }}
              className="absolute inset-0 jojo-speedlines"
            />
            {/* 斜向漫画分镜条三连切入 */}
            <motion.div
              initial={{ x: '-110%', skewX: -14 }}
              animate={{ x: '0%', skewX: -14 }}
              transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
              className="absolute -left-12 top-[12%] w-[125%] h-24 bg-[#FF2E7E] border-y-[5px] border-black shadow-[0_12px_0_#000]"
            />
            <motion.div
              initial={{ x: '110%', skewX: -14 }}
              animate={{ x: '0%', skewX: -14 }}
              transition={{ duration: 0.46, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
              className="absolute -left-12 bottom-[14%] w-[125%] h-24 bg-[#FFD23F] border-y-[5px] border-black shadow-[0_12px_0_#000]"
            />

            {/* 巨型ゴゴゴゴ威压拟声词 */}
            <motion.div
              initial={{ scale: 2.2, opacity: 0, rotate: -18 }}
              animate={{ scale: 1, opacity: 0.95, rotate: -8 }}
              transition={{ duration: 0.35, delay: 0.25 }}
              className="absolute left-[8%] top-[16%] font-jojo text-6xl sm:text-8xl font-black text-[#FFD23F]"
              style={{ textShadow: '6px 6px 0 #000, -3px -3px 0 #FF2E7E' }}
            >
              ゴゴゴ
            </motion.div>
            <motion.div
              initial={{ scale: 2.2, opacity: 0, rotate: 16 }}
              animate={{ scale: 1, opacity: 0.95, rotate: 9 }}
              transition={{ duration: 0.35, delay: 0.35 }}
              className="absolute right-[8%] bottom-[16%] font-jojo text-6xl sm:text-8xl font-black text-[#00F0FF]"
              style={{ textShadow: '6px 6px 0 #000, -3px -3px 0 #FF2E7E' }}
            >
              ドドド
            </motion.div>

            {/* 中心主漫画标题拍击 */}
            <motion.div
              initial={{ scale: 2.6, opacity: 0, rotate: -10 }}
              animate={{ scale: 1, opacity: 1, rotate: -3 }}
              transition={{ duration: 0.45, delay: 0.48, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 px-7 sm:px-12 py-5 sm:py-7 bg-[#FFFDF2] border-[5px] border-black shadow-[12px_12px_0_#000] text-center max-w-[90vw]"
            >
              <div className="inline-block px-3 py-0.5 bg-[#FF2E7E] text-white font-mono-tech text-xs font-black tracking-[0.3em] border-2 border-black mb-2">
                STAND AWAKENING · 替身觉醒
              </div>
              <div
                className="font-jojo text-4xl sm:text-7xl font-black text-[#1A0833] tracking-wider"
                style={{ textShadow: '4px 4px 0 #FFD23F' }}
              >
                JOJO&apos;S BIZARRE WORLD
              </div>
              <div className="font-bold text-xs sm:text-base text-[#1A0833] mt-2 tracking-[0.22em]">
                七代替身使者 · 360° 荒木线原画展台
              </div>
            </motion.div>
          </div>
        )}

        {/* 右上跳过按钮 */}
        <button
          type="button"
          onClick={onComplete}
          className="fixed top-5 right-5 z-[270] px-3.5 py-1.5 rounded bg-black/70 hover:bg-black text-white/85 hover:text-white border border-white/25 font-mono-tech text-xs backdrop-blur-md transition-colors"
        >
          跳过入场 [ESC]
        </button>
      </motion.div>
    </AnimatePresence>
  );
};
