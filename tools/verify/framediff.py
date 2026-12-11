#!/usr/bin/env python3
"""Frame-diff spike analysis: find the frames where the picture changes most.
Used to prove visual keyframes (stamp landing, flips, clicks, crown) land on the
same frames as the givemotion reference — which is what makes the reused,
impact-synced V4 audio stay in sync on the Remotion picture.

Usage: python3 framediff.py <video.mp4> [--from 0] [--to 31] [--top 25]
Prints the top-N frame indices by mean absolute inter-frame difference.
"""
import subprocess
import sys

import numpy as np


def main() -> None:
    path = sys.argv[1]
    args = sys.argv[2:]
    t_from = float(args[args.index("--from") + 1]) if "--from" in args else 0.0
    t_to = float(args[args.index("--to") + 1]) if "--to" in args else None
    top_n = int(args[args.index("--top") + 1]) if "--top" in args else 25

    probe = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "v:0",
         "-show_entries", "stream=width,height,r_frame_rate",
         "-of", "csv=p=0", path],
        capture_output=True, text=True, check=True,
    ).stdout.strip().split(",")
    w, h = int(probe[0]), int(probe[1])
    num, den = probe[2].split("/")
    fps = float(num) / float(den)

    cmd = ["ffmpeg", "-v", "error"]
    if t_from:
        cmd += ["-ss", str(t_from)]
    cmd += ["-i", path]
    if t_to is not None:
        cmd += ["-t", str(t_to - t_from)]
    # downscale for speed; spikes survive downscaling
    cmd += ["-vf", "scale=270:480,format=gray", "-f", "rawvideo", "-"]

    sw, sh = 270, 480
    frame_bytes = sw * sh
    proc = subprocess.Popen(cmd, stdout=subprocess.PIPE)
    diffs = []
    prev = None
    idx = 0
    while True:
        buf = proc.stdout.read(frame_bytes)
        if len(buf) < frame_bytes:
            break
        cur = np.frombuffer(buf, dtype=np.uint8).astype(np.int16)
        if prev is not None:
            diffs.append((float(np.abs(cur - prev).mean()), idx))
        prev = cur
        idx += 1
    proc.wait()

    base = int(round(t_from * fps))
    diffs.sort(reverse=True)
    print(f"{path}: {idx} frames @ {fps}fps (from {t_from}s)")
    for d, i in sorted(diffs[:top_n], key=lambda x: x[1]):
        print(f"  frame {base + i:4d}  t={(base + i) / fps:6.2f}s  diff={d:7.2f}")


if __name__ == "__main__":
    main()
