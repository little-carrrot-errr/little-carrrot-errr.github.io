import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bot, Database, Send, Sparkles, X } from 'lucide-react';
import { PROFILE, PROJECTS } from '../data/profile';
import { playTabSwitch } from '../utils/sound';

export type CloneWorld = 'zelda' | 'jojo' | 'jjk' | 'kimetsu';

interface AgentCloneChatProps {
  world: CloneWorld;
}

interface RagChunk {
  id: string;
  tag: string;
  title: string;
  content: string;
  keywords: string[];
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  hits?: string[];
}

const PERSONAS: Record<
  CloneWorld,
  {
    name: string;
    role: string;
    avatar: string;
    accent: string;
    bg: string;
    greeting: string;
    prefix: string;
    fallback: string;
  }
> = {
  zelda: {
    name: '云端贤者 · AI 分身',
    role: '海拉鲁架构 RAG 知识库',
    avatar: '/art/goddess-statue.webp',
    accent: '#4FE3B5',
    bg: '#0E1917',
    greeting: '旅人啊，我是王卓航的 AI 简历分身。你可以向我自由提问他的多云沙箱、MCP、RAG、ATP 测试平台或 20 万 DAU 后端经历！',
    prefix: '「旅人啊，希卡石板已从知识库检索到真相——」\n',
    fallback: '「石板暂无该词条的直接记录，但你可以问我：microVM 多云沙箱、22 个无状态 MCP 工具、ATP 无人值守测试、三路混合 RAG 或 20 万 DAU 社区调优！」',
  },
  jojo: {
    name: '替身使者 · AI 分身',
    role: 'CLOUD REQUIEM RAG',
    avatar: '/art/jojo-araki-jotaro.webp?v=3',
    accent: '#FFD23F',
    bg: '#180B26',
    greeting: 'やれやれだぜ……想知道王卓航怎么把 AI Agent、MCP 和高并发后端做到三地零 P0？直接发问吧！',
    prefix: '「やれやれだぜ……这个问题正好在我的替身射程之内！」\n',
    fallback: '「你的下一句话是——『快聊聊他的多云 microVM 沙箱、WebSocket 网关或者 MCP OAuth 2.1！』」',
  },
  jjk: {
    name: '五条悟 · 六眼 AI 分身',
    role: '特级咒术架构 RAG',
    avatar: '/art/jjk-sorcerer-standee.webp',
    accent: '#38BDF8',
    bg: '#090C18',
    greeting: '哟～我是六眼视角下的王卓航 AI 简历分身。想拆解他的哪项特级工程术式（沙箱 / 网关 / MCP / RAG / ATP）？尽管问！',
    prefix: '「哎呀，问到点子上了！用六眼帮你透视一下架构细节哦～」\n',
    fallback: '「嗯哼？换个具体点的关键词试试吧～比如：沙箱冷启动、MCP 工具、WebSocket 多副本、ATP 自动化测试、LiteLLM 网关或者社区 P99 调优！」',
  },
  kimetsu: {
    name: '炼狱杏寿郎 · 炎柱分身',
    role: '全集中架构 RAG 书卷',
    avatar: '/art/kn-char-rengoku.webp?v=1',
    accent: '#F97316',
    bg: '#170E18',
    greeting: '唔姆！欢迎来到鬼杀队档案室！关于王卓航的任何项目经历、技术难点与荣誉战绩，尽管热血地向我提问吧！',
    prefix: '「唔姆！这个问题问得非常热血！让我为你全力拆解！」\n',
    fallback: '「唔姆！请再说得具体一些！比如问我关于：多云沙箱、MCP 协议、ATP 测试平台、三路混合 RAG、高并发缓存，或是教育背景与荣誉！」',
  },
};

const QUICK_PROMPTS = [
  '多云 microVM 沙箱冷启动和海外云踩坑？',
  '22 个无状态 MCP 工具和 OAuth 2.1 怎么做的？',
  'WebSocket 网关多副本如何避免跨 Pod 串话？',
  'ATP 测试平台怎么把 120 分钟压到 10 分钟？',
  '教育背景、核心技能与荣誉奖项？',
];

function buildKnowledgeBase(): RagChunk[] {
  const chunks: RagChunk[] = [
    {
      id: 'profile-summary',
      tag: '个人定位',
      title: `${PROFILE.name} · ${PROFILE.role}`,
      content: `${PROFILE.summary} 目前位于${PROFILE.location}，邮箱 ${PROFILE.email}。`,
      keywords: ['自我介绍', '定位', '简介', '是谁', '联系方式', '邮箱', '城市', '深圳', '广州', '背景', '总结'],
    },
    {
      id: 'profile-edu-honors',
      tag: '学历与荣誉',
      title: '教育背景与荣誉奖项',
      content: `教育：${PROFILE.education
        .map((e) => `${e.school} ${e.major}（${e.degree}，${e.period}）`)
        .join('；')}。荣誉：${PROFILE.honors.join('、')}。`,
      keywords: ['学历', '教育', '学校', '大学', '研究生', '硕士', '本科', '荣誉', '奖项', '专利', '论文', '影石英雄'],
    },
    {
      id: 'profile-skills',
      tag: '技术栈',
      title: '核心工程与 AI 技术栈',
      content: PROFILE.skills.map((s) => `【${s.category}】${s.items.join(' / ')}`).join('；'),
      keywords: ['技能', '技术栈', 'java', 'python', 'spring', 'redis', 'kafka', 'mysql', 'rag', 'mcp', 'agent', 'llm', 'docker', 'k8s'],
    },
  ];

  for (const proj of PROJECTS) {
    chunks.push({
      id: `proj-${proj.id}`,
      tag: proj.code,
      title: proj.title,
      content: `${proj.tagline}（${proj.role} · ${proj.period}）。核心指标：${proj.metrics
        .map((m) => `${m.label} ${m.value}`)
        .join('；')}。核心亮点：${proj.highlights.map((h) => `${h.title}（${h.impact}）：${h.desc}`).join(' ')}`,
      keywords: [
        proj.title.toLowerCase(),
        proj.tagline.toLowerCase(),
        ...proj.highlights.map((h) => h.title.toLowerCase()),
        ...proj.metrics.map((m) => m.label.toLowerCase()),
      ],
    });

    for (const node of proj.archNodes) {
      chunks.push({
        id: `arch-${proj.id}-${node.id}`,
        tag: `架构节点 · ${node.label}`,
        title: `${proj.title} / ${node.label}`,
        content: `${node.detail} 架构权衡：${node.tradeoff}`,
        keywords: [node.label.toLowerCase(), node.sublabel.toLowerCase(), node.detail.toLowerCase()],
      });
    }

    for (const boss of proj.bossBattles) {
      chunks.push({
        id: `boss-${proj.id}-${boss.title}`,
        tag: `攻关排障 · ${boss.title}`,
        title: boss.title,
        content: `根因：${boss.symptom} 解法：${boss.solution} 收益：${boss.result}`,
        keywords: [boss.title.toLowerCase(), boss.symptom.toLowerCase(), boss.solution.toLowerCase()],
      });
    }
  }

  return chunks;
}

function retrieveChunks(query: string, kb: RagChunk[]): RagChunk[] {
  const q = query.toLowerCase().trim();
  if (!q) return [];

  // 英文词 + 中文 2-gram 混合分词
  const enTokens = q.match(/[a-z0-9.+_-]{2,}/g) ?? [];
  const zhOnly = q.replace(/[^\u4e00-\u9fa5]/g, '');
  const zhBigrams: string[] = [];
  for (let i = 0; i < zhOnly.length - 1; i++) {
    zhBigrams.push(zhOnly.slice(i, i + 2));
  }
  const tokens = Array.from(new Set([...enTokens, ...zhBigrams]));

  const scored = kb
    .map((chunk) => {
      const hay = `${chunk.tag} ${chunk.title} ${chunk.content} ${chunk.keywords.join(' ')}`.toLowerCase();
      let score = 0;
      for (const tok of tokens) {
        if (hay.includes(tok)) {
          score += tok.length >= 3 ? 3.5 : 2;
        }
      }
      // 关键域精准加权
      if ((q.includes('沙箱') || q.includes('microvm') || q.includes('海外')) && hay.includes('沙箱')) score += 6;
      if ((q.includes('mcp') || q.includes('oauth') || q.includes('22')) && hay.includes('mcp')) score += 6;
      if ((q.includes('websocket') || q.includes('pod') || q.includes('串话') || q.includes('网关')) && hay.includes('websocket')) score += 6;
      if ((q.includes('atp') || q.includes('测试') || q.includes('120')) && hay.includes('atp')) score += 6;
      if ((q.includes('rag') || q.includes('会议') || q.includes('litellm')) && hay.includes('rag')) score += 6;
      if ((q.includes('社区') || q.includes('20万') || q.includes('p99') || q.includes('缓存')) && hay.includes('社区')) score += 6;
      if ((q.includes('教育') || q.includes('学历') || q.includes('荣誉') || q.includes('硕士')) && chunk.id === 'profile-edu-honors') score += 8;
      if ((q.includes('技能') || q.includes('技术栈') || q.includes('java') || q.includes('python')) && chunk.id === 'profile-skills') score += 7;
      return { chunk, score };
    })
    .filter((item) => item.score > 1.5)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
    .map((item) => item.chunk);

  return scored;
}

/**
 * 四次元人设「AI 简历分身」浮窗（本地 RAG 知识库检索 + 命中节点溯源 + 随次元动态切换人设口吻）
 */
export const AgentCloneChat: React.FC<AgentCloneChatProps> = ({ world }) => {
  const persona = PERSONAS[world];
  const kb = useMemo(() => buildKnowledgeBase(), []);
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 'welcome', role: 'assistant', text: persona.greeting },
  ]);
  const listRef = useRef<HTMLDivElement | null>(null);

  const ask = (question: string) => {
    const q = question.trim();
    if (!q) return;
    playTabSwitch();

    const hits = retrieveChunks(q, kb);
    const replyText =
      hits.length > 0
        ? `${persona.prefix}${hits.map((h) => `▸【${h.title}】${h.content}`).join('\n\n')}`
        : persona.fallback;

    const userMsg: ChatMessage = { id: `u-${Date.now()}`, role: 'user', text: q };
    const botMsg: ChatMessage = {
      id: `a-${Date.now() + 1}`,
      role: 'assistant',
      text: replyText,
      hits: hits.map((h) => h.tag),
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');
    window.setTimeout(() => {
      listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
    }, 60);
  };

  return (
    <>
      {/* 右下角常驻悬浮入口（塞尔达避开右下小地图，其余次元紧贴右下角零遮挡） */}
      <button
        type="button"
        onClick={() => {
          playTabSwitch();
          setOpen((v) => !v);
        }}
        className={`fixed right-4 z-[150] inline-flex items-center gap-2 px-3.5 py-2 rounded-full border-2 text-xs font-bold shadow-[0_10px_30px_rgba(0,0,0,0.72)] backdrop-blur-md transition-transform hover:scale-105 ${
          world === 'zelda' ? 'bottom-4 lg:bottom-36' : 'bottom-16 sm:bottom-4'
        }`}
        style={{
          backgroundColor: `${persona.bg}EE`,
          borderColor: persona.accent,
          color: '#FFFFFF',
          boxShadow: `0 0 20px ${persona.accent}44`,
        }}
      >
        <img
          src={persona.avatar}
          alt={persona.name}
          className="w-6 h-6 rounded-full object-cover border"
          style={{ borderColor: persona.accent }}
        />
        <span className="hidden sm:inline">问 AI 简历分身</span>
        <span className="sm:hidden">AI 分身</span>
        <Sparkles className="w-3.5 h-3.5" style={{ color: persona.accent }} />
      </button>

      {/* 对话面板 */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.94 }}
            className="fixed right-3 sm:right-5 bottom-32 sm:bottom-34 z-[190] w-[92vw] max-w-md rounded-xl border-2 shadow-[0_24px_75px_rgba(0,0,0,0.92)] overflow-hidden flex flex-col max-h-[68vh] text-slate-100"
            style={{ backgroundColor: persona.bg, borderColor: persona.accent }}
          >
            {/* 顶栏 */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-black/45">
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src={persona.avatar}
                  alt={persona.name}
                  className="w-9 h-9 rounded-full object-cover border-2 shrink-0"
                  style={{ borderColor: persona.accent }}
                />
                <div className="min-w-0">
                  <div className="font-bold text-sm text-white truncate flex items-center gap-1.5">
                    <span>{persona.name}</span>
                    <Bot className="w-3.5 h-3.5 shrink-0" style={{ color: persona.accent }} />
                  </div>
                  <div className="text-[10px] font-mono-tech text-slate-400 truncate">
                    {persona.role} · 本地 RAG 实时检索
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="w-7 h-7 rounded bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 聊天消息流 */}
            <div ref={listRef} className="flex-1 overflow-y-auto p-3.5 space-y-3 text-xs leading-relaxed">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[88%] px-3 py-2.5 rounded-lg whitespace-pre-wrap ${
                      m.role === 'user'
                        ? 'text-black font-semibold'
                        : 'bg-white/[0.06] border border-white/12 text-slate-100'
                    }`}
                    style={
                      m.role === 'user' ? { backgroundColor: persona.accent } : undefined
                    }
                  >
                    {m.text}
                  </div>
                  {m.hits && m.hits.length > 0 && (
                    <div className="mt-1 flex flex-wrap gap-1">
                      {m.hits.map((h) => (
                        <span
                          key={h}
                          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-black/60 border border-white/15 font-mono-tech text-[9px] text-slate-300"
                        >
                          <Database className="w-2.5 h-2.5" style={{ color: persona.accent }} />
                          RAG 命中：{h}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* 快捷面试追问 */}
            <div className="px-3 py-2 border-t border-white/10 bg-black/30 flex gap-1.5 overflow-x-auto no-scrollbar">
              {QUICK_PROMPTS.map((qp) => (
                <button
                  key={qp}
                  type="button"
                  onClick={() => ask(qp)}
                  className="whitespace-nowrap px-2.5 py-1 rounded-full bg-white/[0.06] hover:bg-white/15 border border-white/15 text-[11px] text-slate-200 shrink-0"
                >
                  {qp}
                </button>
              ))}
            </div>

            {/* 输入栏 */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                ask(input);
              }}
              className="p-2.5 border-t border-white/10 bg-black/55 flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="自由提问：如 MCP / 沙箱 / WebSocket / RAG…"
                className="flex-1 bg-white/[0.06] border border-white/15 rounded-lg px-3 py-2 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-white/40"
              />
              <button
                type="submit"
                className="px-3 py-2 rounded-lg text-black font-bold text-xs inline-flex items-center gap-1 shrink-0"
                style={{ backgroundColor: persona.accent }}
              >
                <Send className="w-3.5 h-3.5" />
                <span>问</span>
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
