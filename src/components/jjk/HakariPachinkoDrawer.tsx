import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, X } from 'lucide-react';
import { playHakariJackpot, playTabSwitch } from '../../utils/sound';

interface HakariPachinkoDrawerProps {
  open: boolean;
  onClose: () => void;
  onJackpotWin: () => void;
}

interface DoorEvent {
  name: string;
  prob: string;
  color: string;
  guaranteed: boolean;
}

const DOOR_TIERS: DoorEvent[] = [
  { name: '绿扉予告（低确）', prob: '25%', color: '#34D399', guaranteed: false },
  { name: '赤扉予告（高确）', prob: '68%', color: '#FB7185', guaranteed: false },
  { name: '金扉予告（激热！）', prob: '92%', color: '#FACC15', guaranteed: true },
  { name: '虹扉予告（确变必中!!）', prob: '100%', color: '#C084FC', guaranteed: true },
];

const SYMBOLS = ['7', '確', '虹', '鉄', '愛'];

/**
 * 秤金次 · CR 私铁纯爱列车「可手动下拉物理拉杆」交互式柏青哥机台：
 * - 拉下拉杆随机触发绿/红/金/虹门予告，第 3 拉保底大赏 7-7-7
 * - 中奖后立刻引爆「坐杀搏徒」4分11秒不死身 + Phonk 节拍摇摆（秤金次摇）！
 */
export const HakariPachinkoDrawer: React.FC<HakariPachinkoDrawerProps> = ({
  open,
  onClose,
  onJackpotWin,
}) => {
  const [pullCount, setPullCount] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [leverPulled, setLeverPulled] = useState(false);
  const [door, setDoor] = useState<DoorEvent | null>(null);
  const [reels, setReels] = useState<[string, string, string]>(['7', '確', '7']);
  const [resultText, setResultText] = useState('下拉右侧金属拉杆，试试你的赌徒运势！');
  const [won, setWon] = useState(false);

  if (!open) return null;

  const pullLever = () => {
    if (spinning) return;
    const nextPull = pullCount + 1;
    setPullCount(nextPull);
    setWon(false);
    setSpinning(true);
    setLeverPulled(true);
    playTabSwitch();

    window.setTimeout(() => setLeverPulled(false), 380);

    // 第 3 拉或高概率必出金门/虹门大赏，确保体验爽快不卡关
    const pickedDoor =
      nextPull >= 3
        ? DOOR_TIERS[3]
        : DOOR_TIERS[Math.floor(Math.random() * DOOR_TIERS.length)];
    setDoor(pickedDoor);
    setResultText(`${pickedDoor.name} · 期待度 ${pickedDoor.prob} · 滚轮高速旋转中…`);

    const spinTimer = window.setInterval(() => {
      setReels([
        SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
        SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
        SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
      ]);
    }, 65);

    window.setTimeout(() => {
      window.clearInterval(spinTimer);
      const isWin = pickedDoor.guaranteed || Math.random() < 0.55;
      if (isWin) {
        setReels(['7', '7', '7']);
        setWon(true);
        setSpinning(false);
        setResultText('★ 確変大当たり 7・7・7 !! 4分11秒不死身 + 秤金次摇启动!! ★');
        playHakariJackpot();
        window.setTimeout(() => {
          onJackpotWin();
          onClose();
        }, 1250);
      } else {
        setReels(['7', '7', '鉄']);
        setSpinning(false);
        setResultText('差一点点リーチ外れ！再拉一次拉杆（第 3 拉必出虹门大赏）！');
      }
    }, 1150);
  };

  return (
    <div className="fixed inset-0 z-[205] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 18 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="relative w-full max-w-lg p-[3px] rounded-2xl bg-gradient-to-b from-[#FDE047] via-[#10B981] to-[#F59E0B] shadow-[0_0_80px_rgba(16,185,129,0.55)]"
      >
        <div className="rounded-[14px] bg-[#06130F] p-5 sm:p-6 text-slate-100 space-y-5">
          {/* 顶栏 */}
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="font-mono-tech text-[11px] tracking-[0.26em] text-[#6EE7B7] font-bold">
                CR 私鉄純愛列車 · 1/239 物理拉杆机台
              </div>
              <h3 className="font-hyrule text-xl sm:text-2xl font-black text-[#FEF08A] mt-0.5">
                秤金次 · 坐杀搏徒 柏青哥
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* 门色予告状态指示灯 */}
          <div className="grid grid-cols-4 gap-1.5 text-center">
            {DOOR_TIERS.map((d) => {
              const active = door?.name === d.name;
              return (
                <div
                  key={d.name}
                  className={`py-1.5 px-1 rounded border text-[10px] font-bold transition-all ${
                    active ? 'scale-105 text-black shadow-lg' : 'bg-black/50 border-white/15 text-slate-400'
                  }`}
                  style={
                    active
                      ? { backgroundColor: d.color, borderColor: '#FFFFFF' }
                      : undefined
                  }
                >
                  {d.name.slice(0, 2)} · {d.prob}
                </div>
              );
            })}
          </div>

          {/* 主滚轮区 + 右侧可下拉物理金属拉杆 */}
          <div className="flex items-center justify-center gap-4 sm:gap-6">
            <div className="flex items-center gap-2.5 sm:gap-3 p-3.5 rounded-xl bg-[#020806] border-2 border-[#D97706] shadow-[inset_0_8px_28px_rgba(0,0,0,0.95)]">
              {reels.map((sym, idx) => (
                <div
                  key={idx}
                  className={`relative w-18 h-24 sm:w-22 sm:h-28 rounded-lg border-2 flex items-center justify-center font-hyrule text-4xl sm:text-5xl font-black overflow-hidden transition-all ${
                    won
                      ? 'bg-gradient-to-b from-[#FFFBEB] via-[#FACC15] to-[#10B981] text-[#052E16] border-white shadow-[0_0_32px_#FACC15] scale-105'
                      : 'bg-gradient-to-b from-[#0E271F] via-[#071510] to-[#0E271F] text-[#6EE7B7] border-[#34D399]/60'
                  }`}
                >
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-white/25 to-transparent" />
                  <span>{sym}</span>
                </div>
              ))}
            </div>

            {/* 物理金属拉杆 */}
            <button
              type="button"
              disabled={spinning}
              onClick={pullLever}
              title="点击下拉柏青哥金属拉杆！"
              className="group relative flex flex-col items-center cursor-pointer disabled:opacity-60"
            >
              <div className="w-4 h-24 rounded-full bg-gradient-to-r from-slate-500 via-white to-slate-600 border border-slate-300 relative overflow-visible">
                <motion.div
                  animate={{ y: leverPulled ? 68 : -8 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 18 }}
                  className="absolute -left-3.5 w-11 h-11 rounded-full bg-gradient-to-br from-[#FF4D6D] via-[#DC2626] to-[#7F1D1D] border-2 border-[#FEF08A] shadow-[0_0_24px_rgba(239,68,68,0.75)] flex items-center justify-center text-[10px] font-black text-white"
                >
                  PULL
                </motion.div>
              </div>
              <span className="mt-2 font-mono-tech text-[10px] text-[#FDE047] font-bold">
                拉杆
              </span>
            </button>
          </div>

          {/* 结果播报 + 大按钮 */}
          <div className="p-3 rounded-lg bg-black/60 border border-[#34D399]/35 text-center text-xs sm:text-sm font-bold text-[#A7F3D0]">
            {resultText}
          </div>

          <button
            type="button"
            disabled={spinning}
            onClick={pullLever}
            className="w-full py-3 rounded-lg bg-gradient-to-r from-[#059669] via-[#10B981] to-[#EAB308] hover:brightness-115 text-[#04140E] font-black text-sm tracking-widest flex items-center justify-center gap-2 shadow-[0_0_28px_rgba(16,185,129,0.5)] disabled:opacity-60"
          >
            <Sparkles className="w-4 h-4" />
            <span>{spinning ? '确变旋转中…' : `下拉拉杆开奖！（已抽 ${pullCount} 次）`}</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
