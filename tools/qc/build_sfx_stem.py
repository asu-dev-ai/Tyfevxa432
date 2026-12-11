#!/usr/bin/env python3
"""Build the SFX-only stem from an sfx-map.json (mix QC gate input).

Generalized from kodak_short/build/build_sfx_stem_kodak.py (proven locally,
itself adapted from youtube_agent_skill_short): render each event to its own
padded wav (single-input ffmpeg), then sum all with one plain amix. Same
gains/atempos/delays as the mix map, so the stem is the unducked SFX bus the
audibility gate measures against.

Map "file" paths may be absolute or relative to the map's directory
(repo maps use relative paths, e.g. ../../public/sfx/earshot/x.wav).

NOTE (ffmpeg bug, verified 2026-12-10): 'apad,atrim=0:N' SILENTLY LOSES the
adelay — audio lands at 0s. Use apad=whole_dur=N instead.

Usage: build_sfx_stem.py --map audio/<video>/sfx-map.json \
           --duration 69.34 --out /tmp/sfx_stem.wav
"""
import argparse, json, os, subprocess, sys, tempfile

ap = argparse.ArgumentParser()
ap.add_argument('--map', required=True)
ap.add_argument('--duration', required=True, type=float)
ap.add_argument('--out', required=True)
a = ap.parse_args()

map_dir = os.path.dirname(os.path.abspath(a.map))
evs = json.load(open(a.map))['events']
tmp = tempfile.mkdtemp(prefix='sfx_ev_')
files = []
for i, e in enumerate(evs):
    src = e['file'] if os.path.isabs(e['file']) else os.path.join(map_dir, e['file'])
    out = os.path.join(tmp, f'ev{i:02d}.wav')
    filters = ['aresample=48000']
    if 'atempo' in e:
        t = e['atempo']
        while t < 0.5:
            filters.append('atempo=0.683'); t /= 0.683
        if t != 1:
            filters.append(f'atempo={t:.3f}')
    filters.append(f"volume={e['gain']}")
    t_ms = int(round(e['t'] * 1000))
    filters.append(f'adelay={t_ms}|{t_ms}')
    filters.append(f'apad=whole_dur={a.duration}')
    r = subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', src,
                        '-af', ','.join(filters), '-c:a', 'pcm_s24le', out],
                       capture_output=True, text=True, timeout=120)
    if r.returncode != 0:
        print(f'event {i} {e.get("event")} FAILED: {r.stderr[-300:]}'); sys.exit(1)
    files.append(out)
inputs = []
for f in files:
    inputs += ['-i', f]
r = subprocess.run(['ffmpeg', '-y', '-v', 'error'] + inputs +
                   ['-filter_complex', f'amix=inputs={len(files)}:normalize=0',
                    '-c:a', 'pcm_s24le', a.out],
                   capture_output=True, text=True, timeout=900)
if r.returncode != 0:
    print('AMIX FAILED:', r.stderr[-500:]); sys.exit(1)
print(f'stem written: {a.out} ({os.path.getsize(a.out)} bytes, {len(files)} events)')
