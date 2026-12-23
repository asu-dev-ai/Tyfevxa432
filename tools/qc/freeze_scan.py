#!/usr/bin/env python3
"""Freeze scan: no frozen span >= 0.5 s allowed (house QC bar).

Generalized from kodak_short/build/freeze_scan_kodak.py: single decode at
960x540, comparing every 10th frame (0.167 s steps at 60 fps). A freeze =
>= 3 consecutive steps (>= 0.5 s) with mean abs diff < TH.
Exit 0 = no freeze spans; exit 1 = freeze found (spans listed).
Usage: freeze_scan.py <mp4>
"""
import subprocess, sys
import numpy as np

MP4 = sys.argv[1]
W, H = 960, 540
FS = W * H
TH = 0.05  # essentially no change at 960x540 per 0.167 s step

p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', MP4,
                      '-vf', 'select=not(mod(n\\,10)),scale=%d:%d' % (W, H),
                      '-vsync', '0', '-pix_fmt', 'gray',
                      '-f', 'rawvideo', '-'], stdout=subprocess.PIPE)
prev, diffs, n = None, [], 0
while True:
    buf = p.stdout.read(FS)
    if len(buf) < FS:
        break
    cur = np.frombuffer(buf, dtype=np.uint8).astype(np.float32)
    if prev is not None:
        diffs.append(float(np.mean(np.abs(cur - prev))))
    prev, n = cur, n + 1
p.wait()
diffs = np.array(diffs)
print(f'sampled frames: {n}, steps: {len(diffs)}')
if len(diffs):
    print(f'diff mean {diffs.mean():.3f} median {np.median(diffs):.3f} '
          f'min {diffs.min():.3f} p5 {np.percentile(diffs, 5):.3f}')
flags, run = [], 0
for i, d in enumerate(diffs):
    if d < TH:
        run += 1
    else:
        if run >= 3:
            flags.append(((i - run) * 10 / 60, ((i - 1) * 10 + 9) / 60, run))
        run = 0
if run >= 3:
    flags.append(((len(diffs) - run) * 10 / 60, ((len(diffs) - 1) * 10 + 9) / 60, run))
print(f'FREEZE SPANS (>=0.5s, step diff<{TH}): {len(flags)}')
for a, b, ns in flags:
    print(f'  {a:.2f}s-{b:.2f}s ({ns} steps)')
sys.exit(1 if flags else 0)
