import React, { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Zap } from 'lucide-react';
import { playBlackFlash, playDomainShatter } from '../../utils/sound';

export interface ClashFighter {
  id: string;
  name: string;
  domainName: string;
  image: string;
  accent: string;
}

interface DomainClashModalProps {
  open: boolean;
  challenger: ClashFighter | null;
  defender: ClashFighter | null;
  onCancel: () => void;
  onVictory: (winnerId: string) => void;
}

/**
 * 《咒术回战》领域对撞（DOMAIN CLASH）：
 * - 当场上已有领域展开时再发动另一位人物的领域，直接进入双领域实时角力！
 * - 狂点屏幕或连按空格将压制条推至 100%，触发结界玻璃碎裂爆破，接管全场！
 */
export const DomainClashModal: React.FC<DomainClashModalProps> = ({
  open,
  challenger,
  defender,
  onCancel,
  onVictory,
}) => {
  const [power, setPower] = useState(50);
  const [shattering, setShattering] = useState(false);
  const [clicks, setClicks] = useState(0);

  useEffect(() => {
    if (!open) return;
    setPower(50);
    setShattering(false);
    setClicks(0);
  }, [open, challenger?.id, defender?.id]);

  // 对手领域持续反推压力
  useEffect(() => {
    if (!open || shattering) return;
    const id = window.setInterval(() => {
      setPower((p) => Math.max(18, p - 1.55));
    }, 90);
    return () => window.clearInterval(id);
  }, [open, shattering]);

  const pushPower = useCallback(() => {
    if (shattering || !challenger) return;
    setClicks((c) => c + 1);
    playBlackFlash();
    setPower((prev) => {
      const next = Math.min(100, prev + 9.5);
      if (next >= 100) {
        setShattering(true);
        playDomainShatter();
        window.setTimeout(() => {
          onVictory(challenger.id);
        }, 720);
      }
      return next;
    });
  }, [shattering, challenger, onVictory]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.key === 'Enter') {
        e.preventDefault();
        pushPower();
      } else if (e.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, pushPower, onCancel]);

  if (!open || !challenger || !defender) return null;

  return (
    <div
      onClick={pushPower}
      className={`fixed inset-0 z-[240] overflow-hidden select-none cursor-pointer bg-black ${
        clicks > 0 ? 'blood-moon-shake' : ''
      }`}
    >
      {/* 左侧：挑战者领域半壁 */}
      <div
        className="absolute inset-y-0 left-0 overflow-hidden transition-all duration-100"
        style={{ width: `${power}%` }}
      >
        <img
          src={challenger.image}
          alt={challenger.name}
          className="w-full h-full object-cover object-top scale-105 brightness-75 contrast-125"
        />
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(90deg, rgba(4,4,10,0.45), ${challenger.accent}55)`,
          }}
        />
        <div className="absolute left-6 sm:left-12 top-1/2 -translate-y-1/2 space-y-2 max-w-[42vw]">
          <span
            className="inline-block px-2.5 py-0.5 text-[11px] font-mono-tech font-black text-black"
            style={{ backgroundColor: challenger.accent }}
          >
            YOUR DOMAIN · 压制方
          </span>
          <div className="font-hyrule text-3xl sm:text-5xl font-black text-white drop-shadow-[0_4px_18px_rgba(0,0,0,0.95)]">
            {challenger.domainName}
          </div>
          <div className="text-xs sm:text-sm font-bold text-white/90">{challenger.name}</div>
        </div>
      </div>

      {/* 右侧：防守者原领域半壁（被推爆时碎裂） */}
      <motion.div
        animate={shattering ? { opacity: 0, scale: 1.25, filter: 'blur(12px)' } : { opacity: 1 }}
        transition={{ duration: 0.55 }}
        className="absolute inset-y-0 right-0 overflow-hidden transition-all duration-100"
        style={{ width: `${100 - power}%` }}
      >
        <img
          src={defender.image}
          alt={defender.name}
          className="w-full h-full object-cover object-top scale-105 brightness-65 contrast-125"
        />
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(270deg, rgba(4,4,10,0.5), ${defender.accent}55)`,
          }}
        />
        <div className="absolute right-6 sm:right-12 top-1/2 -translate-y-1/2 text-right space-y-2 max-w-[42vw]">
          <span
            className="inline-block px-2.5 py-0.5 text-[11px] font-mono-tech font-black text-black"
            style={{ backgroundColor: defender.accent }}
          >
            RIVAL DOMAIN · 原领域
          </span>
          <div className="font-hyrule text-3xl sm:text-5xl font-black text-white drop-shadow-[0_4px_18px_rgba(0,0,0,0.95)]">
            {defender.domainName}
          </div>
          <div className="text-xs sm:text-sm font-bold text-white/90">{defender.name}</div>
        </div>
      </motion.div>

      {/* 中央咒力对撞撕裂光缝 */}
      <div
        className="absolute inset-y-0 w-2 -translate-x-1/2 pointer-events-none transition-all duration-100"
        style={{
          left: `${power}%`,
          background: '#FFFFFF',
          boxShadow: `0 0 28px #FFFFFF, 0 0 70px ${challenger.accent}, 0 0 90px ${defender.accent}`,
        }}
      />

      {/* 玻璃结界碎裂碎片动画 */}
      {shattering && (
        <div className="absolute inset-0 z-30 pointer-events-none flex items-center justify-center">
          {Array.from({ length: 18 }).map((_, i) => {
            const ang = (i / 18) * Math.PI * 2;
            const dist = 260 + (i % 4) * 110;
            return (
              <motion.div
                key={i}
                initial={{ x: 0, y: 0, rotate: 0, opacity: 1, scale: 1 }}
                animate={{
                  x: Math.cos(ang) * dist,
                  y: Math.sin(ang) * dist,
                  rotate: (i % 2 === 0 ? 1 : -1) * 280,
                  opacity: 0,
                  scale: 0.4,
                }}
                transition={{ duration: 0.68, ease: 'easeOut' }}
                className="absolute w-14 h-14 border border-white/80 bg-white/25 backdrop-blur-xs"
                style={{
                  clipPath: 'polygon(12% 0%, 100% 25%, 78% 100%, 0% 82%)',
                  boxShadow: `0 0 24px ${challenger.accent}`,
                }}
              />
            );
          })}
          <motion.div
            initial={{ scale: 2.2, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="font-hyrule text-5xl sm:text-7xl font-black text-white tracking-widest"
            style={{ textShadow: `0 0 36px ${challenger.accent}, 4px 4px 0 #000` }}
          >
            結界破壊!!
          </motion.div>
        </div>
      )}

      {/* 顶部角力 HUD + 提示 */}
      <div className="fixed top-6 inset-x-0 z-20 flex flex-col items-center gap-2.5 px-4 pointer-events-none">
        <div className="px-4 py-1.5 rounded-full bg-black/85 border border-white/25 font-mono-tech text-xs font-black tracking-[0.3em] text-white flex items-center gap-2">
          <Zap className="w-4 h-4 text-[#FACC15]" />
          <span>DOMAIN CLASH · 领域对撞！</span>
        </div>

        {/* 压制进度条 */}
        <div className="w-full max-w-xl h-4 rounded-full bg-black/85 border-2 border-white/40 overflow-hidden p-0.5">
          <div
            className="h-full rounded-full transition-all duration-100"
            style={{
              width: `${power}%`,
              background: `linear-gradient(90deg, ${challenger.accent}, #FFFFFF)`,
              boxShadow: `0 0 18px ${challenger.accent}`,
            }}
          />
        </div>

        <div className="px-4 py-1.5 rounded bg-black/80 text-xs sm:text-sm font-bold text-[#FEF08A] animate-pulse">
          {shattering
            ? `✦ ${challenger.domainName} 压制成功！结界碎裂！`
            : '⚡ 疯狂点击屏幕任意处 或 连按 [空格键] 推爆对方领域！'}
        </div>
      </div>

      {/* 右上取消按钮 */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onCancel();
        }}
        className="fixed top-5 right-5 z-40 px-3 py-1.5 rounded bg-black/80 hover:bg-black text-white/80 hover:text-white border border-white/25 text-xs font-mono-tech"
      >
        放弃对撞 [ESC]
      </button>
    </div>
  );
};
