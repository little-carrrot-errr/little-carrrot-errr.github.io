/**
 * 技术博客与交互图解手札（HTML Blog Registry）
 *
 * 如何新增一篇 HTML 博客（仅需 2 步）：
 * 1. 将写好的单页 HTML 放入 `public/blog/<slug>.html`，
 *    可选将 16:9 封面图放入 `public/blog/covers/<slug>.png`（若暂不放图，将自动展示 fallbackGradient）。
 * 2. 在下方 `BLOG_POSTS` 数组顶部追加一条配置即可：
 *    - 站内托管：`url: '/blog/<slug>.html'`（随本仓库 GitHub Actions 自动部署至 https://little-carrrot-errr.github.io）
 *    - 外部托管：`url: 'https://...'`（如独立域名 / Cloudflare Pages，点击将自动在新标签页打开）
 */

export interface BlogPost {
  id: string;
  title: string;
  /** 简介缩写：展示在博客卡片上（自动截断为 2–3 行） */
  summary: string;
  /** 16:9 封面图路径（推荐置于 /blog/covers/） */
  cover: string;
  /** 图片尚未加载或缺失时的兜底渐变背景 */
  fallbackGradient: string;
  /** 博客链接：支持站内 '/blog/xxx.html' 或外部 'https://...' */
  url: string;
  date: string;
  readTime: string;
  category: string;
  tags: string[];
  featured?: boolean;
}

export const BLOG_POSTS: BlogPost[] = [
  {
    id: 'agent-dev-handbook',
    title: 'Agent 开发学习手册：24 章交互百科与工程 Labs',
    summary:
      '写给后端工程师的 AI Agent 系统指南：用可运转的交互图解讲透 Agent Loop、上下文窗口、MCP、多云沙箱隔离、TMF 多业务基座、RAG 选型与 4 个可交付 Coding 工坊。',
    cover: '/blog/covers/agent-dev-handbook.webp',
    fallbackGradient:
      'linear-gradient(135deg, #bae6fd 0%, #dcfce7 45%, #fef3c7 82%, #fce7f3 100%)',
    url: '/blog/agent-dev-handbook.html',
    date: '2026-12-15',
    readTime: '30 分钟',
    category: 'Agent 架构',
    tags: ['AI Agent', 'MCP', '上下文工程', '24章交互百科'],
    featured: true,
  },
  {
    id: 'rex-remote-networking',
    title: 'Rex 终端远程操控原理解析',
    summary:
      '拆解手机远程操控本机终端的完整网络链路：从 NAT 穿透、WireGuard 加密隧道到 Tailscale 控制面与 tsnet 嵌入式节点，用交互图解讲清无公网 IP 下的毫秒级 P2P 直连。',
    cover: '/blog/covers/rex-remote-networking.webp',
    fallbackGradient:
      'linear-gradient(135deg, #bae6fd 0%, #e0f2fe 45%, #fef3c7 82%, #fce7f3 100%)',
    url: '/blog/rex-remote-networking.html',
    date: '2026-12-14',
    readTime: '8 分钟',
    category: '计算机网络',
    tags: ['计算机网络', 'Tailscale', 'tsnet', '图解'],
    featured: true,
  },
  {
    id: 'llm-visual-guide',
    title: '大模型图解入门：给后端工程师的原理指南',
    summary:
      '从文本分词、Embedding 查表、RoPE 位置编码与自注意力，到 KV Cache 显存估算、SFT、工具调用、Agent 轨迹与 GRPO 强化学习，18 章内置可交互演示，以 Llama 3 8B 真实维度讲透大模型。',
    cover: '/blog/covers/llm-visual-guide.webp',
    fallbackGradient:
      'linear-gradient(135deg, #cffafe 0%, #e0f2fe 45%, #fef9c3 80%, #fce7f3 100%)',
    url: '/blog/llm-visual-guide.html',
    date: '2026-12-12',
    readTime: '15 分钟',
    category: 'AI 原理',
    tags: ['LLM', 'Transformer', 'Agent', '交互图解'],
    featured: true,
  },
];
