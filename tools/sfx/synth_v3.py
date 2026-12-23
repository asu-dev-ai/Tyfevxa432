#!/usr/bin/env python3
"""
V3 action-matched SFX (user rule, 2026-12-06: a depicted action gets the
realistic sound OF that action). Our own synthesis, CC0 by construction,
same DSP idiom as synth_v6.py. Writes 48 kHz / 16-bit mono WAVs into
assets/sfx/synth/.

- phone_ring.wav : classic dual-tone (440+480 Hz) ring burst, 1.2s, with the
  slight amplitude shimmer of an old exchange ringer.
- ringtone.wav   : the famous four-note-group ringtone arpeggio (melody from
  Tárrega's Gran Vals, 1902 — public domain), rendered as a bright chiptone
  with the tune's real rhythm (13 notes), ~2.2s.
- tap.wav        : a fingertip tap on glass — short filtered noise tick +
  low sine knuckle, 0.07s.
- coin.wav       : two-coin clink — two bright metallic pings (inharmonic
  partials) in quick succession, 0.35s. For "spare change" beats.
- fire_whoosh.wav: ignition whoosh — noise burst swelling through a rising
  bandpass with a low rumble body, 0.9s. For the burning-platform beat.

Usage: python3 synth_v3.py <out_dir>
"""
import sys, os
import numpy as np
from scipy.signal import butter, sosfilt

SR = 48000
rng = np.random.default_rng(20261207)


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


def phone_ring():
    dur = 1.2
    n = int(SR * dur)
    t = np.arange(n) / SR
    trem = 0.82 + 0.18 * np.sin(2 * np.pi * 20 * t)  # 20 Hz ringer shimmer
    x = (np.sin(2 * np.pi * 440 * t) + np.sin(2 * np.pi * 480 * t)) * 0.5 * trem
    env = np.minimum(1, t / 0.02) * np.exp(-np.maximum(0, t - 0.95) * 8)
    return x * env


def ringtone():
    # Gran Vals excerpt (the "Nokia tune"): E5 D5 F#4 G#4 | C#5 B4 D4 E4 |
    # B4 A4 C#4 E4 | A4 — dotted rhythm of the original.
    notes = [
        (1318.51, 0.16), (1174.66, 0.16), (739.99, 0.32), (830.61, 0.32),
        (1108.73, 0.16), (987.77, 0.16), (587.33, 0.32), (659.25, 0.32),
        (987.77, 0.16), (880.00, 0.16), (554.37, 0.32), (659.25, 0.32),
        (880.00, 0.62),
    ]
    total = sum(d for _, d in notes) + 0.25
    x = np.zeros(int(SR * total))
    pos = 0.0
    for f, d in notes:
        n = int(SR * d)
        t = np.arange(n) / SR
        tone = (np.sin(2 * np.pi * f * t)
                + 0.45 * np.sin(2 * np.pi * 2 * f * t)
                + 0.18 * np.sin(2 * np.pi * 3 * f * t))
        env = np.minimum(1, t / 0.008) * np.exp(-t * 3.2)
        s = int(pos * SR)
        x[s:s + n] += tone * env * 0.55
        pos += d
    return x


def tap():
    n = int(SR * 0.09)
    t = np.arange(n) / SR
    tick = bp(rng.standard_normal(n), 1800, 5200) * np.exp(-t * 160)
    knuckle = np.sin(2 * np.pi * 320 * t) * np.exp(-t * 90) * 0.7
    return tick * 0.8 + knuckle


def coin():
    n = int(SR * 0.4)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for start, f0 in [(0.0, 5200.0), (0.055, 6100.0)]:
        s = int(start * SR)
        seg = np.zeros(n - s)
        tt = np.arange(n - s) / SR
        for k, a in [(1.0, 0.6), (1.51, 0.35), (2.32, 0.22), (3.41, 0.12)]:
            seg += a * np.sin(2 * np.pi * f0 * k * tt) * np.exp(-tt * 34)
        x[s:] += seg
    return x


def fire_whoosh():
    dur = 0.9
    n = int(SR * dur)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    # rising bandpass sweep 300 -> 2400 Hz via time-varying mix of two bands
    lo = bp(noise, 250, 700) * (1 - t / dur)
    hi = bp(noise, 900, 3200) * (t / dur)
    env = (t / dur) ** 1.6 * np.exp(-np.maximum(0, t - 0.72) * 10)
    rumble = lp(rng.standard_normal(n), 160) * np.sin(np.pi * np.minimum(1, t / dur)) * 0.8
    return (lo + hi) * env * 1.4 + rumble


def main():
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    save(out, "phone_ring.wav", phone_ring())
    save(out, "ringtone.wav", ringtone())
    save(out, "tap.wav", tap())
    save(out, "coin.wav", coin())
    save(out, "fire_whoosh.wav", fire_whoosh())


if __name__ == "__main__":
    main()
