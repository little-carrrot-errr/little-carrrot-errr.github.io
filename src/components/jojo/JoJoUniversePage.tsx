import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  BookOpen,
  Briefcase,
  Check,
  Clock,
  Compass,
  Copy,
  Download,
  FileText,
  Flame,
  Github,
  GraduationCap,
  Layers,
  Mail,
  Moon,
  Palette,
  Sparkles,
  Zap,
} from 'lucide-react';
import { PROFILE, PROJECTS } from '../../data/profile';
import {
  playJojoSlam,
  playTabSwitch,
  playToBeContinued,
} from '../../utils/sound';
import type { UniverseId } from '../jjk/JujutsuUniversePage';
import { StandStatRadar } from './StandStatRadar';
import { ZaWarudoOverlay } from './ZaWarudoOverlay';
import { OraRushOverlay } from './OraRushOverlay';
import { WorldIntroCinematic } from '../WorldIntroCinematic';
import { WorldPointerVfx } from '../vfx/WorldPointerVfx';
import { BgmButton } from '../BgmButton';
import { BlogSection } from '../BlogSection';

// 3D 立牌与交互弹窗全部按需分包，让首屏文字与博客栏零等待先出画面
const PaperStandeeStage = lazy(() =>
  import('./PaperStandeeStage').then((m) => ({ default: m.PaperStandeeStage }))
);
const VisitorStandCardModal = lazy(() =>
  import('./VisitorStandCardModal').then((m) => ({ default: m.VisitorStandCardModal }))
);
const JoJoCharacterGalleryModal = lazy(() =>
  import('./JoJoCharacterGalleryModal').then((m) => ({ default: m.JoJoCharacterGalleryModal }))
);
const AgentCloneChat = lazy(() =>
  import('../AgentCloneChat').then((m) => ({ default: m.AgentCloneChat }))
);

type JoJoPart = 'part5' | 'part3' | 'part4';

const PART_THEMES: Record<
  JoJoPart,
  {
    name: string;
    accent: string;
    secondary: string;
    cyan: string;
  }
> = {
  part5: {
    name: 'Part 5 · 黄金之风',
    accent: '#E62958',
    secondary: '#FFD23F',
    cyan: '#0FA3B1',
  },
  part3: {
    name: 'Part 3 · 星尘斗士',
    accent: '#2635A8',
    secondary: '#FFB800',
    cyan: '#E62958',
  },
  part4: {
    name: 'Part 4 · 不灭钻石',
    accent: '#8B2FC9',
    secondary: '#F9E900',
    cyan: '#00B8A9',
  },
};

const PART_ARC_TITLES = [
  { arc: 'PART I · 云端之血', stand: 'CLOUD SANDBOX' },
  { arc: 'PART II · 测试潮流', stand: 'ATP AUTOBUILD' },
  { arc: 'PART III · 星尘会议斗士', stand: 'LITELLM × RAG' },
  { arc: 'PART IV · 高并发不灭钻石', stand: '20W+ COMMUNITY' },
];

interface JoJoUniversePageProps {
  autoPlayIntro?: boolean;
  onSwitchUniverse: (u: UniverseId) => void;
  onSwitchToMinimal: () => void;
}

/**
 * 《JOJO 的奇妙冒险 · 纸立绘旗舰主版》：
 * - 作为王卓航个人简历的默认主版本：阅读清晰、分镜结构利落，首屏直入个人履历与核心项目成果
 * - 顶栏一键直达「专业简历（推荐 HR）」与「黄金之风 BGM」，其余三大动漫次元以「彩蛋穿越」形式供好奇访客探索
 */
export const JoJoUniversePage: React.FC<JoJoUniversePageProps> = ({
  autoPlayIntro = false,
  onSwitchUniverse,
  onSwitchToMinimal,
}) => {
  const [showIntro, setShowIntro] = useState(autoPlayIntro);
  const [paperMode, setPaperMode] = useState(true);
  const [part, setPart] = useState<JoJoPart>('part5');
  const [zaWarudo, setZaWarudo] = useState(false);
  const [oraTarget, setOraTarget] = useState<string | null>(null);
  const [tbcActive, setTbcActive] = useState(false);
  const [eggMenuOpen, setEggMenuOpen] = useState(false);
  const [standCardOpen, setStandCardOpen] = useState(false);
  const [fighterOpen, setFighterOpen] = useState(false);
  const [interactionCount, setInteractionCount] = useState(1);
  const [activeProjId, setActiveProjId] = useState<string>(PROJECTS[0].id);
  const [projSubTab, setProjSubTab] = useState<'highlights' | 'arch' | 'boss'>('highlights');
  const [selectedArchId, setSelectedArchId] = useState<string>(PROJECTS[0].archNodes[0].id);
  const [defeatedBosses, setDefeatedBosses] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const [flashWord, setFlashWord] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  const theme = PART_THEMES[part];
  const activeProject = PROJECTS.find((p) => p.id === activeProjId) ?? PROJECTS[0];
  const selectedArch =
    activeProject.archNodes.find((n) => n.id === selectedArchId) ??
    activeProject.archNodes[0];

  const panelClass = paperMode ? 'jojo-paper-panel' : 'jojo-panel bg-[#150A24]/95 text-white';
  const mutedText = paperMode ? 'text-[#4A3B31]' : 'text-white/80';
  const bodyText = paperMode ? 'text-[#241B16]' : 'text-white/90';

  const notify = useCallback((msg: string) => {
    setBanner(msg);
    window.clearTimeout((window as unknown as { __jojoBannerTimer?: number }).__jojoBannerTimer);
    (window as unknown as { __jojoBannerTimer?: number }).__jojoBannerTimer = window.setTimeout(
      () => setBanner(null),
      4600
    );
  }, []);

  const triggerFlashWord = (word: string) => {
    setFlashWord(word);
    window.setTimeout(() => setFlashWord(null), 650);
  };

  const cycleArakiPart = useCallback(() => {
    playJojoSlam();
    const order: JoJoPart[] = ['part5', 'part3', 'part4'];
    setPart((prev) => {
      const next = order[(order.indexOf(prev) + 1) % order.length];
      triggerFlashWord('ドドドド!!');
      notify(`★ 荒木变色发动！已切换至【${PART_THEMES[next].name}】！`);
      return next;
    });
  }, [notify]);

  const togglePaperStyle = () => {
    playJojoSlam();
    setPaperMode((p) => {
      const next = !p;
      triggerFlashWord(next ? 'PAPER!!' : 'NEON!!');
      notify(
        next
          ? '★ 已切换至【纸本立绘风】：荒木钢笔水彩 × 3D 纸模立体立绘！'
          : '★ 已切换至【暗夜霓虹风】：皇室紫金高对比动画配色！'
      );
      return next;
    });
  };

  const triggerTbc = () => {
    playToBeContinued();
    setTbcActive(true);
  };

  // 快捷键支持：[Z] 时停 / [O] 欧拉连打 / [C] 荒木变色 / [ESC] 退出定格
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (fighterOpen) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const k = e.key.toLowerCase();
      if (k === 'z' && !zaWarudo && !oraTarget) {
        setZaWarudo(true);
      } else if (k === 'o' && !zaWarudo && !oraTarget) {
        setOraTarget('线上 P0 故障与高并发延迟');
      } else if (k === 'c') {
        cycleArakiPart();
      } else if (k === 'escape') {
        setTbcActive(false);
        setZaWarudo(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [fighterOpen, zaWarudo, oraTarget, cycleArakiPart]);

  const handleSelectProject = (projId: string) => {
    playTabSwitch();
    const proj = PROJECTS.find((p) => p.id === projId);
    if (!proj) return;
    setActiveProjId(proj.id);
    setSelectedArchId(proj.archNodes[0].id);
    setProjSubTab('highlights');
    triggerFlashWord('ゴゴゴ!!');
  };

  const handleOraFinish = useCallback(
    (totalHits: number) => {
      if (oraTarget) {
        setDefeatedBosses((prev) => (prev.includes(oraTarget) ? prev : [...prev, oraTarget]));
        notify(`★ 「${oraTarget}」已被 ${totalHits} 连击欧拉至再起不能！（RETIRED!!）`);
      }
      setOraTarget(null);
    },
    [oraTarget, notify]
  );

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      notify(`★ 已复制替身使者联络邮箱：${PROFILE.email}`);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      notify(`邮箱：${PROFILE.email}`);
    }
  };

  return (
    <div
      data-jojo-part={part}
      data-zawarudo={zaWarudo ? 'true' : 'false'}
      data-tbc={tbcActive ? 'true' : 'false'}
      className={`min-h-screen relative overflow-x-hidden transition-colors duration-500 ${
        paperMode ? 'bg-[#F4ECD8] text-[#1A1310]' : 'bg-[#12081E] text-white'
      }`}
    >
      {/* ==================== -1. JOJO 专属金星指针轨迹 + 点击荒木漫画拟声词贴纸 ==================== */}
      <WorldPointerVfx world="jojo" />

      {/* ==================== 访客专属替身档案卡 PNG 生成器（按需加载） ==================== */}
      {standCardOpen && (
        <Suspense fallback={null}>
          <VisitorStandCardModal
            open={standCardOpen}
            interactionCount={interactionCount}
            onClose={() => setStandCardOpen(false)}
          />
        </Suspense>
      )}

      {/* ==================== JOJO Part 1–7 全明星 18 人角色卡图鉴（按需加载） ==================== */}
      {fighterOpen && (
        <Suspense fallback={null}>
          <JoJoCharacterGalleryModal
            open={fighterOpen}
            onClose={() => setFighterOpen(false)}
          />
        </Suspense>
      )}

      {/* ==================== 四次元人设 AI 简历分身（按需加载） ==================== */}
      <Suspense fallback={null}>
        <AgentCloneChat world="jojo" />
      </Suspense>

      {/* ==================== 0. JOJO 专属荒木线漫画分镜入场动画 ==================== */}
      {showIntro && (
        <WorldIntroCinematic world="jojo" onComplete={() => setShowIntro(false)} />
      )}

      {/* ==================== 1. JOJO 大招独立叠加层 ==================== */}
      <ZaWarudoOverlay
        active={zaWarudo}
        onResume={() => {
          setZaWarudo(false);
          notify('★ 「そして時は動き出す」—— 时间恢复流动，所有飞刀已齐射命中目标！');
        }}
      />

      <OraRushOverlay targetLabel={oraTarget} onFinish={handleOraFinish} />

      {/* 漫画大字闪击 */}
      <AnimatePresence>
        {flashWord && (
          <motion.div
            initial={{ scale: 2.2, opacity: 0, rotate: -10 }}
            animate={{ scale: 1, opacity: 0.95, rotate: -4 }}
            exit={{ scale: 0.85, opacity: 0 }}
            transition={{ duration: 0.28 }}
            className="fixed inset-0 z-[120] pointer-events-none flex items-center justify-center"
          >
            <div
              className="font-jojo text-6xl sm:text-8xl tracking-widest text-[#FFD23F]"
              style={{ textShadow: '6px 6px 0 #1A1310, -4px -4px 0 #E62958' }}
            >
              {flashWord}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* To Be Continued 经典名场面定格浮层 */}
      <AnimatePresence>
        {tbcActive && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setTbcActive(false)}
            className="fixed inset-0 z-[140] cursor-pointer flex flex-col justify-between p-6 sm:p-12"
            style={{ background: 'rgba(66, 44, 16, 0.38)' }}
          >
            <div className="self-end px-4 py-1.5 bg-black/85 border-2 border-[#FFD23F] text-xs font-mono-tech text-[#FFD23F]">
              点击画面任意处或按 ESC 解除「未完待续」定格
            </div>

            <div className="flex flex-wrap items-end justify-between gap-4">
              <motion.div
                initial={{ x: -240, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 20 }}
              >
                <div
                  className="px-8 sm:px-12 py-3 sm:py-4 bg-[#E9C87B] text-[#1A1208] border-[4px] border-[#1A1208] shadow-[8px_8px_0_#1A1208] font-serif italic font-black text-2xl sm:text-4xl tracking-wide"
                  style={{
                    clipPath: 'polygon(28px 0%, 100% 0%, 96% 100%, 28px 100%, 0% 50%)',
                  }}
                >
                  <span className="pl-3">To Be Continued</span>
                </div>
              </motion.div>

              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="px-5 py-3 bg-[#1A1208]/92 border-2 border-[#E9C87B] text-[#F7E8C3] max-w-md shadow-[6px_6px_0_#000]"
              >
                <div className="font-mono-tech text-xs text-[#FFD23F] mb-1">
                  NEXT EPISODE · 黄金时代序章
                </div>
                <p className="text-sm font-bold italic">
                  「下一集：王卓航加入团队，以多云 Agent 沙箱与 MCP 协议开启生产级 AI 黄金之风！」
                </p>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ==================== 2. 可被时停反色 / TBC 泛黄的世界主体 ==================== */}
      <div className="jojo-world-surface relative min-h-screen">
        {/* 背景层：纸本立绘漫画画页 vs 暗夜霓虹撞色原画 */}
        <div className="jojo-world-filter fixed inset-0 pointer-events-none z-0 overflow-hidden">
          {paperMode ? (
            <>
              <div className="absolute inset-0 jojo-paper-surface" />
              {/* 柔和复古水彩漫画边角墨晕 */}
              <div
                className="absolute -top-24 -left-24 w-[460px] h-[460px] rounded-full blur-3xl opacity-20"
                style={{ backgroundColor: theme.accent }}
              />
              <div
                className="absolute top-[30%] -right-24 w-[460px] h-[460px] rounded-full blur-3xl opacity-18"
                style={{ backgroundColor: theme.cyan }}
              />
            </>
          ) : (
            <>
              <div
                className="absolute inset-0 bg-cover bg-center scale-[1.03]"
                style={{ backgroundImage: "url('/art/jojo-bg-golden.webp')" }}
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(18,8,30,0.62) 0%, rgba(16,7,28,0.8) 52%, rgba(12,5,22,0.94) 100%)',
                }}
              />
              <div className="absolute inset-0 jojo-halftone opacity-75" />
            </>
          )}

          {/* 满屏飘浮的经典日文威压拟声词 ゴゴゴゴ */}
          {[
            { ch: 'ゴ', left: '3%', top: '16%', size: '4.5rem', delay: '0s' },
            { ch: 'ゴ', left: '9%', top: '46%', size: '3.2rem', delay: '0.8s' },
            { ch: 'ゴ', left: '89%', top: '18%', size: '5rem', delay: '0.4s' },
            { ch: 'ド', left: '92%', top: '58%', size: '4rem', delay: '1.2s' },
            { ch: 'ゴ', left: '5%', top: '78%', size: '3.8rem', delay: '1.6s' },
          ].map((m, idx) => (
            <span
              key={idx}
              style={{
                left: m.left,
                top: m.top,
                fontSize: m.size,
                animationDelay: m.delay,
                color: theme.accent,
                textShadow: paperMode ? '3px 3px 0 #1A1310' : '3px 3px 0 #000',
              }}
              className="absolute font-black select-none animate-menacing"
            >
              {m.ch}
            </span>
          ))}
        </div>

        {/* ==================== 顶部漫画导航栏 ==================== */}
        <nav
          className={`sticky top-0 z-50 backdrop-blur-md border-b-[3px] border-[#1A1310] ${
            paperMode
              ? 'bg-[#FAF5E8]/94 shadow-[0_4px_0_#E62958]'
              : 'bg-[#11061E]/92 shadow-[0_4px_0_#FFD23F]'
          }`}
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 bg-[#FFD23F] text-[#1A1310] border-2 border-[#1A1310] shadow-[3px_3px_0_#E62958] flex items-center justify-center font-jojo text-lg font-black shrink-0">
                W
              </div>
              <div className="truncate leading-tight">
                <div
                  className={`font-black text-sm sm:text-base tracking-tight truncate ${
                    paperMode ? 'text-[#1A1310]' : 'text-[#FFD23F]'
                  }`}
                >
                  {PROFILE.name}
                  <span className="hidden xl:inline font-mono-tech text-xs font-bold opacity-70 ml-2">
                    · {PROFILE.role}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* 博客栏快速直达 */}
              <button
                type="button"
                onClick={() => {
                  playTabSwitch();
                  document.getElementById('blog')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 font-black text-xs whitespace-nowrap shrink-0 border-2 border-[#1A1310] shadow-[3px_3px_0_#1A1310] transition-colors cursor-pointer ${
                  paperMode
                    ? 'bg-[#FFFDF6] hover:bg-[#FFD23F] text-[#1A1310]'
                    : 'bg-black/80 hover:bg-[#FFD23F] text-[#FFD23F] hover:text-[#1A1310]'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5 text-[#0FA3B1] shrink-0" />
                <span>技术博客</span>
              </button>

              {/* 最顶层一键下载 PDF 简历（不需滚动直接触达） */}
              <a
                href={PROFILE.resumePdfUrl}
                download="王卓航_Agent应用开发工程师_简历.pdf"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#E62958] hover:bg-[#FF3D6E] text-white font-black text-xs whitespace-nowrap shrink-0 border-2 border-[#1A1310] shadow-[3px_3px_0_#1A1310] transition-colors"
              >
                <Download className="w-3.5 h-3.5 shrink-0" />
                <span>下载 PDF</span>
              </a>

              {/* 专业简历便签墙（推荐 HR / 面试官） */}
              <button
                type="button"
                onClick={onSwitchToMinimal}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#1A1310] hover:bg-[#2635A8] text-[#FFD23F] hover:text-white font-black text-xs whitespace-nowrap shrink-0 border-2 border-[#1A1310] shadow-[3px_3px_0_#E62958] transition-colors cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5 shrink-0" />
                <span>专业简历</span>
                <span className="hidden xl:inline text-[10px] opacity-80">· 推荐HR</span>
              </button>

              {/* 黄金之风经典 BGM 播放开关 */}
              <BgmButton world="jojo" variant="jojo" />

              {/* 纸立绘风 ⇄ 暗夜霓虹风 一键切换 */}
              <button
                type="button"
                onClick={togglePaperStyle}
                className={`hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 font-black text-xs whitespace-nowrap shrink-0 border-2 border-[#1A1310] shadow-[3px_3px_0_#1A1310] active:translate-y-0.5 transition-all cursor-pointer ${
                  paperMode
                    ? 'bg-[#FFD23F] text-[#1A1310]'
                    : 'bg-[#FAF5E8] text-[#1A1310]'
                }`}
                title="切换纸立绘漫画风 / 暗夜霓虹风"
              >
                {paperMode ? <BookOpen className="w-3.5 h-3.5 shrink-0" /> : <Moon className="w-3.5 h-3.5 shrink-0" />}
                <span>{paperMode ? '纸立绘' : '暗夜'}</span>
              </button>

              {/* 彩蛋次元穿越菜单（收纳其余三大动漫彩蛋，主线清晰不杂乱） */}
              <div className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setEggMenuOpen((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[#FAF5E8] hover:bg-[#FFD23F] text-[#1A1310] font-black text-xs whitespace-nowrap border-2 border-[#1A1310] shadow-[3px_3px_0_#1A1310] transition-colors cursor-pointer"
                  title="探索另外三个动漫彩蛋维度"
                >
                  <Compass className="w-3.5 h-3.5 text-[#E62958]" />
                  <span>彩蛋次元</span>
                </button>

                {eggMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setEggMenuOpen(false)}
                    />
                    <div className="absolute right-0 mt-2 w-64 z-50 bg-[#FFFDF6] text-[#1A1310] border-[3px] border-[#1A1310] shadow-[8px_8px_0_#1A1310] p-2 space-y-1">
                      <div className="px-2 py-1 text-[10px] font-mono-tech font-bold text-[#6E5C4F] uppercase tracking-wider border-b border-[#1A1310]/15">
                        ✦ 隐藏彩蛋 · 平行动漫次元穿越
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setEggMenuOpen(false);
                          onSwitchUniverse('kimetsu');
                        }}
                        className="w-full text-left px-2.5 py-2 hover:bg-[#FEF3C7] transition-colors flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <div>
                          <div className="text-xs font-black text-[#EA580C]">🔥 鬼灭之刃 · 无限城</div>
                          <div className="text-[10px] text-[#57493E]">特色：3D 无限城 + 拔刀试斩恶鬼</div>
                        </div>
                        <span className="text-[10px] px-1.5 py-0.5 bg-[#EA580C] text-white font-bold">推荐</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEggMenuOpen(false);
                          onSwitchUniverse('zelda');
                        }}
                        className="w-full text-left px-2.5 py-2 hover:bg-[#DCFCE7] transition-colors cursor-pointer"
                      >
                        <div className="text-xs font-black text-[#059669]">🗡️ 塞尔达 · 王国之泪</div>
                        <div className="text-[10px] text-[#57493E]">特色：3D 大师剑 + Switch 项目卡带</div>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEggMenuOpen(false);
                          onSwitchUniverse('jjk');
                        }}
                        className="w-full text-left px-2.5 py-2 hover:bg-[#E0F2FE] transition-colors cursor-pointer"
                      >
                        <div className="text-xs font-black text-[#0284C7]">👁️ 咒术回战 · 涉谷事变</div>
                        <div className="text-[10px] text-[#57493E]">特色：0.2s 无量空处 + 黑闪</div>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEggMenuOpen(false);
                          onSwitchUniverse('portal');
                        }}
                        className="w-full text-left px-2.5 py-1.5 border-t border-[#1A1310]/15 text-[11px] font-bold text-[#4A3B31] hover:text-[#E62958] cursor-pointer"
                      >
                        打开全部次元总览门 →
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </nav>

        {/* ==================== 主体漫画单行本内容 ==================== */}
        <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-9 pb-28 space-y-12">
          {/* ---------- HERO：左侧替身使者档案 + 右侧 3D 纸立绘立体舞台 ---------- */}
          <header className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* 左侧：漫画扉页替身使者档案 */}
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 bg-[#FFD23F] text-[#1A1310] font-jojo text-sm tracking-widest border-2 border-[#1A1310] shadow-[4px_4px_0_#1A1310]">
                  {paperMode ? 'MANGA PAPER STANDEE · 纸立绘原画版' : 'STAND USER PROFILE · 替身使者档案'}
                </span>
                <span
                  className={`px-2.5 py-1 border-2 font-mono-tech text-xs font-bold ${
                    paperMode
                      ? 'bg-[#FAF5E8] border-[#1A1310] text-[#0FA3B1] shadow-[3px_3px_0_#1A1310]'
                      : 'bg-black/80 border-[#00F0FF] text-[#00F0FF]'
                  }`}
                >
                  {PROFILE.location} · {PROFILE.role}
                </span>
              </div>

              <motion.div
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                className={`${panelClass} p-5 sm:p-6 overflow-hidden`}
              >
                {/* 边角荒木钢笔排线阴影装饰 */}
                <div className="pointer-events-none absolute top-0 right-0 w-36 h-24 araki-hatch-corner opacity-70" />
                <div className="pointer-events-none absolute bottom-0 left-0 w-44 h-12 araki-hatch-corner opacity-45" />
                <div className="relative z-10">
                  <div className="font-mono-tech text-xs tracking-[0.25em] text-[#E62958] font-black uppercase mb-1">
                    STAND MASTER / 替身使者 · 荒木线原画集
                  </div>
                <h1
                  className={`text-4xl sm:text-5xl font-black tracking-tight ${
                    paperMode ? 'text-[#1A1310]' : 'text-white'
                  }`}
                  style={
                    paperMode
                      ? { textShadow: '3px 3px 0 #FFD23F' }
                      : { textShadow: '4px 4px 0 #000, -2px -2px 0 #FF1E6E' }
                  }
                >
                  {PROFILE.name}
                  <span
                    className={`block sm:inline font-jojo text-2xl sm:text-4xl sm:ml-3 tracking-wider ${
                      paperMode ? 'text-[#E62958]' : 'text-[#FFD23F]'
                    }`}
                  >
                    {PROFILE.englishName.toUpperCase()}
                  </span>
                </h1>

                <div className="mt-3 inline-block px-3 py-1 bg-[#E62958] border-2 border-[#1A1310] shadow-[3px_3px_0_#1A1310] font-black italic text-xs sm:text-sm text-white">
                  『替身名：CLOUD EXPERIENCE · 云端镇魂曲』
                </div>

                <p
                  className={`mt-4 text-sm sm:text-base font-black italic ${
                    paperMode ? 'text-[#2635A8]' : 'text-[#FFD23F]'
                  }`}
                >
                  「我王卓航有一个梦想——{PROFILE.slogan}！」
                </p>
                <p className={`mt-2 text-xs sm:text-sm leading-relaxed ${bodyText}`}>
                  {PROFILE.summary}
                </p>
                </div>
              </motion.div>

              {/* 4 块漫画分镜硬核指标卡 */}
              <div className="grid grid-cols-2 gap-3.5">
                {[
                  { val: '1.6–3.5s', label: '多云 microVM 沙箱唤醒 P50', bg: '#E62958', lightText: true },
                  { val: '22 Tools', label: '独立构建无状态 MCP + OAuth 2.1', bg: '#FFD23F', lightText: false },
                  { val: '120 → 10m', label: 'ATP 回归提效 · 97.4% 无人值守', bg: '#0FA3B1', lightText: true },
                  { val: '99.9%', label: '日均万级 AI 流水线 · 三地零 P0', bg: '#2635A8', lightText: true },
                ].map((stat) => (
                  <div key={stat.label} className={`${panelClass} p-3.5`}>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2 py-0.5 font-mono-tech text-lg sm:text-xl font-black border-2 border-[#1A1310] shadow-[3px_3px_0_#1A1310] ${
                          stat.lightText ? 'text-white' : 'text-[#1A1310]'
                        }`}
                        style={{ backgroundColor: stat.bg }}
                      >
                        {stat.val}
                      </span>
                      <span className="font-jojo text-lg opacity-25">ゴゴ</span>
                    </div>
                    <div className={`text-xs font-bold mt-2 ${bodyText}`}>{stat.label}</div>
                  </div>
                ))}
              </div>

              {/* 首屏核心行动按钮：阅读专业简历 + 下载 PDF + 招牌互动 */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onSwitchToMinimal}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1A1310] hover:bg-[#E62958] text-[#FFD23F] hover:text-white font-black text-sm border-[3px] border-[#1A1310] shadow-[5px_5px_0_#E62958] active:translate-y-0.5 transition-all cursor-pointer"
                >
                  <FileText className="w-4 h-4" />
                  <span>阅读专业简历（推荐 HR）</span>
                </button>
                <a
                  href={PROFILE.resumePdfUrl}
                  download="王卓航_Agent应用开发工程师_简历.pdf"
                  className={`inline-flex items-center gap-2 px-4 py-2.5 font-black text-sm border-[3px] border-[#1A1310] shadow-[4px_4px_0_#1A1310] transition-all ${
                    paperMode
                      ? 'bg-[#FFD23F] hover:bg-white text-[#1A1310]'
                      : 'bg-[#FFD23F] hover:bg-white text-[#1A1310]'
                  }`}
                >
                  <Download className="w-4 h-4" />
                  <span>下载脱敏 PDF</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setInteractionCount((c) => c + 1);
                    setFighterOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#E62958] hover:bg-[#FF3B6B] text-white font-black text-sm border-[3px] border-[#1A1310] shadow-[4px_4px_0_#FFD23F] active:translate-y-0.5 transition-all cursor-pointer"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>JOJO 18人角色图鉴</span>
                </button>
                <button
                  type="button"
                  onClick={() => setZaWarudo(true)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2.5 font-black text-sm border-2 border-[#1A1310] shadow-[4px_4px_0_#1A1310] active:translate-y-0.5 transition-all cursor-pointer ${
                    paperMode
                      ? 'bg-[#FAF5E8] hover:bg-[#E62958] hover:text-white text-[#1A1310]'
                      : 'bg-black hover:bg-[#E62958] text-white'
                  }`}
                >
                  <Clock className="w-4 h-4" />
                  <span>时停彩蛋 [Z]</span>
                </button>
              </div>
            </div>

            {/* 右侧：真·Three.js 360° 可旋转 3D 荒木线纸模/亚克力立牌（含大乔/二乔/承太郎/乔鲁诺/DIO） */}
            <div className="lg:col-span-5">
              <div className={`${panelClass} p-3 sm:p-4`}>
                <div className="flex items-center justify-between px-1 pb-2 mb-1 border-b-2 border-[#1A1310]/20">
                  <span className="font-jojo text-lg tracking-wider text-[#E62958]">
                    3D 360° JOJO STANDEE
                  </span>
                  <span className={`font-mono-tech text-[10px] font-bold ${mutedText}`}>
                    按住鼠标 360° 旋转看正反面
                  </span>
                </div>
                <Suspense
                  fallback={
                    <div className="h-[380px] sm:h-[420px] flex flex-col items-center justify-center bg-[#FAF3E0] border-2 border-[#1A1310]/20 gap-3 p-4">
                      <img
                        src="/art/jojo-araki-jotaro.webp?v=3"
                        alt="空条承太郎立绘预览"
                        className="h-64 w-auto object-contain drop-shadow-md"
                      />
                      <span className="font-mono-tech text-[11px] font-bold text-[#6E5C4F] animate-pulse">
                        3D 纸模立牌引擎加载中…
                      </span>
                    </div>
                  }
                >
                  <PaperStandeeStage
                    paperMode={paperMode}
                    accent={theme.accent}
                    secondary={theme.secondary}
                    onStyleChange={(spec) => {
                      triggerFlashWord(spec.sfx);
                      notify(`★ 已切换 3D 立体立牌为【${spec.tabLabel} · ${spec.standName}】！拖动立牌即可 360° 旋转观赏正反面！`);
                    }}
                    onTriggerUltimate={(spec) => {
                      if (spec.id === 'dio') {
                        setZaWarudo(true);
                      } else if (spec.id === 'jotaro') {
                        setOraTarget('白金之星 · 线上高并发延迟');
                      } else if (spec.id === 'polnareff') {
                        setOraTarget('银色战车卸甲高速剑舞 · P99 长尾延迟');
                      } else if (spec.id === 'giorno') {
                        cycleArakiPart();
                        triggerFlashWord('REQUIEM!!');
                        notify('★ 黄金体验镇魂曲【归零】发动！所有线上异常永远无法到达「发生」的真实！');
                      } else if (spec.id === 'jolyne') {
                        triggerFlashWord('STONE FREE!!');
                        playJojoSlam();
                        notify('★ 徐伦 · 石之自由【莫比乌斯丝线结界】展开！22 个无状态 MCP 工具丝线全网联通！');
                      } else if (spec.id === 'jonathan') {
                        triggerFlashWord('OVERDRIVE!!');
                        playJojoSlam();
                        notify('★ 大乔 · 山吹色波纹疾走（SUNLIGHT YELLOW OVERDRIVE）！核心架构稳如磐石！');
                      } else {
                        triggerFlashWord('NEXT LINE!!');
                        playJojoSlam();
                        notify('★ 二乔 · 你的下一句话是——『这份简历直接约一面！』');
                      }
                    }}
                  />
                </Suspense>
              </div>
            </div>
          </header>

          {/* ---------- 六维替身参数圆盘 + 替身能力解说（双栏漫画跨页） ---------- */}
          <section className={`${panelClass} p-5 sm:p-7`}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-5">
                <StandStatRadar
                  accent={theme.accent}
                  secondary={theme.secondary}
                  paperMode={paperMode}
                />
              </div>

              <div className="lg:col-span-7 space-y-4">
                <div>
                  <div className="font-mono-tech text-xs tracking-[0.24em] text-[#E62958] font-black uppercase">
                    STAND ABILITY SPECIFICATION · 替身能力图鉴
                  </div>
                  <h2 className="font-jojo text-3xl sm:text-4xl tracking-wider mt-1">
                    『CLOUD EXPERIENCE · 云端镇魂曲』
                  </h2>
                </div>

                <p className={`text-sm leading-relaxed ${bodyText}`}>
                  将原本脆弱的本地 CLI Agent 赋予 <strong>用户级多云 microVM 强隔离躯体</strong>，以 Redis + RabbitMQ 多副本网关打通 Web / 飞书 / 硬件实时语音，再用 22 个无状态 MCP 工具与三路溯源 RAG 构建企业级知识结界——三地生产零 P0 事故！
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {PROFILE.skills.map((group) => (
                    <div
                      key={group.category}
                      className={`p-3 border-2 border-[#1A1310] ${
                        paperMode ? 'bg-[#FFFDF6] shadow-[4px_4px_0_#1A1310]' : 'bg-black/70 shadow-[4px_4px_0_#000]'
                      }`}
                    >
                      <div className="text-xs font-black text-[#E62958] mb-2">
                        ★ {group.category}
                      </div>
                      <ul className={`space-y-1 text-[11px] leading-snug ${bodyText}`}>
                        {group.items.map((it) => (
                          <li key={it}>▸ {it}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* ---------- 核心项目：JOJO 四部曲漫画分镜 ---------- */}
          <section id="jojo-projects" className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="font-mono-tech text-xs tracking-[0.26em] text-[#0FA3B1] uppercase font-black">
                  BIZARRE ARCHITECTURE ARCS · 四大工程篇章分镜
                </div>
                <h2
                  className="font-jojo text-3xl sm:text-4xl tracking-wider mt-1"
                  style={
                    paperMode
                      ? { color: '#1A1310', textShadow: '3px 3px 0 #FFD23F' }
                      : { color: '#FFD23F', textShadow: '4px 4px 0 #000' }
                  }
                >
                  核心工程四部曲 · MANGA PANELS
                </h2>
              </div>
              <span className="px-3 py-1 bg-[#E62958] text-white border-2 border-[#1A1310] shadow-[3px_3px_0_#1A1310] font-mono-tech text-xs font-black">
                已欧拉讨伐 Boss：{defeatedBosses.length} 个
              </span>
            </div>

            {/* 4 张漫画篇章分镜选择卡 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {PROJECTS.map((proj, idx) => {
                const arc = PART_ARC_TITLES[idx];
                const isActive = proj.id === activeProject.id;
                return (
                  <button
                    key={proj.id}
                    type="button"
                    onClick={() => handleSelectProject(proj.id)}
                    className={`text-left p-4 border-[3px] border-[#1A1310] transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#FFD23F] text-[#1A1310] -translate-y-1.5 shadow-[9px_9px_0_#E62958]'
                        : paperMode
                        ? 'bg-[#FAF5E8] text-[#1A1310] shadow-[6px_6px_0_#1A1310] hover:bg-[#FFFDF6]'
                        : 'bg-[#170B28]/92 text-white shadow-[6px_6px_0_#000] hover:border-[#FFD23F]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span
                        className={`px-2 py-0.5 font-mono-tech text-[10px] font-black border border-[#1A1310] ${
                          isActive ? 'bg-[#1A1310] text-[#FFD23F]' : 'bg-[#E62958] text-white'
                        }`}
                      >
                        {arc.arc}
                      </span>
                      <span className="font-mono-tech text-[11px] font-black">
                        {proj.metrics[0].value}
                      </span>
                    </div>
                    <div className="font-jojo text-xl tracking-wide leading-tight">
                      {arc.stand}
                    </div>
                    <div className="text-xs font-bold mt-1 line-clamp-1">
                      {proj.title.replace('Insta360 ', '')}
                    </div>
                    <div
                      className={`text-[11px] font-mono-tech mt-1.5 font-bold ${
                        isActive ? 'text-[#1A1310]/75' : 'text-[#0FA3B1]'
                      }`}
                    >
                      {proj.role} · {proj.period.split(' ')[0]}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* 当前选中篇章的漫画展开大页 */}
            <div className={`${panelClass} p-5 sm:p-7 space-y-5`}>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#1A1310]/20 pb-4">
                <div>
                  <div className="font-mono-tech text-xs text-[#E62958] font-black">
                    {activeProject.code} · {activeProject.role} · {activeProject.period}
                  </div>
                  <h3 className="text-xl sm:text-2xl font-black mt-0.5">
                    {activeProject.title}
                  </h3>
                  <p className="text-xs sm:text-sm italic font-bold text-[#0FA3B1] mt-1">
                    「{activeProject.tagline}」
                  </p>
                </div>

                {/* 3 个漫画分镜子页签 */}
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'highlights' as const, label: '核心战绩', icon: Sparkles },
                    { id: 'arch' as const, label: '替身架构解析', icon: Layers },
                    { id: 'boss' as const, label: '敌方 Boss 讨伐', icon: Flame },
                  ].map((tab) => {
                    const Icon = tab.icon;
                    const active = projSubTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          playTabSwitch();
                          setProjSubTab(tab.id);
                        }}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-black border-2 border-[#1A1310] shadow-[3px_3px_0_#1A1310] transition-all ${
                          active
                            ? 'bg-[#FFD23F] text-[#1A1310]'
                            : paperMode
                            ? 'bg-[#EFE5CD] text-[#1A1310] hover:bg-[#E62958] hover:text-white'
                            : 'bg-black/75 text-white hover:bg-[#E62958]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <AnimatePresence mode="wait">
                {projSubTab === 'highlights' && (
                  <motion.div
                    key={`${activeProject.id}-hl`}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="space-y-4"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {activeProject.metrics.map((m) => (
                        <div
                          key={m.label}
                          className={`p-3.5 border-2 border-[#1A1310] shadow-[4px_4px_0_#1A1310] ${
                            paperMode ? 'bg-[#FFFDF6]' : 'bg-black/70'
                          }`}
                        >
                          <div className="font-mono-tech text-xl font-black text-[#E62958]">
                            {m.value}
                          </div>
                          <div className={`text-xs font-bold mt-0.5 ${mutedText}`}>{m.label}</div>
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {activeProject.highlights.map((h) => (
                        <div
                          key={h.title}
                          className={`p-4 border-2 border-[#1A1310] shadow-[4px_4px_0_#1A1310] ${
                            paperMode ? 'bg-[#FFFDF6]' : 'bg-[#1C0F30]'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                            <span
                              className={`font-black text-sm ${
                                paperMode ? 'text-[#1A1310]' : 'text-[#FFD23F]'
                              }`}
                            >
                              ★ {h.title}
                            </span>
                            <span className="px-2 py-0.5 bg-[#E62958] text-white font-mono-tech text-[10px] font-bold border border-[#1A1310]">
                              {h.impact}
                            </span>
                          </div>
                          <p className={`text-xs leading-relaxed ${bodyText}`}>{h.desc}</p>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {activeProject.techStack.map((t) => (
                        <span
                          key={t}
                          className={`px-2.5 py-0.5 border-2 border-[#1A1310] font-mono-tech text-[11px] font-bold ${
                            paperMode ? 'bg-[#EFE5CD] text-[#1A1310]' : 'bg-black text-[#00F0FF]'
                          }`}
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </motion.div>
                )}

                {projSubTab === 'arch' && (
                  <motion.div
                    key={`${activeProject.id}-arch`}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="space-y-4"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      {activeProject.archNodes.map((node, i) => {
                        const sel = node.id === selectedArch.id;
                        return (
                          <button
                            key={node.id}
                            type="button"
                            onClick={() => {
                              playTabSwitch();
                              setSelectedArchId(node.id);
                            }}
                            className={`text-left p-3.5 border-2 border-[#1A1310] shadow-[4px_4px_0_#1A1310] transition-all ${
                              sel
                                ? 'bg-[#0FA3B1] text-white -translate-y-1'
                                : paperMode
                                ? 'bg-[#FFFDF6] text-[#1A1310] hover:bg-[#FFD23F]/40'
                                : 'bg-black/75 text-white hover:border-[#FFD23F]'
                            }`}
                          >
                            <div className="font-mono-tech text-[10px] font-black uppercase opacity-75">
                              0{i + 1} · {node.layer}
                            </div>
                            <div className="font-black text-sm mt-1">{node.label}</div>
                            <div className="text-[11px] opacity-80 mt-1">{node.sublabel}</div>
                          </button>
                        );
                      })}
                    </div>

                    <div
                      className={`p-4 border-2 border-[#1A1310] shadow-[5px_5px_0_#1A1310] space-y-3 ${
                        paperMode ? 'bg-[#FFFDF6]' : 'bg-black/80'
                      }`}
                    >
                      <div className="font-black text-base text-[#0FA3B1]">
                        ◈ {selectedArch.label} — {selectedArch.sublabel}
                      </div>
                      <p className={`text-xs sm:text-sm leading-relaxed ${bodyText}`}>
                        {selectedArch.detail}
                      </p>
                      <div
                        className={`p-3 border-l-4 border-[#E62958] text-xs sm:text-sm font-bold italic ${
                          paperMode ? 'bg-[#FFD23F]/28 text-[#1A1310]' : 'bg-[#FFD23F]/12 text-[#FFD23F]'
                        }`}
                      >
                        架构取舍（Trade-off）：{selectedArch.tradeoff}
                      </div>
                    </div>
                  </motion.div>
                )}

                {projSubTab === 'boss' && (
                  <motion.div
                    key={`${activeProject.id}-boss`}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="space-y-4"
                  >
                    {activeProject.bossBattles.map((battle, idx) => {
                      const isDefeated = defeatedBosses.includes(battle.title);
                      return (
                        <div
                          key={battle.title}
                          className={`p-4 border-[3px] border-[#1A1310] shadow-[5px_5px_0_#1A1310] space-y-3 ${
                            paperMode ? 'bg-[#FFFDF6]' : 'bg-[#1C0D2F]'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-0.5 bg-[#E62958] text-white font-mono-tech text-xs font-black border border-[#1A1310]">
                                ENEMY BOSS 0{idx + 1}
                              </span>
                              <h4 className="font-black text-sm sm:text-base">
                                {battle.title}
                              </h4>
                              {isDefeated && (
                                <span className="px-2 py-0.5 bg-[#FFD23F] text-[#1A1310] font-black text-[10px] border border-[#1A1310] rotate-[-3deg]">
                                  再起不能!!
                                </span>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() => setOraTarget(battle.title)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#E62958] hover:bg-[#FFD23F] hover:text-[#1A1310] text-white font-black text-xs border-2 border-[#1A1310] shadow-[3px_3px_0_#1A1310] transition-colors"
                            >
                              <Zap className="w-3.5 h-3.5" />
                              <span>オラオラ 讨伐该故障！</span>
                            </button>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                            <div
                              className={`p-3 border-2 border-[#E62958]/60 ${
                                paperMode ? 'bg-[#FFF3F6]' : 'bg-black/60'
                              }`}
                            >
                              <div className="font-mono-tech text-[10px] text-[#E62958] font-black mb-1">
                                敌方替身能力（问题根因）
                              </div>
                              <p className={`leading-relaxed ${bodyText}`}>{battle.symptom}</p>
                            </div>
                            <div
                              className={`p-3 border-2 border-[#0FA3B1]/60 ${
                                paperMode ? 'bg-[#EFFBFC]' : 'bg-black/60'
                              }`}
                            >
                              <div className="font-mono-tech text-[10px] text-[#0FA3B1] font-black mb-1">
                                智斗破局（架构解法）
                              </div>
                              <p className={`leading-relaxed ${bodyText}`}>{battle.solution}</p>
                            </div>
                            <div
                              className={`p-3 border-2 border-[#1A1310] ${
                                paperMode ? 'bg-[#FFF9DC]' : 'bg-black/60'
                              }`}
                            >
                              <div className="font-mono-tech text-[10px] text-[#B8860B] font-black mb-1">
                                讨伐战果（线上收益）
                              </div>
                              <p className={`leading-relaxed ${bodyText}`}>{battle.result}</p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </section>

          {/* ---------- 技术博客栏（封面 + 标题 + 简介缩写） ---------- */}
          <BlogSection variant="jojo" paperMode={paperMode} />

          {/* ---------- 履历 + 教育 + 荣誉 ---------- */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className={`lg:col-span-7 ${panelClass} p-5 space-y-3`}>
              <div className="flex items-center gap-2 font-jojo text-2xl tracking-wider text-[#E62958]">
                <Briefcase className="w-5 h-5" />
                <span>EXPERIENCE · 实战履历</span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-black border-b-2 border-[#1A1310]/15 pb-2">
                <span>{PROFILE.experience.company}</span>
                <span className="font-mono-tech text-xs text-[#0FA3B1]">
                  {PROFILE.experience.title} · {PROFILE.experience.period}
                </span>
              </div>
              <ul className={`space-y-2 text-xs sm:text-sm leading-relaxed ${bodyText}`}>
                {PROFILE.experience.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-2">
                    <span className="text-[#E62958] font-black">★</span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-5 space-y-5">
              <div className={`${panelClass} p-5 space-y-2.5`}>
                <div className="flex items-center gap-2 font-jojo text-xl tracking-wider text-[#0FA3B1]">
                  <GraduationCap className="w-5 h-5" />
                  <span>ORIGIN · 教育背景</span>
                </div>
                {PROFILE.education.map((edu) => (
                  <div
                    key={edu.school}
                    className={`flex items-center justify-between gap-2 text-xs sm:text-sm p-2.5 border-2 border-[#1A1310]/20 ${
                      paperMode ? 'bg-[#FFFDF6]' : 'bg-black/60'
                    }`}
                  >
                    <div>
                      <span className="font-black text-[#E62958]">{edu.school}</span> · {edu.major}（{edu.degree}）
                    </div>
                    <span className={`font-mono-tech text-[11px] shrink-0 ${mutedText}`}>
                      {edu.period}
                    </span>
                  </div>
                ))}
              </div>

              <div className={`${panelClass} p-5 space-y-2.5`}>
                <div className="flex items-center gap-2 font-jojo text-xl tracking-wider text-[#E62958]">
                  <Award className="w-5 h-5" />
                  <span>HONORS · 黄金精神荣誉</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {PROFILE.honors.map((h) => (
                    <span
                      key={h}
                      className={`px-2.5 py-1 border-2 border-[#1A1310] text-xs font-bold ${
                        paperMode ? 'bg-[#FFD23F]/45 text-[#1A1310]' : 'bg-black/75 text-white'
                      }`}
                    >
                      ★ {h}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* ---------- 隐藏彩蛋：平行动漫次元穿越门（另外三个世界以彩蛋形式供探索！） ---------- */}
          <section className={`${panelClass} p-5 sm:p-7 space-y-4`}>
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <div className="font-mono-tech text-xs tracking-[0.22em] text-[#E62958] font-black uppercase">
                  EASTER EGG DIMENSIONS · 平行次元彩蛋穿越
                </div>
                <h3 className="font-jojo text-2xl sm:text-3xl tracking-wider mt-0.5">
                  看完简历，还可以穿越去另外三个动漫彩蛋世界逛逛
                </h3>
                <p className={`text-xs sm:text-sm mt-1 ${mutedText}`}>
                  每个彩蛋世界都配有专属经典风格 BGM 与小交互，随时可一键返回主简历。
                </p>
              </div>
              <button
                type="button"
                onClick={onSwitchToMinimal}
                className="px-3 py-1.5 bg-[#1A1310] text-[#FFD23F] font-bold text-xs border-2 border-[#1A1310] hover:bg-[#E62958] hover:text-white transition-colors cursor-pointer"
              >
                只想认真读文字版 → 专业简历
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                {
                  id: 'kimetsu' as const,
                  tag: '推荐互动',
                  title: '鬼灭之刃 · 无限城',
                  bgm: 'BGM：红莲和风三味线',
                  desc: '体验 3D 无限城坠落，开启「拔刀试斩」亲手一刀两断线上 Bug 恶鬼！',
                  accent: '#EA580C',
                  img: '/art/kn-char-tanjiro.webp?v=1',
                },
                {
                  id: 'zelda' as const,
                  tag: '3D 彩蛋',
                  title: '塞尔达 · 王国之泪',
                  bgm: 'BGM：海拉鲁空岛钢琴',
                  desc: '在初始空岛亲手长按拔出 3D 大师剑，把 4 大项目当作 Switch 卡带插拔试玩。',
                  accent: '#059669',
                  img: '/art/hyrule-sky-totk.webp',
                },
                {
                  id: 'jjk' as const,
                  tag: '名场面',
                  title: '咒术回战 · 涉谷事变',
                  bgm: 'BGM：涉谷夜幕变奏',
                  desc: '2018.10.31 涉谷站 B5F 0.2 秒无量空处入场 + 五大特级立绘与黑闪特效。',
                  accent: '#0284C7',
                  img: '/art/jjk-sorcerer-standee.webp',
                },
              ].map((egg) => (
                <button
                  key={egg.id}
                  type="button"
                  onClick={() => onSwitchUniverse(egg.id)}
                  className={`group text-left border-2 border-[#1A1310] overflow-hidden transition-transform hover:-translate-y-1 cursor-pointer flex flex-col ${
                    paperMode
                      ? 'bg-[#FFFDF6] shadow-[5px_5px_0_#1A1310]'
                      : 'bg-black/75 shadow-[5px_5px_0_#FFD23F]'
                  }`}
                >
                  <div className="relative h-28 w-full overflow-hidden border-b-2 border-[#1A1310]">
                    <img
                      src={egg.img}
                      alt={egg.title}
                      className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                    <span
                      className="absolute top-2 left-2 px-2 py-0.5 text-[10px] font-black text-white border border-black"
                      style={{ backgroundColor: egg.accent }}
                    >
                      {egg.tag}
                    </span>
                    <span className="absolute bottom-2 left-2.5 text-[10px] font-mono-tech text-amber-200">
                      🎵 {egg.bgm}
                    </span>
                  </div>
                  <div className="p-3.5 space-y-1 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="font-black text-sm">{egg.title}</div>
                      <p className={`text-xs mt-1 leading-relaxed ${mutedText}`}>{egg.desc}</p>
                    </div>
                    <div
                      className="pt-2 text-xs font-black flex items-center gap-1"
                      style={{ color: egg.accent }}
                    >
                      <span>穿越进入彩蛋次元 →</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* ---------- 终章联络：触发经典「To Be Continued」定格 ---------- */}
          <section className={`${panelClass} p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6`}>
            <div className="space-y-1.5 text-center md:text-left">
              <div className="font-mono-tech text-xs text-[#0FA3B1] tracking-[0.22em] font-black uppercase">
                FINAL EPISODE · 联络替身使者
              </div>
              <h3 className="font-jojo text-3xl sm:text-4xl tracking-wider">
                READY FOR THE NEXT BIZARRE ADVENTURE?
              </h3>
              <p className={`text-xs sm:text-sm ${mutedText}`}>
                下载脱敏 PDF 简历或直接发邮件约面——也可以点击触发经典「To Be Continued」名场面定格！
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
              <button
                type="button"
                onClick={triggerTbc}
                className="px-5 py-3 bg-[#E9C87B] hover:bg-[#FFD23F] text-[#1A1310] font-serif italic font-black text-base border-[3px] border-[#1A1310] shadow-[5px_5px_0_#E62958] active:translate-y-0.5 transition-all"
              >
                ◀ To Be Continued
              </button>

              <a
                href={PROFILE.resumePdfUrl}
                download="王卓航_Agent应用开发工程师_简历.pdf"
                className="inline-flex items-center gap-2 px-4 py-3 bg-[#E62958] hover:bg-[#FF4274] text-white font-black text-sm border-[3px] border-[#1A1310] shadow-[5px_5px_0_#1A1310]"
              >
                <Download className="w-4 h-4" />
                <span>下载 PDF 简历</span>
              </a>

              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-2 px-4 py-3 bg-[#FAF5E8] hover:bg-[#FFD23F] text-[#1A1310] font-mono-tech text-xs font-black border-2 border-[#1A1310] shadow-[4px_4px_0_#1A1310]"
              >
                {copied ? <Check className="w-4 h-4 text-[#0FA3B1]" /> : <Copy className="w-4 h-4" />}
                <span>{PROFILE.email}</span>
              </button>

              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-3 bg-[#1A1310] text-white border-2 border-[#1A1310] hover:bg-[#2635A8] text-xs font-bold"
              >
                <Github className="w-4 h-4" />
                <span>GitHub</span>
              </a>

              <a
                href={`mailto:${PROFILE.email}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-3 bg-[#0FA3B1] text-white border-2 border-[#1A1310] text-xs font-bold"
              >
                <Mail className="w-4 h-4" />
                <span>发邮件</span>
              </a>
            </div>
          </section>
        </main>
      </div>

      {/* ==================== 底部精简 JOJO 趣味快捷条（克制清爽不挡阅读） ==================== */}
      <div className="fixed bottom-3 inset-x-0 z-[70] px-3 flex justify-center pointer-events-none">
        <div
          className={`pointer-events-auto flex items-center gap-2 px-3 py-1.5 border-2 border-[#1A1310] backdrop-blur-md max-w-full overflow-x-auto no-scrollbar ${
            paperMode
              ? 'bg-[#FAF5E8]/96 shadow-[4px_4px_0_#1A1310]'
              : 'bg-[#0D0518]/94 shadow-[4px_4px_0_#FFD23F]'
          }`}
        >
          <button
            type="button"
            onClick={() => {
              setInteractionCount((c) => c + 1);
              setFighterOpen(true);
            }}
            className="whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-1 bg-[#E62958] hover:bg-[#FF3B6B] text-white font-black text-xs border-2 border-[#1A1310] shrink-0 cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>JOJO 18人角色图鉴</span>
          </button>

          <button
            type="button"
            onClick={() => setZaWarudo(true)}
            className="whitespace-nowrap inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#FFD23F] hover:bg-white text-[#1A1310] font-black text-xs border-2 border-[#1A1310] shrink-0 cursor-pointer"
          >
            <Clock className="w-3.5 h-3.5" />
            <span>时停 [Z]</span>
          </button>

          <button
            type="button"
            onClick={cycleArakiPart}
            className="whitespace-nowrap inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#0FA3B1] hover:bg-[#19BFD0] text-white font-black text-xs border-2 border-[#1A1310] shrink-0 cursor-pointer"
          >
            <Palette className="w-3.5 h-3.5" />
            <span>荒木变色 [C]</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setInteractionCount((c) => c + 1);
              setStandCardOpen(true);
            }}
            className="whitespace-nowrap inline-flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-[#FFD23F] text-[#1A1310] font-black text-xs border-2 border-[#1A1310] shrink-0 cursor-pointer"
          >
            <span>🃏 专属替身卡</span>
          </button>
        </div>
      </div>

      {/* 顶部悬浮漫画提示条 */}
      <AnimatePresence>
        {banner && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="fixed top-16 left-1/2 -translate-x-1/2 z-[90] px-5 py-2.5 bg-[#FFD23F] text-[#1A1310] font-black text-xs sm:text-sm border-[3px] border-[#1A1310] shadow-[6px_6px_0_#E62958]"
          >
            {banner}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
