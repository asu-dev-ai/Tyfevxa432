#!/usr/bin/env python3
"""Verify SFX audibility in the MIXED film audio (and in the stems).

AUDIBILITY CORRECTION (user 2026-12-10): the demo's SFX stem measured mean
-64.0 dB, max -41.3 dB — effectively silent under the VO. This script is the
gate that stops that happening again: for EVERY mapped SFX event it measures
whether the event is distinguishable in the mixed audio. If any event cannot
be heard, the script exits non-zero — raise the level and re-mix.

Method (numpy + ffmpeg only, no models):
- Decode the mix to mono 48 kHz float.
- Per event at time t: 0.40 s event window [t, t+0.4] vs two VO-only baseline
  windows [t-1.3, t-0.95] and [t+1.0, t+1.35] (events are >= 1.8 s apart, so
  baselines never contain another event).
- Hann-windowed FFT. Ratio spectrum R(f) = event PSD / median baseline PSD.
- tone_score: max 10*log10(R) over 300–8000 Hz after ~50 Hz smoothing — a
  tone-like SFX (tick, bell, ping, glide) shows as a sharp spectral peak.
- broadband_score: median 10*log10(R) over 1000–6000 Hz — a whoosh / drop
  lifts the whole band.
- PASS if tone_score >= 6 dB OR broadband_score >= 2.5 dB. (A -17 dBFS-peak
  tone over speech typically scores 10–20 dB; the old silent stem scored ~0.)
- Optional --stem check: each event's peak inside the stem WAV itself must be
  >= -27 dBFS (within 3 dB of the -24 dBFS stem target), VO-free and exact.

CONTINUOUS WINDOWS (user 2026-12-10, top priority): counting/chart SFX must
be audible for the WHOLE count/draw, not just at its start. Optional
--windows JSON: [{"start": s, "end": e, "type": "count"|"chart-up"|"chart-down",
"label": "..."}]. Each window is split into 0.5 s sub-windows:
- stem check (exact): EVERY sub-window's stem peak must be >= -27 dBFS.
- mix check: each sub-window is scored like a point event against VO-only
  baselines just outside the window; >= 80% of sub-windows must pass
  (the 80% allows for VO spectral variation across long windows — the stem
  check is the strict one). A window with a silent middle FAILS.

Usage:
  python3 verify_sfx_audibility.py --audio MrBeast_Full_Film_60FPS.mp4 \
      --events build/sfx/events_full.json [--stem build/sfx/sfx_stem_ch2_ch5.wav] \
      [--windows build/sfx/windows_full.json]
Events JSON: [{"time": 126.28, "type": "slide", "label": "..."}, ...]
Exit 0 = all events audible; exit 1 = one or more inaudible (listed).
"""
import argparse, json, subprocess, sys
import numpy as np

SR = 48000


def decode_mono(path):
    p = subprocess.run(
        ['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR),
         '-f', 'f32le', '-'], capture_output=True, check=True)
    return np.frombuffer(p.stdout, dtype='<f4').astype(np.float64)


def band_psd(x, sr=SR, nfft=24000):
    """Fixed-length FFT (0.5 s) so PSDs from different window lengths share
    the same frequency grid and can be ratioed."""
    n = len(x)
    win = np.hanning(n)
    xw = x * win
    if n < nfft:
        xw = np.concatenate([xw, np.zeros(nfft - n)])
    else:
        xw = xw[:nfft]
    spec = np.fft.rfft(xw, n=nfft)
    psd = (np.abs(spec) ** 2) / (np.sum(win ** 2) * sr)
    freqs = np.fft.rfftfreq(nfft, 1 / sr)
    return freqs, psd


def smooth_db(vals, width=21):
    k = np.ones(width) / width
    return np.convolve(vals, k, mode='same')


def check_event(audio, t, sr=SR):
    def window(a, b):
        a = max(0, int(a * sr)); b = min(len(audio), int(b * sr))
        if b <= a:
            return np.array([], dtype=float)
        return audio[a:b]
    ev = window(t, t + 0.40)
    b1 = window(t - 1.30, t - 0.95)
    b2 = window(t + 1.00, t + 1.35)
    if len(ev) < sr * 0.2 or len(b1) < sr * 0.2 or len(b2) < sr * 0.2:
        return None  # too close to the file edge to measure
    f, pe = band_psd(ev)
    _, p1 = band_psd(b1)
    _, p2 = band_psd(b2)
    base = np.median(np.vstack([p1, p2]), axis=0)
    base = np.maximum(base, 1e-12)
    ratio_db = 10 * np.log10(np.maximum(pe, 1e-12) / base)
    ratio_s = smooth_db(ratio_db, 21)
    tone_band = (f >= 300) & (f <= 8000)
    bb_band = (f >= 1000) & (f <= 6000)
    tone_score = float(np.max(ratio_s[tone_band])) if tone_band.any() else 0.0
    bb_score = float(np.median(ratio_db[bb_band])) if bb_band.any() else 0.0
    rms_ev = float(np.sqrt(np.mean(ev ** 2))) if len(ev) else 0.0
    rms_base = float(np.sqrt(np.mean(np.concatenate([b1, b2]) ** 2)))
    rms_excess = 20 * np.log10(rms_ev / max(rms_base, 1e-9))
    return {'tone_db': tone_score, 'broadband_db': bb_score, 'rms_excess_db': rms_excess}


def align_vo(audio, vo, sr=SR):
    """Align the VO-only track to the mixed audio and estimate the loudnorm
    gain G (mix ~= G * (VO + SFX)). The mix may carry an AAC priming delay
    (~21 ms), so the lag is found by cross-correlation (+-50 ms search).
    Returns (lag_samples, G)."""
    seg_len = 2 * sr
    a0 = min(len(audio) // 2, max(0, len(audio) - seg_len))
    seg = audio[a0:a0 + seg_len]
    if len(seg) < sr:
        return 0, 1.0
    best_lag, best_corr = 0, -1e18
    for lag in list(range(-2400, 2401, 48)) + list(range(-48, 49)):
        v0 = a0 + lag
        if v0 < 0 or v0 + len(seg) > len(vo):
            continue
        ref = vo[v0:v0 + len(seg)]
        c = float(np.dot(seg, ref) / (np.linalg.norm(seg) * np.linalg.norm(ref) + 1e-18))
        if c > best_corr:
            best_corr, best_lag = c, lag
    n = min(len(audio), len(vo) - best_lag) if best_lag >= 0 else min(len(audio) + best_lag, len(vo))
    if n <= 0:
        return best_lag, 1.0
    if best_lag >= 0:
        va = vo[best_lag:best_lag + n]
        au = audio[:n]
    else:
        va = vo[:n]
        au = audio[-best_lag:-best_lag + n]
    denom = float(np.dot(va, va))
    G = float(np.dot(au, va) / denom) if denom > 0 else 1.0
    return best_lag, G


def residual_segment(audio, vo, lag, G, a, b, sr=SR):
    """mix[a:b] minus G*vo[a+lag:b+lag] — the isolated SFX in that range."""
    ia, ib = max(0, int(a * sr)), min(len(audio), int(b * sr))
    v0, v1 = ia + lag, ib + lag
    if ib - ia < 1 or v0 < 0 or v1 > len(vo):
        return np.array([])
    return audio[ia:ib] - G * vo[v0:v1]


def check_window_residual(audio, vo, stem, stem2, start, end, sr=SR):
    """Mix-level window check by RESIDUAL: the mix is (to a constant loudnorm
    gain G) VO + SFX stems. Align the VO to the mix (AAC priming delay, via
    cross-correlation), estimate G by least squares, subtract G*VO, and measure
    the residual per 0.5 s sub-window. The residual IS the SFX in the mix.
    Returns list of (a, b, ok, resid_dbfs, vo_dbfs, expected_dbfs) where
    expected is G * (stem1+stem2) RMS for that sub-window.
    PASS per sub-window: residual within 4 dB of expected AND >= -32 dBFS."""
    def _rms(x):
        return float(np.sqrt(np.mean(x ** 2))) if len(x) else 0.0
    lag, G = align_vo(audio, vo, sr=sr)
    # --- residual per sub-window ---
    out = []
    n_sub = max(1, int(round((end - start) / 0.5)))
    for i in range(n_sub):
        a, b = start + i * 0.5, min(end, start + (i + 1) * 0.5)
        if b - a < 0.2:
            continue
        ia, ib = int(a * sr), int(b * sr)
        ia = max(0, ia); ib = min(len(audio), ib)
        if ib - ia < int(0.2 * sr):
            continue
        resid = residual_segment(audio, vo, lag, G, a, b, sr=sr)
        if len(resid) == 0:
            continue
        resid_db = 20 * np.log10(_rms(resid) + 1e-12)
        vo_seg = vo[max(0, ia + lag):min(len(vo), ib + lag)]
        vo_db = 20 * np.log10(G * _rms(vo_seg) + 1e-12)
        # expected SFX level: G * (stem1 + stem2) slice RMS
        exp_db = -99.0
        if stem is not None:
            s1 = stem[ia:ib] if ia < len(stem) else np.array([])
            s2 = stem2[ia:ib] if (stem2 is not None and ia < len(stem2)) else np.array([])
            m = max(len(s1), len(s2))
            if m > 0:
                tot = np.zeros(m)
                if len(s1):
                    tot[:len(s1)] += s1
                if len(s2):
                    tot[:len(s2)] += s2
                exp_db = 20 * np.log10(G * _rms(tot) + 1e-12)
        ok = (resid_db >= -32.0) and (abs(resid_db - exp_db) <= 4.0 if exp_db > -90 else False)
        out.append((a, b, ok, resid_db, vo_db, exp_db))
    return out


def check_window_mix(audio, start, end, sr=SR, vo=None, stem=None, stem2=None):
    """Mix-level window check. With vo given, uses the residual method
    (rigorous: the SFX itself, isolated by subtracting the aligned VO).
    Without vo, falls back to spectral excess vs baselines just outside the
    window [start-1.3,start-0.95] and [end+1.0,end+1.35]; returns None if
    either baseline is too short (e.g. window at t=0).
    Returns list of (a, b, ok, tone, bb) — for the residual method, tone is
    the residual dBFS and bb is the expected SFX dBFS."""
    if vo is not None:
        res = check_window_residual(audio, vo, stem, stem2, start, end, sr=sr)
        if res is None:
            return None
        return [(a, b, ok, resid_db, exp_db) for a, b, ok, resid_db, _, exp_db in res]
    def window(buf, a, b):
        a = max(0, int(a * sr)); b = min(len(buf), int(b * sr))
        if b <= a:
            return np.array([], dtype=float)
        return buf[a:b]
    b1 = window(audio, start - 1.30, start - 0.95)
    b2 = window(audio, end + 1.00, end + 1.35)
    if len(b1) < sr * 0.2 or len(b2) < sr * 0.2:
        return None
    _, p1 = band_psd(b1)
    _, p2 = band_psd(b2)
    base = np.maximum(np.median(np.vstack([p1, p2]), axis=0), 1e-12)
    out = []
    n_sub = max(1, int(round((end - start) / 0.5)))
    for i in range(n_sub):
        a, b = start + i * 0.5, min(end, start + (i + 1) * 0.5)
        if b - a < 0.2:
            continue
        ev = window(audio, a, b)
        if len(ev) < sr * 0.2:
            continue
        f, pe = band_psd(ev)
        ratio_db = 10 * np.log10(np.maximum(pe, 1e-12) / base)
        ratio_s = smooth_db(ratio_db, 21)
        tone_band = (f >= 300) & (f <= 8000)
        bb_band = (f >= 1000) & (f <= 6000)
        tone = float(np.max(ratio_s[tone_band])) if tone_band.any() else 0.0
        bb = float(np.median(ratio_db[bb_band])) if bb_band.any() else 0.0
        out.append((a, b, tone >= 6.0 or bb >= 2.5, tone, bb))
    return out


def stem_peak(stem, t, span=0.8, sr=SR):
    a = max(0, int(t * sr)); b = min(len(stem), int((t + span) * sr))
    seg = stem[a:b]
    if len(seg) == 0:
        return -99.0
    return 20 * np.log10(max(np.max(np.abs(seg)), 1e-9))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--audio', default=None,
                    help='mixed audio (MP4/WAV). If omitted, runs the STEM-ONLY gate.')
    ap.add_argument('--events', required=True)
    ap.add_argument('--stem', default=None)
    ap.add_argument('--stem2', default=None)
    ap.add_argument('--windows', default=None,
                    help='continuous-window JSON: [{"start","end","type","label"}]')
    ap.add_argument('--vo', default=None,
                    help='VO-only WAV (same timeline) — used as the reference for window checks')
    args = ap.parse_args()

    events = json.load(open(args.events))
    windows = json.load(open(args.windows)) if args.windows else []
    audio = decode_mono(args.audio) if args.audio else None
    vo = decode_mono(args.vo) if args.vo else None
    dur = len(audio) / SR if audio is not None else 0.0
    stem = decode_mono(args.stem) if args.stem else None
    stem2 = decode_mono(args.stem2) if args.stem2 else None
    print(f"audio: {args.audio or '(stem-only)'} ({dur:.1f}s), {len(events)} events, {len(windows)} windows")
    fails = []
    lag, G = (align_vo(audio, vo) if (audio is not None and vo is not None) else (0, 1.0))
    for e in events:
        t, kind, label = e['time'], e['type'], e.get('label', '')
        ok = True
        note = ''
        if audio is not None and vo is not None:
            # residual-peak check (rigorous): the isolated SFX in [t, t+0.8]
            # must match the stem's peak at the designed level. This replaces
            # the spectral check, whose adjacent baselines are contaminated
            # whenever a count/chart window runs next to the event.
            resid = residual_segment(audio, vo, lag, G, t, t + 0.8)
            if len(resid) == 0:
                print(f"  {t:7.2f} [{kind:9s}] SKIP (edge of file)  {label}")
                continue
            resid_pk = 20 * np.log10(np.max(np.abs(resid)) + 1e-12)
            exp_pk = -99.0
            if stem is not None:
                pk = stem_peak(stem, t)
                pk2 = stem_peak(stem2, t) if stem2 is not None else -99.0
                exp_pk = 20 * np.log10(G * (10 ** (max(pk, pk2) / 20.0))) if max(pk, pk2) > -90 else -99.0
            ok = (resid_pk >= -25.0) and (abs(resid_pk - exp_pk) <= 4.0 if exp_pk > -90 else False)
            note = f"residual peak {resid_pk:6.1f} dBFS (expected {exp_pk:6.1f})"
        elif audio is not None:
            r = check_event(audio, t)
            if r is None:
                print(f"  {t:7.2f} [{kind:9s}] SKIP (edge of file)  {label}")
                continue
            ok = r['tone_db'] >= 6.0 or r['broadband_db'] >= 2.5
            note = f"tone {r['tone_db']:5.1f} dB | broadband {r['broadband_db']:5.1f} dB | rms +{r['rms_excess_db']:5.1f} dB"
        if stem is not None:
            pk = stem_peak(stem, t)
            pk2 = stem_peak(stem2, t) if stem2 is not None else -99.0
            pk_best = max(pk, pk2)
            note += f" | stem peak {pk_best:6.1f} dBFS"
            if pk_best < -27.0:
                ok = False
                note += '  <-- STEM TOO QUIET'
        status = 'PASS' if ok else 'FAIL'
        if not ok:
            fails.append((t, kind, label))
        print(f"  {t:7.2f} [{kind:9s}] {status} {note}  {label}")
    # --- continuous windows: SFX energy throughout, not just at the start ---
    for w in windows:
        s, e2, kind, label = w['start'], w['end'], w['type'], w.get('label', '')
        n_sub = max(1, int(round((e2 - s) / 0.5)))
        stem_bad = []
        if stem is not None:
            for i in range(n_sub):
                a = s + i * 0.5
                b = min(e2, a + 0.5)
                if b - a < 0.2:
                    continue
                pk = stem_peak(stem, a, span=b - a)
                pk2 = stem_peak(stem2, a, span=b - a) if stem2 is not None else -99.0
                if max(pk, pk2) < -27.0:
                    stem_bad.append((round(a, 2), round(max(pk, pk2), 1)))
                # RMS check: a window that only peaks is not audible — every
                # sub-window must carry real ENERGY (>= -32 dBFS RMS).
                ia, ib = int(a * SR), int(b * SR)
                tot = np.zeros(max(0, ib - ia))
                if ia < len(stem):
                    seg = stem[ia:min(ib, len(stem))]
                    tot[:len(seg)] += seg
                if stem2 is not None and ia < len(stem2):
                    seg2 = stem2[ia:min(ib, len(stem2))]
                    tot[:len(seg2)] += seg2
                rms_db = 20 * np.log10(np.sqrt(np.mean(tot ** 2)) + 1e-12) if len(tot) else -99.0
                if rms_db < -32.0:
                    stem_bad.append((round(a, 2), f"RMS {rms_db:.1f}"))
        mix_note = ''
        mix_ok = True
        if audio is not None:
            subs = check_window_mix(audio, s, e2, vo=vo, stem=stem, stem2=stem2)
            if subs is None:
                print(f"  {s:7.2f}-{e2:7.2f} [{kind:9s}] SKIP (edge of file)  {label}")
                continue
            passed = sum(1 for _, _, okk, _, _ in subs if okk)
            if vo is not None:
                # residual method is exact: EVERY sub-window must carry the SFX
                mix_ok = (passed == len(subs)) if subs else False
                worst = min((t for _, _, _, t, _ in subs), default=0.0)
                mix_note = (f" | mix residual {passed}/{len(subs)} sub-windows "
                            f"at designed level (worst residual {worst:.1f} dBFS)")
            else:
                mix_ok = passed >= 0.8 * len(subs) if subs else False
                worst = min((tone for _, _, _, tone, _ in subs), default=0.0)
                mix_note = f" | mix {passed}/{len(subs)} sub-windows pass (worst tone {worst:.1f} dB)"
        ok = (not stem_bad) and mix_ok
        status = 'PASS' if ok else 'FAIL'
        if not ok:
            fails.append((s, kind, label + ' [window]'))
        print(f"  {s:7.2f}-{e2:7.2f} [{kind:9s}] {status} {n_sub} x 0.5s sub-windows"
              f"{' | stem silent in: ' + str(stem_bad) if stem_bad else ' | stem OK throughout'}{mix_note}  {label}")
    if fails:
        print(f"\nAUDIBILITY FAIL: {len(fails)} event(s)/window(s) inaudible — raise the level and re-mix:")
        for t, k, lab in fails:
            print(f"  {t:7.2f} [{k}] {lab}")
        return 1
    print(f"\nAUDIBILITY PASS: all {len(events)} events distinguishable in the mix"
          f"{f' and all {len(windows)} windows audible throughout' if windows else ''}.")
    return 0


if __name__ == '__main__':
    sys.exit(main())
