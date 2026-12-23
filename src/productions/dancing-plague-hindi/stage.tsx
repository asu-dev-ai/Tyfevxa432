import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {INK, PAPER, RED} from './ink';

// ── HINDI DUB timing: measured from the generated Hindi VO ───────────────
// Speech durations (lead/trail silence trimmed by measurement):
// B1 5.50 · B2 14.88 · B3 10.76 · B4 9.92 · B5 13.68 · B6 6.36 · B7 14.00
// B8 13.31 · B9 4.70 — laid end to end with 0.30s breaths; each beat's
// speech onset lands exactly on its start (mix compensates file lead-in).
export const BEAT_START = [0, 5.8, 20.98, 32.03, 42.25, 56.23, 62.89, 77.19, 90.8];
export const TOTAL_SEC = 96.68;
export const TOTAL_FRAMES = 2900;

// Devanagari falls back to Noto Sans Devanagari (installed system-wide);
// Latin display type keeps Bebas/Inter.
export const BEBAS = "'Bebas Neue', 'Noto Sans Devanagari', sans-serif";
export const INTER = "'Inter', 'Noto Sans Devanagari', sans-serif";

export const useT = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {frame, fps, t: frame / fps};
};

const smooth = (p: number) => p * p * (3 - 2 * p);
export const seg = (t: number, a: number, b: number) =>
  smooth(Math.min(1, Math.max(0, (t - a) / (b - a))));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

// Piecewise-linear time warp between anchor pairs [in, out] — used to map
// the Hindi timeline onto the English choreography timeline and back.
export const warpMap = (pairs: [number, number][], x: number): number => {
  if (x <= pairs[0][0]) {
    const [x0, y0] = pairs[0];
    const [x1, y1] = pairs[1];
    return y0 + ((x - x0) * (y1 - y0)) / (x1 - x0);
  }
  for (let i = 1; i < pairs.length; i++) {
    if (x <= pairs[i][0]) {
      const [x0, y0] = pairs[i - 1];
      const [x1, y1] = pairs[i];
      return y0 + ((x - x0) * (y1 - y0)) / (x1 - x0);
    }
  }
  const [x0, y0] = pairs[pairs.length - 2];
  const [x1, y1] = pairs[pairs.length - 1];
  return y0 + ((x - x0) * (y1 - y0)) / (x1 - x0);
};
export const revPairs = (pairs: [number, number][]): [number, number][] =>
  pairs.map(([a, b]) => [b, a] as [number, number]);

// Camera: keyframed {t, s, x, y} — eased between keys.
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
  at: number; // local seconds (NEW timeline)
  children: React.ReactNode;
  size?: number;
  color?: string;
  top?: number;
  left?: number;
  width?: number;
  align?: 'center' | 'left';
  rotate?: number;
  hold?: number;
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
          letterSpacing: 1,
          color,
          lineHeight: 1.18,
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
          letterSpacing: 1.5,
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
          letterSpacing: 2,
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
// measured Hindi VO beat (house method). Hidden after 90.8s — the closing
// question is carried by kinetic type.
export const CAPTIONS: {t0: number; t1: number; text: string}[] = [
  {t0: 0.0, t1: 3.3, text: 'साल 1518 में, एक औरत ने नाचना शुरू किया…'},
  {t0: 3.3, t1: 5.5, text: 'और वो रुक ही नहीं पाई।'},
  {t0: 5.8, t1: 7.41, text: 'जुलाई 1518, शहर स्ट्रासबर्ग।'},
  {t0: 7.41, t1: 10.63, text: 'पुराने लेखों में उसका नाम मिलता है — ट्रोफ़िया।'},
  {t0: 10.63, t1: 13.44, text: 'वो गली में आई, और नाचने लगी।'},
  {t0: 13.44, t1: 14.65, text: 'न कोई संगीत,'},
  {t0: 14.65, t1: 15.86, text: 'न कोई वजह।'},
  {t0: 15.86, t1: 17.46, text: 'वो नाचते-नाचते गिर गई…'},
  {t0: 17.46, t1: 20.68, text: 'और सुबह होते ही, फिर से नाचने लगी।'},
  {t0: 20.98, t1: 25.06, text: 'एक हफ़्ते के अंदर, तीन दर्जन पड़ोसी भी उसके साथ नाचने लगे।'},
  {t0: 25.06, t1: 29.51, text: 'और अगस्त तक, क़रीब चार सौ लोग गलियों में नाच रहे थे।'},
  {t0: 29.51, t1: 29.88, text: 'दिन-रात।'},
  {t0: 29.88, t1: 31.74, text: 'रुकने का नाम ही नहीं।'},
  {t0: 32.03, t1: 35.8, text: 'कुछ लोग नाचते-नाचते मर गए — उनके दिलों ने जवाब दे दिया।'},
  {t0: 35.8, t1: 39.91, text: 'एक लेखक ने दावा किया कि रोज़ पंद्रह लोग मर रहे थे।'},
  {t0: 39.91, t1: 40.59, text: 'असली संख्या?'},
  {t0: 40.59, t1: 41.96, text: 'किसी को नहीं पता।'},
  {t0: 42.25, t1: 46.22, text: 'शहर के डॉक्टरों ने कहा — ख़ून ज़्यादा गर्म हो गया है।'},
  {t0: 46.22, t1: 49.1, text: 'और उनका इलाज… था और ज़्यादा नाचना!'},
  {t0: 49.1, t1: 55.94, text: 'नगर परिषद ने मंच बनवाया, संगीतकार बुलाए, और नाचने वालों को थामे रखने के लिए ताक़तवर आदमी भी रखे।'},
  {t0: 56.23, t1: 58.23, text: 'लेकिन इलाज उल्टा पड़ गया।'},
  {t0: 58.23, t1: 59.42, text: 'ज़बरदस्त तरीक़े से।'},
  {t0: 59.42, t1: 60.61, text: 'भीड़ देखने आई…'},
  {t0: 60.61, t1: 62.6, text: 'और भीड़ भी नाचने लगी।'},
  {t0: 62.89, t1: 74.5, text: 'आख़िरकार, नाचने वालों को गाड़ियों में डालकर तीस मील दूर संत विटस के पवित्र स्थान तक ले जाया गया। उन्हें पवित्र जल से छिड़के हुए लाल जूते दिए गए।'},
  {t0: 74.5, t1: 75.3, text: 'और धीरे-धीरे…'},
  {t0: 75.3, t1: 76.9, text: 'नाचना बंद हो गया।'},
  {t0: 77.19, t1: 81.3, text: 'पाँच सौ साल बीत गए, सच आज भी किसी को नहीं पता।'},
  {t0: 81.3, t1: 85.74, text: 'थ्योरी नंबर एक: एर्गॉट — राई की रोटी में छिपा एक ज़हरीला फफूंद।'},
  {t0: 85.74, t1: 90.52, text: 'थ्योरी नंबर दो: सामूहिक पागलपन — अकाल, बीमारी और डर से टूटे हुए दिमाग़।'},
];

export const Captions: React.FC = () => {
  const {t} = useT();
  if (t > 90.8) return null;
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
          lineHeight: 1.4,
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
