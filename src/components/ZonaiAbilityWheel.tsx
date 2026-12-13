import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpFromLine,
  Flame,
  Hand,
  History,
  MessageSquareQuote,
  RotateCw,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { emitParticleBurst, playFuseChime, playShrineDiscover, playTabSwitch } from '../utils/sound';

export type ZonaiAbilityId =
  | 'ascend'
  | 'ultrahand'
  | 'fuse'
  | 'recall'
  | 'sage'
  | 'bloodmoon';

interface ZonaiAbilityWheelProps {
  ultrahandOn: boolean;
  bloodMoonOn: boolean;
  onTriggerAbility: (ability: ZonaiAbilityId) => void;
  onReplayOpening: () => void;
}

const ABILITIES: {
  id: ZonaiAbilityId;
  name: string;
  en: string;
  desc: string;
  angle: number; // degrees, 0 = top
  color: string;
  icon: React.FC<{ className?: string; style?: React.CSSProperties }>;
}[] = [
  {
    id: 'ascend',
    name: '通天术',
    en: 'ASCEND',
    desc: '进入 3D 翠绿流光穿岩隧道，高速穿顶破土直返初始空岛！',
    angle: 0,
    color: '#4FE3B5',
    icon: ArrowUpFromLine,
  },
  {
    id: 'ultrahand',
    name: '究极手',
    en: 'ULTRAHAND',
    desc: '发射绿色佐纳乌牵引光束，真正隔空抓起页面任意卡片满屏拖拽 + Q/E 旋转！',
    angle: 60,
    color: '#6FD49C',
    icon: Hand,
  },
  {
    id: 'fuse',
    name: '余料建造',
    en: 'FUSE',
    desc: '直接把神级佐纳乌龙角焊到你的【大师剑鼠标光标】上，解锁金绿十字剑气斩！',
    angle: 120,
    color: '#3CD3FC',
    icon: Wand2,
  },
  {
    id: 'recall',
    name: '倒转乾坤',
    en: 'RECALL',
    desc: '全站黑白时间静止 + 巨型金色逆转时钟，真实倒放滚动并让拖乱的卡片时光倒流飞回原位！',
    angle: 180,
    color: '#FFE465',
    icon: History,
  },
  {
    id: 'sage',
    name: '贤者问答',
    en: 'SAGE Q&A',
    desc: '召唤云端贤者王卓航，开启塞尔达 RPG 面试高频架构追问对话框',
    angle: 240,
    color: '#E8C468',
    icon: MessageSquareQuote,
  },
  {
    id: 'bloodmoon',
    name: '血月试炼',
    en: 'BLOOD MOON',
    desc: '触发电影宽银幕震屏《血月降临》过场演出与全站猩红瘴气风暴！',
    angle: 300,
    color: '#FF3B5C',
    icon: Flame,
  },
];

/**
 * 100% 致敬《王国之泪》林克右手的「佐纳乌能力轮盘（Ability Wheel）」
 * - 按住或点击键盘 [L] 键，或点击左下角发光佐纳乌徽标呼出
 * - 每个能力都真正操控整个网站的视觉特效、导航或隐藏彩蛋
 */
export const ZonaiAbilityWheel: React.FC<ZonaiAbilityWheelProps> = ({
  ultrahandOn,
  bloodMoonOn,
  onTriggerAbility,
  onReplayOpening,
}) => {
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState<ZonaiAbilityId>('ultrahand');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key.toLowerCase() === 'l') {
        e.preventDefault();
        playTabSwitch();
        setOpen((o) => !o);
      } else if (e.key === 'Escape' && open) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const activeInfo = ABILITIES.find((a) => a.id === hovered) ?? ABILITIES[0];

  const handleSelect = (id: ZonaiAbilityId, e: React.MouseEvent) => {
    if (id === 'bloodmoon' || id === 'recall') {
      playShrineDiscover();
    } else {
      playFuseChime();
    }
    emitParticleBurst(e.clientX, e.clientY, id === 'bloodmoon' ? 'dragon' : 'zonai');
    setOpen(false);
    onTriggerAbility(id);
  };

  return (
    <>
      {/* 左下角常驻发光佐纳乌能力轮盘入口按钮 */}
      <div className="fixed bottom-4 left-4 z-40 flex items-center gap-2">
        <motion.button
          type="button"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.94 }}
          onClick={() => {
            playTabSwitch();
            setOpen((o) => !o);
          }}
          className="relative group flex items-center gap-2.5 px-3.5 py-2.5 rounded-[4px] bg-[#0F1815]/90 border border-[#4FE3B5]/70 shadow-[0_0_24px_rgba(79,227,181,0.32)] backdrop-blur-md hover:border-[#FFE465] transition-all"
          title="按 [L] 键呼出《王国之泪》佐纳乌能力轮盘"
        >
          <span className="relative flex items-center justify-center w-6 h-6 rounded-full bg-[#4FE3B5]/18 border border-[#4FE3B5] text-[#4FE3B5]">
            <Sparkles className="w-3.5 h-3.5 group-hover:rotate-45 transition-transform" />
          </span>
          <div className="text-left leading-tight">
            <div className="text-xs font-bold italic text-[#E9E1D1] flex items-center gap-1.5">
              <span>佐纳乌能力轮盘</span>
              <span className="hyrule-keycap">L</span>
            </div>
            <div className="font-mono-tech text-[9px] text-[#4FE3B5]">
              {ultrahandOn
                ? '究极手透视: ON'
                : bloodMoonOn
                ? '血月试炼: ACTIVE'
                : '通天 · 究极手 · 贤者 · 血月'}
            </div>
          </div>
        </motion.button>
      </div>

      {/* 全屏居中《王国之泪》环形能力轮盘浮层 */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-[105] bg-black/72 backdrop-blur-md flex flex-col items-center justify-center p-4 select-none"
          >
            {/* 顶部当前悬停能力说明 */}
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="mb-6 text-center max-w-md"
            >
              <div
                className="font-mono-tech text-xs tracking-[0.26em] uppercase"
                style={{ color: activeInfo.color }}
              >
                ZONAI ABILITY WHEEL · {activeInfo.en}
              </div>
              <h3 className="font-hyrule text-2xl sm:text-3xl font-bold text-[#FFE465] mt-1">
                {activeInfo.name}
              </h3>
              <p className="text-xs sm:text-sm italic text-[#E9E1D1]/85 mt-1">
                {activeInfo.desc}
              </p>
            </motion.div>

            {/* 发光环形佐纳乌大轮盘 */}
            <motion.div
              initial={{ scale: 0.78, rotate: -18 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0.82, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-[310px] h-[310px] sm:w-[370px] sm:h-[370px] flex items-center justify-center"
            >
              {/* 背景佐纳乌魔法双环 */}
              <svg
                viewBox="0 0 360 360"
                className="absolute inset-0 w-full h-full pointer-events-none"
                fill="none"
              >
                <circle
                  cx="180"
                  cy="180"
                  r="156"
                  stroke="#4FE3B5"
                  strokeOpacity="0.45"
                  strokeWidth="2"
                  strokeDasharray="10 6"
                />
                <circle
                  cx="180"
                  cy="180"
                  r="116"
                  stroke="#FFE465"
                  strokeOpacity="0.35"
                  strokeWidth="1.2"
                />
                <circle
                  cx="180"
                  cy="180"
                  r="58"
                  stroke="#4FE3B5"
                  strokeOpacity="0.5"
                  strokeWidth="1.5"
                />
              </svg>

              {/* 6 个环形方位能力节点 */}
              {ABILITIES.map((ab) => {
                const Icon = ab.icon;
                const rad = ((ab.angle - 90) * Math.PI) / 180;
                const radiusPct = 39; // % from center
                const left = 50 + Math.cos(rad) * radiusPct;
                const top = 50 + Math.sin(rad) * radiusPct;
                const isActive = hovered === ab.id;
                const isToggledOn =
                  (ab.id === 'ultrahand' && ultrahandOn) ||
                  (ab.id === 'bloodmoon' && bloodMoonOn);

                return (
                  <motion.button
                    key={ab.id}
                    type="button"
                    onMouseEnter={() => {
                      setHovered(ab.id);
                      playTabSwitch();
                    }}
                    onClick={(e) => handleSelect(ab.id, e)}
                    whileHover={{ scale: 1.14 }}
                    whileTap={{ scale: 0.94 }}
                    style={{
                      left: `${left}%`,
                      top: `${top}%`,
                      borderColor: isActive || isToggledOn ? ab.color : 'rgba(226,222,211,0.3)',
                      boxShadow:
                        isActive || isToggledOn ? `0 0 24px ${ab.color}66` : 'none',
                    }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[#121614]/92 border-2 flex flex-col items-center justify-center gap-1 transition-colors"
                  >
                    <Icon
                      className="w-6 h-6 sm:w-7 sm:h-7"
                      style={{ color: ab.color } as React.CSSProperties}
                    />
                    <span className="text-[11px] sm:text-xs font-bold italic text-[#E9E1D1]">
                      {ab.name}
                    </span>
                    {isToggledOn && (
                      <span
                        className="font-mono-tech text-[9px] px-1 rounded-xs bg-black/80"
                        style={{ color: ab.color }}
                      >
                        ON
                      </span>
                    )}
                  </motion.button>
                );
              })}

              {/* 轮盘中心：重播电影级开场序幕 */}
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onReplayOpening();
                }}
                className="relative z-10 w-24 h-24 rounded-full bg-black/85 border border-[#FFE465]/60 hover:border-[#FFE465] hover:shadow-[0_0_24px_rgba(255,228,101,0.4)] flex flex-col items-center justify-center gap-1 transition-all"
                title="重播电影级空岛俯冲开场"
              >
                <RotateCw className="w-5 h-5 text-[#FFE465]" />
                <span className="text-[10px] font-semibold italic text-[#FFE465]">重播开场</span>
              </button>
            </motion.div>

            <div className="mt-6 text-xs italic text-[#E9E1D1]/60 flex items-center gap-3">
              <span>点击任意佐纳乌能力立即释放</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                按 <span className="hyrule-keycap">L</span> 或 <span className="hyrule-keycap">ESC</span> 关闭
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
