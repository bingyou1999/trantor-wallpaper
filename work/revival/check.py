"""Read-only, offline loop review. Usage: python check.py movie.mp4 [--json]."""
import argparse
import json
import math
import re
from pathlib import Path
from fractions import Fraction
from statistics import median
import subprocess
import sys
import threading


def probe(path):
    args = ["ffprobe", "-v", "error", "-protocol_whitelist", "file,pipe",
            "-show_entries", "stream=codec_type,codec_name,width,height,pix_fmt,avg_frame_rate,r_frame_rate,duration,nb_frames:format=duration",
            "-of", "json", str(path)]
    result = subprocess.run(args, capture_output=True, check=False)
    if result.returncode:
        raise ValueError(result.stderr.decode("utf-8", "replace").strip())
    data = json.loads(result.stdout)
    streams = data.get("streams", [])
    video = next((s for s in streams if s["codec_type"] == "video"), None)
    if not video:
        raise ValueError("Input contains no video track.")
    audio = [s["codec_name"] for s in streams if s["codec_type"] == "audio"]
    raw_rate = video.get("avg_frame_rate")
    if raw_rate in (None, "0/0", "0/1"):
        raw_rate = video.get("r_frame_rate", "0/1")
    rate = float(Fraction(raw_rate))
    duration = float(video.get("duration", data.get("format", {}).get("duration", 0)))
    return video, audio, rate, duration


def mad(x, y):
    # Byte values are full-range gray. A single pass avoids full-video storage.
    return sum(abs(a-b) for a, b in zip(x, y)) / len(x)


def quantiles(seq):
    ordered = sorted(seq)
    return {"min": ordered[0], "median": median(ordered),
            "p95": ordered[math.ceil(.95*len(ordered))-1], "max": ordered[-1]}


def read_messages(stream, marks, errors):
    for raw in iter(stream.readline, b""):
        msg = raw.decode("utf-8", "replace").strip()
        for item in re.finditer(r"(freeze_start|freeze_end|black_start|black_end)\s*:\s*([-0-9.e+]+)", msg):
            marks.append((item[1], float(item[2])))
        if "error" in msg.lower() or "invalid" in msg.lower():
            errors.append(msg)


def ranges(marks, kind, duration):
    out = []
    for label, t in marks:
        if label == kind + "_start":
            out.append([t, None])
        elif label == kind + "_end" and out:
            out[-1][1] = t
    if out and out[-1][1] is None:
        out[-1][1] = duration
    return out


def examine(path):
    video, audio, fps, duration = probe(path)
    w, h = video["width"], video["height"]
    scale = min(1, 320 / max(w, h))
    sw, sh = max(1, round(w*scale)), max(1, round(h*scale))
    nbytes = sw*sh
    filters = ("freezedetect=n=0.0001:d=0.5,blackdetect=d=0:pix_th=0.04:pic_th=0.98,"
               f"scale={sw}:{sh}:flags=area:out_range=full,format=gray")
    args = ["ffmpeg", "-nostdin", "-hide_banner", "-nostats", "-v", "info", "-xerror",
            "-protocol_whitelist", "file,pipe", "-noautorotate", "-i", str(path),
            "-map", "0:v:0", "-an", "-sn", "-dn", "-vf", filters,
            "-fps_mode", "passthrough", "-c:v", "rawvideo", "-pix_fmt", "gray", "-f", "rawvideo", "pipe:1"]
    marks, errors = [], []
    first = prev = first_luma = prev_luma = None
    motion, brightness = [], []
    repeat_count = repeat_run = longest_run = 0
    n = 0
    with subprocess.Popen(args, stdout=subprocess.PIPE, stderr=subprocess.PIPE) as proc:
        reader = threading.Thread(target=read_messages, args=(proc.stderr, marks, errors), daemon=True)
        reader.start()
        try:
            while True:
                cur = proc.stdout.read(nbytes)
                if not cur:
                    break
                if len(cur) != nbytes:
                    raise RuntimeError("Truncated raw frame")
                luminance = sum(cur) / nbytes
                if first is None:
                    first, first_luma = cur, luminance
                else:
                    motion.append(mad(cur, prev))
                    brightness.append(abs(luminance - prev_luma))
                    if cur == prev:
                        repeat_count += 1
                        repeat_run += 1
                        longest_run = max(repeat_run, longest_run)
                    else:
                        repeat_run = 0
                prev, prev_luma = cur, luminance
                n += 1
        except BaseException:
            proc.kill()
            raise
        finally:
            reader.join()
        if proc.wait():
            raise RuntimeError("FFmpeg decode failed. " + " ".join(errors[-3:]))
    if n < 2:
        raise ValueError("At least two video frames required.")
    if not duration and fps:
        duration = n / fps
    def wrap(measures, seam):
        return {"last_to_first": seam, "first_to_second": measures[0],
                "penultimate_to_last": measures[-1], "interior": quantiles(measures)}
    meta = {"codec": video["codec_name"], "dimensions": [w,h], "pixel_format": video.get("pix_fmt"),
            "fps": fps, "seconds": duration, "decoded_frames": n,
            "declared_frames": int(video["nb_frames"]) if "nb_frames" in video else None,
            "audio_track_count": len(audio), "audio_codecs": audio}
    return {"video": meta, "sample_dimensions": [sw,sh],
            "pixel_MAD": wrap(motion, mad(prev, first)),
            "abs_mean_luma_change": wrap(brightness, abs(prev_luma-first_luma)),
            "freeze_candidates_seconds": ranges(marks, "freeze", duration),
            "black_candidates_seconds": ranges(marks, "black", duration),
            "identical_sample_pairs": repeat_count, "longest_repeat_run_pairs": longest_run,
            "seam_identical_sample": first==prev,
            "criteria": "All frames, first video track. 0..255 gray thumbnail, adjacent comparisons exclude wrap. Full resolution FFmpeg freezedetect n=0.0001 d=0.5s, blackdetect min=98% <=4% luma d=0. Flags indicate candidates."}


def print_summary(result):
    v = result["video"]
    w,h = v["dimensions"]
    print(f"{v['codec']} {w}x{h} {v['pixel_format']} {v['fps']:.5g}fps {v['seconds']:.6g}s "
          f"decoded={v['decoded_frames']} declared={v['declared_frames']} audio={v['audio_track_count']} "
          f"{','.join(v['audio_codecs'])} gray={result['sample_dimensions'][0]}x{result['sample_dimensions'][1]}")
    for key in ("pixel_MAD", "abs_mean_luma_change"):
        m = result[key]
        values = m["interior"]
        print(f"{key} wrap={m['last_to_first']:.5f} prev={m['penultimate_to_last']:.5f} next={m['first_to_second']:.5f} "
              f"interior median/p95/max={values['median']:.5f}/{values['p95']:.5f}/{values['max']:.5f}")
    def show(marks):
        return str(len(marks)) + (" " + str(marks[:3]) if marks else "")
    print("full-res candidates (seconds) freeze>=0.5s", show(result["freeze_candidates_seconds"]),
          "black>=98%@4%", show(result["black_candidates_seconds"]),
          "sample repeated_pairs", result["identical_sample_pairs"], "wrap_equal",result["seam_identical_sample"])


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("mp4", type=Path)
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args()
    try:
        source = args.mp4.resolve(strict=True)
        if not source.is_file():
            raise ValueError("Expected a local video file.")
        report = examine(source)
        if args.json:
            print(json.dumps(report, ensure_ascii=True))
        else:
            print_summary(report)
    except (OSError, ValueError, RuntimeError, ZeroDivisionError) as exc:
        print(str(exc), file=sys.stderr)
        sys.exit(2)
