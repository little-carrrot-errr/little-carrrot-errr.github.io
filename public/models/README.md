# 自定义高精度 3D 模型替换槽位（.glb）

本站点内置 Three.js `GLTFLoader` 自动探测机制。默认使用程序化精雕赛璐璐 3D 模型（零外链依赖、秒开）。

如果你想替换为 Sketchfab 等平台下载的超高精度 `.glb` 模型，只需将文件按以下文件名放入本目录（`public/models/`），刷新页面即会自动加载并归一化适配光照与交互动画：

| 文件名 | 用途 | 推荐 Sketchfab 免费 CC 模型参考 |
| :--- | :--- | :--- |
| `master_sword.glb` | 首屏可旋转/可拔出的 3D 大师剑 | [The Master Sword (67k verts)](https://sketchfab.com/3d-models/none-3dd606936ef04ac89914c633efa7e85e) / [BotW Master Sword](https://sketchfab.com/3d-models/none-960299413b0145508040bb8a3c7f8686) |
| `light_dragon.glb` | 3D 天际巡游的王国之泪白龙 | [TotK Light Dragon (49k verts)](https://sketchfab.com/3d-models/none-7fa57d27ec1946dfbd3398e38520403f) |

> 建议：导入前可用 `gltf-transform optimize` 或 Draco 压缩控制单个 `.glb` 在 5MB 以内，以保证 GitHub Pages 首屏秒开体验。
