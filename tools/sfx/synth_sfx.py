#!/usr/bin/env python3
"""
Procedural SFX synthesis for the givemotion documentary pipeline.

Every sound here is generated from math (numpy) -- no recordings, no samples,
no third-party audio. Our own code, our own sounds: public-domain by
construction (CC0 by intent). Recipes follow classic sfxr/jsfxr-style DSP:
filtered noise sweeps (whooshes), pitch envelopes (pops, thuds), additive
partials (sparkles), and shaped transients (clicks, keys, shutters).

Usage: python3 synth_sfx.py <out_dir>
Writes 48 kHz / 16-bit mono WAV files.
"""
import sys, os
import numpy as np
from scipy.signal import butter, sosfilt

SR = 48000
rng = np.random.default_rng(20261206)


def t_axis(dur):
    return np.arange(int(SR * dur)) / SR


def env_ad(n, attack=0.01, decay_pow=3.0):
    t = np.linspace(0, 1, n)
    e = np.ones(n)
    a = max(1, int(attack * SR))
    e[:a] = np.linspace(0, 1, a)
    e[a:] = (1 - np.linspace(0, 1, n - a)) ** decay_pow
    return e


def bp(x, lo, hi, order=2):
    sos = butter(order, [lo, hi], btype="bandpass", fs=SR, output="sos")
    return sosfilt(sos, x)


def lp(x, f, order=2):
    sos = butter(order, f, btype="lowpass", fs=SR, output="sos")
    return sosfilt(sos, x)


def hp(x, f, order=2):
    sos = butter(order, f, btype="highpass", fs=SR, output="sos")
    return sosfilt(sos, x)


def norm(x, peak=0.9):
    m = np.max(np.abs(x)) or 1.0
    return (x / m * peak).astype(np.float32)


def save(out, name, x):
    from scipy.io import wavfile
    wavfile.write(os.path.join(out, name), SR, (norm(x) * 32767).astype(np.int16))
    print("wrote", name, f"{len(x)/SR:.2f}s")


def noise(dur):
    return rng.standard_normal(int(SR * dur))


def sweep_noise(dur, f0, f1, shape="arch"):
    """Bandpassed noise whose centre frequency travels f0->f1 (arch goes up then back)."""
    x = noise(dur)
    n = len(x)
    # time-varying bandpass via short overlapping windows
    out = np.zeros(n)
    win = 2048
    hop = 512
    w = np.hanning(win)
    tt = t_axis(dur)
    for i in range(0, n - win, hop):
        p = i / max(1, n - win)
        if shape == "arch":
            f = f0 + (f1 - f0) * np.sin(np.pi * p) ** 1.5
        else:
            f = f0 + (f1 - f0) * p
        seg = bp(x[i:i + win], max(60, f * 0.6), f * 1.7)
        out[i:i + win] += seg * w
    env = np.sin(np.pi * np.linspace(0, 1, n)) ** 1.6
    return out * env


def pitch_drop(dur, f0, f1, wave="sine"):
    tt = t_axis(dur)
    f = f0 * (f1 / f0) ** (tt / dur)
    ph = 2 * np.pi * np.cumsum(f) / SR
    if wave == "sine":
        x = np.sin(ph)
    else:
        x = np.tanh(2.2 * np.sin(ph))
    return x * env_ad(len(tt), 0.004, 2.2)


def main(out):
    os.makedirs(out, exist_ok=True)

    # --- whooshes / transition sweeps ---
    save(out, "whoosh.wav", sweep_noise(0.5, 500, 2600))
    save(out, "whoosh_big.wav", sweep_noise(0.9, 300, 1800) * 1.1)
    save(out, "sweep_down.wav", sweep_noise(0.45, 2400, 500, shape="lin"))

    # --- risers ---
    for name, dur in (("riser.wav", 1.6), ("riser_short.wav", 0.8)):
        tt = t_axis(dur)
        f = 180 * (2600 / 180) ** (tt / dur)
        ph = 2 * np.pi * np.cumsum(f) / SR
        tone = 0.55 * np.sin(ph) + 0.25 * np.sin(2 * ph) * 0.5
        nz = hp(noise(dur), 800) * (tt / dur) ** 2
        x = (tone * 0.8 + nz * 0.7) * (0.15 + 0.85 * (tt / dur) ** 1.6)
        x *= np.clip(np.linspace(1, 1, len(tt)), 0, 1)
        save(out, name, x)

    # --- impacts / stamp ---
    tt = t_axis(0.4)
    thud = pitch_drop(0.4, 130, 44) * 1.0 + lp(noise(0.4), 900) * env_ad(len(tt), 0.002, 4) * 0.8
    # two faint room taps for weight
    for dly, g in ((0.055, 0.25), (0.12, 0.12)):
        i = int(dly * SR)
        thud[i:] += pitch_drop(0.4 - dly, 90, 40)[:len(thud) - i] * g
    save(out, "stamp_thud.wav", thud)
    save(out, "impact_slam.wav", pitch_drop(0.6, 95, 32) + lp(noise(0.6), 600) * env_ad(int(0.6 * SR), 0.002, 3) * 0.9)
    save(out, "impact_soft.wav", pitch_drop(0.25, 220, 90) * 0.8)

    # --- clicks / ticks ---
    c = bp(noise(0.05), 1500, 6000) * env_ad(int(0.05 * SR), 0.001, 6)
    save(out, "click.wav", c)
    for nm, fr in (("tick.wav", 1900), ("tick_lo.wav", 1200)):
        tt2 = t_axis(0.035)
        x = np.sin(2 * np.pi * fr * tt2) * env_ad(len(tt2), 0.001, 5)
        save(out, nm, x)

    # --- typing (a burst of keys) + single key ---
    def key():
        d = 0.055
        x = bp(noise(d), 1100 + rng.random() * 1800, 3800 + rng.random() * 1500) * env_ad(int(d * SR), 0.001, 5)
        body = np.sin(2 * np.pi * (300 + rng.random() * 150) * t_axis(d)) * env_ad(int(d * SR), 0.001, 6) * 0.35
        return x + body

    save(out, "key_single.wav", key())
    total = np.zeros(int(SR * 1.35))
    pos = 0.02
    while pos < 1.2:
        k = key()
        i = int(pos * SR)
        total[i:i + len(k)] += k * (0.8 + rng.random() * 0.4)
        pos += 0.085 + rng.random() * 0.075
    save(out, "typing.wav", total)

    # --- pop ---
    save(out, "pop.wav", pitch_drop(0.1, 620, 140))

    # --- sparkle / chime (additive partials, staggered) ---
    sp = np.zeros(int(SR * 0.85))
    for j, fr in enumerate((1567.98, 2093.0, 2637.0, 3135.96, 4186.0)):
        i = int(j * 0.07 * SR)
        d = 0.85 - j * 0.07
        tt3 = t_axis(d)
        note = (np.sin(2 * np.pi * fr * tt3) + 0.4 * np.sin(2 * np.pi * fr * 2.76 * tt3)) * env_ad(len(tt3), 0.002, 3.2)
        sp[i:i + len(note)] += note * (0.75 - j * 0.09)
    save(out, "sparkle.wav", sp)

    # --- camera shutter: click ... clack ---
    sh = np.zeros(int(SR * 0.22))
    k1 = bp(noise(0.03), 2000, 7000) * env_ad(int(0.03 * SR), 0.001, 6)
    k2 = bp(noise(0.05), 900, 3000) * env_ad(int(0.05 * SR), 0.001, 5)
    sh[:len(k1)] += k1
    i = int(0.075 * SR)
    sh[i:i + len(k2)] += k2 * 0.9
    save(out, "shutter.wav", sh)

    # --- paper swish (envelope slide) ---
    p = bp(noise(0.38), 900, 4200)
    tt4 = t_axis(0.38)
    save(out, "paper_slide.wav", p * (np.sin(np.pi * tt4 / 0.38) ** 1.3))

    # --- notification: two soft sine blips (UI, not a melody) ---
    nt = np.zeros(int(SR * 0.32))
    for j, fr in enumerate((1318.5, 1760.0)):
        i = int(j * 0.11 * SR)
        d = 0.2
        tt5 = t_axis(d)
        nt[i:i + len(tt5)] += np.sin(2 * np.pi * fr * tt5) * env_ad(len(tt5), 0.003, 2.5) * 0.8
    save(out, "notification.wav", nt)

    # --- success confirm: short rising two-blip (interface confirmation, SFX) ---
    sc = np.zeros(int(SR * 0.3))
    for j, fr in enumerate((987.77, 1318.5)):
        i = int(j * 0.09 * SR)
        d = 0.2
        tt6 = t_axis(d)
        sc[i:i + len(tt6)] += (np.sin(2 * np.pi * fr * tt6) + 0.3 * np.sin(2 * np.pi * fr * 2 * tt6)) * env_ad(len(tt6), 0.003, 2.6) * 0.7
    save(out, "success_blip.wav", sc)

    # --- directional / state cues (added 2026-12-06 at the user's request) ---
    def tick_train(dur, f_start, f_end, n_ticks, accel=True):
        """A run of ticks whose pitch climbs (or falls) with the count."""
        x = np.zeros(int(SR * dur))
        # accelerating intervals for count-up, decelerating for count-down
        w = np.linspace(0.55, 1.45, n_ticks) if accel else np.linspace(1.45, 0.55, n_ticks)
        times = np.cumsum(w)
        times = times / times[-1] * (dur - 0.08)
        for i, tp in enumerate(times):
            p = i / max(1, n_ticks - 1)
            fr = f_start * (f_end / f_start) ** p
            d = 0.04
            seg = np.sin(2 * np.pi * fr * t_axis(d)) * env_ad(int(d * SR), 0.001, 5)
            j = int(tp * SR)
            x[j:j + len(seg)] += seg * (0.65 + 0.35 * p if accel else 1.0 - 0.3 * p)
        # final accent tick
        j = int((dur - 0.07) * SR)
        seg = np.sin(2 * np.pi * f_end * t_axis(0.06)) * env_ad(int(0.06 * SR), 0.001, 4)
        x[j:j + len(seg)] += seg
        return x

    save(out, "count_up.wav", tick_train(1.4, 950, 2350, 14, accel=True))
    save(out, "count_down.wav", tick_train(1.4, 2350, 950, 14, accel=False))

    def gliss(dur, f0, f1, bright=0.35):
        tt = t_axis(dur)
        f = f0 * (f1 / f0) ** (tt / dur)
        ph = 2 * np.pi * np.cumsum(f) / SR
        x = np.sin(ph) + bright * np.sin(2 * ph)
        x += hp(noise(dur), 1200) * 0.12 * (tt / dur if f1 > f0 else 1 - tt / dur)
        e = np.sin(np.pi * np.linspace(0, 1, len(tt))) ** 0.8
        return x * e

    save(out, "chart_up.wav", gliss(0.9, 300, 1750))
    save(out, "chart_down.wav", gliss(0.9, 1650, 210))
    save(out, "trend_up.wav", gliss(0.35, 720, 1480) * 0.7)
    save(out, "trend_down.wav", gliss(0.35, 1480, 720) * 0.7)

    # flip: a fast band-swept noise burst (page/card) with a soft landing thump
    fl = sweep_noise(0.2, 700, 3400, shape="lin") * 1.1
    flp = np.zeros(int(SR * 0.26))
    flp[:len(fl)] += fl
    th = pitch_drop(0.26, 300, 120) * 0.35
    flp += np.concatenate([np.zeros(int(0.13 * SR)), th[int(0.13 * SR):]])[:len(flp)] if len(th) > int(0.13 * SR) else flp
    save(out, "flip.wav", flp)

    # error: two low square pulses, softened -- a negative cue, not a harsh buzzer
    er = np.zeros(int(SR * 0.34))
    for a, b in ((0.0, 0.11), (0.16, 0.34)):
        i0, i1 = int(a * SR), int(b * SR)
        seg = np.tanh(2.0 * np.sign(np.sin(2 * np.pi * 156 * t_axis(b - a)))) * 0.6
        seg *= env_ad(len(seg), 0.004, 1.2)
        er[i0:i1] += lp(seg, 900)
    save(out, "error.wav", er)

    # done / success: clean three-note completion chime (interface chime, not music)
    dn = np.zeros(int(SR * 0.8))
    for j, fr in enumerate((1318.5, 1567.98, 2093.0)):
        i = int(j * 0.075 * SR)
        d = 0.8 - j * 0.075
        tt7 = t_axis(d)
        note = (np.sin(2 * np.pi * fr * tt7) + 0.35 * np.sin(2 * np.pi * fr * 2.0 * tt7)) * env_ad(len(tt7), 0.003, 2.8)
        dn[i:i + len(note)] += note * 0.8
    save(out, "done_chime.wav", dn)

    # whoosh_up: rising transition sweep (whoosh / sweep_down are the other directions)
    save(out, "whoosh_up.wav", sweep_noise(0.5, 600, 3000, shape="lin"))

    # --- room tone: 4 s of very low brown-noise air (loopable ends) ---
    b = np.cumsum(rng.standard_normal(int(SR * 4)))
    b = lp(b / (np.max(np.abs(b)) or 1), 380) * 0.5
    fade = int(0.4 * SR)
    b[:fade] *= np.linspace(0, 1, fade)
    b[-fade:] *= np.linspace(1, 0, fade)
    save(out, "room_tone.wav", b * 0.35)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "pack/synth")
