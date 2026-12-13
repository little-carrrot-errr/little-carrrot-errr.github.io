import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Layers,
  Maximize2,
  Minimize2,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { PROJECTS, ProjectCartridge } from '../data/profile';
import {
  emitParticleBurst,
  playCartridgeInsert,
  playTabSwitch,
} from '../utils/sound';
import { HyruleEra } from './ThreeHyruleHero';

type ScreenTab = 'overview' | 'architecture' | 'boss';

interface SwitchShowcaseProps {
  era: HyruleEra;
  korokSlot?: React.ReactNode;
  onCartridgeInsert?: (id: string) => void;
}

export const SwitchShowcase: React.FC<SwitchShowcaseProps> = ({
  era,
  korokSlot,
  onCartridgeInsert,
}) => {
  const [activeId, setActiveId] = useState<string>(PROJECTS[0].id);
  const [activeTab, setActiveTab] = useState<ScreenTab>('overview');
  const [selectedNodeId, setSelectedNodeId] = useState<string>(PROJECTS[0].archNodes[0].id);
  const [isBooting, setIsBooting] = useState(false);
  const [clickNotice, setClickNotice] = useState<string | null>(null);
  const [fullscreen, setFullscreen] = useState(false);

  const activeProject = PROJECTS.find((p) => p.id === activeId) ?? PROJECTS[0];
  const selectedNode =
    activeProject.archNodes.find((n) => n.id === selectedNodeId) ??
    activeProject.archNodes[0];

  const eraAccent = era === 'totk' ? '#4FE3B5' : '#3CD3FC';

  const insertCartridge = (project: ProjectCartridge, e?: React.MouseEvent) => {
    if (project.id === activeId) {
      setClickNotice(`卡带 ${project.code} 已在主机中运行`);
      setTimeout(() => setClickNotice(null), 1500);
      return;
    }

    playCartridgeInsert();
    if (e) {
      emitParticleBurst(e.clientX, e.clientY, 'zonai');
    }

    setIsBooting(true);
    setClickNotice(`CLICK-CLACK · 正在载入 ${project.shortTitle}`);
    setActiveId(project.id);
    setSelectedNodeId(project.archNodes[0].id);
    setActiveTab('overview');
    onCartridgeInsert?.(project.id);

    setTimeout(() => setIsBooting(false), 420);
    setTimeout(() => setClickNotice(null), 1900);
  };

  const switchTab = (tab: ScreenTab) => {
    if (tab === activeTab) return;
    playTabSwitch();
    setActiveTab(tab);
  };

  const stepProject = (delta: number) => {
    const idx = PROJECTS.findIndex((p) => p.id === activeId);
    const next = PROJECTS[(idx + delta + PROJECTS.length) % PROJECTS.length];
    insertCartridge(next);
  };

  const stepTab = (delta: number) => {
    const order: ScreenTab[] = ['overview', 'architecture', 'boss'];
    const idx = order.indexOf(activeTab);
    switchTab(order[(idx + delta + order.length) % order.length]);
  };

  // 支持数字键 1-4 插卡、左右方向键切换屏幕视图
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key >= '1' && e.key <= '4') {
        const proj = PROJECTS[Number(e.key) - 1];
        if (proj) insertCartridge(proj);
      } else if (e.key === 'ArrowRight') {
        stepTab(1);
      } else if (e.key === 'ArrowLeft') {
        stepTab(-1);
      } else if (e.key === 'Escape' && fullscreen) {
        setFullscreen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const renderScreenContent = (isModal = false) => (
    <div className="relative h-full flex flex-col bg-[#141311]/95">
      {/* 普尔亚平板 / 希卡之石插卡开机波纹遮罩 */}
      <AnimatePresence>
        {isBooting && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 z-30 bg-[#10100E]/96 flex flex-col items-center justify-center gap-3 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0.4 }}
              animate={{ scale: 1.05, opacity: 1 }}
              className="w-20 h-20 rounded-[4px] overflow-hidden border border-[#FFE465]/75 shadow-[0_0_28px_rgba(255,228,101,0.35)]"
            >
              <img
                src={activeProject.coverImage}
                alt={activeProject.shortTitle}
                className="w-full h-full object-cover"
              />
            </motion.div>
            <div
              className="font-mono-tech text-xs tracking-[0.22em] uppercase"
              style={{ color: eraAccent }}
            >
              {era === 'totk' ? 'PURAH PAD · ' : 'SHEIKAH SLATE · '}LOADING {activeProject.code}
            </div>
            <div className="w-48 h-1 bg-white/10 overflow-hidden">
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '0%' }}
                transition={{ duration: 0.36, ease: 'easeOut' }}
                className="h-full"
                style={{ backgroundColor: eraAccent }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 屏幕顶部系统状态条 */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-[#E2DED3]/20 bg-[#0E0D0B]">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className="inline-block w-2 h-2 rounded-full shrink-0 animate-pulse"
            style={{
              backgroundColor: activeProject.themeColor,
              boxShadow: `0 0 10px ${activeProject.themeColor}`,
            }}
          />
          <span className="font-mono-tech text-[11px] px-1.5 py-0.5 rounded-[2px] bg-[#E8C468]/12 text-[#FFE465] border border-[#E8C468]/35 shrink-0">
            {activeProject.code}
          </span>
          <span className="text-xs sm:text-sm font-semibold italic text-[#E9E1D1] truncate">
            {activeProject.title}
          </span>
        </div>

        <div className="flex items-center gap-2 text-[11px] font-mono-tech text-[#E9E1D1]/70">
          <span className="hidden sm:inline px-2 py-0.5 bg-white/[0.04] border border-[#E2DED3]/20 rounded-[2px]">
            {activeProject.role} · {activeProject.period}
          </span>
          <button
            type="button"
            onClick={() => setFullscreen(!isModal)}
            className="hyrule-btn px-2.5 py-1 text-[11px]"
            title={isModal ? '退出全屏 (ESC)' : '全屏放大阅读'}
          >
            {isModal ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{isModal ? '收起' : '全屏'}</span>
          </button>
        </div>
      </div>

      {/* 屏幕内部 Tab 栏（对应普尔亚平板冒险手册页签） */}
      <div className="flex flex-wrap items-center gap-1.5 px-4 py-2 bg-[#141310] border-b border-[#E2DED3]/18">
        {[
          { id: 'overview' as const, label: '冒险日志 · 核心战绩', keyHint: 'Y', icon: BookOpen },
          { id: 'architecture' as const, label: '蓝图解析 · 交互架构', keyHint: 'X', icon: Layers },
          { id: 'boss' as const, label: 'Boss 讨伐 · 排障取舍', keyHint: 'A', icon: ShieldAlert },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => switchTab(tab.id)}
              className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-[3px] text-xs font-medium italic border transition-all ${
                active
                  ? 'bg-[#FFE465]/14 text-[#FFE465] border-[#FFE465]/75 shadow-[inset_0_0_8px_rgba(255,228,101,0.28)]'
                  : 'text-[#E9E1D1]/70 hover:text-[#E9E1D1] hover:bg-white/[0.04] border-[#E2DED3]/15'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              <span className="hidden md:inline-flex hyrule-keycap">{tab.keyHint}</span>
            </button>
          );
        })}
      </div>

      {/* 主内容区 */}
      <div
        className={`flex-1 overflow-y-auto p-4 sm:p-5 purah-screen-grid ${
          isModal ? 'max-h-[75vh]' : 'min-h-[410px] max-h-[490px]'
        }`}
      >
        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div
              key={`${activeProject.id}-overview`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              <p
                className="text-sm italic text-[#E9E1D1] leading-relaxed border-l-2 pl-3"
                style={{ borderColor: activeProject.themeColor }}
              >
                {activeProject.tagline}
              </p>

              {/* 3 块石碑量化指标 */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {activeProject.metrics.map((m) => (
                  <div
                    key={m.label}
                    className="hyrule-panel hyrule-panel-hover p-3"
                  >
                    <div
                      className="font-mono-tech text-lg sm:text-xl font-bold tracking-tight"
                      style={{ color: activeProject.themeColor }}
                    >
                      {m.value}
                    </div>
                    <div className="text-xs italic text-[#E9E1D1]/72 mt-0.5">{m.label}</div>
                  </div>
                ))}
              </div>

              {/* 精简硬核要点 */}
              <div className="space-y-2.5">
                {activeProject.highlights.map((h) => (
                  <div
                    key={h.title}
                    className="rounded-[3px] p-3 bg-black/45 border border-[#E2DED3]/18 hover:border-[#FFE465]/50 transition-colors"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                      <span className="text-xs sm:text-sm font-semibold italic text-[#FFE465]">
                        ✦ {h.title}
                      </span>
                      <span
                        className="font-mono-tech text-[11px] px-2 py-0.5 rounded-[2px] bg-black/55 border"
                        style={{
                          color: activeProject.themeColor,
                          borderColor: `${activeProject.themeColor}55`,
                        }}
                      >
                        {h.impact}
                      </span>
                    </div>
                    <p className="text-xs text-[#E9E1D1]/82 leading-relaxed">{h.desc}</p>
                  </div>
                ))}
              </div>

              {/* 技术栈符文 */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {activeProject.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="font-mono-tech text-[11px] px-2.5 py-0.5 rounded-[2px] bg-black/60 text-[#E9E1D1] border border-[#E2DED3]/25"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'architecture' && (
            <motion.div
              key={`${activeProject.id}-arch`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs sm:text-sm font-semibold italic text-[#FFE465] flex items-center gap-1.5">
                  <Cpu className="w-4 h-4" />
                  <span>{activeProject.archTitle}</span>
                </div>
                <span className="text-[11px] font-mono-tech text-[#E9E1D1]/65">
                  点击任意节点查看设计权衡
                </span>
              </div>

              {/* 4 层流式交互蓝图节点 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 relative">
                {activeProject.archNodes.map((node, i) => {
                  const isSelected = node.id === selectedNode.id;
                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => {
                        playTabSwitch();
                        setSelectedNodeId(node.id);
                      }}
                      className={`text-left rounded-[3px] p-3 border transition-all relative ${
                        isSelected
                          ? 'hyrule-corners bg-[#1F1D17] border-[#FFE465] shadow-[inset_0_0_12px_rgba(255,228,101,0.28)] -translate-y-0.5'
                          : 'bg-black/50 border-[#E2DED3]/20 hover:border-[#E2DED3]/55'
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
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="font-mono-tech text-[10px] px-1.5 py-0.5 bg-white/[0.06] text-[#FFE465]">
                          0{i + 1} · {node.layer.toUpperCase()}
                        </span>
                        {isSelected && (
                          <span
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: eraAccent, boxShadow: `0 0 8px ${eraAccent}` }}
                          />
                        )}
                      </div>
                      <div className="text-xs sm:text-sm font-semibold italic text-[#E9E1D1]">
                        {node.label}
                      </div>
                      <div className="text-[11px] text-[#E9E1D1]/65 mt-1 leading-snug">
                        {node.sublabel}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* 选中节点深度详情与 Trade-off */}
              <motion.div
                key={selectedNode.id}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="hyrule-panel p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2DED3]/20 pb-2">
                  <div className="font-semibold italic text-sm" style={{ color: eraAccent }}>
                    ◈ {selectedNode.label}
                  </div>
                  <span className="font-mono-tech text-[11px] text-[#FFE465]">
                    {selectedNode.sublabel}
                  </span>
                </div>
                <div>
                  <div className="text-[11px] font-mono-tech text-[#E9E1D1]/60 uppercase mb-1">
                    核心实现机制
                  </div>
                  <p className="text-xs sm:text-sm text-[#E9E1D1]/90 leading-relaxed">
                    {selectedNode.detail}
                  </p>
                </div>
                <div className="rounded-[3px] p-3 bg-[#FFE465]/[0.07] border border-[#FFE465]/30">
                  <div className="text-[11px] font-mono-tech text-[#FFE465] uppercase mb-1">
                    关键架构取舍（Architecture Trade-off）
                  </div>
                  <p className="text-xs sm:text-sm italic text-[#FFF5D6] leading-relaxed">
                    {selectedNode.tradeoff}
                  </p>
                </div>
              </motion.div>
            </motion.div>
          )}

          {activeTab === 'boss' && (
            <motion.div
              key={`${activeProject.id}-boss`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="space-y-3"
            >
              <div className="text-xs italic text-[#E9E1D1]/70">
                面试二面 / 三面深挖高频实战：真实踩坑、假设推翻与验证闭环。
              </div>
              {activeProject.bossBattles.map((battle, idx) => (
                <div
                  key={battle.title}
                  className="hyrule-panel p-4 space-y-2.5"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-mono-tech text-[11px] px-2 py-0.5 bg-[#F15050]/18 text-[#FF8A8A] border border-[#F15050]/45">
                      BOSS 0{idx + 1}
                    </span>
                    <h4 className="text-sm font-semibold italic text-[#FFE465]">
                      {battle.title}
                    </h4>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs pt-1">
                    <div className="rounded-[3px] p-2.5 bg-black/45 border border-[#F15050]/25">
                      <div className="font-mono-tech text-[10px] text-[#FF8A8A] mb-1">
                        问题与根因
                      </div>
                      <p className="text-[#E9E1D1]/85 leading-relaxed">{battle.symptom}</p>
                    </div>
                    <div className="rounded-[3px] p-2.5 bg-black/45 border border-[#3CD3FC]/25">
                      <div className="font-mono-tech text-[10px] text-[#3CD3FC] mb-1">
                        架构决策与解法
                      </div>
                      <p className="text-[#E9E1D1]/85 leading-relaxed">{battle.solution}</p>
                    </div>
                    <div className="rounded-[3px] p-2.5 bg-[#4FE3B5]/[0.07] border border-[#4FE3B5]/30">
                      <div className="font-mono-tech text-[10px] text-[#4FE3B5] mb-1">
                        验证结果与收益
                      </div>
                      <p className="text-[#EEFFF8] leading-relaxed">{battle.result}</p>
                    </div>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 屏幕底部游戏手柄操作提示条（真实 BotW / TotK 底部栏） */}
      <div className="px-4 py-1.5 border-t border-[#E2DED3]/18 bg-[#0D0C0A] flex flex-wrap items-center justify-between gap-2 text-[11px] italic text-[#E9E1D1]/75">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <span className="hyrule-keycap">1-4</span> 更换卡带
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="hyrule-keycap">←</span>
            <span className="hyrule-keycap">→</span> 切换页签
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <span className="hyrule-keycap">Y</span> 日志
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="hyrule-keycap">X</span> 蓝图
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="hyrule-keycap">A</span> Boss
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="hyrule-keycap">B</span> 全屏
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <section id="projects" className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-4 pb-16">
      {/* 区域标题 */}
      <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
        <div>
          <div
            className="font-mono-tech text-xs tracking-[0.2em] uppercase mb-1 flex items-center gap-2"
            style={{ color: eraAccent }}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>SWITCH OLED · TOTK EDITION CARTRIDGE LIBRARY</span>
          </div>
          <h2 className="font-hyrule text-2xl sm:text-3xl font-bold text-[#E9E1D1] drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
            王国之泪限定机 · 实体卡带项目库
          </h2>
        </div>

        <div className="flex items-center gap-3">
          {korokSlot}
          <span className="hidden sm:inline hyrule-chip px-2.5 py-1 font-mono-tech text-[11px] text-[#E9E1D1]/80">
            点击下方卡带插入顶部卡槽 · 支持键盘 1-4 换卡
          </span>
        </div>
      </div>

      {/* 上方：4 张带高清原画封面的 Switch 实体游戏卡带 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 mb-6">
        {PROJECTS.map((proj, index) => {
          const isInserted = proj.id === activeId;
          return (
            <motion.button
              key={proj.id}
              type="button"
              onClick={(e) => insertCartridge(proj, e)}
              whileHover={isInserted ? {} : { y: -10, rotate: index % 2 === 0 ? -1.4 : 1.4 }}
              whileTap={{ scale: 0.96, y: 2 }}
              className={`relative text-left group p-1.5 transition-all ${
                isInserted
                  ? 'opacity-80 ring-1 ring-[#FFE465]/75 bg-[#1B1A16]/85'
                  : 'bg-gradient-to-b from-[#34332E] via-[#24231F] to-[#171613] shadow-[0_14px_30px_rgba(0,0,0,0.6)] border border-[#E2DED3]/25 hover:border-[#FFE465]/80'
              }`}
              style={{
                borderRadius: '4px',
                clipPath: 'polygon(14px 0%, 100% 0%, 100% 100%, 0% 100%, 0% 14px)',
              }}
            >
              {/* 卡带顶部塑料防滑纹 & 编号 */}
              <div className="flex items-center justify-between px-2 pt-1 pb-1.5 text-[10px] font-mono-tech text-[#E9E1D1]/65">
                <span>0{index + 1} · {proj.code}</span>
                <span className={isInserted ? 'text-[#4FE3B5] font-bold' : 'text-[#FFE465]'}>
                  {isInserted ? '● IN SLOT' : 'INSERT ▾'}
                </span>
              </div>

              {/* 实体贴纸封面（含高清海拉鲁赛璐璐插画） */}
              <div className="relative rounded-[3px] overflow-hidden border border-[#E2DED3]/30 bg-[#100F0D]">
                <div className="relative h-28 sm:h-32 overflow-hidden">
                  <img
                    src={proj.coverImage}
                    alt={proj.title}
                    className={`w-full h-full object-cover transition-transform duration-500 ${
                      isInserted ? 'scale-100 saturate-75' : 'group-hover:scale-110'
                    }`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />

                  {/* 右上角核心量化战绩标 */}
                  <span
                    className="absolute top-2 right-2 font-mono-tech text-[10px] font-bold px-1.5 py-0.5 bg-black/75 border"
                    style={{
                      color: proj.themeColor,
                      borderColor: `${proj.themeColor}88`,
                    }}
                  >
                    {proj.metrics[0].value}
                  </span>

                  {/* 左下角卡带游戏标题 */}
                  <div className="absolute bottom-2 left-2.5 right-2.5">
                    <div
                      className="font-mono-tech text-[10px] font-bold tracking-wider uppercase"
                      style={{ color: proj.themeColor }}
                    >
                      {proj.shortTitle}
                    </div>
                    <div className="text-xs font-semibold italic text-[#F5EFE2] line-clamp-1 drop-shadow">
                      {proj.title.replace('Insta360 ', '')}
                    </div>
                  </div>
                </div>

                <div className="px-2.5 py-1.5 bg-[#151411] flex items-center justify-between text-[10px] text-[#E9E1D1]/70">
                  <span className="truncate">{proj.role}</span>
                  <span className="font-mono-tech text-[#FFE465] shrink-0 ml-1">
                    {proj.period.split(' ')[0]}
                  </span>
                </div>
              </div>

              {/* 卡带底部三角形方向标 + 金属触点金手指 */}
              <div className="flex items-center justify-between px-2.5 pt-1.5 pb-0.5">
                <div className="flex gap-1">
                  {[0, 1, 2, 3, 4, 5].map((pin) => (
                    <span
                      key={pin}
                      className="w-1.5 h-2 bg-gradient-to-b from-[#F5D782] to-[#9B792C] opacity-65 group-hover:opacity-100 transition-opacity"
                    />
                  ))}
                </div>
                <span className="text-[9px] font-mono-tech text-[#E9E1D1]/70">
                  {isInserted ? '运行中' : '▼ 推入卡槽'}
                </span>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Switch 主机顶部实体卡槽状态可视化 */}
      <div className="flex items-center justify-center mb-1">
        <div className="relative flex items-center gap-3 px-5 py-1.5 rounded-t-[6px] bg-[#1D1C18] border-x border-t border-[#E8C468]/40 shadow-lg">
          <div className="w-24 h-2.5 rounded-xs bg-[#090908] border border-[#E2DED3]/20 relative overflow-hidden">
            <motion.div
              key={activeProject.id}
              initial={{ y: -14, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 420, damping: 24 }}
              className="absolute inset-0"
              style={{
                backgroundColor: activeProject.themeColor,
                boxShadow: `0 0 12px ${activeProject.themeColor}`,
              }}
            />
          </div>
          <span className="font-mono-tech text-[11px] text-[#FFE465]">
            {clickNotice ?? `GAME CARD SLOT · ${activeProject.code} 已锁紧`}
          </span>
        </div>
      </div>

      {/* ==================== 主角：Nintendo Switch OLED《王国之泪》限定主机 ==================== */}
      <div className="relative flex items-stretch rounded-[28px] sm:rounded-[40px] shadow-[0_32px_90px_rgba(0,0,0,0.82)] border border-[#E8C468]/40 bg-[#12110F] overflow-hidden">
        {/* 左侧 Joy-Con（王国之泪限定 · 古金金属 + 佐纳乌翠绿回纹图腾） */}
        <div className="hidden lg:flex relative w-[98px] shrink-0 flex-col items-center justify-between py-7 px-3 bg-gradient-to-b from-[#D7B96B] via-[#B89748] to-[#8C6E2B] border-r-2 border-black/70 select-none overflow-hidden">
          {/* 佐纳乌翠绿与白金几何纹饰底图 */}
          <svg
            viewBox="0 0 100 500"
            className="absolute inset-0 w-full h-full opacity-45 pointer-events-none"
            fill="none"
          >
            <circle cx="15" cy="110" r="56" stroke="#2D7B63" strokeWidth="4" />
            <circle cx="15" cy="110" r="42" stroke="#F7F1DD" strokeWidth="1.5" strokeDasharray="6 4" />
            <path d="M0 245 Q55 215 100 250" stroke="#2D7B63" strokeWidth="6" />
            <path d="M0 262 Q55 232 100 267" stroke="#F7F1DD" strokeWidth="1.5" />
            <circle cx="88" cy="390" r="52" stroke="#2D7B63" strokeWidth="3.5" />
            <circle cx="88" cy="390" r="34" stroke="#F7F1DD" strokeWidth="1.2" />
            <path d="M12 455 L88 455 M24 468 L76 468" stroke="#2D7B63" strokeWidth="2.5" />
          </svg>

          {/* 减号键 */}
          <button
            type="button"
            onClick={() => stepProject(-1)}
            title="上一张卡带"
            className="relative z-10 self-end w-5 h-1.5 rounded-xs bg-[#1E1C17] hover:bg-[#4FE3B5] shadow transition-colors"
          />

          {/* 实体左摇杆 */}
          <div className="relative z-10 w-13 h-13 rounded-full bg-gradient-to-br from-[#2B2A26] to-[#0D0D0B] border-2 border-black/80 shadow-[0_6px_14px_rgba(0,0,0,0.6),inset_0_1px_2px_rgba(255,255,255,0.2)] flex items-center justify-center">
            <div className="w-8 h-8 rounded-full bg-gradient-to-b from-[#23221F] to-[#131210] border border-white/10 shadow-inner" />
          </div>

          {/* 真实可点方向键 */}
          <div className="relative z-10 grid grid-cols-3 gap-1 w-16">
            <div />
            <button
              type="button"
              onClick={() => stepProject(-1)}
              title="切换上一张卡带"
              className="w-5 h-5 rounded-full bg-[#1C1B18] hover:bg-[#4FE3B5] hover:text-[#10100E] border border-black/70 shadow-[0_2px_0_#000] active:translate-y-0.5 flex items-center justify-center text-[9px] text-[#E9E1D1] transition-all"
            >
              ▲
            </button>
            <div />
            <button
              type="button"
              onClick={() => stepTab(-1)}
              title="上一个页签"
              className="w-5 h-5 rounded-full bg-[#1C1B18] hover:bg-[#4FE3B5] hover:text-[#10100E] border border-black/70 shadow-[0_2px_0_#000] active:translate-y-0.5 flex items-center justify-center text-[#E9E1D1] transition-all"
            >
              <ChevronLeft className="w-3 h-3" />
            </button>
            <div />
            <button
              type="button"
              onClick={() => stepTab(1)}
              title="下一个页签"
              className="w-5 h-5 rounded-full bg-[#1C1B18] hover:bg-[#4FE3B5] hover:text-[#10100E] border border-black/70 shadow-[0_2px_0_#000] active:translate-y-0.5 flex items-center justify-center text-[#E9E1D1] transition-all"
            >
              <ChevronRight className="w-3 h-3" />
            </button>
            <div />
            <button
              type="button"
              onClick={() => stepProject(1)}
              title="切换下一张卡带"
              className="w-5 h-5 rounded-full bg-[#1C1B18] hover:bg-[#4FE3B5] hover:text-[#10100E] border border-black/70 shadow-[0_2px_0_#000] active:translate-y-0.5 flex items-center justify-center text-[9px] text-[#E9E1D1] transition-all"
            >
              ▼
            </button>
            <div />
          </div>

          {/* 截图键 */}
          <div className="relative z-10 w-5 h-5 rounded-[3px] bg-[#1E1D19] border border-black/80 shadow flex items-center justify-center">
            <div className="w-2.5 h-2.5 rounded-full border border-white/25" />
          </div>
        </div>

        {/* 中间 Switch OLED 超窄黑边屏幕 */}
        <div className="flex-1 p-2.5 sm:p-4 bg-[#0B0B0A]">
          <div className="h-full rounded-[8px] overflow-hidden border border-[#E2DED3]/25 shadow-[inset_0_0_40px_rgba(0,0,0,0.85)]">
            {renderScreenContent(false)}
          </div>
        </div>

        {/* 右侧 Joy-Con（王国之泪限定 · 古金 + 象牙白圣环同心圆图腾） */}
        <div className="hidden lg:flex relative w-[98px] shrink-0 flex-col items-center justify-between py-7 px-3 bg-gradient-to-b from-[#DFC379] via-[#BE9D4D] to-[#91732E] border-l-2 border-black/70 select-none overflow-hidden">
          {/* 象牙白佐纳乌圣环同心圆纹饰 */}
          <svg
            viewBox="0 0 100 500"
            className="absolute inset-0 w-full h-full opacity-55 pointer-events-none"
            fill="none"
          >
            <circle cx="80" cy="115" r="54" stroke="#FAF4E3" strokeWidth="3.5" />
            <circle cx="80" cy="115" r="38" stroke="#FAF4E3" strokeWidth="1.5" />
            <circle cx="80" cy="115" r="22" stroke="#2D7B63" strokeWidth="2" />
            <circle cx="22" cy="300" r="58" stroke="#FAF4E3" strokeWidth="3" />
            <circle cx="22" cy="300" r="42" stroke="#FAF4E3" strokeWidth="1.4" strokeDasharray="5 4" />
            <circle cx="72" cy="435" r="38" stroke="#FAF4E3" strokeWidth="2.5" />
          </svg>

          {/* 加号键 */}
          <button
            type="button"
            onClick={() => stepProject(1)}
            title="下一张卡带"
            className="relative z-10 self-start text-base font-bold text-[#1A160B] hover:text-white transition-colors leading-none"
          >
            +
          </button>

          {/* X / Y / A / B 真实立体按键 */}
          <div className="relative z-10 grid grid-cols-3 gap-1 w-16">
            <div />
            <button
              type="button"
              onClick={() => switchTab('architecture')}
              title="X 键：蓝图交互架构"
              className={`w-5.5 h-5.5 rounded-full text-[10px] font-mono-tech font-bold border shadow-[0_2px_0_#000] active:translate-y-0.5 transition-all ${
                activeTab === 'architecture'
                  ? 'bg-[#FFE465] text-[#141310] border-white shadow-[0_0_12px_#FFE465]'
                  : 'bg-[#1D1C18] text-[#E9E1D1] border-black/80 hover:border-[#FFE465]'
              }`}
            >
              X
            </button>
            <div />
            <button
              type="button"
              onClick={() => switchTab('overview')}
              title="Y 键：冒险日志"
              className={`w-5.5 h-5.5 rounded-full text-[10px] font-mono-tech font-bold border shadow-[0_2px_0_#000] active:translate-y-0.5 transition-all ${
                activeTab === 'overview'
                  ? 'bg-[#FFE465] text-[#141310] border-white shadow-[0_0_12px_#FFE465]'
                  : 'bg-[#1D1C18] text-[#E9E1D1] border-black/80 hover:border-[#FFE465]'
              }`}
            >
              Y
            </button>
            <div />
            <button
              type="button"
              onClick={() => switchTab('boss')}
              title="A 键：Boss 讨伐排障"
              className={`w-5.5 h-5.5 rounded-full text-[10px] font-mono-tech font-bold border shadow-[0_2px_0_#000] active:translate-y-0.5 transition-all ${
                activeTab === 'boss'
                  ? 'bg-[#FFE465] text-[#141310] border-white shadow-[0_0_12px_#FFE465]'
                  : 'bg-[#1D1C18] text-[#E9E1D1] border-black/80 hover:border-[#FFE465]'
              }`}
            >
              A
            </button>
            <div />
            <button
              type="button"
              onClick={() => setFullscreen(true)}
              title="B 键：全屏展开"
              className="w-5.5 h-5.5 rounded-full bg-[#1D1C18] text-[#E9E1D1] border border-black/80 hover:border-[#FFE465] shadow-[0_2px_0_#000] active:translate-y-0.5 text-[10px] font-mono-tech font-bold transition-all"
            >
              B
            </button>
            <div />
          </div>

          {/* 实体右摇杆 */}
          <div className="relative z-10 w-13 h-13 rounded-full bg-gradient-to-br from-[#2B2A26] to-[#0D0D0B] border-2 border-black/80 shadow-[0_6px_14px_rgba(0,0,0,0.6),inset_0_1px_2px_rgba(255,255,255,0.2)] flex items-center justify-center">
            <div className="w-8 h-8 rounded-full bg-gradient-to-b from-[#23221F] to-[#131210] border border-white/10 shadow-inner" />
          </div>

          {/* HOME 键 */}
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            title="HOME：返回空岛顶部"
            className="relative z-10 w-6 h-6 rounded-full bg-[#1D1C18] border border-black/80 hover:border-[#FFE465] flex items-center justify-center text-[10px] text-[#E9E1D1] shadow"
          >
            ⌂
          </button>
        </div>
      </div>

      {/* 全屏放大阅读弹窗 */}
      <AnimatePresence>
        {fullscreen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] bg-black/82 backdrop-blur-md p-4 sm:p-8 flex items-center justify-center"
            onClick={() => setFullscreen(false)}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-5xl rounded-[6px] overflow-hidden border border-[#FFE465]/55 bg-[#12110F] shadow-[0_0_60px_rgba(0,0,0,0.85)]"
            >
              {renderScreenContent(true)}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
