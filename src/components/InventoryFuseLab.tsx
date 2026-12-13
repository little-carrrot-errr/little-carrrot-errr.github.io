import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Cog,
  Cpu,
  Gem,
  ScrollText,
  Shield,
  Sparkles,
  Sword,
  Wand2,
} from 'lucide-react';
import {
  FUSE_BASES,
  FUSE_MATERIALS,
  FUSE_RECIPES,
  FuseResult,
  INVENTORY_ITEMS,
  InventoryItem,
} from '../data/profile';
import { emitParticleBurst, playFuseChime, playTabSwitch } from '../utils/sound';
import { HyruleEra } from './ThreeHyruleHero';

interface InventoryFuseLabProps {
  era: HyruleEra;
  korokSlot?: React.ReactNode;
  onFuseSuccess?: (result: FuseResult) => void;
}

const ItemIcon: React.FC<{ iconKey: InventoryItem['iconKey']; color: string; className?: string }> = ({
  iconKey,
  color,
  className = 'w-6 h-6',
}) => {
  const props = { className, style: { color } };
  switch (iconKey) {
    case 'sword':
      return <Sword {...props} />;
    case 'shield':
      return <Shield {...props} />;
    case 'rune':
      return <Cpu {...props} />;
    case 'gear':
      return <Cog {...props} />;
    case 'scroll':
      return <ScrollText {...props} />;
    default:
      return <Gem {...props} />;
  }
};

/**
 * 1. 正宗 BotW / TotK 背包装备栏（技术栈网格 + 右侧武器属性图鉴面板）
 * 2. 创意玩法：王国之泪「余料建造（FUSE）」工程技能融合实验室
 */
export const InventoryFuseLab: React.FC<InventoryFuseLabProps> = ({
  era,
  korokSlot,
  onFuseSuccess,
}) => {
  const [filter, setFilter] = useState<'all' | 'agent' | 'llm' | 'backend'>('all');
  const [selectedId, setSelectedId] = useState<string>(INVENTORY_ITEMS[0].id);

  // 余料建造状态
  const [baseId, setBaseId] = useState<string>(FUSE_BASES[0].id);
  const [matId, setMatId] = useState<string>(FUSE_MATERIALS[0].id);
  const [fusedResult, setFusedResult] = useState<FuseResult | null>(null);
  const [isFusing, setIsFusing] = useState(false);

  const eraAccent = era === 'totk' ? '#4FE3B5' : '#3CD3FC';

  const visibleItems =
    filter === 'all'
      ? INVENTORY_ITEMS
      : INVENTORY_ITEMS.filter((it) => it.category === filter);

  const selectedItem =
    visibleItems.find((it) => it.id === selectedId) ?? visibleItems[0] ?? INVENTORY_ITEMS[0];

  const selectedBase = FUSE_BASES.find((b) => b.id === baseId) ?? FUSE_BASES[0];
  const selectedMat = FUSE_MATERIALS.find((m) => m.id === matId) ?? FUSE_MATERIALS[0];

  const handleFuse = (e: React.MouseEvent) => {
    playFuseChime();
    emitParticleBurst(e.clientX, e.clientY, 'zonai');
    setIsFusing(true);
    setTimeout(() => {
      const key = `${baseId}+${matId}`;
      const res = FUSE_RECIPES[key] ?? FUSE_RECIPES['base-sandbox+mat-mq'];
      setFusedResult(res);
      setIsFusing(false);
      onFuseSuccess?.(res);
    }, 360);
  };

  return (
    <section id="arsenal" className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pb-16">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
        <div>
          <div
            className="font-mono-tech text-xs tracking-[0.2em] uppercase"
            style={{ color: eraAccent }}
          >
            HYRULE INVENTORY & ZONAI FUSE LAB · 装备背包与余料建造
          </div>
          <h2 className="font-hyrule text-2xl sm:text-3xl font-bold text-[#E9E1D1] mt-0.5 drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
            冒险装备栏 · 核心技术栈
          </h2>
        </div>
        {korokSlot}
      </div>

      {/* ==================== 上半区：BotW / TotK 正宗背包网格 + 属性面板 ==================== */}
      <div className="hyrule-panel p-4 sm:p-6 mb-6">
        {/* 分类页签 */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-[#E2DED3]/20">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all' as const, label: '全部装备' },
              { id: 'agent' as const, label: 'Agent 工程与协议' },
              { id: 'llm' as const, label: 'LLM 应用与治理' },
              { id: 'backend' as const, label: '高并发后端与云原生' },
            ].map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    playTabSwitch();
                    setFilter(tab.id);
                    const nextFirst =
                      tab.id === 'all'
                        ? INVENTORY_ITEMS[0]
                        : INVENTORY_ITEMS.find((i) => i.category === tab.id);
                    if (nextFirst) setSelectedId(nextFirst.id);
                  }}
                  className={`px-3 py-1.5 text-xs font-medium italic rounded-[3px] border transition-all ${
                    active
                      ? 'bg-[#FFE465]/18 border-[#FFE465] text-[#FFE465] shadow-[inset_0_0_8px_rgba(255,228,101,0.3)]'
                      : 'bg-black/45 border-[#E2DED3]/20 text-[#E9E1D1]/70 hover:text-[#E9E1D1]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          <span className="font-mono-tech text-[11px] text-[#E9E1D1]/60">
            点击任意装备格查看武器属性与工程战绩
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* 左侧：游戏内 3 列道具方格 */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {visibleItems.map((item) => {
              const isSelected = item.id === selectedItem.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    playTabSwitch();
                    setSelectedId(item.id);
                  }}
                  className={`relative text-left p-3 rounded-[4px] border transition-all ${
                    isSelected
                      ? 'hyrule-corners bg-[#221F18] border-[#FFE465] shadow-[inset_0_0_12px_rgba(255,228,101,0.32),0_0_14px_rgba(255,228,101,0.2)]'
                      : 'bg-black/55 border-[#E2DED3]/20 hover:border-[#E2DED3]/55 hover:bg-black/70'
                  }`}
                >
                  {isSelected && (
                    <>
                      <span className="hc-tl" />
                      <span className="hc-tr" />
                      <span className="hc-bl" />
                      <span className="hc-br" />
                    </>
                  )}

                  <div className="flex items-start justify-between mb-2">
                    <div
                      className="w-10 h-10 rounded-[3px] bg-black/65 border border-[#E2DED3]/20 flex items-center justify-center"
                      style={{ boxShadow: isSelected ? `0 0 12px ${item.accent}44` : 'none' }}
                    >
                      <ItemIcon iconKey={item.iconKey} color={item.accent} className="w-5 h-5" />
                    </div>
                    <div className="flex flex-col items-end">
                      <span className="font-mono-tech text-xs font-bold text-[#FFE465]">
                        ⚔ {item.power}
                      </span>
                      <span className="text-[10px] italic text-[#E9E1D1]/55">{item.rank}</span>
                    </div>
                  </div>

                  <div className="text-xs font-semibold italic text-[#E9E1D1] line-clamp-1">
                    {item.name}
                  </div>
                  <div className="text-[10px] text-[#E9E1D1]/55 mt-0.5 line-clamp-1">
                    {item.tags.slice(0, 2).join(' · ')}
                  </div>
                </button>
              );
            })}
          </div>

          {/* 右侧：海拉鲁武器图鉴详情面板 */}
          <div className="lg:col-span-5 flex">
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedItem.id}
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -6 }}
                transition={{ duration: 0.18 }}
                className="w-full rounded-[4px] p-5 bg-black/65 border border-[#E2DED3]/30 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3 border-b border-[#E2DED3]/20 pb-3">
                    <div>
                      <div
                        className="font-mono-tech text-[10px] uppercase tracking-wider"
                        style={{ color: selectedItem.accent }}
                      >
                        {selectedItem.categoryLabel} · {selectedItem.rank}级武装
                      </div>
                      <h3 className="font-hyrule text-lg sm:text-xl font-bold text-[#FFE465] mt-0.5">
                        {selectedItem.name}
                      </h3>
                    </div>
                    <div className="px-2.5 py-1 bg-[#FFE465]/12 border border-[#FFE465]/50 text-right shrink-0">
                      <div className="text-[9px] font-mono-tech text-[#E9E1D1]/70">熟练度</div>
                      <div className="font-mono-tech text-base font-bold text-[#FFE465]">
                        {selectedItem.power}
                      </div>
                    </div>
                  </div>

                  <p className="text-sm text-[#E9E1D1] leading-relaxed">
                    {selectedItem.summary}
                  </p>

                  <div className="rounded-[3px] p-3 bg-[#E9E1D1]/[0.04] border-l-2 border-[#FFE465]/70 text-xs italic text-[#E9E1D1]/78 leading-relaxed">
                    “{selectedItem.lore}”
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[#E2DED3]/15">
                  {selectedItem.tags.map((t) => (
                    <span
                      key={t}
                      className="font-mono-tech text-[11px] px-2 py-0.5 bg-black/70 border border-[#E2DED3]/25 text-[#E9E1D1]"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* ==================== 下半区：王国之泪创意玩法 · 余料建造（FUSE）实验室 ==================== */}
      <div className="hyrule-panel p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-[3px] bg-[#4FE3B5]/15 border border-[#4FE3B5]/60 flex items-center justify-center text-[#4FE3B5] shadow-[0_0_14px_rgba(79,227,181,0.3)]">
              <Wand2 className="w-4 h-4" />
            </span>
            <div>
              <div className="font-mono-tech text-[10px] tracking-[0.2em] text-[#4FE3B5] uppercase">
                ZONAI FUSE LAB · 创意互动实验室
              </div>
              <h3 className="font-hyrule text-lg sm:text-xl font-bold text-[#E9E1D1]">
                余料建造（FUSE）· 组合我的 AI 架构能力
              </h3>
            </div>
          </div>
          <span className="text-xs italic text-[#E9E1D1]/70">
            任选「基础架构」+「AI 余料」合成，探索 9 种真实工程战力（含 1 个神级隐藏配方！）
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          {/* 左：基础架构（3选1） */}
          <div className="lg:col-span-4 space-y-2">
            <div className="font-mono-tech text-[11px] text-[#FFE465] uppercase">
              ① 选择基础武装（Base）
            </div>
            {FUSE_BASES.map((b) => {
              const active = b.id === baseId;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => {
                    playTabSwitch();
                    setBaseId(b.id);
                  }}
                  className={`w-full text-left p-2.5 rounded-[3px] border transition-all ${
                    active
                      ? 'bg-[#20241E] border-[#4FE3B5] shadow-[inset_0_0_10px_rgba(79,227,181,0.28)]'
                      : 'bg-black/50 border-[#E2DED3]/20 hover:border-[#E2DED3]/50'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-semibold italic text-[#E9E1D1]">
                    <span>{b.name}</span>
                    <span className="font-mono-tech text-[#4FE3B5]">+{b.power}</span>
                  </div>
                  <div className="text-[11px] text-[#E9E1D1]/60 mt-0.5">{b.desc}</div>
                </button>
              );
            })}
          </div>

          {/* 中：余料建造按钮 */}
          <div className="lg:col-span-4 flex flex-col items-center justify-center gap-3 py-2">
            <div className="text-center text-xs font-mono-tech text-[#E9E1D1]/75">
              <span className="text-[#4FE3B5]">{selectedBase.short}</span>
              <span className="mx-2 text-[#FFE465]">⊕</span>
              <span className="text-[#3CD3FC]">{selectedMat.short}</span>
            </div>

            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleFuse}
              className="hyrule-btn hyrule-btn-accent px-6 py-3 text-sm font-bold italic shadow-[0_0_24px_rgba(79,227,181,0.28)]"
            >
              <Sparkles className={`w-4 h-4 text-[#4FE3B5] ${isFusing ? 'animate-spin' : ''}`} />
              <span>{isFusing ? '佐纳乌共鸣中…' : '启动余料建造 FUSE'}</span>
              <span className="hyrule-keycap">ZL</span>
            </motion.button>

            <AnimatePresence mode="wait">
              {fusedResult ? (
                <motion.div
                  key={fusedResult.title}
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className={`w-full rounded-[4px] p-3.5 border text-left ${
                    fusedResult.isSecret
                      ? 'bg-[#1C1A10]/95 border-[#FFE465] shadow-[0_0_22px_rgba(255,228,101,0.3)]'
                      : 'bg-[#0F1B17]/95 border-[#4FE3B5]/70'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span
                      className="font-mono-tech text-[10px] px-1.5 py-0.5 bg-black/60 border"
                      style={{
                        color: fusedResult.isSecret ? '#FFE465' : '#4FE3B5',
                        borderColor: fusedResult.isSecret ? '#FFE465' : '#4FE3B5',
                      }}
                    >
                      {fusedResult.rarity} · 战力 {fusedResult.power}
                    </span>
                  </div>
                  <div className="text-sm font-bold italic text-[#FFF5D6]">
                    {fusedResult.title}
                  </div>
                  <p className="text-xs text-[#E9E1D1]/85 mt-1 leading-relaxed">
                    {fusedResult.summary}
                  </p>
                  <p className="text-[11px] font-mono-tech text-[#4FE3B5] mt-1.5">
                    ✦ {fusedResult.proof}
                  </p>
                </motion.div>
              ) : (
                <div className="text-[11px] italic text-[#E9E1D1]/55 text-center">
                  点击按钮融合两侧装备，查看王卓航在真实生产中的工程组合战力
                </div>
              )}
            </AnimatePresence>
          </div>

          {/* 右：AI 余料（3选1） */}
          <div className="lg:col-span-4 space-y-2">
            <div className="font-mono-tech text-[11px] text-[#3CD3FC] uppercase">
              ② 选择 AI 工程余料（Material）
            </div>
            {FUSE_MATERIALS.map((m) => {
              const active = m.id === matId;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    playTabSwitch();
                    setMatId(m.id);
                  }}
                  className={`w-full text-left p-2.5 rounded-[3px] border transition-all ${
                    active
                      ? 'bg-[#172126] border-[#3CD3FC] shadow-[inset_0_0_10px_rgba(60,211,252,0.28)]'
                      : 'bg-black/50 border-[#E2DED3]/20 hover:border-[#E2DED3]/50'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-semibold italic text-[#E9E1D1]">
                    <span>{m.name}</span>
                    <span className="font-mono-tech text-[#3CD3FC]">+{m.power}</span>
                  </div>
                  <div className="text-[11px] text-[#E9E1D1]/60 mt-0.5">{m.desc}</div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
