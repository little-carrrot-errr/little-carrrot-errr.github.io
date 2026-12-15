export interface ArchNode {
  id: string;
  label: string;
  sublabel: string;
  layer: 'ingress' | 'core' | 'runtime' | 'data';
  detail: string;
  tradeoff: string;
}

export interface BossBattle {
  title: string;
  symptom: string;
  solution: string;
  result: string;
}

export interface ProjectCartridge {
  id: string;
  code: string;
  badgeType: 'sheikah' | 'zonai' | 'tower' | 'shield';
  coverImage: string;
  shortTitle: string;
  title: string;
  role: string;
  period: string;
  themeColor: string;
  glowColor: string;
  tagline: string;
  metrics: { value: string; label: string }[];
  highlights: { title: string; desc: string; impact: string }[];
  archTitle: string;
  archNodes: ArchNode[];
  bossBattles: BossBattle[];
  techStack: string[];
}

export interface KorokItem {
  id: number;
  location: string;
  zone: 'sky' | 'surface' | 'depths';
  clue: string;
  trivia: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: 'agent' | 'llm' | 'backend';
  categoryLabel: string;
  power: number;
  rank: '大师' | '贤者' | '精锐';
  iconKey: 'sword' | 'shield' | 'rune' | 'gear' | 'scroll' | 'crystal';
  accent: string;
  summary: string;
  lore: string;
  tags: string[];
}

export interface FuseIngredient {
  id: string;
  name: string;
  short: string;
  power: number;
  kind: 'base' | 'material';
  accent: string;
  desc: string;
}

export interface FuseResult {
  title: string;
  rarity: '佐纳乌秘宝' | '贤者武装' | '神级余料';
  power: number;
  summary: string;
  proof: string;
  isSecret?: boolean;
}

export interface HerosPathNode {
  id: string;
  region: string;
  altitude: string;
  period: string;
  title: string;
  org: string;
  x: number;
  y: number;
  summary: string;
  milestone: string;
}

export const PROFILE = {
  name: '王卓航',
  englishName: 'Wang Zhuohang',
  role: 'Agent 应用开发工程师',
  slogan: '把 AI Agent、MCP 与 RAG 工程化为高可用生产级云服务',
  location: '深圳 / 广州',
  email: 'hetty_wang@163.com',
  githubUsername: 'little-carrrot-errr',
  githubUrl: 'https://github.com/little-carrrot-errr',
  resumePdfUrl: '/WangZhuohang_Agent_Resume.pdf',
  summary:
    '高并发后端与 AI 工程经验（2023.04 至今，主力 Java / Python 线上服务）。主导云端 AI Agent 平台核心架构（用户级多云沙箱运行时、多副本长连接网关、无状态 MCP 工具网关），参与共建公司级 Agent-Native SDLC（TeamAgent 研发闭环）与 ATP 自动化测试闭环，国内/海外三地生产平稳运行零 P0 事故。',
  education: [
    {
      school: '天津大学',
      major: '计算机科学与技术',
      degree: '硕士',
      period: '2020.09 -- 2023.03',
    },
    {
      school: '东北大学',
      major: '软件工程',
      degree: '学士',
      period: '2016.09 -- 2020.07',
    },
  ],
  experience: {
    company: '影石创新科技股份有限公司（Insta360）',
    title: '高级后端工程师',
    period: '2023.04 -- 至今',
    bullets: [
      '2023.04--2024.11 负责 20 万+ DAU 官方 APP 社区后端；2024.12 起转入 Insight AI 产品线，负责智能会议 AI 链路与云端 AI Agent 平台核心架构，三地生产零 P0 事故。',
      '主导 Agent 平台“多云沙箱化”与“网关多副本”两次核心架构升级；参与共建 Agent-Native SDLC（TeamAgent 研发闭环），负责飞书协同底座与 ATP 测试闭环落地，获 2025 年度“影石英雄”及公司百万 AI 基金优秀项目。',
    ],
  },
  skills: [
    {
      category: 'Agent 工程与协议',
      color: '#4FE3B5',
      items: [
        '用户级云沙箱运行时（控制面/数据面分离）',
        'WebSocket 双向流式会话网关',
        'MCP Server 与 OAuth 2.1（PKCE / Device Flow）',
        'Agent Skills 规范',
        '实时语音交互链路（ASR → Agent → TTS）',
      ],
    },
    {
      category: 'LLM 应用与治理',
      color: '#3CD3FC',
      items: [
        'AI Gateway 治理（基于 LiteLLM 多租户 / Token 计量 / 路由降级）',
        '跨文档 RAG（章节切分 / Query 改写 / 三路召回 / 原文溯源）',
        'Agent-Native SDLC & 自动化测试闭环',
        '长任务 Workflow 编排（TMF 命令+扩展点）',
      ],
    },
    {
      category: '高并发后端与云原生',
      color: '#E8C468',
      items: [
        'Java 主力（Spring Boot / MyBatis）',
        'Python 线上服务',
        'MySQL / PostgreSQL (pgvector) / Redis / MongoDB / OpenSearch',
        'RabbitMQ / RocketMQ',
        'Docker / K8s / 阿里云 FC / AWS AgentCore / OSS / S3',
      ],
    },
  ],
  honors: [
    '2025 年度公司“影石英雄”称号',
    '2024 年度价值观贡献奖（全公司前 2.4%）',
    '公司百万 AI 基金优秀项目（ATP 平台）',
    '连续三年获公司价值观积分认可',
    '发表 APWeb-WAIM 2022 学术论文 1 篇 · 已授权发明专利 1 项',
  ],
};

export const PROJECTS: ProjectCartridge[] = [
  {
    id: 'cloud-agent',
    code: 'HAC-P-AGNT',
    badgeType: 'sheikah',
    coverImage: '/art/cart-cloud-agent.webp',
    shortTitle: 'CLOUD AGENT OS',
    title: 'Insta360 Insight 云端 AI Agent 平台',
    role: '核心架构 / 网关负责人',
    period: '2026.02 -- 至今',
    themeColor: '#4FE3B5',
    glowColor: 'rgba(79, 227, 181, 0.32)',
    tagline: '将本地 CLI Agent 产品化为三地生产的云端托管服务，用户独享 microVM 隔离沙箱。',
    metrics: [
      { value: '1.6–3.5s', label: '多云沙箱唤醒 P50' },
      { value: '22 Tools', label: '独立构建无状态 MCP 网关' },
      { value: '85.7%', label: '飞书群 1,700+ 轮问答应答率' },
    ],
    highlights: [
      {
        title: '三层云端运行架构（Harness）',
        desc: '设计“网关—沙箱—Agent”控制面/数据面分离架构，沙箱守护进程托管生命周期与状态恢复，双向流式协议承载增量输出、工具事件与中断控制。',
        impact: '本地 CLI Agent 云端产品化',
      },
      {
        title: '多云沙箱运行时统一抽象',
        desc: '抽象 K8s、阿里云 FC、AWS AgentCore 三类运行时，计算与存储解耦实现 microVM 强隔离、空闲回收与按需唤醒，底座镜像统一派生。',
        impact: '零改动灰度迁移 · 唤醒 P50 1.6–3.5s',
      },
      {
        title: '网关多副本高可用改造',
        desc: '连接归属与路由外置 Redis，RabbitMQ 承担跨节点定向投递，结合 Leader 选主、沙箱抢占式认领与优雅下线。',
        impact: '可水平扩容 · 滚动发布不断连',
      },
      {
        title: '多端统一会话与飞书 TeamAgent',
        desc: 'WebSocket + 会话级 seq 序保实现 Web、飞书群、Wave 硬件实时 fanout 与语音链路；飞书侧多租户独立长连接 + 分布式锁防绑群竞态。',
        impact: '多企业隔离自愈 · 1,700+ 轮落地',
      },
      {
        title: '无状态 MCP 工具网关',
        desc: '独立从 0 构建无状态 MCP Server，将会议检索、转写、跨会议 RAG 封装为 22 个工具，配套 OAuth 2.1 PKCE / Device Flow 与多维限流。',
        impact: 'Cursor / Claude 受控访问会议知识',
      },
    ],
    archTitle: '控制面 / 数据面分离 · 多云沙箱 & 多副本网关普尔亚蓝图',
    archNodes: [
      {
        id: 'clients',
        label: '多端接入层',
        sublabel: 'Web / 飞书群 / Wave 硬件 / Cursor',
        layer: 'ingress',
        detail: '所有交互端统一接入 WebSocket 会话通道或无状态 MCP 网关，端适配器将飞书事件、设备 PCM 音频帧转换为标准消息信封。',
        tradeoff: '为什么选 WebSocket 而非 SSE？Agent 场景需要双向交互（随时打断、权限确认、音频上行），单向 SSE 无法原生承载。',
      },
      {
        id: 'gateway',
        label: '多副本 Agent 网关',
        sublabel: 'Redis 路由表 + RabbitMQ 定向投递',
        layer: 'core',
        detail: '连接归属外置 Redis，跨 Pod 消息走实例专属 RabbitMQ 队列定向投递；配合选主、沙箱抢占式认领、seq 排序窗口与优雅下线迁移连接。',
        tradeoff: '为什么用 RabbitMQ 而非 Redis Pub/Sub？Pub/Sub 无持久化与 ACK，节点瞬断即丢消息；结合 seq 补发兜底做到用户无感切换。',
      },
      {
        id: 'sandbox',
        label: '多云沙箱运行时',
        sublabel: 'K8s / 阿里云 FC / AWS AgentCore',
        layer: 'runtime',
        detail: '定义统一生命周期接口（create/wake/suspend/upgrade），屏蔽三类云运行时差异；计算实例空闲回收、用户工作区持久化挂载。',
        tradeoff: '为什么用户独享 microVM 沙箱？Agent 可执行任意命令与代码，共享容器内核存在越权风险；空闲回收 + 按需唤醒控制单用户成本。',
      },
      {
        id: 'mcp',
        label: '无状态 MCP 工具网关',
        sublabel: '22 Tools · OAuth 2.1 PKCE / Device Flow',
        layer: 'data',
        detail: '作为 OAuth 资源服务器校验 Audience 与 Scope，业务通过内部 RPC 下沉并复用跨会议 RAG 检索底座，支持多副本无粘性横向扩展。',
        tradeoff: '遵循 MCP 无状态演进趋势，彻底避免多副本网关的会话粘性瓶颈，工具按用户意图而非底层 CRUD 设计，降低模型选错率。',
      },
    ],
    bossBattles: [
      {
        title: '跨云托管 Runtime 空闲销毁 → 反转连接拓扑',
        symptom: '多云沙箱统一抽象推进过程中，海外托管 Runtime 在空闲回收时会销毁实例并清空瞬态连接状态，原有的连接方向拓扑无法直接兼容。',
        solution: '果断反转连接方向并配合计算与存储解耦、按需唤醒机制，使 K8s / 阿里云 FC / AWS AgentCore 共用统一生命周期抽象。',
        result: '实现零改动灰度迁移，唤醒 P50 1.6–3.5s，平滑兼容多云运行时。',
      },
      {
        title: '云沙箱活跃会话升级死锁攻坚',
        symptom: '存在活跃会话的沙箱在触发镜像升级时出现死锁与状态竞争，影响云沙箱与多副本网关稳定性。',
        solution: '排查并重构沙箱升级状态流转与多副本下的连接归属及抢占式认领机制，确保升级期状态一致。',
        result: '解决活跃升级死锁问题，实现平滑换镜像且升级不丢数据。',
      },
      {
        title: '网关多副本跨节点丢消息、重复调度与串话收敛',
        symptom: '网关多副本改造后，客户端与沙箱分布在不同节点，面临跨节点消息丢失、重复调度与多会话串话风险。',
        solution: '将连接路由外置 Redis、RabbitMQ 承担跨节点投递，配合选主、沙箱抢占式认领、优雅下线，并重构消息排序窗口。',
        result: '彻底收敛跨节点丢消息、重复调度与串话，实现水平扩容与滚动发布不断连。',
      },
    ],
    techStack: ['Java 17', 'Spring Boot', 'WebSocket', 'Redis', 'RabbitMQ', 'K8s', '阿里云 FC', 'AWS AgentCore', 'MCP', 'OAuth 2.1'],
  },
  {
    id: 'atp-sdlc',
    code: 'HAC-P-ATPS',
    badgeType: 'zonai',
    coverImage: '/art/cart-atp-sdlc.webp',
    shortTitle: 'ATP · SDLC LOOP',
    title: 'ATP AI 自动化测试平台（Agent-Native SDLC）',
    role: '专项共建 / AI 接入层负责人',
    period: '2026.04 -- 至今',
    themeColor: '#6FD49C',
    glowColor: 'rgba(111, 212, 156, 0.34)',
    tagline: 'TeamAgent 研发全流程闭环的核心测试基座，以 AI 为一等用户打通“生成—执行—归因”。',
    metrics: [
      { value: '120 → 10m', label: '核心链路回归耗时' },
      { value: '97.4%', label: '无人值守自动执行率' },
      { value: '1.6万+ 次', label: '4 团队 7 项目累计执行' },
    ],
    highlights: [
      {
        title: 'MCP + Skill + CLI 三位一体闭环',
        desc: '提供 20+ MCP 工具读写平台资产、Skill 规范约束 DSL 与断言标准、本地 CLI 负责内网环境真实执行并回传结果，形成 AI 自修正反馈环。',
        impact: '单条用例编写 90 → 15 分钟',
      },
      {
        title: '活引用资产复用与无人值守巡检',
        desc: '接口以活引用被多步流程 DSL 复用，变更自动联动；环境前置脚本自动刷新登录凭证，按标签动态圈选定时巡检并推送证据化 AI 失败归因至飞书。',
        impact: '回归 120 → 10 分钟 · 主动发现问题 50+ 次',
      },
      {
        title: '跨团队规模化落地',
        desc: '作为 TeamAgent 研发闭环的验证底座，沉淀标准 Skill 模板与接入指南，新项目半天即可跑通首条自动化流程。',
        impact: '4 团队 7 项目接入 · 百万 AI 基金优秀项目',
      },
    ],
    archTitle: 'Agent-Native SDLC 测试闭环（MCP × Skill × CLI）',
    archNodes: [
      {
        id: 'skill',
        label: 'Skill 规范层（方法）',
        sublabel: '渐进式披露 · DSL 语法 & 断言约束',
        layer: 'ingress',
        detail: '将平台概念、流程 DSL 规范、断言质量要求沉淀为标准 Skill，按需加载不撑爆模型上下文，约束 AI 生成高可靠用例。',
        tradeoff: '为什么不把所有规则写死在 System Prompt？渐进式披露让多业务线 Skill 可独立演进且节省 Token。',
      },
      {
        id: 'mcp-tools',
        label: '20+ MCP 工具层（能力）',
        sublabel: '读写接口 / 活引用流程 / 用例 / 环境',
        layer: 'core',
        detail: 'AI 读取代码仓库 Controller/DTO 与文档后，直接调用 MCP 工具创建或更新接口定义、编排多步变量传递 DSL 并入库。',
        tradeoff: '接口采用“活引用”：改一次接口定义，所有引用流程自动生效；变更前做影响面分析防止误伤。',
      },
      {
        id: 'cli-runner',
        label: '本地 CLI 执行环（反馈）',
        sublabel: '内网调试 · 凭证自动刷新 · 必须跑通入库',
        layer: 'runtime',
        detail: '云端平台访问不到内网/测试环境，CLI 让 AI 在内网真实执行生成的 DSL，拿到报错立即自我修正，跑通才允许入库。',
        tradeoff: '这是 Harness 工程的核心：没有可执行反馈环的 AI 生成只会产出大量不可运行的幻觉用例。',
      },
      {
        id: 'ai-triage',
        label: '定时巡检 & AI 归因',
        sublabel: '健康度评分 · 证据化飞书告警',
        layer: 'data',
        detail: '按标签/功能动态圈选用例，新增用例自动纳入巡检；失败后收集请求响应、日志与近期提交，交由 LLM 输出带证据与置信度的归因报告。',
        tradeoff: '防幻觉策略：强制引用真实断言/日志证据、低置信度标“人工确认”、只给建议不自动改生产。',
      },
    ],
    bossBattles: [
      {
        title: '为什么不直接用 Apifox / Postman，而要共建 ATP？',
        symptom: 'AI Coding 让研发代码产出提速，但传统工具缺少 AI 原生操作接口（MCP）、难以打通内网 CLI 执行反馈环，回归卡在 120 分钟人工操作。',
        solution: '以 AI 为一等用户设计测试基座：20+ MCP 工具读写资产、Skill 规范约束流程 DSL、内网 CLI 真实执行并自修正入库，补齐 TeamAgent 研发闭环。',
        result: '单条用例编写 90 → 15 分钟、回归 120 → 10 分钟，主动发现线上/集成问题 50+ 次。',
      },
      {
        title: '资产复用、凭证刷新与证据化 AI 失败归因',
        symptom: '多环境巡检中接口变更维护成本高、凭证过期易引发误报，传统报错缺少上下文定位效率低。',
        solution: '推行接口活引用自动联动变更、多环境凭证前置刷新与标签动态巡检，结合证据化 AI 归因推送至飞书群。',
        result: '实现 97.4% 无人值守巡检，接入 4 团队 7 项目累计执行 1.6 万+ 次，获公司百万 AI 基金优秀项目。',
      },
    ],
    techStack: ['MCP Server', 'Agent Skills', 'CLI Harness', 'Workflow DSL', 'Java / Spring Boot', 'Feishu Bot', 'AI Triage'],
  },
  {
    id: 'insight-meeting',
    code: 'HAC-P-MEET',
    badgeType: 'tower',
    coverImage: '/art/cart-insight-meeting.webp',
    shortTitle: 'INSIGHT MEETING',
    title: 'Insta360 Insight 智能会议平台',
    role: '核心后端开发',
    period: '2024.12 -- 2026.01',
    themeColor: '#3CD3FC',
    glowColor: 'rgba(60, 211, 252, 0.35)',
    tagline: '国内/海外三区域部署的 AI 会议平台：高可用长任务 Workflow × LiteLLM AI Gateway × 溯源跨会议 RAG。',
    metrics: [
      { value: '99.9%', label: '日均万级任务端到端成功率' },
      { value: '6万+ 场', label: '国内/海外三区域云端转写' },
      { value: '3-Way RAG', label: '原问题/改写/主题联合召回' },
    ],
    highlights: [
      {
        title: '长任务 Workflow 编排（TMF）',
        desc: '基于命令 + 扩展点框架拆解转码、ASR、声纹分离、纪要生成与向量索引，RabbitMQ 阶段解耦 + XXL-Job 超时补偿，新增处理阶段仅需扩展插件。',
        impact: '端到端成功率 99.9% · 日均万级任务',
      },
      {
        title: '统一 AI Gateway 治理（基于 LiteLLM）',
        desc: '推动模型调用从业务直连演进至平台统一 AI Gateway，落地多租户 Virtual Key 隔离、用户级 Token 计量与预算管控、按区合规路由及熔断降级。',
        impact: '解耦多厂商差异 · 成本透明可控',
      },
      {
        title: '跨会议溯源 RAG 问答',
        desc: '按章节时间轴语义切分构建双区向量（国内 PolarDB MySQL / 海外 Aurora PostgreSQL pgvector），结合 Query 改写、时间/发言人前置过滤与三路联合召回。',
        impact: '原文时间戳级溯源 · 与 MCP 共用底座',
      },
      {
        title: '异构引擎与多云存储抽象',
        desc: '设计适配层归一多家 ASR 与自研声纹分离输出，封装兼容阿里云 OSS / AWS S3 的分片预签名直传与设备 Token 无感刷新。',
        impact: '厂商无感切换 · 支撑三区域合规上线',
      },
    ],
    archTitle: '长任务 Workflow × LiteLLM AI Gateway × 双区 RAG 架构',
    archNodes: [
      {
        id: 'workflow',
        label: 'TMF 长任务 Workflow',
        sublabel: '命令步骤 + 扩展点 + MQ / XXL-Job 补偿',
        layer: 'ingress',
        detail: '将录音转码、多厂商 ASR、说话人分离、纪要、向量索引拆解为幂等步骤（taskId+step CAS 状态机），单步失败独立重试与超时补偿。',
        tradeoff: '为什么用 Workflow 而非 Agent？会议处理路径确定且追求 99.9% 稳定性与成本可控，确定性流水线远优于开放循环。',
      },
      {
        id: 'litellm',
        label: 'AI Gateway（LiteLLM 治理）',
        sublabel: 'Virtual Key 多租户 · Token 计量 · Cooldown 熔断',
        layer: 'core',
        detail: '业务统一走 OpenAI 兼容协议，透传 user 与 metadata.tags；Redis 热路径承载分布式 RPM/TPM 限流与预算校验，流式末包 usage 异步批写落库。',
        tradeoff: '彻底摆脱业务代码维护多套 SDK 的老架构，密钥集中托管，单模型 429/5xx 触发 Cooldown 自动切备用链。',
      },
      {
        id: 'rag-engine',
        label: '跨会议三路 RAG 引擎',
        sublabel: 'Query 改写 + 条件过滤 + RRF 融合溯源',
        layer: 'runtime',
        detail: 'LLM 抽取出时间范围与发言人前置过滤会议集合，再并行检索原问题、改写问题与主题三路向量，生成结果强制校验引用编号并映射原文时间轴。',
        tradeoff: '为什么按章节时间轴切分？会议是口语流，固定字数切分极易截断语义并丢失发言人归属。',
      },
      {
        id: 'dual-vector',
        label: '双区向量与多云存储',
        sublabel: '国内 PolarDB / 海外 Aurora pgvector · OSS/S3',
        layer: 'data',
        detail: '替代早期 MongoDB 向量瓶颈，按合规区域复用关系型数据库支持元数据前置过滤 + 向量检索，检索底座同时开放给 Web 端与 MCP Server。',
        tradeoff: '复用现有云数据库减少独立向量库运维成本，同时原生支持严格的 userId/团队权限前置过滤。',
      },
    ],
    bossBattles: [
      {
        title: '从业务直连多模型演进至统一 AI Gateway（LiteLLM 治理）',
        symptom: '早期直连多厂商模型导致密钥分散、多业务抢占配额触发 429、单用户 Token 成本黑盒且切模型需改业务代码。',
        solution: '联动平台组基于 LiteLLM 收口模型调用：服务级用 Virtual Key 隔离，C 端按 user/tags 做细粒度限流与预算，流式开启 include_usage 异步批写记账。',
        result: '实现国内/海外合规路由、异常 Cooldown 自动降级与用户级成本可观测，业务零感知切换模型。',
      },
      {
        title: '跨会议全局问答的向量存储重选型与权限防越权',
        symptom: '从单会议升级到跨全部历史会议问答后，原 MongoDB 向量检索面临性能与成本瓶颈，且必须严防跨用户数据泄露。',
        solution: '按三地部署重新选型为国内 PolarDB / 海外 Aurora pgvector，所有查询强制前置 userId 与时间/发言人过滤，再执行三路向量召回与引用校验。',
        result: '上线后平稳承载三区域全局问答，并直接作为底层检索能力复用至 22 个 MCP 工具中。',
      },
    ],
    techStack: ['Java', 'Python', 'LiteLLM AI Gateway', 'pgvector', 'PolarDB', 'RAG', 'RabbitMQ', 'XXL-Job', 'OSS / S3'],
  },
  {
    id: 'app-community',
    code: 'HAC-P-COMM',
    badgeType: 'shield',
    coverImage: '/art/cart-community.webp',
    shortTitle: 'COMMUNITY 20W+',
    title: 'Insta360 官方 APP 社区系统',
    role: '后端开发',
    period: '2023.04 -- 2024.11',
    themeColor: '#E8C468',
    glowColor: 'rgba(232, 196, 104, 0.35)',
    tagline: '20 万+ DAU 全球官方社区高并发后端：二级缓存防击穿、P99 降幅 61% 与多渠道支付强一致。',
    metrics: [
      { value: '20万+ DAU', label: '全球社区并发承载' },
      { value: '1187 → 460ms', label: '核心推荐接口 P99（-61%）' },
      { value: '≈100%', label: '推荐池二级缓存命中率' },
    ],
    highlights: [
      {
        title: '二级缓存消除推荐池击穿',
        desc: '首页推荐池热点 Key 过期瞬间高并发直击数据库，落地本地缓存 + Redis 二级缓存、分布式锁单请求回源与 MQ 逻辑过期异步刷新。',
        impact: '彻底消除击穿 · 缓存命中率接近 100%',
      },
      {
        title: '全链路 SQL 与布隆过滤器调优',
        desc: '通过链路追踪与慢查询 Explain 重构联合覆盖索引、消除循环 N+1 查询，并重写推荐去重布隆过滤器批量查询减少网络 RTT。',
        impact: '核心推荐 P99 1187 → 460ms（降幅 61%）',
      },
      {
        title: '异步解耦、统一搜索与多渠道交易一致',
        desc: 'RocketMQ 异步化点赞评论高频写（写耗时降 16%），接入 OpenSearch 重构统一搜索；搭建支付宝与 Apple/Google 多渠道钻石交易体系。',
        impact: '幂等 + 每日对账保障支付退款一致',
      },
    ],
    archTitle: '高并发社区读/写/交易压舱石架构',
    archNodes: [
      {
        id: 'l1-l2-cache',
        label: '本地 + Redis 二级缓存',
        sublabel: '逻辑过期 · 分布式锁回源 · MQ 刷新',
        layer: 'ingress',
        detail: '热 Key 读到逻辑过期数据先平滑返回旧值，由抢到分布式锁的单请求通过 MQ 异步刷新缓存，前端零卡顿。',
        tradeoff: '推荐流允许秒级最终一致，换取接近 100% 命中率与零数据库回源毛刺。',
      },
      {
        id: 'perf-tune',
        label: '索引与布隆过滤器批量化',
        sublabel: '覆盖联合索引 · 批量 IN · Pipeline',
        layer: 'core',
        detail: '将循环单条查询改为批量查询，联合索引按最左前缀避免回表，并将去重布隆过滤器逐条 Redis RTT 合并为批量查询。',
        tradeoff: '不盲目加机器，先用观测数据定位慢点，用最小架构改动换取 61% P99 降幅。',
      },
      {
        id: 'async-search',
        label: 'RocketMQ 异步 + OpenSearch',
        sublabel: '高频互动削峰 · 最终一致搜索索引',
        layer: 'runtime',
        detail: '点赞/评论先写 Redis 再经 RocketMQ 异步落库与计数对账；多表聚合变更经 MQ 同步至 OpenSearch，配合定时全量校对。',
        tradeoff: '业务层发 MQ 同步索引比纯 binlog 更方便组装多表业务过滤字段。',
      },
      {
        id: 'diamond-pay',
        label: '多渠道钻石支付体系',
        sublabel: '支付宝 / Apple / Google · 幂等与对账',
        layer: 'data',
        detail: '以订单号/渠道交易号为幂等键，服务端校验 Apple/Google 票据并订阅退款通知，余额扣减行锁/乐观锁防负余额。',
        tradeoff: '支付与退款宁可多查一次渠道状态补偿掉单，也绝不允许账实不符。',
      },
    ],
    bossBattles: [
      {
        title: '20 万+ DAU 推荐池缓存到期引发 DB 瞬时毛刺',
        symptom: '首页推荐池作为全局热点 Key，TTL 到期瞬间大量并发穿透打爆 MySQL CPU。',
        solution: '上线本地缓存 + Redis 二级架构，改用逻辑过期策略：旧值兜底返回 + 分布式锁控并发 + MQ 异步重建。',
        result: '彻底根除击穿毛刺，缓存命中率稳定接近 100%。',
      },
      {
        title: '推荐接口 P99 1187ms 深度性能优化',
        symptom: '高并发时段推荐流接口长尾延迟超过 1.1s，影响首页首屏打开体验。',
        solution: '拆解链路耗时后三管齐下：重构覆盖联合索引、消除 N+1 逐条查库、重写布隆过滤器批量判断减少 Redis 往返。',
        result: '推荐接口 P99 降至 460ms（降幅 61%），夯实后续做高并发 AI 网关的工程底子。',
      },
    ],
    techStack: ['Java', 'Spring Boot', 'MySQL', 'Redis', 'Caffeine', 'Bloom Filter', 'RocketMQ', 'OpenSearch', 'Payment Idempotency'],
  },
];

export const INVENTORY_ITEMS: InventoryItem[] = [
  {
    id: 'cloud-sandbox',
    name: '多云 microVM 沙箱之剑',
    category: 'agent',
    categoryLabel: 'Agent 工程与协议',
    power: 98,
    rank: '大师',
    iconKey: 'sword',
    accent: '#4FE3B5',
    summary: '统一抽象 K8s / 阿里云 FC / AWS AgentCore 三类运行时，唤醒 P50 1.6–3.5s。',
    lore: '攻克跨云空闲销毁连接反转与活跃升级死锁，以计算存储解耦锻造出零改动灰度迁移的云端沙箱。',
    tags: ['K8s', '阿里云 FC', 'AWS AgentCore', '控制面/数据面分离'],
  },
  {
    id: 'ws-gateway',
    name: '多副本流式会话长枪',
    category: 'agent',
    categoryLabel: 'Agent 工程与协议',
    power: 95,
    rank: '大师',
    iconKey: 'rune',
    accent: '#3CD3FC',
    summary: 'WebSocket 双向流式 + Redis 路由表 + RabbitMQ 定向投递 + seq 序保，滚动发布不断连。',
    lore: '重构消息排序窗口收敛跨节点丢消息、重复调度与串话，让 Web、飞书群与硬件语音实时同步不断连。',
    tags: ['WebSocket', 'Redis 路由', 'RabbitMQ', 'ASR→Agent→TTS'],
  },
  {
    id: 'mcp-shield',
    name: '无状态 MCP · OAuth 圣盾',
    category: 'agent',
    categoryLabel: 'Agent 工程与协议',
    power: 94,
    rank: '大师',
    iconKey: 'shield',
    accent: '#E8C468',
    summary: '从 0 独立构建 22 个无状态 MCP 工具，完整配套 OAuth 2.1 PKCE / Device Flow 与限流。',
    lore: '为 Cursor 与 Claude 敞开企业会议知识库之门，同时以 Audience/Scope 结界严防任何越权访问。',
    tags: ['MCP Server', '22 Tools', 'OAuth 2.1', 'Agent Skills'],
  },
  {
    id: 'litellm-gw',
    name: 'LiteLLM 统一治理法杖',
    category: 'llm',
    categoryLabel: 'LLM 应用与治理',
    power: 92,
    rank: '贤者',
    iconKey: 'crystal',
    accent: '#3CD3FC',
    summary: '多租户 Virtual Key 隔离、用户级 Token 计量预算、三区合规路由与 Cooldown 自动降级。',
    lore: '终结多模型 SDK 混战的佐纳乌中枢，单模型 429 瞬发熔断切换备用链，业务侧毫无察觉。',
    tags: ['LiteLLM', 'Virtual Key', 'Token 计量', '熔断降级'],
  },
  {
    id: 'threeway-rag',
    name: '三路溯源 RAG 观测镜',
    category: 'llm',
    categoryLabel: 'LLM 应用与治理',
    power: 91,
    rank: '贤者',
    iconKey: 'scroll',
    accent: '#6FD49C',
    summary: '章节时间轴切分 + Query 改写 + 原问题/改写/主题三路联合召回 + 原文时间戳溯源。',
    lore: '横跨国内 PolarDB 与海外 Aurora pgvector，每句回答皆指向真实发言时间戳，绝无幻觉立足之地。',
    tags: ['pgvector', 'PolarDB', '三路召回', 'RRF 溯源'],
  },
  {
    id: 'atp-harness',
    name: 'ATP 自动化测试齿轮',
    category: 'llm',
    categoryLabel: 'LLM 应用与治理',
    power: 93,
    rank: '大师',
    iconKey: 'gear',
    accent: '#4FE3B5',
    summary: 'MCP + Skill + CLI 三位一体测试闭环，回归耗时 120 → 10m，97.4% 无人值守执行。',
    lore: '获评百万 AI 基金优秀项目的自动测试闭环，累计执行 1.6 万+ 次，主动发现线上与集成问题 50+ 次。',
    tags: ['Agent-Native SDLC', 'CLI 反馈环', 'AI 归因', 'Workflow DSL'],
  },
  {
    id: 'java-core',
    name: 'Java / Spring 高并发重剑',
    category: 'backend',
    categoryLabel: '高并发后端与云原生',
    power: 96,
    rank: '大师',
    iconKey: 'sword',
    accent: '#E8C468',
    summary: 'Java 主力 + Python 线上服务，国内/海外三地生产零 P0 事故，20 万+ DAU 压舱石经验。',
    lore: '历经全球社区高并发与三地 AI 生产锤炼，二级缓存命中率近 100%，核心 P99 削减 61%。',
    tags: ['Java 17', 'Spring Boot', 'Python', '三地零 P0'],
  },
  {
    id: 'tmf-workflow',
    name: 'TMF 长任务编排卷轴',
    category: 'backend',
    categoryLabel: '高并发后端与云原生',
    power: 90,
    rank: '贤者',
    iconKey: 'scroll',
    accent: '#FCC413',
    summary: '命令 + 扩展点幂等状态机 + RabbitMQ 解耦 + XXL-Job 超时补偿，日均万级任务 99.9% 成功。',
    lore: '以确定性流水线守护 6 万+ 场云端转写，单步故障独立补偿，稳如海拉鲁磐石。',
    tags: ['TMF Workflow', 'XXL-Job', '幂等状态机', 'OSS / S3'],
  },
  {
    id: 'data-fortress',
    name: '全栈存储与消息阵盘',
    category: 'backend',
    categoryLabel: '高并发后端与云原生',
    power: 89,
    rank: '精锐',
    iconKey: 'shield',
    accent: '#F59E0B',
    summary: 'MySQL / PostgreSQL / Redis / MongoDB / OpenSearch 与 RabbitMQ / RocketMQ 实战调优。',
    lore: '覆盖联合索引、布隆过滤器批量化、RocketMQ 削峰与多渠道支付幂等对账的万用工坊。',
    tags: ['MySQL', 'Redis', 'OpenSearch', 'RocketMQ'],
  },
];

export const FUSE_BASES: FuseIngredient[] = [
  {
    id: 'base-sandbox',
    name: '多云沙箱运行时',
    short: 'microVM 沙箱',
    power: 52,
    kind: 'base',
    accent: '#4FE3B5',
    desc: 'K8s / 阿里云 FC / AWS AgentCore 隔离容器',
  },
  {
    id: 'base-mcp',
    name: '无状态 MCP 协议',
    short: 'MCP Server',
    power: 48,
    kind: 'base',
    accent: '#3CD3FC',
    desc: '面向大模型意图设计的标准工具接口',
  },
  {
    id: 'base-workflow',
    name: 'TMF 确定性流水线',
    short: '长任务 Workflow',
    power: 46,
    kind: 'base',
    accent: '#E8C468',
    desc: '高可用异步编排与超时补偿引擎',
  },
];

export const FUSE_MATERIALS: FuseIngredient[] = [
  {
    id: 'mat-mq',
    name: 'Redis + RabbitMQ 路由核心',
    short: '多副本定向路由',
    power: 44,
    kind: 'material',
    accent: '#4FE3B5',
    desc: '连接归属外置 + 跨 Pod 序保投递',
  },
  {
    id: 'mat-cli',
    name: 'Skill + 本地 CLI 反馈环',
    short: '可执行验证环',
    power: 47,
    kind: 'material',
    accent: '#6FD49C',
    desc: '内网真跑自修正 + 飞书证据归因',
  },
  {
    id: 'mat-litellm',
    name: 'LiteLLM × 三路 RAG 晶核',
    short: 'AI 治理与检索',
    power: 45,
    kind: 'material',
    accent: '#3CD3FC',
    desc: '多租户计量熔断 + 时间戳级溯源',
  },
];

export const FUSE_RECIPES: Record<string, FuseResult> = {
  'base-sandbox+mat-mq': {
    title: '【神级余料】生产级多云 Agent OS',
    rarity: '神级余料',
    power: 99,
    isSecret: true,
    summary: '将用户独享 microVM 沙箱与多副本无状态长连接网关熔铸为一：支持水平扩容、滚动发布不断连、唤醒 P50 仅 1.6–3.5s。',
    proof: '真实战绩：Insta360 Insight 云端 Agent 平台三地平稳运行，水平扩容与滚动发布不断连！',
  },
  'base-mcp+mat-cli': {
    title: 'Agent-Native SDLC 自动化测试核',
    rarity: '佐纳乌秘宝',
    power: 95,
    summary: 'MCP 给能力、Skill 给规范、CLI 给内网执行反馈，让 AI 从“写伪代码”跃升为“跑通才入库”的一等研发用户。',
    proof: '真实战绩：ATP 平台核心回归 120 → 10 分钟，97.4% 无人值守，4 团队 7 项目累计跑通 1.6 万+ 次！',
  },
  'base-mcp+mat-litellm': {
    title: '企业级安全会议知识 MCP 网关',
    rarity: '佐纳乌秘宝',
    power: 93,
    summary: '无状态 MCP 工具层下沉复用三路 RAG 底座与 LiteLLM 预算治理，配套 OAuth 2.1 PKCE 鉴权让 Cursor / Claude 安全读会议。',
    proof: '真实战绩：独立从 0 构建 22 个无状态 MCP 工具，支持国内 PolarDB / 海外 Aurora 双区检索溯源。',
  },
  'base-workflow+mat-litellm': {
    title: '99.9% 工业级智能会议流水线',
    rarity: '贤者武装',
    power: 91,
    summary: '确定性 TMF Workflow 负责转码/ASR/声纹/纪要，收口至 LiteLLM 统一网关实现合规路由与 Cooldown 自动降级。',
    proof: '真实战绩：三区域 6 万+ 场云端转写、日均万级任务端到端成功率 99.9%，零 P0 事故。',
  },
  'base-sandbox+mat-cli': {
    title: '自主进化 Cloud Coding Harness',
    rarity: '贤者武装',
    power: 94,
    summary: '隔离沙箱提供任意命令执行空间，叠加 Skill 规范与真实执行反馈环，构成可自我验证的端到端工程 Agent。',
    proof: '工程信条：模型决定下限，Harness（沙箱、上下文、工具与反馈环）决定 Agent 生产上限。',
  },
  'base-sandbox+mat-litellm': {
    title: '成本可控的多租户云端 Agent 集群',
    rarity: '贤者武装',
    power: 92,
    summary: '沙箱空闲回收控算力成本，LiteLLM 按 user/tags 控 Token 预算，实现算力与模型双维度可观测治理。',
    proof: '架构洞察：把本地 CLI Agent 做成商业化云产品，隔离安全与单用户成本控制缺一不可。',
  },
  'base-mcp+mat-mq': {
    title: '多端协同 TeamAgent 飞书枢纽',
    rarity: '贤者武装',
    power: 90,
    summary: '结合多租户独立长连接、分布式锁防竞态与标准化工具调用，让 Agent 自然融入企业飞书群与硬件终端。',
    proof: '真实战绩：飞书群 1,700+ 轮真实问答落地，85.7% 有效应答率。',
  },
  'base-workflow+mat-mq': {
    title: '高并发削峰压舱石引擎',
    rarity: '贤者武装',
    power: 89,
    summary: '二级缓存防击穿 + 消息队列阶段解耦 + 分布式锁异步刷新，打造高并发业务的稳定底座。',
    proof: '真实战绩：20 万+ DAU 社区缓存命中率近 100%，推荐接口 P99 1187 → 460ms（降幅 61%）。',
  },
  'base-workflow+mat-cli': {
    title: '无人值守夜间巡检哨塔',
    rarity: '贤者武装',
    power: 90,
    summary: '定时编排动态标签圈选 + 环境凭证自动刷新 + 证据化 AI 失败归因直推飞书群。',
    proof: '真实战绩：回归 120 → 10 分钟、97.4% 无人值守，累计主动发现线上/集成问题 50+ 次。',
  },
};

export const HEROS_PATH_NODES: HerosPathNode[] = [
  {
    id: 'neu',
    region: '初始台地 · 沈阳',
    altitude: '+0080m',
    period: '2016.09 -- 2020.07',
    title: '东北大学 · 软件工程（学士）',
    org: 'Northeastern University',
    x: 11,
    y: 74,
    summary: '打牢计算机体系、算法与软件工程基本功，开启后端工程之旅。',
    milestone: '解锁初始装备：软件工程与系统基础',
  },
  {
    id: 'tju',
    region: '中央观测塔 · 天津',
    altitude: '+0210m',
    period: '2020.09 -- 2023.03',
    title: '天津大学 · 计算机科学与技术（硕士）',
    org: 'Tianjin University',
    x: 30,
    y: 56,
    summary: '深入分布式与数据方向研究，发表 APWeb-WAIM 2022 学术论文 1 篇并获已授权发明专利 1 项。',
    milestone: 'APWeb-WAIM 2022 论文 · 授权发明专利 1 项',
  },
  {
    id: 'community',
    region: '海拉鲁平原 · 深圳',
    altitude: '+0350m',
    period: '2023.04 -- 2024.11',
    title: 'Insta360 官方 APP 社区后端',
    org: '影石创新 · 高级后端工程师',
    x: 52,
    y: 62,
    summary: '扛起 20 万+ DAU 全球社区高并发后端，完成二级缓存防击穿、核心推荐 P99 降幅 61% 与多渠道钻石支付一致。',
    milestone: '2024 年度价值观贡献奖（全公司前 2.4%）',
  },
  {
    id: 'insight',
    region: '拉聂尔鸟望台 · 升空',
    altitude: '+0780m',
    period: '2024.12 -- 2026.01',
    title: 'Insight 智能会议 AI 平台',
    org: '影石创新 · Insight AI 产品线',
    x: 72,
    y: 36,
    summary: '转战 AI 产品线，落地 99.9% 成功率 TMF 长任务流水线、LiteLLM AI Gateway 治理与三地双区跨会议溯源 RAG。',
    milestone: '2025 年度“影石英雄” · 三地生产零 P0',
  },
  {
    id: 'cloud-agent',
    region: '初始空岛之巅 · 云端',
    altitude: '+1480m',
    period: '2026.02 -- 至今',
    title: '云端 AI Agent 平台 & ATP SDLC',
    org: '影石创新 · 核心架构 / 网关负责人',
    x: 89,
    y: 18,
    summary: '主导多云 microVM 沙箱与多副本网关架构升级、独立构建 22 工具无状态 MCP 网关，共建公司级 ATP 测试闭环。',
    milestone: '百万 AI 基金优秀项目 · 1.6 万+ 次自动执行',
  },
];

export const KOROKS: KorokItem[] = [
  {
    id: 1,
    location: '空岛风车',
    zone: 'sky',
    clue: '首屏微风里的迷你风车',
    trivia: '呀哈哈！冷知识：我从 20 万+ DAU 社区后端转战 AI 产品线两年，最顺手的“大师剑”是 Java 高并发 + 云端 Agent 沙箱！',
  },
  {
    id: 2,
    location: '卡带架小绿叶',
    zone: 'surface',
    clue: 'Switch 卡带槽旁晃动的树叶',
    trivia: '呀哈哈！Insight 的 22 个 MCP 工具是我独立从 0 撸出来的，Cursor 装上就能直接查会议纪要和跨会议 RAG！',
  },
  {
    id: 3,
    location: '装备栏小石堆',
    zone: 'surface',
    clue: '技能背包角落藏着一块小石头',
    trivia: '呀哈哈！多云沙箱运行时统一抽象了 K8s / 阿里云 FC / AWS AgentCore，攻克了跨云空闲销毁连接反转与活跃升级死锁，唤醒 P50 仅 1.6–3.5s！',
  },
  {
    id: 4,
    location: '足迹图蒲公英',
    zone: 'depths',
    clue: '英雄的足迹旁飘荡的蒲公英',
    trivia: '呀哈哈！ATP 平台已接入 4 个团队 7 个项目、累计执行 1.6 万+ 次，97.4% 无人值守并主动发现线上/集成问题 50+ 次！',
  },
  {
    id: 5,
    location: '女神圣坛嫩芽',
    zone: 'depths',
    clue: '海利亚女神像边闪烁的绿芽',
    trivia: '呀哈哈！你在海拉鲁收集齐线索啦！额外赠送 2 颗金色临时心之容器，欢迎点一下女神像带走我的 PDF 简历~',
  },
];

export const DRAGON_QUOTES = [
  '白龙之鳞 · 工程信条：模型决定下限，Harness（沙箱、上下文、工具与反馈环）决定 Agent 生产上限。',
  '白龙之鳞 · 架构笔记：确定性链路用 Workflow（99.9% 稳如磐石），开放探索任务交给云端 Agent。',
  '白龙之鳞 · 排障铁律：上线前先做最小云上 PoC，往往能提前避开最致命的架构假设。',
];
