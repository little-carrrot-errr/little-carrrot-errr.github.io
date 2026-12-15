import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Clock, Play } from 'lucide-react';
import { playOraPunch, playZaWarudo } from '../../utils/sound';

interface FrozenKnife {
  id: number;
  x: number;
  y: number;
  angle: number;
}

interface ZaWarudoOverlayProps {
  active: boolean;
  onResume: () => void;
}

/**
 * 100% 致敬 DIO 名场面：「THE WORLD · 时停！！（ZA WARUDO!!）」
 * - 激活瞬间：巨型反色球形空间冲击波炸开 + 巨型日文漫画拟声词「ザ・ワールド！！時よ止まれ！！」
 * - 9 秒真实 DIO 倒计时（1秒経過… 2秒経過…），期间点击屏幕任意处会在半空定格发光飞刀（DIO Knives）！
 * - 时间恢复瞬间（「そして時は動き出す」）：全部定格飞刀同步激射斩破屏幕！
 */
export const ZaWarudoOverlay: React.FC<ZaWarudoOverlayProps> = ({
  active,
  onResume,
}) => {
  const [secondsPassed, setSecondsPassed] = useState(0);
  const [knives, setKnives] = useState<FrozenKnife[]>([]);
  const [releasing, setReleasing] = useState(false);

  useEffect(() => {
    if (!active) {
      setSecondsPassed(0);
      setKnives([]);
      setReleasing(false);
      return;
    }

    playZaWarudo(true);
    setSecondsPassed(0);
    setReleasing(false);

    // 预置 5 把环绕屏幕中心的初始定格飞刀
    const w = window.innerWidth;
    const h = window.innerHeight;
    const cx = w / 2;
    const cy = h / 2;
    const initKnives: FrozenKnife[] = Array.from({ length: 6 }, (_, i) => {
      const ang = (i / 6) * Math.PI * 2 + 0.3;
      const rx = cx + Math.cos(ang) * Math.min(w, h) * 0.32;
      const ry = cy + Math.sin(ang) * Math.min(w, h) * 0.28;
      const toCenterDeg = (Math.atan2(cy - ry, cx - rx) * 180) / Math.PI;
      return { id: i + 1, x: rx, y: ry, angle: toCenterDeg };
    });
    setKnives(initKnives);

    const tick = window.setInterval(() => {
      setSecondsPassed((prev) => {
        if (prev >= 8) {
          window.clearInterval(tick);
          triggerRelease();
          return 9;
        }
        return prev + 1;
      });
    }, 1000);

    return () => window.clearInterval(tick);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  const triggerRelease = () => {
    if (releasing) return;
    setReleasing(true);
    playZaWarudo(false);
    window.setTimeout(() => {
      onResume();
    }, 520);
  };

  const handlePlantKnife = (e: React.MouseEvent) => {
    if (releasing) return;
    const target = e.target as HTMLElement;
    if (target.closest('button')) return;

    playOraPunch(knives.length);
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    const deg = (Math.atan2(cy - e.clientY, cx - e.clientX) * 180) / Math.PI;
    setKnives((prev) => [
      ...prev.slice(-28),
      { id: Date.now() + Math.random(), x: e.clientX, y: e.clientY, angle: deg },
    ]);
  };

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handlePlantKnife}
          className="fixed inset-0 z-[130] select-none overflow-hidden cursor-crosshair"
        >
          {/* 1. 巨型反色球形空间冲击波 */}
          <motion.div
            initial={{ scale: 0.05, opacity: 1 }}
            animate={{ scale: 4.5, opacity: 0 }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full border-[14px] border-[#FFD23F]"
            style={{
              background:
                'radial-gradient(circle, rgba(255,0,128,0.45) 0%, rgba(0,240,255,0.45) 55%, transparent 72%)',
              boxShadow: '0 0 90px #00F0FF, inset 0 0 60px #FF1E6E',
            }}
          />

          {/* 1.5 右侧破屏切入的荒木线 DIO 风纸立绘 Cut-in 霸气镇场 */}
          <motion.div
            initial={{ x: 260, rotate: 12, opacity: 0 }}
            animate={{ x: releasing ? 300 : 0, rotate: -4, opacity: releasing ? 0 : 0.96 }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
            className="pointer-events-none hidden md:block fixed right-6 bottom-12 w-56 lg:w-64 p-1.5 bg-[#FAF5E8] border-[4px] border-[#120D0A] shadow-[10px_10px_0_#FFD23F]"
          >
            <img
              src="/art/jojo-araki-dio.webp?v=3"
              alt="DIO 时停立绘"
              className="w-full aspect-[3/4] object-cover object-top"
            />
            <div className="mt-1 bg-[#120D0A] text-[#FFD23F] text-center font-jojo text-sm tracking-widest py-0.5">
              WRYYYYY!! THE WORLD
            </div>
          </motion.div>

          {/* 2. 半空定格的 DIO 飞刀阵（点击屏幕可疯狂布置更多飞刀！） */}
          {knives.map((k) => {
            const rad = (k.angle * Math.PI) / 180;
            const flyX = releasing ? Math.cos(rad) * 420 : 0;
            const flyY = releasing ? Math.sin(rad) * 420 : 0;
            return (
              <motion.div
                key={k.id}
                initial={{ scale: 1.7, opacity: 0 }}
                animate={{
                  scale: 1,
                  opacity: releasing ? 0 : 1,
                  x: flyX,
                  y: flyY,
                }}
                transition={
                  releasing
                    ? { duration: 0.36, ease: 'easeIn' }
                    : { type: 'spring', stiffness: 450, damping: 20 }
                }
                style={{
                  left: k.x,
                  top: k.y,
                  transform: `translate(-50%, -50%) rotate(${k.angle}deg)`,
                }}
                className="pointer-events-none fixed"
              >
                <svg
                  width="64"
                  height="18"
                  viewBox="0 0 64 18"
                  fill="none"
                  className="drop-shadow-[0_0_12px_rgba(255,210,63,0.95)]"
                >
                  <path d="M2 7 L16 7 L16 11 L2 11 Z" fill="#1A1228" stroke="#FFD23F" strokeWidth="1.4" />
                  <path d="M16 4 L21 4 L21 14 L16 14 Z" fill="#FFD23F" />
                  <path d="M21 5 L52 5 L63 9 L52 13 L21 13 Z" fill="#F8FAFC" stroke="#00F0FF" strokeWidth="1.3" />
                </svg>
              </motion.div>
            );
          })}

          {/* 3. 顶部 & 中央 DIO 经典时停字幕与 9 秒倒计时 */}
          <div className="pointer-events-none fixed top-14 inset-x-0 flex flex-col items-center px-4 text-center">
            <motion.div
              initial={{ scale: 2.2, opacity: 0, rotate: -6 }}
              animate={{ scale: 1, opacity: 1, rotate: -2 }}
              transition={{ duration: 0.45 }}
              className="font-jojo text-4xl sm:text-6xl tracking-wider text-[#FFD23F]"
              style={{
                textShadow: '4px 4px 0 #000, -3px -3px 0 #FF1E6E, 0 0 28px rgba(255,210,63,0.85)',
              }}
            >
              THE WORLD!! 時よ止まれ!!
            </motion.div>

            <div className="mt-3 inline-flex items-center gap-3 px-5 py-2 bg-black/90 border-2 border-[#FFD23F] shadow-[6px_6px_0_#FF1E6E]">
              <Clock className="w-5 h-5 text-[#FFD23F] animate-spin" />
              <span className="font-mono-tech text-base sm:text-xl font-black text-white">
                {releasing
                  ? 'そして時は動き出す！！（时间开始流动！）'
                  : `${secondsPassed} 秒経過……（点击屏幕布置飞刀：已定格 ${knives.length} 把）`}
              </span>
            </div>
          </div>

          {/* 底部恢复时间按钮 */}
          <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-20">
            <button
              type="button"
              onClick={triggerRelease}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#FFD23F] hover:bg-white text-black font-black text-sm sm:text-base border-[3px] border-black shadow-[6px_6px_0_#FF1E6E] active:translate-y-1 transition-all cursor-pointer"
            >
              <Play className="w-5 h-5 fill-black" />
              <span>そして時は動き出す · 发射全部飞刀并解除时停！</span>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
