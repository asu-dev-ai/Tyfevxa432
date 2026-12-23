#!/usr/bin/env python3
"""Full QC gate for a mixed final MP4 — mirrors the local house process
(e.g. kodak_short/build/QC.md), runnable in CI or locally.

Checks, in order:
1. Loudness: integrated within 1.0 LU of target (default -16 LUFS) and
   true peak <= -1.5 dBTP, measured with ffmpeg loudnorm analysis.
   If TP is over the bar, apply the same fix used locally: two-pass
   loudnorm mastering on the audio only (I=target, TP=-1.8, measured
   values, linear), video stream copied — frames/VO/SFX content unchanged.
   Then re-measure; still over = FAIL.
2. Full decode: ffmpeg decode of the whole file must exit 0; frame count
   must equal --expected-frames when given.
3. Freeze scan (freeze_scan.py): 0 spans >= 0.5 s.
4. SFX audibility gate (verify_sfx_audibility.py) when --audio-dir given:
   builds the SFX stem from <audio-dir>/sfx-map.json, checks every event
   in <audio-dir>/gate_events.json and continuous windows in
   <audio-dir>/gate_windows.json (if present) against the mixed audio.

Writes a Markdown QC report (--report, default QC_REPORT.md).
Exit 0 = all PASS; exit 1 = any FAIL (report says which).
"""
import argparse, json, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser()
ap.add_argument('--mp4', required=True)
ap.add_argument('--audio-dir', default='')
ap.add_argument('--expected-frames', type=int, default=0)
ap.add_argument('--target-lufs', type=float, default=-16.0)
ap.add_argument('--report', default='QC_REPORT.md')
a = ap.parse_args()

lines, fails = [], []
def log(s=''):
    print(s, flush=True); lines.append(s)
def verdict(name, ok, detail):
    log(f'- **{name}:** {"PASS" if ok else "FAIL"} — {detail}')
    if not ok:
        fails.append(name)

def run(cmd, **kw):
    return subprocess.run(cmd, capture_output=True, text=True, **kw)

def measure_loudness(mp4):
    r = run(['ffmpeg', '-i', mp4, '-map', '0:a', '-af',
             'loudnorm=print_format=json', '-f', 'null', '-'])
    m = re.findall(r'\{[^{}]*"input_i"[^{}]*\}', r.stderr, re.S)
    if not m:
        raise RuntimeError(f'loudnorm measure failed: {r.stderr[-400:]}')
    return json.loads(m[-1])

def duration(mp4):
    r = run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration',
             '-of', 'csv=p=0', mp4])
    return float(r.stdout.strip())

log(f'# QC report — {os.path.basename(a.mp4)}')
log(f'- Size: {os.path.getsize(a.mp4)} bytes; duration {duration(a.mp4):.3f} s')

# 1. Loudness + TP mastering fix (mirrors local two-pass loudnorm fix)
meas = measure_loudness(a.mp4)
i, tp = float(meas['input_i']), float(meas['input_tp'])
log(f'- Mix measured: {i:.2f} LUFS, TP {tp:.2f} dBTP, LRA {meas["input_lra"]}')
if tp > -1.5:
    log('- TP over -1.5 dBTP bar — applying two-pass loudnorm mastering '
        '(audio only, video copied), same fix as local pipeline')
    fixed = a.mp4 + '.mastered.mp4'
    af = (f"loudnorm=I={a.target_lufs}:TP=-1.8:LRA=11"
          f":measured_I={meas['input_i']}:measured_TP={meas['input_tp']}"
          f":measured_LRA={meas['input_lra']}"
          f":measured_thresh={meas['input_thresh']}"
          f":offset={meas['target_offset']}:linear=true")
    r = run(['ffmpeg', '-y', '-v', 'error', '-i', a.mp4, '-c:v', 'copy',
             '-af', af, '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
             '-movflags', '+faststart', fixed])
    if r.returncode != 0:
        verdict('TP mastering fix', False, r.stderr[-300:])
    else:
        os.replace(fixed, a.mp4)
        meas = measure_loudness(a.mp4)
        i, tp = float(meas['input_i']), float(meas['input_tp'])
        log(f'- After mastering: {i:.2f} LUFS, TP {tp:.2f} dBTP')
verdict('Loudness', abs(i - a.target_lufs) <= 1.0,
        f'{i:.2f} LUFS (target {a.target_lufs} ±1.0)')
verdict('True peak', tp <= -1.5, f'{tp:.2f} dBTP (bar ≤ -1.5)')

# 2. Full decode + frame count
r = run(['ffmpeg', '-v', 'error', '-i', a.mp4, '-f', 'null', '-'])
verdict('Full decode', r.returncode == 0,
        'exit 0' if r.returncode == 0 else r.stderr[-300:])
if a.expected_frames:
    r = run(['ffprobe', '-v', 'error', '-count_frames', '-select_streams', 'v:0',
             '-show_entries', 'stream=nb_read_frames', '-of', 'csv=p=0', a.mp4])
    got = int(r.stdout.strip() or 0)
    verdict('Frame count', got == a.expected_frames,
            f'{got}/{a.expected_frames}')

# 3. Freeze scan
r = run([sys.executable, os.path.join(HERE, 'freeze_scan.py'), a.mp4])
log('```'); log(r.stdout.strip()); log('```')
verdict('Freeze scan', r.returncode == 0, '0 spans ≥0.5 s' if r.returncode == 0
        else 'freeze span(s) found — see above')

# 4. SFX audibility gate
if a.audio_dir:
    stem = '/tmp/sfx_stem.wav'
    r = run([sys.executable, os.path.join(HERE, 'build_sfx_stem.py'),
             '--map', os.path.join(a.audio_dir, 'sfx-map.json'),
             '--duration', f'{duration(a.mp4):.2f}', '--out', stem])
    if r.returncode != 0:
        verdict('SFX stem build', False, (r.stdout + r.stderr)[-300:])
    else:
        cmd = [sys.executable, os.path.join(HERE, 'verify_sfx_audibility.py'),
               '--audio', a.mp4,
               '--events', os.path.join(a.audio_dir, 'gate_events.json'),
               '--stem', stem]
        win = os.path.join(a.audio_dir, 'gate_windows.json')
        if os.path.exists(win):
            cmd += ['--windows', win]
        r = run(cmd)
        log('```'); log((r.stdout + r.stderr).strip()[-3000:]); log('```')
        verdict('SFX audibility gate', r.returncode == 0,
                'all events audible' if r.returncode == 0
                else 'inaudible event(s) — see above')
else:
    log('- **SFX audibility gate:** SKIPPED — no --audio-dir given')

log()
log(f'## Result: {"ALL PASS" if not fails else "FAIL — " + ", ".join(fails)}')
open(a.report, 'w').write('\n'.join(lines) + '\n')
print(f'report written: {a.report}')
sys.exit(1 if fails else 0)
