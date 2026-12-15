import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Award,
  Briefcase,
  Check,
  Copy,
  Download,
  FileText,
  Flame,
  Github,
  GraduationCap,
  Layers,
  Mail,
  Sparkles,
  Sword,
} from 'lucide-react';
import { PROFILE, PROJECTS } from '../../data/profile';
import {
  playHinokamiFlame,
  playTabSwitch,
  playThunderFlash,
  playWaterSlash,
} from '../../utils/sound';
import { UniverseId } from '../jjk/JujutsuUniversePage';
import { WebglAnimeShaderVfx, type AnimeShaderVfxId } from '../vfx/WebglAnimeShaderVfx';
import { WorldIntroCinematic } from '../WorldIntroCinematic';
import { WorldPointerVfx } from '../vfx/WorldPointerVfx';
import { AgentCloneChat } from '../AgentCloneChat';
import { BgmButton } from '../BgmButton';

interface KimetsuUniversePageProps {
  autoPlayIntro?: boolean;
  onSwitchUniverse: (u: UniverseId) => void;
  onSwitchToMinimal: () => void;
}

type KimetsuCharId = 'tanjiro' | 'rengoku' | 'giyu' | 'zenitsu' | 'shinobu';

interface KimetsuCharSpec {
  id: KimetsuCharId;
  shortName: string;
  name: string;
  rank: string;
  image: string;
  verticalCalligraphy: string;
  hanko: string;
  breathingName: string;
  vfxId: Exclude<AnimeShaderVfxId, null>;
  accent: string;
  quote: string;
  notifyMsg: string;
}

const KIMETSU_CHARACTERS: KimetsuCharSpec[] = [
  {
    id: 'tanjiro',
    shortName: '炭治郎',
    name: '灶门炭治郎 · 火之神神乐',
    rank: '日之呼吸继承者',
    image: '/art/kn-char-tanjiro.webp?v=1',
    verticalCalligraphy: 'ヒノカミ神楽',
    hanko: '日',
    breathingName: '火之神神乐·日晕之龙',
    vfxId: 'ds_hinokami',
    accent: '#F97316',
    quote: '「火之神神乐 · 日晕之龙·头舞！绝不让任何线上 P0 事故吞噬三地服务！」',
    notifyMsg: '🔥 灶门炭治郎 · 火之神神乐【日晕之龙·头舞】GPU 浮世绘烈焰旋涡已彻底焚尽延迟！',
  },
  {
    id: 'rengoku',
    shortName: '炼狱杏寿郎',
    name: '炼狱杏寿郎 · 炎柱',
    rank: '鬼杀队 炎柱',
    image: '/art/kn-char-rengoku.webp?v=1',
    verticalCalligraphy: '心を燃やせ',
    hanko: '炎',
    breathingName: '炎之呼吸·玖之型炼狱',
    vfxId: 'ds_rengoku',
    accent: '#EF4444',
    quote: '「点燃你的心灵！突破极限——在座的所有线上服务，我一个都不会让它宕机！」',
    notifyMsg: '🔥 炎柱 炼狱杏寿郎 · 炎之呼吸奥义【玖之型·炼狱】炽焰火龙隧道贯通全场！',
  },
  {
    id: 'giyu',
    shortName: '富冈义勇',
    name: '富冈义勇 · 水柱',
    rank: '鬼杀队 水柱',
    image: '/art/kn-char-giyu.webp?v=1',
    verticalCalligraphy: '生殺与奪',
    hanko: '水',
    breathingName: '水之呼吸·拾壹之型凪',
    vfxId: 'ds_water',
    accent: '#38BDF8',
    quote: '「水之呼吸 · 拾壹之型 凪——无论多汹涌的流量洪峰，进入多级缓存域内皆归于平静。」',
    notifyMsg: '🌊 水柱 富冈义勇 · 水之呼吸【拾壹之型·凪】镜面水波焦散领域已将洪峰尽数化解！',
  },
  {
    id: 'zenitsu',
    shortName: '我妻善逸',
    name: '我妻善逸 · 雷之呼吸',
    rank: '雷之呼吸极速剑士',
    image: '/art/kn-char-zenitsu.webp?v=1',
    verticalCalligraphy: '霹靂一閃',
    hanko: '雷',
    breathingName: '雷之呼吸·霹雳一闪神速',
    vfxId: 'ds_thunder',
    accent: '#FACC15',
    quote: '「把一招练到极致！1.6 秒唤醒多云 microVM 沙箱——比雷霆更快！」',
    notifyMsg: '⚡ 我妻善逸 · 雷之呼吸【霹雳一闪·神速】高压分形雷电瞬斩完成！',
  },
  {
    id: 'shinobu',
    shortName: '蝴蝶忍',
    name: '蝴蝶忍 · 虫柱',
    rank: '鬼杀队 虫柱',
    image: '/art/kn-char-shinobu.webp?v=1',
    verticalCalligraphy: '蝶ノ舞戯れ',
    hanko: '蟲',
    breathingName: '虫之呼吸·蝶之舞戏弄',
    vfxId: 'ds_insect',
    accent: '#C084FC',
    quote: '「莫西莫西～ATP 无人值守测试已布下紫藤毒阵，97.4% 的 Bug 都在微笑中被清除哦。」',
    notifyMsg: '🦋 虫柱 蝴蝶忍 · 虫之呼吸【蝶之舞·戏弄】紫藤幽雾与灵蝶风暴已净化全场！',
  },
];

const BREATHING_FORMS = [
  { form: '壹之型 · 云海沙箱斩', element: '多云 microVM 沙箱', color: '#38BDF8' },
  { form: '贰之型 · 苍穹自检舞', element: 'ATP 自动化闭环', color: '#34D399' },
  { form: '叁之型 · 生生流转链', element: 'Workflow × LiteLLM × RAG', color: '#A78BFA' },
  { form: '肆之型 · 磐石二级盾', element: '20万+ DAU 社区后端', color: '#F97316' },
];

/**
 * 《鬼灭之刃 · 浮世绘呼吸法（DEMON SLAYER）》完整个人主页次元：
 * - 紫藤花月夜背景 + 炭治郎黑绿市松格纹饰带 + 60fps 飘落紫藤花瓣 Canvas + 浮世绘云柱剑士立绘
 * - 3 大真·可玩浮世绘呼吸法 Canvas 刀光演出（移动端 & 桌面端完美适配）：
 *   1) [1] 水之呼吸 · 拾之型 生生流转（葛饰北斋青白浮世绘浪花水龙斜斩！）
 *   2) [2] 火之神神乐 · 日晕之龙（炽热绯红金烈焰龙卷斩 + 通透炽焰氛围！）
 *   3) [3] 雷之呼吸 · 壹之型 霹雳一闪（暗幕瞬间 + 贯穿全屏 Z 字金雷居合斩 + 震屏！）
 */
export const KimetsuUniversePage: React.FC<KimetsuUniversePageProps> = ({
  autoPlayIntro = true,
  onSwitchUniverse,
  onSwitchToMinimal,
}) => {
  const [showIntro, setShowIntro] = useState(autoPlayIntro);
  const [selectedCharId, setSelectedCharId] = useState<KimetsuCharId>('tanjiro');
  const [hinokamiMode, setHinokamiMode] = useState(false);
  const [slashArenaOn, setSlashArenaOn] = useState(false);
  const [slicedCount, setSlicedCount] = useState(0);
  const [activeVfx, setActiveVfx] = useState<AnimeShaderVfxId>(null);
  const [pendingDemon, setPendingDemon] = useState<string | null>(null);
  const [slainDemons, setSlainDemons] = useState<string[]>([]);
  const [activeProjId, setActiveProjId] = useState(PROJECTS[0].id);
  const [subTab, setSubTab] = useState<'overview' | 'arch' | 'boss'>('overview');
  const [selectedArchId, setSelectedArchId] = useState(PROJECTS[0].archNodes[0].id);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const petalCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const selectedChar =
    KIMETSU_CHARACTERS.find((c) => c.id === selectedCharId) ?? KIMETSU_CHARACTERS[0];
  const activeProject = PROJECTS.find((p) => p.id === activeProjId) ?? PROJECTS[0];
  const selectedArch =
    activeProject.archNodes.find((n) => n.id === selectedArchId) ??
    activeProject.archNodes[0];

  const notify = useCallback((msg: string) => {
    setToast(msg);
    window.clearTimeout((window as unknown as { __knTimer?: number }).__knTimer);
    (window as unknown as { __knTimer?: number }).__knTimer = window.setTimeout(
      () => setToast(null),
      4400
    );
  }, []);

  // ===== 60fps 飘落紫藤花瓣背景 Canvas =====
  useEffect(() => {
    const canvas = petalCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const onResize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    const petals = Array.from({ length: 34 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: -0.35 - Math.random() * 0.45,
      vy: 0.45 + Math.random() * 0.65,
      size: 4 + Math.random() * 5,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.04,
      color: hinokamiMode
        ? Math.random() > 0.4
          ? '#FB923C'
          : '#FDE047'
        : Math.random() > 0.35
        ? '#C4B5FD'
        : '#E9D5FF',
    }));

    const render = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of petals) {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vRot;
        if (p.y > h + 15) {
          p.y = -15;
          p.x = Math.random() * w;
        }
        if (p.x < -15) p.x = w + 15;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = 0.65;
        ctx.shadowBlur = 8;
        ctx.shadowColor = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.48, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      animId = window.requestAnimationFrame(render);
    };

    animId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
    };
  }, [hinokamiMode]);

  // ===== 触发真·WebGL GPU 浮世绘呼吸奥义引擎（支持 5 大剑士专属招式） =====
  const triggerCharBreathing = useCallback(
    (charId?: KimetsuCharId, demonName?: string) => {
      if (activeVfx) return;
      const target =
        KIMETSU_CHARACTERS.find((c) => c.id === (charId ?? selectedCharId)) ??
        KIMETSU_CHARACTERS[0];
      setSelectedCharId(target.id);
      if (target.id === 'tanjiro' || target.id === 'rengoku') {
        playHinokamiFlame();
        setHinokamiMode(true);
      } else if (target.id === 'giyu') {
        playWaterSlash();
        setHinokamiMode(false);
      } else if (target.id === 'zenitsu') {
        playThunderFlash();
      } else {
        playWaterSlash();
        setHinokamiMode(false);
      }
      setPendingDemon(demonName ?? null);
      setActiveVfx(target.vfxId);
    },
    [activeVfx, selectedCharId]
  );

  const handleBreathingComplete = useCallback(() => {
    const finished = activeVfx;
    setActiveVfx(null);
    if (pendingDemon) {
      setSlainDemons((prev) => (prev.includes(pendingDemon) ? prev : [...prev, pendingDemon]));
      notify(`⚔ 恶鬼灭杀！线上故障【${pendingDemon}】已被全集中呼吸奥义一刀斩断！`);
      setPendingDemon(null);
    } else if (finished) {
      const char = KIMETSU_CHARACTERS.find((c) => c.vfxId === finished);
      if (char) notify(char.notifyMsg);
    }
  }, [activeVfx, pendingDemon, notify]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === '1') triggerCharBreathing('tanjiro');
      else if (e.key === '2') triggerCharBreathing('rengoku');
      else if (e.key === '3') triggerCharBreathing('giyu');
      else if (e.key === '4') triggerCharBreathing('zenitsu');
      else if (e.key === '5') triggerCharBreathing('shinobu');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [triggerCharBreathing]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      notify(`已复制云柱联络信笺：${PROFILE.email}`);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      notify(PROFILE.email);
    }
  };

  const toggleSlashArena = () => {
    setSlashArenaOn((v) => {
      const next = !v;
      notify(
        next
          ? '⚔ 全集中·拔刀试斩已开启！快速滑动鼠标或手指，将屏幕上冒出的线上 Bug 恶鬼一刀两断！'
          : '已收刀回鞘。'
      );
      return next;
    });
  };

  return (
    <div className="min-h-screen relative text-[#F5EFE2] bg-[#100D1B] overflow-x-hidden">
      {/* ==================== 鬼灭专属日轮刀浮世绘鼠标尾迹 + 拔刀试斩恶鬼交互 ==================== */}
      <WorldPointerVfx
        world="kimetsu"
        kimetsuElement={selectedCharId}
        slashArenaActive={slashArenaOn}
        onDemonSliced={(label) => {
          setSlicedCount((c) => c + 1);
          notify(`⚔ 一刀两断！你用【${selectedChar.breathingName}】斩杀了漂浮恶鬼「${label}」！`);
        }}
      />

      {/* ==================== 四次元人设 AI 简历分身（炎柱 炼狱杏寿郎 RAG） ==================== */}
      <AgentCloneChat world="kimetsu" />
      {/* ==================== 背景：藤袭山紫藤花月夜 + 60fps 飘落花瓣 ==================== */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center scale-[1.03] transition-all duration-1000"
          style={{
            backgroundImage: "url('/art/kn-bg-wisteria.webp')",
            filter: hinokamiMode
              ? 'sepia(0.35) hue-rotate(-35deg) saturate(1.3) brightness(0.5)'
              : 'brightness(0.48)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background: hinokamiMode
              ? 'linear-gradient(180deg, rgba(42,10,8,0.74) 0%, rgba(24,8,12,0.88) 55%, rgba(14,7,11,0.97) 100%)'
              : 'linear-gradient(180deg, rgba(16,13,30,0.74) 0%, rgba(14,12,24,0.88) 55%, rgba(10,8,18,0.97) 100%)',
          }}
        />
        <canvas ref={petalCanvasRef} className="absolute inset-0 w-full h-full opacity-55" />
      </div>

      {/* ==================== 鬼灭之刃专属 障子门双开 + 拔刀入场动画 ==================== */}
      {showIntro && (
        <WorldIntroCinematic world="kimetsu" onComplete={() => setShowIntro(false)} />
      )}

      {/* ==================== 真·WebGL GPU 浮世绘呼吸法奥义引擎 ==================== */}
      <WebglAnimeShaderVfx vfxId={activeVfx} onComplete={handleBreathingComplete} />

      {/* ==================== 顶部导航栏 + 经典炭治郎市松格纹饰带 ==================== */}
      <nav className="sticky top-0 z-50 bg-[#120F1F]/90 backdrop-blur-md border-b border-[#E8C47A]/35">
        <div className="h-2 w-full kimetsu-ichimatsu opacity-90" />
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-13 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => onSwitchUniverse('jojo')}
              title="返回 JOJO 主主页"
              className="inline-flex items-center gap-1.5 px-2.5 h-8 rounded bg-[#1B7F5C]/30 border border-[#E8C47A]/70 text-[#FDE68A] text-xs font-bold shrink-0 hover:bg-[#1B7F5C] hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>返回主页</span>
            </button>
            <div className="truncate">
              <span className="font-hyrule font-bold text-sm sm:text-base text-[#FAF3E0]">
                {PROFILE.name}
              </span>
              <span className="hidden sm:inline font-hyrule text-xs text-[#C4B5FD] ml-2">
                · 鬼杀队 云柱
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="hidden md:flex items-center gap-1 bg-black/40 p-1 rounded border border-[#E8C47A]/25 text-[11px]">
              <button
                type="button"
                onClick={() => onSwitchUniverse('zelda')}
                className="px-2 py-1 rounded hover:bg-[#4FE3B5]/20 text-[#4FE3B5] cursor-pointer"
              >
                塞尔达
              </button>
              <button
                type="button"
                onClick={() => onSwitchUniverse('jjk')}
                className="px-2 py-1 rounded hover:bg-[#38BDF8]/20 text-[#38BDF8] cursor-pointer"
              >
                咒术
              </button>
            </div>

            <button
              type="button"
              onClick={toggleSlashArena}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs font-bold border transition-colors cursor-pointer ${
                slashArenaOn
                  ? 'bg-[#DC2626] border-[#FEF08A] text-white shadow-[0_0_16px_rgba(239,68,68,0.65)]'
                  : 'bg-[#EA580C]/25 border-[#F97316] text-[#FDE68A] hover:bg-[#EA580C] hover:text-white'
              }`}
            >
              <Sword className="w-3.5 h-3.5" />
              <span>{slashArenaOn ? `拔刀斩鬼中(${slicedCount})` : '拔刀试斩'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowIntro(true)}
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs border bg-black/40 border-white/15 text-slate-300 hover:border-[#E8C47A] hover:text-[#E8C47A] transition-colors cursor-pointer"
            >
              <span>重播无限城</span>
            </button>

            <BgmButton world="kimetsu" variant="kimetsu" />

            <a
              href={PROFILE.resumePdfUrl}
              download="王卓航_Agent应用开发工程师_简历.pdf"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#EA580C] hover:bg-[#F97316] text-white font-bold text-xs transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">下载 PDF</span>
            </a>

            <button
              type="button"
              onClick={onSwitchToMinimal}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#E8C47A] text-[#120F1F] font-bold text-xs hover:bg-white transition-colors cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">专业简历</span>
              <span className="sm:hidden">简历</span>
            </button>
          </div>
        </div>
      </nav>

      {/* ==================== 主体和风浮世绘内容 ==================== */}
      <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-28 space-y-12">
        {/* ---------- HERO：云柱档案 + 浮世绘日轮刀剑士立绘 ---------- */}
        <header className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-xs bg-[#1B7F5C]/35 border border-[#34D399]/70 font-hyrule text-xs font-bold text-[#6EE7B7] tracking-widest">
                鬼殺隊 · 雲柱（CLOUD HASHIRA）
              </span>
              <span className="px-2.5 py-1 rounded-xs bg-[#C4B5FD]/15 border border-[#C4B5FD]/45 font-mono-tech text-[11px] text-[#E9D5FF]">
                {PROFILE.location} · {PROFILE.role}
              </span>
            </div>

            {/* 统一规整的云柱主档案卷轴卡（对齐 JOJO 清晰卡片层次） */}
            <div className="kimetsu-panel rounded-sm p-5 sm:p-6 space-y-3">
              <div className="font-mono-tech text-[11px] tracking-[0.26em] text-[#E8C47A] uppercase">
                TOTAL CONCENTRATION · 全集中·常中 架构呼吸
              </div>
              <h1 className="font-hyrule text-3xl sm:text-5xl font-bold text-[#FAF3E0] leading-tight">
                {PROFILE.name}
                <span className="block sm:inline text-xl sm:text-3xl text-[#E8C47A] sm:ml-2 mt-1 sm:mt-0">
                  （{PROFILE.englishName}）
                </span>
              </h1>
              <div className="h-px bg-gradient-to-r from-[#E8C47A]/45 via-white/10 to-transparent" />
              <p className="text-sm sm:text-base font-hyrule font-semibold text-[#FDE68A]">
                「恶鬼灭杀，零 P0 守护——{PROFILE.slogan}。」
              </p>
              <p className="text-xs sm:text-sm text-[#E5DFD2] leading-relaxed">
                {PROFILE.summary}
              </p>
            </div>

            {/* 4 块柱级战绩木札 */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { val: '1.6–3.5s', label: '多云 microVM 沙箱唤醒 P50', color: '#38BDF8' },
                { val: '22 Tools', label: '无状态 MCP + OAuth 2.1 日轮刀', color: '#E8C47A' },
                { val: '120 → 10m', label: 'ATP 回归提效 · 97.4% 无人值守', color: '#34D399' },
                { val: '99.9%', label: '日均万级 AI 流水线 · 三地零 P0', color: '#FB923C' },
              ].map((m) => (
                <div key={m.label} className="kimetsu-panel rounded-sm p-3.5">
                  <div className="font-mono-tech text-lg sm:text-xl font-bold" style={{ color: m.color }}>
                    {m.val}
                  </div>
                  <div className="text-[11px] sm:text-xs text-[#D6CEBE] mt-1">{m.label}</div>
                </div>
              ))}
            </div>

            {/* 首屏主打核心互动：拔刀试斩 + 当前选中剑士专属奥义 + PDF 简历（随右侧角色实时联动，零重复） */}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={toggleSlashArena}
                className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-sm font-bold text-xs sm:text-sm border transition-all cursor-pointer ${
                  slashArenaOn
                    ? 'bg-[#DC2626] border-[#FEF08A] text-white shadow-[0_0_24px_rgba(220,38,38,0.65)]'
                    : 'bg-gradient-to-r from-[#DC2626] to-[#EA580C] border-[#FDE68A] text-white shadow-[0_0_24px_rgba(249,115,22,0.45)] hover:brightness-115'
                }`}
              >
                <Sword className="w-4 h-4" />
                <span>
                  {slashArenaOn ? `拔刀试斩中 · 已斩 ${slicedCount} 鬼` : '拔刀试斩 · 滑屏斩 Bug 恶鬼'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => triggerCharBreathing(selectedChar.id)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-sm text-white font-bold text-xs sm:text-sm border transition-all hover:brightness-115 cursor-pointer"
                style={{
                  backgroundColor: `${selectedChar.accent}2A`,
                  borderColor: selectedChar.accent,
                }}
              >
                <Flame className="w-4 h-4" style={{ color: selectedChar.accent }} />
                <span>奥义 · {selectedChar.breathingName}</span>
              </button>
              <a
                href={PROFILE.resumePdfUrl}
                download="王卓航_Agent应用开发工程师_简历.pdf"
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-sm bg-black/55 hover:bg-black/80 text-[#E8C47A] border border-[#E8C47A]/55 text-xs sm:text-sm font-bold"
              >
                <Download className="w-4 h-4" />
                <span>PDF 简历</span>
              </a>
            </div>
          </div>

          {/* 右侧：传统和风挂轴装裱 + 5 大鬼杀队剑士立绘切换（炭治郎/炼狱/义勇/善逸/蝴蝶忍） */}
          <div className="lg:col-span-5 flex flex-col items-center gap-3">
            <div className="relative w-full max-w-[362px] flex flex-col items-center group">
              {/* 顶部紫檀木卷轴杆 + 烫金轴头 */}
              <div className="w-[106%] h-3.5 rounded-full bg-gradient-to-b from-[#5C3A21] via-[#2B170C] to-[#170A05] border border-[#E8C47A]/70 shadow-lg flex items-center justify-between px-1">
                <span className="w-3 h-2.5 rounded-full bg-gradient-to-b from-[#FDE68A] to-[#B45309]" />
                <span className="w-3 h-2.5 rounded-full bg-gradient-to-b from-[#FDE68A] to-[#B45309]" />
              </div>

              {/* 卷轴锦缎主体 */}
              <div className="w-full kimetsu-panel p-3 border-y-0 overflow-hidden">
                <div className="h-2.5 w-full kimetsu-ichimatsu mb-2.5" />
                <div className="relative overflow-hidden border-2 border-[#E8C47A]/65 shadow-[inset_0_0_24px_rgba(0,0,0,0.75)]">
                  <img
                    key={selectedChar.id}
                    src={selectedChar.image}
                    alt={selectedChar.name}
                    className="w-full aspect-[3/4] object-cover group-hover:scale-[1.04] transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#100D1B] via-[#100D1B]/15 to-transparent" />

                  {/* 竖排挂轴落款 + 朱红方印 */}
                  <div className="absolute top-3 left-3 flex flex-col items-center gap-1.5">
                    <div className="px-2 py-2.5 bg-[#120F1F]/90 border border-[#E8C47A]/80 text-xs font-hyrule tracking-[0.22em] text-[#FAF3E0] kimetsu-vertical shadow-lg">
                      {selectedChar.verticalCalligraphy}
                    </div>
                    <div className="w-7 h-7 border-2 border-[#DC2626] bg-[#991B1B]/92 text-[#FFE4E6] flex items-center justify-center font-hyrule text-xs font-bold shadow">
                      {selectedChar.hanko}
                    </div>
                  </div>

                  <div className="absolute bottom-3 left-3 right-3 p-3 bg-[#120F1F]/92 border border-[#E8C47A]/55 backdrop-blur-xs space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs font-hyrule">
                      <span style={{ color: selectedChar.accent }} className="font-bold truncate">
                        {selectedChar.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => triggerCharBreathing(selectedChar.id)}
                        className="shrink-0 px-2 py-0.5 rounded-xs text-[10px] font-bold text-[#120F1F]"
                        style={{ backgroundColor: selectedChar.accent }}
                      >
                        施放奥义
                      </button>
                    </div>
                    <div className="text-[11px] text-[#E5DFD2] leading-relaxed">
                      {selectedChar.quote}
                    </div>
                  </div>
                </div>
              </div>

              {/* 底部紫檀木卷轴杆 */}
              <div className="w-[106%] h-4 rounded-full bg-gradient-to-b from-[#5C3A21] via-[#2B170C] to-[#170A05] border border-[#E8C47A]/70 shadow-xl flex items-center justify-between px-1">
                <span className="w-3.5 h-3 rounded-full bg-gradient-to-b from-[#FDE68A] to-[#B45309]" />
                <span className="w-3.5 h-3 rounded-full bg-gradient-to-b from-[#FDE68A] to-[#B45309]" />
              </div>
            </div>

            {/* 5 大鬼杀队人物切换栏 */}
            <div className="w-full max-w-[362px] flex flex-wrap justify-center gap-1.5">
              {KIMETSU_CHARACTERS.map((char) => {
                const active = char.id === selectedChar.id;
                return (
                  <button
                    key={char.id}
                    type="button"
                    onClick={() => {
                      playTabSwitch();
                      setSelectedCharId(char.id);
                    }}
                    className={`px-2.5 py-1.5 rounded-xs text-xs font-bold border transition-all ${
                      active
                        ? 'text-[#120F1F] -translate-y-0.5 shadow-lg'
                        : 'bg-[#161224]/90 border-[#E8C47A]/35 text-[#E5DFD2] hover:border-[#E8C47A]'
                    }`}
                    style={
                      active
                        ? { backgroundColor: char.accent, borderColor: '#FEF3C7' }
                        : undefined
                    }
                  >
                    {char.shortName}
                    <span className="ml-1 text-[10px] opacity-80">· {char.hanko}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </header>

        {/* ---------- 云之呼吸 · 四大剑型（核心项目） ---------- */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <div className="font-mono-tech text-xs tracking-[0.24em] text-[#E8C47A] uppercase">
                CLOUD BREATHING FORMS · 云之呼吸四大核心剑型
              </div>
              <h2 className="font-hyrule text-2xl sm:text-3xl font-bold text-[#FAF3E0] mt-1">
                柱合会议卷轴 · 核心工程项目
              </h2>
            </div>
            <span className="font-mono-tech text-xs text-[#6EE7B7] px-2.5 py-1 bg-[#1B7F5C]/25 border border-[#34D399]/50">
              已斩杀线上恶鬼：{slainDemons.length}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {PROJECTS.map((proj, idx) => {
              const form = BREATHING_FORMS[idx];
              const active = proj.id === activeProject.id;
              return (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => {
                    playTabSwitch();
                    setActiveProjId(proj.id);
                    setSelectedArchId(proj.archNodes[0].id);
                  }}
                  className={`text-left p-4 rounded-sm border-2 transition-all ${
                    active
                      ? 'bg-[#1F1833] border-[#E8C47A] shadow-[0_0_24px_rgba(232,196,122,0.28)] -translate-y-0.5'
                      : 'bg-[#141122]/88 border-[#E8C47A]/25 hover:border-[#C4B5FD]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span
                      className="font-hyrule text-[11px] font-bold px-2 py-0.5 bg-black/55 border"
                      style={{ color: form.color, borderColor: `${form.color}66` }}
                    >
                      {form.form}
                    </span>
                  </div>
                  <div className="font-bold text-sm text-[#FAF3E0] mt-1 line-clamp-1">
                    {proj.title.replace('Insta360 ', '')}
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-mono-tech text-[#C4B5FD] mt-2">
                    <span>{proj.metrics[0].value}</span>
                    <span>{proj.period.split(' ')[0]}</span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="kimetsu-panel p-4 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8C47A]/25 pb-4">
              <div>
                <div className="font-mono-tech text-xs text-[#E8C47A]">
                  {activeProject.code} · {activeProject.role} · {activeProject.period}
                </div>
                <h3 className="font-hyrule text-lg sm:text-2xl font-bold text-[#FAF3E0] mt-0.5">
                  {activeProject.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#D6CEBE] mt-1">{activeProject.tagline}</p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'overview' as const, label: '剑型战绩', icon: Sparkles },
                  { id: 'arch' as const, label: '通透世界架构', icon: Layers },
                  { id: 'boss' as const, label: '十二鬼月斩杀录', icon: Sword },
                ].map((t) => {
                  const Icon = t.icon;
                  const on = subTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        playTabSwitch();
                        setSubTab(t.id);
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs font-bold border transition-all ${
                        on
                          ? 'bg-[#E8C47A]/22 border-[#E8C47A] text-[#FDE68A]'
                          : 'bg-black/45 border-white/15 text-[#D6CEBE] hover:text-white'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {subTab === 'overview' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {activeProject.metrics.map((m) => (
                    <div key={m.label} className="p-3.5 bg-black/45 border border-[#E8C47A]/35">
                      <div className="font-mono-tech text-xl font-bold text-[#FDE68A]">{m.value}</div>
                      <div className="text-xs text-[#D6CEBE] mt-0.5">{m.label}</div>
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {activeProject.highlights.map((h) => (
                    <div key={h.title} className="p-3.5 bg-black/35 border border-[#C4B5FD]/25">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                        <span className="text-sm font-bold text-[#FAF3E0]">✦ {h.title}</span>
                        <span className="font-mono-tech text-[10px] px-2 py-0.5 bg-[#1B7F5C]/30 text-[#6EE7B7] border border-[#34D399]/45">
                          {h.impact}
                        </span>
                      </div>
                      <p className="text-xs text-[#D6CEBE] leading-relaxed">{h.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {subTab === 'arch' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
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
                        className={`text-left p-3 border transition-all ${
                          sel
                            ? 'bg-[#241C3A] border-[#E8C47A]'
                            : 'bg-black/45 border-white/15 hover:border-[#C4B5FD]'
                        }`}
                      >
                        <div className="font-mono-tech text-[10px] text-[#E8C47A]">
                          0{i + 1} · {node.layer.toUpperCase()}
                        </div>
                        <div className="font-bold text-sm text-white mt-0.5">{node.label}</div>
                        <div className="text-[11px] text-[#C4B5FD] mt-1">{node.sublabel}</div>
                      </button>
                    );
                  })}
                </div>
                <div className="p-4 bg-black/55 border border-[#E8C47A]/45 space-y-2.5">
                  <div className="font-bold text-sm text-[#FDE68A]">
                    ◈ {selectedArch.label}（{selectedArch.sublabel}）
                  </div>
                  <p className="text-xs sm:text-sm text-[#E5DFD2] leading-relaxed">
                    {selectedArch.detail}
                  </p>
                  <div className="p-3 bg-[#1B7F5C]/18 border-l-2 border-[#34D399] text-xs sm:text-sm text-[#D1FAE5]">
                    通透世界洞察（Trade-off）：{selectedArch.tradeoff}
                  </div>
                </div>
              </div>
            )}

            {subTab === 'boss' && (
              <div className="space-y-3">
                {activeProject.bossBattles.map((battle, idx) => {
                  const slain = slainDemons.includes(battle.title);
                  const bChar: KimetsuCharId =
                    idx % 5 === 0
                      ? 'tanjiro'
                      : idx % 5 === 1
                        ? 'rengoku'
                        : idx % 5 === 2
                          ? 'giyu'
                          : idx % 5 === 3
                            ? 'zenitsu'
                            : 'shinobu';
                  return (
                    <div key={battle.title} className="p-4 bg-black/45 border border-[#FB923C]/40 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-hyrule text-xs px-2 py-0.5 bg-[#991B1B]/45 text-[#FCA5A5] border border-[#F87171]/55">
                            上弦故障 0{idx + 1}
                          </span>
                          <h4 className="font-bold text-sm text-[#FAF3E0]">{battle.title}</h4>
                          {slain && (
                            <span className="text-[10px] px-2 py-0.5 bg-[#1B7F5C]/35 text-[#6EE7B7] border border-[#34D399]/60">
                              已灭杀
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => triggerCharBreathing(bChar, battle.title)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-[#DC2626] to-[#EA580C] text-white font-bold text-xs border border-[#FDBA74]"
                        >
                          <Sword className="w-3.5 h-3.5" />
                          <span>日轮刀斩杀！</span>
                        </button>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                        <div className="p-2.5 bg-white/[0.03] border border-white/10">
                          <div className="font-mono-tech text-[10px] text-[#FCA5A5] mb-1">血鬼术（问题根因）</div>
                          <p className="text-[#D6CEBE] leading-relaxed">{battle.symptom}</p>
                        </div>
                        <div className="p-2.5 bg-white/[0.03] border border-white/10">
                          <div className="font-mono-tech text-[10px] text-[#7DD3FC] mb-1">呼吸法破招（解法）</div>
                          <p className="text-[#D6CEBE] leading-relaxed">{battle.solution}</p>
                        </div>
                        <div className="p-2.5 bg-[#1B7F5C]/15 border border-[#34D399]/30">
                          <div className="font-mono-tech text-[10px] text-[#6EE7B7] mb-1">斩杀战果（收益）</div>
                          <p className="text-[#ECFDF5] leading-relaxed">{battle.result}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* ---------- 鬼杀队履历 + 教育 + 荣誉 + 联络 ---------- */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 kimetsu-panel p-5 space-y-4">
            <div className="flex items-center gap-2 font-hyrule text-xl font-bold text-[#E8C47A]">
              <Briefcase className="w-5 h-5" />
              <span>队士名册 · 实战履历与技能</span>
            </div>
            <div className="p-3.5 bg-black/45 border border-[#E8C47A]/25 space-y-2">
              <div className="flex flex-wrap justify-between gap-2 text-sm font-bold">
                <span className="text-[#FAF3E0]">{PROFILE.experience.company}</span>
                <span className="font-mono-tech text-xs text-[#C4B5FD]">
                  {PROFILE.experience.title} · {PROFILE.experience.period}
                </span>
              </div>
              <ul className="space-y-1.5 text-xs text-[#D6CEBE] leading-relaxed">
                {PROFILE.experience.bullets.map((b) => (
                  <li key={b}>✦ {b}</li>
                ))}
              </ul>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {PROFILE.skills.map((g) => (
                <div key={g.category} className="p-3 bg-black/40 border border-white/10">
                  <div className="text-xs font-bold text-[#E8C47A] mb-1.5">{g.category}</div>
                  <ul className="space-y-1 text-[11px] text-[#D6CEBE]">
                    {g.items.map((it) => (
                      <li key={it}>▸ {it}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div className="kimetsu-panel p-5 space-y-2.5">
              <div className="flex items-center gap-2 font-hyrule text-lg font-bold text-[#C4B5FD]">
                <GraduationCap className="w-5 h-5" />
                <span>修行履历（教育背景）</span>
              </div>
              {PROFILE.education.map((edu) => (
                <div key={edu.school} className="flex justify-between gap-2 text-xs sm:text-sm">
                  <span>
                    <strong className="text-white">{edu.school}</strong> · {edu.major}（{edu.degree}）
                  </span>
                  <span className="font-mono-tech text-xs text-[#C4B5FD] shrink-0">{edu.period}</span>
                </div>
              ))}
            </div>

            <div className="kimetsu-panel p-5 space-y-2.5">
              <div className="flex items-center gap-2 font-hyrule text-lg font-bold text-[#E8C47A]">
                <Award className="w-5 h-5" />
                <span>柱级勋章与学术</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {PROFILE.honors.map((h) => (
                  <span
                    key={h}
                    className="text-xs px-2.5 py-1 bg-black/50 border border-[#E8C47A]/35 text-[#FAF3E0]"
                  >
                    ✦ {h}
                  </span>
                ))}
              </div>
            </div>

            <div className="kimetsu-panel p-5 flex flex-wrap items-center gap-2.5">
              <a
                href={PROFILE.resumePdfUrl}
                download="王卓航_Agent应用开发工程师_简历.pdf"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#E8C47A] text-[#120F1F] font-bold text-xs"
              >
                <Download className="w-4 h-4" />
                <span>下载 PDF 简历</span>
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-black/50 border border-[#E8C47A]/45 font-mono-tech text-xs"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#34D399]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{PROFILE.email}</span>
              </button>
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 px-3 py-2 bg-black/45 border border-white/15 text-xs"
              >
                <Github className="w-3.5 h-3.5" />
                <span>GitHub</span>
              </a>
              <a
                href={`mailto:${PROFILE.email}`}
                className="inline-flex items-center gap-1 px-3 py-2 bg-black/45 border border-white/15 text-xs"
              >
                <Mail className="w-3.5 h-3.5 text-[#E8C47A]" />
                <span>信笺联络</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* ==================== 底部精简核心呼吸奥义栏（5 大剑士已在右侧挂轴下方切换，底部零重复） ==================== */}
      <div className="fixed bottom-3 inset-x-0 z-[70] px-3 flex justify-center pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 px-3 py-2 rounded-xl bg-[#120F1F]/94 border border-[#E8C47A]/50 shadow-[0_12px_36px_rgba(0,0,0,0.8)] backdrop-blur-md max-w-full overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => triggerCharBreathing(selectedChar.id)}
            className="whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-white font-bold text-xs shrink-0 transition-transform hover:scale-[1.02]"
            style={{ background: `linear-gradient(135deg, ${selectedChar.accent}, #7C2D12)` }}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>奥义·{selectedChar.breathingName}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setSlashArenaOn((v) => {
                const next = !v;
                notify(
                  next
                    ? '⚔ 全集中·拔刀试斩已开启！快速滑动鼠标或手指，斩断屏幕上冒出的线上 Bug 恶鬼！'
                    : '已收刀回鞘。'
                );
                return next;
              });
            }}
            className={`whitespace-nowrap inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-bold text-xs border shrink-0 transition-colors ${
              slashArenaOn
                ? 'bg-[#DC2626] border-[#FEF08A] text-white'
                : 'bg-white/5 border-[#F97316]/60 text-[#FDBA74] hover:bg-[#EA580C] hover:text-white'
            }`}
          >
            <Sword className="w-3.5 h-3.5" />
            <span>{slashArenaOn ? `拔刀试斩中(${slicedCount})` : '拔刀试斩'}</span>
          </button>
        </div>
      </div>

      {/* 顶部悬浮和风提示 */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            className="fixed top-18 left-1/2 -translate-x-1/2 z-[90] w-[92vw] max-w-lg px-4 py-2.5 rounded-sm bg-[#161224]/95 border border-[#E8C47A] text-xs sm:text-sm text-[#FAF3E0] shadow-[0_8px_28px_rgba(0,0,0,0.75)] text-center"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
