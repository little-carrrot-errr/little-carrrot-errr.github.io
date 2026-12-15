export type JoJoRole = 'jojo' | 'ally' | 'villain';

export type JoJoPartNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type StatGrade = 'A' | 'B' | 'C' | 'D' | 'E' | '∞' | '?' | 'S';

export interface JoJoPartMeta {
  part: JoJoPartNumber;
  partCode: string;
  cnTitle: string;
  enTitle: string;
  jpTitle: string;
  eraTag: string;
  coreTheme: string;
  /** 主主题色 */
  primary: string;
  /** 辅强调色 */
  secondary: string;
  /** 浅色卡片底色 */
  softBg: string;
  /** 深色横幅背景渐变 */
  bannerGradient: string;
  /** 标签对比文字色 */
  badgeText: string;
}

export interface JoJoCharacterCard {
  id: string;
  part: JoJoPartNumber;
  role: JoJoRole;
  name: string;
  enName: string;
  alias: string;
  portraitUrl: string;
  abilityType: '波纹' | '吸血鬼' | '究极生物' | '替身' | '黄金回旋';
  standName: string;
  standEn: string;
  sfx: string;
  quote: string;
  bio: string;
  abilityDesc: string;
  highlightMoment: string;
  tags: string[];
  stats: {
    power: StatGrade;
    speed: StatGrade;
    range: StatGrade;
    stamina: StatGrade;
    precision: StatGrade;
    potential: StatGrade;
  };
}

export const JOJO_ROLE_META: Record<
  JoJoRole,
  { label: string; shortLabel: string; bg: string; text: string; icon: string }
> = {
  jojo: {
    label: 'JOJO 主角团',
    shortLabel: 'JOJO 主角',
    bg: '#FFD23F',
    text: '#1A1310',
    icon: '★',
  },
  ally: {
    label: '核心配角',
    shortLabel: '核心配角',
    bg: '#0FA3B1',
    text: '#FFFFFF',
    icon: '◆',
  },
  villain: {
    label: '核心反派团',
    shortLabel: '核心反派',
    bg: '#E62958',
    text: '#FFFFFF',
    icon: '☠',
  },
};

/**
 * JOJO 第 1–7 部动画核心标题与专属主题色配置
 */
export const JOJO_PARTS: JoJoPartMeta[] = [
  {
    part: 1,
    partCode: 'PART 1',
    cnTitle: '幻影之血',
    enTitle: 'PHANTOM BLOOD',
    jpTitle: 'ファントムブラッド',
    eraTag: '1880s 英国 · 石鬼面与宿命起源',
    coreTheme: '绅士荣耀与黄金精神的起点——以太阳波纹对抗超越人类的黑暗野心。',
    primary: '#1D4ED8',
    secondary: '#DC2626',
    softBg: '#EFF6FF',
    bannerGradient: 'linear-gradient(135deg, #0F172A 0%, #1E3A8A 55%, #7F1D1D 100%)',
    badgeText: '#FFFFFF',
  },
  {
    part: 2,
    partCode: 'PART 2',
    cnTitle: '战斗潮流',
    enTitle: 'BATTLE TENDENCY',
    jpTitle: '戦闘潮流',
    eraTag: '1938 欧美 · 柱之男与艾哲红石',
    coreTheme: '不按套路出牌的智斗狂潮——机智、羁绊与齐贝林之魂的热血传承。',
    primary: '#15803D',
    secondary: '#F59E0B',
    softBg: '#F0FDF4',
    bannerGradient: 'linear-gradient(135deg, #052E16 0%, #166534 52%, #B45309 100%)',
    badgeText: '#FFFFFF',
  },
  {
    part: 3,
    partCode: 'PART 3',
    cnTitle: '星尘斗士',
    enTitle: 'STARDUST CRUSADERS',
    jpTitle: 'スターダストクルセイダース',
    eraTag: '1989 东京 → 开罗 · 50日远征',
    coreTheme: '替身时代正式开启！横跨亚非的五十日星尘旅途，终结百年宿怨。',
    primary: '#3730A3',
    secondary: '#EAB308',
    softBg: '#EEF2FF',
    bannerGradient: 'linear-gradient(135deg, #0B1026 0%, #312E81 55%, #854D0E 100%)',
    badgeText: '#FFFFFF',
  },
  {
    part: 4,
    partCode: 'PART 4',
    cnTitle: '不灭钻石',
    enTitle: 'DIAMOND IS UNBREAKABLE',
    jpTitle: 'ダイヤモンドは砕けない',
    eraTag: '1999 日本杜王町 · 黄金精神之街',
    coreTheme: '在宁静明媚的杜王町守护日常与伙伴，对抗潜伏暗处的“平静生活”恶魔。',
    primary: '#9333EA',
    secondary: '#F472B6',
    softBg: '#FAF5FF',
    bannerGradient: 'linear-gradient(135deg, #2E1065 0%, #7E22CE 55%, #DB2777 100%)',
    badgeText: '#FFFFFF',
  },
  {
    part: 5,
    partCode: 'PART 5',
    cnTitle: '黄金之风',
    enTitle: 'GOLDEN WIND',
    jpTitle: '黄金の風',
    eraTag: '2001 意大利 · 热情组织与命运之箭',
    coreTheme: '漆黑荒野中劈开前路的觉悟——以梦想改写命运的黄金镇魂曲。',
    primary: '#E62958',
    secondary: '#FFD23F',
    softBg: '#FFF1F2',
    bannerGradient: 'linear-gradient(135deg, #4C0519 0%, #BE123C 55%, #CA8A04 100%)',
    badgeText: '#FFFFFF',
  },
  {
    part: 6,
    partCode: 'PART 6',
    cnTitle: '石之海',
    enTitle: 'STONE OCEAN',
    jpTitle: 'ストーンオーシャン',
    eraTag: '2011 佛罗里达 · 绿海豚街监狱',
    coreTheme: '打破名为命运的牢笼——以柔韧丝线编织自由与希望，直面天堂加速。',
    primary: '#0D9488',
    secondary: '#A3E635',
    softBg: '#F0FDFA',
    bannerGradient: 'linear-gradient(135deg, #042F2E 0%, #0F766E 55%, #4D7C0F 100%)',
    badgeText: '#FFFFFF',
  },
  {
    part: 7,
    partCode: 'PART 7',
    cnTitle: '飙马野郎',
    enTitle: 'STEEL BALL RUN',
    jpTitle: 'スティール・ボール・ラン',
    eraTag: '1890 横贯北美 · 黄金回旋与圣人遗体',
    coreTheme: '从负起点重新站起的成长史诗——追寻无限黄金矩形回旋的自由西部之歌。',
    primary: '#0284C7',
    secondary: '#F59E0B',
    softBg: '#F0F9FF',
    bannerGradient: 'linear-gradient(135deg, #082F49 0%, #0369A1 55%, #D97706 100%)',
    badgeText: '#FFFFFF',
  },
];

export const JOJO_PART_MAP: Record<JoJoPartNumber, JoJoPartMeta> = JOJO_PARTS.reduce(
  (acc, item) => {
    acc[item.part] = item;
    return acc;
  },
  {} as Record<JoJoPartNumber, JoJoPartMeta>
);

/**
 * JOJO 第 1–7 部全明星 18 人角色卡图鉴
 * - 7 位 JOJO 主角（第 1–7 部全员集齐）
 * - 4 位人气核心配角（西撒、花京院、布加拉提、杰洛）
 * - 7 位核心反派 BOSS（第 1–7 部反派团全员集齐）
 */
export const JOJO_CHARACTERS: JoJoCharacterCard[] = [
  // ==================== PART 1 · 幻影之血 (2) ====================
  {
    id: 'jonathan',
    part: 1,
    role: 'jojo',
    name: '乔纳森·乔斯达',
    enName: 'Jonathan Joestar',
    alias: '初代 JOJO · 黄金精神之源',
    portraitUrl: '/art/jojo-araki-jonathan.webp',
    abilityType: '波纹',
    standName: '太阳波纹呼吸',
    standEn: 'HAMON · SUNLIGHT YELLOW OVERDRIVE',
    sfx: '波紋!!',
    quote: '「为了绅士的荣耀，明知必败也要挺身而出！」',
    bio: '一切传奇的起点。出身英国贵族却毫无骄矜之气，拥有如太阳般纯粹炽热的正义感与高洁灵魂，即使面对宿敌迪奥也始终怀抱悲悯与尊重。',
    abilityDesc: '通过特殊呼吸法在血液中产生与太阳光波长相同的金色生命能量“波纹”，可强化体魄、传导烈焰并彻底净化吸血鬼与尸生人。',
    highlightMoment: '大西洋客轮火海中紧抱迪奥的头颅，以生命守护爱人与后代血脉的最后一刻。',
    tags: ['初代绅士', '山吹色波纹疾走', '高洁灵魂'],
    stats: { power: 'A', speed: 'B', range: 'D', stamina: 'A', precision: 'B', potential: 'A' },
  },
  {
    id: 'dio1',
    part: 1,
    role: 'villain',
    name: '迪奥·布兰度',
    enName: 'Dio Brando',
    alias: '石鬼面吸血鬼 · 恶之救世主',
    portraitUrl: '/art/jojo-araki-dio1.webp',
    abilityType: '吸血鬼',
    standName: '石鬼面 · 气化冷冻法',
    standEn: 'STONE MASK · VAPORIZATION FREEZE',
    sfx: 'WRYYY!!',
    quote: '「我不做人了，JOJO!!」',
    bio: '诞生于伦敦贫民窟的野心家，阴险优雅又极富魅惑力。他摒弃人性戴上石鬼面化为不死吸血鬼，亲手开启跨越百年的乔斯达家族宿命纠葛。',
    abilityDesc: '拥有超人恢复力与肉体操控能力：可将接触者的水分瞬间蒸发结冰（气化冷冻法），并从双眼高压喷射贯穿石柱的“空裂眼刺惊”。',
    highlightMoment: '在燃烧的乔斯达大宅高喊「我不做人了，JOJO！」，戴上染血石鬼面蜕变为恶之帝王。',
    tags: ['石鬼面', '气化冷冻法', '空裂眼刺惊'],
    stats: { power: 'A', speed: 'A', range: 'C', stamina: 'A', precision: 'B', potential: 'A' },
  },

  // ==================== PART 2 · 战斗潮流 (3) ====================
  {
    id: 'joseph',
    part: 2,
    role: 'jojo',
    name: '乔瑟夫·乔斯达',
    enName: 'Joseph Joestar',
    alias: '二代 JOJO · 智斗与逃跑大师',
    portraitUrl: '/art/jojo-araki-joseph.webp',
    abilityType: '波纹',
    standName: '波纹诡计 & 紫色隐者',
    standEn: 'HAMON TRICKS & HERMIT PURPLE',
    sfx: 'ゴゴゴ!!',
    quote: '「你的下一句话是——『怎么可能，我居然中计了！』」',
    bio: '乔纳森之孙，机敏狡黠、嘴炮满分却极重情义。不靠蛮力硬刚，擅长心理博弈与奇思妙想，把钢球、毛线、手雷甚至火山都变成致胜棋子。',
    abilityDesc: '将波纹与魔术师般的临场机关结合（波纹钢球、丝线陷阱），并能借由超强观察力精准预判对手的下一句台词与下一步行动。',
    highlightMoment: '面对究极生物卡兹，巧借艾哲红石引发火山大喷发，将不死神明直接送上外太空。',
    tags: ['你的下一句话', '智斗天花板', '战术撤退'],
    stats: { power: 'B', speed: 'A', range: 'C', stamina: 'A', precision: 'A', potential: 'A' },
  },
  {
    id: 'caesar',
    part: 2,
    role: 'ally',
    name: '西撒·安东尼奥·齐贝林',
    enName: 'Caesar Anthonio Zeppeli',
    alias: '泡沫贵公子 · 齐贝林之魂',
    portraitUrl: '/art/jojo-araki-caesar.webp',
    abilityType: '波纹',
    standName: '肥皂泡波纹 · 太阳棱镜',
    standEn: 'BUBBLE LAUNCHER & SHABON LENS',
    sfx: 'シャボン!!',
    quote: '「JOJO！这是我最后的波纹了，你收下吧！！」',
    bio: '一代导师齐贝林男爵之孙，表面风流骄傲、内心炽热忠诚。从与乔瑟夫针锋相对到成为生死挚友，以华丽而致命的泡沫波纹践行家族荣耀。',
    abilityDesc: '将特制肥皂泡包裹高速波纹，既可化作锋利切割圆盘（气泡割刀），也能浮空形成折射烈日聚焦轰炸的“肥皂泡透镜”。',
    highlightMoment: '在废弃旅馆孤身死战瓦姆乌，临终用最后的血泡托起头带与解药，留给挚友乔瑟夫。',
    tags: ['肥皂泡透镜', '齐贝林羁绊', 'SHIZAAA'],
    stats: { power: 'B', speed: 'A', range: 'B', stamina: 'B', precision: 'A', potential: 'B' },
  },
  {
    id: 'kars',
    part: 2,
    role: 'villain',
    name: '卡兹',
    enName: 'Kars',
    alias: '柱之男领袖 · 究极生物',
    portraitUrl: '/art/jojo-araki-kars.webp',
    abilityType: '究极生物',
    standName: '辉彩滑刀 · 究极生命形态',
    standEn: 'LIGHT MODE · ULTIMATE LIFEFORM',
    sfx: 'ドドド!!',
    quote: '「顶点的位置，永远只属于究极生物一人！」',
    bio: '石鬼面的创造者、柱之男一族的天才首领。为克服阳光弱点追寻艾哲红石千年，最终蜕变为兼具地球所有生物基因与不死之身的究极存在。',
    abilityDesc: '双臂伸出高速微锯齿反光骨刃“辉彩滑刀”；进化为究极生物后不怕阳光、智商 400、可任意化作生物羽翼并释放超越人类百倍的灼热波纹。',
    highlightMoment: '戴上镶嵌艾哲红石的石鬼面，在晨光中展开双翼迎来进化——最终却在宇宙真空停止了思考。',
    tags: ['究极生物', '辉彩滑刀', '停止了思考'],
    stats: { power: 'A', speed: 'A', range: 'B', stamina: '∞', precision: 'A', potential: 'E' },
  },

  // ==================== PART 3 · 星尘斗士 (3) ====================
  {
    id: 'jotaro',
    part: 3,
    role: 'jojo',
    name: '空条承太郎',
    enName: 'Jotaro Kujo',
    alias: '三代 JOJO · 无敌的白金之星',
    portraitUrl: '/art/jojo-araki-jotaro.webp',
    abilityType: '替身',
    standName: '白金之星',
    standEn: 'STAR PLATINUM',
    sfx: 'オラァ!!',
    quote: '「やれやれだぜ（真是够了）……你失败的原因只有一个，那就是你惹怒了我。」',
    bio: 'JOJO 系列最具代表性的硬汉主角。外表冷峻寡言、帽子与头发融为一体，实则内心极度温柔可靠，为了拯救母亲率领星尘斗士跨越半个地球。',
    abilityDesc: '近距离力量型顶点替身：光速连打、毫米级精密动作与超凡动态视力，更在开罗决战中觉醒与 DIO 同类型的「白金之星·世界」时间停止。',
    highlightMoment: '开罗街头在 DIO 的时停领域中微动手指，以冷静到极致的心理战和拳头终结百年宿敌。',
    tags: ['白金之星', '欧拉连打', '真是够了'],
    stats: { power: 'A', speed: 'A', range: 'C', stamina: 'A', precision: 'A', potential: 'A' },
  },
  {
    id: 'kakyoin',
    part: 3,
    role: 'ally',
    name: '花京院典明',
    enName: 'Noriaki Kakyoin',
    alias: '绿宝石骑士 · 孤独的智将',
    portraitUrl: '/art/jojo-araki-kakyoin.webp',
    abilityType: '替身',
    standName: '法皇之绿',
    standEn: 'HIEROPHANT GREEN',
    sfx: 'ドドド!!',
    quote: '「半径 20 米的绿宝石水花——接招吧，DIO！」',
    bio: '从童年便因替身能力而倍感孤独的优等生，遇见承太郎与同伴后收获了人生最珍贵的五十天。冷静敏锐、爱吃樱桃，是队伍里最沉着的战术大脑。',
    abilityDesc: '可将身体展开成细密翠绿丝线布下全范围感应结界，并发射高压结晶弹幕“绿宝石水花”，远距离封锁与侦察能力一流。',
    highlightMoment: '在开罗夜空张开半径 20 米绿宝石结界，用生命最后一道绿宝石水花击碎钟楼，破解“世界”的秘密。',
    tags: ['法皇之绿', '20米结界', '最后的讯息'],
    stats: { power: 'C', speed: 'B', range: 'A', stamina: 'B', precision: 'C', potential: 'D' },
  },
  {
    id: 'dio3',
    part: 3,
    role: 'villain',
    name: 'DIO',
    enName: 'DIO',
    alias: '时间支配者 · 恶之帝王',
    portraitUrl: '/art/jojo-araki-dio.webp',
    abilityType: '替身',
    standName: '世界',
    standEn: 'THE WORLD',
    sfx: '無駄ァ!!',
    quote: '「ザ・ワールド（THE WORLD）！时间停止吧！」',
    bio: '沉睡大西洋百年后苏醒的帝王，凭借致命的个人魅力令无数替身使者俯首称臣。在开罗暗影中统治恐惧，视“超越人类与时间”为唯一真理。',
    abilityDesc: '拥有与白金之星匹敌的近战怪力，以及令人绝望的绝对能力——暂停整个世界的时间（最高达 9 秒），在静止空间中布下飞刀阵甚至搬来压路机。',
    highlightMoment: '开罗夜幕下高喊「THE WORLD！」定格整座城市，随后举起黄色压路机从天而降名震动漫史。',
    tags: ['时间停止', '压路机', '木大木大'],
    stats: { power: 'A', speed: 'A', range: 'C', stamina: 'A', precision: 'B', potential: 'B' },
  },

  // ==================== PART 4 · 不灭钻石 (2) ====================
  {
    id: 'josuke',
    part: 4,
    role: 'jojo',
    name: '东方仗助',
    enName: 'Josuke Higashikata',
    alias: '四代 JOJO · 杜王町守护者',
    portraitUrl: '/art/jojo-araki-josuke.webp',
    abilityType: '替身',
    standName: '疯狂钻石',
    standEn: 'CRAZY DIAMOND',
    sfx: 'ドラァ!!',
    quote: '「喂……你刚才，是不是吐槽我的发型了？！」',
    bio: '阳光善良、有点爱贪小便宜的杜王町高中生。平时温柔随和，唯独被吐槽致敬救命恩人的牛排头发型时会瞬间暴走，拥有全系列最温暖的治愈之心。',
    abilityDesc: '「最温柔的力量」——可将任何破损物体或伤势瞬间修复还原至原本状态，也能通过错位重组把碎片变成墙体、陷阱或追踪武器（唯独无法治疗自己）。',
    highlightMoment: '负重伤仍冷静运用干涸血迹与碎玻璃追踪归位，以智慧与胆识一步步逼入绝境中的吉良吉影。',
    tags: ['疯狂钻石', '最温柔的能力', '牛排头'],
    stats: { power: 'A', speed: 'A', range: 'D', stamina: 'B', precision: 'B', potential: 'C' },
  },
  {
    id: 'kira',
    part: 4,
    role: 'villain',
    name: '吉良吉影',
    enName: 'Yoshikage Kira',
    alias: '杜王町潜伏者 · 平静生活执念者',
    portraitUrl: '/art/jojo-araki-kira.webp',
    abilityType: '替身',
    standName: '杀手皇后',
    standEn: 'KILLER QUEEN',
    sfx: 'ボムッ!!',
    quote: '「我叫吉良吉影，33 岁……我只想像植物一样过着平静的生活。」',
    bio: '与统治世界的反派截然不同，他只是藏身普通上班族外衣下的完美主义猎手。极端迷恋平凡安稳的日常，却对任何威胁自己“平静生活”的人毫不留情。',
    abilityDesc: '三重炸弹能力：第一炸弹将触碰物变为无痕起爆物；第二炸弹“穿心攻击”为几乎无敌的热源追踪战车；第三炸弹“败者食尘”可将时间倒流一小时并抹除知情者。',
    highlightMoment: '被逼到绝境后在箭的二次贯穿下觉醒「败者食尘」，让早人陷入令人窒息的无限循环早晨。',
    tags: ['杀手皇后', '败者食尘', '平静的生活'],
    stats: { power: 'A', speed: 'B', range: 'D', stamina: 'B', precision: 'B', potential: 'A' },
  },

  // ==================== PART 5 · 黄金之风 (3) ====================
  {
    id: 'giorno',
    part: 5,
    role: 'jojo',
    name: '乔鲁诺·乔巴拿',
    enName: 'Giorno Giovanna',
    alias: '五代 JOJO · 秧歌巨星梦想家',
    portraitUrl: '/art/jojo-araki-giorno.webp',
    abilityType: '替身',
    standName: '黄金体验 / 镇魂曲',
    standEn: 'GOLD EXPERIENCE REQUIEM',
    sfx: '無駄ァ!!',
    quote: '「我乔鲁诺·乔巴拿，有一个梦想！」',
    bio: '体内同时流淌乔斯达的黄金精神与 DIO 的冷酷果决。年仅 15 岁却沉静如王，为杜绝毒品侵蚀那不勒斯街头，毅然潜入黑帮“热情”立志登上顶点。',
    abilityDesc: '“黄金体验”可赋予无机物生命（化作动植物或填补人体器官）；被箭选中进化为「黄金体验镇魂曲（GER）」后，可将对手的一切行动与意志永远归零。',
    highlightMoment: '罗马斗兽场中箭穿替身，在被删除的时间里镇魂曲独立苏醒，宣告老板“永远无法到达真实”。',
    tags: ['黄金体验', '镇魂曲归零', '我有梦想'],
    stats: { power: '?', speed: '?', range: '?', stamina: '?', precision: '?', potential: '?' },
  },
  {
    id: 'bucciarati',
    part: 5,
    role: 'ally',
    name: '布鲁诺·布加拉提',
    enName: 'Bruno Bucciarati',
    alias: '护卫小队灵魂 · 漆黑觉悟之光',
    portraitUrl: '/art/jojo-araki-bucciarati.webp',
    abilityType: '替身',
    standName: '钢链手指',
    standEn: 'STICKY FINGERS',
    sfx: 'アリー!!',
    quote: '「所谓觉悟，就是在漆黑的荒野上劈开一条应当迈进的道路！」',
    bio: '温柔如长兄、坚定如磐石的“热情”小队队长。明明早已看透组织黑暗，却始终用一双温暖的手拉起失落的伙伴，被粉丝公认为全系列最具人格魅力的领袖。',
    abilityDesc: '在任何物体、墙壁甚至自己身体上拉开拉链，创造异次元空间用于藏身、穿梭、拆解敌人或延长攻击距离，把平凡能力玩出了大师级上限。',
    highlightMoment: '在威尼斯教堂毅然背叛老板救下特莉休，此后以濒死之躯凭借纯粹意志走完最后征程，化作金云升天。',
    tags: ['钢链手指', '阿里阿里', '黄金队长'],
    stats: { power: 'A', speed: 'A', range: 'C', stamina: 'D', precision: 'C', potential: 'D' },
  },
  {
    id: 'diavolo',
    part: 5,
    role: 'villain',
    name: '迪亚波罗',
    enName: 'Diavolo',
    alias: '热情组织老板 · 隐匿于时间的帝王',
    portraitUrl: '/art/jojo-araki-diavolo.webp',
    abilityType: '替身',
    standName: '绯红之王',
    standEn: 'KING CRIMSON',
    sfx: 'ドォォン!!',
    quote: '「过程已经被我削去——这个世界上只剩下结果！」',
    bio: '统治意大利地下世界的神秘幕后帝王，与托比欧共用躯体。对“身份不被任何人知晓”有着病态偏执，视自己为被命运独宠的绝对王者。',
    abilityDesc: '副替身「墓志铭」可 100% 预知未来 10 秒画面；本体「绯红之王」则能将这 10 秒的时间过程直接“删除”，唯有自己能脱离因果自由绕后绝杀。',
    highlightMoment: '在撒丁岛与罗马夜幕中屡次以时间删除上演窒息压迫，却终在镇魂曲面前坠入无尽的“无法到达真实”。',
    tags: ['绯红之王', '时间删除', '墓志铭预知'],
    stats: { power: 'A', speed: 'A', range: 'E', stamina: 'E', precision: '?', potential: '?' },
  },

  // ==================== PART 6 · 石之海 (2) ====================
  {
    id: 'jolyne',
    part: 6,
    role: 'jojo',
    name: '空条徐伦',
    enName: 'Jolyne Cujoh',
    alias: '六代 JOJO · 破茧自由之蝶',
    portraitUrl: '/art/jojo-araki-jolyne.webp',
    abilityType: '替身',
    standName: '石之自由',
    standEn: 'STONE FREE',
    sfx: 'オラァ!!',
    quote: '「我要从这片名为『石之海』的牢笼里，夺回我的自由与父亲！」',
    bio: '空条承太郎之女，系列首位女性 JOJO 主角。从最初叛逆迷茫的少女，在绿海豚街监狱的步步绝境中蜕变为无畏坚韧、以智取胜的伟大战士。',
    abilityDesc: '可将肉体分解成强韧丝线，用于远距离窃听、缝合伤口、飞荡机动与束缚敌人；聚拢成近战人形时更能打出承袭父亲血脉的刚猛欧拉连击。',
    highlightMoment: '直面 C-MOON 致命反转攻击时瞬间将身体织成“莫比乌斯环”，用拓扑学奇迹硬生生破局。',
    tags: ['石之自由', '莫比乌斯环', '唯一女主JOJO'],
    stats: { power: 'A', speed: 'B', range: 'C', stamina: 'A', precision: 'C', potential: 'A' },
  },
  {
    id: 'pucci',
    part: 6,
    role: 'villain',
    name: '恩里克·普奇',
    enName: 'Enrico Pucci',
    alias: '绿海豚神父 · 天堂引路人',
    portraitUrl: '/art/jojo-araki-pucci.webp',
    abilityType: '替身',
    standName: '白蛇 / C-MOON / 天堂制造',
    standEn: 'MADE IN HEAVEN',
    sfx: '加速!!',
    quote: '「素数能给我勇气……人类的真正幸福，在于提前知晓自己的命运！」',
    bio: 'DIO 挚友兼“上天堂”计划的忠实执行者。他从不认为自己在作恶，而是怀着近乎悲壮的传教士信念，不惜一切代价要把全人类带向他心中的“觉悟天堂”。',
    abilityDesc: '历经三段进化：夺取记忆与替身 DISC 的「白蛇」→ 颠覆三公里重力的「C-MOON」→ 将全宇宙时间无限加速至奇点重启的「天堂制造」。',
    highlightMoment: '在卡纳维拉尔角迎来新月时刻，发动「天堂制造」让日月化作光带疾转，亲手推动宇宙走向一巡。',
    tags: ['天堂制造', '时间加速', '素数狂魔'],
    stats: { power: 'B', speed: '∞', range: 'C', stamina: 'A', precision: 'C', potential: 'A' },
  },

  // ==================== PART 7 · 飙马野郎 (3) ====================
  {
    id: 'johnny',
    part: 7,
    role: 'jojo',
    name: '乔尼·乔斯达',
    enName: 'Johnny Joestar',
    alias: '七代 JOJO · 从零迈向无限的骑士',
    portraitUrl: '/art/jojo-araki-johnny.webp',
    abilityType: '替身',
    standName: '牙 TUSK (ACT 1–4)',
    standEn: 'TUSK ACT 4 · INFINITE ROTATION',
    sfx: 'チュミミ〜ン!!',
    quote: '「我只是想从『负』变回『零』啊……这一次，我要靠自己的双脚站起来！」',
    bio: '昔日风光无限却因意外下身瘫痪的天才骑师。在遇见杰洛的回旋铁球后重燃希望，带着漆黑意志踏上横贯北美的 SBR 大赛，写下 JOJO 最动人的成长弧光。',
    abilityDesc: '结合黄金回旋不断进化的替身「牙」：从发射旋转爪弹、创造追踪弹孔、潜入空间虫洞，到借由骏马奔跑的黄金矩形踏入无限回旋的 ACT 4，甚至能徒手撕开维度障壁！',
    highlightMoment: '在落马绝境中领悟“Lesson 5”，以无限回旋召唤 TUSK ACT 4 徒手掰开大总统的爱之列车光壁。',
    tags: ['牙 ACT4', '黄金回旋', 'Lesson 5'],
    stats: { power: 'A', speed: 'B', range: 'A', stamina: 'A', precision: 'B', potential: 'E' },
  },
  {
    id: 'gyro',
    part: 7,
    role: 'ally',
    name: '杰洛·齐贝林',
    enName: 'Gyro Zeppeli',
    alias: '铁球回旋大师 · 最好的导师与挚友',
    portraitUrl: '/art/jojo-araki-gyro.webp',
    abilityType: '黄金回旋',
    standName: '回旋铁球 & 扫雷者',
    standEn: 'STEEL BALL & BALL BREAKER',
    sfx: 'ニョホホ!!',
    quote: '「Lesson 5 就是为了这一刻——最绕远的路，才是我最短的捷径！」',
    bio: '那不勒斯王国死刑执行官一族长子，为赦免无辜少年而孤身赴美参赛。爱讲冷笑话、嘴硬心软，是手把手把绝望中的乔尼拉回阳光下的灵魂导师与一生挚友。',
    abilityDesc: '代代相传的“回旋”绝技：赋予两枚翡翠铁球精密自转力，兼具透视医疗、肌肉操控与毁灭性穿透；抵达黄金矩形完美境界时显现超越次元壁的「铁球破坏者」。',
    highlightMoment: '在海风与马蹄声中留下终极一课「Lesson 5」，用笑容与牺牲照亮了乔尼余生的全部道路。',
    tags: ['黄金铁球', '披萨莫扎瑞拉', '最绕远的路'],
    stats: { power: 'A', speed: 'A', range: 'B', stamina: 'B', precision: 'A', potential: 'A' },
  },
  {
    id: 'valentine',
    part: 7,
    role: 'villain',
    name: '法尼·瓦伦泰',
    enName: 'Funny Valentine',
    alias: '第 23 任美国大总统 · 最先拿起餐巾之人',
    portraitUrl: '/art/jojo-araki-valentine.webp',
    abilityType: '替身',
    standName: 'D4C（恶行易施）',
    standEn: 'DIRTY DEEDS DONE DIRT CHEAP',
    sfx: 'どじゃ〜ん!!',
    quote: '「吾心吾行澄如明镜，所作所为皆为正义！」',
    bio: 'SBR 大赛幕后真正主办者、充满铁腕魅力的合众国总统。怀着极度纯粹的爱国执念收集圣人遗体，企图将全世界的幸福留在祖国、把一切不幸转嫁给世界其他角落。',
    abilityDesc: '夹在两个物体之间即可自由往返无数平行世界：不仅能召唤不同维度的自己实现“近乎不死的替身继承”，配合圣人遗体更能展开弹开一切灾厄的「D4C · 爱之列车」。',
    highlightMoment: '经典的“餐巾纸理论”演讲与「どじゃ〜ん！」现身，哪怕面对无限回旋的绝境依然坚持信念直至最后一刻。',
    tags: ['D4C', '爱之列车', '吾心吾行澄如明镜'],
    stats: { power: 'A', speed: 'A', range: 'C', stamina: 'A', precision: 'A', potential: 'A' },
  },
];
