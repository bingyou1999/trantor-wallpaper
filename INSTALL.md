# 《川陀暮光 · 穹顶重光》安装指南

打开 [GitHub 发布页](https://github.com/bingyou1999/trantor-wallpaper/releases/latest)，展开 **Assets**，按你使用的软件选择一个文件。已经有壁纸软件时，无需安装开发工具。下载后即可离线使用。

## 用 Lively Wallpaper 安装

1. 打开 [Lively Wallpaper](https://www.rocksdanister.com/lively/)。如果尚未安装，可从官网选择 Windows 版本。
2. 下载 [Trantor-Lively.zip](https://github.com/bingyou1999/trantor-wallpaper/releases/latest/download/Trantor-Lively.zip)。希望提高目标帧率时可改选 [60 FPS 版](https://github.com/bingyou1999/trantor-wallpaper/releases/latest/download/Trantor-Lively-60fps.zip)。
3. **保留 ZIP 原样**，将整个压缩包拖入 Lively 主窗口，等它导入壁纸库。
4. 点击「川陀暮光 · 穹顶重光」或带有「60 FPS」的对应条目，检查桌面上的星球和飞船是否开始移动。

可对照 [Lively 官方导入说明](https://github.com/lively-community/lively/wiki/Lively-Wallpaper-File)。

## 用 Wallpaper Engine 安装

1. 打开 [Wallpaper Engine](https://store.steampowered.com/app/431960/Wallpaper_Engine/)，下载 [Trantor-WallpaperEngine.zip](https://github.com/bingyou1999/trantor-wallpaper/releases/latest/download/Trantor-WallpaperEngine.zip) 或 [60 FPS 版](https://github.com/bingyou1999/trantor-wallpaper/releases/latest/download/Trantor-WallpaperEngine-60fps.zip)。
2. **将 ZIP 完整解压到独立目录**。如果要试用两个版本，请分别解压，以免覆盖同名 HTML。
3. 从主窗口打开「壁纸编辑器」，在欢迎页选择「创建壁纸」。也可通过「文件」→「新建」回到欢迎页。
4. 选择解压目录下的 **`Trantor/川陀暮光 · 穹顶重光.html`**，确认创建项目。编辑器会复制 HTML 所在文件夹的内容，请保持该文件夹独立。`preview.jpg` 是可选缩略图。
5. 等待预览出现，选择「文件」→「应用壁纸」。本地使用无需上传 Steam 创意工坊。

可对照 [Wallpaper Engine 网页壁纸指南](https://docs.wallpaperengine.io/en/web/first/gettingstarted.html)。

## 改用视频或先在浏览器预览

- **视频壁纸**　选择 [2560 × 1440 · 30 FPS](https://github.com/bingyou1999/trantor-wallpaper/releases/latest/download/Trantor-1440p.mp4) 或 [3840 × 2160 · 60 FPS](https://github.com/bingyou1999/trantor-wallpaper/releases/latest/download/Trantor-2160p60.mp4)。把 MP4 保存在固定位置，然后拖进 Lively 主窗口，或在 Wallpaper Engine 编辑器中用「创建壁纸」导入 MP4。两版都是 180 秒静音循环。
- **网页预览**　下载 [Trantor.html](https://github.com/bingyou1999/trantor-wallpaper/releases/latest/download/Trantor.html) 或 [Trantor-60.html](https://github.com/bingyou1999/trantor-wallpaper/releases/latest/download/Trantor-60.html)，双击后用支持 WebGL 2 的浏览器打开。浏览器窗口只用来预览，设置桌面背景请按上述任一软件的步骤操作。
- **短片**　`Trantor-36s.mp4` 是五倍速总览。`Trantor-Return-60fps.mp4` 只包含第 104 到 149 秒的复兴片段。需要全程原速播放时，请选带有 1440p 或 2160p60 的视频。

## 常见问题

| 现象 | 建议 |
| --- | --- |
| ZIP 无法导入 | 检查文件名。Lively 使用带 `Lively` 的 ZIP，Wallpaper Engine 使用解压后的 HTML。GitHub 的 Source code、分层工程和静帧合集用于制作或查看。 |
| 首次打开黑屏 | 等待素材解码，再确认浏览器或壁纸软件开启硬件加速并支持 WebGL 2。仍无法显示时，尝试完整 MP4。 |
| 动画卡顿或电脑风扇噪声大 | 先用 30 FPS 版，或切到 1440p 视频。60 FPS 实时版在 1440p 及以上降低了抗锯齿和阴影开销，实际帧率仍会受显卡、软件限帧和电源设置影响。 |
| 游戏或全屏窗口出现时壁纸暂停 | 检查壁纸软件中的全屏、节能和暂停规则。 |
| 带鱼屏边缘被裁掉 | 画面以 16∶9 为基准，实时版居中裁切。视频版可尝试在播放器中选择适合屏幕的缩放方式。 |

## 核对文件完整性

从同一发行版下载 [SHA256SUMS.txt](https://github.com/bingyou1999/trantor-wallpaper/releases/latest/download/SHA256SUMS.txt)。在下载目录打开 PowerShell，以下命令以 Lively 默认版为例，其他文件替换文件名即可。

```powershell
Get-FileHash -LiteralPath '.\Trantor-Lively.zip' -Algorithm SHA256
```

将输出的 Hash 与校验表中相同文件名的值逐位比较，大小写可忽略。两者不同请重新下载。

四个安装包均通过解压、入口文件一致性和离线 Chrome 播放测试，也模拟了暂停与恢复。两款软件内的实际导入尚未验证。
