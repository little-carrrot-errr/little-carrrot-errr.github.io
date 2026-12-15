import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Briefcase, FileText, Flame, Orbit, Sparkles, Sword, Zap } from 'lucide-react';
import { PROFILE } from '../data/profile';
import {
  playDomainExpansion,
  playHinokamiFlame,
  playJojoSlam,
  playSwordPull,
  playTabSwitch,
} from '../utils/sound';
import { UniverseId } from './jjk/JujutsuUniversePage';

interface DimensionPortalProps {
  onSelectUniverse: (u: Exclude<UniverseId, 'portal'>) => void;
  onSelectMinimal: () => void;
}

/**
 * 全屏「五界选择门」：
 * - 四角：四大动漫/游戏互动次元（塞尔达 / JOJO / 咒术回战 / 鬼灭之刃）
 * - 正中核心位：「正经世界 · 极简专业简历（HR / 技术面试官直通）」，零动效高信噪比，照顾偏好标准简历的面试官
 */
export const DimensionPortal: React.FC<DimensionPortalProps> = ({
  onSelectUniverse,
  onSelectMinimal,
}) => {
  const [hovered, setHovered] = useState<Exclude<UniverseId, 'portal'> | 'pro' | null>(null);

  const cards: {
    id: Exclude<UniverseId, 'portal'>;
    tag: string;
    title: string;
    en: string;
    features: string;
    cta: string;
    bg: string;
    previewImg?: string;
    accent: string;
    icon: React.FC<{ className?: string }>;
    onSound: () => void;
  }[] = [
    {
      id: 'zelda',
      tag: 'HYRULE × SWITCH',
      title: '塞尔达 · 王国之泪',
      en: 'TEARS OF THE CLOUD',
      features: '3D 大师剑 & 白龙 · 究极手抓卡片 · 通天术 · 倒转乾坤 · 血月',
      cta: '进入海拉鲁',
      bg: '/art/hyrule-sky-totk.webp',
      accent: '#4FE3B5',
      icon: Sword,
      onSound: playSwordPull,
    },
    {
      id: 'jojo',
      tag: 'ARAKI 3D STANDEE',
      title: 'JOJO · 奇妙冒险',
      en: 'BIZARRE STAND',
      features: '七大荒木线 360° 3D 立绘 · 时停飞刀 · 访客替身卡生成 · 手势结印',
      cta: '进入 JOJO',
      bg: '/art/jojo-bg-golden.webp',
      previewImg: '/art/jojo-araki-jotaro.webp?v=3',
      accent: '#FFD23F',
      icon: Zap,
      onSound: playJojoSlam,
    },
    {
      id: 'jjk',
      tag: 'DOMAIN EXPANSION',
      title: '咒术回战 · 领域展开',
      en: 'UNLIMITED VOID',
      features: '五大人物领域展开 · 领域对撞 · 秤金次拉杆柏青哥 · 摄像头结印',
      cta: '展开领域',
      bg: '/art/jjk-bg-shibuya.webp',
      previewImg: '/art/jjk-sorcerer-standee.webp',
      accent: '#38BDF8',
      icon: Orbit,
      onSound: playDomainExpansion,
    },
    {
      id: 'kimetsu',
      tag: 'UKIYO-E BREATHING',
      title: '鬼灭之刃 · 浮世绘',
      en: 'CLOUD HASHIRA',
      features: '五大剑士挂轴与呼吸奥义 · 划屏拔刀斩鬼 · WebGL 浮世绘火龙',
      cta: '全集中拔刀',
      bg: '/art/kn-bg-wisteria.webp',
      previewImg: '/art/kn-char-tanjiro.webp?v=1',
      accent: '#F97316',
      icon: Flame,
      onSound: playHinokamiFlame,
    },
  ];

  return (
    <div className="fixed inset-0 z-[130] bg-[#08070B] overflow-y-auto md:overflow-hidden flex flex-col select-none">
      {/* 顶部栏 */}
      <div className="sticky md:fixed top-0 inset-x-0 z-40 flex items-center justify-between gap-2 px-3 sm:px-6 py-2.5 sm:py-3 bg-black/82 md:bg-transparent backdrop-blur-md md:backdrop-blur-none border-b border-white/10 md:border-none">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#0A0B10]/80 border border-white/15 backdrop-blur-md min-w-0">
          <Sparkles className="w-3.5 h-3.5 text-[#E8D5A3] shrink-0" />
          <span className="font-hyrule font-bold text-xs sm:text-sm text-[#F3E7C9] truncate">
            {PROFILE.name}
          </span>
          <span className="hidden sm:inline text-white/30">|</span>
          <span className="hidden sm:inline font-mono-tech text-[11px] text-white/75">
            {PROFILE.role} · 现实简历 × 四次元互动主页
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            playTabSwitch();
            onSelectMinimal();
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0A0B10]/82 hover:bg-[#F3E7C9] text-[#F3E7C9] hover:text-[#0A0B10] border border-[#E8D5A3]/55 text-xs font-semibold transition-colors shrink-0 backdrop-blur-md"
        >
          <FileText className="w-3.5 h-3.5" />
          <span>标准简历</span>
        </button>
      </div>

      {/* 手机端置顶「现实世界 · 专业简历」暗金磨砂直通卡（与四次元视觉和谐统一） */}
      <div className="sm:hidden px-3 pt-3 pb-1 bg-[#08070B]">
        <button
          type="button"
          onClick={() => {
            playTabSwitch();
            onSelectMinimal();
          }}
          className="w-full text-left p-4 bg-[#10121B]/95 text-[#F8F5EE] border border-[#E8D5A3]/50 shadow-[0_12px_32px_rgba(0,0,0,0.75)] flex items-center justify-between gap-3 active:scale-[0.99] transition-transform"
        >
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-mono-tech font-bold text-[#E8D5A3] uppercase tracking-widest">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              REAL WORLD · HR / 面试官推荐
            </div>
            <div className="font-hyrule text-base font-bold text-white mt-0.5">
              现实世界 · 极简专业简历
            </div>
            <div className="text-[11px] text-slate-300 mt-0.5 truncate">
              创意手帐便签墙 · 可拖拽翻面 · 支持打印与 PDF 下载
            </div>
          </div>
          <span className="shrink-0 w-9 h-9 bg-[#F3E7C9] text-[#0B0D14] flex items-center justify-center">
            <ArrowRight className="w-4 h-4" />
          </span>
        </button>
      </div>

      {/* 2×2 四角动漫次元矩阵 + 中央「正经世界 · 专业简历」核心入口 */}
      <div className="relative flex-1 grid grid-cols-1 sm:grid-cols-2 grid-rows-4 sm:grid-rows-2 w-full min-h-[calc(100vh-52px)] md:h-screen">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          const isHov = hovered === card.id;
          // 桌面端把四个角落的内容略微向四个角外推，给正中「正经简历」留出优雅呼吸空间
          const cornerPad =
            idx === 0
              ? 'sm:pb-16 sm:pr-14'
              : idx === 1
                ? 'sm:pb-16 sm:pl-14'
                : idx === 2
                  ? 'sm:pt-16 sm:pr-14'
                  : 'sm:pt-16 sm:pl-14';
          return (
            <motion.button
              key={card.id}
              type="button"
              onMouseEnter={() => {
                setHovered(card.id);
                playTabSwitch();
              }}
              onMouseLeave={() => setHovered(null)}
              onClick={() => {
                card.onSound();
                onSelectUniverse(card.id);
              }}
              whileTap={{ scale: 0.985 }}
              className={`relative overflow-hidden flex flex-col items-center justify-center p-5 sm:p-6 md:p-8 ${cornerPad} text-center group border border-white/10 focus:outline-none cursor-pointer min-h-[200px] sm:min-h-[50vh]`}
            >
              {/* 背景图 */}
              <div
                className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                style={{ backgroundImage: `url('${card.bg}')` }}
              />
              <div
                className="absolute inset-0 transition-opacity duration-500"
                style={{
                  background: isHov
                    ? 'radial-gradient(circle at center, rgba(10,10,16,0.34) 0%, rgba(8,8,14,0.8) 82%)'
                    : 'radial-gradient(circle at center, rgba(10,10,16,0.56) 0%, rgba(7,7,12,0.88) 84%)',
                }}
              />

              {/* 桌面端外角角色小立绘预览 */}
              {card.previewImg && (
                <img
                  src={card.previewImg}
                  alt={card.title}
                  className={`pointer-events-none hidden xl:block absolute ${
                    idx % 2 === 0 ? 'left-5' : 'right-5'
                  } ${
                    idx < 2 ? 'top-14' : 'bottom-5'
                  } w-24 aspect-[3/4] object-cover object-top p-0.5 bg-white/90 border-2 border-black shadow-[5px_5px_0_rgba(0,0,0,0.75)] rotate-[3deg] opacity-78 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500`}
                />
              )}

              {/* 四角文案与进入按钮 */}
              <div className="relative z-10 max-w-xs flex flex-col items-center">
                <span
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-black/75 border font-mono-tech text-[10px] font-bold tracking-[0.2em] mb-1.5"
                  style={{ color: card.accent, borderColor: `${card.accent}88` }}
                >
                  <Icon className="w-3 h-3" />
                  <span>{card.tag}</span>
                </span>

                <div className="font-mono-tech text-[10px] tracking-[0.28em] text-white/65 uppercase hidden sm:block">
                  {card.en}
                </div>
                <h2
                  className="font-hyrule text-2xl sm:text-3xl font-bold text-white mt-0.5 drop-shadow-[0_4px_18px_rgba(0,0,0,0.9)]"
                  style={isHov ? { color: card.accent } : undefined}
                >
                  {card.title}
                </h2>
                <p className="mt-1.5 text-[11px] sm:text-xs text-white/85 leading-relaxed line-clamp-2">
                  {card.features}
                </p>

                <div
                  className="mt-3 inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-black border-2 transition-all group-hover:scale-105"
                  style={{
                    backgroundColor: isHov ? card.accent : 'rgba(10,10,16,0.85)',
                    color: isHov ? '#0A0A0E' : card.accent,
                    borderColor: card.accent,
                    boxShadow: isHov ? `0 0 24px ${card.accent}88` : '0 4px 12px rgba(0,0,0,0.5)',
                  }}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{card.cta}</span>
                </div>
              </div>
            </motion.button>
          );
        })}

        {/* ==================== 正中央核心位：黑曜磨砂 × 香槟金细线「现实世界 · 专业简历」枢纽 ==================== */}
        {/* 与四界分割线自然衔接的淡金十字准星光晕 */}
        <div className="pointer-events-none hidden sm:block fixed left-1/2 top-0 bottom-0 w-px -translate-x-1/2 z-20 bg-gradient-to-b from-transparent via-[#E8D5A3]/35 to-transparent" />
        <div className="pointer-events-none hidden sm:block fixed top-1/2 left-0 right-0 h-px -translate-y-1/2 z-20 bg-gradient-to-r from-transparent via-[#E8D5A3]/35 to-transparent" />

        <div className="hidden sm:flex fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-30 items-center justify-center pointer-events-none">
          <motion.button
            type="button"
            onMouseEnter={() => {
              setHovered('pro');
              playTabSwitch();
            }}
            onMouseLeave={() => setHovered(null)}
            onClick={() => {
              playTabSwitch();
              onSelectMinimal();
            }}
            whileHover={{ scale: 1.035 }}
            whileTap={{ scale: 0.985 }}
            className="pointer-events-auto group relative w-[258px] md:w-[288px] bg-[#0B0D14]/88 hover:bg-[#10131E]/95 text-[#F6F1E5] border border-[#E8D5A3]/50 hover:border-[#F3E7C9] p-4 md:p-5 text-center transition-all cursor-pointer backdrop-blur-2xl"
            style={{
              boxShadow:
                hovered === 'pro'
                  ? '0 24px 70px rgba(0,0,0,0.92), 0 0 38px rgba(232,213,163,0.28), inset 0 0 0 4px rgba(11,13,20,0.9), inset 0 0 0 5px rgba(232,213,163,0.25)'
                  : '0 22px 65px rgba(0,0,0,0.88), 0 0 24px rgba(232,213,163,0.12), inset 0 0 0 4px rgba(11,13,20,0.9), inset 0 0 0 5px rgba(232,213,163,0.16)',
            }}
          >
            {/* 四角精密香槟金定位角标（呼应四次元建筑美学） */}
            <span className="pointer-events-none absolute -top-1 -left-1 w-3 h-3 border-t-2 border-l-2 border-[#E8D5A3]" />
            <span className="pointer-events-none absolute -top-1 -right-1 w-3 h-3 border-t-2 border-r-2 border-[#E8D5A3]" />
            <span className="pointer-events-none absolute -bottom-1 -left-1 w-3 h-3 border-b-2 border-l-2 border-[#E8D5A3]" />
            <span className="pointer-events-none absolute -bottom-1 -right-1 w-3 h-3 border-b-2 border-r-2 border-[#E8D5A3]" />

            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-[#E8D5A3]/10 border border-[#E8D5A3]/35 font-mono-tech text-[10px] font-bold tracking-[0.2em] text-[#E8D5A3]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span>REAL WORLD · HR 推荐</span>
            </div>

            <div className="mt-2.5 flex items-center justify-center gap-2">
              <Briefcase className="w-4 h-4 text-[#E8D5A3] shrink-0" />
              <h2 className="font-hyrule text-xl md:text-2xl font-bold text-white tracking-wide group-hover:text-[#F6E6BC] transition-colors">
                现实世界 · 专业简历
              </h2>
            </div>

            <p className="mt-1.5 text-[11px] text-slate-300/90 leading-relaxed">
              创意手帐便签墙 · 自由拖拽 &amp; 翻面
              <br />
              零动漫干扰 · 一键打印 A4 / PDF
            </p>

            <div className="mt-3.5 inline-flex items-center justify-center gap-1.5 w-full py-2 px-3.5 bg-[#F3E7C9] group-hover:bg-white text-[#0B0D14] text-xs font-extrabold tracking-wider transition-colors shadow-sm">
              <FileText className="w-3.5 h-3.5" />
              <span>进入标准简历</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </motion.button>
        </div>
      </div>

      {/* 底部提示 */}
      <div className="pointer-events-none hidden md:block fixed bottom-3 inset-x-0 z-30 text-center px-4">
        <span className="inline-block px-4 py-1 bg-[#0A0B10]/82 border border-[#E8D5A3]/25 font-mono-tech text-[11px] text-[#E8D5A3]/80 backdrop-blur-md">
          中央直达纯白商务「现实世界简历」 · 四角探索四大动漫互动次元（随时可自由互切）
        </span>
      </div>
    </div>
  );
};
