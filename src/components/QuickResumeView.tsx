import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Briefcase,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  FileText,
  Github,
  GraduationCap,
  Layers,
  Mail,
  MapPin,
  Pin,
  Plus,
  Printer,
  RotateCcw,
  RotateCw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';
import { PROFILE, PROJECTS } from '../data/profile';
import { BlogSection } from './BlogSection';
import { playTabSwitch } from '../utils/sound';
import { UniverseId } from './jjk/JujutsuUniversePage';

interface QuickResumeViewProps {
  onBackToMain?: () => void;
  onSwitchUniverse?: (u: UniverseId) => void;
}

type ResumeMode = 'editorial' | 'pinboard';
type NoteColor = 'yellow' | 'mint' | 'sky' | 'pink' | 'cream';

interface CustomNote {
  id: string;
  text: string;
  author: string;
  color: NoteColor;
  rotate: number;
}

const NOTE_PALETTES: Record<
  NoteColor,
  { bg: string; border: string; tape: string; pin: string; label: string }
> = {
  yellow: {
    bg: '#FEF6C7',
    border: '#E5D38A',
    tape: 'rgba(250, 204, 21, 0.42)',
    pin: '#DC2626',
    label: '奶油黄',
  },
  mint: {
    bg: '#DCFCE7',
    border: '#A7E3BE',
    tape: 'rgba(52, 211, 153, 0.35)',
    pin: '#059669',
    label: '薄荷绿',
  },
  sky: {
    bg: '#E0F2FE',
    border: '#A5D8FA',
    tape: 'rgba(56, 189, 248, 0.35)',
    pin: '#2563EB',
    label: '天空蓝',
  },
  pink: {
    bg: '#FFE4E6',
    border: '#F9BCC4',
    tape: 'rgba(244, 114, 182, 0.32)',
    pin: '#E11D48',
    label: '樱花粉',
  },
  cream: {
    bg: '#FFFDF7',
    border: '#E4DCCB',
    tape: 'rgba(217, 179, 130, 0.42)',
    pin: '#B45309',
    label: '活页白',
  },
};

const STORAGE_KEY = 'wzh_sticky_notes_v1';

const DEFAULT_VISITOR_NOTES: CustomNote[] = [
  {
    id: 'demo-1',
    text: '多云 microVM 沙箱 1.6s 唤醒 + 22 个无状态 MCP 工具，AI 工程落地非常扎实！',
    author: '面试官便签示例',
    color: 'yellow',
    rotate: -1.6,
  },
  {
    id: 'demo-2',
    text: '便签墙模式支持自由拖拽与项目翻面；点击顶栏「专业精读」可切回无倾斜排版认真阅读。',
    author: '使用小贴士',
    color: 'mint',
    rotate: 1.3,
  },
];

const WashiTape: React.FC<{ color: string; tilt?: string }> = ({
  color,
  tilt = '-rotate-2',
}) => (
  <div
    className={`pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 w-24 h-6 ${tilt} backdrop-blur-[1px] shadow-[0_1px_2px_rgba(0,0,0,0.08)]`}
    style={{
      backgroundColor: color,
      backgroundImage:
        'repeating-linear-gradient(45deg, rgba(255,255,255,0.22) 0px, rgba(255,255,255,0.22) 4px, transparent 4px, transparent 8px)',
    }}
  />
);

const PushPin: React.FC<{ color: string }> = ({ color }) => (
  <div
    className="pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full flex items-center justify-center shadow-[0_3px_5px_rgba(0,0,0,0.3)]"
    style={{
      background: `radial-gradient(circle at 35% 30%, #FFFFFF 0%, ${color} 45%, #1F2937 100%)`,
    }}
  >
    <span className="w-1.5 h-1.5 rounded-full bg-white/60 -translate-x-0.5 -translate-y-0.5" />
  </div>
);

/**
 * 旗舰「专业技术简历」视图（专为 HR 与技术面试官深度阅读打磨）：
 * - 默认开启【专业精读版】：极致清爽、零花哨干扰、重点数据加粗、支持逐个展开「架构权衡与生产排障复盘」、A4 打印友好
 * - 支持顶栏一键切换【创意便签墙模式】，保留自由拖拽与访客留便签互动
 * - 顶栏清晰标注「返回 JOJO 主页」，底部轻巧收纳其他动漫彩蛋入口
 */
export const QuickResumeView: React.FC<QuickResumeViewProps> = ({
  onBackToMain,
  onSwitchUniverse,
}) => {
  // 默认呈现更有温度与记忆点的「创意手帐便签墙」；顶栏同时提供一键切换「极简精读」
  const [mode, setMode] = useState<ResumeMode>('pinboard');
  const [expandedDeepDive, setExpandedDeepDive] = useState<Record<string, boolean>>({
    [PROJECTS[0].id]: true,
  });
  const [copied, setCopied] = useState(false);

  // 便签墙模式状态
  const [layoutKey, setLayoutKey] = useState(0);
  const [flippedProj, setFlippedProj] = useState<Record<string, boolean>>({});
  const [zMap, setZMap] = useState<Record<string, number>>({});
  const [, setTopZ] = useState(10);
  const [customNotes, setCustomNotes] = useState<CustomNote[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved) as CustomNote[];
    } catch {
      // ignore
    }
    return DEFAULT_VISITOR_NOTES;
  });
  const [composerOpen, setComposerOpen] = useState(false);
  const [newText, setNewText] = useState('');
  const [newAuthor, setNewAuthor] = useState('来访面试官');
  const [newColor, setNewColor] = useState<NoteColor>('yellow');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(customNotes));
    } catch {
      // ignore
    }
  }, [customNotes]);

  const bringToFront = (id: string) => {
    setTopZ((prev) => {
      const next = prev + 1;
      setZMap((m) => ({ ...m, [id]: next }));
      return next;
    });
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newText.trim()) return;
    playTabSwitch();
    const note: CustomNote = {
      id: `note-${Date.now()}`,
      text: newText.trim(),
      author: newAuthor.trim() || '来访访客',
      color: newColor,
      rotate: Number(((Math.random() - 0.5) * 4).toFixed(1)),
    };
    setCustomNotes((prev) => [note, ...prev]);
    setNewText('');
    setComposerOpen(false);
  };

  const removeCustomNote = (id: string) => {
    setCustomNotes((prev) => prev.filter((n) => n.id !== id));
  };

  const tidyBoard = () => {
    playTabSwitch();
    setLayoutKey((k) => k + 1);
    setZMap({});
  };

  const toggleDeepDive = (id: string) => {
    playTabSwitch();
    setExpandedDeepDive((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div
      className="min-h-screen relative text-slate-900 overflow-x-hidden selection:bg-amber-200 selection:text-slate-950"
      style={
        mode === 'pinboard'
          ? {
              backgroundColor: '#F4EFE6',
              backgroundImage:
                'radial-gradient(#C8BFA8 1.1px, transparent 1.1px), linear-gradient(180deg, #F7F3EB 0%, #EFE8DC 100%)',
              backgroundSize: '22px 22px, 100% 100%',
            }
          : {
              backgroundColor: '#F7F7F5',
            }
      }
    >
      {/* ==================== 顶部清爽导航栏 ==================== */}
      <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-[0_1px_8px_rgba(15,23,42,0.04)] print:hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {onBackToMain && (
              <button
                type="button"
                onClick={onBackToMain}
                title="返回 JOJO 纸立绘主主页"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-700 text-white text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span>返回主页</span>
              </button>
            )}
            <div className="hidden sm:flex items-center gap-2 min-w-0">
              <span className="font-bold text-sm text-slate-900 whitespace-nowrap shrink-0">
                {PROFILE.name}
              </span>
              <span className="hidden xl:inline text-xs text-slate-300">|</span>
              <span className="hidden xl:inline text-xs text-slate-500 truncate">
                {PROFILE.role}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* 便签墙（默认） ⇄ 极简精读 一键切换 */}
            <div className="inline-flex items-center p-0.5 rounded-lg bg-[#EFE8DA] border border-[#D8CCB7] text-xs shrink-0">
              <button
                type="button"
                onClick={() => {
                  playTabSwitch();
                  setMode('pinboard');
                }}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-bold whitespace-nowrap transition-all cursor-pointer ${
                  mode === 'pinboard'
                    ? 'bg-[#FEF08A] text-stone-950 shadow-xs'
                    : 'text-stone-600 hover:text-stone-950'
                }`}
              >
                <Pin className="w-3.5 h-3.5 shrink-0" />
                <span>便签墙</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  playTabSwitch();
                  setMode('editorial');
                }}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-bold whitespace-nowrap transition-all cursor-pointer ${
                  mode === 'editorial'
                    ? 'bg-white text-slate-950 shadow-xs'
                    : 'text-stone-600 hover:text-stone-950'
                }`}
              >
                <FileText className="w-3.5 h-3.5 shrink-0" />
                <span>极简版</span>
              </button>
            </div>

            {/* 博客栏快速直达 */}
            <button
              type="button"
              onClick={() => {
                playTabSwitch();
                document.getElementById('resume-blog')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white hover:bg-amber-50 text-slate-700 hover:text-amber-800 border border-slate-200 text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>技术博客</span>
            </button>

            <div className="hidden md:block h-4 w-px bg-slate-200 mx-0.5" />

            {mode === 'pinboard' && (
              <>
                <button
                  type="button"
                  onClick={() => setComposerOpen(true)}
                  className="hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FEF08A] hover:bg-[#FDE047] text-stone-900 border border-amber-400/80 text-xs font-bold whitespace-nowrap shrink-0 shadow-[0_2px_0_rgba(180,130,20,0.25)] transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 shrink-0" />
                  <span>贴便签</span>
                </button>
                <button
                  type="button"
                  onClick={tidyBoard}
                  title="整理桌面：将所有拖乱的便签一键整齐归位"
                  className="hidden lg:inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white hover:bg-stone-100 text-stone-600 hover:text-stone-900 border border-[#D8CCB7] shrink-0 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => window.print()}
              title="打印 A4 简历"
              className="hidden lg:inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white hover:bg-slate-100 text-slate-600 hover:text-slate-900 border border-slate-200 shrink-0 transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
            </button>

            <a
              href={PROFILE.resumePdfUrl}
              download="王卓航_Agent应用开发工程师_简历.pdf"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-extrabold whitespace-nowrap shrink-0 transition-colors shadow-xs"
            >
              <Download className="w-3.5 h-3.5 shrink-0" />
              <span>下载 PDF</span>
            </a>
          </div>
        </div>
      </nav>

      {/* ==================== 模式 A：旗舰专业精读版（Editorial Tech CV，默认视图） ==================== */}
      {mode === 'editorial' ? (
        <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-7 print:py-2 print:px-0">
          {/* 1. 顶部核心档案卡 */}
          <section className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 shadow-[0_2px_16px_rgba(15,23,42,0.04)] space-y-6">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-5">
              <div className="space-y-2.5 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-emerald-800">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    高级后端 / Agent 应用开发 · 2023.04 至今
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {PROFILE.location}
                  </span>
                </div>

                <div>
                  <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-950 tracking-tight">
                    {PROFILE.name}
                    <span className="text-lg sm:text-xl font-medium text-slate-400 ml-2.5">
                      {PROFILE.englishName}
                    </span>
                  </h1>
                  <p className="text-base font-semibold text-slate-700 mt-1">
                    {PROFILE.role} · 多云 AI Agent 沙箱 / MCP 协议网关 / 高并发后端架构
                  </p>
                </div>

                <p className="text-sm text-slate-600 leading-relaxed pt-1">
                  {PROFILE.summary}
                </p>
              </div>

              {/* 快捷联络操作列 */}
              <div className="flex flex-col gap-2 shrink-0 md:min-w-[220px]">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-mono-tech text-slate-800 transition-colors cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2 truncate">
                    <Mail className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    {PROFILE.email}
                  </span>
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  )}
                </button>

                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-mono-tech text-slate-800 transition-colors"
                >
                  <Github className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span>github.com/{PROFILE.githubUsername}</span>
                </a>

                <a
                  href={PROFILE.resumePdfUrl}
                  download="王卓航_Agent应用开发工程师_简历.pdf"
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-700 text-white text-xs font-bold transition-colors print:hidden"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>下载标准脱敏 PDF 简历</span>
                </a>
              </div>
            </div>

            {/* 4 项核心量化成果指标条 */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t border-slate-100">
              {[
                {
                  val: '1.6–3.5s',
                  title: '多云 microVM 沙箱唤醒 P50',
                  sub: 'K8s / 阿里云 FC / AWS AgentCore',
                },
                {
                  val: '22 Tools',
                  title: '独立构建无状态 MCP 网关',
                  sub: 'OAuth 2.1 鉴权 + 零状态多副本',
                },
                {
                  val: '120 → 10m',
                  title: 'ATP 核心回归链路提效',
                  sub: '97.4% 无人值守 · 1.6万+ 次执行',
                },
                {
                  val: '99.9% · 0 P0',
                  title: '国内 / 海外三地稳定运行',
                  sub: '日均万级 AI 流水线生产零事故',
                },
              ].map((kpi) => (
                <div
                  key={kpi.title}
                  className="p-3.5 rounded-xl bg-slate-50/90 border border-slate-200/75"
                >
                  <div className="font-mono-tech text-lg sm:text-xl font-extrabold text-slate-950">
                    {kpi.val}
                  </div>
                  <div className="text-xs font-bold text-slate-800 mt-1">{kpi.title}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">{kpi.sub}</div>
                </div>
              ))}
            </div>
          </section>

          {/* 2. 核心工程项目（默认清晰呈现亮点，按需一键展开架构权衡与生产排障） */}
          <section className="space-y-4">
            <div className="flex items-end justify-between gap-2 px-1">
              <div>
                <div className="font-mono-tech text-[11px] font-bold uppercase tracking-widest text-slate-400">
                  KEY ENGINEERING PROJECTS
                </div>
                <h2 className="text-xl font-extrabold text-slate-950 mt-0.5">
                  核心工程项目经历（共 4 项）
                </h2>
              </div>
              <span className="text-xs text-slate-500 hidden sm:inline">
                点击任意项目底部可展开「架构权衡与生产排障复盘」
              </span>
            </div>

            <div className="space-y-4">
              {PROJECTS.map((proj, idx) => {
                const isOpen = Boolean(expandedDeepDive[proj.id]);
                return (
                  <article
                    key={proj.id}
                    className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.03)] space-y-4 break-inside-avoid"
                  >
                    {/* 项目头部 */}
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2 py-0.5 rounded-md bg-slate-900 text-white font-mono-tech text-[11px] font-bold">
                            0{idx + 1}
                          </span>
                          <h3 className="text-base sm:text-lg font-extrabold text-slate-950">
                            {proj.title}
                          </h3>
                          <span className="px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-[11px] font-bold text-amber-900">
                            {proj.role}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-500 mt-1">{proj.tagline}</p>
                      </div>
                      <span className="font-mono-tech text-xs font-semibold text-slate-500 shrink-0 bg-slate-50 px-2.5 py-1 rounded-md border border-slate-200/80 self-start">
                        {proj.period}
                      </span>
                    </div>

                    {/* 量化指标胶囊 */}
                    <div className="flex flex-wrap gap-2">
                      {proj.metrics.map((m) => (
                        <div
                          key={m.label}
                          className="inline-flex items-baseline gap-1.5 px-3 py-1 rounded-lg bg-slate-50 border border-slate-200/80"
                        >
                          <span className="font-mono-tech text-xs font-extrabold text-slate-950">
                            {m.value}
                          </span>
                          <span className="text-[11px] text-slate-500">{m.label}</span>
                        </div>
                      ))}
                    </div>

                    {/* 工程贡献清单 */}
                    <ul className="space-y-2.5 text-sm text-slate-700 leading-relaxed">
                      {proj.highlights.map((h) => (
                        <li key={h.title} className="flex items-start gap-2.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-900 mt-2 shrink-0" />
                          <div>
                            <strong className="text-slate-950 font-bold">{h.title}：</strong>
                            <span>{h.desc}</span>
                            <span className="inline-block ml-1.5 px-1.5 py-0.5 rounded bg-emerald-50 border border-emerald-200/80 text-emerald-800 font-mono-tech text-[11px] font-bold">
                              {h.impact}
                            </span>
                          </div>
                        </li>
                      ))}
                    </ul>

                    {/* 折叠区：架构权衡 & 线上排障复盘（面向技术面深挖！） */}
                    <div className="pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => toggleDeepDive(proj.id)}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-950 transition-colors cursor-pointer print:hidden"
                      >
                        <Layers className="w-3.5 h-3.5 text-amber-600" />
                        <span>
                          {isOpen ? '收起' : '展开'}架构设计权衡（{proj.archNodes.length}）与生产排障复盘（
                          {proj.bossBattles.length}）
                        </span>
                        {isOpen ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>

                      {isOpen && (
                        <div className="mt-3 grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2">
                          <div className="space-y-2">
                            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800">
                              <Wrench className="w-3.5 h-3.5 text-slate-500" />
                              <span>核心架构权衡（Architecture Trade-offs）</span>
                            </div>
                            <div className="space-y-2">
                              {proj.archNodes.map((n) => (
                                <div
                                  key={n.id}
                                  className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs space-y-1"
                                >
                                  <div className="font-bold text-slate-900">{n.label}</div>
                                  <div className="text-slate-600 leading-relaxed">{n.tradeoff}</div>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="space-y-2">
                            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-800">
                              <ShieldCheck className="w-3.5 h-3.5 text-rose-600" />
                              <span>生产排障复盘（Production Postmortems）</span>
                            </div>
                            <div className="space-y-2">
                              {proj.bossBattles.map((b) => (
                                <div
                                  key={b.title}
                                  className="p-3 rounded-xl bg-rose-50/40 border border-rose-200/70 text-xs space-y-1"
                                >
                                  <div className="font-bold text-slate-900">{b.title}</div>
                                  <div className="text-slate-600 leading-relaxed">
                                    <span className="font-semibold text-slate-800">解法：</span>
                                    {b.solution}
                                  </div>
                                  <div className="text-emerald-700 font-semibold">
                                    收益：{b.result}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* 3. 工作履历 + 专业技能矩阵 + 教育与荣誉 */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* 工作履历 */}
            <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-2xl p-6 shadow-[0_2px_12px_rgba(15,23,42,0.03)] space-y-4">
              <div className="flex items-center gap-2 text-xs font-mono-tech font-bold uppercase tracking-wider text-slate-400">
                <Briefcase className="w-4 h-4 text-slate-600" />
                <span>WORK EXPERIENCE · 工作履历</span>
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-base font-extrabold text-slate-950">
                    {PROFILE.experience.company}
                  </h3>
                  <div className="text-xs font-semibold text-slate-600 mt-0.5">
                    {PROFILE.experience.title}
                  </div>
                </div>
                <span className="font-mono-tech text-xs font-semibold text-slate-500">
                  {PROFILE.experience.period}
                </span>
              </div>
              <ul className="space-y-2.5 text-sm text-slate-700 leading-relaxed">
                {PROFILE.experience.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-600 mt-2 shrink-0" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* 教育背景与荣誉 */}
            <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-2xl p-6 shadow-[0_2px_12px_rgba(15,23,42,0.03)] space-y-5">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-mono-tech font-bold uppercase tracking-wider text-slate-400">
                  <GraduationCap className="w-4 h-4 text-slate-600" />
                  <span>EDUCATION · 教育背景</span>
                </div>
                {PROFILE.education.map((edu) => (
                  <div
                    key={edu.school}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200/75"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-bold text-sm text-slate-950">{edu.school}</span>
                      <span className="font-mono-tech text-[11px] text-slate-500">{edu.period}</span>
                    </div>
                    <div className="text-xs text-slate-600 mt-0.5">
                      {edu.major} · {edu.degree}
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-2.5 pt-3 border-t border-slate-100">
                <div className="flex items-center gap-2 text-xs font-mono-tech font-bold uppercase tracking-wider text-slate-400">
                  <Award className="w-4 h-4 text-slate-600" />
                  <span>HONORS · 学术与荣誉</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {PROFILE.honors.map((h) => (
                    <span
                      key={h}
                      className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200/80 text-xs font-medium text-slate-700"
                    >
                      {h}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* 4. 分类技能矩阵 */}
          <section className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-[0_2px_12px_rgba(15,23,42,0.03)] space-y-4">
            <div className="font-mono-tech text-[11px] font-bold uppercase tracking-widest text-slate-400">
              TECHNICAL SKILLS · 工程技术栈
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {PROFILE.skills.map((group) => (
                <div
                  key={group.category}
                  className="p-4 rounded-xl bg-slate-50/90 border border-slate-200/75 space-y-2.5"
                >
                  <div className="text-xs font-extrabold text-slate-900">{group.category}</div>
                  <div className="flex flex-wrap gap-1.5">
                    {group.items.map((item) => (
                      <span
                        key={item}
                        className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-xs text-slate-700"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 4.5 原创技术博客与交互图解 */}
          <BlogSection variant="clean" sectionId="resume-blog" />

          {/* 5. 底部轻巧彩蛋传送门 */}
          {onSwitchUniverse && (
            <footer className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 print:hidden">
              <div className="text-xs text-slate-500 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                <span>想体验互动创意版主页？可返回 JOJO 纸立绘主版或探索三个动漫彩蛋：</span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { id: 'jojo' as const, label: 'JOJO 主版' },
                  { id: 'kimetsu' as const, label: '鬼灭 · 拔刀试斩' },
                  { id: 'zelda' as const, label: '塞尔达 · 3D大师剑' },
                  { id: 'jjk' as const, label: '咒术 · 涉谷领域' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSwitchUniverse(item.id)}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-900 hover:text-white text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </footer>
          )}
        </main>
      ) : (
        /* ==================== 默认主视图：创意手帐便签墙简历（温暖、精致、记忆点拉满！） ==================== */
        <main key={layoutKey} className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10">
          {/* 区域 1：活页纸主名片 + 4 张彩色图钉核心成果便签 */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <motion.div
              drag
              dragMomentum={false}
              onPointerDown={() => bringToFront('hero-card')}
              style={{ zIndex: zMap['hero-card'] ?? 2 }}
              whileDrag={{ scale: 1.02, rotate: 0, boxShadow: '0 24px 48px rgba(45,35,20,0.22)' }}
              className="lg:col-span-7 relative bg-[#FFFDF8] border border-[#E4DCCB] p-6 sm:p-7 rounded-sm shadow-[0_8px_24px_rgba(68,54,36,0.10),0_1px_3px_rgba(68,54,36,0.08)] -rotate-[0.6deg] cursor-grab active:cursor-grabbing"
            >
              <WashiTape color="rgba(250, 204, 21, 0.45)" tilt="-rotate-1" />

              {/* 左侧活页装订孔装饰 */}
              <div className="hidden sm:flex flex-col justify-between absolute left-3 top-8 bottom-8 pointer-events-none">
                {[0, 1, 2].map((dot) => (
                  <span
                    key={dot}
                    className="w-3 h-3 rounded-full bg-[#EFE8DC] border border-[#D8CCB7] shadow-inner"
                  />
                ))}
              </div>

              <div className="sm:pl-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-300 text-[11px] font-bold text-emerald-800">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    高级后端 / Agent 应用开发 · 2023.04 至今
                  </span>
                  <span className="font-mono-tech text-[11px] text-stone-400">
                    PINBOARD CV · 可拖拽整理
                  </span>
                </div>

                <div>
                  <h1 className="text-3xl sm:text-4xl font-black text-stone-900 tracking-tight">
                    {PROFILE.name}
                    <span className="text-lg font-medium text-stone-500 ml-2.5">
                      {PROFILE.englishName}
                    </span>
                  </h1>
                  <div className="mt-1 inline-block px-2 py-0.5 bg-amber-200/75 text-stone-900 font-bold text-sm sm:text-base">
                    {PROFILE.role} · 多云 AI Agent 沙箱 / MCP 协议网关 / 高并发后端
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
                  {PROFILE.summary}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-dashed border-[#DFD6C5] text-xs text-stone-600">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-amber-700" />
                    {PROFILE.location}
                  </span>
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-1 font-mono-tech hover:text-stone-950 font-medium cursor-pointer"
                  >
                    <Mail className="w-3.5 h-3.5 text-amber-700" />
                    <span>{PROFILE.email}</span>
                    {copied ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3 h-3 opacity-60" />
                    )}
                  </button>
                  <a
                    href={PROFILE.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    onPointerDown={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1 font-mono-tech hover:text-stone-950 font-medium"
                  >
                    <Github className="w-3.5 h-3.5 text-amber-700" />
                    <span>github.com/{PROFILE.githubUsername}</span>
                  </a>
                </div>
              </div>
            </motion.div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-4">
              {[
                { id: 'kpi-1', val: '1.6–3.5s', title: '多云 microVM 沙箱', sub: '国内/海外三地唤醒 P50', color: 'yellow' as NoteColor, rot: '-rotate-2' },
                { id: 'kpi-2', val: '22 Tools', title: '无状态 MCP 网关', sub: 'OAuth 2.1 + 零状态多副本', color: 'sky' as NoteColor, rot: 'rotate-2' },
                { id: 'kpi-3', val: '120 → 10m', title: 'ATP 自动化测试', sub: '97.4% 无人值守回归', color: 'mint' as NoteColor, rot: 'rotate-1' },
                { id: 'kpi-4', val: '99.9% · 0 P0', title: '三地生产零事故', sub: '日均万级 AI 流水线', color: 'pink' as NoteColor, rot: '-rotate-1' },
              ].map((note) => {
                const pal = NOTE_PALETTES[note.color];
                return (
                  <motion.div
                    key={note.id}
                    drag
                    dragMomentum={false}
                    onPointerDown={() => bringToFront(note.id)}
                    style={{ backgroundColor: pal.bg, borderColor: pal.border, zIndex: zMap[note.id] ?? 3 }}
                    whileDrag={{ scale: 1.05, rotate: 0, boxShadow: '0 20px 36px rgba(45,35,20,0.22)' }}
                    className={`relative p-4 pt-5 border rounded-xs shadow-[0_6px_14px_rgba(68,54,36,0.12)] ${note.rot} cursor-grab active:cursor-grabbing`}
                  >
                    <PushPin color={pal.pin} />
                    <div className="font-mono-tech text-lg sm:text-xl font-black text-stone-900">{note.val}</div>
                    <div className="text-xs font-extrabold text-stone-800 mt-1">{note.title}</div>
                    <div className="text-[11px] text-stone-600 mt-0.5 leading-snug">{note.sub}</div>
                  </motion.div>
                );
              })}
            </div>
          </section>

          {/* 区域 2：4 大核心项目手帐便签卡（可拖拽 + 翻面看架构权衡与生产排障） */}
          <section className="space-y-4">
            <div>
              <div className="font-mono-tech text-[11px] font-bold uppercase tracking-widest text-amber-800/80">
                PROJECT STICKY CARDS · 核心项目手记
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-stone-900 mt-0.5">
                四大核心工程项目（点击右上角「翻面」查看深度架构权衡与排障复盘）
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {PROJECTS.map((proj, idx) => {
                const colors: NoteColor[] = ['cream', 'yellow', 'sky', 'mint'];
                const rots = ['-rotate-[0.7deg]', 'rotate-[0.8deg]', 'rotate-[0.5deg]', '-rotate-[0.6deg]'];
                const pal = NOTE_PALETTES[colors[idx % colors.length]];
                const isBack = Boolean(flippedProj[proj.id]);
                return (
                  <motion.article
                    key={proj.id}
                    drag
                    dragMomentum={false}
                    onPointerDown={() => bringToFront(`proj-${proj.id}`)}
                    style={{ backgroundColor: pal.bg, borderColor: pal.border, zIndex: zMap[`proj-${proj.id}`] ?? 4 }}
                    whileDrag={{ scale: 1.02, rotate: 0, boxShadow: '0 24px 48px rgba(45,35,20,0.22)' }}
                    className={`relative p-5 sm:p-6 border rounded-xs shadow-[0_8px_20px_rgba(68,54,36,0.12)] ${rots[idx]} cursor-grab active:cursor-grabbing flex flex-col justify-between gap-4`}
                  >
                    <WashiTape color={pal.tape} tilt={idx % 2 === 0 ? '-rotate-2' : 'rotate-2'} />
                    <div className="flex items-start justify-between gap-3 pt-1">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono-tech text-stone-600">
                          <span className="px-2 py-0.5 bg-stone-900 text-amber-100 font-bold rounded-xs">
                            #{idx + 1} · {proj.role}
                          </span>
                          <span>{proj.period}</span>
                        </div>
                        <h3 className="text-base sm:text-lg font-black text-stone-900 mt-1.5">{proj.title}</h3>
                        <p className="text-xs text-stone-600 mt-0.5">{proj.tagline}</p>
                      </div>
                      <button
                        type="button"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={() => {
                          playTabSwitch();
                          setFlippedProj((p) => ({ ...p, [proj.id]: !p[proj.id] }));
                        }}
                        className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-white/85 hover:bg-stone-900 hover:text-white text-stone-800 border border-stone-300 text-[11px] font-bold transition-colors print:hidden cursor-pointer"
                      >
                        <RotateCw className="w-3 h-3" />
                        <span>{isBack ? '看正面亮点' : '翻面看架构'}</span>
                      </button>
                    </div>

                    {!isBack ? (
                      <div className="space-y-3">
                        <div className="flex flex-wrap gap-2">
                          {proj.metrics.map((m) => (
                            <div
                              key={m.label}
                              className="px-2.5 py-1 bg-white/75 border border-stone-300/70 rounded-xs"
                            >
                              <span className="font-mono-tech text-xs font-black text-stone-900">
                                {m.value}
                              </span>
                              <span className="text-[10px] text-stone-600 ml-1.5">{m.label}</span>
                            </div>
                          ))}
                        </div>
                        <ul className="space-y-2 text-xs text-stone-800 leading-relaxed">
                          {proj.highlights.map((h) => (
                            <li key={h.title} className="flex items-start gap-1.5">
                              <span className="text-amber-700 font-black">✓</span>
                              <div>
                                <strong className="text-stone-950">{h.title}：</strong>
                                <span>{h.desc}</span>
                                <span className="ml-1 px-1.5 py-0.5 bg-amber-300/55 text-stone-900 font-mono-tech text-[10px] font-bold">
                                  {h.impact}
                                </span>
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : (
                      <div className="space-y-3 border-t border-dashed border-stone-400/50 pt-3">
                        <div className="space-y-1.5">
                          <div className="text-[11px] font-mono-tech font-bold text-stone-600">
                            📐 核心架构权衡（Trade-offs）
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {proj.archNodes.map((n) => (
                              <div key={n.id} className="p-2.5 bg-white/80 border border-stone-300/70 rounded-xs text-[11px]">
                                <div className="font-bold text-stone-900">{n.label}</div>
                                <div className="text-stone-600 mt-0.5 leading-snug">{n.tradeoff}</div>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div className="space-y-1.5">
                          <div className="text-[11px] font-mono-tech font-bold text-rose-700">
                            🔧 生产排障手记（Postmortem）
                          </div>
                          {proj.bossBattles.map((b) => (
                            <div key={b.title} className="p-2.5 bg-white/85 border-l-[3px] border-rose-500 text-[11px] space-y-0.5">
                              <div className="font-bold text-stone-900">{b.title}</div>
                              <div className="text-stone-600">解法：{b.solution}</div>
                              <div className="text-emerald-700 font-semibold">收益：{b.result}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </motion.article>
                );
              })}
            </div>
          </section>

          {/* 区域 3：工作经历 + 技术栈 + 教育荣誉 便签组合 */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <motion.div
              drag
              dragMomentum={false}
              onPointerDown={() => bringToFront('exp-note')}
              style={{ zIndex: zMap['exp-note'] ?? 3 }}
              whileDrag={{ scale: 1.02, rotate: 0 }}
              className="lg:col-span-5 relative bg-[#FFFDF8] border border-[#E4DCCB] p-6 shadow-[0_8px_18px_rgba(68,54,36,0.10)] rotate-[0.5deg] cursor-grab active:cursor-grabbing space-y-3"
            >
              <PushPin color="#2563EB" />
              <div className="flex items-center gap-1.5 text-xs font-mono-tech font-bold uppercase text-stone-500">
                <Briefcase className="w-4 h-4 text-amber-700" />
                <span>工作经历 · Experience</span>
              </div>
              <div>
                <div className="text-base font-black text-stone-900">{PROFILE.experience.company}</div>
                <div className="text-xs font-bold text-amber-800 mt-0.5">
                  {PROFILE.experience.title} · {PROFILE.experience.period}
                </div>
              </div>
              <ul className="space-y-2 text-xs text-stone-700 leading-relaxed list-disc pl-4">
                {PROFILE.experience.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </motion.div>

            <motion.div
              drag
              dragMomentum={false}
              onPointerDown={() => bringToFront('skill-note')}
              style={{
                backgroundColor: NOTE_PALETTES.sky.bg,
                borderColor: NOTE_PALETTES.sky.border,
                zIndex: zMap['skill-note'] ?? 3,
              }}
              whileDrag={{ scale: 1.02, rotate: 0 }}
              className="lg:col-span-4 relative border p-5 shadow-[0_8px_18px_rgba(68,54,36,0.11)] -rotate-[0.9deg] cursor-grab active:cursor-grabbing space-y-3"
            >
              <WashiTape color={NOTE_PALETTES.sky.tape} tilt="rotate-1" />
              <div className="text-xs font-mono-tech font-bold uppercase text-sky-900 pt-1">
                🛠 核心技能清单 · Skills
              </div>
              <div className="space-y-2.5">
                {PROFILE.skills.map((g) => (
                  <div key={g.category} className="bg-white/65 p-2.5 rounded-xs border border-sky-200/80">
                    <div className="text-xs font-extrabold text-stone-900 mb-1">{g.category}</div>
                    <div className="text-[11px] text-stone-700 leading-relaxed">{g.items.join(' · ')}</div>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div
              drag
              dragMomentum={false}
              onPointerDown={() => bringToFront('edu-note')}
              style={{
                backgroundColor: NOTE_PALETTES.pink.bg,
                borderColor: NOTE_PALETTES.pink.border,
                zIndex: zMap['edu-note'] ?? 3,
              }}
              whileDrag={{ scale: 1.02, rotate: 0 }}
              className="lg:col-span-3 relative border p-5 shadow-[0_8px_18px_rgba(68,54,36,0.11)] rotate-[1deg] cursor-grab active:cursor-grabbing space-y-4"
            >
              <PushPin color="#E11D48" />
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-rose-900">
                  <GraduationCap className="w-4 h-4" />
                  <span>教育背景</span>
                </div>
                {PROFILE.education.map((edu) => (
                  <div key={edu.school} className="text-xs bg-white/65 p-2 rounded-xs">
                    <div className="font-bold text-stone-900">{edu.school}</div>
                    <div className="text-[11px] text-stone-700">
                      {edu.major}（{edu.degree}）
                    </div>
                    <div className="font-mono-tech text-[10px] text-stone-500">{edu.period}</div>
                  </div>
                ))}
              </div>

              <div className="space-y-1.5 border-t border-dashed border-rose-300 pt-3">
                <div className="flex items-center gap-1.5 text-xs font-bold text-rose-900">
                  <Award className="w-4 h-4" />
                  <span>荣誉与学术</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {PROFILE.honors.map((h) => (
                    <span
                      key={h}
                      className="px-2 py-0.5 bg-white/75 border border-rose-200 text-[11px] font-medium text-stone-800"
                    >
                      {h}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          </section>

          {/* 区域 3.5：原创技术博客手札（和纸胶带明信片风） */}
          <BlogSection variant="pinboard" sectionId="resume-blog" />

          {/* 区域 4：访客自由留言便签墙 */}
          <section className="space-y-4 print:hidden">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-mono-tech text-[11px] font-bold uppercase tracking-widest text-amber-800/80">
                  VISITOR STICKY WALL · 访客 / 面试官留言便签
                </div>
                <h2 className="text-lg sm:text-xl font-black text-stone-900">
                  在白板上贴一张你的便签（可自由拖拽摆放）
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setComposerOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FEF08A] hover:bg-[#FDE047] text-stone-900 border border-amber-400 text-xs font-bold shadow-[0_2px_0_rgba(180,130,20,0.28)] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>贴一张新便签</span>
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5">
              {customNotes.map((note) => {
                const pal = NOTE_PALETTES[note.color];
                return (
                  <motion.div
                    key={note.id}
                    drag
                    dragMomentum={false}
                    onPointerDown={() => bringToFront(note.id)}
                    style={{ backgroundColor: pal.bg, borderColor: pal.border, rotate: note.rotate, zIndex: zMap[note.id] ?? 5 }}
                    whileDrag={{ scale: 1.05, rotate: 0, boxShadow: '0 20px 36px rgba(45,35,20,0.22)' }}
                    className="relative p-4 pt-6 border shadow-[0_6px_14px_rgba(68,54,36,0.12)] cursor-grab active:cursor-grabbing min-h-[136px] flex flex-col justify-between group"
                  >
                    <PushPin color={pal.pin} />
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() => removeCustomNote(note.id)}
                      className="opacity-0 group-hover:opacity-100 absolute top-2 right-2 p-1 rounded hover:bg-black/10 text-stone-500 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <p className="text-xs sm:text-sm text-stone-800 leading-relaxed font-medium">“{note.text}”</p>
                    <div className="text-[11px] font-mono-tech text-stone-500 text-right mt-3">
                      —— {note.author}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </section>

          {/* 底部彩蛋次元直达条 */}
          {onSwitchUniverse && (
            <footer className="bg-[#FFFDF8] border border-[#E4DCCB] p-4 sm:p-5 rounded-sm shadow-xs flex flex-wrap items-center justify-between gap-3 print:hidden">
              <div className="text-xs text-stone-600 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                <span>想逛逛互动动漫彩蛋？可返回 JOJO 主版或穿越至其他三个次元：</span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { id: 'jojo' as const, label: 'JOJO 主版' },
                  { id: 'kimetsu' as const, label: '鬼灭 · 拔刀试斩' },
                  { id: 'zelda' as const, label: '塞尔达 · 3D大师剑' },
                  { id: 'jjk' as const, label: '咒术 · 涉谷领域' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSwitchUniverse(item.id)}
                    className="px-2.5 py-1 rounded bg-[#F4EFE6] hover:bg-stone-900 hover:text-white text-stone-700 border border-[#DED5C3] text-xs font-semibold transition-colors cursor-pointer"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </footer>
          )}
        </main>
      )}

      {/* 贴新便签弹窗 */}
      <AnimatePresence>
        {composerOpen && (
          <div
            onClick={() => setComposerOpen(false)}
            className="fixed inset-0 z-[220] bg-stone-900/50 backdrop-blur-xs flex items-center justify-center p-4 print:hidden"
          >
            <motion.form
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleAddNote}
              className="w-full max-w-md bg-[#FFFDF8] border border-[#DED5C3] rounded-xl p-5 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-sm text-stone-900">贴一张新便签</span>
                <button
                  type="button"
                  onClick={() => setComposerOpen(false)}
                  className="p-1 text-stone-500 hover:text-stone-900 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <textarea
                value={newText}
                onChange={(e) => setNewText(e.target.value)}
                rows={3}
                placeholder="写下你的面试建议或留言…"
                className="w-full p-2.5 text-sm rounded-lg border border-stone-300 bg-white focus:outline-none focus:border-amber-500"
              />
              <div className="flex items-center justify-between gap-2">
                <input
                  value={newAuthor}
                  onChange={(e) => setNewAuthor(e.target.value)}
                  placeholder="署名"
                  className="px-2.5 py-1.5 text-xs rounded-lg border border-stone-300 bg-white w-36"
                />
                <div className="flex items-center gap-1.5">
                  {(['yellow', 'mint', 'sky', 'pink'] as NoteColor[]).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setNewColor(c)}
                      className={`w-5 h-5 rounded-full border-2 cursor-pointer ${
                        newColor === c ? 'border-stone-900 scale-110' : 'border-stone-300'
                      }`}
                      style={{ backgroundColor: NOTE_PALETTES[c].bg }}
                    />
                  ))}
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setComposerOpen(false)}
                  className="px-3 py-1.5 text-xs font-semibold text-stone-600 cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-stone-900 text-white text-xs font-bold cursor-pointer"
                >
                  贴到白板上
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
