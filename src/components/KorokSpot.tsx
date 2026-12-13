import React from 'react';
import { motion } from 'framer-motion';
import { KOROKS } from '../data/profile';
import { emitParticleBurst, playKorokFound } from '../utils/sound';

interface KorokSpotProps {
  korokId: number;
  found: boolean;
  onFind: (id: number, trivia: string) => void;
  variant?: 'pinwheel' | 'leaf' | 'stone' | 'sprout';
}

/**
 * 隐藏的呀哈哈（Korok）森林小精灵彩蛋：
 * - 未发现时：伪装成微晃的小风车 / 绿叶 / 小石堆 / 嫩芽
 * - 点击后：蹦出原创风格化树叶小精灵并触发「呀哈哈！被你发现了！」粒子与冷知识提示
 */
export const KorokSpot: React.FC<KorokSpotProps> = ({
  korokId,
  found,
  onFind,
  variant = 'leaf',
}) => {
  const item = KOROKS.find((k) => k.id === korokId) ?? KOROKS[0];

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    emitParticleBurst(e.clientX, e.clientY, 'korok');
    playKorokFound();
    onFind(korokId, item.trivia);
  };

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      whileHover={{ scale: 1.15 }}
      whileTap={{ scale: 0.9 }}
      title={found ? `已发现呀哈哈 #${korokId}（点击再看一次冷知识）` : `咦？这里好像藏着什么……（${item.clue}）`}
      className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full transition-all border ${
        found
          ? 'bg-[#4ADE80]/15 border-[#4ADE80]/50 text-[#86EFAC]'
          : 'bg-white/[0.03] border-white/10 hover:border-[#4ADE80]/50 text-[#9BB5CE]'
      }`}
    >
      {found ? (
        /* 蹦出的原创森林树叶小精灵图标 */
        <motion.svg
          initial={{ scale: 0.4, rotate: -25 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 450, damping: 16 }}
          viewBox="0 0 36 36"
          className="w-5 h-5"
          fill="none"
        >
          {/* 小树身 */}
          <ellipse cx="18" cy="24" rx="7" ry="8" fill="#8D6E48" stroke="#E6C26E" strokeWidth="1.2" />
          {/* 绿叶面具 */}
          <path
            d="M18 5 C26 7, 29 15, 25 22 C21 26, 15 26, 11 22 C7 15, 10 7, 18 5 Z"
            fill="#4ADE80"
            stroke="#166534"
            strokeWidth="1.3"
          />
          {/* 可爱圆豆眼与小嘴 */}
          <circle cx="15" cy="15" r="1.4" fill="#0B1626" />
          <circle cx="21" cy="15" r="1.4" fill="#0B1626" />
          <circle cx="18" cy="19" r="1.1" fill="#0B1626" />
          {/* 头顶小嫩枝 */}
          <path d="M18 5 L21 2" stroke="#E6C26E" strokeWidth="1.6" strokeLinecap="round" />
        </motion.svg>
      ) : (
        /* 未发现前的 subtle 线索图标 */
        <svg
          viewBox="0 0 28 28"
          className={`w-4 h-4 ${variant === 'pinwheel' ? 'animate-spin-slow' : 'animate-leaf-wiggle'}`}
          fill="none"
        >
          {variant === 'pinwheel' && (
            <>
              <path d="M14 14 L14 4 Q20 7 14 14 Z" fill="#E6C26E" fillOpacity="0.75" />
              <path d="M14 14 L24 14 Q21 20 14 14 Z" fill="#4ADE80" fillOpacity="0.75" />
              <path d="M14 14 L14 24 Q8 21 14 14 Z" fill="#38E8FF" fillOpacity="0.75" />
              <path d="M14 14 L4 14 Q7 8 14 14 Z" fill="#F4EBD9" fillOpacity="0.7" />
              <circle cx="14" cy="14" r="2" fill="#FFF3C4" />
            </>
          )}
          {variant === 'leaf' && (
            <path
              d="M6 21 C8 10, 16 5, 23 6 C22 14, 17 21, 6 21 Z M6 21 L18 11"
              fill="#4ADE80"
              fillOpacity="0.4"
              stroke="#4ADE80"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          )}
          {variant === 'stone' && (
            <>
              <ellipse cx="14" cy="19" rx="9" ry="5" fill="#7D96AE" fillOpacity="0.55" stroke="#C5D8EA" strokeWidth="1.2" />
              <circle cx="18" cy="13" r="3" fill="#E6C26E" fillOpacity="0.6" />
            </>
          )}
          {variant === 'sprout' && (
            <>
              <path d="M14 23 L14 12" stroke="#4ADE80" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M14 13 C8 12, 6 7, 11 6 C14 6, 14 10, 14 13 Z" fill="#4ADE80" fillOpacity="0.65" />
              <path d="M14 15 C20 14, 22 9, 17 8 C14 8, 14 12, 14 15 Z" fill="#E6C26E" fillOpacity="0.65" />
            </>
          )}
        </svg>
      )}
      <span className="font-mono-tech text-[10px]">
        {found ? '呀哈哈!' : '✦'}
      </span>
    </motion.button>
  );
};
