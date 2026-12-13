# 王卓航（Wang Zhuohang）· 个人主页（Hyrule × Switch OLED Edition）

访问地址：`https://little-carrrot-errr.github.io`

## 核心特色设计（真实度 × 创意度 × 还原度）
- **双时代视觉一键切换**：默认《王国之泪》大空岛晨曦 × 普尔亚平板（佐纳乌翠绿 + 古金 + 双层内嵌石板边框），顶部一键切换《旷野之息》海拉鲁平原暮空 × 希卡之石（希卡电光蓝）。
- **Three.js 实时 3D 赛璐璐大师剑圣坛 & 3D 白龙**：支持拖拽 360° 观赏时之石座，长按/连点「拔出大师剑」触发蓄力与觉醒圣光（同步联动精力轮消耗）；点击天际盘旋的 3D 白龙拾取「白龙之鳞」工程信条；同时支持在 `public/models/` 中放入 Sketchfab 下载的 `master_sword.glb` / `light_dragon.glb` 自动热替换。
- **Nintendo Switch OLED《王国之泪》限定机 × 实体原画卡带**：4 张核心工程项目化作带独立海拉鲁原画封面的 Switch 卡带（云端 AI Agent 平台 / ATP Agent-Native SDLC / 智能会议平台 × LiteLLM × RAG / 20万+ DAU 社区），点击或按 `1–4` 插入顶部卡槽切换展示，佐纳乌金纹 Joy-Con 方向键与 `A/B/X/Y` 键均可真实交互。
- **正宗游戏内 HUD 系统**：左上角红心容器（全收集呀哈哈赠送 +2 颗金色临时心）+ 滚动/拔剑动态精力轮；右下角《王国之泪》三层高度小地图（空岛 / 地面 / 圣坛实时 `X/Y/Z` 坐标）+ 希卡感应器（靠近隐藏呀哈哈自动脉冲提示）。
- **创意玩法 · 装备背包 & 佐纳乌「余料建造（FUSE）」实验室**：采用正宗 BotW/TotK 背包网格与武器属性图鉴展示技术栈，并可自由组合「基础架构 × AI 余料」锻造 9 种真实工程战力（含 1 个神级隐藏配方）。
- **创意玩法 · 「英雄的足迹（Hero's Path）」履历轨迹地图**：高亮翡翠绿动态轨迹串联本科、硕士与影石三阶段成长里程碑，支持一键重放足迹动画。
- **海利亚女神像原画圣坛 & 极简简历速览**：点击祈祷恢复心之容器并直接下载脱敏 PDF 简历或复制邮箱；顶部保留一键「极简速览」无特效模式，照顾赶时间的 HR 与面试官。

## 本地运行
```bash
npm install
npm run dev
```

## 自定义高模替换（可选）
参见 [public/models/README.md](public/models/README.md)，将 Sketchfab 下载的 `.glb` 模型放入 `public/models/` 即可自动加载。

## 发布到 GitHub Pages（`little-carrrot-errr.github.io`）
推送至 `main` 分支，GitHub Actions（`.github/workflows/deploy.yml`）会自动构建 `dist/` 并部署。
