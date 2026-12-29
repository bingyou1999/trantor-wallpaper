"""Pack a standalone Web wallpaper for Lively and the Wallpaper Engine editor."""

import argparse
import hashlib
from html.parser import HTMLParser
from io import BytesIO
import json
from pathlib import Path
import re
import sys
from zipfile import BadZipFile, ZipFile, ZipInfo, ZIP_DEFLATED

from PIL import Image, ImageOps


TITLE = "川陀暮光 · 穹顶重光"
LIVELY = "Trantor-Lively.zip"
ENGINE = "Trantor-WallpaperEngine.zip"
WEB_ENTRY = f"Trantor/{TITLE}.html"
LIVELY_INFO = {
    "Title": TITLE,
    "Arguments": "--pause-event true",
    "Author": "The Endless Orbit",
    "Type": 1,
    "FileName": "index.html",
    "Thumbnail": "thumbnail.jpg",
    "IsAbsolutePath": False,
}


def require(valid, reason):
    if not valid:
        raise ValueError(reason)


class Standalone(HTMLParser):
    """Reject literal external resource attributes. This does not execute any JS."""
    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if key in ("src", "poster", "href", "xlink:href") and value:
                require(value.strip().lower().startswith(("data:", "blob:", "#")),
                        f"Non-embedded {tag} {key}: {value[:100]}")


def standalone(path):
    require(path.suffix.lower() == ".html", "Expected a standalone .html file")
    blob = path.read_bytes()
    html = blob.decode("utf-8-sig")
    require("<html" in html.lower() or "<!doctype html" in html.lower(), "Invalid HTML entry")
    parser = Standalone()
    parser.feed(html)
    parser.close()
    require(not re.search(r"""(?:https?|ftp|wss?|file)://""", html, re.I),
            "URL found in input. Inspect the source for external dependencies.")
    return blob


def jpeg(source, size):
    # Preserve the original poster file. Generate only application thumbnails.
    art = ImageOps.fit(source, size, method=Image.Resampling.LANCZOS, centering=(.5,.5))
    buf = BytesIO()
    art.save(buf, format="JPEG", quality=94, subsampling=0, optimize=True)
    return buf.getvalue()


def members(html, cover):
    with Image.open(cover) as src:
        require(src.format == "PNG" and not getattr(src, "is_animated", False), "Expected one still PNG")
        art = ImageOps.exif_transpose(src).convert("RGBA")
        rgb = Image.new("RGB", art.size, "#070913")
        rgb.paste(art, mask=art.getchannel("A"))
    metadata = (json.dumps(LIVELY_INFO, ensure_ascii=False, indent=2) + "\n").encode("utf-8")
    return {
        LIVELY: {
            "LivelyInfo.json": metadata,
            "index.html": html,
            "thumbnail.jpg": jpeg(rgb, (480, 270)),
        },
        ENGINE: {
            # Keep the chosen poster outside the directory copied by Wallpaper Engine.
            # The editor writes project.json itself during the HTML import.
            WEB_ENTRY: html,
            "preview.jpg": jpeg(rgb, (256, 256)),
        },
    }


def verify(file, expected):
    with ZipFile(file, "r") as z:
        require(z.namelist() == list(expected), "Unexpected files, duplicates, or directory layout")
        require(z.testzip() is None, "ZIP CRC failure")
        for name, original in expected.items():
            info = z.getinfo(name)
            require(info.file_size == len(original) and not (info.flag_bits & 1), "Encrypted or unexpected ZIP entry")
            data = z.read(info)
            require(data == original, f"Byte mismatch {name}")
            if name.endswith(".jpg"):
                with Image.open(BytesIO(data)) as tiny:
                    tiny.load()
                    wanted = (480, 270) if name == "thumbnail.jpg" else (256, 256)
                    require(tiny.format == "JPEG" and tiny.size == wanted and len(data) < 500_000, "Invalid thumbnail")
        if "LivelyInfo.json" in expected:
            meta = json.loads(z.read("LivelyInfo.json"))
            require(meta == LIVELY_INFO and meta["FileName"] in z.namelist() and meta["Thumbnail"] in z.namelist(),
                    "Lively metadata mismatch")
        else:
            require([x for x in z.namelist() if x.startswith("Trantor/")] == [WEB_ENTRY],
                    "Unexpected files in the editor's import directory")
    return {"size": file.stat().st_size, "sha256": hashlib.sha256(file.read_bytes()).hexdigest(),
            "members": {n:len(b) for n,b in expected.items()}}


def pack(file, expected):
    cache = BytesIO()
    with ZipFile(cache, "w") as z:
        for name, data in expected.items():
            # Fixed archive timestamps make repeated runs with equal inputs byte-identical.
            info = ZipInfo(name)
            info.create_system = 0
            info.external_attr = 0x20
            z.writestr(info, data, compress_type=ZIP_DEFLATED, compresslevel=6)
    file.parent.mkdir(parents=True, exist_ok=True)
    temp = file.with_suffix(".zip.partial")
    temp.write_bytes(cache.getbuffer())
    report = verify(temp, expected)
    temp.replace(file)
    return report


def main():
    arg = argparse.ArgumentParser(description=__doc__)
    arg.add_argument("html", type=Path)
    arg.add_argument("cover", type=Path)
    arg.add_argument("target", type=Path)
    arg.add_argument("--verify", action="store_true", help="Verify both existing archives without writing")
    args = arg.parse_args()
    html = standalone(args.html)
    if args.html.stem.endswith("-60"):
        LIVELY_INFO["Title"] += " · 60 FPS"
    content = members(html, args.cover)
    action = verify if args.verify else pack
    result = {name:action(args.target/name, files) for name,files in content.items()}
    print(json.dumps({"html_sha256":hashlib.sha256(html).hexdigest(),
                      "verified":True, "archives":result}, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    try:
        main()
    except (ValueError, OSError, BadZipFile) as err:
        sys.exit(str(err))
