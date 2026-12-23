#!/usr/bin/env python3
"""
V6 SFX redesign (user feedback on V5, 2026-12-06) — our own synthesis, CC0 by
construction, same DSP idiom as synth_sfx.py. Writes 48 kHz / 16-bit mono WAVs
into assets/sfx/synth/.

What V5 got wrong and what these fix:
- Counter up/down was a plain beep ladder ("ajeeb boring"). count_up2 /
  count_down2 instead follow the counter's OWN motion curve (the components'
  easeOutCubic): tick times sit at equal VALUE steps of that curve, so the
  ticks bunch where the number moves fast and thin out as it settles; tick
  pitch glides along the value contour (no discrete beep steps); a continuous
  low pitch-ribbon runs underneath; and the train lands with a soft THOCK
  (pitched-down sine body + lowpassed noise tap), not a final beep.
- Charts had no family of their own. chart_up2 / chart_down2 are a continuous
  string-like harmonic glissando with a breathy air layer tracking the glide —
  timbrally unrelated to the discrete counter ticks — ending in a muted pluck.

Usage: python3 synth_v6.py <out_dir>
"""
import sys, os
import numpy as np
from scipy.signal import butter, sosfilt

SR = 48000
rng = np.random.default_rng(20261206)


def lp(x, f, order=2):
    sos = butter(order, f, btype="lowpass", fs=SR, output="sos")
    return sosfilt(sos, x)


def bp(x, lo, hi, order=2):
    sos = butter(order, [lo, hi], btype="bandpass", fs=SR, output="sos")
    return sosfilt(sos, x)


def norm(x, peak=0.9):
    m = np.max(np.abs(x)) or 1.0
    return (x / m * peak).astype(np.float32)


def save(out, name, x):
    from scipy.io import wavfile
    wavfile.write(os.path.join(out, name), SR, (norm(x) * 32767).astype(np.int16))
    print("wrote", name, f"{len(x)/SR:.2f}s")


def thock(dur=0.16, f0=210.0, f1=110.0, gain=1.0):
    """Soft landing: sine body pitching down + lowpassed noise tap."""
    n = int(SR * dur)
    t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t * 22)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t * 26)
    noise = lp(rng.standard_normal(n), 900) * np.exp(-t * 60) * 0.6
    return (body + noise) * gain


def count_train(up=True, dur=1.4, ticks=26):
    """Ticks at equal value steps of easeOutCubic; pitch follows the contour."""
    n = int(SR * dur)
    out = np.zeros(n + int(SR * 0.2))
    # value steps v=k/N -> time via inverse easeOutCubic: p = 1-(1-v)^(1/3)
    for k in range(1, ticks + 1):
        v = k / ticks
        p = 1 - (1 - v) ** (1 / 3)
        if not up:
            p = 1 - p
            v = 1 - v
        t0 = p * dur
        f = 640 + 1380 * v
        tn = int(SR * 0.045)
        tt = np.arange(tn) / SR
        tick = np.sin(2 * np.pi * f * tt) * np.exp(-tt * 90)
        tick += 0.35 * np.sin(2 * np.pi * f * 2 * tt) * np.exp(-tt * 140)
        i0 = int(t0 * SR)
        out[i0:i0 + tn] += tick * (0.35 + 0.4 * v)
    # continuous pitch ribbon under the ticks (the contour, felt not heard)
    t = np.arange(n) / SR
    p = np.clip(t / dur, 0, 1)
    val = 1 - (1 - p) ** 3
    if not up:
        val = 1 - val
    f = 320 + 690 * val
    ph = 2 * np.pi * np.cumsum(f) / SR
    ribbon = np.sin(ph) * 0.16 * np.sin(np.pi * p) ** 0.5
    out[:n] += ribbon
    # landing thock exactly at the end of the count
    th = thock(f0=200 if up else 170, f1=105 if up else 90)
    i0 = int(dur * SR)
    out[i0:i0 + len(th)] += th * 1.15
    return out


def chart_gliss(up=True, dur=1.2):
    """Continuous harmonic gliss + air layer; muted pluck landing."""
    n = int(SR * dur)
    t = np.arange(n) / SR
    p = np.clip(t / dur, 0, 1)
    ease = 0.5 - 0.5 * np.cos(np.pi * p)  # sine inOut, matches ChartLine draw
    f_lo, f_hi = (240.0, 1560.0) if up else (1560.0, 220.0)
    f = f_lo * (f_hi / f_lo) ** ease  # exponential glide
    ph = 2 * np.pi * np.cumsum(f) / SR
    sig = (np.sin(ph) * 0.55 + np.sin(2 * ph) * 0.28 + np.sin(3 * ph) * 0.14
           + np.sin(4 * ph) * 0.06)
    sig = lp(sig, 4200)
    env = np.sin(np.pi * p) ** 0.7
    sig *= env * 0.8
    # breathy air layer tracking the glide: a filter bank whose gains are
    # interpolated in log-frequency, so the sweep is smooth (no chunk steps)
    noise = rng.standard_normal(n)
    centers = np.array([400.0, 800.0, 1600.0, 3200.0, 6400.0])
    target = np.log2(np.clip(f * 2, centers[0], centers[-1]))
    grid = np.log2(centers)
    air = np.zeros(n)
    for j, c in enumerate(centers):
        w = np.clip(1 - np.abs(target - grid[j]) / (grid[1] - grid[0]), 0, 1)
        air += bp(noise, c * 0.72, min(11025.0, c * 1.4)) * w
    air *= env * 0.5
    out = np.zeros(n + int(SR * 0.25))
    out[:n] += sig + air
    # muted pluck at the landing frequency
    pn = int(SR * 0.22)
    pt = np.arange(pn) / SR
    pf = f_hi if up else f_lo
    pluck = (np.sin(2 * np.pi * pf * 0.5 * pt) * 0.7
             + np.sin(2 * np.pi * pf * pt) * 0.3) * np.exp(-pt * 16)
    i0 = int(dur * SR)
    out[i0:i0 + pn] += pluck
    return out


def card_in():
    """Text-card cue: soft air swell + gentle pop at the settle (0.45 s)."""
    dur = 0.45
    n = int(SR * dur)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    swell = bp(noise, 500, 2400) * (np.sin(np.pi * np.clip(t / 0.3, 0, 1)) ** 2) * 0.7
    pn = int(SR * 0.1)
    pt = np.arange(pn) / SR
    pf = 320 * np.exp(-pt * 18) + 90
    pop = np.sin(2 * np.pi * np.cumsum(pf) / SR) * np.exp(-pt * 42)
    out = swell.copy()
    i0 = int(0.16 * SR)
    out[i0:i0 + pn] += pop * 0.9
    return out


def main():
    out = sys.argv[1] if len(sys.argv) > 1 else "."
    os.makedirs(out, exist_ok=True)
    save(out, "count_up2.wav", count_train(up=True))
    save(out, "count_down2.wav", count_train(up=False))
    save(out, "chart_up2.wav", chart_gliss(up=True))
    save(out, "chart_down2.wav", chart_gliss(up=False))
    save(out, "card_in.wav", card_in())


if __name__ == "__main__":
    main()
