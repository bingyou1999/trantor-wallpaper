# 川陀暮光 · 穹顶重光

**The Endless Orbit**　｜　Windows 动态壁纸　·　180 秒循环　·　静音　·　离线播放

![川陀的金属穹顶和皇宫灯火，飞船从环轨旁掠过](docs/crown.jpg)

川陀自转一圈，帝国走过一个时代。港口熄灯，金属穹顶从接缝处塌落，背光的断口间露出林地。等到地下走廊重新亮起，第一艘飞船也回到了港口。

[观看 36 秒快览](https://github.com/bingyou1999/trantor-wallpaper/releases/latest/download/Trantor-36s.mp4) · [下载 45 秒原速片段](https://github.com/bingyou1999/trantor-wallpaper/releases/latest/download/Trantor-Return-60fps.mp4) · [全部下载](https://github.com/bingyou1999/trantor-wallpaper/releases/latest) · [中文安装指南](INSTALL.md)

## 下载并安装

**第一次使用建议选 30 FPS。** 只需下载所在行的一个文件。首次打开请稍等几秒，让壁纸载入图像。

| 播放方式 | 30 FPS | 60 FPS |
| --- | --- | --- |
| Lively Wallpaper | [下载 ZIP · 37 MB](https://github.com/bingyou1999/trantor-wallpaper/releases/latest/download/Trantor-Lively.zip) | [下载 ZIP · 37 MB](https://github.com/bingyou1999/trantor-wallpaper/releases/latest/download/Trantor-Lively-60fps.zip) |
| Wallpaper Engine | [下载 ZIP · 37 MB](https://github.com/bingyou1999/trantor-wallpaper/releases/latest/download/Trantor-WallpaperEngine.zip) | [下载 ZIP · 37 MB](https://github.com/bingyou1999/trantor-wallpaper/releases/latest/download/Trantor-WallpaperEngine-60fps.zip) |
| 完整视频 | [1440p · 699 MB](https://github.com/bingyou1999/trantor-wallpaper/releases/latest/download/Trantor-1440p.mp4) | [4K · 1.41 GB](https://github.com/bingyou1999/trantor-wallpaper/releases/latest/download/Trantor-2160p60.mp4) |
| 浏览器预览 | [单文件 HTML](https://github.com/bingyou1999/trantor-wallpaper/releases/latest/download/Trantor.html) | [单文件 HTML](https://github.com/bingyou1999/trantor-wallpaper/releases/latest/download/Trantor-60.html) |

- **Lively Wallpaper**　把下载的 ZIP **直接拖进软件窗口，无需解压**。导入后在壁纸库里点选「川陀暮光 · 穹顶重光」。
- **Wallpaper Engine**　先解压 ZIP。打开「壁纸编辑器」→「创建壁纸」，选择 `Trantor/川陀暮光 · 穹顶重光.html`，确认后在「文件」菜单里应用壁纸。
- **完整视频**　适合希望降低实时渲染负担的设备。将 MP4 导入壁纸软件即可，两个视频均为原速 180 秒。
- **浏览器**　用支持 WebGL 2 的浏览器打开下载好的 HTML，所有素材都已内嵌。

GitHub 的 **Code → Download ZIP** 和 **Source code** 用于下载源码。安装壁纸请使用上表。遇到黑屏、卡顿或导入失败，可查看[安装与排查步骤](INSTALL.md)。

## 背面的复兴

![第 109、119.5、129、145 秒的川陀，从穹顶断裂到港区复航](docs/renewal.jpg)

从左上到右下依次是第 109、119.5、129 和 145 秒。断口之下先恢复供电，接着支架升起，船港复航。皇宫从右侧转回视野时，修好的穹顶已经延伸到了星球背面。

画面按 16∶9 构图，实时版适配 1080p、1440p 和 4K，其他宽高比居中裁切。帧率是实时渲染的目标值。测试设备在 4K 下未稳定达到 60 FPS，支持 H.264 4K 硬解的设备可优先尝试 4K 视频版。

## 源码与素材

下载并解压仓库后，在仓库根目录用 Node.js 执行以下命令。重建网页无需联网或安装 npm 依赖。

```sh
node work/revival/build.cjs outputs/Trantor-Renewal --fast
```

输出文件为 `outputs/Trantor-Renewal/Trantor.html` 和 `outputs/Trantor-Renewal/60fps/Trantor-60.html`。构建会覆盖同名输出。

- [工程说明](work/revival/README.md)记录了几何结构、材质、航路、打包和测试方法。
- [分层工程](https://github.com/bingyou1999/trantor-wallpaper/releases/latest/download/Trantor-Layers.zip)含独立重建脚本。[静帧合集](https://github.com/bingyou1999/trantor-wallpaper/releases/latest/download/Trantor-Stills.zip)含五张原尺寸画面和一张复兴过程图。
- [SHA-256 校验表](https://github.com/bingyou1999/trantor-wallpaper/releases/latest/download/SHA256SUMS.txt)可用于核对下载文件。

本作是受艾萨克·阿西莫夫《基地》系列启发的非官方个人创作。皇宫区比例、穹顶结构、飞船与跃迁光迹均为美术演绎。
