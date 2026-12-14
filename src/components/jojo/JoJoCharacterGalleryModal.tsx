import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Quote,
  Swords,
  X,
} from 'lucide-react';
import {
  JOJO_CHARACTERS,
  JOJO_PARTS,
  JOJO_PART_MAP,
  JOJO_ROLE_META,
  JoJoCharacterCard,
  JoJoPartNumber,
  JoJoRole,
  StatGrade,
} from '../../data/jojoCharacters';
import { playJojoSlam, playTabSwitch } from '../../utils/sound';

interface JoJoCharacterGalleryModalProps {
  open: boolean;
  onClose: () => void;
}

const STAT_LABELS: { key: keyof JoJoCharacterCard['stats']; label: string }[] = [
  { key: 'power', label: '破坏力' },
  { key: 'speed', label: '速度' },
  { key: 'range', label: '射程' },
  { key: 'stamina', label: '持续力' },
  { key: 'precision', label: '精密性' },
  { key: 'potential', label: '成长性' },
];

function gradeToScore(g: StatGrade): number {
  switch (g) {
    case '∞':
    case 'S':
    case '?':
      return 1;
    case 'A':
      return 0.92;
    case 'B':
      return 0.74;
    case 'C':
      return 0.56;
    case 'D':
      return 0.38;
    case 'E':
      return 0.22;
  }
}

/** 轻量正宗 JOJO 六维能力雷达图（SVG） */
const MiniStandRadar: React.FC<{
  stats: JoJoCharacterCard['stats'];
  primary: string;
  secondary: string;
}> = ({ stats, primary, secondary }) => {
  const cx = 86;
  const cy = 86;
  const maxR = 54;

  const getPoint = (idx: number, ratio: number) => {
    const angle = (Math.PI * 2 * idx) / 6 - Math.PI / 2;
    return {
      x: cx + Math.cos(angle) * maxR * ratio,
      y: cy + Math.sin(angle) * maxR * ratio,
    };
  };

  const dataPolygon = STAT_LABELS.map((s, idx) => {
    const p = getPoint(idx, gradeToScore(stats[s.key]));
    return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
  }).join(' ');

  return (
    <svg viewBox="0 0 172 172" className="w-36 h-36 sm:w-40 sm:h-40 shrink-0 select-none">
      {/* 外圆与内环刻度 */}
      {[1, 0.72, 0.44].map((r) => (
        <polygon
          key={r}
          points={STAT_LABELS.map((_, idx) => {
            const p = getPoint(idx, r);
            return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
          }).join(' ')}
          fill="none"
          stroke="#1A1310"
          strokeOpacity={r === 1 ? 0.35 : 0.16}
          strokeWidth={r === 1 ? 1.4 : 1}
        />
      ))}

      {/* 6 条轴线 */}
      {STAT_LABELS.map((s, idx) => {
        const p = getPoint(idx, 1);
        const lp = getPoint(idx, 1.28);
        return (
          <g key={s.key}>
            <line
              x1={cx}
              y1={cy}
              x2={p.x}
              y2={p.y}
              stroke="#1A1310"
              strokeOpacity="0.18"
              strokeWidth="1"
            />
            <text
              x={lp.x}
              y={lp.y}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize="9.5"
              fontWeight="800"
              fill="#2B211B"
            >
              {s.label}
            </text>
          </g>
        );
      })}

      {/* 能力多边形 */}
      <polygon
        points={dataPolygon}
        fill={primary}
        fillOpacity="0.28"
        stroke={primary}
        strokeWidth="2.2"
      />

      {/* 顶点高光点 */}
      {STAT_LABELS.map((s, idx) => {
        const p = getPoint(idx, gradeToScore(stats[s.key]));
        return (
          <circle
            key={s.key}
            cx={p.x}
            cy={p.y}
            r="3.2"
            fill={secondary}
            stroke="#1A1310"
            strokeWidth="1.2"
          />
        );
      })}
    </svg>
  );
};

export const JoJoCharacterGalleryModal: React.FC<JoJoCharacterGalleryModalProps> = ({
  open,
  onClose,
}) => {
  const [partFilter, setPartFilter] = useState<JoJoPartNumber | 'all'>('all');
  const [roleFilter, setRoleFilter] = useState<JoJoRole | 'all'>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filteredCharacters = useMemo(() => {
    return JOJO_CHARACTERS.filter((c) => {
      if (partFilter !== 'all' && c.part !== partFilter) return false;
      if (roleFilter !== 'all' && c.role !== roleFilter) return false;
      return true;
    });
  }, [partFilter, roleFilter]);

  const groupedByPart = useMemo(() => {
    const groups: { partMeta: (typeof JOJO_PARTS)[number]; chars: JoJoCharacterCard[] }[] = [];
    for (const partMeta of JOJO_PARTS) {
      const chars = filteredCharacters.filter((c) => c.part === partMeta.part);
      if (chars.length > 0) {
        groups.push({ partMeta, chars });
      }
    }
    return groups;
  }, [filteredCharacters]);

  const selectedChar = useMemo(
    () => (selectedId ? JOJO_CHARACTERS.find((c) => c.id === selectedId) ?? null : null),
    [selectedId]
  );

  const selectedIndex = useMemo(() => {
    if (!selectedId) return -1;
    const list = filteredCharacters.length > 0 ? filteredCharacters : JOJO_CHARACTERS;
    return list.findIndex((c) => c.id === selectedId);
  }, [selectedId, filteredCharacters]);

  const activePartMeta = partFilter === 'all' ? null : JOJO_PART_MAP[partFilter];

  const navigateDetail = (dir: -1 | 1) => {
    const list = filteredCharacters.length > 0 ? filteredCharacters : JOJO_CHARACTERS;
    if (list.length === 0) return;
    const idx = list.findIndex((c) => c.id === selectedId);
    const nextIdx = idx < 0 ? 0 : (idx + dir + list.length) % list.length;
    playTabSwitch();
    setSelectedId(list[nextIdx].id);
  };

  // ESC 关闭详卡或弹窗；← / → 在角色详卡中丝滑翻页
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        if (selectedId) {
          setSelectedId(null);
        } else {
          onClose();
        }
      } else if (selectedId && e.key === 'ArrowRight') {
        e.preventDefault();
        navigateDetail(1);
      } else if (selectedId && e.key === 'ArrowLeft') {
        e.preventDefault();
        navigateDetail(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  });

  // 锁定背景滚动
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="JOJO 第1–7部 18人角色卡图鉴"
      onClick={onClose}
      className="fixed inset-0 z-[200] bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-5"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ duration: 0.22 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-6xl h-[92vh] bg-[#FAF4E6] text-[#1A1310] border-[3px] border-[#1A1310] shadow-[10px_10px_0_#1A1310] flex flex-col overflow-hidden"
      >
        {/* ==================== 1. 顶部部数主题动态横幅 ==================== */}
        <div
          className="relative px-4 sm:px-6 py-4 text-white border-b-[3px] border-[#1A1310] shrink-0 transition-all duration-300"
          style={{
            background: activePartMeta
              ? activePartMeta.bannerGradient
              : 'linear-gradient(135deg, #160A24 0%, #2B1348 48%, #881337 100%)',
          }}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="px-2.5 py-0.5 text-[11px] font-mono-tech font-black tracking-widest border border-black/40"
                  style={{
                    backgroundColor: activePartMeta ? activePartMeta.secondary : '#FFD23F',
                    color: '#1A1310',
                  }}
                >
                  {activePartMeta
                    ? `${activePartMeta.partCode} · ${activePartMeta.enTitle}`
                    : 'JOJO BIZARRE GALLERY · PART 1 → PART 7'}
                </span>
                <span className="text-[11px] font-mono-tech text-white/80">
                  {activePartMeta
                    ? activePartMeta.eraTag
                    : '7 位 JOJO 主角 · 4 位核心配角 · 7 位核心反派'}
                </span>
              </div>

              <h2 className="font-jojo text-2xl sm:text-3xl tracking-wider leading-tight flex flex-wrap items-baseline gap-2">
                <span>
                  {activePartMeta
                    ? `JOJO 第 ${activePartMeta.part} 部 · 《${activePartMeta.cnTitle}》`
                    : 'JOJO 历代 18 人角色卡图鉴'}
                </span>
                {activePartMeta && (
                  <span className="text-xs sm:text-sm font-sans font-bold text-white/75 tracking-normal">
                    {activePartMeta.jpTitle}
                  </span>
                )}
              </h2>

              <p className="text-xs sm:text-sm text-white/85 max-w-3xl leading-relaxed">
                {activePartMeta
                  ? activePartMeta.coreTheme
                  : '从第一部《幻影之血》到第七部《飙马野郎》，点击任意部数切换动画主题色，点击角色卡即可翻阅替身能力、经典名台词与六维面板。'}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              title="关闭图鉴 (ESC)"
              className="w-9 h-9 bg-black/50 hover:bg-[#FFD23F] text-white hover:text-[#1A1310] border-2 border-white/40 hover:border-[#1A1310] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ==================== 2. 分部主题切换条 + 阵营筛选栏 ==================== */}
        <div className="px-4 sm:px-6 py-3 bg-[#F3EAD5] border-b-2 border-[#1A1310]/20 space-y-2.5 shrink-0">
          {/* 第 1–7 部主题色切换按钮 */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
            <button
              type="button"
              onClick={() => {
                playTabSwitch();
                setPartFilter('all');
                setSelectedId(null);
              }}
              className={`px-3 py-1.5 text-xs font-black whitespace-nowrap shrink-0 border-2 border-[#1A1310] transition-all cursor-pointer ${
                partFilter === 'all'
                  ? 'bg-[#1A1310] text-[#FFD23F] shadow-[3px_3px_0_#E62958]'
                  : 'bg-[#FFFDF6] text-[#1A1310] hover:bg-[#FFD23F]/40'
              }`}
            >
              全部 7 部 (18)
            </button>

            {JOJO_PARTS.map((p) => {
              const active = partFilter === p.part;
              return (
                <button
                  key={p.part}
                  type="button"
                  onClick={() => {
                    playTabSwitch();
                    setPartFilter(p.part);
                    setSelectedId(null);
                  }}
                  style={
                    active
                      ? {
                          backgroundColor: p.primary,
                          color: '#FFFFFF',
                          boxShadow: `3px 3px 0 ${p.secondary}`,
                        }
                      : undefined
                  }
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-black whitespace-nowrap shrink-0 border-2 border-[#1A1310] transition-all cursor-pointer ${
                    active ? '' : 'bg-[#FFFDF6] text-[#1A1310] hover:bg-white'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-[#1A1310] shrink-0"
                    style={{ backgroundColor: active ? p.secondary : p.primary }}
                  />
                  <span>
                    P{p.part} · {p.cnTitle}
                  </span>
                </button>
              );
            })}
          </div>

          {/* 阵营筛选条 + 当前展示计数 */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all' as const, label: '全部阵营 (18)' },
                  { id: 'jojo' as const, label: '★ JOJO 主角团 (7)' },
                  { id: 'ally' as const, label: '◆ 核心配角 (4)' },
                  { id: 'villain' as const, label: '☠ 核心反派团 (7)' },
                ] as const
              ).map((tab) => {
                const active = roleFilter === tab.id;
                const roleColor =
                  tab.id === 'jojo'
                    ? '#FFD23F'
                    : tab.id === 'ally'
                    ? '#0FA3B1'
                    : tab.id === 'villain'
                    ? '#E62958'
                    : '#1A1310';
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      playTabSwitch();
                      setRoleFilter(tab.id);
                      setSelectedId(null);
                    }}
                    style={
                      active
                        ? {
                            backgroundColor: roleColor,
                            color: tab.id === 'jojo' ? '#1A1310' : '#FFFFFF',
                          }
                        : undefined
                    }
                    className={`px-2.5 py-1 text-[11px] font-black border-2 border-[#1A1310] transition-colors cursor-pointer ${
                      active ? 'shadow-[2px_2px_0_#1A1310]' : 'bg-white/80 text-[#3B2E26] hover:bg-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <span className="font-mono-tech text-[11px] font-bold text-[#5C4B40]">
              当前展示 {filteredCharacters.length} / {JOJO_CHARACTERS.length} 位角色 · 点击任意卡片查看完整档案
            </span>
          </div>
        </div>

        {/* ==================== 3. 主体区域：角色卡画廊 OR 角色详卡 ==================== */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5">
          {filteredCharacters.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-14 space-y-3">
              <BookOpen className="w-10 h-10 text-[#9B8574]" />
              <div className="font-black text-base text-[#1A1310]">
                当前部数下暂无该阵营角色
              </div>
              <p className="text-xs text-[#5C4B40]">
                点击上方「全部阵营」或切换其他部数即可浏览完整 18 人阵容。
              </p>
              <button
                type="button"
                onClick={() => setRoleFilter('all')}
                className="px-4 py-1.5 bg-[#FFD23F] text-[#1A1310] font-black text-xs border-2 border-[#1A1310] shadow-[3px_3px_0_#1A1310] cursor-pointer"
              >
                重置为全部阵营
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              {groupedByPart.map(({ partMeta, chars }) => (
                <section key={partMeta.part} className="space-y-4">
                  {/* 每一部的专属动画主题色标题条 */}
                  <div
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-2 border-[#1A1310] text-white"
                    style={{
                      background: partMeta.bannerGradient,
                      boxShadow: `5px 5px 0 ${partMeta.secondary}`,
                    }}
                  >
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span
                        className="px-2.5 py-0.5 font-mono-tech text-xs font-black border border-black/40"
                        style={{ backgroundColor: partMeta.secondary, color: '#1A1310' }}
                      >
                        {partMeta.partCode}
                      </span>
                      <h3 className="font-jojo text-xl sm:text-2xl tracking-wider">
                        《{partMeta.cnTitle}》
                      </h3>
                      <span className="font-mono-tech text-[11px] tracking-widest text-white/80 uppercase">
                        {partMeta.enTitle}
                      </span>
                    </div>
                    <span className="text-[11px] text-white/85 font-medium">
                      {partMeta.eraTag}
                    </span>
                  </div>

                  {/* 角色卡片网格 */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                    {chars.map((char) => {
                      const roleMeta = JOJO_ROLE_META[char.role];
                      return (
                        <motion.button
                          key={char.id}
                          type="button"
                          whileHover={{ y: -4 }}
                          onClick={() => {
                            playJojoSlam();
                            setSelectedId(char.id);
                          }}
                          style={{
                            borderColor: '#1A1310',
                            boxShadow: `5px 5px 0 ${partMeta.primary}`,
                          }}
                          className="group text-left bg-[#FFFDF8] border-[2.5px] overflow-hidden flex flex-col transition-shadow hover:shadow-[7px_7px_0_#1A1310] cursor-pointer"
                        >
                          {/* 顶部主题色细彩条 */}
                          <div
                            className="h-1.5 w-full"
                            style={{
                              background: `linear-gradient(90deg, ${partMeta.primary}, ${partMeta.secondary})`,
                            }}
                          />

                          {/* 荒木水彩立绘区 */}
                          <div
                            className="relative aspect-[4/3.6] w-full overflow-hidden border-b-2 border-[#1A1310]"
                            style={{ backgroundColor: '#FAF3E0' }}
                          >
                            <img
                              src={char.portraitUrl}
                              alt={char.name}
                              loading="lazy"
                              className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                            />
                            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />

                            {/* 阵营徽章 */}
                            <span
                              className="absolute top-2.5 left-2.5 px-2 py-0.5 text-[10px] font-black border border-[#1A1310] shadow-[2px_2px_0_#1A1310]"
                              style={{ backgroundColor: roleMeta.bg, color: roleMeta.text }}
                            >
                              {roleMeta.icon} {roleMeta.shortLabel}
                            </span>

                            {/* 拟声词贴纸 */}
                            <span
                              className="absolute top-2.5 right-2.5 px-2 py-0.5 font-jojo text-xs tracking-wider text-white border border-[#1A1310]"
                              style={{ backgroundColor: partMeta.primary }}
                            >
                              {char.sfx}
                            </span>

                            {/* 左下能力类别 + 替身名 */}
                            <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between gap-2 text-white">
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-black/75 border border-white/25 text-[11px] font-bold truncate">
                                <Swords className="w-3 h-3 shrink-0" style={{ color: partMeta.secondary }} />
                                <span className="truncate">{char.standName}</span>
                              </span>
                            </div>
                          </div>

                          {/* 卡片文字内容 */}
                          <div className="p-4 flex-1 flex flex-col justify-between gap-2.5">
                            <div>
                              <div className="flex items-baseline justify-between gap-2">
                                <h4 className="text-base sm:text-lg font-black text-[#1A1310] group-hover:text-[#E62958] transition-colors truncate">
                                  {char.name}
                                </h4>
                                <span className="font-mono-tech text-[10px] font-bold text-[#7A6658] uppercase shrink-0">
                                  {char.abilityType}
                                </span>
                              </div>
                              <div className="text-[11px] font-bold mt-0.5" style={{ color: partMeta.primary }}>
                                {char.alias}
                              </div>
                              <p className="text-xs italic text-[#4A3B31] mt-2 line-clamp-2 leading-relaxed">
                                {char.quote}
                              </p>
                            </div>

                            <div className="pt-2.5 border-t border-[#1A1310]/12 flex items-center justify-between gap-2">
                              <div className="flex flex-wrap gap-1">
                                {char.tags.slice(0, 2).map((t) => (
                                  <span
                                    key={t}
                                    className="px-1.5 py-0.5 text-[10px] font-bold border border-[#1A1310]/25"
                                    style={{ backgroundColor: partMeta.softBg, color: '#2B211B' }}
                                  >
                                    #{t}
                                  </span>
                                ))}
                              </div>
                              <span
                                className="text-[11px] font-black shrink-0"
                                style={{ color: partMeta.primary }}
                              >
                                查看详卡 →
                              </span>
                            </div>
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>

        {/* ==================== 4. 角色详卡全屏浮层（点击任意角色卡弹出） ==================== */}
        <AnimatePresence>
          {selectedChar && (() => {
            const pMeta = JOJO_PART_MAP[selectedChar.part];
            const rMeta = JOJO_ROLE_META[selectedChar.role];
            const totalList =
              filteredCharacters.length > 0 ? filteredCharacters : JOJO_CHARACTERS;

            return (
              <motion.div
                key={selectedChar.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelectedId(null)}
                className="absolute inset-0 z-30 bg-black/65 backdrop-blur-xs flex items-center justify-center p-2 sm:p-5"
              >
                <motion.div
                  initial={{ scale: 0.94, y: 14, opacity: 0 }}
                  animate={{ scale: 1, y: 0, opacity: 1 }}
                  exit={{ scale: 0.95, y: 10, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  onClick={(e) => e.stopPropagation()}
                  style={{ boxShadow: `10px 10px 0 ${pMeta.primary}` }}
                  className="w-full max-w-4xl max-h-[86vh] bg-[#FFFDF8] border-[3px] border-[#1A1310] flex flex-col overflow-hidden"
                >
                  {/* 详卡顶栏（带该部专属主题色） */}
                  <div
                    className="px-4 sm:px-5 py-3 text-white border-b-2 border-[#1A1310] flex items-center justify-between gap-2 shrink-0"
                    style={{ background: pMeta.bannerGradient }}
                  >
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <span
                        className="px-2 py-0.5 text-[11px] font-mono-tech font-black border border-black/40"
                        style={{ backgroundColor: pMeta.secondary, color: '#1A1310' }}
                      >
                        {pMeta.partCode} · 《{pMeta.cnTitle}》
                      </span>
                      <span
                        className="px-2 py-0.5 text-[11px] font-black border border-black/40"
                        style={{ backgroundColor: rMeta.bg, color: rMeta.text }}
                      >
                        {rMeta.icon} {rMeta.shortLabel}
                      </span>
                      <span className="hidden sm:inline font-mono-tech text-[11px] text-white/75">
                        {pMeta.enTitle}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => navigateDetail(-1)}
                        title="上一位 (←)"
                        className="w-7 h-7 bg-black/45 hover:bg-white text-white hover:text-[#1A1310] border border-white/35 flex items-center justify-center cursor-pointer"
                      >
                        <ArrowLeft className="w-4 h-4" />
                      </button>
                      <span className="font-mono-tech text-[11px] text-white/85 px-1">
                        {selectedIndex + 1}/{totalList.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => navigateDetail(1)}
                        title="下一位 (→)"
                        className="w-7 h-7 bg-black/45 hover:bg-white text-white hover:text-[#1A1310] border border-white/35 flex items-center justify-center cursor-pointer"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedId(null)}
                        title="返回列表 (ESC)"
                        className="ml-1 px-2.5 h-7 bg-[#FFD23F] hover:bg-white text-[#1A1310] font-black text-xs border border-[#1A1310] cursor-pointer"
                      >
                        返回列表
                      </button>
                    </div>
                  </div>

                  {/* 详卡双栏内容 */}
                  <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-12">
                    {/* 左侧高清荒木立绘 + 名台词 */}
                    <div
                      className="md:col-span-5 p-4 sm:p-5 border-b-2 md:border-b-0 md:border-r-2 border-[#1A1310] flex flex-col justify-between gap-4"
                      style={{ backgroundColor: pMeta.softBg }}
                    >
                      <div className="relative bg-[#FAF3E0] border-2 border-[#1A1310] shadow-[4px_4px_0_#1A1310] overflow-hidden aspect-[3/4]">
                        <img
                          src={selectedChar.portraitUrl}
                          alt={selectedChar.name}
                          className="w-full h-full object-cover object-top"
                        />
                        <span
                          className="absolute top-2.5 right-2.5 px-2.5 py-0.5 font-jojo text-sm tracking-wider text-white border-2 border-[#1A1310]"
                          style={{ backgroundColor: pMeta.primary }}
                        >
                          {selectedChar.sfx}
                        </span>
                      </div>

                      <div className="p-3 bg-white border-2 border-[#1A1310] shadow-[3px_3px_0_#1A1310] space-y-1">
                        <div className="inline-flex items-center gap-1 text-[10px] font-mono-tech font-black uppercase tracking-wider text-[#7A6658]">
                          <Quote className="w-3 h-3" style={{ color: pMeta.primary }} />
                          <span>CLASSIC QUOTE · 经典名台词</span>
                        </div>
                        <p className="text-xs sm:text-sm font-black italic text-[#1A1310] leading-relaxed">
                          {selectedChar.quote}
                        </p>
                      </div>
                    </div>

                    {/* 右侧文字档案 + 能力解析 + 六维面板 */}
                    <div className="md:col-span-7 p-4 sm:p-6 space-y-4">
                      <div>
                        <div className="font-mono-tech text-xs font-bold uppercase tracking-widest text-[#7A6658]">
                          {selectedChar.enName}
                        </div>
                        <h3 className="text-2xl sm:text-3xl font-black text-[#1A1310] mt-0.5">
                          {selectedChar.name}
                        </h3>
                        <div
                          className="inline-block mt-1.5 px-2.5 py-0.5 text-xs font-black text-white border border-[#1A1310]"
                          style={{ backgroundColor: pMeta.primary }}
                        >
                          {selectedChar.alias}
                        </div>
                      </div>

                      {/* 角色简介 */}
                      <div className="space-y-1">
                        <div className="font-mono-tech text-[11px] font-black tracking-wider uppercase text-[#7A6658]">
                          PROFILE · 角色人物志
                        </div>
                        <p className="text-xs sm:text-sm text-[#2B211B] leading-relaxed">
                          {selectedChar.bio}
                        </p>
                      </div>

                      {/* 核心替身 / 能力 */}
                      <div
                        className="p-3.5 border-2 border-[#1A1310] space-y-1.5"
                        style={{ backgroundColor: pMeta.softBg }}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="font-black text-sm text-[#1A1310] flex items-center gap-1.5">
                            <Swords className="w-4 h-4" style={{ color: pMeta.primary }} />
                            <span>
                              {selectedChar.abilityType}：{selectedChar.standName}
                            </span>
                          </div>
                          <span className="font-mono-tech text-[10px] font-bold text-[#6E5C4F]">
                            {selectedChar.standEn}
                          </span>
                        </div>
                        <p className="text-xs text-[#2B211B] leading-relaxed">
                          {selectedChar.abilityDesc}
                        </p>
                      </div>

                      {/* 高光名场面 */}
                      <div className="p-3 bg-[#FFFBEB] border-2 border-amber-400/80 space-y-1">
                        <div className="text-[11px] font-black text-amber-900">
                          ✦ 动画 / 漫画高光名场面
                        </div>
                        <p className="text-xs text-stone-800 leading-relaxed">
                          {selectedChar.highlightMoment}
                        </p>
                      </div>

                      {/* 六维能力面板 */}
                      <div className="pt-2 border-t-2 border-[#1A1310]/12 flex flex-col sm:flex-row items-center gap-4">
                        <MiniStandRadar
                          stats={selectedChar.stats}
                          primary={pMeta.primary}
                          secondary={pMeta.secondary}
                        />
                        <div className="flex-1 w-full space-y-2">
                          <div className="font-mono-tech text-[11px] font-black uppercase tracking-wider text-[#7A6658]">
                            STAND / ABILITY PARAMETERS · 六维面板
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            {STAT_LABELS.map((s) => (
                              <div
                                key={s.key}
                                className="px-2.5 py-1.5 bg-white border-2 border-[#1A1310]/80 flex items-center justify-between"
                              >
                                <span className="text-[11px] font-bold text-[#5C4B40]">
                                  {s.label}
                                </span>
                                <span
                                  className="font-jojo text-lg leading-none"
                                  style={{ color: pMeta.primary }}
                                >
                                  {selectedChar.stats[s.key]}
                                </span>
                              </div>
                            ))}
                          </div>
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {selectedChar.tags.map((t) => (
                              <span
                                key={t}
                                className="px-2 py-0.5 text-[10px] font-black border border-[#1A1310]"
                                style={{ backgroundColor: pMeta.secondary, color: '#1A1310' }}
                              >
                                #{t}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            );
          })()}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};
