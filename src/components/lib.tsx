import React from 'react';
import {Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

// Shared helpers for the component library. Everything here is a pure function of the
// frame — the system's one animation law (see doctrine/production-lessons.md).

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Seconds → progress 0..1 across [start, start+duration], clamped. */
export const prog = (t: number, start: number, duration: number) =>
  clamp01((t - start) / duration);

/** The givemotion counters' formula: cubic ease-out. value = 1-(1-p)^3. */
export const easeOutCubic = (p: number) => 1 - Math.pow(1 - p, 3);
export const easeInOutQuad = (p: number) =>
  p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
export const easeOutBack = (p: number, s = 1.4) =>
  1 + (s + 1) * Math.pow(p - 1, 3) + s * Math.pow(p - 1, 2);

export const fmtInt = (n: number) => Math.round(n).toLocaleString('en-US');

/** GSAP-style yoyo: 0 at/before `startSec`, then oscillates 0→1→0 with half-period
 * `halfSec`, sine-eased on each leg. Multiply by an amplitude to use. */
export const yoyo = (t: number, startSec: number, halfSec: number) => {
  if (t < startSec) return 0;
  const ph = ((t - startSec) / halfSec) % 2;
  const tri = ph < 1 ? ph : 2 - ph;
  return 0.5 - 0.5 * Math.cos(tri * Math.PI);
};

/** interpolate() with clamping on both sides — the library default. */
export const lerp = (
  frame: number,
  input: [number, number],
  output: [number, number],
  easing?: (t: number) => number,
) =>
  interpolate(frame, input, output, {
    easing,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

export const EASE = {
  sineOut: Easing.out(Easing.sin),
  sineIn: Easing.in(Easing.sin),
  sineInOut: Easing.inOut(Easing.sin),
  expoOut: Easing.out(Easing.exp),
  expoIn: Easing.in(Easing.exp),
  cubicInOut: Easing.inOut(Easing.cubic),
  power2In: Easing.in(Easing.quad),
  power2Out: Easing.out(Easing.quad),
  power2InOut: Easing.inOut(Easing.quad),
};

// ---- SVG path measurement on a detached element (deterministic, runs in the render
// browser; the same numbers givemotion's onFrame callbacks read from the live DOM). ----
let measureEl: SVGPathElement | null = null;
const measurer = () => {
  if (!measureEl) {
    measureEl = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  }
  return measureEl;
};
export const pathLength = (d: string) => {
  const el = measurer();
  el.setAttribute('d', d);
  return el.getTotalLength();
};
export const pathPointAt = (d: string, frac: number) => {
  const el = measurer();
  el.setAttribute('d', d);
  const L = el.getTotalLength();
  return el.getPointAtLength(clamp01(frac) * L);
};

// ---- Atmosphere: the layers that keep every frame alive (cinematic rule 1). ----

export const Dots: React.FC = () => (
  <div
    style={{
      position: 'absolute',
      inset: 0,
      backgroundImage:
        'radial-gradient(rgba(157,180,216,0.13) 2px, transparent 2.6px)',
      backgroundSize: '44px 44px',
    }}
  />
);

export const Orb: React.FC<{
  size: number;
  color: string;
  style?: React.CSSProperties;
  drift?: {x: number; y: number; durSec: number};
  opacity?: number;
}> = ({size, color, style, drift, opacity = 0.35}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  let transform: string | undefined;
  if (drift) {
    const x = lerp(frame, [0, drift.durSec * fps], [0, drift.x], EASE.sineInOut);
    const y = lerp(frame, [0, drift.durSec * fps], [0, drift.y], EASE.sineInOut);
    transform = `translate(${x}px, ${y}px)`;
  }
  return (
    <div
      style={{
        position: 'absolute',
        width: size,
        height: size,
        borderRadius: '50%',
        background: color,
        filter: 'blur(120px)',
        opacity,
        transform,
        ...style,
      }}
    />
  );
};

export type MoteSpec = {size: number; top: number; left: number; zIndex?: number};

/** Drifting dust motes — the V4 micro-motion pattern: y −150ish, x +30ish, opacity pulse,
 * sine yoyo with a per-mote phase. `drift`/`rise` scale the givemotion defaults. */
export const Motes: React.FC<{
  motes: MoteSpec[];
  dx?: number;
  dy?: number;
  durSec?: number;
  color?: string;
}> = ({motes, dx = 34, dy = -150, durSec = 2.6, color = 'rgba(245,239,224,0.6)'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <>
      {motes.map((m, i) => {
        // yoyo sine with per-mote stagger (givemotion: stagger 0.4s, dur ~2.6-3.4s)
        const phase = (frame / (durSec * fps) + i * (0.4 / durSec)) % 2;
        const tri = phase < 1 ? phase : 2 - phase;
        const e = 0.5 - 0.5 * Math.cos(tri * Math.PI); // sine.inOut over the yoyo
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              width: m.size,
              height: m.size,
              top: m.top,
              left: m.left,
              borderRadius: '50%',
              background: color,
              opacity: 0.5 + 0.45 * e,
              transform: `translate(${dx * e}px, ${dy * e}px)`,
              pointerEvents: 'none',
              zIndex: m.zIndex,
            }}
          />
        );
      })}
    </>
  );
};

/** A diagonal light sweep crossing the frame (skewed gradient bar). `passes` are the
 * local start seconds; each pass travels x 0→1750 over `durSec`. */
export const Sweep: React.FC<{
  passes: number[];
  durSec?: number;
  top?: number;
  height?: number | string;
  width?: number;
  zIndex?: number;
}> = ({passes, durSec = 1.15, top = 0, height = 1920, width = 380, zIndex = 3}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  let x = 0;
  for (const start of passes) {
    if (t >= start && t <= start + durSec) {
      x = lerp(frame, [start * fps, (start + durSec) * fps], [0, 1750], EASE.sineInOut);
    } else if (t > start + durSec) {
      x = 0; // reset between passes (givemotion re-runs the same fromTo)
    }
  }
  return (
    <div
      style={{
        position: 'absolute',
        top,
        left: -460,
        width,
        height,
        background:
          'linear-gradient(100deg,transparent,rgba(255,255,255,.13),transparent)',
        transform: `skewX(-12deg) translateX(${x}px)`,
        zIndex,
        pointerEvents: 'none',
      }}
    />
  );
};

/** Full-frame light leak / flash that fades out at a scene open (peak capped ~0.3 —
 * the smear lesson). kind 'leak' = gold radial, 'flash' = white radial. */
export const Leak: React.FC<{
  peak: number;
  durSec?: number;
  kind?: 'leak' | 'flash';
  zIndex?: number;
}> = ({peak, durSec = 0.8, kind = 'leak', zIndex = 3}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const opacity = lerp(frame, [0, durSec * fps], [peak, 0], EASE.sineOut);
  const bg =
    kind === 'leak'
      ? 'radial-gradient(ellipse at 50% 40%,rgba(245,197,24,.55),rgba(245,197,24,0) 62%)'
      : 'radial-gradient(ellipse at 50% 42%,rgba(255,255,255,.95),rgba(255,255,255,0) 65%)';
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: bg,
        opacity,
        pointerEvents: 'none',
        zIndex,
      }}
    />
  );
};
