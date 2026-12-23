import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {INK, PAPER, RED} from './ink';

// ── Timing: measured from the real VO (per-beat mp3 durations) ───────────
// B1 5.40 · B2 13.68 · B3 9.08 · B4 9.24 · B5 12.20 · B6 6.12 · B7 10.60
// B8 12.84 · B9 4.84 — beats laid end to end with 0.30s breaths.
export const BEAT_START = [0, 5.7, 19.68, 29.06, 38.6, 51.1, 57.52, 68.42, 81.56];
export const TOTAL_SEC = 87.6;
export const TOTAL_FRAMES = Math.round(TOTAL_SEC * 30);

export const BEBAS = "'Bebas Neue', sans-serif";
export const INTER = "'Inter', sans-serif";

export const useT = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {frame, fps, t: frame / fps};
};

const smooth = (p: number) => p * p * (3 - 2 * p);
export const seg = (t: number, a: number, b: number) =>
  smooth(Math.min(1, Math.max(0, (t - a) / (b - a))));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

// Camera: keyframed {t, s, x, y} — eased between keys. x/y translate the
// figure layer fully; caller scales far/mid layers by fractions of the
// same values for true parallax.
export type CamKey = {t: number; s: number; x: number; y: number};
export const camAt = (keys: CamKey[], t: number): CamKey => {
  if (t <= keys[0].t) return keys[0];
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i].t) {
      const p = seg(t, keys[i - 1].t, keys[i].t);
      return {
        t,
        s: lerp(keys[i - 1].s, keys[i].s, p),
        x: lerp(keys[i - 1].x, keys[i].x, p),
        y: lerp(keys[i - 1].y, keys[i].y, p),
      };
    }
  }
  return keys[keys.length - 1];
};

export const layerStyle = (cam: CamKey, depth: number): React.CSSProperties => ({
  position: 'absolute',
  inset: 0,
  transform: `translate(${cam.x * depth}px, ${cam.y * depth}px) scale(${1 + (cam.s - 1) * depth})`,
  transformOrigin: '50% 62%',
});

// ── Kinetic type ──────────────────────────────────────────────────────────

export const SlamText: React.FC<{
  at: number; // local seconds
  children: React.ReactNode;
  size?: number;
  color?: string;
  top?: number;
  left?: number;
  width?: number;
  align?: 'center' | 'left';
  rotate?: number;
  hold?: number; // seconds to stay before fading (default: stays)
}> = ({at, children, size = 92, color = INK, top = 300, left = 0, width = 1080, align = 'center', rotate = 0, hold}) => {
  const {frame, fps, t} = useT();
  const s = spring({frame: frame - Math.round(at * fps), fps, config: {damping: 13, stiffness: 210, mass: 0.85}});
  if (s <= 0) return null;
  let opacity = Math.min(1, s * 1.7);
  if (hold !== undefined && t > at + hold) opacity = Math.max(0, 1 - (t - at - hold) / 0.3);
  if (opacity <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        top,
        left,
        width,
        textAlign: align,
        zIndex: 30,
        opacity,
        transform: `scale(${interpolate(s, [0, 1], [1.9, 1])}) rotate(${rotate}deg)`,
      }}
    >
      <span
        style={{
          fontFamily: BEBAS,
          fontSize: size,
          letterSpacing: 3,
          color,
          lineHeight: 1.02,
          textShadow: `3px 3px 0 ${PAPER}, -2px -2px 0 ${PAPER}, 2px -2px 0 ${PAPER}, -2px 2px 0 ${PAPER}`,
        }}
      >
        {children}
      </span>
    </div>
  );
};

export const Chip: React.FC<{
  at: number;
  children: React.ReactNode;
  top?: number;
  color?: string;
  size?: number;
  hold?: number;
}> = ({at, children, top = 210, color = INK, size = 34, hold}) => {
  const {frame, fps, t} = useT();
  const s = spring({frame: frame - Math.round(at * fps), fps, config: {damping: 15, stiffness: 230, mass: 0.8}});
  if (s <= 0) return null;
  let opacity = Math.min(1, s * 1.6);
  if (hold !== undefined && t > at + hold) opacity = Math.max(0, 1 - (t - at - hold) / 0.3);
  if (opacity <= 0) return null;
  return (
    <div style={{position: 'absolute', top, width: '100%', textAlign: 'center', zIndex: 29, opacity}}>
      <span
        style={{
          display: 'inline-block',
          fontFamily: INTER,
          fontWeight: 700,
          fontSize: size,
          letterSpacing: 4,
          color,
          background: 'rgba(245,237,216,0.92)',
          border: `2.5px solid ${color}`,
          borderRadius: 999,
          padding: '10px 28px',
          transform: `scale(${interpolate(s, [0, 1], [0.6, 1])})`,
        }}
      >
        {children}
      </span>
    </div>
  );
};

// Red rubber-stamp: slams in with a hard settle.
export const Stamp: React.FC<{
  at: number;
  text: string;
  top?: number;
  size?: number;
  rotate?: number;
  color?: string;
}> = ({at, text, top = 640, size = 96, rotate = -7, color = RED}) => {
  const {frame, fps} = useT();
  const s = spring({frame: frame - Math.round(at * fps), fps, config: {damping: 11, stiffness: 320, mass: 1.1}});
  if (s <= 0) return null;
  return (
    <div style={{position: 'absolute', top, width: '100%', textAlign: 'center', zIndex: 31, opacity: Math.min(1, s * 2)}}>
      <span
        style={{
          display: 'inline-block',
          fontFamily: BEBAS,
          fontSize: size,
          letterSpacing: 6,
          color,
          border: `6px solid ${color}`,
          borderRadius: 12,
          padding: '10px 34px 2px',
          transform: `scale(${interpolate(s, [0, 1], [2.3, 1])}) rotate(${rotate}deg)`,
          background: 'rgba(245,237,216,0.35)',
        }}
      >
        {text}
      </span>
    </div>
  );
};

// ── Captions: sentence windows proportional to word counts inside each
// measured VO beat (house method). Hidden after 81.5s — the closing
// question is carried by kinetic type.
export const CAPTIONS: {t0: number; t1: number; text: string}[] = [
  {t0: 0.0, t1: 2.95, text: 'In 1518, a woman started dancing…'},
  {t0: 2.95, t1: 5.4, text: 'and she could not stop.'},
  {t0: 5.7, t1: 6.94, text: 'July, 1518. Strasbourg.'},
  {t0: 6.94, t1: 9.43, text: 'The chronicles call her Frau Troffea.'},
  {t0: 9.43, t1: 13.16, text: 'She stepped into the street, and began to dance.'},
  {t0: 13.16, t1: 13.99, text: 'No music.'},
  {t0: 13.99, t1: 14.82, text: 'No reason.'},
  {t0: 14.82, t1: 16.89, text: 'She danced until she collapsed…'},
  {t0: 16.89, t1: 19.38, text: 'and at dawn, she started again.'},
  {t0: 19.68, t1: 22.6, text: 'Within a week, three dozen neighbours had joined her.'},
  {t0: 22.6, t1: 26.81, text: 'By August, as many as four hundred people were dancing in the streets.'},
  {t0: 26.81, t1: 27.79, text: 'Day and night.'},
  {t0: 27.79, t1: 28.76, text: 'Unable to stop.'},
  {t0: 29.06, t1: 32.42, text: 'Some danced until their hearts simply gave out.'},
  {t0: 32.42, t1: 36.2, text: 'One writer claimed fifteen people a day were dying.'},
  {t0: 36.2, t1: 37.46, text: 'The true number?'},
  {t0: 37.46, t1: 38.3, text: 'Nobody knows.'},
  {t0: 38.6, t1: 41.21, text: "The city's doctors blamed overheated blood."},
  {t0: 41.21, t1: 43.83, text: 'And their cure… was MORE dancing.'},
  {t0: 43.83, t1: 50.8, text: 'The council built a stage, hired musicians, and paid strong men to hold the dancers upright.'},
  {t0: 51.1, t1: 51.97, text: 'It backfired.'},
  {t0: 51.97, t1: 52.41, text: 'Spectacularly.'},
  {t0: 52.41, t1: 54.6, text: 'The crowds came to watch…'},
  {t0: 54.6, t1: 57.22, text: 'and the crowds began to dance.'},
  {t0: 57.52, t1: 66.0, text: 'Finally, the dancers were carted thirty miles to the shrine of Saint Vitus, given red shoes sprinkled with holy water.'},
  {t0: 66.0, t1: 66.85, text: 'And slowly…'},
  {t0: 66.85, t1: 68.12, text: 'the dancing stopped.'},
  {t0: 68.42, t1: 71.73, text: 'Five hundred years on, nobody knows the truth.'},
  {t0: 71.73, t1: 76.29, text: 'Theory one: ergot — a poison fungus hiding in the rye bread.'},
  {t0: 76.29, t1: 81.26, text: 'Theory two: mass hysteria — minds broken by famine, disease, and fear.'},
];

export const Captions: React.FC = () => {
  const {t} = useT();
  if (t > 81.5) return null;
  const cue = CAPTIONS.find((c) => t >= c.t0 - 0.04 && t <= c.t1 + 0.04);
  if (!cue) return null;
  const fade = Math.min(1, (t - cue.t0 + 0.04) / 0.09, Math.max(0, (cue.t1 + 0.04 - t) / 0.09));
  return (
    <div style={{position: 'absolute', top: 1565, width: '100%', textAlign: 'center', zIndex: 40, opacity: fade}}>
      <span
        style={{
          display: 'inline-block',
          maxWidth: 920,
          fontFamily: INTER,
          fontWeight: 600,
          fontSize: 39,
          lineHeight: 1.28,
          color: INK,
          background: 'rgba(245,237,216,0.94)',
          border: '2.5px solid rgba(34,24,18,0.85)',
          borderRadius: 16,
          padding: '14px 30px',
        }}
      >
        {cue.text}
      </span>
    </div>
  );
};
