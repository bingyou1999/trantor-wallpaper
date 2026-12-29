# 川陀暮光 · 穹顶重光

可直接安装的成品见 [Releases](https://github.com/bingyou1999/trantor-wallpaper/releases/latest) 和[安装指南](../../INSTALL.md)。仓库保留可编辑工程。下文的路径均相对于仓库根目录，生成的 `outputs/Trantor-Renewal/` 默认不受 Git 跟踪。

## 本次画面

- 摄影机固定，星球每 180 秒同向旋转一圈。经过背面时自转略微放缓，转回正面后皇宫和环轨回到开场位置。
- 第 109 秒可见原来的大断口。下层走廊亮灯，船港升起，支架与板块分区闭合。第 122 秒起恢复航班，第 129 秒能看见盛世中的完整港区。到第 145 秒正面从右侧转回时，背面和交界已经全部复原。
- `Trantor-Return-60fps.mp4` 是第 104 到 149 秒的原速片段，便于评估实际过渡节奏。完整循环使用 `Trantor-1440p.mp4` 或 `Trantor-2160p60.mp4`。发布页提供两款软件的安装包和对应的 60 FPS 版本。
- `Return-Sequence.png` 按时间展示背面从废墟到船港复航的四个阶段。

## 编辑位置

- `structure.js` 保留原皇宫布局的随机序列。穹顶共七圈，最后三圈与 `terminal` 是覆盖背面的屋面及船港。背面中心以废墟原画中的断口定位，坐标为 880 单位图面上的 (539, 332)。`fall` 计算每片结构的倒塌与恢复时间。屏幕外的遮挡判断用完好、破损两套顶点共同计算。
- `template.html` 中的 `orbitAt` 同时用于城体和船港。无论哪个方向正对镜头，`world.vert` 都按相同的全局时间更新建筑。`world.frag` 负责下层灯窗、断口、林地与穹顶材质。`navigation.js` 负责航路、船港灯、残骸与桥灯。大改高度图时需要在 `structure.js` 的 `batches` 中同步检查用于遮挡的最小地表半径。
- `staging` 是内嵌的 16 张渲染图，`elements` 是 9 张独立背景及轨道图层，`originals` 是 5 张未合成的美术原稿。`Trantor-Layers.zip` 中有独立可重建的渲染代码和分层素材。

## 重建和核验

在项目根目录执行下列命令可以重建两个网页到独立的预览目录，避免覆盖发布版。只需 Node.js，构建和播放都无需联网。

```powershell
node work/revival/build.cjs work/revival/preview --fast
```

单独解压分层包后，可在解压目录执行 `node rebuild.cjs rebuilt --fast`。两种方式都已核对过发布文件。发布版文件记录在 `baseline.sha256`，每条路径都相对于项目根目录。

以下脚本可能覆盖同名输出。另做版本前请更换目标目录。渲染和录制依赖 Playwright 与 Chrome，视频处理使用 FFmpeg 和 FFprobe，图像检查和打包使用 Python、Pillow 与 NumPy。

需要自己打包时，先在仓库根目录执行以下命令。第 2 步和第 4 步需要本机已安装 Chrome 且 Node.js 能加载 playwright。第 3 步需要 Python 3.10 或以上版本和 Pillow。原始素材已包含在仓库中，打包无需重画。

```sh
node work/revival/build.cjs outputs/Trantor-Renewal --fast
node work/revival/render.cjs still
python work/revival/variants.py
node work/revival/smoke.cjs
```

`variants.py` 会用 `04-Reborn.png` 生成缩略图，将 30 FPS 安装包写在输出目录根部，60 FPS 安装包写入 `60fps/`。另外解压出的 `work/revival/validated/` 只用于测试。若已从静帧合集取出 `04-Reborn.png` 并放到输出目录，可跳过第 2 步。浏览器和图像编码库的版本会影响重新渲染的静帧及缩略图。

## 制作脚本

- `render.cjs still` 输出五张静帧。`assemble.py` 生成四帧总览、说明和分层包。`variants.py` 调用 `pack.py` 生成两档帧率的宿主包，`smoke.cjs` 验证它们的解压入口。
- `opener.cjs` 录制背面原速片段，`feature.cjs` 录制 1440p30，`uhd.cjs` 录制 2160p60。每帧使用独立时间样本。36 秒总览从 1440p 正片每 5 帧取一帧，在 1600 × 900 下以 30 帧每秒播放。
- `cycle.cjs` 在离线浏览器里固定四个角度，检查每个方向在盛世、衰败、复兴时的画面变化。还检查了旋转方向、循环接缝和各次渲染切换点，数据在 `cycle.json`。仅测试期间固定角度，不改变成品。
- `verify.cjs --soak` 测试实时播放、宿主事件、图形上下文丢失恢复和跨周期运行，数据在 `verified.json`。`benchmark.cjs` 用于分辨率测试。浏览器测试不代表壁纸宿主内的实际帧率。
- `heap.cjs` 可以接收两个独立 HTML 路径，读取垃圾回收后的 JavaScript 内存，并核对 22 个时刻渲染的 PNG 摘要。当前版本在上传几何体后释放顶点和索引的临时数组。该改动在默认版实测减少约 45.7 MiB 的 JavaScript 内存，画面摘要相同。
- `render.cjs shot 3840 0.4 109 119.5 129 145` 生成检查 4K 正片所需的参考帧。`inspect_movie.py` 检查编码、时间戳和参考帧，`check.py` 逐帧检查卡顿、黑帧与接缝。`pacing.cjs` 及 `media.cjs` 用浏览器检查视频回环。
