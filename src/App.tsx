import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Compass,
  Download,
  FileText,
  Gamepad2,
  Github,
  Mail,
  MessageSquareQuote,
  Sparkles,
  Sword,
} from 'lucide-react';
import { DRAGON_QUOTES, FuseResult, KOROKS, PROFILE, PROJECTS } from './data/profile';
import type { UniverseId } from './components/jjk/JujutsuUniversePage';
import type { FusedCursorMode } from './components/MasterSwordCursor';
import type { ZonaiAbilityId } from './components/ZonaiAbilityWheel';
import type { HyruleEra } from './components/ThreeHyruleHero';
import { WorldErrorBoundary } from './components/WorldErrorBoundary';
import { BgmButton } from './components/BgmButton';
import { animeBgm } from './utils/bgm';
import { playShrineDiscover, playTabSwitch } from './utils/sound';

// 按次元与功能模块动态分包：首屏仅加载默认 JOJO 主页，点击对应入口再按需拉取其他世界与 3D 引擎
const JoJoUniversePage = lazy(() =>
  import('./components/jojo/JoJoUniversePage').then((m) => ({ default: m.JoJoUniversePage }))
);
const QuickResumeView = lazy(() =>
  import('./components/QuickResumeView').then((m) => ({ default: m.QuickResumeView }))
);
const DimensionPortal = lazy(() =>
  import('./components/DimensionPortal').then((m) => ({ default: m.DimensionPortal }))
);
const JujutsuUniversePage = lazy(() =>
  import('./components/jjk/JujutsuUniversePage').then((m) => ({ default: m.JujutsuUniversePage }))
);
const KimetsuUniversePage = lazy(() =>
  import('./components/kimetsu/KimetsuUniversePage').then((m) => ({ default: m.KimetsuUniversePage }))
);
const HyruleBackground = lazy(() =>
  import('./components/HyruleBackground').then((m) => ({ default: m.HyruleBackground }))
);
const MasterSwordCursor = lazy(() =>
  import('./components/MasterSwordCursor').then((m) => ({ default: m.MasterSwordCursor }))
);
const HyruleOpeningCinematic = lazy(() =>
  import('./components/HyruleOpeningCinematic').then((m) => ({ default: m.HyruleOpeningCinematic }))
);
const BloodMoonOverlay = lazy(() =>
  import('./components/BloodMoonOverlay').then((m) => ({ default: m.BloodMoonOverlay }))
);
const ZonaiAbilityWheel = lazy(() =>
  import('./components/ZonaiAbilityWheel').then((m) => ({ default: m.ZonaiAbilityWheel }))
);
const ZonaiAbilityEffects = lazy(() =>
  import('./components/ZonaiAbilityEffects').then((m) => ({ default: m.ZonaiAbilityEffects }))
);
const SageInterviewModal = lazy(() =>
  import('./components/SageInterviewModal').then((m) => ({ default: m.SageInterviewModal }))
);
const ThreeHyruleHero = lazy(() =>
  import('./components/ThreeHyruleHero').then((m) => ({ default: m.ThreeHyruleHero }))
);
const HyruleHud = lazy(() =>
  import('./components/HyruleHud').then((m) => ({ default: m.HyruleHud }))
);
const SwitchShowcase = lazy(() =>
  import('./components/SwitchShowcase').then((m) => ({ default: m.SwitchShowcase }))
);
const InventoryFuseLab = lazy(() =>
  import('./components/InventoryFuseLab').then((m) => ({ default: m.InventoryFuseLab }))
);
const HerosPathTimeline = lazy(() =>
  import('./components/HerosPathTimeline').then((m) => ({ default: m.HerosPathTimeline }))
);
const GoddessStatue = lazy(() =>
  import('./components/GoddessStatue').then((m) => ({ default: m.GoddessStatue }))
);
const BlogSection = lazy(() =>
  import('./components/BlogSection').then((m) => ({ default: m.BlogSection }))
);
const KorokSpot = lazy(() =>
  import('./components/KorokSpot').then((m) => ({ default: m.KorokSpot }))
);
const AgentCloneChat = lazy(() =>
  import('./components/AgentCloneChat').then((m) => ({ default: m.AgentCloneChat }))
);

const WorldLoadingFallback = ({ label = '正在展开次元画卷…' }: { label?: string }) => (
  <div className="min-h-screen flex flex-col items-center justify-center bg-[#F4ECD8] text-[#1A1310] gap-3 px-6">
    <div className="w-10 h-10 bg-[#FFD23F] border-2 border-[#1A1310] shadow-[4px_4px_0_#E62958] flex items-center justify-center font-jojo text-xl font-black animate-pulse">
      W
    </div>
    <div className="text-xs font-mono-tech font-bold tracking-widest uppercase text-[#5C4B40]">
      {label}
    </div>
  </div>
);

const TOTAL_ACHIEVEMENTS = 7;

type RouteView = UniverseId | 'resume';

const WORLD_TRANSITION_META: Record<
  RouteView,
  { label: string; sub: string; accent: string; bg: string }
> = {
  portal: { label: '五界选择门', sub: 'DIMENSION PORTAL', accent: '#E5C37A', bg: '#0B0C14' },
  zelda: { label: '塞尔达 · 王国之泪', sub: 'HYRULE SKY ISLANDS', accent: '#4FE3B5', bg: '#0E1513' },
  jojo: { label: 'JOJO · 奇妙冒险', sub: 'ARAKI PAPER STANDEE', accent: '#FFD23F', bg: '#1B1124' },
  jjk: { label: '咒术回战 · 涉谷事变', sub: 'DOMAIN EXPANSION', accent: '#38BDF8', bg: '#080B18' },
  kimetsu: { label: '鬼灭之刃 · 无限城', sub: 'INFINITY CASTLE ARC', accent: '#F97316', bg: '#160B07' },
  resume: { label: '现实世界 · 便签墙简历', sub: 'PINBOARD RESUME', accent: '#D97706', bg: '#F4EFE6' },
};

function parseRouteFromHash(): RouteView | null {
  if (typeof window === 'undefined') return null;
  const h = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  if (h === 'zelda' || h === 'jojo' || h === 'jjk' || h === 'kimetsu' || h === 'resume' || h === 'portal') {
    return h;
  }
  return null;
}

export function App() {
  // 默认直接进入清晰的「JOJO 纸立绘主主页」（不再被四扇门拦路，一眼看清王卓航的个人简历）
  const initialRoute = parseRouteFromHash() ?? 'jojo';
  const [universe, setUniverse] = useState<UniverseId>(
    initialRoute === 'resume' ? 'jojo' : initialRoute
  );
  const [showOpening, setShowOpening] = useState(false);
  const [minimalMode, setMinimalMode] = useState(initialRoute === 'resume');
  const [transitionTarget, setTransitionTarget] = useState<RouteView | null>(null);
  const [autoPlayIntroMap, setAutoPlayIntroMap] = useState<Record<string, boolean>>({});
  const visitedWorldsRef = useRef<Set<string>>(
    new Set(initialRoute !== 'portal' && initialRoute !== 'resume' ? [initialRoute] : [])
  );
  const transitionTimersRef = useRef<number[]>([]);
  const [era, setEra] = useState<HyruleEra>('totk');
  const [swordEnabled, setSwordEnabled] = useState(true);

  // 佐纳乌能力状态（究极手真实隔空抓取 / 通天术穿岩隧道 / 倒转乾坤时光倒流 / 余料附魔光标 / 血月过场）
  const [ultrahandOn, setUltrahandOn] = useState(false);
  const [bloodMoonOn, setBloodMoonOn] = useState(false);
  const [sageOpen, setSageOpen] = useState(false);
  const [ascendTrigger, setAscendTrigger] = useState(0);
  const [recallTrigger, setRecallTrigger] = useState(0);
  const [recallActive, setRecallActive] = useState(false);
  const [fusedCursorMode, setFusedCursorMode] = useState<FusedCursorMode>('none');

  // 游戏化探索状态（红心 / 精力轮 / 呀哈哈 / 卢比 / 成就）
  const [heartsFilled, setHeartsFilled] = useState(3);
  const [stamina, setStamina] = useState(100);
  const [swordPulled, setSwordPulled] = useState(false);
  const [foundKoroks, setFoundKoroks] = useState<number[]>([]);
  const [visitedCartridges, setVisitedCartridges] = useState<string[]>([PROJECTS[0].id]);
  const [dragonIndex, setDragonIndex] = useState(0);
  const [rupees, setRupees] = useState(20);
  const [achievements, setAchievements] = useState<string[]>([]);
  const [toast, setToast] = useState<{ speaker: string; body: string } | null>(null);

  const lastScrollYRef = useRef(0);
  const lastScrollTimeRef = useRef(0);

  const bonusHearts = foundKoroks.length === KOROKS.length ? 2 : 0;

  const showToast = useCallback((speaker: string, body: string, duration = 4800) => {
    setToast({ speaker, body });
    window.clearTimeout(
      (window as unknown as { __hyruleToastTimer?: number }).__hyruleToastTimer
    );
    (window as unknown as { __hyruleToastTimer?: number }).__hyruleToastTimer =
      window.setTimeout(() => setToast(null), duration);
  }, []);

  const unlockAchievement = useCallback((id: string, rewardRupees: number) => {
    setAchievements((prev) => {
      if (prev.includes(id)) return prev;
      setRupees((r) => r + rewardRupees);
      return [...prev, id];
    });
  }, []);

  const drainStamina = useCallback((amount: number) => {
    setStamina((prev) => Math.max(4, prev - amount));
  }, []);

  // 快速滚动消耗精力，停下后平滑恢复至 100%
  useEffect(() => {
    if (minimalMode || showOpening) return;

    const onScroll = () => {
      const now = performance.now();
      const dy = Math.abs(window.scrollY - lastScrollYRef.current);
      const dt = Math.max(16, now - lastScrollTimeRef.current);
      lastScrollYRef.current = window.scrollY;
      lastScrollTimeRef.current = now;

      const speed = dy / dt;
      if (speed > 1.2) {
        setStamina((s) => Math.max(12, s - Math.min(8, speed * 2.4)));
      }
    };

    const regenTimer = window.setInterval(() => {
      setStamina((s) => (s < 100 ? Math.min(100, s + 3.5) : 100));
    }, 90);

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.clearInterval(regenTimer);
    };
  }, [minimalMode, showOpening]);

  const toggleEra = () => {
    playTabSwitch();
    const next: HyruleEra = era === 'totk' ? 'botw' : 'totk';
    setEra(next);
    showToast(
      next === 'totk' ? '普尔亚平板 · 王国之泪模式' : '希卡之石 · 旷野之息模式',
      next === 'totk'
        ? '已切换至《王国之泪》大空岛晨曦 × 佐纳乌翠绿金光主题！'
        : '已切换至《旷野之息》海拉鲁平原暮空 × 希卡电光蓝主题！',
      3200
    );
  };

  const handlePullSword = () => {
    setSwordPulled(true);
    unlockAchievement('master-sword', 100);
    showToast(
      '✦ 成就解锁：拔出退魔之剑（+100 卢比）',
      '大师剑已在 3D 时之石座觉醒！正如云端 Agent 架构——越是复杂的高并发试炼，越需要锋利可靠的底座。',
      5600
    );
  };

  const handleDragonClick = () => {
    const quote = DRAGON_QUOTES[dragonIndex % DRAGON_QUOTES.length];
    setDragonIndex((i) => i + 1);
    unlockAchievement('light-dragon', 50);
    showToast('✦ 拾取「白龙之鳞」（+50 卢比）', quote, 5400);
  };

  const handleCartridgeInsert = (id: string) => {
    setVisitedCartridges((prev) => {
      const next = prev.includes(id) ? prev : [...prev, id];
      if (next.length === PROJECTS.length && !achievements.includes('all-cartridges')) {
        unlockAchievement('all-cartridges', 80);
        showToast(
          '✦ 成就解锁：卡带收藏家（+80 卢比）',
          '已完整体验王卓航全部 4 张核心工程项目卡带！欢迎进一步展开交互架构蓝图与 Boss 排障录。',
          5200
        );
      }
      return next;
    });
  };

  const handleFuseSuccess = (res: FuseResult) => {
    unlockAchievement('zonai-fuse', res.isSecret ? 120 : 60);
    // 真正把余料形态附魔到大师剑光标上！
    const nextCursor: FusedCursorMode = res.isSecret
      ? 'dragon-horn'
      : res.title.includes('MCP') || res.title.includes('SDLC')
      ? 'zonai-gear'
      : 'star-crystal';
    setFusedCursorMode(nextCursor);
    setSwordEnabled(true);

    if (res.isSecret) {
      playShrineDiscover();
      showToast(
        '✦ 神级余料附魔成功！（+120 卢比）',
        `大师剑鼠标光标已焊上「白龙金角」：现在点击页面任意处都可释放双倍金绿十字剑气斩！`,
        5800
      );
    } else {
      showToast(
        '✦ 余料已附魔至大师剑光标！',
        `已融合【${res.title}】，快点击屏幕空白处试试进化后的专属剑气特效！`,
        4800
      );
    }
  };

  const handleKorokFind = (id: number, trivia: string) => {
    const isNew = !foundKoroks.includes(id);
    const nextList = isNew ? [...foundKoroks, id] : foundKoroks;
    if (isNew) {
      setFoundKoroks(nextList);
      setRupees((r) => r + 20);
    }

    if (isNew && nextList.length === KOROKS.length) {
      unlockAchievement('all-koroks', 150);
      showToast(
        `🌿 呀哈哈全收集达成！（${nextList.length}/${KOROKS.length} · +2 金色临时心）`,
        '解锁成就【海拉鲁金牌面试官】！欢迎点击海利亚女神像带走脱敏 PDF 简历，聊聊云端 Agent 架构~',
        6200
      );
    } else {
      showToast(
        `🌿 呀哈哈！被你发现了！（${nextList.length}/${KOROKS.length}）`,
        trivia,
        5200
      );
    }
  };

  const handlePraySuccess = () => {
    unlockAchievement('goddess-pray', 50);
    [4, 5].forEach((count, idx) => {
      window.setTimeout(() => {
        setHeartsFilled((h) => Math.max(h, count));
      }, (idx + 1) * 220);
    });
    setStamina(100);
  };

  // 佐纳乌能力轮盘 6 大能力处理器（全部真实物理/视觉演出！）
  const handleTriggerAbility = (ability: ZonaiAbilityId) => {
    if (ability === 'ascend') {
      setAscendTrigger((n) => n + 1);
    } else if (ability === 'ultrahand') {
      setUltrahandOn((prev) => {
        const next = !prev;
        showToast(
          next ? '✦ 究极手（ULTRAHAND）已启动！' : '究极手已关闭',
          next
            ? '现在直接按住页面上任意石碑/卡片就能发射翠绿牵引光束隔空满屏拖拽，拖拽时按 [Q]/[E] 可旋转，按 [R] 或发动「倒转乾坤」可全部飞回原位！'
            : '已收起佐纳乌牵引光束。',
          5200
        );
        return next;
      });
    } else if (ability === 'fuse') {
      // 轮盘点击余料建造：立刻循环切换附魔大师剑光标并滚至实验室！
      setSwordEnabled(true);
      const order: Exclude<FusedCursorMode, 'none'>[] = ['dragon-horn', 'zonai-gear', 'star-crystal'];
      const curIdx = fusedCursorMode === 'none' ? -1 : order.indexOf(fusedCursorMode);
      const nextMode = order[(curIdx + 1) % order.length];
      setFusedCursorMode(nextMode);
      const labelMap: Record<Exclude<FusedCursorMode, 'none'>, string> = {
        'dragon-horn': '白龙金角光刃（点击释放双倍金绿十字剑气斩！）',
        'zonai-gear': '佐纳乌翡翠齿轮刃（点击爆裂翡翠符文环！）',
        'star-crystal': '希卡星辰晶核（点击绽放三路星芒脉冲！）',
      };
      showToast(
        '✦ 余料建造（FUSE）· 大师剑光标已进化！',
        `剑尖已实时附魔「${labelMap[nextMode]}」快在屏幕上点几下试试挥砍手感！`,
        5400
      );
    } else if (ability === 'recall') {
      setRecallTrigger((n) => n + 1);
    } else if (ability === 'sage') {
      setSageOpen(true);
    } else if (ability === 'bloodmoon') {
      setBloodMoonOn((prev) => {
        const next = !prev;
        if (next) {
          unlockAchievement('blood-moon', 90);
          showToast(
            '☾ 血月降临 · 成就解锁（+90 卢比）',
            '「注意……血月再次升起……高并发流量与 P0 故障正在复活……」但王卓航的三地零 P0 架构与 ATP 巡检已全线就位！',
            6200
          );
        } else {
          showToast('✦ 血月已净化', '海拉鲁天空重新放晴，愿圣光与零 P0 架构常伴！', 3200);
        }
        return next;
      });
    }
  };

  const handleAscendComplete = useCallback(() => {
    showToast('✦ 通天术破顶成功！', '已穿过 3D 佐纳乌翠绿岩层隧道跃出初始空岛之巅！', 3800);
  }, [showToast]);

  const handleRecallComplete = useCallback(
    (rewoundPanels: number) => {
      showToast(
        '✦ 倒转乾坤（RECALL）回溯完成',
        rewoundPanels > 0
          ? `时光已倒流！你之前用究极手拖乱的 ${rewoundPanels} 块石碑与浏览视角已全部沿原路自动飞回原位！`
          : '已倒放你的最近浏览轨迹！（小技巧：先用「究极手」把卡片拖乱，再用「倒转乾坤」看它们集体时光倒流飞回原位！）',
        5400
      );
    },
    [showToast]
  );

  const eraAccent = bloodMoonOn ? '#FF3B5C' : era === 'totk' ? '#4FE3B5' : '#3CD3FC';

  // 同步当前所在次元到 URL Hash（避免浏览器刷新、热更新或手势误触把用户弹回主界面）
  const syncHash = useCallback((route: RouteView) => {
    const targetHash = route === 'portal' ? '#/portal' : `#/${route}`;
    if (window.location.hash !== targetHash) {
      window.history.replaceState(null, '', targetHash);
    }
  }, []);

  // 监听显式 #/<world> 路由变化（严格忽略页面内锚点如 #projects，绝不误跳转）
  useEffect(() => {
    const onHashChange = () => {
      if (!window.location.hash.startsWith('#/')) return;
      const parsed = parseRouteFromHash();
      if (!parsed) return;
      if (parsed === 'resume') {
        setMinimalMode(true);
      } else {
        setMinimalMode(false);
        setUniverse(parsed);
        setShowOpening(false);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // 离开塞尔达世界时立刻恢复系统鼠标，防止大师剑隐藏样式残留到其他次元
  useEffect(() => {
    if (universe !== 'zelda' || minimalMode) {
      document.body.classList.remove('master-sword-active');
    }
  }, [universe, minimalMode]);

  // 自动同步每个动漫主页的专属经典风格 BGM（专业简历与总览门自动静默，不打扰严肃阅读）
  useEffect(() => {
    if (minimalMode || universe === 'portal') {
      animeBgm.setWorld('none');
    } else {
      animeBgm.setWorld(universe);
    }
  }, [universe, minimalMode]);

  useEffect(() => {
    return () => {
      transitionTimersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  // 丝滑跨界跃迁引擎：0.36s 柔和次元光幕衔接 + 仅首次进入某动漫世界时播放完整剧场入场（再次切换秒开不卡顿！）
  const navigateTo = useCallback(
    (target: RouteView, forceReplayIntro = false) => {
      const currentRoute: RouteView = minimalMode ? 'resume' : universe;
      if (target === currentRoute && !forceReplayIntro) return;

      playTabSwitch();
      transitionTimersRef.current.forEach((id) => window.clearTimeout(id));
      transitionTimersRef.current = [];

      const isAnimeWorld =
        target === 'zelda' || target === 'jojo' || target === 'jjk' || target === 'kimetsu';
      const shouldPlayIntro =
        isAnimeWorld && (forceReplayIntro || !visitedWorldsRef.current.has(target));
      if (isAnimeWorld) {
        visitedWorldsRef.current.add(target);
      }

      // 首次进场本身自带全屏剧场动画时，直接平滑切入不叠双层幕布；再次互切时播放 0.36s 丝滑次元光幕过渡
      if (shouldPlayIntro) {
        setTransitionTarget(null);
        if (target === 'zelda') {
          setMinimalMode(false);
          setUniverse('zelda');
          setShowOpening(true);
        } else {
          setAutoPlayIntroMap((prev) => ({ ...prev, [target]: true }));
          setMinimalMode(false);
          setUniverse(target as UniverseId);
          setShowOpening(false);
        }
        syncHash(target);
        window.scrollTo({ top: 0 });
        return;
      }

      setTransitionTarget(target);
      const tSwap = window.setTimeout(() => {
        if (target === 'resume') {
          setMinimalMode(true);
          setShowOpening(false);
        } else {
          if (isAnimeWorld) {
            setAutoPlayIntroMap((prev) => ({ ...prev, [target]: false }));
          }
          setMinimalMode(false);
          setUniverse(target);
          setShowOpening(false);
        }
        syncHash(target);
        window.scrollTo({ top: 0 });
      }, 150);

      const tDone = window.setTimeout(() => {
        setTransitionTarget(null);
      }, 380);

      transitionTimersRef.current = [tSwap, tDone];
    },
    [minimalMode, universe, syncHash]
  );

  const handleSwitchUniverse = useCallback(
    (next: UniverseId) => {
      navigateTo(next);
    },
    [navigateTo]
  );

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  // 跨界平滑光幕组件（所有世界共享，杜绝闪黑卡顿）
  const transitionCurtain = (
    <AnimatePresence>
      {transitionTarget && (
        <motion.div
          key={`curtain-${transitionTarget}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16, ease: 'easeInOut' }}
          className="fixed inset-0 z-[320] flex flex-col items-center justify-center pointer-events-auto"
          style={{
            backgroundColor: WORLD_TRANSITION_META[transitionTarget].bg,
          }}
        >
          <motion.div
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 1.04, opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="text-center space-y-2 px-6"
          >
            <div
              className="font-mono-tech text-[11px] tracking-[0.35em] font-bold uppercase"
              style={{ color: WORLD_TRANSITION_META[transitionTarget].accent }}
            >
              {WORLD_TRANSITION_META[transitionTarget].sub}
            </div>
            <div
              className={`font-hyrule text-2xl sm:text-3xl font-bold tracking-wider ${
                transitionTarget === 'resume' ? 'text-stone-900' : 'text-white'
              }`}
            >
              {WORLD_TRANSITION_META[transitionTarget].label}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  // 0) 旗舰专业技术简历（默认便签墙 + 可选极简精读版）
  if (minimalMode) {
    return (
      <>
        {transitionCurtain}
        <WorldErrorBoundary
          worldName="专业技术简历"
          onResetToPortal={() => navigateTo('jojo')}
        >
          <Suspense fallback={<WorldLoadingFallback label="正在加载专业简历…" />}>
            <QuickResumeView
              onBackToMain={() => navigateTo('jojo')}
              onSwitchUniverse={(target) => navigateTo(target, target !== 'jojo')}
            />
          </Suspense>
        </WorldErrorBoundary>
      </>
    );
  }

  // 1) 五界彩蛋总览门（保留供好奇访客从彩蛋菜单进入）
  if (universe === 'portal') {
    return (
      <>
        {transitionCurtain}
        <Suspense fallback={<WorldLoadingFallback label="正在开启五界传送门…" />}>
          <DimensionPortal
            onSelectUniverse={(target) => navigateTo(target, target !== 'jojo')}
            onSelectMinimal={() => navigateTo('resume')}
          />
        </Suspense>
      </>
    );
  }

  // 2) JOJO 纸立绘旗舰主版（默认打开即此主页面）
  if (universe === 'jojo') {
    return (
      <>
        {transitionCurtain}
        <WorldErrorBoundary
          worldName="JOJO 纸立绘主主页"
          onResetToPortal={() => navigateTo('resume')}
        >
          <Suspense fallback={<WorldLoadingFallback label="正在加载 JOJO 主主页…" />}>
            <JoJoUniversePage
              autoPlayIntro={autoPlayIntroMap.jojo ?? false}
              onSwitchUniverse={(target) => navigateTo(target, target !== 'portal' && target !== 'jojo')}
              onSwitchToMinimal={() => navigateTo('resume')}
            />
          </Suspense>
        </WorldErrorBoundary>
      </>
    );
  }

  // 3) 咒术回战彩蛋次元
  if (universe === 'jjk') {
    return (
      <>
        {transitionCurtain}
        <WorldErrorBoundary
          worldName="咒术回战 · 涉谷彩蛋"
          onResetToPortal={() => navigateTo('jojo')}
        >
          <Suspense fallback={<WorldLoadingFallback label="正在展开涉谷领域…" />}>
            <JujutsuUniversePage
              autoPlayIntro={autoPlayIntroMap.jjk ?? false}
              onSwitchUniverse={handleSwitchUniverse}
              onSwitchToMinimal={() => navigateTo('resume')}
            />
          </Suspense>
        </WorldErrorBoundary>
      </>
    );
  }

  // 4) 鬼灭之刃彩蛋次元
  if (universe === 'kimetsu') {
    return (
      <>
        {transitionCurtain}
        <WorldErrorBoundary
          worldName="鬼灭之刃 · 无限城彩蛋"
          onResetToPortal={() => navigateTo('jojo')}
        >
          <Suspense fallback={<WorldLoadingFallback label="正在坠入无限城…" />}>
            <KimetsuUniversePage
              autoPlayIntro={autoPlayIntroMap.kimetsu ?? false}
              onSwitchUniverse={handleSwitchUniverse}
              onSwitchToMinimal={() => navigateTo('resume')}
            />
          </Suspense>
        </WorldErrorBoundary>
      </>
    );
  }

  return (
    <WorldErrorBoundary
      worldName="塞尔达 · 海拉鲁彩蛋"
      onResetToPortal={() => navigateTo('jojo')}
    >
    {transitionCurtain}
    <Suspense fallback={<WorldLoadingFallback label="正在传送至海拉鲁初始空岛…" />}>
    <div
      data-era={era}
      data-ultrahand={ultrahandOn ? 'true' : 'false'}
      data-bloodmoon={bloodMoonOn ? 'true' : 'false'}
      data-recall={recallActive ? 'true' : 'false'}
      className="min-h-screen relative text-[#E9E1D1]"
    >
      {/* 0. 全屏电影级空岛俯冲开场序幕 */}
      <HyruleOpeningCinematic
        visible={showOpening && !minimalMode}
        onEnterHyrule={() => {
          setShowOpening(false);
          showToast(
            '✦ 欢迎降临初始空岛',
            '提示：右下角有「希卡感应器」探测 5 只隐藏呀哈哈，左下角按 [L] 键可随时呼出《王国之泪》佐纳乌能力轮盘（内含血月彩蛋 & 贤者面试问答）！',
            6000
          );
        }}
        onEnterMinimal={() => {
          setShowOpening(false);
          navigateTo('resume');
        }}
      />

      {/* 背景：王国之泪大空岛晨曦 ⇄ 旷野之息海拉鲁暮空原画全景 */}
      <HyruleBackground minimalMode={minimalMode} era={era} />

      {/* 四次元人设 AI 简历分身（海拉鲁云端贤者 RAG） */}
      {!minimalMode && <AgentCloneChat world="zelda" />}

      {/* 血月降临全屏猩红瘴气彩蛋层 */}
      {!minimalMode && (
        <BloodMoonOverlay
          active={bloodMoonOn}
          onPurify={() => handleTriggerAbility('bloodmoon')}
        />
      )}

      {/* 真实可玩三大佐纳乌引擎：究极手隔空拖拽光束 + 通天术 3D 穿岩隧道 + 倒转乾坤时光倒流 */}
      {!minimalMode && (
        <ZonaiAbilityEffects
          ultrahandOn={ultrahandOn}
          onExitUltrahand={() => setUltrahandOn(false)}
          ascendTrigger={ascendTrigger}
          onAscendComplete={handleAscendComplete}
          recallTrigger={recallTrigger}
          onRecallStateChange={setRecallActive}
          onRecallComplete={handleRecallComplete}
        />
      )}

      {/* 前景：大师剑光标（支持余料建造实时进化附魔！） + 全屏点击剑气/佐纳乌粒子 */}
      <MasterSwordCursor
        enabled={swordEnabled}
        minimalMode={minimalMode}
        fusedMode={fusedCursorMode}
      />

      {/* 正宗游戏内 HUD（左上红心与精力轮 + 右下三层小地图与希卡感应器） */}
      {!minimalMode && !showOpening && (
        <HyruleHud
          era={era}
          heartsFilled={heartsFilled}
          bonusHearts={bonusHearts}
          stamina={stamina}
          foundKoroks={foundKoroks}
          rupees={rupees}
          achievementCount={achievements.length}
          totalAchievements={TOTAL_ACHIEVEMENTS}
        />
      )}

      {/* 左下角《王国之泪》佐纳乌能力轮盘 [L] */}
      {!minimalMode && !showOpening && (
        <ZonaiAbilityWheel
          ultrahandOn={ultrahandOn}
          bloodMoonOn={bloodMoonOn}
          onTriggerAbility={handleTriggerAbility}
          onReplayOpening={() => {
            window.scrollTo({ top: 0 });
            setShowOpening(true);
          }}
        />
      )}

      {/* 贤者王卓航 RPG 面试问答对话框 */}
      <SageInterviewModal open={sageOpen} onClose={() => setSageOpen(false)} />

      {/* ==================== 顶部常驻普尔亚平板导航栏 ==================== */}
      <nav className="sticky top-0 z-50 backdrop-blur-md bg-[#12110E]/90 border-b border-[#E2DED3]/22">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => navigateTo('jojo')}
              title="返回 JOJO 主主页"
              className="inline-flex items-center gap-1.5 px-2.5 h-8 rounded-[3px] bg-black/75 border font-hyrule text-xs font-bold text-[#FFE465] shrink-0 hover:bg-[#FFE465] hover:text-black transition-colors cursor-pointer"
              style={{ borderColor: eraAccent }}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>返回主页</span>
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('top')}
              className="font-semibold italic text-sm text-[#E9E1D1] truncate hover:text-[#FFE465] transition-colors"
            >
              {PROFILE.name}
              <span className="hidden sm:inline text-[#E9E1D1]/65 font-normal ml-1">
                （{PROFILE.englishName}）
              </span>
            </button>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* 其他彩蛋世界快切 */}
            <div className="hidden lg:flex items-center gap-1 bg-black/55 p-1 rounded-[3px] border border-[#E2DED3]/20 text-[11px]">
              <button
                type="button"
                onClick={() => handleSwitchUniverse('kimetsu')}
                className="px-2 py-0.5 rounded-[2px] hover:bg-[#F97316]/20 text-[#F97316] font-bold cursor-pointer"
              >
                鬼灭
              </button>
              <button
                type="button"
                onClick={() => handleSwitchUniverse('jjk')}
                className="px-2 py-0.5 rounded-[2px] hover:bg-[#38BDF8]/20 text-[#38BDF8] font-bold cursor-pointer"
              >
                咒术
              </button>
            </div>

            {/* 贤者面试问答快捷入口 */}
            <button
              type="button"
              onClick={() => {
                playTabSwitch();
                setSageOpen(true);
              }}
              className="hidden md:inline-flex hyrule-btn px-2.5 py-1.5 text-xs"
              title="以塞尔达 RPG 对话框向王卓航发起技术面试快问快答"
            >
              <MessageSquareQuote className="w-3.5 h-3.5 text-[#FFE465]" />
              <span>贤者问答</span>
            </button>

            {/* 王国之泪 / 旷野之息双时代一键切换 */}
            <button
              type="button"
              onClick={toggleEra}
              className="hyrule-btn px-2.5 py-1.5 text-xs"
              title="一键切换《王国之泪》普尔亚平板 /《旷野之息》希卡之石主题"
            >
              <Compass className="w-3.5 h-3.5" style={{ color: eraAccent }} />
              <span className="hidden xl:inline">
                {era === 'totk' ? '王国之泪' : '旷野之息'}
              </span>
              <span className="xl:hidden">{era === 'totk' ? '王泪' : '旷野'}</span>
            </button>

            {/* 大师剑光标开关 */}
            <button
              type="button"
              onClick={() => setSwordEnabled((s) => !s)}
              className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[3px] text-xs italic border transition-colors ${
                swordEnabled
                  ? 'bg-[#FFE465]/14 border-[#FFE465]/65 text-[#FFE465]'
                  : 'bg-black/50 border-[#E2DED3]/20 text-[#E9E1D1]/65'
              }`}
              title="切换大师剑鼠标指针"
            >
              <Sword className="w-3.5 h-3.5" />
              <span>大师剑</span>
            </button>

            {/* 塞尔达空岛钢琴 BGM 开关 */}
            <BgmButton world="zelda" variant="zelda" />

            {/* 最顶层一键下载 PDF */}
            <a
              href={PROFILE.resumePdfUrl}
              download="王卓航_Agent应用开发工程师_简历.pdf"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[3px] bg-[#FFE465] hover:bg-white text-black font-bold text-xs transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">下载 PDF</span>
            </a>

            {/* 一键切换专业技术简历 */}
            <button
              type="button"
              onClick={() => navigateTo('resume')}
              className="hyrule-btn hyrule-btn-gold px-3 py-1.5 text-xs cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-[#FFE465]" />
              <span>专业简历</span>
            </button>
          </div>
        </div>
      </nav>

      {/* ==================== 极简速览模式 vs 海拉鲁交互模式 ==================== */}
      {minimalMode ? (
        <QuickResumeView />
      ) : (
        <main id="top" className="relative z-10">
          {/* ==================== HERO 首屏（左：冒险石碑 · 右：无边框全融 3D 大师剑与白龙） ==================== */}
          <header className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 sm:pt-14 pb-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              {/* 左侧信息区 */}
              <div className="lg:col-span-6">
                <div className="flex flex-wrap items-center gap-2.5 mb-4">
                  <span
                    className="hyrule-chip px-3 py-1 font-mono-tech text-[11px]"
                    style={{ color: eraAccent }}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      {era === 'totk' ? 'PURAH PAD LOG' : 'SHEIKAH SLATE LOG'} · {PROFILE.role}
                    </span>
                  </span>
                  <span className="hyrule-chip px-2.5 py-1 font-mono-tech text-[11px] text-[#E9E1D1]/80">
                    {PROFILE.location}
                  </span>
                  {/* 呀哈哈 #1：空岛风车 */}
                  <KorokSpot
                    korokId={1}
                    found={foundKoroks.includes(1)}
                    onFind={handleKorokFind}
                    variant="pinwheel"
                  />
                </div>

                {/* 统一规整的海拉鲁主石碑档案卡（对齐 JOJO 清晰卡片层次） */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45 }}
                  className="hyrule-panel p-5 sm:p-6 space-y-3"
                >
                  <h1 className="font-hyrule text-3xl sm:text-5xl font-bold tracking-tight text-[#F5EFE2] leading-tight">
                    {PROFILE.name}
                    <span className="block sm:inline text-xl sm:text-3xl font-medium text-[#FFE465] sm:ml-2 mt-1 sm:mt-0">
                      （{PROFILE.englishName}）
                    </span>
                  </h1>
                  <div className="h-px bg-gradient-to-r from-[#FFE465]/40 via-[#E2DED3]/15 to-transparent" />
                  <p className="text-sm sm:text-base italic font-medium text-[#FFE465]">
                    「{PROFILE.slogan}」
                  </p>
                  <p className="text-xs sm:text-sm text-[#E9E1D1]/90 leading-relaxed">
                    {PROFILE.summary}
                  </p>
                </motion.div>

                {/* 4 张正宗双层细线战绩石碑 */}
                <div className="grid grid-cols-2 gap-3 mt-5">
                  {[
                    { val: '1.6–3.5s', label: '多云 microVM 沙箱唤醒 P50', color: '#4FE3B5' },
                    { val: '22 Tools', label: '独立构建无状态 MCP + OAuth 2.1', color: '#FFE465' },
                    { val: '120 → 10m', label: 'ATP 回归提效 · 97.4% 无人值守', color: '#6FD49C' },
                    { val: '99.9%', label: '日均万级 AI 流水线 · 三地零 P0', color: '#3CD3FC' },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="hyrule-panel hyrule-panel-hover p-3.5"
                    >
                      <div
                        className="font-mono-tech text-lg sm:text-xl font-bold"
                        style={{ color: stat.color }}
                      >
                        {stat.val}
                      </div>
                      <div className="text-[11px] sm:text-xs italic text-[#E9E1D1]/75 mt-1">
                        {stat.label}
                      </div>
                    </div>
                  ))}
                </div>

                {/* 首屏操作按钮（采用平滑滚动避免修改 URL Hash） */}
                <div className="flex flex-wrap items-center gap-2.5 mt-6">
                  <button
                    type="button"
                    onClick={() => scrollToSection('projects')}
                    className="hyrule-btn hyrule-btn-gold px-4 py-2.5 text-sm font-semibold"
                  >
                    <Gamepad2 className="w-4 h-4 text-[#FFE465]" />
                    <span>Switch 项目卡带</span>
                    <span className="hyrule-keycap">A</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playTabSwitch();
                      setSageOpen(true);
                    }}
                    className="hyrule-btn hyrule-btn-accent px-4 py-2.5 text-sm"
                  >
                    <MessageSquareQuote className="w-4 h-4" style={{ color: eraAccent }} />
                    <span>向贤者提问</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('sanctuary')}
                    className="hyrule-btn px-3.5 py-2.5 text-sm"
                  >
                    <Download className="w-4 h-4 text-[#FFE465]" />
                    <span>下载简历</span>
                  </button>
                  <a
                    href={PROFILE.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="hyrule-btn px-3.5 py-2.5 text-sm"
                  >
                    <Github className="w-4 h-4" />
                    <span>GitHub</span>
                  </a>
                  <a
                    href={`mailto:${PROFILE.email}`}
                    className="hyrule-btn px-3.5 py-2.5 text-xs font-mono-tech not-italic"
                  >
                    <Mail className="w-4 h-4 text-[#FFE465]" />
                    <span>{PROFILE.email}</span>
                  </a>
                </div>
              </div>

              {/* 右侧：无边框直接悬浮在海拉鲁天空中的 Three.js 3D 大师剑圣坛 & 3D 白龙 */}
              <div className="lg:col-span-6">
                <ThreeHyruleHero
                  era={era}
                  bloodMoon={bloodMoonOn}
                  swordPulled={swordPulled}
                  onPullSword={handlePullSword}
                  onDrainStamina={drainStamina}
                  onDragonClick={handleDragonClick}
                />
              </div>
            </div>
          </header>

          <div className="max-w-6xl mx-auto px-4 sm:px-6 mb-10">
            <div className="hyrule-divider" />
          </div>

          {/* ==================== 王国之泪限定版 SWITCH OLED + 原画卡带项目库 ==================== */}
          <SwitchShowcase
            era={era}
            onCartridgeInsert={handleCartridgeInsert}
            korokSlot={
              <KorokSpot
                korokId={2}
                found={foundKoroks.includes(2)}
                onFind={handleKorokFind}
                variant="leaf"
              />
            }
          />

          {/* ==================== 冒险装备背包 + 佐纳乌余料建造（FUSE）实验室 ==================== */}
          <InventoryFuseLab
            era={era}
            onFuseSuccess={handleFuseSuccess}
            korokSlot={
              <KorokSpot
                korokId={3}
                found={foundKoroks.includes(3)}
                onFind={handleKorokFind}
                variant="stone"
              />
            }
          />

          {/* ==================== 英雄的足迹（Hero's Path）履历轨迹地图 + 荣誉 ==================== */}
          <HerosPathTimeline
            era={era}
            korokSlot={
              <KorokSpot
                korokId={4}
                found={foundKoroks.includes(4)}
                onFind={handleKorokFind}
                variant="sprout"
              />
            }
          />

          {/* ==================== 希卡技术手札 · 博客栏 ==================== */}
          <BlogSection variant="zelda" era={era} />

          {/* ==================== 海利亚女神像原画圣坛 ==================== */}
          <GoddessStatue
            heartsFilled={heartsFilled}
            onPraySuccess={handlePraySuccess}
            onNotify={(body) => showToast('✦ 海利亚女神', body, 4600)}
            korokSlot={
              <KorokSpot
                korokId={5}
                found={foundKoroks.includes(5)}
                onFind={handleKorokFind}
                variant="leaf"
              />
            }
          />

          {/* 页脚声明 */}
          <footer className="relative z-10 border-t border-[#E2DED3]/18 bg-black/55 backdrop-blur-md py-6 text-center text-xs text-[#E9E1D1]/70 px-4">
            <p>
              © {new Date().getFullYear()} {PROFILE.name}（{PROFILE.englishName}） · 个人非商用作品集展示 · 灵感致敬《塞尔达传说：王国之泪 / 旷野之息》与 Nintendo Switch OLED
            </p>
            <p className="mt-1 font-mono-tech text-[11px] text-[#E9E1D1]/50">
              秘籍：按 [L] 呼出佐纳乌能力轮盘体验「究极手透视 / 血月降临 / 贤者面试问答」· 长按拔出 3D 大师剑 · 已体验卡带 {visitedCartridges.length}/{PROJECTS.length}
            </p>
          </footer>
        </main>
      )}

      {/* ==================== 底部经典海拉鲁胶囊形 NPC 对话风 Toast ==================== */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[95] w-[92vw] max-w-xl"
          >
            <div className="inline-block ml-6 -mb-3 relative z-10 px-3 py-0.5 bg-[#141310]/95 border border-[#FFE465]/60 rounded-[3px] text-xs font-semibold italic text-[#FFE465]">
              {toast.speaker}
            </div>
            <div className="hyrule-dialog px-6 py-4 flex items-start justify-between gap-4">
              <p className="text-xs sm:text-sm italic font-medium text-[#E9E1D1] leading-relaxed">
                {toast.body}
              </p>
              <button
                type="button"
                onClick={() => setToast(null)}
                className="text-xs text-[#E9E1D1]/65 hover:text-[#FFE465] shrink-0"
              >
                ✕
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
    </Suspense>
    </WorldErrorBoundary>
  );
}

export default App;
