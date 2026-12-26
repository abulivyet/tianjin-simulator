# 海河漫游 · Tianjin Simulator

[进入天津 · Explore in 3D](https://abulivyet.github.io/tianjin-simulator/)　·　[45 秒实录 · Watch](https://abulivyet.github.io/tianjin-simulator/media/haihe.mp4)　·　[English](README.en.md)　·　[建模笔记与资料](SCENES.md)

[![天津之眼与永乐桥，浏览器实时渲染](media/eye.webp)](https://abulivyet.github.io/tianjin-simulator/)

黄昏时从天津之眼出发，沿河穿过八座桥，到天津站看灯亮起来。你也可以在古文化街码头上岸，穿过张自忠路，坐到观光巴士的第二层。

**8.1 公开体验版** · 开源探物　｜　[Based on Toronto by Houssam Haidar](https://github.com/hhaidar/toronto-simulator)

## 从哪里开始

| [古文化街](https://abulivyet.github.io/tianjin-simulator/play.html#street) | [津塔](https://abulivyet.github.io/tianjin-simulator/play.html#tower) | [天津站](https://abulivyet.github.io/tianjin-simulator/play.html#station) |
| --- | --- | --- |
| ![古文化街南门](media/street.webp) | ![大沽桥旁的津塔](media/tower.webp) | ![天津站站前广场](media/station.webp) |
| 走过津门故里牌楼 | 从空中看海河拐弯 | 到站前广场抬头看钟楼 |

在开启硬件加速的桌面 Chrome 里打开[体验页](https://abulivyet.github.io/tianjin-simulator/)，选一个起点，再点「进入漫游」。3D 需要 WebGPU。手机可拖动环顾、用摇杆移动。浏览器无法启动 3D 时，首页仍可看四张场景图和 8.0 实机录像。录像有剪辑，镜头间会切换河段。

<img src="media/qr.png" width="148" alt="海河漫游体验页二维码">

| 想做什么 | 操作 |
| --- | --- |
| 看日落和沿线夜景 | 按 T 开启 90 秒航拍，或点「坐游船」，拖动进度条选河段 |
| 步行或飞行 | 拖动视角，WASD 移动，F 切换，E 和 Q 升降 |
| 选景点、看建筑 | M 打开地图，G 和 Shift + G 切换特写 |
| 体验街道 | [登上双层巴士](https://abulivyet.github.io/tianjin-simulator/play.html#bus)，F 在公交站下车 |
| 拍张明信片 | R 切换阵雨，V 切换环境声，点击相机保存 |

## 本地运行

使用 Node.js 24、npm 和 zip 命令。已在 macOS 上构建。仓库包含街区数据、所用上游模块和媒体。常规构建无需重新下载瓦片。

```sh
git clone https://github.com/abulivyet/tianjin-simulator.git
cd tianjin-simulator
npm ci --ignore-scripts
npm run build
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

打开 [localhost:8080](http://localhost:8080/)。离线使用时保留整个 dist 文件夹，在 Chrome 打开 dist/index.html。部署到支持 HTTPS 的静态站点时使用 dist 的内容。main 保存源码，gh-pages 保存网页和对应源码包。

```sh
npm test
# 可选的界面检查需要本机 Chrome、Playwright 和 Sharp
npm install --no-save --package-lock=false playwright sharp
node checks/public.cjs
node checks/closeups.cjs
```

## 这座天津是怎么搭起来的

- **引擎**　沿用 Toronto 的几何、材质与人物控制器模块。PlayCanvas 建立 WebGPU 设备和相机，渲染器与 WGSL 着色器处理街区可见性、阴影、倒影和天气。
- **城市**　route.mjs 定义航线，fabric.json 保存街区数据，traffic8.mjs 控制模拟车流。沿河填充区含 1,306 个经处理的地图轮廓，其中 138 个使用地图高度。另有 3,091 个补充模型。轮廓数不代表现实楼栋数。
- **边界**　约 4.45 公里为模型中的游船航程。建筑立面、部分楼高、商铺和信号灯时序经过简化。巴士仅在古文化街附近往返。场景只供体验，不可用于导航。
- **8.1**　增加四处起点、视频预览和加载失败后的返回入口。音频按需加载。触屏设备使用较小的阴影贴图和招牌图集，并根据帧率调整渲染分辨率。

## 一起完善天津

欢迎在 [Issues](https://github.com/abulivyet/tianjin-simulator/issues) 标出街区、观察方向和具体差异。反馈运行问题时请注明设备、浏览器、起点和操作步骤。下一步优先收集微信真机表现与街景纠错，再考虑五大道和滨江道。请只提交有权分享的参考资料。

## 来源与许可

本项目由开源探物独立改编，基于 [Toronto 指定版本](https://github.com/hhaidar/toronto-simulator/tree/473a7c48f667218ecf96937d62ced18e2529701c)。程序沿用 [Toronto Simulator License 1.0](LICENSE)，包含非暴力使用、可见署名及对应源码条款。无担保。见 [改动记录](NOTICE) 与 [环境声来源](Audio.md)。

[OpenFreeMap](https://openfreemap.org/) · [© OpenMapTiles](https://openmaptiles.org/) · [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)。地图数据和派生数据库按 ODbL 1.0 提供。PlayCanvas 和 Earcut 的许可随构建输出。
