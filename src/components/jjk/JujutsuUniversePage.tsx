import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Award,
  Briefcase,
  Check,
  Copy,
  Download,
  Eye,
  FileText,
  Flame,
  Github,
  GraduationCap,
  Layers,
  Mail,
  Orbit,
  Sparkles,
  Zap,
} from 'lucide-react';
import { PROFILE, PROJECTS } from '../../data/profile';
import {
  playBlackFlash,
  playDomainExpansion,
  playHakariJackpot,
  playHollowPurple,
  playMahoragaWheel,
  playMalevolentShrine,
  playTabSwitch,
} from '../../utils/sound';
import { WebglAnimeShaderVfx, type AnimeShaderVfxId } from '../vfx/WebglAnimeShaderVfx';
import { WorldIntroCinematic } from '../WorldIntroCinematic';
import { WorldPointerVfx } from '../vfx/WorldPointerVfx';
import { AgentCloneChat } from '../AgentCloneChat';
import { BgmButton } from '../BgmButton';

export type UniverseId = 'portal' | 'zelda' | 'jojo' | 'jjk' | 'kimetsu';

interface JujutsuUniversePageProps {
  autoPlayIntro?: boolean;
  onSwitchUniverse: (u: UniverseId) => void;
  onSwitchToMinimal: () => void;
}

type JjkCharId = 'gojo' | 'sukuna' | 'hakari' | 'megumi' | 'yuta';

interface JjkCharSpec {
  id: JjkCharId;
  shortName: string;
  name: string;
  title: string;
  gradeStamp: string;
  talisman: string;
  image: string;
  domainName: string;
  domainVfx: Exclude<AnimeShaderVfxId, null>;
  accent: string;
  quote: string;
  domainDesc: string;
}

const JJK_CHARACTERS: JjkCharSpec[] = [
  {
    id: 'gojo',
    shortName: '五条悟',
    name: '五条悟 · GOJO SATORU',
    title: '现代最强特级咒术师',
    gradeStamp: '特級',
    talisman: '無下限呪術・六眼',
    image: '/art/jjk-sorcerer-standee.webp',
    domainName: '无量空处',
    domainVfx: 'jjk_void',
    accent: '#38BDF8',
    quote: '「天上天下，唯我独尊——在无限的信息流里，三地多云架构权衡一览无余。」',
    domainDesc: '引力透镜黑洞事件视界 + 无限信息流，开启六眼宇宙透视！',
  },
  {
    id: 'sukuna',
    shortName: '两面宿傩',
    name: '两面宿傩 · RYOMEN SUKUNA',
    title: '史上最强诅咒之王',
    gradeStamp: '呪王',
    talisman: '御廚子・解與捌',
    image: '/art/jjk-char-sukuna.webp?v=1',
    domainName: '伏魔御厨子',
    domainVfx: 'jjk_shrine',
    accent: '#FF1E42',
    quote: '「能接下我的【解】与【捌】的线上故障，至今尚未出现——全部切碎吧！」',
    domainDesc: '无结界血狱祭坛 + 14 连高频解/捌斩击风暴撕裂全屏！',
  },
  {
    id: 'hakari',
    shortName: '秤金次',
    name: '秤金次 · KINJI HAKARI',
    title: '赌徒特级战力 · 4分11秒不死身',
    gradeStamp: '大當',
    talisman: '私鉄純愛列車・確変',
    image: '/art/jjk-char-hakari.webp?v=3',
    domainName: '坐杀搏徒',
    domainVfx: 'jjk_hakari',
    accent: '#10B981',
    quote: '「热情是最顶级的咒力！只要摇出 7-7-7 大赏，接下来 4 分 11 秒——系统绝对不死！」',
    domainDesc: 'CR 私铁纯爱列车 1/239 柏青哥老虎机 + 777 触发 4分11秒无敌 FEVER 倒计时！',
  },
  {
    id: 'megumi',
    shortName: '伏黑惠',
    name: '伏黑惠 · MEGUMI FUSHIGURO',
    title: '十种影法术继承者',
    gradeStamp: '十影',
    talisman: '八握剣・魔虚羅調伏',
    image: '/art/jjk-char-megumi.webp?v=1',
    domainName: '嵌合暗翳庭',
    domainVfx: 'jjk_shadow',
    accent: '#2DD4BF',
    quote: '「布瑠部由良由良——面对再复杂的生产雪崩，法轮一转即可彻底适应并反杀！」',
    domainDesc: '沸腾液态黑影海吞没全屏 + 金色魔虚罗八握剑法轮顿挫旋转！',
  },
  {
    id: 'yuta',
    shortName: '乙骨忧太',
    name: '乙骨忧太 · YUTA OKKOTSU',
    title: '纯爱特级 · 模倣术式',
    gradeStamp: '純愛',
    talisman: '祈本里香・無限剣林',
    image: '/art/jjk-char-yuta.webp?v=1',
    domainName: '真赝相爱',
    domainVfx: 'jjk_love',
    accent: '#A855F7',
    quote: '「这才是纯爱啊——22 个无状态 MCP 术式随取随用，无限剑林任我调度！」',
    domainDesc: '无限发光咒剑光柱地平线 + 里香紫青咒力雾！',
  },
];

const JJK_CURSED_ARCS = [
  { grade: '特级术式 · 壹', tech: '多云无下限沙箱', color: '#38BDF8' },
  { grade: '特级术式 · 贰', tech: 'ATP 简易领域闭环', color: '#4ADE80' },
  { grade: '特级术式 · 叁', tech: 'LiteLLM × 三路六眼 RAG', color: '#A855F7' },
  { grade: '一级体术 · 肆', tech: '20万+ DAU 黑闪压舱石', color: '#FF2E54' },
];

/**
 * 《咒术回战 · 领域展开（JUJUTSU KAISEN）》完整个人主页次元：
 * - 涉谷暗夜结界背景 + 银发六眼特级咒术架构师立绘 + 粗犷水墨书法风格
 * - 3 大真·可玩咒术大招（移动端 & 桌面端完美适配）：
 *   1) [D] 领域展开 · 无量空处（Canvas 黑洞视界 + 无限信息流 + 开启全站六眼架构透视！）
 *   2) [B] 黑闪 BLACK FLASH（0.000001秒反白瞬爆 + Canvas 锯齿黑红闪电撕裂屏幕 + 2.5次方暴击！）
 *   3) [P] 虚式「茈」HOLLOW PURPLE（苍蓝球 + 赫红球高速对撞融合成毁天灭地紫色湮灭波！）
 */
export const JujutsuUniversePage: React.FC<JujutsuUniversePageProps> = ({
  autoPlayIntro = true,
  onSwitchUniverse,
  onSwitchToMinimal,
}) => {
  const [showIntro, setShowIntro] = useState(autoPlayIntro);
  const [selectedCharId, setSelectedCharId] = useState<JjkCharId>('gojo');
  const [activeDomainTheme, setActiveDomainTheme] = useState<JjkCharId | null>(null);
  const [activeVfx, setActiveVfx] = useState<AnimeShaderVfxId>(null);
  const [pendingBoss, setPendingBoss] = useState<string | null>(null);
  const [blackFlashCount, setBlackFlashCount] = useState(0);
  const [exorcisedBosses, setExorcisedBosses] = useState<string[]>([]);
  const [activeProjId, setActiveProjId] = useState(PROJECTS[0].id);
  const [subTab, setSubTab] = useState<'overview' | 'arch' | 'boss'>('overview');
  const [selectedArchId, setSelectedArchId] = useState(PROJECTS[0].archNodes[0].id);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const ambientCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const selectedChar =
    JJK_CHARACTERS.find((c) => c.id === selectedCharId) ?? JJK_CHARACTERS[0];
  const domainVoid = activeDomainTheme !== null;
  const activeProject = PROJECTS.find((p) => p.id === activeProjId) ?? PROJECTS[0];
  const selectedArch =
    activeProject.archNodes.find((n) => n.id === selectedArchId) ??
    activeProject.archNodes[0];

  const notify = useCallback((msg: string) => {
    setToast(msg);
    window.clearTimeout((window as unknown as { __jjkTimer?: number }).__jjkTimer);
    (window as unknown as { __jjkTimer?: number }).__jjkTimer = window.setTimeout(
      () => setToast(null),
      4400
    );
  }, []);

  // ===== 常驻背景咒力暗焰飘升 Canvas（告别扁平塑料暗色背景） =====
  useEffect(() => {
    const canvas = ambientCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    interface Wisp {
      x: number;
      y: number;
      vx: number;
      vy: number;
      r: number;
      life: number;
      maxLife: number;
      hue: 'blue' | 'violet' | 'crimson';
      phase: number;
    }

    const wisps: Wisp[] = Array.from({ length: 46 }, (_, i) => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.35,
      vy: -(0.35 + Math.random() * 0.85),
      r: 22 + Math.random() * 68,
      life: Math.random() * 240,
      maxLife: 180 + Math.random() * 200,
      hue: i % 6 === 0 ? 'crimson' : i % 2 === 0 ? 'blue' : 'violet',
      phase: Math.random() * Math.PI * 2,
    }));

    const render = (now: number) => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      ctx.globalCompositeOperation = 'screen';
      for (const wp of wisps) {
        wp.life += 1;
        wp.y += wp.vy;
        wp.x += wp.vx + Math.sin(now * 0.0012 + wp.phase) * 0.42;

        if (wp.life >= wp.maxLife || wp.y < -wp.r * 2) {
          wp.x = Math.random() * w;
          wp.y = h + wp.r * (0.4 + Math.random());
          wp.life = 0;
          wp.maxLife = 180 + Math.random() * 220;
        }

        const t = wp.life / wp.maxLife;
        const alpha = Math.sin(t * Math.PI) * (domainVoid ? 0.24 : 0.16);
        const radius = wp.r * (0.75 + Math.sin(t * Math.PI) * 0.55);

        const grad = ctx.createRadialGradient(wp.x, wp.y, 0, wp.x, wp.y, radius);
        if (wp.hue === 'blue') {
          grad.addColorStop(0, `rgba(56, 189, 248, ${alpha * 1.1})`);
          grad.addColorStop(0.45, `rgba(37, 99, 235, ${alpha * 0.5})`);
          grad.addColorStop(1, 'rgba(3, 7, 18, 0)');
        } else if (wp.hue === 'violet') {
          grad.addColorStop(0, `rgba(168, 85, 247, ${alpha})`);
          grad.addColorStop(0.5, `rgba(88, 28, 135, ${alpha * 0.48})`);
          grad.addColorStop(1, 'rgba(3, 7, 18, 0)');
        } else {
          grad.addColorStop(0, `rgba(255, 30, 66, ${alpha * 0.85})`);
          grad.addColorStop(0.5, `rgba(127, 29, 29, ${alpha * 0.35})`);
          grad.addColorStop(1, 'rgba(3, 7, 18, 0)');
        }

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(wp.x, wp.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // 细微漂浮咒力火星（锐利高亮点）
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 18; i++) {
        const sx = ((i * 197.3 + now * 0.018 * ((i % 3) + 1)) % (w + 40)) - 20;
        const sy = h - (((i * 131.7 + now * 0.042 * ((i % 2) + 1)) % (h + 40)) - 20);
        const a = 0.25 + 0.35 * Math.sin(now * 0.004 + i);
        ctx.fillStyle = i % 4 === 0 ? `rgba(255, 46, 84, ${a})` : `rgba(125, 211, 252, ${a})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 1.1 + (i % 2) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';

      animId = window.requestAnimationFrame(render);
    };

    animId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [domainVoid]);

  // ===== 1. 干净利落地展开当前人物专属领域（无多余对撞弹窗、无焦虑倒计时） =====
  const triggerCharacterDomain = useCallback(
    (charId?: JjkCharId) => {
      if (activeVfx) return;
      const targetId = charId ?? selectedCharId;
      const target = JJK_CHARACTERS.find((c) => c.id === targetId) ?? JJK_CHARACTERS[0];
      setSelectedCharId(target.id);
      setPendingBoss(null);

      if (target.id === 'hakari') {
        playHakariJackpot();
      } else if (target.id === 'sukuna') {
        playMalevolentShrine();
      } else if (target.id === 'megumi') {
        playMahoragaWheel();
      } else {
        playDomainExpansion();
      }
      setActiveVfx(target.domainVfx);
    },
    [activeVfx, selectedCharId]
  );

  // ===== 2. 黑闪（BLACK FLASH · GPU 黑白冲击帧 + 黑核猩红脊状电浆） =====
  const triggerBlackFlash = useCallback(
    (bossName?: string) => {
      if (activeVfx) return;
      playBlackFlash();
      setBlackFlashCount((c) => c + 1);
      setPendingBoss(bossName ?? null);
      setActiveVfx('jjk_blackflash');
    },
    [activeVfx]
  );

  // ===== 3. 虚式「茈」（GPU 苍引力 + 赫斥力双核碰撞湮灭） =====
  const triggerHollowPurple = useCallback(() => {
    if (activeVfx) return;
    playHollowPurple();
    setPendingBoss(null);
    setActiveVfx('jjk_purple');
  }, [activeVfx]);

  const handleVfxComplete = useCallback(() => {
    const finished = activeVfx;
    const boss = pendingBoss;
    setActiveVfx(null);
    setPendingBoss(null);

    if (finished === 'jjk_void') {
      setActiveDomainTheme('gojo');
      notify('✦ 五条悟 · 领域展开【无量空处】生效！全站已切换六眼宇宙透视！');
    } else if (finished === 'jjk_shrine') {
      setActiveDomainTheme('sukuna');
      notify('✦ 两面宿傩 · 领域展开【伏魔御厨子】降临！解与捌已将一切线上故障彻底切碎！');
    } else if (finished === 'jjk_hakari') {
      setActiveDomainTheme('hakari');
      notify('✦ 秤金次 · 领域展开【坐杀搏徒】已切换翡翠领域配色！');
    } else if (finished === 'jjk_shadow') {
      setActiveDomainTheme('megumi');
      notify('✦ 伏黑惠 · 领域展开【嵌合暗翳庭】展开！八握剑魔虚罗法轮已适应一切线上异常！');
    } else if (finished === 'jjk_love') {
      setActiveDomainTheme('yuta');
      notify('✦ 乙骨忧太 · 领域展开【真赝相爱】降临！无限剑林已解锁全部 22 个 MCP 术式！');
    } else if (finished === 'jjk_blackflash') {
      if (boss) {
        setExorcisedBosses((prev) => (prev.includes(boss) ? prev : [...prev, boss]));
        notify(`⚡ 黑闪命中！特级咒灵【${boss}】已被 2.5 次方咒力瞬间祓除！`);
      } else {
        notify('⚡ 黑闪（BLACK FLASH）达成！误差 0.000001 秒，全站工程战力爆发至 2.5 次方！');
      }
    } else if (finished === 'jjk_purple') {
      notify('✦ 虚式「茈」释放完毕！多云延迟与线上故障已彻底化作虚无！');
    }
  }, [activeVfx, pendingBoss, notify]);

  // 快捷键：[D] 展开当前人物领域 / [H] 秤金次坐杀搏徒 / [B] 黑闪 / [P] 虚式茈
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const k = e.key.toLowerCase();
      if (k === 'd') triggerCharacterDomain();
      else if (k === 'h') triggerCharacterDomain('hakari');
      else if (k === 'b') triggerBlackFlash();
      else if (k === 'p') triggerHollowPurple();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [triggerCharacterDomain, triggerBlackFlash, triggerHollowPurple]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      notify(`已复制特级咒术师联络邮箱：${PROFILE.email}`);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      notify(PROFILE.email);
    }
  };

  return (
    <div
      data-domain-void={domainVoid ? 'true' : 'false'}
      className="min-h-screen relative text-slate-100 bg-[#07070D] overflow-x-hidden"
    >
      {/* ==================== 咒术回战专属咒力暗焰光标 + 点击局部黑闪裂纹 ==================== */}
      <WorldPointerVfx
        world="jjk"
        jjkAccent={
          activeDomainTheme === 'sukuna'
            ? 'crimson'
            : activeDomainTheme === 'hakari'
              ? 'emerald'
              : activeDomainTheme === 'megumi'
                ? 'teal'
                : activeDomainTheme === 'yuta'
                  ? 'violet'
                  : 'blue'
        }
      />

      {/* ==================== 四次元人设 AI 简历分身（五条悟六眼 RAG） ==================== */}
      <AgentCloneChat world="jjk" />

      {/* ==================== 咒术回战专属「帐」入场动画 ==================== */}
      {showIntro && (
        <WorldIntroCinematic world="jjk" onComplete={() => setShowIntro(false)} />
      )}

      {/* ==================== 背景：涉谷暗夜结界 + 5大领域主题滤镜 + 咒力暗焰画布 ==================== */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center scale-[1.03] transition-all duration-1000"
          style={{
            backgroundImage: "url('/art/jjk-bg-shibuya.webp')",
            filter:
              activeDomainTheme === 'sukuna'
                ? 'hue-rotate(-145deg) saturate(1.75) brightness(0.55) contrast(1.18)'
                : activeDomainTheme === 'hakari'
                  ? 'hue-rotate(115deg) saturate(1.65) brightness(0.62)'
                  : activeDomainTheme === 'megumi'
                    ? 'grayscale(0.55) contrast(1.25) brightness(0.45)'
                    : domainVoid
                      ? 'hue-rotate(25deg) saturate(1.45) brightness(0.55) contrast(1.12)'
                      : 'brightness(0.46) contrast(1.06)',
          }}
        />
        <div
          className="absolute inset-0 transition-all duration-700"
          style={{
            background:
              activeDomainTheme === 'sukuna'
                ? 'radial-gradient(circle at 50% 28%, rgba(255,30,66,0.22) 0%, rgba(127,29,29,0.52) 48%, rgba(6,2,4,0.96) 100%)'
                : activeDomainTheme === 'hakari'
                  ? 'radial-gradient(circle at 50% 25%, rgba(16,185,129,0.22) 0%, rgba(250,204,21,0.12) 40%, rgba(3,12,9,0.95) 100%)'
                  : activeDomainTheme === 'megumi'
                    ? 'radial-gradient(circle at 50% 70%, rgba(20,184,166,0.18) 0%, rgba(4,12,18,0.9) 55%, rgba(2,4,8,0.98) 100%)'
                    : domainVoid
                      ? 'radial-gradient(circle at 50% 28%, rgba(56,189,248,0.18) 0%, rgba(88,28,135,0.48) 45%, rgba(3,4,9,0.96) 100%)'
                      : 'linear-gradient(180deg, rgba(6,7,13,0.78) 0%, rgba(7,8,15,0.90) 55%, rgba(4,5,10,0.98) 100%)',
          }}
        />
        <canvas ref={ambientCanvasRef} className="absolute inset-0 w-full h-full opacity-45" />
      </div>

      {/* ==================== 真·WebGL GPU 着色器 + 3D 粒子大招引擎 ==================== */}
      <WebglAnimeShaderVfx vfxId={activeVfx} onComplete={handleVfxComplete} />

      {/* ==================== 顶部导航栏（移动端深度精简适配） ==================== */}
      <nav className="sticky top-0 z-50 bg-[#07070D]/88 backdrop-blur-md border-b border-[#38BDF8]/25">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => onSwitchUniverse('jojo')}
              title="返回 JOJO 主主页"
              className="inline-flex items-center gap-1.5 px-2.5 h-8 rounded bg-[#38BDF8]/15 border border-[#38BDF8]/70 text-[#7DD3FC] text-xs font-bold shrink-0 hover:bg-[#38BDF8] hover:text-black transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>返回主页</span>
            </button>
            <div className="truncate">
              <span className="font-hyrule font-bold text-sm sm:text-base text-white">
                {PROFILE.name}
              </span>
              <span className="hidden sm:inline font-mono-tech text-xs text-[#38BDF8] ml-2">
                · 特级咒术架构师
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* 其他彩蛋世界快切 */}
            <div className="hidden md:flex items-center gap-1 bg-white/[0.04] p-1 rounded border border-white/10 text-[11px]">
              <button
                type="button"
                onClick={() => onSwitchUniverse('kimetsu')}
                className="px-2 py-1 rounded hover:bg-[#F97316]/20 text-[#F97316] cursor-pointer"
              >
                鬼灭
              </button>
              <button
                type="button"
                onClick={() => onSwitchUniverse('zelda')}
                className="px-2 py-1 rounded hover:bg-[#4FE3B5]/20 text-[#4FE3B5] cursor-pointer"
              >
                塞尔达
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowIntro(true)}
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs border bg-white/5 border-white/15 text-slate-300 hover:border-[#38BDF8] hover:text-[#38BDF8] transition-colors cursor-pointer"
            >
              <span>重播涉谷入场</span>
            </button>

            <BgmButton world="jjk" variant="jjk" />

            <a
              href={PROFILE.resumePdfUrl}
              download="王卓航_Agent应用开发工程师_简历.pdf"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#38BDF8] hover:bg-[#7DD3FC] text-black font-bold text-xs transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">下载 PDF</span>
            </a>

            <button
              type="button"
              onClick={onSwitchToMinimal}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-white text-black font-bold text-xs hover:bg-[#38BDF8] transition-colors cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">专业简历</span>
              <span className="sm:hidden">简历</span>
            </button>
          </div>
        </div>
      </nav>

      {/* ==================== 主体内容 ==================== */}
      <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-28 space-y-12">
        {/* ---------- HERO：特级咒术师档案 + 六眼立绘 ---------- */}
        <header className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded bg-[#FF2E54]/18 border border-[#FF2E54]/65 font-mono-tech text-[11px] font-bold text-[#FF6B86] tracking-widest">
                SPECIAL GRADE · 特级咒术师认证
              </span>
              <span className="px-2.5 py-1 rounded bg-[#38BDF8]/12 border border-[#38BDF8]/40 font-mono-tech text-[11px] text-[#7DD3FC]">
                {PROFILE.location} · {PROFILE.role}
              </span>
              {blackFlashCount > 0 && (
                <span className="px-2.5 py-1 rounded bg-black border border-[#FF2E54] font-mono-tech text-[11px] text-[#FF2E54]">
                  ⚡ 黑闪连发：{blackFlashCount}
                </span>
              )}
            </div>

            {/* 统一规整的主档案卡（对齐 JOJO 清晰卡片视觉层次） */}
            <div className="jjk-panel rounded-xl p-5 sm:p-6 space-y-3">
              <div className="font-mono-tech text-[11px] tracking-[0.28em] text-[#38BDF8] uppercase">
                JUJUTSU CLOUD ARCHITECTURE · 六眼无下限
              </div>
              <h1 className="font-hyrule text-3xl sm:text-5xl font-bold text-white leading-tight">
                {PROFILE.name}
                <span className="block sm:inline text-xl sm:text-3xl text-[#38BDF8] sm:ml-2 mt-1 sm:mt-0">
                  （{PROFILE.englishName}）
                </span>
              </h1>
              <div className="h-px bg-gradient-to-r from-[#38BDF8]/40 via-white/10 to-transparent" />
              <p className="text-sm sm:text-base font-semibold text-[#7DD3FC]">
                「天上天下，唯我架构独尊——{PROFILE.slogan}。」
              </p>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {PROFILE.summary}
              </p>
            </div>

            {/* 4 项特级咒力指标 */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { val: '1.6–3.5s', label: '多云 microVM 沙箱唤醒 P50', color: '#38BDF8' },
                { val: '22 Tools', label: '无状态 MCP + OAuth 2.1 结界', color: '#A855F7' },
                { val: '120 → 10m', label: 'ATP 回归提效 · 97.4% 无人值守', color: '#4ADE80' },
                { val: '99.9%', label: '日均万级 AI 流水线 · 三地零 P0', color: '#FF2E54' },
              ].map((m) => (
                <div key={m.label} className="jjk-panel rounded-lg p-3.5">
                  <div className="font-mono-tech text-lg sm:text-xl font-bold" style={{ color: m.color }}>
                    {m.val}
                  </div>
                  <div className="text-[11px] sm:text-xs text-slate-300 mt-1">{m.label}</div>
                </div>
              ))}
            </div>

            {/* 咒术触发按钮（当前人物专属领域 + 黑闪 + 虚式茈） */}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => triggerCharacterDomain(selectedChar.id)}
                className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded text-white font-bold text-xs sm:text-sm transition-all hover:brightness-115"
                style={{
                  background: `linear-gradient(135deg, ${selectedChar.accent}, #4C1D95)`,
                  boxShadow: `0 0 24px ${selectedChar.accent}66`,
                }}
              >
                <Orbit className="w-4 h-4" />
                <span>领域展开 · {selectedChar.domainName}</span>
              </button>
              <button
                type="button"
                onClick={() => triggerBlackFlash()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded bg-[#1A050A] hover:bg-[#FF2E54] text-[#FF6B86] hover:text-white border border-[#FF2E54] font-bold text-xs sm:text-sm transition-all"
              >
                <Zap className="w-4 h-4" />
                <span>黑闪</span>
              </button>
              <button
                type="button"
                onClick={triggerHollowPurple}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded bg-[#2E1065]/90 hover:bg-[#7E22CE] text-[#E9D5FF] border border-[#A855F7] font-bold text-xs sm:text-sm transition-all"
              >
                <Sparkles className="w-4 h-4" />
                <span>虚式「茈」</span>
              </button>
              <a
                href={PROFILE.resumePdfUrl}
                download="王卓航_Agent应用开发工程师_简历.pdf"
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs sm:text-sm font-semibold"
              >
                <Download className="w-4 h-4 text-[#38BDF8]" />
                <span>PDF 简历</span>
              </a>
            </div>
          </div>

          {/* 右侧：5 大咒术师多人物立绘 & 专属领域控制台（秤金次不死身状态下触发节拍摇摆！） */}
          <div className="lg:col-span-5 flex flex-col items-center gap-3">
            <div
              className="relative w-full max-w-[366px] p-[3px] shadow-[0_24px_65px_rgba(0,0,0,0.88)] group transition-all duration-200"
              style={{
                background: `linear-gradient(180deg, ${selectedChar.accent}AA 0%, #1E1B4B 55%, #FF1E4299 100%)`,
              }}
            >
              {/* 外层封印四角金属饰片 */}
              <span
                className="pointer-events-none absolute -top-1 -left-1 w-4 h-4 border-t-2 border-l-2 z-20"
                style={{ borderColor: selectedChar.accent }}
              />
              <span
                className="pointer-events-none absolute -top-1 -right-1 w-4 h-4 border-t-2 border-r-2 z-20"
                style={{ borderColor: selectedChar.accent }}
              />
              <span className="pointer-events-none absolute -bottom-1 -left-1 w-4 h-4 border-b-2 border-l-2 border-[#FF2E54] z-20" />
              <span className="pointer-events-none absolute -bottom-1 -right-1 w-4 h-4 border-b-2 border-r-2 border-[#FF2E54] z-20" />

              <div className="relative bg-[#070811] overflow-hidden">
                <img
                  key={selectedChar.id}
                  src={selectedChar.image}
                  alt={selectedChar.name}
                  className="w-full aspect-[3/4] object-cover group-hover:scale-[1.035] transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#05060C] via-[#05060C]/20 to-transparent" />

                {/* 左侧人物术式封印符条 */}
                <div className="absolute top-3 left-3 px-1.5 py-2.5 bg-[#090A14]/88 border border-[#FF2E54]/60 text-[10px] font-hyrule tracking-[0.26em] text-[#FCA5A5] kimetsu-vertical shadow-[0_4px_14px_rgba(0,0,0,0.85)]">
                  {selectedChar.talisman}
                </div>

                {/* 右上朱红印章 */}
                <div
                  className="absolute top-3 right-3 w-10 h-10 border-2 border-[#DC2626] bg-[#450A0A]/85 flex items-center justify-center font-hyrule text-sm font-black text-[#FCA5A5] tracking-widest rotate-[-6deg] shadow-[0_0_16px_rgba(220,38,38,0.5)]"
                >
                  {selectedChar.gradeStamp}
                </div>

                <div
                  className="absolute bottom-3 left-3 right-3 p-3 bg-[#06070F]/90 border-l-2 border-y border-r border-white/12 backdrop-blur-md space-y-2"
                  style={{ borderLeftColor: selectedChar.accent }}
                >
                  <div className="flex items-center justify-between text-[11px] font-mono-tech">
                    <span className="inline-flex items-center gap-1 font-bold" style={{ color: selectedChar.accent }}>
                      <Eye className="w-3.5 h-3.5" /> {selectedChar.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => triggerCharacterDomain(selectedChar.id)}
                      className="px-2 py-0.5 rounded text-[10px] font-bold text-black transition-transform hover:scale-105"
                      style={{ backgroundColor: selectedChar.accent }}
                    >
                      展开·{selectedChar.domainName}
                    </button>
                  </div>
                  <div className="text-[11px] text-slate-200 leading-relaxed">
                    {selectedChar.quote}
                  </div>
                </div>
              </div>
            </div>

            {/* 5 大特级人物切换栏（含五条悟/宿傩/秤金次/伏黑惠/乙骨忧太） */}
            <div className="w-full max-w-[366px] flex flex-wrap justify-center gap-1.5">
              {JJK_CHARACTERS.map((char) => {
                const active = char.id === selectedChar.id;
                return (
                  <button
                    key={char.id}
                    type="button"
                    onClick={() => {
                      playTabSwitch();
                      setSelectedCharId(char.id);
                    }}
                    className={`px-2.5 py-1.5 rounded text-xs font-bold border transition-all ${
                      active
                        ? 'text-black shadow-[0_0_18px_rgba(255,255,255,0.22)] -translate-y-0.5'
                        : 'bg-[#0B0C16]/90 border-white/15 text-slate-300 hover:border-white/40 hover:text-white'
                    }`}
                    style={
                      active
                        ? { backgroundColor: char.accent, borderColor: char.accent }
                        : undefined
                    }
                  >
                    {char.shortName}
                    <span className="ml-1 text-[10px] opacity-80">· {char.domainName}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </header>

        {/* ---------- 四大特级术式（核心项目经历） ---------- */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <div className="font-mono-tech text-xs tracking-[0.26em] text-[#38BDF8] uppercase">
                INNATE CURSED TECHNIQUES · 四大核心工程术式
              </div>
              <h2 className="font-hyrule text-2xl sm:text-3xl font-bold text-white mt-1">
                生得术式档案 · 核心项目
              </h2>
            </div>
            <span className="font-mono-tech text-xs text-[#FF6B86] px-2.5 py-1 rounded bg-[#FF2E54]/12 border border-[#FF2E54]/40">
              已黑闪祓除特级咒灵：{exorcisedBosses.length}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {PROJECTS.map((proj, idx) => {
              const meta = JJK_CURSED_ARCS[idx];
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
                  className={`text-left p-4 rounded-lg border transition-all ${
                    active
                      ? 'bg-[#121629] border-[#38BDF8] shadow-[0_0_24px_rgba(56,189,248,0.28)] -translate-y-0.5'
                      : 'bg-[#0B0C14]/88 border-white/12 hover:border-[#A855F7]/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span
                      className="font-mono-tech text-[10px] font-bold px-2 py-0.5 rounded bg-black/70 border"
                      style={{ color: meta.color, borderColor: `${meta.color}66` }}
                    >
                      {meta.grade}
                    </span>
                    <span className="font-mono-tech text-xs font-bold text-white">
                      {proj.metrics[0].value}
                    </span>
                  </div>
                  <div className="font-bold text-sm text-white">{meta.tech}</div>
                  <div className="text-xs text-slate-300 mt-1 line-clamp-1">
                    {proj.title.replace('Insta360 ', '')}
                  </div>
                  <div className="text-[11px] font-mono-tech text-slate-400 mt-1.5">
                    {proj.role} · {proj.period.split(' ')[0]}
                  </div>
                </button>
              );
            })}
          </div>

          {/* 选中术式详情 */}
          <div className="jjk-panel rounded-xl p-4 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/12 pb-4">
              <div>
                <div className="font-mono-tech text-xs text-[#38BDF8]">
                  {activeProject.code} · {activeProject.role} · {activeProject.period}
                </div>
                <h3 className="text-lg sm:text-2xl font-bold text-white mt-0.5">
                  {activeProject.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 mt-1">{activeProject.tagline}</p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'overview' as const, label: '术式效果', icon: Sparkles },
                  { id: 'arch' as const, label: '六眼架构解析', icon: Layers },
                  { id: 'boss' as const, label: '特级咒灵祓除', icon: Flame },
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
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold border transition-all ${
                        on
                          ? 'bg-[#38BDF8]/20 border-[#38BDF8] text-[#38BDF8]'
                          : 'bg-black/45 border-white/15 text-slate-300 hover:text-white'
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
                    <div key={m.label} className="p-3.5 rounded bg-black/55 border border-[#38BDF8]/30">
                      <div className="font-mono-tech text-xl font-bold text-[#38BDF8]">{m.value}</div>
                      <div className="text-xs text-slate-300 mt-0.5">{m.label}</div>
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {activeProject.highlights.map((h) => (
                    <div key={h.title} className="p-3.5 rounded bg-white/[0.03] border border-white/10">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                        <span className="text-sm font-bold text-white">✦ {h.title}</span>
                        <span className="font-mono-tech text-[10px] px-2 py-0.5 rounded bg-[#A855F7]/20 text-[#D8B4FE] border border-[#A855F7]/40">
                          {h.impact}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">{h.desc}</p>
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
                        className={`text-left p-3 rounded border transition-all ${
                          sel
                            ? 'bg-[#171C36] border-[#38BDF8] shadow-[0_0_16px_rgba(56,189,248,0.28)]'
                            : 'bg-black/50 border-white/12 hover:border-[#A855F7]/60'
                        }`}
                      >
                        <div className="font-mono-tech text-[10px] text-[#38BDF8]">
                          0{i + 1} · {node.layer.toUpperCase()}
                        </div>
                        <div className="font-bold text-sm text-white mt-0.5">{node.label}</div>
                        <div className="text-[11px] text-slate-400 mt-1">{node.sublabel}</div>
                      </button>
                    );
                  })}
                </div>
                <div className="p-4 rounded bg-black/65 border border-[#A855F7]/45 space-y-2.5">
                  <div className="font-bold text-sm text-[#D8B4FE]">
                    ◈ {selectedArch.label}（{selectedArch.sublabel}）
                  </div>
                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                    {selectedArch.detail}
                  </p>
                  <div className="p-3 rounded bg-[#38BDF8]/10 border-l-2 border-[#38BDF8] text-xs sm:text-sm text-[#BAE6FD]">
                    六眼架构权衡：{selectedArch.tradeoff}
                  </div>
                </div>
              </div>
            )}

            {subTab === 'boss' && (
              <div className="space-y-3">
                {activeProject.bossBattles.map((battle, idx) => {
                  const done = exorcisedBosses.includes(battle.title);
                  return (
                    <div key={battle.title} className="p-4 rounded-lg bg-black/55 border border-[#FF2E54]/35 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono-tech text-[11px] px-2 py-0.5 rounded bg-[#FF2E54]/20 text-[#FF6B86] border border-[#FF2E54]/50">
                            特级咒灵 0{idx + 1}
                          </span>
                          <h4 className="font-bold text-sm text-white">{battle.title}</h4>
                          {done && (
                            <span className="font-mono-tech text-[10px] px-2 py-0.5 rounded bg-[#4ADE80]/20 text-[#4ADE80] border border-[#4ADE80]/50">
                              已祓除
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => triggerBlackFlash(battle.title)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#FF2E54] hover:bg-[#FF4D6D] text-white font-bold text-xs shadow-[0_0_14px_rgba(255,46,84,0.45)]"
                        >
                          <Zap className="w-3.5 h-3.5" />
                          <span>黑闪祓除！</span>
                        </button>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                        <div className="p-2.5 rounded bg-white/[0.03] border border-white/10">
                          <div className="font-mono-tech text-[10px] text-[#FF6B86] mb-1">咒灵特征（根因）</div>
                          <p className="text-slate-300 leading-relaxed">{battle.symptom}</p>
                        </div>
                        <div className="p-2.5 rounded bg-white/[0.03] border border-white/10">
                          <div className="font-mono-tech text-[10px] text-[#38BDF8] mb-1">破局术式（解法）</div>
                          <p className="text-slate-300 leading-relaxed">{battle.solution}</p>
                        </div>
                        <div className="p-2.5 rounded bg-[#4ADE80]/[0.06] border border-[#4ADE80]/25">
                          <div className="font-mono-tech text-[10px] text-[#4ADE80] mb-1">祓除战果（收益）</div>
                          <p className="text-emerald-100 leading-relaxed">{battle.result}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* ---------- 技能术式 + 履历与荣誉 ---------- */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 jjk-panel rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-2 font-hyrule text-xl font-bold text-[#38BDF8]">
              <Briefcase className="w-5 h-5" />
              <span>高专档案 · 实战履历与技术术式</span>
            </div>
            <div className="p-3.5 rounded bg-black/50 border border-white/10 space-y-2">
              <div className="flex flex-wrap justify-between gap-2 text-sm font-bold">
                <span className="text-white">{PROFILE.experience.company}</span>
                <span className="font-mono-tech text-xs text-[#38BDF8]">
                  {PROFILE.experience.title} · {PROFILE.experience.period}
                </span>
              </div>
              <ul className="space-y-1.5 text-xs text-slate-300 leading-relaxed">
                {PROFILE.experience.bullets.map((b) => (
                  <li key={b}>✦ {b}</li>
                ))}
              </ul>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {PROFILE.skills.map((g) => (
                <div key={g.category} className="p-3 rounded bg-black/50 border border-white/10">
                  <div className="text-xs font-bold text-[#A855F7] mb-1.5">{g.category}</div>
                  <ul className="space-y-1 text-[11px] text-slate-300">
                    {g.items.map((it) => (
                      <li key={it}>▸ {it}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div className="jjk-panel rounded-xl p-5 space-y-2.5">
              <div className="flex items-center gap-2 font-hyrule text-lg font-bold text-[#38BDF8]">
                <GraduationCap className="w-5 h-5" />
                <span>教育背景</span>
              </div>
              {PROFILE.education.map((edu) => (
                <div key={edu.school} className="flex justify-between gap-2 text-xs sm:text-sm">
                  <span>
                    <strong className="text-white">{edu.school}</strong> · {edu.major}（{edu.degree}）
                  </span>
                  <span className="font-mono-tech text-xs text-slate-400 shrink-0">{edu.period}</span>
                </div>
              ))}
            </div>

            <div className="jjk-panel rounded-xl p-5 space-y-2.5">
              <div className="flex items-center gap-2 font-hyrule text-lg font-bold text-[#FF6B86]">
                <Award className="w-5 h-5" />
                <span>特级荣誉勋章</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {PROFILE.honors.map((h) => (
                  <span
                    key={h}
                    className="text-xs px-2.5 py-1 rounded bg-black/60 border border-[#A855F7]/35 text-slate-200"
                  >
                    ✦ {h}
                  </span>
                ))}
              </div>
            </div>

            <div className="jjk-panel rounded-xl p-5 flex flex-wrap items-center gap-2.5">
              <a
                href={PROFILE.resumePdfUrl}
                download="王卓航_Agent应用开发工程师_简历.pdf"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#38BDF8] text-black font-bold text-xs"
              >
                <Download className="w-4 h-4" />
                <span>下载 PDF 简历</span>
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-white/10 border border-white/15 font-mono-tech text-xs"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#4ADE80]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{PROFILE.email}</span>
              </button>
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 px-3 py-2 rounded bg-white/5 border border-white/15 text-xs"
              >
                <Github className="w-3.5 h-3.5" />
                <span>GitHub</span>
              </a>
              <a
                href={`mailto:${PROFILE.email}`}
                className="inline-flex items-center gap-1 px-3 py-2 rounded bg-white/5 border border-white/15 text-xs"
              >
                <Mail className="w-3.5 h-3.5 text-[#38BDF8]" />
                <span>发邮件</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* ==================== 底部精简核心咒术快捷栏（零冗余、无焦虑倒计时） ==================== */}
      <div className="fixed bottom-3 inset-x-0 z-[70] px-3 flex justify-center pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#080912]/94 border border-[#38BDF8]/40 shadow-[0_12px_36px_rgba(0,0,0,0.78)] backdrop-blur-md max-w-full overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => triggerCharacterDomain(selectedChar.id)}
            className="whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-white font-bold text-xs shrink-0 transition-transform hover:scale-[1.02] cursor-pointer"
            style={{ background: `linear-gradient(135deg, ${selectedChar.accent}, #4C1D95)` }}
          >
            <Orbit className="w-3.5 h-3.5" />
            <span>领域·{selectedChar.domainName}</span>
          </button>
          <button
            type="button"
            onClick={() => triggerBlackFlash()}
            className="whitespace-nowrap inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FF2E54] hover:bg-[#FF4769] text-white font-bold text-xs shrink-0 transition-colors cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>黑闪 [B]</span>
          </button>
          <button
            type="button"
            onClick={triggerHollowPurple}
            className="whitespace-nowrap inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#6B21A8] hover:bg-[#7E22CE] text-[#F3E8FF] border border-[#A855F7]/70 font-bold text-xs shrink-0 transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>虚式茈 [P]</span>
          </button>
        </div>
      </div>

      {/* 顶部悬浮咒术提示 */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            className="fixed top-16 left-1/2 -translate-x-1/2 z-[90] w-[92vw] max-w-lg px-4 py-2.5 rounded-lg bg-[#0D1020]/95 border border-[#38BDF8] text-xs sm:text-sm text-white shadow-[0_0_24px_rgba(56,189,248,0.4)] text-center"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
