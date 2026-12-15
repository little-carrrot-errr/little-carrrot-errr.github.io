import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Zap } from 'lucide-react';
import { playJojoSlam, playOraPunch } from '../../utils/sound';

interface PunchBurst {
  id: number;
  x: number;
  y: number;
  text: string;
  rotate: number;
  color: string;
}

interface OraRushOverlayProps {
  targetLabel: string | null;
  onFinish: (totalHits: number) => void;
}

const CRY_WORDS = ['オラ!!', 'オラオラ!!', 'ORA!!', '無駄ァ!!', 'ドドド!!', 'BOOOOM!!'];

/**
 * 100% 高能「欧拉欧拉连打！！（ORA ORA RUSH!!）」演出：
 * - 点击任意 Boss 故障讨伐或底栏大招触发 2.4 秒极速连打
 * - 满屏紫金拳风与漫画拟声词狂炸 + 高频震屏 + 访客也可狂点屏幕加刷连击数
 * - 结束盖上经典「再起不能（RETIRED!!）」红色漫画印章！
 */
export const OraRushOverlay: React.FC<OraRushOverlayProps> = ({
  targetLabel,
  onFinish,
}) => {
  const [hits, setHits] = useState(0);
  const [bursts, setBursts] = useState<PunchBurst[]>([]);
  const [retired, setRetired] = useState(false);

  useEffect(() => {
    if (!targetLabel) {
      setHits(0);
      setBursts([]);
      setRetired(false);
      return;
    }

    setHits(0);
    setBursts([]);
    setRetired(false);

    let count = 0;
    const rushTimer = window.setInterval(() => {
      count += 1;
      playOraPunch(count);
      setHits((h) => h + 3);
      const id = Date.now() + Math.random();
      const burst: PunchBurst = {
        id,
        x: 15 + Math.random() * 70,
        y: 18 + Math.random() * 62,
        text: CRY_WORDS[count % CRY_WORDS.length],
        rotate: -22 + Math.random() * 44,
        color: count % 3 === 0 ? '#FFD23F' : count % 2 === 0 ? '#00F0FF' : '#FF1E6E',
      };
      setBursts((prev) => [...prev.slice(-14), burst]);
    }, 85);

    const retireTimer = window.setTimeout(() => {
      window.clearInterval(rushTimer);
      playJojoSlam();
      setRetired(true);
    }, 1850);

    const doneTimer = window.setTimeout(() => {
      setHits((finalHits) => {
        onFinish(finalHits);
        return finalHits;
      });
    }, 2850);

    return () => {
      window.clearInterval(rushTimer);
      window.clearTimeout(retireTimer);
      window.clearTimeout(doneTimer);
    };
  }, [targetLabel, onFinish]);

  const handleManualPunch = (e: React.MouseEvent) => {
    if (retired) return;
    playOraPunch(hits);
    setHits((h) => h + 5);
    setBursts((prev) => [
      ...prev.slice(-16),
      {
        id: Date.now() + Math.random(),
        x: (e.clientX / window.innerWidth) * 100,
        y: (e.clientY / window.innerHeight) * 100,
        text: 'オラァ!! +5',
        rotate: -18 + Math.random() * 36,
        color: '#FFD23F',
      },
    ]);
  };

  return (
    <AnimatePresence>
      {targetLabel && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleManualPunch}
          className={`fixed inset-0 z-[135] select-none overflow-hidden flex flex-col items-center justify-center cursor-pointer ${
            retired ? '' : 'jojo-ora-shake'
          }`}
          style={{
            background:
              'radial-gradient(circle at center, rgba(123,44,191,0.52) 0%, rgba(16,6,28,0.88) 78%)',
          }}
        >
          {/* 漫画高速集中线 */}
          <div className="absolute inset-0 jojo-speedlines opacity-75 pointer-events-none" />

          {/* 左侧破屏切入的荒木线承太郎风压帽指天纸立绘 Cut-in */}
          <motion.div
            initial={{ x: -260, rotate: -14, opacity: 0 }}
            animate={{ x: 0, rotate: 4, opacity: 0.96 }}
            transition={{ type: 'spring', stiffness: 280, damping: 20 }}
            className="pointer-events-none hidden md:block fixed left-6 bottom-10 w-56 lg:w-64 p-1.5 bg-[#FAF5E8] border-[4px] border-[#120D0A] shadow-[10px_10px_0_#FF1E6E]"
          >
            <img
              src="/art/jojo-araki-jotaro.webp?v=3"
              alt="星尘斗士欧拉立绘"
              className="w-full aspect-[3/4] object-cover object-top"
            />
            <div className="mt-1 bg-[#120D0A] text-[#00F0FF] text-center font-jojo text-sm tracking-widest py-0.5">
              ORA ORA ORA ORA!!
            </div>
          </motion.div>

          {/* 满屏爆裂的欧拉拟声词与冲击波 */}
          {bursts.map((b) => (
            <motion.div
              key={b.id}
              initial={{ scale: 0.35, opacity: 1 }}
              animate={{ scale: 1.35, opacity: 0 }}
              transition={{ duration: 0.42 }}
              style={{
                left: `${b.x}%`,
                top: `${b.y}%`,
                color: b.color,
                transform: `translate(-50%, -50%) rotate(${b.rotate}deg)`,
                textShadow: '4px 4px 0 #000',
              }}
              className="pointer-events-none fixed font-jojo text-3xl sm:text-5xl font-black tracking-wider"
            >
              {b.text}
            </motion.div>
          ))}

          {/* 中央连击面板 */}
          <div className="relative z-10 text-center px-6">
            <div className="inline-flex items-center gap-2 px-4 py-1 bg-black border-2 border-[#FFD23F] text-xs font-mono-tech text-[#FFD23F] mb-3">
              <Zap className="w-4 h-4 fill-[#FFD23F]" />
              <span>TARGET: {targetLabel}</span>
            </div>

            {!retired ? (
              <>
                <div
                  className="font-jojo text-6xl sm:text-8xl text-[#FFD23F] tracking-wider"
                  style={{ textShadow: '6px 6px 0 #000, -4px -4px 0 #FF1E6E' }}
                >
                  {hits} HITS!!
                </div>
                <div className="mt-2 font-black italic text-base sm:text-xl text-white drop-shadow-[2px_2px_0_#000]">
                  狂点屏幕加速「オラオラ」暴打线上故障！！
                </div>
              </>
            ) : (
              <motion.div
                initial={{ scale: 2.5, rotate: -14, opacity: 0 }}
                animate={{ scale: 1, rotate: -6, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 360, damping: 18 }}
                className="inline-block px-8 py-4 bg-[#FF1E6E] border-[5px] border-black shadow-[10px_10px_0_#000]"
              >
                <div className="font-jojo text-5xl sm:text-7xl text-[#FFD23F] tracking-widest drop-shadow-[4px_4px_0_#000]">
                  再起不能!!
                </div>
                <div className="font-mono-tech text-sm sm:text-base font-black text-white mt-1">
                  RETIRED · {hits} 连击彻底消灭线上隐患！
                </div>
              </motion.div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
