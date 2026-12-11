import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import '../../fonts';
// Full-film word timings (S1-S139). Single source of truth — this file is
// regenerated after the VO re-concatenation, and EVERY timing in this file is
// looked up from WORDS (wordStart / sentStart), so the composition re-keys
// itself automatically when the VO regen shifts Ch2-5 times earlier.
// DO NOT copy words_full.ts into this folder — import it live from here.
import {WORDS} from '../../../../mrbeast_film/build/words_full';
import {Counter} from '../../components/Counter';
import {KineticType} from '../../components/KineticType';
// REFERENCE ADAPTATION (user rule 2026-12-10): same trio as MrBeastPart1.tsx —
// Counter (bare), KineticType headlines, spring/pop/rise entrances + slow Push
// from src/productions/ypp-short and ftx-short via src/components/.
// Helpers (Card/Pill/Chip/Stamp/CaptionBar/popStyle/useLand/Push)
// MIRROR MrBeastPart1.tsx deliberately: Part 1 is owned by the demo-fix agent
// until its v2 gate passes, so this file is self-contained and does not import
// from it. If Part 1 later exports its helpers, switch to imports (same values).

// MRBEAST CHAPTERS 2-5 — The Loop / The Empire / The Crown / The Price + Verdict
// Landscape 1920x1080, 60 fps. Runs from CH2_START (126.16 s, the end of the
// Hook + Chapter 1 passage) to the film end (~509.2 s pre-VO-regen, ~500 s after).
// VO: audio/vo_full.wav (ronan). VO + SFX only, no music.
// All timings are MEASURED onsets from build/words_full.ts (see VO_TIMING.md).
// Hard cuts only — no crossfades. BACKGROUNDS ARE REACT CODE ONLY (user rule
// 2026-12-10) — gradients, shapes, dot patterns, animated layers, one distinct
// environment per scene group; NO image backdrops. Every named subject appears
// as a generated image inside a CARD/PANEL on top of the code background.
// Figures from FACTS.md only. Controversy beats (Ch5) carry ALLEGED / NO RULING
// tags; the Tyson grooming claims are presented as found WITHOUT BASIS by the
// Quinn Emanuel investigation; lawsuits are allegations only, no ruling.
// NO Ambani-demo look (no bright skyline, no static card grid).

export const MRBEAST_CH2_START = 126.16; // Ch2 passage 1 offset in vo_full.wav; Hook+Ch1 VO is clean and never re-recorded, so this is stable.
export const MRBEAST_FULL_TOTAL = 496.96; // Updated after VO regen 2026-12-10 (was 509.2 provisional). Final word ends 495.61 + ~1.2 s tail. The Composition durationInFrames in index.tsx is the real source of truth; this constant only paces the last scene's Push.

const BG = '#070B14';
const PANEL = '#0E1626';
const GOLD = '#F5C518';
const GOLD_DIM = 'rgba(245,197,24,0.55)';
const RED = '#FF5A5A';
const CARD_BORDER = 'rgba(126,156,205,0.38)';
const TEXT = '#F5EFE0';

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeOutCubic = (p: number) => 1 - Math.pow(1 - p, 3);
const easeOutBack = (p: number, s = 1.4) => 1 + (s + 1) * Math.pow(p - 1, 3) + s * Math.pow(p - 1, 2);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const prog = (t: number, start: number, dur: number) => clamp01((t - start) / dur);
/** Opus ease vocabulary (opus-motion core/ease.ts, measured from the source
 *  videos): BACK = small overshoot for pop-ins; INOUT = symmetric camera moves. */
const BACK_EASE = Easing.bezier(0.34, 1.56, 0.64, 1);
const INOUT_EASE = Easing.bezier(0.65, 0, 0.35, 1);
/** Opus back-ease pop: scale 0.6 -> 1 with a real overshoot (~1.09) and settle,
 *  over 0.32 s. Every card/panel landing in Chapters 2-5 uses this — never a
 *  flat fade or a slow zoom. */
const popStyle = (f: number, start: number) => {
  const p = clamp01((f / 60 - start) / 0.32);
  const s = interpolate(p, [0, 1], [0.6, 1], {easing: BACK_EASE, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return {opacity: p, transform: `scale(${s})`};
};
const Push: React.FC<{dur: number; amt?: number; start?: number; children: React.ReactNode}> = ({dur, amt = 0.035, start = 0, children}) => {
  const f = useCurrentFrame();
  const t = f / 60;
  const s = 1 + prog(t, start, dur) * amt;
  return <div style={{position: 'absolute', inset: 0, transform: `scale(${s})`}}>{children}</div>;
};
/** First onset of a word in a sentence (0 if missing — the card then simply
 *  lands with the scene instead of on its word; verify with the wordStart
 *  check script in FULLFILM_BUILD.md before rendering). */
const wordStart = (w: string, sent?: number) => {
  const f = WORDS.find((x) => x.w === w && (sent === undefined || x.sent === sent));
  return f ? f.start : 0;
};
/** Nth occurrence of a word in a sentence (e.g. the 2nd 'four' in S61 is the
 *  $456,000 prize, the 1st is the 456 players). */
const wordStartNth = (w: string, sent: number, n: number) => {
  const hits = WORDS.filter((x) => x.w === w && x.sent === sent);
  return hits.length >= n ? hits[n - 1].start : 0;
};
const sentStart = (n: number) => {
  const f = WORDS.find((x) => x.sent === n);
  return f ? f.start : 0;
};

const ACCENT_DOTS = [
  {left: 120, top: 180, size: 7, ph: 0},
  {left: 1800, top: 240, size: 5, ph: 1.1},
  {left: 90, top: 700, size: 6, ph: 2.2},
  {left: 1830, top: 760, size: 7, ph: 0.6},
  {left: 400, top: 980, size: 5, ph: 1.7},
  {left: 1500, top: 1000, size: 6, ph: 2.8},
  {left: 960, top: 90, size: 5, ph: 0.3},
  {left: 700, top: 540, size: 4, ph: 1.9},
];

/** BACKGROUNDS — REACT CODE ONLY (user rule 2026-12-10). One distinct
 *  environment per scene group; every scene has animated layers (drifting
 *  light, rising dots, pulsing glows) — no frozen frame. Named subjects appear
 *  only as generated images inside CARDS/PANELS on top of the code background. */
type BgDef = {
  key: string; accent: string; glow: string; glow2?: string;
  render: (t: number) => React.ReactNode;
};

const STARS: {left: number; top: number; size: number; ph: number}[] = [
  {left: 90, top: 70, size: 3, ph: 0}, {left: 240, top: 150, size: 2, ph: 1.2},
  {left: 420, top: 60, size: 3, ph: 2.1}, {left: 640, top: 130, size: 2, ph: 0.6},
  {left: 830, top: 50, size: 3, ph: 1.7}, {left: 1050, top: 120, size: 2, ph: 2.8},
  {left: 1240, top: 60, size: 3, ph: 0.9}, {left: 1470, top: 140, size: 2, ph: 1.9},
  {left: 1690, top: 70, size: 3, ph: 2.4}, {left: 1840, top: 160, size: 2, ph: 0.3},
  {left: 330, top: 220, size: 2, ph: 1.5}, {left: 1180, top: 210, size: 2, ph: 2.6},
];

const StarField: React.FC<{t: number}> = ({t}) => (
  <>
    {STARS.map((s, i) => (
      <div key={i} style={{position: 'absolute', left: s.left, top: s.top, width: s.size, height: s.size, borderRadius: '50%', background: '#FFFFFF', opacity: 0.25 + 0.5 * Math.abs(Math.sin(t * 1.2 + s.ph)), boxShadow: '0 0 6px rgba(255,255,255,0.8)'}} />
    ))}
  </>
);

const BG_DEFS: BgDef[] = [
  {key: 'lot', accent: '#FFB042',
   glow: 'radial-gradient(ellipse 70% 50% at 50% 100%, rgba(255,176,66,0.26), rgba(255,176,66,0.07) 45%, rgba(255,176,66,0) 70%)',
   render: (t) => (
     <>
       <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#1B1430 0%,#2E2140 45%,#14101F 75%,#0B0912 100%)'}} />
       <StarField t={t} />
       <div style={{position: 'absolute', left: 0, top: 700, width: 1920, height: 380, background: 'linear-gradient(180deg,#241C33 0%,#171224 100%)'}} />
       {[260, 660, 1060, 1460].map((x, i) => (
         <React.Fragment key={i}>
           <div style={{position: 'absolute', left: x, top: 120, width: 8, height: 580, background: '#0C0812'}} />
           <div style={{position: 'absolute', left: x - 26, top: 96, width: 60, height: 34, borderRadius: 17, background: '#FFD98A', boxShadow: `0 0 ${44 + 12 * Math.sin(t * 2 + i * 1.4)}px 16px rgba(255,217,138,0.45)`}} />
           <div style={{position: 'absolute', left: x - 90, top: 700, width: 188, height: 200, background: `radial-gradient(ellipse, rgba(255,217,138,${0.14 + 0.05 * Math.sin(t * 2 + i)}), rgba(255,217,138,0) 70%)`}} />
         </React.Fragment>
       ))}
       {[320, 760, 1200, 1640].map((x, i) => (
         <div key={i} style={{position: 'absolute', left: x, top: 940, width: 150, height: 10, background: 'rgba(245,239,224,0.28)', transform: `translateX(${6 * Math.sin(t * 0.5 + i)}px)`}} />
       ))}
     </>
   )},
  {key: 'loop', accent: GOLD,
   glow: 'radial-gradient(ellipse 60% 50% at 50% 50%, rgba(245,197,24,0.20), rgba(245,197,24,0.05) 50%, rgba(245,197,24,0) 70%)',
   render: (t) => (
     <>
       <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#04141A 0%,#07222B 55%,#030A0E 100%)'}} />
       <div style={{position: 'absolute', left: 610, top: 130, width: 700, height: 700, borderRadius: '50%', border: '2px solid rgba(245,197,24,0.14)'}} />
       <div style={{position: 'absolute', left: 710, top: 230, width: 500, height: 500, borderRadius: '50%', border: '2px solid rgba(245,197,24,0.10)'}} />
       <div style={{position: 'absolute', left: 810, top: 330, width: 300, height: 300, borderRadius: '50%', border: '2px dashed rgba(245,197,24,0.22)', transform: `rotate(${t * 6}deg)`}} />
       {Array.from({length: 10}, (_, i) => {
         const y = 1080 - ((t * 26 + i * 113) % 1080);
         return <div key={i} style={{position: 'absolute', left: 220 + i * 160, top: y, width: 5, height: 5, borderRadius: '50%', background: GOLD, opacity: 0.25 + 0.5 * (1 - y / 1080), boxShadow: '0 0 10px rgba(245,197,24,0.7)'}} />;
       })}
     </>
   )},
  {key: 'arena2', accent: '#FF6B9D',
   glow: 'radial-gradient(ellipse 80% 55% at 50% 0%, rgba(255,107,157,0.26), rgba(255,107,157,0.07) 45%, rgba(255,107,157,0) 70%)',
   render: (t) => (
     <>
       <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#0D0512 0%,#1C0A24 55%,#08040C 100%)'}} />
       <div style={{position: 'absolute', left: 660, top: 120, width: 600, height: 600, borderRadius: '50%', border: '3px solid rgba(255,107,157,0.20)'}} />
       <div style={{position: 'absolute', left: 760, top: 220, width: 400, height: 400, borderRadius: '50%', border: '2px solid rgba(255,107,157,0.13)'}} />
       <div style={{position: 'absolute', left: 0, top: 780, width: 1920, height: 300, background: '#120614'}} />
       {Array.from({length: 24}, (_, i) => (
         <div key={i} style={{position: 'absolute', left: 140 + (i % 8) * 220, top: 830 + Math.floor(i / 8) * 70, width: 10, height: 10, borderRadius: '50%', background: i % 3 ? '#FF6B9D' : GOLD, opacity: 0.35 + 0.35 * Math.abs(Math.sin(t * 1.5 + i * 0.9))}} />
       ))}
       <div style={{position: 'absolute', left: 860, top: -60, width: 200, height: 700, background: 'linear-gradient(180deg,rgba(255,107,157,0.16),rgba(255,107,157,0))', transform: `rotate(${-8 + 2 * Math.sin(t * 0.3)}deg)`, transformOrigin: 'top center', clipPath: 'polygon(40% 0,60% 0,100% 100%,0 100%)'}} />
     </>
   )},
  {key: 'clinic', accent: '#8FD8FF',
   glow: 'radial-gradient(ellipse 70% 55% at 50% 40%, rgba(143,216,255,0.24), rgba(143,216,255,0.06) 50%, rgba(143,216,255,0) 70%)',
   render: (t) => (
     <>
       <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#0A1A26 0%,#123044 55%,#081220 100%)'}} />
       <div style={{position: 'absolute', left: 0, top: 820, width: 1920, height: 260, background: '#0A1826'}} />
       {[300, 960, 1620].map((x, i) => (
         <div key={i} style={{position: 'absolute', left: x, top: 180 + (i % 2) * 60, width: 90, height: 90, borderRadius: '50%', border: `3px solid rgba(143,216,255,${0.25 + 0.12 * Math.sin(t * 1.1 + i * 2)})`, opacity: 0.8}} />
       ))}
       {Array.from({length: 8}, (_, i) => {
         const y = 980 - ((t * 20 + i * 127) % 980);
         return <div key={i} style={{position: 'absolute', left: 200 + i * 200, top: y, width: 4, height: 4, borderRadius: '50%', background: '#8FD8FF', opacity: 0.3 + 0.4 * (1 - y / 1000)}} />;
       })}
     </>
   )},
  {key: 'race', accent: GOLD,
   glow: 'radial-gradient(ellipse 85% 50% at 50% 100%, rgba(245,197,24,0.28), rgba(245,197,24,0.08) 45%, rgba(245,197,24,0) 70%)',
   render: (t) => (
     <>
       <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#05070F 0%,#0B1226 55%,#131A30 100%)'}} />
       <div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(90deg, rgba(126,156,205,0.06) 0, rgba(126,156,205,0.06) 2px, transparent 2px, transparent 120px)'}} />
       {[380, 560, 740].map((y, i) => (
         <div key={i} style={{position: 'absolute', left: 0, top: y, width: 1920, height: 6, background: i === 1 ? GOLD : 'rgba(245,239,224,0.25)', opacity: i === 1 ? 0.9 : 0.5}} />
       ))}
       {Array.from({length: 12}, (_, i) => {
         const x = 1920 - ((t * 260 + i * 173) % 1920);
         return <div key={i} style={{position: 'absolute', left: x, top: 300 + (i % 3) * 180, width: 46, height: 4, borderRadius: 2, background: GOLD, opacity: 0.25 + 0.4 * Math.abs(Math.sin(t * 2 + i))}} />;
       })}
     </>
   )},
  {key: 'forest', accent: '#7ED957',
   glow: 'radial-gradient(ellipse 75% 55% at 50% 100%, rgba(126,217,87,0.24), rgba(126,217,87,0.06) 45%, rgba(126,217,87,0) 70%)',
   render: (t) => (
     <>
       <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#04120A 0%,#0A2416 55%,#061A0E 100%)'}} />
       <div style={{position: 'absolute', left: 0, top: 760, width: 1920, height: 320, background: '#081F10'}} />
       <div style={{position: 'absolute', left: 0, top: 700, width: 1920, height: 140, background: '#0C2E18', clipPath: 'polygon(0 100%,0 55%,12% 20%,24% 60%,38% 10%,52% 55%,66% 15%,80% 60%,92% 25%,100% 55%,100% 100%)'}} />
       {[{x: 180, h: 260}, {x: 520, h: 320}, {x: 1560, h: 280}, {x: 1740, h: 220}].map((tr, i) => (
         <React.Fragment key={i}>
           <div style={{position: 'absolute', left: tr.x, top: 760 - tr.h, width: 26, height: tr.h, background: '#0A2416'}} />
           <div style={{position: 'absolute', left: tr.x - 70, top: 760 - tr.h - 120, width: 166, height: 150, background: '#1E5C30', clipPath: 'polygon(50% 0,100% 100%,0 100%)', opacity: 0.85 + 0.1 * Math.sin(t * 0.8 + i)}} />
         </React.Fragment>
       ))}
       {Array.from({length: 9}, (_, i) => {
         const y = 900 - ((t * 18 + i * 101) % 700);
         return <div key={i} style={{position: 'absolute', left: 260 + i * 170, top: y, width: 5, height: 5, borderRadius: '50%', background: '#7ED957', opacity: 0.3 + 0.4 * (1 - y / 1000)}} />;
       })}
     </>
   )},
  {key: 'ocean', accent: '#4FC3F7',
   glow: 'radial-gradient(ellipse 75% 55% at 50% 100%, rgba(79,195,247,0.26), rgba(79,195,247,0.07) 45%, rgba(79,195,247,0) 70%)',
   render: (t) => (
     <>
       <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#04121F 0%,#07283F 55%,#03101C 100%)'}} />
       {[760, 860, 960].map((y, i) => (
         <div key={i} style={{position: 'absolute', left: -100, top: y, width: 2120, height: 60, background: `rgba(79,195,247,${0.10 - i * 0.025})`, borderRadius: '50%', transform: `translateX(${20 * Math.sin(t * 0.7 + i * 2)}px)`}} />
       ))}
       {Array.from({length: 10}, (_, i) => {
         const y = 980 - ((t * 34 + i * 97) % 980);
         return <div key={i} style={{position: 'absolute', left: 180 + i * 170, top: y, width: 6 + (i % 3) * 3, height: 6 + (i % 3) * 3, borderRadius: '50%', border: '2px solid rgba(79,195,247,0.6)', opacity: 0.25 + 0.45 * (1 - y / 1000)}} />;
       })}
     </>
   )},
  {key: 'kitchen', accent: '#FF9A3D',
   glow: 'radial-gradient(ellipse 70% 50% at 50% 0%, rgba(255,154,61,0.26), rgba(255,154,61,0.07) 45%, rgba(255,154,61,0) 70%)',
   render: (t) => (
     <>
       <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#160E08 0%,#241708 55%,#0E0906 100%)'}} />
       <div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(90deg, rgba(255,154,61,0.05) 0, rgba(255,154,61,0.05) 2px, transparent 2px, transparent 140px)'}} />
       <div style={{position: 'absolute', left: 0, top: 780, width: 1920, height: 300, background: '#120B06'}} />
       {[240, 720, 1200, 1680].map((x, i) => (
         <div key={i} style={{position: 'absolute', left: x, top: 240, width: 120, height: 120, borderRadius: 18, background: 'rgba(255,154,61,0.10)', border: '2px solid rgba(255,154,61,0.25)', opacity: 0.7 + 0.25 * Math.sin(t * 1.3 + i * 1.7)}} />
       ))}
       <div style={{position: 'absolute', left: 760, top: 120, width: 400, height: 60, borderRadius: 30, background: `rgba(255,154,61,${0.16 + 0.06 * Math.sin(t * 2)})`, boxShadow: '0 0 40px rgba(255,154,61,0.35)'}} />
     </>
   )},
  {key: 'factory', accent: '#D9A05B',
   glow: 'radial-gradient(ellipse 70% 50% at 50% 100%, rgba(217,160,91,0.26), rgba(217,160,91,0.07) 45%, rgba(217,160,91,0) 70%)',
   render: (t) => (
     <>
       <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#140D06 0%,#2A1C0E 55%,#120B05 100%)'}} />
       <div style={{position: 'absolute', left: 0, top: 800, width: 1920, height: 90, background: '#1E150B', borderTop: '3px solid rgba(217,160,91,0.4)'}} />
       {Array.from({length: 8}, (_, i) => {
         const x = 1920 - ((t * 120 + i * 260) % 1920);
         return <div key={i} style={{position: 'absolute', left: x, top: 812, width: 130, height: 64, borderRadius: 12, background: i % 2 ? '#3A2412' : '#4A2E16', border: '2px solid rgba(217,160,91,0.5)'}} />;
       })}
       {[200, 700, 1200, 1700].map((x, i) => (
         <div key={i} style={{position: 'absolute', left: x, top: 180, width: 10, height: 420, background: 'rgba(217,160,91,0.16)'}} />
       ))}
     </>
   )},
  {key: 'tower', accent: '#8FB8FF',
   glow: 'radial-gradient(ellipse 70% 55% at 50% 0%, rgba(143,184,255,0.28), rgba(143,184,255,0.07) 45%, rgba(143,184,255,0) 70%)',
   render: (t) => (
     <>
       <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#070D1A 0%,#101C33 55%,#05080F 100%)'}} />
       <div style={{position: 'absolute', left: 0, top: 820, width: 1920, height: 260, background: '#080E1A'}} />
       {[180, 420, 1500, 1740].map((x, i) => (
         <div key={i} style={{position: 'absolute', left: x, top: 420 + (i % 2) * 120, width: 130, height: 660, background: '#0B1424', border: '2px solid rgba(143,184,255,0.12)'}} />
       ))}
       {Array.from({length: 12}, (_, i) => (
         <div key={i} style={{position: 'absolute', left: 200 + (i % 4) * 40 + Math.floor(i / 4) * 1290, top: 460 + Math.floor(i / 4) * 90, width: 14, height: 10, background: `rgba(255,220,130,${0.3 + 0.5 * Math.abs(Math.sin(t * 0.9 + i * 1.3))})`}} />
       ))}
       <div style={{position: 'absolute', left: 860, top: 60, width: 200, height: 760, background: 'linear-gradient(180deg,#16263F 0%,#0B1424 100%)', border: '2px solid rgba(143,184,255,0.35)'}} />
     </>
   )},
  {key: 'stadium', accent: GOLD,
   glow: 'radial-gradient(ellipse 85% 55% at 50% 0%, rgba(245,197,24,0.32), rgba(245,197,24,0.09) 45%, rgba(245,197,24,0) 70%)',
   render: (t) => (
     <>
       <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#03050A 0%,#0A0F22 55%,#05070F 100%)'}} />
       <div style={{position: 'absolute', left: 780, top: -80, width: 140, height: 900, background: 'linear-gradient(180deg,rgba(245,197,24,0.18),rgba(245,197,24,0))', transform: `rotate(${-12 + 2 * Math.sin(t * 0.25)}deg)`, transformOrigin: 'top center', clipPath: 'polygon(40% 0,60% 0,100% 100%,0 100%)'}} />
       <div style={{position: 'absolute', left: 1000, top: -80, width: 140, height: 900, background: 'linear-gradient(180deg,rgba(245,197,24,0.18),rgba(245,197,24,0))', transform: `rotate(${12 - 2 * Math.sin(t * 0.25)}deg)`, transformOrigin: 'top center', clipPath: 'polygon(40% 0,60% 0,100% 100%,0 100%)'}} />
       <div style={{position: 'absolute', left: 610, top: 130, width: 700, height: 700, borderRadius: '50%', border: '3px solid rgba(245,197,24,0.16)'}} />
       {Array.from({length: 14}, (_, i) => {
         const y = 980 - ((t * 42 + i * 79) % 980);
         return <div key={i} style={{position: 'absolute', left: 140 + i * 130, top: y, width: 6, height: 6, borderRadius: '50%', background: GOLD, opacity: 0.3 + 0.5 * (1 - y / 1000), boxShadow: '0 0 10px rgba(245,197,24,0.7)'}} />;
       })}
     </>
   )},
  {key: 'stage', accent: '#FF5A5A',
   glow: 'radial-gradient(ellipse 70% 50% at 50% 100%, rgba(255,90,90,0.24), rgba(255,90,90,0.06) 45%, rgba(255,90,90,0) 70%)',
   render: (t) => (
     <>
       <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#12040A 0%,#26060F 55%,#0B0306 100%)'}} />
       {[0, 160, 320, 1440, 1600, 1760].map((x, i) => (
         <div key={i} style={{position: 'absolute', left: x, top: 0, width: 160, height: 1080, background: i % 2 ? 'rgba(255,90,90,0.10)' : 'rgba(255,90,90,0.05)', transform: `skewX(${2 * Math.sin(t * 0.4 + i)}deg)`}} />
       ))}
       <div style={{position: 'absolute', left: 0, top: 880, width: 1920, height: 200, background: '#150409'}} />
       {[300, 960, 1620].map((x, i) => (
         <div key={i} style={{position: 'absolute', left: x, top: 940, width: 90, height: 26, borderRadius: 13, background: `rgba(255,220,130,${0.5 + 0.3 * Math.sin(t * 1.6 + i * 2)})`, boxShadow: '0 0 30px rgba(255,220,130,0.5)'}} />
       ))}
     </>
   )},
  {key: 'desk', accent: '#9FB4D8',
   glow: 'radial-gradient(ellipse 65% 50% at 30% 30%, rgba(159,180,216,0.20), rgba(159,180,216,0.05) 50%, rgba(159,180,216,0) 70%)',
   render: (t) => (
     <>
       <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#0A0E18 0%,#131A28 55%,#070A12 100%)'}} />
       <div style={{position: 'absolute', left: 0, top: 840, width: 1920, height: 240, background: '#0C101C'}} />
       <div style={{position: 'absolute', left: 240, top: 120, width: 420, height: 720, background: 'linear-gradient(180deg,rgba(255,220,130,0.13),rgba(255,220,130,0))', clipPath: 'polygon(35% 0,65% 0,100% 100%,0 100%)', opacity: 0.8 + 0.15 * Math.sin(t * 0.7)}} />
       {[1500, 1620, 1740].map((x, i) => (
         <div key={i} style={{position: 'absolute', left: x, top: 860 + i * 26, width: 220 - i * 20, height: 18, background: '#1A2233', border: '1px solid rgba(159,180,216,0.25)', transform: `rotate(${-2 + i}deg)`}} />
       ))}
       {Array.from({length: 7}, (_, i) => {
         const y = 800 - ((t * 12 + i * 131) % 800);
         return <div key={i} style={{position: 'absolute', left: 700 + i * 150, top: y, width: 3, height: 3, borderRadius: '50%', background: '#9FB4D8', opacity: 0.2 + 0.3 * Math.abs(Math.sin(t + i))}} />;
       })}
     </>
   )},
  {key: 'verdict', accent: GOLD,
   glow: 'radial-gradient(ellipse 70% 55% at 50% 20%, rgba(245,197,24,0.30), rgba(245,197,24,0.08) 45%, rgba(245,197,24,0) 70%)',
   glow2: 'radial-gradient(ellipse 60% 42% at 50% 100%, rgba(255,176,66,0.20), rgba(255,176,66,0) 70%)',
   render: (t) => (
     <>
       <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#05070F 0%,#0A1226 50%,#131A30 100%)'}} />
       <div style={{position: 'absolute', left: 860, top: -60, width: 200, height: 800, background: 'linear-gradient(180deg,rgba(245,197,24,0.16),rgba(245,197,24,0))', clipPath: 'polygon(40% 0,60% 0,100% 100%,0 100%)', opacity: 0.9 + 0.1 * Math.sin(t * 0.5)}} />
       <div style={{position: 'absolute', left: 610, top: 130, width: 700, height: 700, borderRadius: '50%', border: '2px solid rgba(245,197,24,0.14)'}} />
       {Array.from({length: 8}, (_, i) => {
         const y = 1080 - ((t * 14 + i * 139) % 1080);
         return <div key={i} style={{position: 'absolute', left: 300 + i * 180, top: y, width: 4, height: 4, borderRadius: '50%', background: GOLD, opacity: 0.25 + 0.4 * (1 - y / 1080)}} />;
       })}
     </>
   )},
];

/** Scene-group -> background. Ranges are sentence starts (auto-rekey on VO regen). */
const BG_RANGES: {fromSent: number; toSent: number; key: string}[] = [
  {fromSent: 38, toSent: 47, key: 'lot'},
  {fromSent: 47, toSent: 59, key: 'loop'},
  {fromSent: 59, toSent: 62, key: 'arena2'},
  {fromSent: 62, toSent: 65, key: 'clinic'},
  {fromSent: 65, toSent: 68, key: 'race'},
  {fromSent: 68, toSent: 72, key: 'forest'},
  {fromSent: 72, toSent: 76, key: 'ocean'},
  {fromSent: 76, toSent: 84, key: 'kitchen'},
  {fromSent: 84, toSent: 88, key: 'factory'},
  {fromSent: 88, toSent: 90, key: 'tower'},
  {fromSent: 90, toSent: 97, key: 'stadium'},
  {fromSent: 97, toSent: 109, key: 'stage'},
  {fromSent: 109, toSent: 126, key: 'desk'},
  {fromSent: 126, toSent: 140, key: 'verdict'},
];

const SceneBackgroundCh2to5: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  const range = BG_RANGES.find((r) => t >= sentStart(r.fromSent) && t < sentStart(r.toSent)) || BG_RANGES[BG_RANGES.length - 1];
  const sc = BG_DEFS.find((d) => d.key === range.key) || BG_DEFS[0];
  return (
    <div style={{position: 'absolute', inset: 0, background: '#05080F'}}>
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
        {sc.render(t)}
      </div>
      <div style={{position: 'absolute', inset: 0, background: sc.glow}} />
      {sc.glow2 ? <div style={{position: 'absolute', inset: 0, background: sc.glow2}} /> : null}
      {ACCENT_DOTS.map((d, i) => (
        <div
          key={i}
          style={{
            position: 'absolute', left: d.left, top: d.top, width: d.size, height: d.size,
            borderRadius: '50%', background: sc.accent,
            opacity: 0.4 + 0.3 * Math.sin(t * 1.4 + d.ph),
            boxShadow: `0 0 ${d.size * 2}px ${sc.accent}`,
          }}
        />
      ))}
      <div
        style={{
          position: 'absolute', inset: 0,
          background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)',
        }}
      />
    </div>
  );
};

/** Land-in animation (rise + settle). */
const useLand = (at: number, dur = 0.45, risePx = 56) => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  const p = easeOutCubic(clamp01((t - at) / dur));
  return {opacity: p, transform: `translateY(${(1 - p) * risePx}px) scale(${0.96 + 0.04 * p})`};
};

const Pill: React.FC<{children: React.ReactNode; at?: number; color?: string}> = ({children, at = -1, color = GOLD}) => {
  const s = at >= 0 ? useLand(at, 0.4, 30) : {opacity: 1};
  return (
    <div style={{position: 'absolute', top: 44, width: '100%', display: 'flex', justifyContent: 'center', ...s}}>
      <div
        style={{
          background: 'rgba(5,8,15,0.85)', border: `2px solid ${color}`, color: TEXT,
          fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 26, letterSpacing: 4,
          padding: '10px 26px', borderRadius: 999,
        }}
      >
        {children}
      </div>
    </div>
  );
};

const Chip: React.FC<{children: React.ReactNode; gold?: boolean; red?: boolean; size?: number}> = ({
  children, gold, red, size = 26,
}) => (
  <div
    style={{
      display: 'inline-block', background: 'rgba(5,8,15,0.88)',
      borderLeft: `4px solid ${red ? RED : GOLD}`,
      borderRadius: 8, padding: '8px 14px', fontFamily: 'Inter, sans-serif',
      fontWeight: 800, fontSize: size, letterSpacing: 2, color: TEXT,
    }}
  >
    {children}
  </div>
);

/** One common card frame: solid backing, one border, one label-chip system. */
const Card: React.FC<{
  x: number; y: number; w: number; h: number; img: string;
  label: string; sub?: string; at: number; objectPosition?: string;
  goldBorder?: boolean; rotate?: number; imgScale?: number;
  entrance?: 'rise' | 'pop';
}> = ({x, y, w, h, img, label, sub, at, objectPosition = 'center center', goldBorder, rotate = 0, imgScale = 1, entrance = 'rise'}) => {
  const land = useLand(at, 0.5, 64);
  const frame = useCurrentFrame();
  const s = entrance === 'pop' ? popStyle(frame, at) : land;
  // RECREATIONS MUST BE ALIVE (skill): every card image breathes on its own slow
  // cycle (phase by x, so cards in one scene move independently) — never a flat
  // still image with only a slow zoom. Amplitude is small (±1.5%) so framing holds.
  const breathe = 1 + 0.015 * Math.sin((frame / 60) * 0.6 + x * 0.01);
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 20,
        overflow: 'hidden', border: goldBorder ? `2px solid ${GOLD_DIM}` : `2px solid ${CARD_BORDER}`,
        boxShadow: '0 24px 60px rgba(0,0,0,0.55)', background: PANEL,
        ...s, transform: `${s.transform} rotate(${rotate}deg)`,
      }}
    >
      <Img
        src={staticFile(img)}
        style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition, display: 'block', transform: `scale(${imgScale * breathe})`}}
      />
      <div
        style={{
          position: 'absolute', left: 0, right: 0, bottom: 0, height: 110,
          background: 'linear-gradient(to top, rgba(4,7,14,0.9), rgba(4,7,14,0))',
        }}
      />
      <div style={{position: 'absolute', left: 16, bottom: 14}}>
        <Chip size={24}>{label}</Chip>
        {sub ? <div style={{marginTop: 8, marginLeft: 4, fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 22, letterSpacing: 2, color: GOLD}}>{sub}</div> : null}
      </div>
    </div>
  );
};

/** Stamp: one per punchline, rotated, never on a face. */
const Stamp: React.FC<{text: string; x: number; y: number; at: number; color?: string; size?: number}> = ({
  text, x, y, at, color = RED, size = 76,
}) => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  const ls = (t - at) * 60; // frames since the slam
  if (ls < 0) return null;
  // Opus stamp-slam (opus-motion/motions/text/stamp-slam.tsx): 5-frame slam,
  // scale 1.30 -> overshoot -> 0.98 -> 1, opacity 0.25 -> 1, rotation -8deg -> -7deg.
  const sc = interpolate(ls, [0, 2, 3, 5], [1.3, 1.1, 0.98, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const op = interpolate(ls, [0, 2, 3], [0.25, 0.75, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const rot = interpolate(ls, [0, 2, 3], [-8, -7.5, -7], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, opacity: op,
        transform: `rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(3)})`,
        background: 'rgba(0,0,0,0.3)', border: `5px solid ${color}`, color,
        fontFamily: 'Bebas Neue, sans-serif', fontSize: size, letterSpacing: 4,
        padding: '8px 26px', borderRadius: 14, whiteSpace: 'nowrap',
      }}
    >
      {text}
    </div>
  );
};

/** Panel: a native (no-image) card for documents, plates, boards and quotes —
 *  same frame system as Card, built from divs. */
const Panel: React.FC<{x: number; y: number; w: number; children: React.ReactNode; at: number; goldBorder?: boolean}> = ({
  x, y, w, children, at, goldBorder,
}) => {
  const frame = useCurrentFrame();
  const s = popStyle(frame, at);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, ...s}}>
      <div style={{background: PANEL, border: goldBorder ? `2px solid ${GOLD_DIM}` : `2px solid ${CARD_BORDER}`, borderRadius: 20, padding: '36px 40px', boxSizing: 'border-box', boxShadow: '0 24px 60px rgba(0,0,0,0.55)'}}>
        {children}
      </div>
    </div>
  );
};

const KEYWORDS = new Set([
  'biggest', 'star', 'youtube', 'five', 'hundred', 'million', 'subscribers', 'give',
  'away', 'eye', 'surgery', 'squid', 'game', 'forbes', 'three', 'dollars', 'broke',
  'teenager', 'greenville', 'born', 'wichita', 'kansas', 'thirteen', 'mrbeast6000',
  'minecraft', 'call', 'duty', 'obsession', 'university', 'carolina', 'dropped',
  'kicked', 'counted', 'forty', 'hours', 'internet', 'looked', 'viral', 'thousand',
  'richer', 'nobody', 'bedroom', 'surgery', 'half',
  // Chapters 2-5
  'loop', 'sponsor', 'quidd', 'ten', 'thousand', 'pinky', 'promise', 'homeless',
  'parking', 'bigger', 'stunts', 'prizes', 'everything', 'pewdiepie', 't-series',
  'trees', 'seas', 'water', 'rober', 'mark', 'philanthropy', 'burger', 'feastables',
  'walmart', 'industries', 'beast', 'crown', 'amazon', 'games', 'contestants',
  'guinness', 'records', 'winner', 'conglomerate', 'tyson', 'allegations',
  'investigation', 'report', 'basis', 'lawsuit', 'pending', 'ruling', 'findings',
  'denies', 'shadow', 'crack', 'generosity', 'smartest', 'business', 'history',
  'june', 'november', 'january', 'october', 'december', 'march', 'april', 'july',
  'twenty', 'billion', 'locations', 'employees', 'studio', 'chocolate', 'store',
  'company', 'holding', 'empire', 'king', 'record', 'eleven', 'avenged',
]);

/** Word-by-word captions — MRBEAST FILM STYLE (user decision 2026-12-10):
 *  only 2-3 words on screen at a time (the words being spoken right now), NO long
 *  multi-line bottom bar, NO full sentence. The current word gets a WHITE BADGE
 *  (white background, dark text); important words are YELLOW (gold) once spoken. */
const CaptionBar: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  let idx = -1;
  for (let i = 0; i < WORDS.length; i++) {
    if (t >= WORDS[i].start - 0.05 && t < WORDS[i].end + 0.25) { idx = i; break; }
  }
  if (idx < 0) return null;
  const sent = WORDS[idx].sent;
  const inSent = WORDS.map((w, i) => ({w: w.w, start: w.start, end: w.end, i})).filter((x) => WORDS[x.i].sent === sent);
  const pos = inSent.findIndex((x) => x.i === idx);
  let lo = Math.max(0, pos - 1);
  let hi = Math.min(inSent.length - 1, pos + 1);
  if (hi - lo < 2) {
    if (lo === 0) hi = Math.min(inSent.length - 1, lo + 2);
    else if (hi === inSent.length - 1) lo = Math.max(0, hi - 2);
  }
  const win = inSent.slice(lo, hi + 1);
  return (
    <div
      style={{
        position: 'absolute', left: 0, right: 0, bottom: 48,
        textAlign: 'center', fontSize: 54, lineHeight: 1.2, fontWeight: 600,
        fontFamily: 'Inter, sans-serif',
      }}
    >
      {win.map((x) => {
        const isCurrent = x.i === idx;
        const key = KEYWORDS.has(x.w.toLowerCase().replace(/[.,:]/g, ''));
        const spoken = t >= x.start;
        if (isCurrent) {
          return (
            <span key={x.i} style={{display: 'inline-block', background: '#FFFFFF', color: '#0B0F19', fontWeight: 800, padding: '6px 16px', borderRadius: 12, margin: '0 6px'}}>
              {x.w}
            </span>
          );
        }
        return (
          <span
            key={x.i}
            style={{
              color: key ? (spoken ? GOLD : 'rgba(245,197,24,0.55)') : spoken ? TEXT : 'rgba(245,239,224,0.45)',
              fontWeight: key && spoken ? 800 : 600,
              margin: '0 6px',
              textShadow: '0 2px 12px rgba(0,0,0,0.85)',
            }}
          >
            {x.w}
          </span>
        );
      })}
    </div>
  );
};

/** Impact wrap (adapted from opus-motion impact-frame, overlay mode):
 *  at the impact second, the scene gets a 6-frame decaying camera shake, a
 *  2-frame white flash, a burst of 28 gold speed-line wedges radiating from
 *  (fx, fy), and an expanding shock ring. Wrap a scene's content in it for
 *  stamp slams / overtakes / photo-finishes ONLY — never for quiet beats. */
const ImpactWrap: React.FC<{at: number; fx: number; fy: number; children: React.ReactNode}> = ({at, fx, fy, children}) => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  const age = (t - at) * 60; // frames since impact
  const shake = age >= 0 && age < 7 ? (1 - age / 7) : 0;
  const dx = shake * 5 * Math.sin(age * 2.4);
  const dy = shake * 4 * Math.cos(age * 2.1);
  const flash = age >= 0 && age < 2 ? 0.16 * (1 - age / 2) : 0;
  const ringR = age >= 0 && age < 24 ? 40 + age * 22 : 0;
  const ringO = age >= 0 && age < 24 ? 0.7 * (1 - age / 24) : 0;
  const lineA = age >= 0 && age < 8 ? Math.pow(1 - age / 8, 1.4) : 0;
  const wedges = Array.from({length: 28}, (_, i) => {
    const a = (i / 28) * Math.PI * 2 + 0.37;
    const jitter = 0.6 + 0.8 * Math.abs(Math.sin(i * 12.9898 + 4.1));
    const r0 = 120 + 60 * jitter + 3 * Math.max(0, age);
    const r1 = 1300;
    const half = 0.012 + 0.012 * jitter;
    const p = (r: number, da: number) => `${(fx + Math.cos(a + da) * r).toFixed(1)},${(fy + Math.sin(a + da) * r).toFixed(1)}`;
    return `M${p(r0, -half * 0.3)} L${p(r1, -half)} L${p(r1, half)} L${p(r0, half * 0.3)}Z`;
  });
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <div style={{position: 'absolute', inset: 0, transform: `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px)`}}>
        {children}
      </div>
      {lineA > 0 && (
        <svg style={{position: 'absolute', inset: 0, width: 1920, height: 1080}} viewBox="0 0 1920 1080">
          <path d={wedges.join(' ')} fill={GOLD} opacity={lineA * 0.85} />
        </svg>
      )}
      {ringO > 0 && (
        <div style={{position: 'absolute', left: fx - ringR, top: fy - ringR, width: ringR * 2, height: ringR * 2, borderRadius: '50%', border: `5px solid ${GOLD}`, opacity: ringO}} />
      )}
      {flash > 0 && <div style={{position: 'absolute', inset: 0, background: '#FFFFFF', opacity: flash}} />}
    </div>
  );
};

/** Lateral tracking camera move: the whole scene drifts -dist -> +dist across
 *  [start, start+dur], eased in-out (Opus inOut bezier). 2.5D parallax: the
 *  background layers move at their own (different) rates, so the foreground
 *  separates from the backdrop instead of sliding as one flat plate. */
const Drift: React.FC<{start: number; dur: number; dist?: number; children: React.ReactNode}> = ({start, dur, dist = 36, children}) => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  const p = INOUT_EASE(clamp01((t - start) / dur));
  const x = mix(-dist, dist, p);
  return <div style={{position: 'absolute', inset: 0, transform: `translateX(${x.toFixed(1)}px)`}}>{children}</div>;
};

/** Vertical crane move: the whole scene rises/falls by dist across the window. */
const Crane: React.FC<{start: number; dur: number; dist?: number; children: React.ReactNode}> = ({start, dur, dist = -48, children}) => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  const p = INOUT_EASE(clamp01((t - start) / dur));
  const y = mix(0, dist, p);
  return <div style={{position: 'absolute', inset: 0, transform: `translateY(${y.toFixed(1)}px)`}}>{children}</div>;
};

/* ---------------- Compositions (hard cuts — each branch renders only in its window) ---------------- */
/* MOTION DENSITY (user rule 2026-12-10, "advanced, not normal"): every scene
 * runs 4+ motions at once — camera (Push/Drift/Crane) + KineticType headline +
 * Opus back-ease card pops + a moving data element (counter/ring/chart) +
 * the background's own animated layers + breathing cards + pulsing accent
 * dots. No scene ever holds still; no dead/empty frames in any chapter. */

/** 2A S38–S42 — Quidd $10,000: the first brand deal.
 *  MOTION: Push + headline + Quidd card pop + $10,000 counter roll + lot lamps. */
const D22: React.FC = () => {
  const frame = useCurrentFrame();
  return (
  <Push dur={sentStart(43) - sentStart(38)} amt={0.03} start={sentStart(38)}>
    <Pill at={sentStart(38)}>CHAPTER 2 — THE LOOP</Pill>
    <div style={{position: 'absolute', top: 130, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
      <KineticType words={[{text: 'SIX'}, {text: 'MONTHS'}, {text: 'LATER,'}]} startSec={wordStart('Six', 38)} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
      <KineticType words={[{text: 'HIS', color: GOLD}, {text: 'FIRST', color: GOLD}, {text: 'BRAND', color: GOLD}, {text: 'DEAL', color: GOLD}]} startSec={wordStart('first', 38)} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
    </div>
    <Card x={200} y={400} w={720} h={440} img="mrbeast/quidd_app.webp" label="QUIDD — FIRST BRAND DEAL" sub="$5,000 OFFER · JUNE 2017" at={wordStart('Quidd', 39)} goldBorder entrance="pop" />
    <div style={{position: 'absolute', left: 1000, top: 420, width: 640, ...popStyle(frame, wordStart('ten', 41))}}>
      <div style={{background: PANEL, border: `2px solid ${GOLD_DIM}`, borderRadius: 20, padding: '36px 40px', boxSizing: 'border-box', textAlign: 'center'}}>
        <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 26, letterSpacing: 3, color: GOLD}}>JIMMY ASKED FOR</div>
        <div style={{marginTop: 12, fontFamily: 'Bebas Neue, sans-serif', fontSize: 130, color: GOLD, lineHeight: 1}}>$<Counter bare to={10000} startSec={wordStart('ten', 41)} durSec={2.5} /></div>
        <div style={{marginTop: 12, fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 26, color: TEXT}}>INSTEAD — ON ONE CONDITION</div>
      </div>
    </div>
    <div style={{position: 'absolute', top: 880, width: '100%', display: 'flex', justifyContent: 'center', ...useLand(sentStart(42), 0.4, 30)}}>
      <Chip>HE WAS GOING TO GIVE IT ALL AWAY</Chip>
    </div>
  </Push>
  );
};

/** 2A S43–S46 — the parking-lot handover: the envelope travels hand to hand.
 *  MOTION: Drift (lateral tracking) + envelope travel + 2 card pops + chip. */
const D23: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  const envX = interpolate(clamp01((t - sentStart(43)) / (sentStart(46) - sentStart(43))), [0, 1], [180, 0], {easing: INOUT_EASE, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <Push dur={sentStart(47) - sentStart(43)} amt={0.03} start={sentStart(43)}>
      <Drift start={sentStart(43)} dur={sentStart(47) - sentStart(43)} dist={40}>
        <Pill>CHAPTER 2 — THE LOOP</Pill>
        <div style={{position: 'absolute', top: 130, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
          <KineticType words={[{text: 'IN'}, {text: 'A'}, {text: 'PARKING'}, {text: 'LOT'}]} startSec={wordStart('walked', 43)} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
          <KineticType words={[{text: 'A', color: GOLD}, {text: 'PINKY', color: GOLD}, {text: 'PROMISE', color: GOLD}]} startSec={sentStart(46) + 0.7} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
        </div>
        <Card x={140} y={400} w={780} h={440} img="mrbeast/homeless_encounter.webp" label="WINTERVILLE, N.C." sub="A HOMELESS MAN · ON CAMERA" at={wordStart('homeless', 43)} goldBorder entrance="pop" />
        <div style={{position: 'absolute', inset: 0, transform: `translateX(${envX.toFixed(1)}px)`}}>
          <Card x={1000} y={420} w={560} h={400} img="mrbeast/cash_envelope.webp" label="THE ENVELOPE" sub="$10,000 IN CASH" at={wordStart('ten', 43)} entrance="pop" />
        </div>
        <div style={{position: 'absolute', top: 880, width: '100%', display: 'flex', justifyContent: 'center', gap: 18, ...useLand(sentStart(44), 0.4, 30)}}>
          <Chip>ON CAMERA</Chip>
          {/* "Pinky promise" is spoken ~0.7 s into S46 but its tokens are missing
           *  from words_full.ts (quote-stripped) — see FULLFILM_BUILD.md; the chip
           *  lands on the estimated spoken position, not a lookup. */}
          <Chip>THE MAN LAUGHED IN DISBELIEF</Chip>
        </div>
      </Drift>
    </Push>
  );
};

/** 2B S47–S58 — the loop diagram: four stations light up in sequence, the ring
 *  spins, the reinvestment chips land one by one.
 *  MOTION: Push + rotating dashed ring + orbiting dot + 4 station lights +
 *  3 reinvestment chips + headline + lot... loop-glow drift. */
const D24: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  const stations = [
    {label: 'SPONSOR', sub: 'MONEY IN', at: sentStart(48), x: 830, y: 330},
    {label: 'GIVEAWAY', sub: 'ON CAMERA', at: sentStart(49), x: 1230, y: 560},
    {label: 'VIEWS', sub: 'THE VIDEO DOES WELL', at: sentStart(50), x: 830, y: 830},
    {label: 'BIGGER SPONSOR', sub: 'ARRIVES', at: sentStart(51), x: 430, y: 560},
  ];
  const dotA = (t - sentStart(47)) * 0.96; // one orbit per ~6.5 s
  const dotX = 960 + 250 * Math.cos(dotA);
  const dotY = 620 + 250 * Math.sin(dotA);
  return (
    <Push dur={sentStart(59) - sentStart(47)} amt={0.03} start={sentStart(47)}>
      <Pill>CHAPTER 2 — THE LOOP</Pill>
      <div style={{position: 'absolute', top: 130, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
        <KineticType words={[{text: 'AND'}, {text: 'THEN'}, {text: 'HE'}, {text: 'FOUND'}]} startSec={wordStart('And', 47)} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
        <KineticType words={[{text: 'THE', color: GOLD}, {text: 'LOOP', color: GOLD}]} startSec={wordStart('loop', 47)} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
      </div>
      <svg style={{position: 'absolute', inset: 0, width: 1920, height: 1080}} viewBox="0 0 1920 1080">
        <circle cx={960} cy={620} r={250} fill="none" stroke={GOLD} strokeWidth={5} opacity={0.9} />
        <g transform={`rotate(${(t * 8).toFixed(1)} 960 620)`}>
          <circle cx={960} cy={620} r={268} fill="none" stroke={GOLD} strokeWidth={3} strokeDasharray="12 18" opacity={0.55} />
        </g>
        <circle cx={960} cy={620} r={150} fill="none" stroke={GOLD} strokeWidth={2} opacity={0.3} />
      </svg>
      <div style={{position: 'absolute', left: dotX - 13, top: dotY - 13, width: 26, height: 26, borderRadius: '50%', background: GOLD, boxShadow: '0 0 24px rgba(245,197,24,0.9)'}} />
      <div style={{position: 'absolute', left: 860, top: 570, width: 200, textAlign: 'center'}}>
        <div style={{fontFamily: 'Bebas Neue, sans-serif', fontSize: 54, color: GOLD, lineHeight: 1}}>THE LOOP</div>
        <div style={{marginTop: 6, fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 20, letterSpacing: 2, color: TEXT}}>EVERY DOLLAR BACK IN</div>
      </div>
      {stations.map((s, i) => {
        const on = t >= s.at;
        return (
          <div key={i} style={{position: 'absolute', left: s.x, top: s.y, width: 260, textAlign: 'center', ...popStyle(frame, s.at)}}>
            <div style={{background: on ? 'rgba(245,197,24,0.16)' : 'rgba(5,8,15,0.85)', border: on ? `2px solid ${GOLD}` : `2px solid ${CARD_BORDER}`, borderRadius: 14, padding: '14px 10px', boxShadow: on ? '0 0 30px rgba(245,197,24,0.35)' : 'none'}}>
              <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 24, letterSpacing: 2, color: on ? GOLD : TEXT}}>{s.label}</div>
              <div style={{marginTop: 4, fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 18, letterSpacing: 1, color: TEXT, opacity: 0.85}}>{s.sub}</div>
            </div>
          </div>
        );
      })}
      <div style={{position: 'absolute', top: 900, width: '100%', display: 'flex', justifyContent: 'center', gap: 18}}>
        {[{text: 'HE NEVER KEPT THE MONEY', at: sentStart(54)}, {text: 'POURED EVERY DOLLAR BACK', at: sentStart(55)}, {text: 'BIGGER EVERYTHING', at: sentStart(56)}].map((c, i) => (
          <div key={i} style={useLand(c.at, 0.4, 30)}><Chip size={24}>{c.text}</Chip></div>
        ))}
      </div>
    </Push>
  );
};

/** 2B S59–S61 — 1M subscribers, then the Squid Game arena.
 *  MOTION: Push + 1M counter roll + arena card pop + prize panel pop. */
const D25: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Push dur={sentStart(62) - sentStart(59)} amt={0.03} start={sentStart(59)}>
      <Pill>CHAPTER 2 — THE LOOP</Pill>
      <div style={{position: 'absolute', top: 130, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
        <KineticType words={[{text: 'ONE'}, {text: 'MILLION', color: GOLD}]} startSec={wordStart('million', 59)} staggerSec={0.13} risePx={60} fontSize={140} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
        <KineticType words={[{text: 'SUBSCRIBERS', color: GOLD}, {text: '—', color: GOLD}, {text: '2017', color: GOLD}]} startSec={wordStart('subscribers.', 59)} staggerSec={0.13} risePx={60} fontSize={140} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
      </div>
      <div style={{position: 'absolute', left: 120, top: 430, width: 560, textAlign: 'center', ...popStyle(frame, wordStart('million', 59))}}>
        <div style={{fontFamily: 'Bebas Neue, sans-serif', fontSize: 130, color: GOLD, letterSpacing: 2, lineHeight: 1}}>
          <Counter bare to={1000000} startSec={wordStart('million', 59)} durSec={3.5} />
        </div>
        <div style={{marginTop: 12, fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 26, letterSpacing: 3, color: TEXT}}>SUBSCRIBERS — 2017</div>
        <div style={{marginTop: 16}}><Chip size={22}>AND THEN THE STUNTS STOPPED BEING STUNTS</Chip></div>
      </div>
      <Card x={760} y={400} w={1000} h={460} img="mrbeast/squid_arena.webp" label="SQUID GAME IN REAL LIFE" sub="456 PLAYERS · NOV 2021" at={wordStart('Squid', 61)} goldBorder entrance="pop" />
      <div style={{position: 'absolute', left: 760, top: 880, width: 1000, display: 'flex', justifyContent: 'center', gap: 18, ...useLand(wordStartNth('four', 61, 2), 0.4, 30)}}>
        <Chip size={28}>$456,000 PRIZE</Chip>
        <Chip size={28}>$3.5M TO BUILD</Chip>
      </div>
    </Push>
  );
};

/** 2B S62–S64 — cataract surgery: a thousand people see.
 *  MOTION: slow pull-back (Push amt negative) + clinic card pop + panel + chip. */
const D26: React.FC = () => {
  const frame = useCurrentFrame();
  return (
  <Push dur={sentStart(65) - sentStart(62)} amt={-0.02} start={sentStart(62)}>
    <Pill>CHAPTER 2 — THE LOOP</Pill>
    <div style={{position: 'absolute', top: 130, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
      <KineticType words={[{text: 'A'}, {text: 'THOUSAND'}, {text: 'PEOPLE'}]} startSec={wordStart('thousand', 62)} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
      <KineticType words={[{text: 'SEE', color: GOLD}, {text: '—', color: GOLD}, {text: 'FIRST', color: GOLD}, {text: 'TIME', color: GOLD}]} startSec={wordStart('see', 62)} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
    </div>
    <Card x={240} y={400} w={720} h={440} img="mrbeast/eye_clinic.webp" label="CATARACT SURGERY" sub="1,000 PEOPLE · JAN 2023" at={sentStart(62)} goldBorder entrance="pop" />
    <div style={{position: 'absolute', left: 1040, top: 420, width: 640, ...popStyle(frame, wordStart('thousand', 62))}}>
      <div style={{background: PANEL, border: `2px solid ${GOLD_DIM}`, borderRadius: 20, padding: '36px 40px', boxSizing: 'border-box'}}>
        <div style={{fontFamily: 'Bebas Neue, sans-serif', fontSize: 110, color: GOLD, lineHeight: 1}}>1,000 PEOPLE</div>
        <div style={{marginTop: 14, fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 26, color: TEXT, lineHeight: 1.45}}>He paid for a thousand blind people<br />to see for the first time.</div>
      </div>
    </div>
    <div style={{position: 'absolute', top: 880, width: '100%', display: 'flex', justifyContent: 'center', ...useLand(sentStart(64), 0.4, 30)}}>
      <Chip>THE LOOP NEVER STOPPED</Chip>
    </div>
  </Push>
  );
};

/** 2C S65–S67 — the subscriber race: 100M, PewDiePie passed, T-Series looming.
 *  MOTION: Drift tracking + 100M counter + overtake translate (back-ease) +
 *  ImpactWrap burst on the pass + speed streaks + T-Series loom. */
const D27: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  const passAt = wordStart('passed', 66);
  const over = interpolate(clamp01((t - passAt) / 1.2), [0, 1], [0, 1], {easing: BACK_EASE, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <Push dur={sentStart(68) - sentStart(65)} amt={0.03} start={sentStart(65)}>
      <Drift start={sentStart(65)} dur={sentStart(68) - sentStart(65)} dist={44}>
        <ImpactWrap at={passAt} fx={1080} fy={650}>
          <Pill>CHAPTER 2 — THE LOOP</Pill>
          <div style={{position: 'absolute', top: 120, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
            <KineticType words={[{text: 'ONE'}, {text: 'HUNDRED'}, {text: 'MILLION', color: GOLD}, {text: 'SUBSCRIBERS', color: GOLD}]} startSec={wordStart('hundred', 65)} staggerSec={0.13} risePx={60} fontSize={100} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
          </div>
          <div style={{position: 'absolute', top: 270, width: '100%', textAlign: 'center', ...popStyle(frame, wordStart('hundred', 65))}}>
            <div style={{fontFamily: 'Bebas Neue, sans-serif', fontSize: 88, color: GOLD, letterSpacing: 2, lineHeight: 1}}>
              <Counter bare to={100000000} startSec={wordStart('hundred', 65)} durSec={4.0} />
            </div>
            <div style={{marginTop: 6, fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 22, letterSpacing: 3, color: TEXT}}>JULY 2022 · ONLY THE 2ND PERSON EVER</div>
          </div>
          <div style={{position: 'absolute', inset: 0, transform: `translateX(${(over * 560).toFixed(1)}px)`}}>
            <Card x={240} y={470} w={480} h={380} img="mrbeast/portrait_jimmy.webp" label="MRBEAST" sub="100,000,000 · JULY 2022" at={sentStart(65)} objectPosition="center 18%" goldBorder entrance="pop" />
          </div>
          <div style={{position: 'absolute', inset: 0, transform: `translateX(${(over * 80).toFixed(1)}px)`, opacity: 1 - 0.15 * over}}>
            <Card x={800} y={470} w={480} h={380} img="mrbeast/pewdiepie.webp" label="PEWDIEPIE" sub="THE KING — STEPPING ASIDE" at={sentStart(65) + 0.4} entrance="pop" />
          </div>
          <Card x={1360} y={450} w={480} h={400} img="mrbeast/tseries.webp" label="T-SERIES" sub="AHEAD IN THE DARK" at={sentStart(65) + 0.8} entrance="pop" />
          <div style={{position: 'absolute', left: 1360, top: 450, width: 480, height: 400, borderRadius: 20, background: 'rgba(4,7,14,0.45)'}} />
          <div style={{position: 'absolute', top: 880, width: '100%', display: 'flex', justifyContent: 'center', gap: 18}}>
            <div style={useLand(passAt, 0.4, 30)}><Chip size={26}>PASSED PEWDIEPIE — NOV 2022 · 112M</Chip></div>
            <div style={useLand(sentStart(67), 0.4, 30)}><Chip size={26}>THE BIGGEST RECORD IN YOUTUBE HISTORY</Chip></div>
          </div>
        </ImpactWrap>
      </Drift>
    </Push>
  );
};

/** 3A S68–S71 — Team Trees: Mark Rober, $20M goal, 24M+ trees.
 *  MOTION: Push + 2 card pops + 24M counter roll + forest drift. */
const D28: React.FC = () => {
  const frame = useCurrentFrame();
  return (
  <Push dur={sentStart(72) - sentStart(68)} amt={0.03} start={sentStart(68)}>
    <Pill at={sentStart(68)}>CHAPTER 3 — THE EMPIRE</Pill>
    <div style={{position: 'absolute', top: 130, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
      <KineticType words={[{text: 'BUILDING'}, {text: 'A'}, {text: 'COMPANY'}]} startSec={wordStart('building', 68)} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
      <KineticType words={[{text: 'TWENTY', color: GOLD}, {text: 'MILLION', color: GOLD}, {text: 'TREES', color: GOLD}]} startSec={wordStartNth('twenty', 69, 2)} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
    </div>
    <Card x={140} y={400} w={820} h={460} img="mrbeast/team_trees.webp" label="TEAM TREES" sub="OCT 2019 · WITH MARK ROBER" at={wordStart('Trees', 69)} goldBorder entrance="pop" />
    <Card x={1040} y={400} w={740} h={460} img="mrbeast/mark_rober.webp" label="MARK ROBER" sub="FELLOW YOUTUBER" at={wordStart('Mark', 69)} entrance="pop" />
    <div style={{position: 'absolute', top: 880, width: '100%', textAlign: 'center', ...popStyle(frame, wordStartNth('twenty', 69, 2))}}>
      <span style={{fontFamily: 'Bebas Neue, sans-serif', fontSize: 72, color: GOLD, letterSpacing: 2}}><Counter bare to={24000000} startSec={wordStartNth('twenty', 69, 2)} durSec={5.0} /></span>
      <span style={{fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 26, letterSpacing: 3, color: TEXT}}> TREES PLANTED · $20M GOAL — PASSED DEC 19, 2019</span>
    </div>
  </Push>
  );
};

/** 3A S72–S73 — Team Seas: $30M goal, $34M+ raised.
 *  MOTION: Push + card pop + panel with sequential fill + ocean bubbles. */
const D29: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  return (
    <Push dur={sentStart(74) - sentStart(72)} amt={0.03} start={sentStart(72)}>
      <Pill>CHAPTER 3 — THE EMPIRE</Pill>
      <div style={{position: 'absolute', top: 130, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
        <KineticType words={[{text: 'TEAM'}, {text: 'SEAS', color: GOLD}]} startSec={wordStart('Seas', 72)} staggerSec={0.13} risePx={60} fontSize={140} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
        <KineticType words={[{text: 'THIRTY', color: GOLD}, {text: 'MILLION', color: GOLD}, {text: 'POUNDS', color: GOLD}]} startSec={wordStart('thirty', 72)} staggerSec={0.13} risePx={60} fontSize={140} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
      </div>
      <Card x={240} y={400} w={700} h={440} img="mrbeast/team_seas.webp" label="TEAM SEAS" sub="OCEAN CLEANUP" at={sentStart(72)} goldBorder entrance="pop" />
      <div style={{position: 'absolute', left: 1020, top: 420, width: 660, ...popStyle(frame, wordStart('thirty', 72))}}>
        <div style={{background: PANEL, border: `2px solid ${GOLD_DIM}`, borderRadius: 20, padding: '36px 40px', boxSizing: 'border-box'}}>
          <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 26, letterSpacing: 3, color: GOLD}}>$30M GOAL — PULL TRASH FROM THE OCEAN</div>
          <div style={{marginTop: 14, fontFamily: 'Bebas Neue, sans-serif', fontSize: 110, color: GOLD, lineHeight: 1}}>$34M+</div>
          <div style={{marginTop: 10, fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 26, color: TEXT, opacity: t >= wordStart('thirty-four', 73) ? 1 : 0}}>RAISED — MORE THAN THIRTY-FOUR MILLION</div>
        </div>
      </div>
    </Push>
  );
};

/** 3A S74–S75 — Team Water + Beast Philanthropy.
 *  MOTION: Push + 2 card pops + tap drip + chip. */
const D30: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  const dripP = clamp01((t - wordStart('forty', 74)) / 0.6);
  return (
    <Push dur={sentStart(76) - sentStart(74)} amt={0.03} start={sentStart(74)}>
      <Pill>CHAPTER 3 — THE EMPIRE</Pill>
      <div style={{position: 'absolute', top: 130, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
        <KineticType words={[{text: 'TEAM'}, {text: 'WATER', color: GOLD}]} startSec={wordStart('Water', 74)} staggerSec={0.13} risePx={60} fontSize={140} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
        <KineticType words={[{text: 'FORTY', color: GOLD}, {text: 'MILLION', color: GOLD}]} startSec={wordStart('forty', 74)} staggerSec={0.13} risePx={60} fontSize={140} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
      </div>
      <Card x={200} y={400} w={700} h={440} img="mrbeast/team_water.webp" label="TEAM WATER" sub="$40M+ · CLEAN WATER · AUG 2025" at={sentStart(74)} goldBorder entrance="pop" />
      <Card x={1000} y={400} w={720} h={440} img="mrbeast/beast_philanthropy.webp" label="BEAST PHILANTHROPY" sub="HIS OWN CHARITY · EST. 2020" at={sentStart(75)} entrance="pop" />
      {dripP > 0 && dripP < 1 && (
        <div style={{position: 'absolute', left: 545, top: 850 + dripP * 60, width: 14, height: 14, borderRadius: '50%', background: '#4FC3F7', opacity: 1 - dripP, boxShadow: '0 0 12px rgba(79,195,247,0.9)'}} />
      )}
      <div style={{position: 'absolute', top: 880, width: '100%', display: 'flex', justifyContent: 'center', ...useLand(sentStart(75), 0.4, 30)}}>
        <Chip>MORE THAN FORTY MILLION DOLLARS FOR CLEAN WATER</Chip>
      </div>
    </Push>
  );
};

/** 3B S76–S79 — MrBeast Burger: 1,700 locations, then it fell apart.
 *  MOTION: Push + burger card pop + 1,700 counter + stamp slam + kitchen grey-out. */
const D31: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  const grey = clamp01((t - sentStart(79)) / 1.6) * 0.45;
  return (
    <Push dur={sentStart(80) - sentStart(76)} amt={0.03} start={sentStart(76)}>
      <Pill>CHAPTER 3 — THE EMPIRE</Pill>
      <div style={{position: 'absolute', top: 130, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
        <KineticType words={[{text: 'HE'}, {text: 'TURNED'}, {text: 'HIS'}, {text: 'AUDIENCE'}]} startSec={wordStart('turned', 76)} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
        <KineticType words={[{text: 'INTO', color: GOLD}, {text: 'A', color: GOLD}, {text: 'STORE', color: GOLD}]} startSec={wordStart('store.', 76)} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
      </div>
      <Card x={460} y={390} w={1000} h={420} img="mrbeast/mrbeast_burger.webp" label="MRBEAST BURGER" sub="DEC 2020 · A RESTAURANT WITH NO RESTAURANTS" at={sentStart(76)} goldBorder entrance="pop" />
      <div style={{position: 'absolute', top: 830, width: '100%', textAlign: 'center', ...popStyle(frame, wordStart('seventeen', 78))}}>
        <span style={{fontFamily: 'Bebas Neue, sans-serif', fontSize: 84, color: GOLD, letterSpacing: 2}}><Counter bare to={1700} startSec={wordStart('seventeen', 78)} durSec={2.2} /></span>
        <span style={{fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 26, letterSpacing: 3, color: TEXT}}> LOCATIONS</span>
      </div>
      <Stamp text="FELL APART" x={720} y={480} at={sentStart(79)} color={RED} size={100} />
      {grey > 0 && <div style={{position: 'absolute', inset: 0, background: '#0A0A0A', opacity: grey}} />}
    </Push>
  );
};

/** 3B S80–S83 — the lawsuit: sued VDC, countersued $100M.
 *  MOTION: Push + document panel pop + countersuit stamp slam + ImpactWrap burst. */
const D32: React.FC = () => (
  <Push dur={sentStart(84) - sentStart(80)} amt={0.03} start={sentStart(80)}>
    <ImpactWrap at={wordStart('countersued', 81)} fx={960} fy={550}>
      <Pill>CHAPTER 3 — THE EMPIRE</Pill>
      <div style={{position: 'absolute', top: 130, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
        <KineticType words={[{text: 'HE'}, {text: 'SUED'}, {text: 'THE'}, {text: 'OPERATOR'}]} startSec={wordStart('sued', 80)} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
        <KineticType words={[{text: '$100M', color: GOLD}, {text: 'COUNTERSUIT', color: GOLD}]} startSec={wordStart('countersued', 81)} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
      </div>
      <Panel x={360} y={400} w={1200} at={sentStart(80)} goldBorder>
        <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 26, letterSpacing: 3, color: GOLD}}>MRBEAST BURGER — THE LAWSUIT · JULY 2023</div>
        <div style={{marginTop: 16, fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 28, color: TEXT, lineHeight: 1.5}}>Jimmy sued the operator, saying the food was bad<br />and he had made zero dollars from it.</div>
        <div style={{marginTop: 16, fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 26, letterSpacing: 2, color: RED}}>THE COMPANY COUNTERSUED FOR $100 MILLION.</div>
      </Panel>
      <Stamp text="COUNTERSUED" x={700} y={700} at={wordStart('countersued', 81)} color={RED} size={88} />
      <div style={{position: 'absolute', top: 880, width: '100%', display: 'flex', justifyContent: 'center', gap: 18}}>
        <div style={useLand(sentStart(82), 0.4, 30)}><Chip size={26}>THE BURGER IS GONE</Chip></div>
        <div style={useLand(sentStart(83), 0.4, 30)}><Chip size={26}>BUT THE LESSON STAYED</Chip></div>
      </div>
    </ImpactWrap>
  </Push>
);

/** 3B S84–S87 — Feastables: owned it, Walmart shelves, $250M sales (REPORTED).
 *  MOTION: Push + 2 card pops + sales panel + conveyor drift. */
const D33: React.FC = () => (
  <Push dur={sentStart(88) - sentStart(84)} amt={0.03} start={sentStart(84)}>
    <Pill>CHAPTER 3 — THE EMPIRE</Pill>
    <div style={{position: 'absolute', top: 130, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
      <KineticType words={[{text: 'THIS'}, {text: 'TIME'}, {text: 'HE'}, {text: 'OWNED', color: GOLD}, {text: 'IT', color: GOLD}]} startSec={wordStart('owned', 85)} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
      <KineticType words={[{text: '$250', color: GOLD}, {text: 'MILLION', color: GOLD}]} startSec={wordStart('two', 87)} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
    </div>
    <Card x={200} y={400} w={700} h={440} img="mrbeast/feastables.webp" label="FEASTABLES" sub="HIS OWN CHOCOLATE · JAN 2022" at={wordStart('Feastables', 84)} goldBorder entrance="pop" />
    <Card x={1000} y={400} w={720} h={440} img="mrbeast/walmart_shelf.webp" label="WALMART SHELF" sub="ON THE SHELVES" at={wordStart('Walmart', 86)} entrance="pop" />
    <div style={{position: 'absolute', top: 880, width: '100%', display: 'flex', justifyContent: 'center', gap: 18, ...useLand(wordStart('two', 87), 0.4, 30)}}>
      <Chip size={28}>$250M SALES — 2024</Chip>
      <Chip size={28}>REPORTED</Chip>
    </div>
  </Push>
);

/** 3C S88–S89 — Beast Industries: tower, studio, 250+ employees, ~$5B REPORTED.
 *  MOTION: Crane-up (tower rising) + 2 card pops + valuation plate + tower lights. */
const D34: React.FC = () => {
  const frame = useCurrentFrame();
  return (
  <Push dur={sentStart(90) - sentStart(88)} amt={0.02} start={sentStart(88)}>
    <Crane start={sentStart(88)} dur={sentStart(90) - sentStart(88)} dist={-48}>
      <Pill>CHAPTER 3 — THE EMPIRE</Pill>
      <div style={{position: 'absolute', top: 130, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
        <KineticType words={[{text: 'NO'}, {text: 'LONGER'}, {text: 'A'}, {text: 'CHANNEL'}]} startSec={wordStart('longer', 88)} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
        <KineticType words={[{text: 'A', color: GOLD}, {text: 'HOLDING', color: GOLD}, {text: 'COMPANY', color: GOLD}]} startSec={wordStart('holding', 89)} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
      </div>
      <Card x={200} y={380} w={700} h={420} img="mrbeast/beast_industries.webp" label="BEAST INDUSTRIES" sub="THE TOWER OVER GREENVILLE" at={sentStart(88)} goldBorder entrance="pop" />
      <Card x={1000} y={380} w={720} h={420} img="mrbeast/studio_floor.webp" label="THE STUDIO FLOOR" sub="EDITING BAYS · GREENVILLE, NC" at={sentStart(89)} entrance="pop" />
      <div style={{position: 'absolute', top: 830, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22, ...popStyle(frame, wordStart('Beast', 89))}}>
        <span style={{fontFamily: 'Bebas Neue, sans-serif', fontSize: 76, color: GOLD, letterSpacing: 2, lineHeight: 1}}>~$5 BILLION</span>
        <Chip size={24}>VALUATION — REPORTED</Chip>
        <Chip size={24}>250+ EMPLOYEES</Chip>
      </div>
    </Crane>
  </Push>
  );
};

/** 4A S90–S93 — June 1, 2024: the two counters race, MrBeast passes T-Series.
 *  MOTION: Push + 2 racing counters + PASSED chip + ImpactWrap photo-finish burst. */
const D35: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Push dur={sentStart(94) - sentStart(90)} amt={0.03} start={sentStart(90)}>
      <ImpactWrap at={wordStart('passed', 92)} fx={960} fy={570}>
        <Pill at={sentStart(90)}>CHAPTER 4 — THE CROWN</Pill>
        <div style={{position: 'absolute', top: 130, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
          <KineticType words={[{text: 'THE'}, {text: 'BIGGEST'}, {text: 'DAY', color: GOLD}]} startSec={wordStart('biggest', 91)} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
          <KineticType words={[{text: 'IN', color: GOLD}, {text: 'YOUTUBE', color: GOLD}, {text: 'HISTORY', color: GOLD}]} startSec={wordStart('YouTube', 91)} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
        </div>
        <div style={{position: 'absolute', left: 200, top: 420, width: 760, ...popStyle(frame, sentStart(92))}}>
          <div style={{background: PANEL, border: `2px solid ${GOLD_DIM}`, borderRadius: 20, padding: '32px 40px', boxSizing: 'border-box', textAlign: 'center'}}>
            <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 26, letterSpacing: 3, color: GOLD}}>MRBEAST · JUNE 1, 2024</div>
            <div style={{marginTop: 10, fontFamily: 'Bebas Neue, sans-serif', fontSize: 120, color: GOLD, lineHeight: 1}}><Counter bare to={269000000} startSec={sentStart(92)} durSec={4.5} /></div>
            <div style={{marginTop: 8, fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 24, letterSpacing: 3, color: TEXT}}>SUBSCRIBERS</div>
          </div>
        </div>
        <div style={{position: 'absolute', left: 1000, top: 420, width: 760, ...popStyle(frame, sentStart(92))}}>
          <div style={{background: PANEL, border: `2px solid ${CARD_BORDER}`, borderRadius: 20, padding: '32px 40px', boxSizing: 'border-box', textAlign: 'center'}}>
            <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 26, letterSpacing: 3, color: TEXT}}>T-SERIES · THE MUSIC GIANT</div>
            <div style={{marginTop: 10, fontFamily: 'Bebas Neue, sans-serif', fontSize: 120, color: '#FFFFFF', lineHeight: 1}}><Counter bare to={266000000} startSec={sentStart(92)} durSec={4.5} /></div>
            <div style={{marginTop: 8, fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 24, letterSpacing: 3, color: TEXT}}>SUBSCRIBERS</div>
          </div>
        </div>
        <div style={{position: 'absolute', left: 200, top: 740, width: 760, display: 'flex', justifyContent: 'center', ...useLand(wordStart('passed', 92), 0.4, 30)}}>
          <Chip size={28}>PASSED — MOST-SUBSCRIBED ON EARTH</Chip>
        </div>
        <div style={{position: 'absolute', top: 880, width: '100%', display: 'flex', justifyContent: 'center', ...useLand(sentStart(90), 0.4, 30)}}>
          <Chip>269M vs 266M — JUNE 1–2, 2024 (BBC)</Chip>
        </div>
      </ImpactWrap>
    </Push>
  );
};

/** 4A spike chart (D36): flat, then the 11M one-day spike. Dot rides the line tip. */
const SPIKE_PTS: [number, number][] = [
  [30, 370], [300, 360], [550, 350], [700, 340], [790, 300], [850, 140], [880, 60],
];
const SPIKE_LEN = SPIKE_PTS.slice(1).reduce((acc, p, i) => {
  const [x0, y0] = SPIKE_PTS[i];
  return acc + Math.hypot(p[0] - x0, p[1] - y0);
}, 0);
const spikePointAt = (p: number): [number, number] => {
  const target = p * SPIKE_LEN;
  let acc = 0;
  for (let i = 1; i < SPIKE_PTS.length; i++) {
    const [x0, y0] = SPIKE_PTS[i - 1];
    const [x1, y1] = SPIKE_PTS[i];
    const seg = Math.hypot(x1 - x0, y1 - y0);
    if (acc + seg >= target) {
      const q = seg === 0 ? 0 : (target - acc) / seg;
      return [x0 + (x1 - x0) * q, y0 + (y1 - y0) * q];
    }
    acc += seg;
  }
  return SPIKE_PTS[SPIKE_PTS.length - 1];
};

/** 4A S94–S96 — 11M in one day + the "avenged PewDiePie" post.
 *  MOTION: Push + spike chart draw (dot on tip) + post card pop + chip. */
const D36: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  const drawP = easeOutCubic(clamp01((t - sentStart(94)) / 3.5));
  const [dotX, dotY] = spikePointAt(drawP);
  return (
    <Push dur={sentStart(97) - sentStart(94)} amt={0.03} start={sentStart(94)}>
      <Pill>CHAPTER 4 — THE CROWN</Pill>
      <div style={{position: 'absolute', top: 130, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
        <KineticType words={[{text: 'IN'}, {text: 'ONE'}, {text: 'DAY,'}]} startSec={wordStart('In', 94)} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
        <KineticType words={[{text: 'ELEVEN', color: GOLD}, {text: 'MILLION', color: GOLD}]} startSec={wordStart('eleven', 94)} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
      </div>
      <div style={{position: 'absolute', left: 240, top: 380, width: 900, height: 420, background: PANEL, border: `2px solid ${GOLD_DIM}`, borderRadius: 20, boxShadow: '0 24px 60px rgba(0,0,0,0.55)', overflow: 'hidden', ...popStyle(frame, sentStart(94))}}>
        <div style={{position: 'absolute', left: 30, top: 22, fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 24, letterSpacing: 3, color: GOLD}}>11,000,000 IN ONE DAY — RECORD</div>
        <svg style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} viewBox="0 0 900 420">
          <path d="M 30 370 L 300 360 L 550 350 L 700 340 L 790 300 L 850 140 L 880 60"
            fill="none" stroke={GOLD} strokeWidth={9} strokeLinecap="round"
            strokeDasharray={SPIKE_LEN} strokeDashoffset={SPIKE_LEN * (1 - drawP)} />
          <path d="M 30 370 L 300 360 L 550 350 L 700 340 L 790 300 L 850 140 L 880 60 L 880 420 L 30 420 Z"
            fill="rgba(245,197,24,0.12)" opacity={drawP} />
          <circle cx={dotX} cy={dotY} r={13} fill={GOLD} opacity={drawP > 0 ? 1 : 0} />
        </svg>
        <div style={{position: 'absolute', right: 30, bottom: 18, fontFamily: 'Bebas Neue, sans-serif', fontSize: 72, color: '#FFFFFF', lineHeight: 1}}>11M</div>
      </div>
      <Panel x={1220} y={380} w={460} at={wordStart('posted', 95)} goldBorder>
        <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 24, letterSpacing: 3, color: GOLD}}>MRBEAST · JUNE 1, 2024</div>
        <div style={{marginTop: 16, fontFamily: 'Bebas Neue, sans-serif', fontSize: 56, color: TEXT, lineHeight: 1.05}}>“AFTER SIX YEARS, WE HAVE FINALLY AVENGED PEWDIEPIE.”</div>
        <div style={{marginTop: 16}}><Chip size={22}>FOUR WORDS — THE POST</Chip></div>
      </Panel>
      <div style={{position: 'absolute', top: 860, width: '100%', display: 'flex', justifyContent: 'center', ...useLand(sentStart(96), 0.4, 30)}}>
        <Chip>T-SERIES HAD HELD THE CROWN FOR FIVE YEARS</Chip>
      </div>
    </Push>
  );
};

/** 4B S97–S101 — Amazon deal, Beast Games arena, $5M prize, $100M+ budget.
 *  MOTION: stage-curtain part (Opus stage-curtain fold panels) + 2 card pops +
 *  prize/budget chips + footlights. */
const D37: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  // Opus stage-curtain: two velvet panels with fold shading gather apart over
  // ~0.8 s (eased in-out), valance lifts. Panels are the film's red (#B3263A).
  const p = INOUT_EASE(clamp01((t - sentStart(97)) / 0.8));
  const foldBg = 'repeating-linear-gradient(90deg, #7A1020 0 60px, #B3263A 60px 120px)';
  return (
    <Push dur={sentStart(102) - sentStart(97)} amt={0.03} start={sentStart(97)}>
      <Pill>CHAPTER 4 — THE CROWN</Pill>
      <div style={{position: 'absolute', top: 130, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
        <KineticType words={[{text: 'AMAZON'}, {text: 'GAVE'}, {text: 'HIM'}]} startSec={wordStart('Amazon', 97)} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
        <KineticType words={[{text: '$100', color: GOLD}, {text: 'MILLION', color: GOLD}]} startSec={sentStart(97) + 0.65} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
      </div>
      <Card x={200} y={400} w={720} h={440} img="mrbeast/amazon_stage.webp" label="AMAZON · PRIME VIDEO" sub="$100M DEAL · MAR 2024" at={sentStart(97) + 0.4} goldBorder entrance="pop" />
      <Card x={1000} y={400} w={720} h={440} img="mrbeast/beast_games_arena.webp" label="BEAST GAMES — BEAST CITY" sub="1,000 CONTESTANTS" at={sentStart(98)} entrance="pop" />
      <div style={{position: 'absolute', top: 880, width: '100%', display: 'flex', justifyContent: 'center', gap: 18}}>
        <div style={useLand(wordStart('Five', 100), 0.4, 30)}><Chip size={28}>$5M PRIZE — LARGEST IN REALITY TV</Chip></div>
        <div style={useLand(sentStart(101), 0.4, 30)}><Chip size={28}>$100M+ BUDGET</Chip></div>
      </div>
      {/* Curtains on top until they part — they cover the cards at scene start. */}
      <div style={{position: 'absolute', left: 0, top: 0, width: 960, height: 1080, background: foldBg, transform: `translateX(${(-960 * p).toFixed(1)}px)`}} />
      <div style={{position: 'absolute', left: 960, top: 0, width: 960, height: 1080, background: foldBg, transform: `translateX(${(960 * p).toFixed(1)}px)`}} />
      <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 90, background: '#B3263A', borderBottom: `4px solid ${GOLD_DIM}`, transform: `translateY(${(-90 * p).toFixed(1)}px)`}} />
    </Push>
  );
};

/** 4B S102–S104 — 44 Guinness records, the $10,009,244 winner, renewed.
 *  MOTION: Push + 44-records stamp slam + ImpactWrap burst + winner panel. */
const D38: React.FC = () => (
  <Push dur={sentStart(105) - sentStart(102)} amt={0.03} start={sentStart(102)}>
    <ImpactWrap at={wordStart('forty-four', 102)} fx={960} fy={520}>
      <Pill>CHAPTER 4 — THE CROWN</Pill>
      <div style={{position: 'absolute', top: 130, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
        <KineticType words={[{text: 'FORTY-FOUR', color: GOLD}]} startSec={wordStart('forty-four', 102)} staggerSec={0.13} risePx={60} fontSize={140} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
        <KineticType words={[{text: 'WORLD', color: GOLD}, {text: 'RECORDS', color: GOLD}]} startSec={wordStart('Guinness', 102)} staggerSec={0.13} risePx={60} fontSize={140} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
      </div>
      <Card x={140} y={420} w={420} h={380} img="mrbeast/trophy_5m.webp" label="$5M TROPHY" sub="BEAST GAMES" at={sentStart(102)} goldBorder entrance="pop" />
      <Stamp text="44 WORLD RECORDS" x={620} y={470} at={wordStart('forty-four', 102)} color={GOLD} size={100} />
      <Panel x={660} y={660} w={1100} at={wordStart('winner', 103)} goldBorder>
        <div style={{fontFamily: 'Bebas Neue, sans-serif', fontSize: 100, color: GOLD, lineHeight: 1}}>$10,009,244</div>
        <div style={{marginTop: 10, fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 26, color: TEXT}}>THE WINNER WALKED AWAY WITH MORE THAN TEN MILLION DOLLARS</div>
      </Panel>
      <div style={{position: 'absolute', top: 880, width: '100%', display: 'flex', justifyContent: 'center', ...useLand(sentStart(104), 0.4, 30)}}>
        <Chip>RENEWED — TWO MORE SEASONS</Chip>
      </div>
    </ImpactWrap>
  </Push>
);

/** 4B S105–S108 — Forbes $300M: not a YouTuber anymore. A conglomerate.
 *  MOTION: Push + Forbes card pop + $300M panel + 3 chips in sequence. */
const D39: React.FC = () => {
  const frame = useCurrentFrame();
  return (
  <Push dur={sentStart(109) - sentStart(105)} amt={0.03} start={sentStart(105)}>
    <Pill>CHAPTER 4 — THE CROWN</Pill>
    <div style={{position: 'absolute', top: 130, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
      <KineticType words={[{text: 'FORBES'}, {text: 'SAYS'}, {text: 'HE'}, {text: 'EARNED'}]} startSec={wordStart('Forbes', 105)} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
      <KineticType words={[{text: '$300', color: GOLD}, {text: 'MILLION', color: GOLD}]} startSec={wordStart('three', 105)} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
    </div>
    <Card x={240} y={400} w={700} h={440} img="mrbeast/forbes_card.webp" label="FORBES TOP CREATORS 2026" sub="$300,000,000 · MAR 2025–MAR 2026" at={sentStart(105)} goldBorder entrance="pop" />
    <div style={{position: 'absolute', left: 1020, top: 420, width: 660, ...popStyle(frame, wordStart('three', 105))}}>
      <div style={{background: PANEL, border: `2px solid ${GOLD_DIM}`, borderRadius: 20, padding: '36px 40px', boxSizing: 'border-box'}}>
        <div style={{fontFamily: 'Bebas Neue, sans-serif', fontSize: 150, color: GOLD, lineHeight: 1}}>$300M</div>
        <div style={{marginTop: 14, fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 26, color: TEXT, lineHeight: 1.45}}>Forbes estimate, Top Creators 2026.<br />No. 1 — 4.6× the No. 2 creator.</div>
      </div>
    </div>
    <div style={{position: 'absolute', top: 880, width: '100%', display: 'flex', justifyContent: 'center', gap: 18}}>
      <div style={useLand(sentStart(106), 0.4, 30)}><Chip size={26}>NOT A YOUTUBER ANYMORE</Chip></div>
      <div style={useLand(sentStart(107), 0.4, 30)}><Chip size={26}>A CONGLOMERATE</Chip></div>
      <div style={useLand(sentStart(108), 0.4, 30)}><Chip size={26}>WITH A CROWN</Chip></div>
    </div>
  </Push>
  );
};

/** 5A S109–S112 — the first crack: allegations, denial, stepping away.
 *  QUIET by design (restraint): slow push, one document panel, two chips.
 *  No stamp, no burst — these are allegations, not findings. */
const D40: React.FC = () => (
  <Push dur={sentStart(113) - sentStart(109)} amt={0.02} start={sentStart(109)}>
    <Pill at={sentStart(109)}>CHAPTER 5 — THE PRICE</Pill>
    <div style={{position: 'absolute', top: 130, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
      <KineticType words={[{text: 'A'}, {text: 'CROWN'}, {text: 'THIS'}, {text: 'BIG'}]} startSec={wordStart('crown', 109)} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
      <KineticType words={[{text: 'CASTS', color: GOLD}, {text: 'A', color: GOLD}, {text: 'SHADOW', color: GOLD}]} startSec={wordStart('casts', 109)} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
    </div>
    <Panel x={360} y={400} w={1200} at={sentStart(109)}>
      <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 26, letterSpacing: 3, color: RED}}>JULY 2024 — ALLEGATIONS</div>
      <div style={{marginTop: 16, fontFamily: 'Bebas Neue, sans-serif', fontSize: 96, color: TEXT, lineHeight: 1}}>AVA KRIS TYSON</div>
      <div style={{marginTop: 12, fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 26, color: TEXT, lineHeight: 1.45}}>Jimmy&apos;s longtime collaborator. Accused of inappropriate<br />messages with a minor. Tyson denied it and stepped away.</div>
      <div style={{marginTop: 18}}><Chip size={22} red>ALLEGED — NOT A FINDING</Chip></div>
    </Panel>
    <div style={{position: 'absolute', top: 800, width: '100%', display: 'flex', justifyContent: 'center', ...useLand(sentStart(110), 0.4, 30)}}>
      <Chip size={28}>THE FIRST CRACK</Chip>
    </div>
    <div style={{position: 'absolute', top: 880, width: '100%', display: 'flex', justifyContent: 'center', ...useLand(sentStart(112), 0.4, 30)}}>
      <Chip size={26}>TYSON DENIED IT AND STEPPED AWAY</Chip>
    </div>
  </Push>
);

/** 5A S113–S116 — the investigation: 39 interviews, 4.5M+ documents, 3 months.
 *  The report: grooming allegations WITHOUT BASIS. The small ❌ card (isolated
 *  harassment found, ~10 fired) appears quietly — no slam.
 *  MOTION: Push + Quinn card + board rows filling in sequence + stamp slam +
 *  ImpactWrap burst + quiet ❌ card fade. */
const D41: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Push dur={sentStart(117) - sentStart(113)} amt={0.03} start={sentStart(113)}>
      <ImpactWrap at={sentStart(115)} fx={960} fy={780}>
        <Pill>CHAPTER 5 — THE PRICE</Pill>
        <div style={{position: 'absolute', top: 130, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
          <KineticType words={[{text: 'FOR'}, {text: 'THREE'}, {text: 'MONTHS'}]} startSec={wordStart('three', 114)} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
          <KineticType words={[{text: 'THIRTY-NINE', color: GOLD}, {text: 'PEOPLE', color: GOLD}]} startSec={wordStart('thirty-nine', 114)} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
        </div>
        <Card x={200} y={400} w={640} h={320} img="mrbeast/quinn_emanuel.webp" label="QUINN EMANUEL" sub="ONE OF AMERICA'S TOUGHEST LAW FIRMS" at={sentStart(113)} entrance="pop" />
        <div style={{position: 'absolute', left: 920, top: 400, width: 800, ...popStyle(frame, sentStart(113) + 0.3)}}>
          <div style={{background: PANEL, border: `2px solid ${CARD_BORDER}`, borderRadius: 20, padding: '28px 36px', boxSizing: 'border-box'}}>
            <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 24, letterSpacing: 3, color: GOLD}}>THE INVESTIGATION — QUINN EMANUEL REPORT</div>
            {[{text: '39 INTERVIEWS', at: sentStart(114)}, {text: '4.5M+ DOCUMENTS READ', at: sentStart(114) + 0.7}, {text: '3 MONTHS', at: sentStart(114) + 1.4}].map((r, i) => (
              <div key={i} style={{marginTop: 12, fontFamily: 'Bebas Neue, sans-serif', fontSize: 44, color: TEXT, lineHeight: 1, ...useLand(r.at, 0.4, 24)}}>{r.text}</div>
            ))}
          </div>
        </div>
        <Stamp text="WITHOUT BASIS" x={700} y={750} at={sentStart(115)} color={GOLD} size={84} />
        <div style={{position: 'absolute', left: 140, top: 750, width: 480, ...useLand(sentStart(116), 0.5, 24)}}>
          <div style={{background: PANEL, border: `2px solid ${CARD_BORDER}`, borderLeft: `6px solid ${RED}`, borderRadius: 12, padding: '18px 20px', boxSizing: 'border-box'}}>
            <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 22, letterSpacing: 1, color: TEXT, lineHeight: 1.35}}>❌ ISOLATED HARASSMENT FOUND<br />~10 EMPLOYEES FIRED</div>
          </div>
        </div>
      </ImpactWrap>
    </Push>
  );
};

/** 5B S117–S125 — the second crack: two lawsuits, the scale holds level.
 *  QUIET by design (restraint): one soft 'alert' at the beat start, no slams.
 *  MOTION: Push + docs sliding in from opposite sides + hospital card pop +
 *  scale settle wobble (easeOutBack) then holding perfectly level. */
const D42: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  const leftX = mix(-560, 0, INOUT_EASE(clamp01((t - sentStart(118)) / 0.6)));
  const rightX = mix(560, 0, INOUT_EASE(clamp01((t - sentStart(122)) / 0.6)));
  const wobble = (1 - easeOutBack(clamp01((t - sentStart(121)) / 0.8))) * -2.5;
  return (
    <Push dur={sentStart(126) - sentStart(117)} amt={0.02} start={sentStart(117)}>
      <Pill>CHAPTER 5 — THE PRICE</Pill>
      <div style={{position: 'absolute', top: 130, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
        <KineticType words={[{text: 'THEN'}, {text: 'THE'}, {text: 'SECOND'}, {text: 'CRACK', color: GOLD}]} startSec={wordStart('second', 117)} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
        <KineticType words={[{text: 'THE', color: GOLD}, {text: 'LAWSUITS', color: GOLD}]} startSec={wordStart('sued', 118)} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
      </div>
      <div style={{position: 'absolute', inset: 0, transform: `translateX(${leftX.toFixed(1)}px)`}}>
        <Panel x={140} y={380} w={560} at={sentStart(118)}>
          <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 24, letterSpacing: 2, color: GOLD}}>BEAST GAMES CLASS ACTION</div>
          <div style={{marginTop: 8, fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 22, letterSpacing: 2, color: TEXT}}>SEPT 2024 · FIVE CONTESTANTS SUED</div>
          <div style={{marginTop: 12, fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 22, color: TEXT, lineHeight: 1.4}}>Not enough food, water, or medical care.</div>
          <div style={{marginTop: 14, display: 'flex', gap: 10}}><Chip size={20} red>ALLEGED</Chip><Chip size={20}>NO RULING</Chip></div>
        </Panel>
      </div>
      <Card x={760} y={380} w={400} h={300} img="mrbeast/hospital.webp" label="HOSPITAL" sub="ALLEGED — FOOD · WATER · MEDICAL" at={sentStart(118) + 0.8} entrance="pop" />
      <div style={{position: 'absolute', inset: 0, transform: `translateX(${rightX.toFixed(1)}px)`}}>
        <Panel x={1220} y={380} w={560} at={sentStart(122)}>
          <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 24, letterSpacing: 2, color: GOLD}}>MAVROMATIS v. BEAST INDUSTRIES</div>
          <div style={{marginTop: 8, fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 22, letterSpacing: 2, color: TEXT}}>APR 2026 · FORMER EMPLOYEE SUED</div>
          <div style={{marginTop: 12, fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 22, color: TEXT, lineHeight: 1.4}}>Alleging harassment and wrongful termination.</div>
          <div style={{marginTop: 14, display: 'flex', gap: 10}}><Chip size={20} red>ALLEGED</Chip><Chip size={20}>NO RULING</Chip><Chip size={20}>COMPANY DENIES</Chip></div>
        </Panel>
      </div>
      <div style={{position: 'absolute', left: 660, top: 690, width: 600, height: 200, ...popStyle(frame, sentStart(121))}}>
        <div style={{position: 'absolute', inset: 0, transform: `rotate(${wobble.toFixed(2)}deg)`, transformOrigin: '50% 30px'}}>
          <div style={{position: 'absolute', left: 50, top: 30, width: 500, height: 6, background: GOLD, borderRadius: 3}} />
          <div style={{position: 'absolute', left: 290, top: 30, width: 20, height: 20, background: GOLD, clipPath: 'polygon(50% 0,100% 100%,0 100%)'}} />
          <div style={{position: 'absolute', left: 78, top: 36, width: 4, height: 60, background: GOLD}} />
          <div style={{position: 'absolute', left: 122, top: 36, width: 4, height: 60, background: GOLD}} />
          <div style={{position: 'absolute', left: 60, top: 96, width: 84, height: 42, border: `3px solid ${GOLD}`, borderRadius: '0 0 42px 42px'}} />
          <div style={{position: 'absolute', left: 478, top: 36, width: 4, height: 60, background: GOLD}} />
          <div style={{position: 'absolute', left: 522, top: 36, width: 4, height: 60, background: GOLD}} />
          <div style={{position: 'absolute', left: 460, top: 96, width: 84, height: 42, border: `3px solid ${GOLD}`, borderRadius: '0 0 42px 42px'}} />
        </div>
        <div style={{position: 'absolute', left: 0, top: 150, width: 200, textAlign: 'center', fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 22, letterSpacing: 2, color: TEXT}}>ALLEGATIONS</div>
        <div style={{position: 'absolute', left: 400, top: 150, width: 200, textAlign: 'center', fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 22, letterSpacing: 2, color: TEXT}}>NO RULING</div>
      </div>
      <div style={{position: 'absolute', top: 905, width: '100%', display: 'flex', justifyContent: 'center', ...useLand(sentStart(125), 0.4, 30)}}>
        <Chip size={26}>WHAT DOES IT COST THE PEOPLE INSIDE IT?</Chip>
      </div>
    </Push>
  );
};

/** 5C S126–S134 — the verdict: the crown holds a tiny bedroom; the loop cracks.
 *  MOTION: the slowest Push of the film + bedroom glow pulse + crack drawing
 *  itself + mantra chips landing one by one. */
const D43: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  const crackP = easeOutCubic(clamp01((t - sentStart(130)) / 1.2));
  const glow = 0.4 + 0.2 * Math.sin(t * 1.2);
  return (
    <Push dur={sentStart(135) - sentStart(126)} amt={0.02} start={sentStart(126)}>
      <Pill>CHAPTER 5 — THE VERDICT</Pill>
      <div style={{position: 'absolute', top: 130, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
        <KineticType words={[{text: 'SO'}, {text: 'WHAT'}, {text: 'IS'}, {text: 'MRBEAST,'}]} startSec={sentStart(126)} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
        <KineticType words={[{text: 'REALLY?', color: GOLD}]} startSec={wordStart('really?', 126)} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
      </div>
      <div style={{position: 'absolute', left: 120, top: 420, width: 320, ...popStyle(frame, sentStart(128))}}>
        <div style={{background: PANEL, border: `2px solid ${CARD_BORDER}`, borderRadius: 20, padding: '28px 32px', boxSizing: 'border-box', textAlign: 'center'}}>
          <div style={{fontFamily: 'Bebas Neue, sans-serif', fontSize: 54, color: GOLD, lineHeight: 1}}>24M TREES</div>
          <div style={{marginTop: 6, fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 20, letterSpacing: 2, color: TEXT}}>PLANTED</div>
          <div style={{marginTop: 20, fontFamily: 'Bebas Neue, sans-serif', fontSize: 54, color: GOLD, lineHeight: 1}}>1,000 PEOPLE</div>
          <div style={{marginTop: 6, fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 20, letterSpacing: 2, color: TEXT}}>PAID TO SEE</div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 460, top: 360, width: 1000, height: 480, background: PANEL, border: `2px solid ${GOLD_DIM}`, borderRadius: 20, boxShadow: '0 24px 60px rgba(0,0,0,0.55)'}} />
      <div style={{position: 'absolute', left: 810, top: 385, width: 300, height: 110, background: GOLD, clipPath: 'polygon(0 100%, 0 35%, 25% 55%, 50% 0, 75% 55%, 100% 35%, 100% 100%)', boxShadow: '0 0 40px rgba(245,197,24,0.5)'}} />
      <div style={{position: 'absolute', left: 740, top: 500, width: 440, height: 320, background: `radial-gradient(circle, rgba(245,197,24,${glow}), rgba(245,197,24,0) 70%)`}} />
      <Card x={760} y={520} w={400} h={280} img="mrbeast/bedroom_interior.webp" label="THE BEDROOM" sub="GREENVILLE — WHERE IT STARTED" at={sentStart(127)} goldBorder entrance="pop" />
      <div style={{position: 'absolute', left: 1500, top: 420, width: 300, height: 360, background: PANEL, border: `2px solid ${CARD_BORDER}`, borderRadius: 20, boxShadow: '0 24px 60px rgba(0,0,0,0.55)', overflow: 'hidden', ...popStyle(frame, sentStart(130))}}>
        <svg style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} viewBox="0 0 300 360">
          <circle cx={150} cy={150} r={105} fill="none" stroke={GOLD} strokeWidth={5} />
          <circle cx={150} cy={150} r={80} fill="none" stroke={GOLD} strokeWidth={2} opacity={0.4} strokeDasharray="8 10" />
          <path d="M 120 30 L 165 110 L 135 180 L 185 240 L 150 320" fill="none" stroke={RED} strokeWidth={5} strokeLinecap="round" pathLength={100} strokeDasharray={100} strokeDashoffset={100 * (1 - crackP)} />
        </svg>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 18, textAlign: 'center', fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 22, letterSpacing: 3, color: TEXT}}>THE LOOP — CRACKED</div>
      </div>
      <div style={{position: 'absolute', top: 870, width: '100%', display: 'flex', justifyContent: 'center', gap: 18}}>
        <div style={useLand(sentStart(131), 0.4, 30)}><Chip size={26}>GIVE IT AWAY</Chip></div>
        <div style={useLand(sentStart(132), 0.4, 30)}><Chip size={26}>GROW</Chip></div>
        <div style={useLand(sentStart(133), 0.4, 30)}><Chip size={26}>GIVE MORE</Chip></div>
        <div style={useLand(sentStart(134), 0.4, 30)}><Chip size={26} red>THE PRICE</Chip></div>
      </div>
    </Push>
  );
};

/** 5C S135–S139 — the closing question + end plate.
 *  MOTION: Push + two hard-cut headline blocks + end chips rising. */
const D44: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  const q = t >= sentStart(137);
  return (
    <Push dur={MRBEAST_FULL_TOTAL - sentStart(135)} amt={0.02} start={sentStart(135)}>
      <Pill>ON TOP DOCUMENTARY</Pill>
      {!q ? (
        <div style={{position: 'absolute', top: 220, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
          <KineticType words={[{text: 'JIMMY'}, {text: 'DONALDSON'}]} startSec={sentStart(136)} staggerSec={0.13} risePx={60} fontSize={140} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
          <KineticType words={[{text: 'GAVE', color: GOLD}, {text: 'EVERYTHING', color: GOLD}, {text: 'AWAY', color: GOLD}]} startSec={wordStart('gave', 136)} staggerSec={0.13} risePx={60} fontSize={140} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
        </div>
      ) : (
        <div style={{position: 'absolute', top: 200, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
          <KineticType words={[{text: 'IS'}, {text: 'THAT'}, {text: 'GENEROSITY…'}]} startSec={wordStart('Is', 137)} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
          <KineticType words={[{text: 'OR', color: GOLD}, {text: 'THE', color: GOLD}, {text: 'SMARTEST', color: GOLD}, {text: 'MOVE', color: GOLD}]} startSec={wordStart('smartest', 137)} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
        </div>
      )}
      <div style={{position: 'absolute', top: 780, width: '100%', display: 'flex', justifyContent: 'center', ...useLand(sentStart(138), 0.4, 30)}}>
        <Chip size={30}>TELL ME IN THE COMMENTS</Chip>
      </div>
      <div style={{position: 'absolute', top: 870, width: '100%', display: 'flex', justifyContent: 'center', ...useLand(sentStart(139), 0.4, 30)}}>
        <Chip size={30}>SUBSCRIBE FOR MORE STORIES WITH ON TOP DOCUMENTARY</Chip>
      </div>
    </Push>
  );
};

export const MrBeastChapters2to5: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  return (
    <AbsoluteFill style={{background: BG, fontFamily: 'Inter, sans-serif'}}>
      <SceneBackgroundCh2to5 />
      {t < sentStart(43) ? <D22 /> :
       t < sentStart(47) ? <D23 /> :
       t < sentStart(59) ? <D24 /> :
       t < sentStart(62) ? <D25 /> :
       t < sentStart(65) ? <D26 /> :
       t < sentStart(68) ? <D27 /> :
       t < sentStart(72) ? <D28 /> :
       t < sentStart(74) ? <D29 /> :
       t < sentStart(76) ? <D30 /> :
       t < sentStart(80) ? <D31 /> :
       t < sentStart(84) ? <D32 /> :
       t < sentStart(88) ? <D33 /> :
       t < sentStart(90) ? <D34 /> :
       t < sentStart(94) ? <D35 /> :
       t < sentStart(97) ? <D36 /> :
       t < sentStart(102) ? <D37 /> :
       t < sentStart(105) ? <D38 /> :
       t < sentStart(109) ? <D39 /> :
       t < sentStart(113) ? <D40 /> :
       t < sentStart(117) ? <D41 /> :
       t < sentStart(126) ? <D42 /> :
       t < sentStart(135) ? <D43 /> : <D44 />}
      <CaptionBar />
    </AbsoluteFill>
  );
};
