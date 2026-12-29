from pathlib import Path
from zipfile import ZIP_DEFLATED, ZIP_STORED, ZipFile

from PIL import Image


here = Path(__file__).resolve().parent
out = here.parents[1] / "outputs" / "Trantor-Renewal"
layers = here / "elements"
staging = here / "staging"

sheet = Image.new("RGB", (1928, 1088), (9, 10, 20))
for n in range(4):
    path = next(out.glob(f"0{n + 2}-*.png"))
    with Image.open(path) as im:
        if im.size != (2560, 1440):
            raise ValueError(f"Unexpected screenshot size {path.name} {im.size}")
        scaled = im.convert("RGB").resize((960, 540), Image.Resampling.LANCZOS)
        sheet.paste(scaled, (968 * (n % 2), 548 * (n // 2)))
sheet.save(out / "Return-Sequence.png")

guide = """无尽环轨 · 川陀暮光 · 穹顶重光

先看背面
Trantor-Return-60fps.mp4　45 秒原速片段，1080p，60 帧。截取完整循环的第 104 至 149 秒。可从片段第 9 秒看塌口复电，第 15 秒看港口和支架，第 25 秒看完整穹顶，第 41 秒看它和帝都衔接。
Return-Sequence.png　背面的四个连续阶段。按从左至右、从上至下的顺序看，分别是第 109、119.5、129、145 秒。01–05 为 2560 × 1440 的独立静帧，01 是第 0.4 秒的正面。

完整循环
Trantor-36s.mp4　五倍速总览，适合快速浏览。看实际运动速度请用原速片段或正片。
Trantor-1440p.mp4　180 秒，2560 × 1440，30 帧，静音。支持直接用作视频壁纸，在普通播放器里可启用单曲循环。
Trantor-2160p60.mp4　180 秒，3840 × 2160，60 帧，静音。10,800 帧分别按自己的时刻绘制，建议使用支持 4K 60 帧 H.264 硬解的设备。

实时壁纸
默认版目标 30 帧，60fps 子目录内是同一作品的 60 帧版。任选一种即可，两者都是 180 秒一圈。
浏览器　双击 Trantor.html 或 60fps/Trantor-60.html，首次打开请稍等资源解码。支持 WebGL 2 的浏览器可离线运行，无须本地服务器。
Lively Wallpaper　将对应的 Trantor-Lively 压缩包直接拖入 Lively，无需解压。
Wallpaper Engine　先解压对应的 Trantor-WallpaperEngine 压缩包，在编辑器中选「创建壁纸」，导入解压出的 Trantor 文件夹内的「川陀暮光 · 穹顶重光.html」。另附的 preview.jpg 可用作缩略图。
屏幕　按 16∶9 设计，适配 1080p、1440p、2160p，其他比例会居中裁切。分辨率上限为 3840 × 2160。两版都支持暂停与恢复，Wallpaper Engine 可继续限制帧率。实际帧率受显卡、宿主和系统节能设置影响。
画质　默认版在 1440p 开启多重采样，60 帧版从 1440p 起关闭多重采样，并使用较小的阴影图。4K 实时渲染在测试设备上未能稳定达到 60 帧。优先考虑 4K 流畅度时，请选 2160p60 视频。
测试范围　已在断网浏览器环境下检查本地文件和解压后的入口。已模拟暂停和恢复。两款壁纸宿主内的实际导入与运行尚未验证。

读画
正面是向内收拢的银灰色金属穹顶。铜管和通风槽沿拼缝铺开，船港嵌在拱肋之间，灯光沿道路往皇宫区汇聚。
供电逐区中断，屋盖错位下沉。透过断面才能看见被遮住的建筑、成片阴影中的林地和一点点耕地。星球始终同向自转。\n背面最大的断口是港区旧址。下层走廊先亮灯，船港在原位升起，承重肋和盖板分批合拢，航线陆续恢复。皇宫从画面右侧转回时，背面的屋盖与灯火沿着曲面一直延伸到正面。
《基地》开篇把近乎瞬间的超空间跃迁与驶向川陀的最后一段航程分开叙述。画面用短促的银蓝光迹来提示跃迁，再让实体船沿弧线接近港口。光迹、舰型、环轨、残骸及具体的穹顶结构均为美术演绎。
《基地前奏》提到露天区域包括皇宫、银河大学和图书馆。这里放大了皇宫区与船港的比例，让它们在桌面视距仍可辨认。

参考
企鹅兰登《基地》开篇书摘
https://penguinrandomhousehighereducation.com/book/?isbn=9780553293357
企鹅兰登《基地前奏》第一章书摘
https://prhcomics.com/book/?isbn=9780553278392
Lively 壁纸文件
https://github.com/lively-community/lively/wiki/Lively-Wallpaper-File
Wallpaper Engine 网页壁纸
https://docs.wallpaperengine.io/en/web/first/gettingstarted.html
"""
(out / "使用说明.txt").write_text(guide, encoding="utf-8-sig")
notes = """分层工程 · 穹顶重光

本压缩包供修改和重建使用，播放请使用外部提供的 HTML、视频或宿主导入包。解压后在包含 rebuild.cjs 的目录内运行以下命令，即可生成两个内嵌了全部图像的网页壁纸。只需要 Node.js，不用联网或安装 npm 包。

node rebuild.cjs rebuilt --fast

执行后生成 rebuilt/Trantor.html 与 rebuilt/60fps/Trantor-60.html。
播放时长由 template.html 中以毫秒计的 period 控制。结构损毁和航迹的设计时长固定为 180 秒，若修改周期请同时检查 world.vert、navigation.js 的时间常数。

本版时序\n正背面共用一个 180 秒的周期。template.html 的 orbitAt 负责自转，navigation.js 用同一个角度定位港口。structure.js 的 fall 和 terminal 确定区域启动时间和船港位置，world.vert 在完好和下沉两套顶点间连续插值。world.frag 的 bringUp 及 navigation.js 的 illuminate 在屋面升起前点亮塌口，复航从第 122 秒起。\n\n美术与空间\nstaging 内含 16 张渲染所用的底稿、材质和遮罩。修改时请保留原尺寸与通道。
skin.png 是本次指定的原始金属板设计，metropolis.png 为其带灯火与居住细节的变体。frieze.png 提供舱壁、楼层和横梁细节。vessel.png 是客轮设计稿，参与船体局部着色。firmament.png 是深空底色与星尘。
structure.js 建立拱顶曲面、侧壁厚度、塔楼、承重肋、码头与断口几何。world.vert 控制转动和板块位移，world.frag 处理投影、材质、灯光、林地、轨道与薄云。最大型的建筑拥有独立体积。穹顶下的远景小街区和窗列由彩稿与凹凸阴影表现。
ships.js 保存五类船只、六类大型残骸和小型碎片的三维模型。navigation.js 控制到离港、航向、漂移和短促光迹。fleet.vert 和 fleet.frag 负责姿态、照明与引擎光。
dawn.png、fall.png、night.png 分别提供帝都、劫后街区和背面废墟。leaves.png 提供枝叶。growth.png 限制植被分布。
terrain.png 的红、绿通道分别记录盛世与衰败时的高度，蓝通道控制正背面过渡。history.png 的红、绿、蓝通道分别控制熄灯、损毁和区域差异。
工程已包含可用的高度图与遮罩。若要从彩稿重新计算 terrain.png、history.png 和 growth.png，请先备份这三张图，再使用安装了 Pillow 和 NumPy 的 Python 运行 relief.py，随后重新构建。
elements 保存 9 张独立图层，按编号从底向上叠放。01–06 合成星空与后环 back.png，11、12、14 合成前环与悬索 near.png。调整前环位置时需同步修改车灯遮罩 route.png。mist.png 为薄云。
""" + "\n" + guide

build = (here / "build.cjs").read_text(encoding="utf-8")
target = "'outputs/Trantor-Renewal'"
if build.count(target) != 1:
    raise ValueError("Expected one Trantor.html destination in build.cjs")
build = build.replace(target, "path.join(__dirname,'rebuilt')")

assets = sorted(p for p in staging.glob("*.png") if p.stem not in ("debris","facade"))
assert len(assets)==16
sources = ("template.html", "world.frag", "world.vert", "structure.js", "ships.js", "navigation.js", "fleet.vert", "fleet.frag", "relief.py")
archive = out / "Trantor-Layers.zip"
with ZipFile(archive, "w") as z:
    for i in (1, 2, 3, 4, 5, 6, 11, 12, 14):
        element = next(layers.glob(f"{i:02}-*.png"))
        z.write(element, "elements/" + element.name, ZIP_STORED)
    for png in assets:
        z.write(png, "staging/" + png.name, ZIP_STORED)
    for name in sources:
        z.write(here / name, name, ZIP_DEFLATED)
    z.writestr("rebuild.cjs", build.encode("utf-8"), ZIP_DEFLATED)
    z.writestr("说明.txt", notes.encode("utf-8-sig"), ZIP_DEFLATED)

with ZipFile(archive) as z:
    bad = z.testzip()
    if bad is not None:
        raise ValueError(f"Archive CRC failure in {bad}")
    print(len(z.namelist()), "entries")
