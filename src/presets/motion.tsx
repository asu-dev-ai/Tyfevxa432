import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {EASE, lerp} from '../components/lib';

// ============================================================================
// MOTION PRESETS — the central picker for the documentary system.
//
// Every value here was copied from the file that shipped it (named in each
// preset's provenance) — this module names and gathers the system's existing
// motion language; it does not redesign it. One animation law holds, as
// everywhere in this system: everything is a pure function of the frame.
//
// Standing rules carried with the presets:
//  - the camera is never fully still (CAMERA_DRIFT / GTA_SHOT_CAMERAS);
//  - no pure linear motion, except the progress bar, which IS time
//    (ProgressTimeline variant 'short');
//  - data lives inside the world (ChartLine / TvChart), not in floating
//    panels, wherever the beat allows.
// Palettes stay per-production (src/productions/*/theme.ts) — a film's
// colours are its identity; its motion is the house's.
// ============================================================================

// ---- The shared library, re-exported so a production imports presets from
// ---- one place. (Implementations: src/components/lib.tsx and siblings.) ----
export {
  EASE,
  clamp01,
  prog,
  easeOutCubic,
  easeInOutQuad,
  easeOutBack,
  yoyo,
  lerp,
  fmtInt,
  pathLength,
  pathPointAt,
  Dots,
  Orb,
  Motes,
  Sweep,
  Leak,
} from '../components/lib';
export {Counter} from '../components/Counter';
export type {CounterProps} from '../components/Counter';
export {ChartLine} from '../components/ChartLine';
export type {ChartLineProps} from '../components/ChartLine';
export {Caption, B, R} from '../components/Caption';
export type {CaptionProps} from '../components/Caption';
export {ChapterCard} from '../components/ChapterCard';
export type {ChapterCardProps} from '../components/ChapterCard';
export {KineticType} from '../components/KineticType';
export type {KineticTypeProps} from '../components/KineticType';
export {Stamp} from '../components/Stamp';
export type {StampProps} from '../components/Stamp';
export {ProgressTimeline} from '../components/ProgressTimeline';

// ---------------------------------------------------------------------------
// Springs — the configurations the shipped films actually use.
// ---------------------------------------------------------------------------

/** Counter hero entrance: scale .6 -> 1 + fade. (components/Counter.tsx —
 * Netflix Short S1.) */
export const SPRING_ENTRANCE = {damping: 15, stiffness: 200, mass: 1};

/** The Shorts' standard entrance spring. (coke-short / nokia-short main
 * components — portrait cards, headlines, lines.) */
export const SPRING_STANDARD = {damping: 14, stiffness: 220, mass: 0.9};

/** Heavier card entrance — enters on the cut. (CokeShort portrait card.) */
export const SPRING_CARD = {damping: 15, stiffness: 170, mass: 1.1};

/** Stamp settle spring (the approach is NOT a spring — see STAMP_IMPACT).
 * (components/Stamp.tsx.) */
export const SPRING_STAMP_SETTLE = {damping: 11, stiffness: 300, mass: 0.8};

/** Slow panel entrance. (gta-short panels/boards.) */
export const SPRING_PANEL = {damping: 16, stiffness: 120, mass: 1};

/** Small badge/chip pop. (gta-short badge, coke-short crown.) */
export const SPRING_BADGE = {damping: 12, stiffness: 200, mass: 0.9};

// ---------------------------------------------------------------------------
// Counter — the standing count. The count itself is easeOutCubic (the
// givemotion formula, value = to * (1-(1-p)^3)); mid-animation values
// reproduce the reference films digit-for-digit.
// Used in: every production. Component: Counter (components/Counter.tsx).
// Sound pair: countUpV6 / countDownV6 (presets/sound.ts).
// ---------------------------------------------------------------------------
export const COUNTER_COUNT = {
  startSec: 0.6,
  durSec: 2.8,
  entranceAtSec: 0.55,
  entranceSpring: SPRING_ENTRANCE,
  entranceFromScale: 0.6,
  entranceFadeFrames: 7,
  /** slow breathe after the entrance so a held number stays alive */
  breathe: {startSec: 0.6, durSec: 4.0, to: 1.045},
};

// ---------------------------------------------------------------------------
// Chart draw — the line reveals with sine.inOut progress (the givemotion
// chart recipe); the head dot rides the line's head exactly; the area fill
// is CLIPPED to the drawn region (never shown ahead of the draw); after
// completion the dot may pulse. Component: ChartLine.
// Used in: Netflix (short + long), Nokia, Nvidia Short. Sound pair:
// chartUpV6 / chartDownV6.
// ---------------------------------------------------------------------------
export const CHART_DRAW = {
  easing: EASE.sineInOut,
  strokeWidth: 11,
  dotRadius: 15,
  dotPulseAmpPx: 3,
  dotPulseRate: 5, // sin((t - drawEnd) * 5)
  fillMaxOpacity: 0.25,
};

// ---------------------------------------------------------------------------
// Caption crossfade — the plate fades IN 0.22s BEFORE its sentence (0.34s,
// sine.out, rising 16px) and OUT across the join (0.30s, sine.in, from
// visibleEnd-0.02), so consecutive captions crossfade and no caption-free
// gap ever appears at a scene join. Captions live in the film-level
// overlay, outside the scene sequences. Component: Caption.
// Used in: Netflix / Nokia / GTA 6 long-form shells. (The givemotion
// V3/V4 fix, carried into every Remotion shell.)
// ---------------------------------------------------------------------------
export const CAPTION_CROSSFADE = {
  inLeadSec: 0.22,
  inDurSec: 0.34,
  inEasing: EASE.sineOut,
  inRisePx: 16,
  outStartOffsetSec: -0.02,
  outDurSec: 0.3,
  outEasing: EASE.sineIn,
  outRisePx: -10,
  bottom: 120,
  fontSize: 42,
};

// ---------------------------------------------------------------------------
// Stamp impact — the rubber-stamp verdict. The approach is an interpolate
// with expo.in so the LANDING FRAME IS EXACT (SFX maps are keyed to the
// impact frame); a spring runs only the settle. Defaults are the Netflix
// Short S1 stamp: falls frames 142..150, lands frame 150, ring from 149.
// Component: Stamp. Sound pair: stamp (+ error layered after).
// ---------------------------------------------------------------------------
export const STAMP_IMPACT = {
  fallStartFrame: 142,
  landFrame: 150,
  approachEasing: EASE.expoIn,
  approachFromScale: 3.2,
  approachFromRotateDeg: -30,
  settleSpring: SPRING_STAMP_SETTLE,
  settleSquash: 0.07, // scale dips to 1 - (1-settle) * 0.07
  ringStartOffsetFrames: -1,
  ringDurFrames: 17,
  ringEasing: EASE.expoOut,
  ringFromScale: 0.35,
  ringToScale: 1.25,
  glowStartOffsetFrames: 4,
  glowPeriodFrames: 33,
  glowPeak: 0.75,
};

// ---------------------------------------------------------------------------
// Chapter card — the long-form chapter title card. Three entrance variants
// (wipe | zoom | slide) with matching exits; content beats: ghost number,
// kicker, kinetic title words (rise 90px + blur settle, expo.out, 0.07s
// stagger), red rule, era line, light streak. Card gone by 2.15s.
// Component: ChapterCard. Used in: Netflix / Nokia / GTA 6 long-form
// (GTA rotates the variant per chapter: idx % 3).
// ---------------------------------------------------------------------------
export const CHAPTER_CARD = {
  inDurSec: 0.5,
  variants: ['wipe', 'zoom', 'slide'] as const,
  ghost: {startSec: 0.2, durSec: 0.8, easing: EASE.power2Out, fromXPx: 120},
  kick: {startSec: 0.3, durSec: 0.4, easing: EASE.expoOut, fromXPx: -40},
  word: {
    startSec: 0.42,
    staggerSec: 0.07,
    durSec: 0.5,
    easing: EASE.expoOut,
    risePx: 90,
    blurPx: 10,
  },
  rule: {startSec: 0.85, durSec: 0.55, easing: EASE.expoOut},
  era: {startSec: 1.0, durSec: 0.4, easing: EASE.expoOut, risePx: 22},
  streak: {
    startSec: 0.55,
    durSec: 0.9,
    easing: EASE.power2InOut,
    fromXPx: -420,
    toXPx: 2100,
  },
  outStartSec: 1.55,
  outDurSec: 0.5,
  goneSec: 2.15,
};

// ---------------------------------------------------------------------------
// Kinetic words — a line laid out in full from the start; each word springs
// into place (critically damped spring, rise + fade) so the layout never
// shifts mid-line; optional yoyo float after landing. Component:
// KineticType. Used in: Netflix Short finale end-line, chapter cards.
// ---------------------------------------------------------------------------
export const KINETIC_WORDS = {
  spring: {damping: 200}, // critically damped — Remotion spring() default mass/stiffness
  staggerSec: 0.13,
  risePx: 60,
  float: {ampPx: 7, durSec: 1.6, staggerSec: 0.1},
};

// ---------------------------------------------------------------------------
// Camera drift — the long-form shell camera: never fully still. A slow
// push-in + lateral drift across the whole chapter, sine.inOut, composed
// UNDER the chapter-exit motion. (netflix-full / nokia-full ChapterShell.)
// ---------------------------------------------------------------------------
export const CAMERA_DRIFT = {
  xFrom: -10,
  xTo: 10,
  yFrom: 6,
  yTo: -6,
  scaleFrom: 1,
  scaleTo: 1.032,
  easing: EASE.sineInOut,
};

/** GTA 6 shell variant of the same drift (gta-complete/GtaComplete.tsx). */
export const CAMERA_DRIFT_GTA = {
  xFrom: -9,
  xTo: 9,
  yFrom: 5,
  yTo: -5,
  scaleFrom: 1,
  scaleTo: 1.03,
  easing: EASE.sineInOut,
};

export type CameraDriftPreset = typeof CAMERA_DRIFT;

/** The shell drift transform for a chapter of `durationInFrames` frames. */
export const cameraDriftTransform = (
  frame: number,
  durationInFrames: number,
  preset: CameraDriftPreset = CAMERA_DRIFT,
): string => {
  const p = lerp(frame, [0, durationInFrames], [0, 1], preset.easing);
  const x = preset.xFrom + (preset.xTo - preset.xFrom) * p;
  const y = preset.yFrom + (preset.yTo - preset.yFrom) * p;
  const s = preset.scaleFrom + (preset.scaleTo - preset.scaleFrom) * p;
  return `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${s.toFixed(4)})`;
};

// ---------------------------------------------------------------------------
// Chapter exits — the wrap motion a chapter leaves with (givemotion
// chapterExit). push: rises away; whip: fast lateral exit with blur;
// shrink: scales down with blur. (netflix-full / nokia-full ChapterShell.)
// NOTE: the shells name the whip easing "EASE.cubicIn", a key lib's EASE
// does not define — in the shipped shells the whip therefore runs on
// interpolate's default easing. This preset supplies the cubic-in curve
// the name denotes; the difference is recorded here, not hidden.
// ---------------------------------------------------------------------------
export const CHAPTER_EXITS = {
  push: {durSec: 0.65, easing: EASE.power2In, translateYPx: -140, blurPx: 0},
  whip: {
    durSec: 0.5,
    easing: Easing.in(Easing.cubic),
    translateXPx: -420,
    blurPx: 8,
  },
  shrink: {durSec: 0.65, easing: EASE.power2In, scaleDelta: -0.1, blurPx: 6},
} as const;

export type ChapterExitKind = keyof typeof CHAPTER_EXITS;

// ---------------------------------------------------------------------------
// GTA shot cameras — per-shot camera choreography (the user's condition:
// no static-card shots). Direction rotates by shot index % 4; progress is
// linear in shot time because the underlying scene animation carries the
// easing. (gta-complete/GtaComplete.tsx.)
// ---------------------------------------------------------------------------
export const GTA_SHOT_CAMERAS = [
  {kind: 'push-in', scaleFrom: 1.015, scaleTo: 1.06},
  {kind: 'pan-right', xFrom: 14, xTo: -28, scale: 1.045},
  {kind: 'pan-left', xFrom: -14, xTo: 28, scale: 1.045},
  {kind: 'pull-back', scaleFrom: 1.06, scaleTo: 1.015},
] as const;

/** The camera transform for shot `shotIndex` at shot progress `sp` (0..1). */
export const gtaShotCamera = (shotIndex: number, sp: number): string => {
  const mode = shotIndex % 4;
  if (mode === 0) return `scale(${1.015 + 0.045 * sp})`;
  if (mode === 1) return `translateX(${14 - 28 * sp}px) scale(1.045)`;
  if (mode === 2) return `translateX(${-14 + 28 * sp}px) scale(1.045)`;
  return `scale(${1.06 - 0.045 * sp})`;
};

// ---------------------------------------------------------------------------
// Sheen pass — a soft light band crosses the frame once per chapter; it
// keeps designed holds alive at frame level (the dead-span fix).
// (netflix-full / nokia-full ChapterShell; GTA shell at peak 0.05.)
// ---------------------------------------------------------------------------
export const SHEEN_PASS = {
  widthPx: 560,
  rotateDeg: 14,
  fromLeftPct: -30,
  toLeftPct: 115, // -30 + 145 * p
  peakAlpha: 0.055,
  easing: EASE.sineInOut,
};

export const SheenPass: React.FC<{
  durationInFrames: number;
  peakAlpha?: number;
}> = ({durationInFrames, peakAlpha = SHEEN_PASS.peakAlpha}) => {
  const frame = useCurrentFrame();
  const p = lerp(frame, [0, durationInFrames], [0, 1], SHEEN_PASS.easing);
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: '-20%',
          height: '140%',
          width: SHEEN_PASS.widthPx,
          left: `${SHEEN_PASS.fromLeftPct + 145 * p}%`,
          transform: `rotate(${SHEEN_PASS.rotateDeg}deg)`,
          background: `linear-gradient(90deg, rgba(255,240,214,0) 0%, rgba(255,240,214,${peakAlpha}) 50%, rgba(255,240,214,0) 100%)`,
        }}
      />
    </div>
  );
};

// ---------------------------------------------------------------------------
// Atmosphere — the layers that keep every frame alive (cinematic rule 1).
// Components: Dots / Orb / Motes / Sweep / Leak (components/lib.tsx).
// ---------------------------------------------------------------------------
export const ATMOSPHERE = {
  dots: {
    backgroundImage:
      'radial-gradient(rgba(157,180,216,0.13) 2px, transparent 2.6px)',
    backgroundSize: '44px 44px',
  },
  orb: {blurPx: 120, defaultOpacity: 0.35},
  motes: {
    dx: 34,
    dy: -150,
    durSec: 2.6,
    staggerSec: 0.4,
    opacityBase: 0.5,
    opacityAmp: 0.45,
    color: 'rgba(245,239,224,0.6)',
  },
  sweep: {
    durSec: 1.15,
    travelPx: 1750,
    widthPx: 380,
    skewDeg: -12,
    easing: EASE.sineInOut,
  },
  leak: {durSec: 0.8, peakCap: 0.3, easing: EASE.sineOut},
};

// ---------------------------------------------------------------------------
// Shorts helpers — the local spring/pop/rise trio duplicated across the
// Shorts' main components (claude-short / nvidia-short; fps fixed at 30 in
// the originals). NOT Remotion's spring(): an easeOutCubic progress.
// ---------------------------------------------------------------------------
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01Local = (v: number) => Math.min(1, Math.max(0, v));

/** easeOutCubic progress across [startSec, startSec+durSec] (default 0.45s). */
export const shortSpring = (
  frame: number,
  startSec: number,
  durSec = 0.45,
  fps = 30,
) => {
  const t = clamp01Local((frame / fps - startSec) / durSec);
  return 1 - Math.pow(1 - t, 3);
};

/** Pop entrance: scale .6 -> 1.12 (first 70%) -> 1.0, 0.32s, with fade. */
export const shortPop = (
  frame: number,
  startSec: number,
  fps = 30,
): {opacity: number; transform: string} => {
  const t = clamp01Local((frame / fps - startSec) / 0.32);
  const s =
    t < 0.7
      ? mix(0.6, 1.12, 1 - Math.pow(1 - t / 0.7, 3))
      : mix(1.12, 1, (t - 0.7) / 0.3);
  return {opacity: t, transform: `scale(${s})`};
};

/** Rise entrance: fade + translateY from `distPx` (default 44), 0.5s. */
export const shortRise = (
  frame: number,
  startSec: number,
  distPx = 44,
  durSec = 0.5,
  fps = 30,
): {opacity: number; transform: string} => {
  const raw = clamp01Local((frame / fps - startSec) / durSec);
  const t = 1 - Math.pow(1 - raw, 3);
  return {opacity: t, transform: `translateY(${(1 - t) * distPx}px)`};
};

// ---------------------------------------------------------------------------
// Hook & tail treatments — the frame/sound shapes of the standing
// first-5-seconds hook and the closing question.
// ---------------------------------------------------------------------------

/** The 5-second hook, as shipped in the Netflix Short S1: the hero counter
 * is entering by 0.55s and counting by 0.6s, and the stamp LANDS at frame
 * 150 (5.0s at 30fps). Nokia's Ch1 hook instead cold-opens on the peak
 * year (the shell's year readout starts at the peak, not the origin). */
export const HOOK_COUNTER_STAMP = {
  counterEntranceAtSec: 0.55,
  counterStartSec: 0.6,
  stampFallStartFrame: 142,
  stampLandFrame: 150,
};

/** The closing-question tail: the last chapter carries 8.0s of VO-free
 * tail after the narration ends. Its sound rule lives in presets/sound.ts
 * (QUESTION_TAIL — the tail is NOT ducked). */
export const QUESTION_TAIL_SEC = 8.0;
