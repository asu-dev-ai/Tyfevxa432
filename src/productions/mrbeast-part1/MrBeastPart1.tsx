import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import '../../fonts';
import {WORDS} from './words';
// REFERENCE ADAPTATION (user rule 2026-12-10): the whole Part 1 adapts the reference
// compositions' components and motion patterns (src/productions/ypp-short and
// ftx-short, via the shared library in src/components/) instead of a new simple
// composition — Counter (bare), KineticType headlines, Dots/Orb/Motes atmosphere,
// and the spring/pop/rise entrance trio + slow Push wrapper from YppShort/FtxShort.
// C1-C2 (demo window) adapted 2026-12-10; C3-C21 adapted the same day (same trio).
// Push takes a `start` prop so the slow push-in runs over each scene's own window.
import {Counter} from '../../components/Counter';
import {KineticType} from '../../components/KineticType';
import {Dots, Motes, Orb} from '../../components/lib';

// MRBEAST PART 1 — Hook + Chapter 1 "The Bedroom"
// Landscape 1920x1080, 60 fps, 7626 frames (127.10 s). VO: audio/vo_full_part1.wav
// (126.16 s, final word ends 125.90 s, cut 1.20 s later). VO + SFX only, no music.
// All timings are MEASURED onsets from VO_TIMING.md / silences.txt (see build/gen_words.py).
// Hard cuts only — no crossfades. Style: Jensen Short pattern (R-18 style sheet) adapted
// to landscape; BACKGROUNDS ARE REACT CODE ONLY (user rule 2026-12-10) — gradients,
// shapes, dot patterns, animated layers, one distinct environment per scene; NO image
// backdrops. Every named subject appears as a generated image inside a CARD/PANEL on
// top of the code background.
// Figures from FACTS.md only. NO Ambani-demo look (no bright skyline, no static card grid).

export const MRBEAST_FPS = 60;
export const MRBEAST_FRAMES = 7626; // 127.10 s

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
/** Reference entrance trio (YppShort/FtxShort, re-timed to 60 fps): spring = eased
 *  rise-in, pop = overshoot scale 0.6 -> 1.14 -> 1, rise = translateY + fade.
 *  Push = the references' slow cinematic push-in that keeps hold beats alive. */
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const prog = (t: number, start: number, dur: number) => clamp01((t - start) / dur);
const popStyle = (f: number, start: number) => {
  const t = clamp01((f / 60 - start) / 0.32);
  const s = t < 0.7 ? mix(0.6, 1.14, easeOutCubic(t / 0.7)) : mix(1.14, 1, (t - 0.7) / 0.3);
  return {opacity: t, transform: `scale(${s})`};
};
const riseStyle = (f: number, start: number, dist = 44, dur = 0.5) => {
  const t = easeOutCubic(clamp01((f / 60 - start) / dur));
  return {opacity: t, transform: `translateY(${(1 - t) * dist}px)`};
};
const Push: React.FC<{dur: number; amt?: number; start?: number; children: React.ReactNode}> = ({dur, amt = 0.035, start = 0, children}) => {
  const f = useCurrentFrame();
  const t = f / 60;
  const s = 1 + prog(t, start, dur) * amt;
  return <div style={{position: 'absolute', inset: 0, transform: `scale(${s})`}}>{children}</div>;
};
const wordStart = (w: string, sent?: number) => {
  const f = WORDS.find((x) => x.w === w && (sent === undefined || x.sent === sent));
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

/** BACKGROUNDS — REACT CODE ONLY (user rule 2026-12-10, global from this film onward).
 *  NO generated-image backdrops anywhere in this film (Jensen keeps its image
 *  backgrounds — this rule does NOT apply to it). Every scene is built from
 *  gradients, shapes, dot patterns and animated layers, and every scene is
 *  DIFFERENT in colours, shapes and layout — never one background repeated.
 *  Named subjects still appear as generated images, but only inside CARDS/PANELS
 *  on top of the code background (portrait, eye clinic, Squid Game, cash, Forbes,
 *  map, Minecraft, Call of Duty, bedroom, ECU, car, clock).
 *  Motion: every scene has animated layers (swaying beams, twinkling stars/lights,
 *  drifting clouds/dust, rising dots/embers, pulsing glows) — no frozen frame.
 *  Previously generated backdrop images (arena_stage, greenville_house, house_door,
 *  counting_room, viral_chart_bg) are NOT used anywhere in the film now. The
 *  bedroom/ecu/car images survive only as SUBJECT CARDS, never as backdrops. */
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

const ARENA_MOTES = [
  {size: 5, top: 200, left: 150}, {size: 4, top: 380, left: 1780}, {size: 6, top: 620, left: 90},
  {size: 4, top: 760, left: 1830}, {size: 5, top: 300, left: 960}, {size: 4, top: 900, left: 500},
  {size: 6, top: 140, left: 1400}, {size: 4, top: 980, left: 1300}, {size: 5, top: 520, left: 620},
  {size: 4, top: 240, left: 420},
];

const SCENE_MAP: {from: number; to: number; def: BgDef}[] = [
  {from: 0, to: 35.64, def: {key: 'arena', accent: GOLD,
    glow: 'radial-gradient(ellipse 80% 55% at 50% 0%, rgba(245,197,24,0.36), rgba(245,197,24,0.09) 45%, rgba(245,197,24,0) 70%)',
    render: (t) => (
      <>
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#04060E 0%,#0A1024 45%,#141031 72%,#04060E 100%)'}} />
        {/* Reference root atmosphere (YppShort/FtxShort): Dots + drifting gold
            Orbs + rising gold Motes over the scene — arena-matched, gold only. */}
        <Dots />
        <Orb size={760} color="rgba(245,197,24,0.5)" drift={{x: 54, y: 26, durSec: 27}} style={{top: -260, left: -220}} opacity={0.20} />
        <Orb size={620} color="rgba(245,197,24,0.35)" drift={{x: -44, y: -30, durSec: 33}} style={{bottom: -240, right: -180}} opacity={0.10} />
        <Motes motes={ARENA_MOTES} durSec={3.6} color="rgba(245,197,24,0.55)" />
        <div style={{position: 'absolute', left: 200, top: -80, width: 260, height: 900, background: 'linear-gradient(180deg,rgba(245,197,24,0.20),rgba(245,197,24,0))', transform: `rotate(${10 + 3 * Math.sin(t * 0.3)}deg)`, transformOrigin: 'top center', clipPath: 'polygon(35% 0,65% 0,100% 100%,0 100%)'}} />
        <div style={{position: 'absolute', right: 200, top: -80, width: 260, height: 900, background: 'linear-gradient(180deg,rgba(245,197,24,0.20),rgba(245,197,24,0))', transform: `rotate(${-10 - 3 * Math.sin(t * 0.3 + 1)}deg)`, transformOrigin: 'top center', clipPath: 'polygon(35% 0,65% 0,100% 100%,0 100%)'}} />
        <div style={{position: 'absolute', left: 860, top: -80, width: 200, height: 900, background: 'linear-gradient(180deg,rgba(245,197,24,0.16),rgba(245,197,24,0))', clipPath: 'polygon(40% 0,60% 0,100% 100%,0 100%)'}} />
        <div style={{position: 'absolute', left: 560, top: 880, width: 800, height: 200, background: '#0A0E1C', borderTop: '3px solid rgba(245,197,24,0.5)', borderRadius: '8px 8px 0 0'}} />
        {Array.from({length: 24}, (_, i) => (
          <div key={i} style={{position: 'absolute', left: i * 82, top: 1012 + (i % 2) * 12, width: 46, height: 70, background: '#03050A', borderRadius: '50% 50% 0 0'}} />
        ))}
      </>
    )}},
  {from: 35.64, to: 42.05, def: {key: 'house', accent: '#FFB042',
    glow: 'radial-gradient(ellipse 80% 55% at 50% 100%, rgba(255,176,66,0.32), rgba(255,176,66,0.08) 45%, rgba(255,176,66,0) 70%)',
    render: (t) => (
      <>
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#0B1030 0%,#1B2350 42%,#7A3A4A 68%,#C96A35 82%,#241A2E 100%)'}} />
        <StarField t={t} />
        <div style={{position: 'absolute', left: 1620, top: 130, width: 92, height: 92, borderRadius: '50%', background: '#F5EFE0', boxShadow: '0 0 60px 18px rgba(245,239,224,0.35)'}} />
        <div style={{position: 'absolute', left: 0, top: 800, width: 1920, height: 280, background: '#120E1E'}} />
        <div style={{position: 'absolute', left: 620, top: 470, width: 480, height: 130, background: '#0E0A18', clipPath: 'polygon(0 100%,50% 0,100% 100%)'}} />
        <div style={{position: 'absolute', left: 620, top: 600, width: 480, height: 200, background: '#0E0A18'}} />
        <div style={{position: 'absolute', left: 680, top: 650, width: 90, height: 90, background: `rgba(255,190,80,${0.75 + 0.2 * Math.sin(t * 1.4)})`, boxShadow: '0 0 30px rgba(255,190,80,0.7)'}} />
        <div style={{position: 'absolute', left: 950, top: 650, width: 90, height: 90, background: `rgba(255,190,80,${0.7 + 0.2 * Math.sin(t * 1.4 + 1)})`, boxShadow: '0 0 30px rgba(255,190,80,0.7)'}} />
        <div style={{position: 'absolute', left: 1420, top: 560, width: 150, height: 240, background: '#0A1410', clipPath: 'polygon(50% 0,100% 100%,0 100%)'}} />
        <div style={{position: 'absolute', left: 1660, top: 620, width: 120, height: 180, background: '#0A1410', clipPath: 'polygon(50% 0,100% 100%,0 100%)'}} />
        <div style={{position: 'absolute', left: 0, top: 780, width: 1920, height: 20, background: '#1E1626'}} />
      </>
    )}},
  {from: 42.05, to: 56.76, def: {key: 'bedroom', accent: '#FFBE50',
    glow: 'radial-gradient(ellipse 70% 50% at 22% 30%, rgba(255,190,80,0.36), rgba(255,190,80,0.09) 45%, rgba(255,190,80,0) 70%)',
    render: (t) => (
      <>
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#1A2238 0%,#232C47 60%,#141A2C 100%)'}} />
        <div style={{position: 'absolute', left: 0, top: 820, width: 1920, height: 260, background: '#0D1220'}} />
        <div style={{position: 'absolute', left: 0, top: 818, width: 1920, height: 3, background: 'rgba(255,255,255,0.08)'}} />
        <div style={{position: 'absolute', left: 1400, top: 110, width: 360, height: 380, background: '#0E1526', border: '4px solid #05070F'}} />
        <div style={{position: 'absolute', left: 1412, top: 122, width: 336, height: 356, background: 'linear-gradient(180deg,#9AB8E8 0%,#5A7AB8 100%)'}} />
        <div style={{position: 'absolute', left: 1572, top: 122, width: 10, height: 356, background: '#0E1526'}} />
        <div style={{position: 'absolute', left: 1412, top: 290, width: 336, height: 10, background: '#0E1526'}} />
        <div style={{position: 'absolute', left: 1560, top: 170, width: 60, height: 60, borderRadius: '50%', background: '#F5EFE0', boxShadow: '0 0 40px 12px rgba(245,239,224,0.4)'}} />
        <div style={{position: 'absolute', left: 1300, top: 480, width: 200, height: 420, background: 'linear-gradient(180deg,rgba(150,180,255,0.10),rgba(150,180,255,0))', transform: `rotate(${-18 + 2 * Math.sin(t * 0.25)}deg)`, transformOrigin: 'top center'}} />
        <div style={{position: 'absolute', left: 140, top: 180, width: 220, height: 300, background: '#5E2A2A', border: '3px solid rgba(255,255,255,0.15)', transform: 'rotate(-2deg)'}} />
        <div style={{position: 'absolute', left: 400, top: 160, width: 200, height: 260, background: '#2A3E5E', border: '3px solid rgba(255,255,255,0.15)', transform: 'rotate(2deg)'}} />
        <div style={{position: 'absolute', left: 150, top: 520, width: 260, height: 180, background: '#6A5222', border: '3px solid rgba(255,255,255,0.15)', transform: 'rotate(-1deg)'}} />
        <div style={{position: 'absolute', left: 180, top: 700, width: 700, height: 120, background: '#0A0E1A'}} />
        <div style={{position: 'absolute', left: 430, top: 640, width: 120, height: 70, background: '#111111', border: '2px solid rgba(255,190,80,0.4)'}} />
        <div style={{position: 'absolute', left: 380, top: 560, width: 220, height: 90, background: `radial-gradient(ellipse at center, rgba(255,190,80,${0.35 + 0.12 * Math.sin(t * 1.1)}), rgba(255,190,80,0) 70%)`}} />
        <div style={{position: 'absolute', left: 740, top: 600, width: 60, height: 100, background: 'linear-gradient(180deg,rgba(255,190,80,0.35),rgba(255,190,80,0))', clipPath: 'polygon(45% 0,55% 0,100% 100%,0 100%)'}} />
        {Array.from({length: 12}, (_, i) => (
          <div key={i} style={{position: 'absolute', left: 700 + i * 48, top: 58, width: 7, height: 7, borderRadius: '50%', background: '#FFBE50', opacity: 0.4 + 0.5 * Math.abs(Math.sin(t * 1.6 + i * 0.9)), boxShadow: '0 0 10px rgba(255,190,80,0.9)'}} />
        ))}
      </>
    )}},
  {from: 56.76, to: 81.9, def: {key: 'bedroom-dark', accent: '#6FA8FF',
    glow: 'radial-gradient(ellipse 70% 50% at 78% 20%, rgba(90,140,255,0.30), rgba(90,140,255,0.07) 45%, rgba(90,140,255,0) 70%)',
    render: (t) => (
      <>
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#0D1424 0%,#131B30 60%,#0A0E1A 100%)'}} />
        <div style={{position: 'absolute', left: 0, top: 820, width: 1920, height: 260, background: '#090D16'}} />
        <div style={{position: 'absolute', left: 0, top: 818, width: 1920, height: 3, background: 'rgba(255,255,255,0.06)'}} />
        <div style={{position: 'absolute', left: 1400, top: 110, width: 360, height: 380, background: '#0A0F1C', border: '4px solid #04060C'}} />
        <div style={{position: 'absolute', left: 1412, top: 122, width: 336, height: 356, background: 'linear-gradient(180deg,#3A4A6A 0%,#22304E 100%)'}} />
        <div style={{position: 'absolute', left: 1572, top: 122, width: 10, height: 356, background: '#0A0F1C'}} />
        <div style={{position: 'absolute', left: 1412, top: 290, width: 336, height: 10, background: '#0A0F1C'}} />
        <div style={{position: 'absolute', left: 1560, top: 170, width: 44, height: 44, borderRadius: '50%', background: '#C8D4E8', boxShadow: '0 0 30px 8px rgba(200,212,232,0.3)'}} />
        <div style={{position: 'absolute', left: 140, top: 180, width: 220, height: 300, background: '#3A1E1E', border: '3px solid rgba(255,255,255,0.08)', transform: 'rotate(-2deg)', opacity: 0.7}} />
        <div style={{position: 'absolute', left: 400, top: 160, width: 200, height: 260, background: '#1E2C46', border: '3px solid rgba(255,255,255,0.08)', transform: 'rotate(2deg)', opacity: 0.7}} />
        <div style={{position: 'absolute', left: 1150, top: 170, width: 150, height: 190, background: '#9AA0AE', border: '3px solid rgba(255,255,255,0.15)'}} />
        <div style={{position: 'absolute', left: 1150, top: 230, width: 150, height: 2, background: 'rgba(0,0,0,0.3)'}} />
        <div style={{position: 'absolute', left: 1150, top: 290, width: 150, height: 2, background: 'rgba(0,0,0,0.3)'}} />
        <div style={{position: 'absolute', left: 1200, top: 170, width: 2, height: 190, background: 'rgba(0,0,0,0.3)'}} />
        <div style={{position: 'absolute', left: 180, top: 700, width: 700, height: 120, background: '#070A12'}} />
        <div style={{position: 'absolute', left: 430, top: 640, width: 120, height: 70, background: '#0D1526', border: '2px solid rgba(111,168,255,0.4)'}} />
        <div style={{position: 'absolute', left: 380, top: 560, width: 220, height: 90, background: `radial-gradient(ellipse at center, rgba(111,168,255,${0.3 + 0.12 * Math.sin(t * 2.3) + 0.08 * Math.sin(t * 5.1)}), rgba(111,168,255,0) 70%)`}} />
      </>
    )}},
  {from: 81.9, to: 87.55, def: {key: 'ecu', accent: '#FFBE50',
    glow: 'radial-gradient(ellipse 80% 55% at 50% 0%, rgba(255,190,80,0.34), rgba(255,190,80,0.09) 45%, rgba(255,190,80,0) 70%)',
    render: (t) => (
      <>
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#1E2A4A 0%,#4A4A72 45%,#C98A4A 78%,#1E2A1E 100%)'}} />
        <div style={{position: 'absolute', left: 300, top: 600, width: 120, height: 120, borderRadius: '50%', background: '#F5C518', opacity: 0.85, boxShadow: '0 0 90px 30px rgba(245,197,24,0.35)'}} />
        <div style={{position: 'absolute', left: ((t * 12) % 2400) - 300, top: 120, width: 340, height: 60, background: 'rgba(255,255,255,0.10)', borderRadius: '50%'}} />
        <div style={{position: 'absolute', left: 1400 - ((t * 9) % 2000), top: 210, width: 260, height: 48, background: 'rgba(255,255,255,0.08)', borderRadius: '50%'}} />
        {[{x: 240, y: 540, w: 380, h: 260}, {x: 720, y: 480, w: 340, h: 320}, {x: 1240, y: 560, w: 440, h: 240}].map((bd, bi) => (
          <React.Fragment key={bi}>
            <div style={{position: 'absolute', left: bd.x, top: bd.y, width: bd.w, height: bd.h, background: '#3A2A34'}} />
            {Array.from({length: 12}, (_, wi) => {
              const col = wi % 4; const row = Math.floor(wi / 4);
              const lit = (wi + bi) % 3 !== 0;
              return <div key={wi} style={{position: 'absolute', left: bd.x + 30 + col * 85, top: bd.y + 30 + row * 70, width: 40, height: 44, background: lit ? `rgba(245,197,24,${0.55 + 0.25 * Math.sin(t * 1.1 + wi)})` : 'rgba(0,0,0,0.35)'}} />;
            })}
          </React.Fragment>
        ))}
        <div style={{position: 'absolute', left: 980, top: 300, width: 120, height: 500, background: '#33262E'}} />
        <div style={{position: 'absolute', left: 980, top: 240, width: 120, height: 70, background: '#33262E', clipPath: 'polygon(0 100%,50% 0,100% 100%)'}} />
        <div style={{position: 'absolute', left: 1004, top: 330, width: 72, height: 72, borderRadius: '50%', background: '#F5EFE0', border: '4px solid #1E2A4A'}} />
        <div style={{position: 'absolute', left: 1038, top: 362, width: 4, height: 26, background: '#1E2A4A', transformOrigin: 'top center', transform: `rotate(${30 + t * 0.5}deg)`}} />
        <div style={{position: 'absolute', left: 1038, top: 362, width: 4, height: 18, background: '#1E2A4A', transformOrigin: 'top center', transform: 'rotate(-70deg)'}} />
        <div style={{position: 'absolute', left: 0, top: 800, width: 1920, height: 280, background: '#16241A'}} />
        <div style={{position: 'absolute', left: 880, top: 800, width: 160, height: 280, background: 'rgba(245,239,224,0.10)', transform: 'skewX(-12deg)'}} />
        {[{x: 120, r: 90}, {x: 1760, r: 100}, {x: 1560, r: 70}].map((tr, i) => (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: tr.x + tr.r / 2 - 8, top: 820, width: 16, height: 130, background: '#0E1A10'}} />
            <div style={{position: 'absolute', left: tr.x, top: 730, width: tr.r, height: tr.r, borderRadius: '50%', background: '#1E3A24'}} />
          </React.Fragment>
        ))}
      </>
    )}},
  {from: 87.55, to: 92.1, def: {key: 'car', accent: '#6FA8FF',
    glow: 'radial-gradient(ellipse 70% 50% at 50% 100%, rgba(80,160,255,0.32), rgba(80,160,255,0.08) 45%, rgba(80,160,255,0) 70%)',
    render: (t) => (
      <>
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#05070F 0%,#0B1226 55%,#11182E 100%)'}} />
        {Array.from({length: 14}, (_, i) => (
          <div key={i} style={{position: 'absolute', left: 120 + i * 130, top: 360 + (i % 3) * 22, width: 6 + (i % 3) * 5, height: 6 + (i % 3) * 5, borderRadius: '50%', background: i % 2 ? '#FFBE50' : '#FFFFFF', opacity: 0.3 + 0.4 * Math.abs(Math.sin(t * 1.3 + i * 1.7)), boxShadow: '0 0 14px rgba(255,190,80,0.8)'}} />
        ))}
        <div style={{position: 'absolute', left: 0, top: 560, width: 1920, height: 520, background: 'linear-gradient(180deg,#0D1120 0%,#080B16 100%)'}} />
        {[300, 620, 940, 1260, 1580].map((x, i) => (
          <div key={i} style={{position: 'absolute', left: x, top: 640, width: 10, height: 260, background: 'rgba(245,239,224,0.25)', transform: 'rotate(18deg)', transformOrigin: 'top center'}} />
        ))}
        <div style={{position: 'absolute', left: 180, top: 300, width: 10, height: 560, background: '#0A0E1A'}} />
        <div style={{position: 'absolute', left: 150, top: 270, width: 70, height: 36, borderRadius: 18, background: '#FFD98A', boxShadow: `0 0 ${50 + 14 * Math.sin(t * 3)}px 18px rgba(255,217,138,0.45)`}} />
        <div style={{position: 'absolute', left: 700, top: 980, width: 520, height: 100, background: '#04060C', borderRadius: '120px 120px 0 0'}} />
        <div style={{position: 'absolute', left: 800, top: 920, width: 320, height: 80, background: '#04060C', borderRadius: '80px 80px 0 0'}} />
        <div style={{position: 'absolute', left: 830, top: 940, width: 260, height: 40, background: 'rgba(111,168,255,0.18)', borderRadius: '40px 40px 0 0'}} />
      </>
    )}},
  {from: 92.1, to: 99.04, def: {key: 'door', accent: '#B9A0FF',
    glow: 'radial-gradient(ellipse 75% 55% at 50% 0%, rgba(150,110,255,0.30), rgba(150,110,255,0.07) 45%, rgba(150,110,255,0) 70%)',
    render: (t) => (
      <>
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#1A1030 0%,#3A2350 50%,#6B3A5E 80%,#1A1226 100%)'}} />
        <StarField t={t} />
        <div style={{position: 'absolute', left: 0, top: 860, width: 1920, height: 220, background: '#120E1A'}} />
        <div style={{position: 'absolute', left: 540, top: 100, width: 840, height: 130, background: '#160F22', clipPath: 'polygon(0 100%,50% 0,100% 100%)'}} />
        <div style={{position: 'absolute', left: 560, top: 220, width: 800, height: 640, background: '#241A30'}} />
        <div style={{position: 'absolute', left: 830, top: 360, width: 260, height: 500, background: '#2A1A12', border: '4px solid #120C08'}} />
        <div style={{position: 'absolute', left: 860, top: 390, width: 200, height: 190, border: '3px solid rgba(255,255,255,0.12)'}} />
        <div style={{position: 'absolute', left: 860, top: 610, width: 200, height: 190, border: '3px solid rgba(255,255,255,0.12)'}} />
        <div style={{position: 'absolute', left: 1040, top: 600, width: 16, height: 16, borderRadius: '50%', background: '#F5C518'}} />
        <div style={{position: 'absolute', left: 620, top: 400, width: 120, height: 170, background: `rgba(255,190,80,${0.8 + 0.15 * Math.sin(t * 0.9)})`, boxShadow: '0 0 40px rgba(255,190,80,0.6)'}} />
        <div style={{position: 'absolute', left: 1180, top: 400, width: 120, height: 170, background: 'rgba(255,190,80,0.45)', boxShadow: '0 0 24px rgba(255,190,80,0.35)'}} />
        <div style={{position: 'absolute', left: 790, top: 860, width: 340, height: 26, background: '#1A1226'}} />
        <div style={{position: 'absolute', left: 760, top: 886, width: 400, height: 26, background: '#160F20'}} />
        <div style={{position: 'absolute', left: 180, top: 560, width: 26, height: 300, background: '#0C0812'}} />
        <div style={{position: 'absolute', left: 110, top: 420, width: 170, height: 160, background: '#0C0812', clipPath: 'polygon(50% 0,100% 100%,0 100%)'}} />
      </>
    )}},
  {from: 99.04, to: 114.9, def: {key: 'counting', accent: '#8FB8FF',
    glow: 'radial-gradient(ellipse 70% 50% at 50% 0%, rgba(120,170,255,0.32), rgba(120,170,255,0.08) 45%, rgba(120,170,255,0) 70%)',
    render: (t) => (
      <>
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#121A2E 0%,#182238 60%,#0C1220 100%)'}} />
        <div style={{position: 'absolute', left: 0, top: 800, width: 1920, height: 280, background: '#0A0F1C'}} />
        <div style={{position: 'absolute', left: 0, top: 798, width: 1920, height: 3, background: 'rgba(255,255,255,0.07)'}} />
        <div style={{position: 'absolute', left: 120, top: 90, width: 200, height: 420, background: '#0A0F1C', border: '4px solid #04060C'}} />
        <div style={{position: 'absolute', left: 132, top: 102, width: 176, height: 396, background: 'linear-gradient(180deg,#6A86B8 0%,#3A4A6A 100%)'}} />
        <div style={{position: 'absolute', left: 210, top: 102, width: 8, height: 396, background: '#0A0F1C'}} />
        <div style={{position: 'absolute', left: 132, top: 290, width: 176, height: 8, background: '#0A0F1C'}} />
        <div style={{position: 'absolute', left: 220, top: 500, width: 180, height: 420, background: 'linear-gradient(180deg,rgba(150,180,255,0.10),rgba(150,180,255,0))', transform: `rotate(${14 + 2 * Math.sin(t * 0.2)}deg)`, transformOrigin: 'top center'}} />
        <div style={{position: 'absolute', left: 900, top: 560, width: 90, height: 180, background: '#05070F'}} />
        <div style={{position: 'absolute', left: 870, top: 740, width: 160, height: 30, background: '#05070F'}} />
        <div style={{position: 'absolute', left: 890, top: 770, width: 12, height: 130, background: '#05070F'}} />
        <div style={{position: 'absolute', left: 1000, top: 770, width: 12, height: 130, background: '#05070F'}} />
        <div style={{position: 'absolute', left: 1380, top: 560, width: 90, height: 60, background: '#05070F'}} />
        <div style={{position: 'absolute', left: 1412, top: 578, width: 26, height: 26, borderRadius: '50%', background: '#1E2A4A', border: '2px solid rgba(143,184,255,0.5)'}} />
        <div style={{position: 'absolute', left: 1400, top: 620, width: 8, height: 280, background: '#05070F', transform: 'rotate(14deg)', transformOrigin: 'top center'}} />
        <div style={{position: 'absolute', left: 1430, top: 620, width: 8, height: 280, background: '#05070F', transform: 'rotate(-14deg)', transformOrigin: 'top center'}} />
        <div style={{position: 'absolute', left: 1416, top: 620, width: 8, height: 280, background: '#05070F'}} />
        {Array.from({length: 8}, (_, i) => {
          const y = 120 + ((t * 14 + i * 113) % 640);
          return <div key={i} style={{position: 'absolute', left: 300 + i * 170, top: y, width: 4, height: 4, borderRadius: '50%', background: 'rgba(180,200,255,0.5)', opacity: 0.3 + 0.3 * Math.sin(t + i)}} />;
        })}
      </>
    )}},
  {from: 114.9, to: 123.0, def: {key: 'viral', accent: GOLD,
    glow: 'radial-gradient(ellipse 85% 55% at 50% 0%, rgba(245,197,24,0.38), rgba(245,197,24,0.10) 45%, rgba(245,197,24,0) 70%)',
    render: (t) => (
      <>
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#05070F 0%,#0A1226 50%,#131A30 100%)'}} />
        <div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(90deg, rgba(126,156,205,0.07) 0, rgba(126,156,205,0.07) 2px, transparent 2px, transparent 120px)'}} />
        <div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, rgba(126,156,205,0.07) 0, rgba(126,156,205,0.07) 2px, transparent 2px, transparent 120px)'}} />
        <div style={{position: 'absolute', left: 1140, top: 240, width: 600, height: 600, borderRadius: '50%', border: `2px solid rgba(245,197,24,${0.2 + 0.08 * Math.sin(t * 1.2)})`}} />
        <div style={{position: 'absolute', left: 1290, top: 390, width: 300, height: 300, borderRadius: '50%', border: '2px solid rgba(245,197,24,0.15)'}} />
        <div style={{position: 'absolute', left: 1200, top: 500, width: 480, height: 480, background: `radial-gradient(circle, rgba(245,197,24,${0.16 + 0.06 * Math.sin(t * 1.5)}), rgba(245,197,24,0) 70%)`}} />
        {Array.from({length: 12}, (_, i) => {
          const y = 980 - ((t * 45 + i * 97) % 980);
          return <div key={i} style={{position: 'absolute', left: 150 + i * 150, top: y, width: 6, height: 6, borderRadius: '50%', background: GOLD, opacity: 0.25 + 0.45 * (1 - y / 1000), boxShadow: '0 0 10px rgba(245,197,24,0.7)'}} />;
        })}
      </>
    )}},
  {from: 123.0, to: 127.1, def: {key: 'arena-dark', accent: GOLD,
    glow: 'radial-gradient(ellipse 90% 55% at 50% 0%, rgba(245,197,24,0.34), rgba(245,197,24,0.09) 45%, rgba(245,197,24,0) 70%)',
    glow2: 'radial-gradient(ellipse 60% 42% at 50% 100%, rgba(255,176,66,0.26), rgba(255,176,66,0) 70%)',
    render: (t) => (
      <>
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#03050A 0%,#0A0F22 55%,#05070F 100%)'}} />
        <div style={{position: 'absolute', left: 780, top: -80, width: 140, height: 900, background: 'linear-gradient(180deg,rgba(245,197,24,0.18),rgba(245,197,24,0))', transform: `rotate(${-12 + 2 * Math.sin(t * 0.25)}deg)`, transformOrigin: 'top center', clipPath: 'polygon(40% 0,60% 0,100% 100%,0 100%)'}} />
        <div style={{position: 'absolute', left: 890, top: -80, width: 140, height: 900, background: 'linear-gradient(180deg,rgba(245,197,24,0.18),rgba(245,197,24,0))', clipPath: 'polygon(40% 0,60% 0,100% 100%,0 100%)'}} />
        <div style={{position: 'absolute', left: 1000, top: -80, width: 140, height: 900, background: 'linear-gradient(180deg,rgba(245,197,24,0.18),rgba(245,197,24,0))', transform: `rotate(${12 - 2 * Math.sin(t * 0.25)}deg)`, transformOrigin: 'top center', clipPath: 'polygon(40% 0,60% 0,100% 100%,0 100%)'}} />
        <div style={{position: 'absolute', left: 610, top: 130, width: 700, height: 700, borderRadius: '50%', border: '3px solid rgba(245,197,24,0.18)'}} />
        <div style={{position: 'absolute', left: 710, top: 230, width: 500, height: 500, borderRadius: '50%', border: '2px solid rgba(245,197,24,0.12)'}} />
        {Array.from({length: 10}, (_, i) => {
          const y = 1080 - ((t * 30 + i * 113) % 1080);
          return <div key={i} style={{position: 'absolute', left: 250 + i * 150, top: y, width: 5, height: 5, borderRadius: '50%', background: '#FFB042', opacity: 0.3 + 0.5 * (1 - y / 1080), boxShadow: '0 0 10px rgba(255,176,66,0.8)'}} />;
        })}
      </>
    )}},
];

const SceneBackground: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  const entry = SCENE_MAP.find((s) => t >= s.from && t < s.to) || SCENE_MAP[SCENE_MAP.length - 1];
  const sc = entry.def;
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
  /** Entrance: 'rise' (default, the film's standard land-in) or 'pop' (the
   *  reference overshoot scale 0.6 -> 1.14 -> 1, used by the demo's cards). */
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
  const p = clamp01((t - at) / 0.28);
  if (p <= 0) return null;
  const sc = 1 + (1 - easeOutBack(p)) * 1.1;
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, opacity: p,
        transform: `rotate(-7deg) scale(${sc})`,
        background: 'rgba(0,0,0,0.3)', border: `5px solid ${color}`, color,
        fontFamily: 'Bebas Neue, sans-serif', fontSize: size, letterSpacing: 4,
        padding: '8px 26px', borderRadius: 14, whiteSpace: 'nowrap',
      }}
    >
      {text}
    </div>
  );
};

/** Rolling counters are the shared Counter component (bare) — see C1/C14/C18/C19. */

const KEYWORDS = new Set([
  'biggest', 'star', 'youtube', 'five', 'hundred', 'million', 'subscribers', 'give',
  'away', 'eye', 'surgery', 'squid', 'game', 'forbes', 'three', 'dollars', 'broke',
  'teenager', 'greenville', 'born', 'wichita', 'kansas', 'thirteen', 'mrbeast6000',
  'minecraft', 'call', 'duty', 'obsession', 'university', 'carolina', 'dropped',
  'kicked', 'counted', 'forty', 'hours', 'internet', 'looked', 'viral', 'thousand',
  'richer', 'nobody', 'bedroom', 'obsession', 'surgery', 'half',
]);

/** Word-by-word captions — MRBEAST FILM STYLE (user decision 2026-12-10, OVERRIDES the
 *  Jensen sentence-bar method for this film ONLY — do not apply to the Jensen Short):
 *  only 2–3 words on screen at a time (the words being spoken right now), NO long
 *  multi-line bottom bar, NO full sentence. The current word gets a WHITE BADGE
 *  (white background, dark text); important words are YELLOW (gold) once spoken.
 *  This leaves the screen clear so the visuals show. */
const CaptionBar: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  // Current word: t inside [start - 0.05, end + 0.25] (brief hold through short gaps).
  let idx = -1;
  for (let i = 0; i < WORDS.length; i++) {
    if (t >= WORDS[i].start - 0.05 && t < WORDS[i].end + 0.25) { idx = i; break; }
  }
  if (idx < 0) return null;
  const sent = WORDS[idx].sent;
  const inSent = WORDS.map((w, i) => ({w: w.w, start: w.start, end: w.end, i})).filter((x) => WORDS[x.i].sent === sent);
  const pos = inSent.findIndex((x) => x.i === idx);
  // Window of up to 3 words in this sentence, centred on the current word.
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

/* ---------------- Compositions (hard cuts — each branch renders only in its window) ---------------- */

/** H1a 0.00–4.70 — S1–S2: portrait rises, subscriber counter starts rolling.
 *  REFERENCE ADAPTATION: headlines are KineticType (word-by-word spring rise,
 *  gold accent words — the ypp/ftx headline pattern); the counter is the shared
 *  Counter component (bare, cubic ease-out — the reference counter formula);
 *  cards land with the reference pop overshoot; the whole scene has the
 *  references' slow Push so the hold never reads as a freeze. */
const C1: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  const bob = Math.sin(t * 1.6) * 7;
  return (
    <Push dur={4.7} amt={0.035}>
      <Pill at={0.05}>ON TOP DOCUMENTARY</Pill>
      <div style={{position: 'absolute', top: 130, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
        <KineticType words={[{text: 'THE'}, {text: 'BIGGEST', color: GOLD}, {text: 'STAR'}]} startSec={0.10} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
        <KineticType words={[{text: 'ON'}, {text: 'YOUTUBE', color: GOLD}]} startSec={0.49} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
      </div>
      <Card x={710} y={400} w={500} h={460} img="mrbeast/portrait_jimmy.webp" label="JIMMY DONALDSON" sub="MRBEAST" at={0.1} objectPosition="center 20%" goldBorder entrance="pop" />
      <div style={{position: 'absolute', top: 420, left: 80, width: 560, textAlign: 'center', ...riseStyle(frame, 0.4, 30, 0.4)}}>
        <div style={{fontFamily: 'Bebas Neue, sans-serif', fontSize: 96, color: GOLD, letterSpacing: 2, lineHeight: 1}}>
          <Counter bare to={500000000} startSec={0.1} durSec={6.96} />
        </div>
        <div style={{marginTop: 10, fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 24, letterSpacing: 3, color: TEXT}}>
          SUBSCRIBERS — AND COUNTING
        </div>
        <div style={{marginTop: 14}}><Chip size={22}>NOV 2026 · REPORTED</Chip></div>
        {/* ADVANCED 2026-12-10: milestone chips pop in step by step (VERIFIED facts —
         *  100K Jul 2016, 1M 2017, 100M Jul 2022 — FACTS.md #3/#8/#13). Each has its
         *  own SFX in the rebuilt stem. */}
        <div style={{marginTop: 10, ...riseStyle(frame, 1.5, 30, 0.4)}}><Chip size={20}>2016 · 100K SUBS</Chip></div>
        <div style={{marginTop: 8, ...riseStyle(frame, 2.2, 30, 0.4)}}><Chip size={20}>2017 · 1M SUBS</Chip></div>
        <div style={{marginTop: 8, ...riseStyle(frame, 3.2, 30, 0.4)}}><Chip size={20}>2022 · 100M SUBS</Chip></div>
      </div>
      <div style={{position: 'absolute', top: 420, right: 80, width: 560, textAlign: 'center', ...popStyle(frame, 0.6)}}>
        <div style={{transform: `translateY(${bob}px)`}}>
          <div style={{width: 150, height: 106, margin: '0 auto', background: '#FF0000', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <div style={{width: 0, height: 0, borderLeft: '44px solid #fff', borderTop: '28px solid transparent', borderBottom: '28px solid transparent', marginLeft: 12}} />
          </div>
          <div style={{marginTop: 16, fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 24, letterSpacing: 3, color: TEXT}}>
            BIGGER THAN ANY CHANNEL ON EARTH
          </div>
        </div>
      </div>
      {/* ADVANCED 2026-12-10: "#1" stamp slams onto the portrait card's corner at 2.6 s —
       *  overlapping the card edge (reference look), never on the face. Own SFX. */}
      <Stamp text="#1" x={1180} y={820} at={2.6} color={GOLD} size={76} />
    </Push>
  );
};

/** H1b 4.70–11.08 — S3 counter completes at 7.06; S4 "GIVE EVERYTHING AWAY".
 *  REFERENCE ADAPTATION (same as C1): KineticType headlines, shared Counter
 *  (bare), pop card landings, Push wrapper. */
const C2: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  return (
    <Push dur={6.38} amt={0.03} start={4.7}>
      <Pill>ON TOP DOCUMENTARY</Pill>
      {t < 7.5 ? (
        <>
          <div style={{position: 'absolute', top: 140, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
            <KineticType words={[{text: 'MORE'}, {text: 'THAN'}]} startSec={4.90} staggerSec={0.13} risePx={60} fontSize={140} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
            <KineticType words={[{text: '500,000,000', color: GOLD}]} startSec={5.16} staggerSec={0.13} risePx={60} fontSize={140} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
          </div>
          <div style={{position: 'absolute', top: 430, width: '100%', textAlign: 'center'}}>
            <div style={{fontFamily: 'Bebas Neue, sans-serif', fontSize: 150, color: '#FFFFFF', letterSpacing: 2, lineHeight: 1}}>
              <Counter bare to={500000000} startSec={0.1} durSec={6.96} />+
            </div>
            <div style={{marginTop: 16}}><Chip>SUBSCRIBERS · NOV 2026 · REPORTED</Chip></div>
          </div>
          {/* FIX 2026-12-10 (user: "Jimmy ka face kider ha"): the old 600x190 strip
           *  with objectPosition "center 18%" showed only rows 12-44% of the SQUARE
           *  1600x1600 portrait = hair + forehead, face cut off. This 600x270 card
           *  with "center 45%" shows rows ~25-70% = full face (eyes, mouth, chin).
           *  Card bottom (920) stays clear of the caption strip (~967). */}
          <Card x={660} y={650} w={600} h={270} img="mrbeast/portrait_jimmy.webp" label="JIMMY DONALDSON · MRBEAST" at={4.9} objectPosition="center 45%" entrance="pop" />
          {/* ADVANCED 2026-12-10: "RECORD" stamp slams in the instant the counter
           *  completes at 7.06 s — the counter-complete punch (reference Stamp pattern).
           *  Own SFX (confirmation chime) in the rebuilt stem. */}
          <Stamp text="RECORD" x={1420} y={500} at={7.06} color={GOLD} size={76} />
        </>
      ) : (
        <>
          {/* FIX 2026-12-10 (dead frame at 7.5s): this branch only renders from t>=7.5,
           *  but its elements used to START at 7.50/7.89/7.5/7.7, so at the 7.5 cut the
           *  frame was empty arena + caption until ~7.7. Start times are set 0.3s
           *  BEFORE the cut, so every element's entrance is already complete when the
           *  branch appears — the S4 scene lands fully formed at the cut, aligned
           *  with the slide SFX at 7.50. Same words, same relative stagger. */}
          <div style={{position: 'absolute', top: 140, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
            <KineticType words={[{text: 'HIS'}, {text: 'BUSINESS'}, {text: 'PLAN:'}]} startSec={7.20} staggerSec={0.13} risePx={60} fontSize={140} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
            <KineticType words={[{text: 'GIVE', color: GOLD}, {text: 'EVERYTHING', color: GOLD}, {text: 'AWAY', color: GOLD}]} startSec={7.59} staggerSec={0.13} risePx={60} fontSize={140} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
          </div>
          <Card x={360} y={420} w={560} h={420} img="mrbeast/cash_giveaway.webp" label="GIVE IT AWAY" sub="EVERY DOLLAR, ON CAMERA" at={7.18} entrance="pop" />
          <Card x={1000} y={420} w={560} h={420} img="mrbeast/portrait_jimmy.webp" label="JIMMY DONALDSON" sub="MRBEAST" at={7.18} objectPosition="center 18%" goldBorder entrance="pop" />
          {/* ADVANCED 2026-12-10: giveaway $ counter rolls up during S4 — VERIFIED
           *  fact: gave away $30M+ through stunts by 2024 (Britannica, FACTS.md #22).
           *  Own SFX (riser) in the rebuilt stem.
           *  LAYOUT (QC fix 2026-12-10): the first version sat at top 868 / 84px, so its
           *  bottom (952) collided with the caption strip (top ~955) — 3px gap, and the
           *  rise offset pushed it INTO the caption mid-entrance. The arena stage-floor
           *  panel starts at 880 and the cards end at 840, so the strip sits at top 848 /
           *  72px (848-920): 8px clear of the cards, 35px clear of the caption, and the
           *  20px rise never reaches the caption. */}
          <div style={{position: 'absolute', top: 848, width: '100%', textAlign: 'center', ...riseStyle(frame, 7.7, 20, 0.4)}}>
            <span style={{fontFamily: 'Bebas Neue, sans-serif', fontSize: 72, color: GOLD, letterSpacing: 2, lineHeight: 1}}>
              <Counter bare to={30000000} prefix="$" suffix="+" startSec={7.7} durSec={2.1} />
            </span>
            <span style={{fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 24, letterSpacing: 3, color: TEXT, marginLeft: 18}}>GIVEN AWAY</span>
          </div>
        </>
      )}
    </Push>
  );
};

/** H2a 11.08–14.25 — S5: eye-clinic card lands on "eye surgery". */
const C3: React.FC = () => (
  <Push dur={3.17} amt={0.03} start={11.08}>
    <Pill at={11.08}>THE CONTRADICTION</Pill>
    <div style={{position: 'absolute', top: 130, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
      <KineticType words={[{text: 'HE'}, {text: 'PAYS'}, {text: 'FOR'}]} startSec={11.20} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
      <KineticType words={[{text: '1,000', color: GOLD}, {text: "PEOPLE'S", color: GOLD}, {text: 'EYE', color: GOLD}, {text: 'SURGERY', color: GOLD}]} startSec={11.59} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
    </div>
    <Card x={200} y={400} w={720} h={440} img="mrbeast/eye_clinic.webp" label="CATARACT SURGERY" sub="1,000 PEOPLE · JAN 2023" at={11.2} goldBorder entrance="pop" />
    <Card x={1000} y={400} w={720} h={440} img="mrbeast/portrait_jimmy.webp" label="JIMMY DONALDSON" sub="PAID FOR IT ALL" at={11.6} objectPosition="center 18%" entrance="pop" />
  </Push>
);

/** H2b 14.25–19.35 — S6: Squid Game arena card lands. */
const C4: React.FC = () => {
  const frame = useCurrentFrame();
  return (
  <Push dur={5.10} amt={0.03} start={14.25}>
    <Pill>THE CONTRADICTION</Pill>
    <div style={{position: 'absolute', top: 130, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
      <KineticType words={[{text: 'HE'}, {text: 'BUILDS'}, {text: 'A'}, {text: 'REAL-LIFE'}]} startSec={14.25} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
      <KineticType words={[{text: 'SQUID', color: GOLD}, {text: 'GAME', color: GOLD}]} startSec={14.77} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
    </div>
    <Card x={140} y={400} w={820} h={460} img="mrbeast/squid_arena.webp" label="SQUID GAME IN REAL LIFE" sub="456 PLAYERS · NOV 2021" at={14.25} goldBorder entrance="pop" />
    <div style={{position: 'absolute', left: 1040, top: 400, width: 740, ...popStyle(frame, 15.6)}}>
      <div style={{background: PANEL, border: `2px solid ${CARD_BORDER}`, borderRadius: 20, padding: '36px 40px', boxSizing: 'border-box'}}>
        <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 26, letterSpacing: 3, color: GOLD}}>THE WINNER GETS</div>
        <div style={{marginTop: 12, fontFamily: 'Bebas Neue, sans-serif', fontSize: 130, color: GOLD, lineHeight: 1}}>$456,000</div>
        <div style={{marginTop: 12, fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 26, color: TEXT, lineHeight: 1.4}}>Almost half a million dollars.<br />Cost to build: about $3.5 million.</div>
      </div>
    </div>
  </Push>
  );
};

/** H2c 19.35–23.75 — S7: cash card, "HE GETS RICHER". */
const C5: React.FC = () => {
  const frame = useCurrentFrame();
  return (
  <Push dur={4.40} amt={0.03} start={19.35}>
    <Pill>THE CONTRADICTION</Pill>
    <div style={{position: 'absolute', top: 130, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
      <KineticType words={[{text: 'EVERY'}, {text: 'TIME'}, {text: 'HE'}, {text: 'GIVES'}, {text: 'IT'}, {text: 'AWAY…'}]} startSec={19.35} staggerSec={0.13} risePx={60} fontSize={140} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
      <KineticType words={[{text: 'HE', color: GOLD}, {text: 'GETS', color: GOLD}, {text: 'RICHER', color: GOLD}]} startSec={20.13} staggerSec={0.13} risePx={60} fontSize={140} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
    </div>
    <Card x={360} y={400} w={560} h={440} img="mrbeast/cash_giveaway.webp" label="GIVE IT AWAY" sub="ON CAMERA" at={19.35} entrance="pop" />
    <div style={{position: 'absolute', left: 980, top: 470, fontFamily: 'Bebas Neue, sans-serif', fontSize: 120, color: GOLD, ...popStyle(frame, 20.2)}}>→</div>
    <Card x={1060} y={400} w={560} h={440} img="mrbeast/forbes_card.webp" label="AND IT COMES BACK" sub="BIGGER EVERY TIME" at={20.2} goldBorder entrance="pop" />
  </Push>
  );
};

/** H2d 23.75–27.25 — S8: Forbes earnings card lands. */
const C6: React.FC = () => {
  const frame = useCurrentFrame();
  return (
  <Push dur={3.50} amt={0.03} start={23.75}>
    <Pill>THE CONTRADICTION</Pill>
    <div style={{position: 'absolute', top: 130, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
      <KineticType words={[{text: 'FORBES'}, {text: 'SAYS'}, {text: 'HE'}, {text: 'EARNED'}]} startSec={23.75} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
      <KineticType words={[{text: '$300', color: GOLD}, {text: 'MILLION', color: GOLD}, {text: 'IN', color: GOLD}, {text: 'ONE', color: GOLD}, {text: 'YEAR', color: GOLD}]} startSec={24.27} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
    </div>
    <Card x={280} y={400} w={680} h={440} img="mrbeast/forbes_card.webp" label="FORBES TOP CREATORS 2026" sub="$300,000,000 · MAR 2025–MAR 2026" at={23.75} goldBorder entrance="pop" />
    <div style={{position: 'absolute', left: 1040, top: 420, width: 640, ...popStyle(frame, 24.6)}}>
      <div style={{background: PANEL, border: `2px solid ${GOLD_DIM}`, borderRadius: 20, padding: '36px 40px', boxSizing: 'border-box'}}>
        <div style={{fontFamily: 'Bebas Neue, sans-serif', fontSize: 120, color: GOLD, lineHeight: 1}}>$300M</div>
        <div style={{marginTop: 14, fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 26, color: TEXT, lineHeight: 1.45}}>Forbes estimate, Top Creators 2026.<br />No. 1 — 4.6× the No. 2 creator.</div>
        <div style={{marginTop: 18}}><Chip size={22}>FORBES · JUNE 2026</Chip></div>
      </div>
    </div>
  </Push>
  );
};

/** H2e 27.25–35.64 — S9: slow pull-back to the tiny bedroom card inside the arena. */
const C7: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  // The bedroom card shrinks as the VO reaches "for nobody" — the contrast is the point.
  const shrink = 1 - 0.25 * easeOutCubic(clamp01((t - 33.0) / 2.6));
  return (
    <Push dur={8.39} amt={0.03} start={27.25}>
      <Pill>THE CONTRADICTION</Pill>
      <div style={{position: 'absolute', top: 130, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
        <KineticType words={[{text: 'IT'}, {text: 'ALL'}, {text: 'STARTED'}, {text: 'WITH'}]} startSec={27.25} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
        <KineticType words={[{text: 'A', color: GOLD}, {text: 'BROKE', color: GOLD}, {text: 'TEENAGER', color: GOLD}]} startSec={27.77} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
      </div>
      <div style={{position: 'absolute', left: 660, top: 380, width: 600, height: 420, transform: `scale(${shrink})`, transformOrigin: 'center center'}}>
        <Card x={0} y={0} w={600} h={420} img="mrbeast/bedroom_interior.webp" label="A SMALL-TOWN BEDROOM" sub="GREENVILLE, NORTH CAROLINA" at={27.25} goldBorder entrance="pop" />
      </div>
      <div style={{position: 'absolute', top: 820, width: '100%', display: 'flex', justifyContent: 'center', ...useLand(33.5, 0.4, 30)}}>
        <Chip>COUNTING TO ONE HUNDRED THOUSAND — FOR NOBODY</Chip>
      </div>
    </Push>
  );
};

/** 1Aa 35.64–42.05 — S10: born Wichita; map card, route draws itself. */
const C8: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  const arcP = easeOutCubic(clamp01((t - 35.65) / 2.8));
  return (
    <Push dur={6.41} amt={0.03} start={35.64}>
      <Pill at={35.64}>CHAPTER 1 — THE BEDROOM</Pill>
      <div style={{position: 'absolute', top: 130, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
        <KineticType words={[{text: 'BORN'}, {text: 'MAY'}, {text: '7,'}, {text: '1998'}]} startSec={35.65} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
        <KineticType words={[{text: 'WICHITA,', color: GOLD}, {text: 'KANSAS', color: GOLD}]} startSec={36.17} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
      </div>
      <Card x={240} y={400} w={700} h={440} img="mrbeast/map_route.webp" label="WICHITA → GREENVILLE" sub="BORN IN KANSAS · RAISED IN N.C." at={35.65} objectPosition="center center" entrance="pop" />
      <svg style={{position: 'absolute', left: 240, top: 400, width: 700, height: 440, pointerEvents: 'none'}} viewBox="0 0 700 440">
        <path
          d="M 150 300 C 300 220, 450 200, 560 140"
          fill="none" stroke={GOLD} strokeWidth={7} strokeDasharray="16 12"
          strokeDashoffset={520 * (1 - arcP)} opacity={arcP}
        />
        <circle cx={150} cy={300} r={12} fill={GOLD} opacity={arcP} />
        <circle cx={560} cy={140} r={12} fill={RED} opacity={arcP} />
      </svg>
      <div style={{position: 'absolute', left: 1020, top: 400, width: 660, ...popStyle(frame, 37.0)}}>
        <div style={{background: PANEL, border: `2px solid ${CARD_BORDER}`, borderRadius: 20, padding: '36px 40px', boxSizing: 'border-box'}}>
          <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 26, letterSpacing: 3, color: GOLD}}>JAMES STEPHEN DONALDSON</div>
          <div style={{marginTop: 14, fontFamily: 'Bebas Neue, sans-serif', fontSize: 96, color: TEXT, lineHeight: 1}}>GREENVILLE, NC</div>
          <div style={{marginTop: 12, fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 26, color: TEXT, lineHeight: 1.45}}>A town nobody outside America<br />had ever heard of.</div>
        </div>
      </div>
    </Push>
  );
};

/** 1Ab 42.05–48.25 — S11: push into the bedroom. */
const C9: React.FC = () => (
  <Push dur={6.20} amt={0.03} start={42.05}>
    <Pill>CHAPTER 1 — THE BEDROOM</Pill>
    <div style={{position: 'absolute', top: 130, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
      <KineticType words={[{text: 'HE'}, {text: 'GREW'}, {text: 'UP'}, {text: 'IN'}]} startSec={42.05} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
      <KineticType words={[{text: 'GREENVILLE', color: GOLD}]} startSec={42.57} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
    </div>
    <Card x={460} y={370} w={1000} h={430} img="mrbeast/bedroom_interior.webp" label="THE BEDROOM" sub="GREENVILLE, NORTH CAROLINA" at={42.05} objectPosition="center center" goldBorder entrance="pop" />
    <div style={{position: 'absolute', top: 820, width: '100%', display: 'flex', justifyContent: 'center', ...useLand(44.5, 0.4, 30)}}>
      <Chip>A TOWN NOBODY OUTSIDE AMERICA HAD EVER HEARD OF</Chip>
    </div>
  </Push>
);

/** 1Ac 48.25–56.76 — S12: the laptop glows; MrBeast6000 channel card (native). */
const C10: React.FC = () => {
  const frame = useCurrentFrame();
  return (
  <Push dur={8.51} amt={0.03} start={48.25}>
    <Pill>CHAPTER 1 — THE BEDROOM</Pill>
    <div style={{position: 'absolute', top: 130, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
      <KineticType words={[{text: 'AT'}, {text: 'THIRTEEN,'}, {text: 'ON'}, {text: 'A'}, {text: 'SECOND-HAND'}, {text: 'LAPTOP'}]} startSec={48.25} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
      <KineticType words={[{text: 'HE', color: GOLD}, {text: 'STARTED', color: GOLD}, {text: 'A', color: GOLD}, {text: 'CHANNEL', color: GOLD}]} startSec={49.03} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
    </div>
    <div style={{position: 'absolute', left: 460, top: 390, width: 1000, height: 420, background: PANEL, border: `2px solid ${GOLD_DIM}`, borderRadius: 20, boxShadow: '0 24px 60px rgba(0,0,0,0.55)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', ...popStyle(frame, 48.25)}}>
      <div style={{width: 110, height: 78, background: '#FF0000', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <div style={{width: 0, height: 0, borderLeft: '32px solid #fff', borderTop: '20px solid transparent', borderBottom: '20px solid transparent', marginLeft: 8}} />
      </div>
      <div style={{marginTop: 22, fontFamily: 'Bebas Neue, sans-serif', fontSize: 120, color: TEXT, letterSpacing: 3, lineHeight: 1}}>MrBeast6000</div>
      <div style={{marginTop: 14, fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 26, letterSpacing: 2, color: GOLD}}>YOUTUBE CHANNEL · STARTED FEBRUARY 2012</div>
    </div>
    <Stamp text="AGE 13" x={1420} y={360} at={wordStart('thirteen', 12)} color={GOLD} size={72} />
    <div style={{position: 'absolute', top: 830, width: '100%', display: 'flex', justifyContent: 'center', gap: 18, ...useLand(52.8, 0.4, 30)}}>
      <Chip>SECOND-HAND LAPTOP</Chip>
      <Chip>HIS BEDROOM</Chip>
    </div>
  </Push>
  );
};

/** 1Ba 56.76–60.65 — S13–S14: five years, almost nobody watched; calendar flips 2012 → 2016. */
const C11: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  const year = Math.min(2016, 2012 + Math.floor((t - 56.85) / 0.95));
  return (
    <Push dur={3.89} amt={0.03} start={56.76}>
      <Pill>CHAPTER 1 — THE BEDROOM</Pill>
      <div style={{position: 'absolute', top: 130, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
        <KineticType words={[{text: 'FOR'}, {text: 'FIVE'}, {text: 'YEARS,'}]} startSec={56.85} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
        <KineticType words={[{text: 'ALMOST', color: GOLD}, {text: 'NOBODY', color: GOLD}, {text: 'WATCHED', color: GOLD}]} startSec={57.24} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
      </div>
      <div style={{position: 'absolute', left: 610, top: 420, width: 700, background: PANEL, border: `2px solid ${CARD_BORDER}`, borderRadius: 24, padding: '36px 40px', boxSizing: 'border-box', boxShadow: '0 24px 60px rgba(0,0,0,0.55)', textAlign: 'center', ...popStyle(frame, 56.85)}}>
        <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 26, letterSpacing: 3, color: GOLD}}>THE YEARS PASS</div>
        <div style={{marginTop: 10, fontFamily: 'Bebas Neue, sans-serif', fontSize: 150, color: '#FFFFFF', lineHeight: 1}}>2012 → {year}</div>
        <div style={{marginTop: 12, fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 26, color: TEXT}}>GAMING VIDEOS · EVERY WEEK · NOBODY WATCHING</div>
      </div>
    </Push>
  );
};

/** 1Bb 60.65–69.60 — S15–S18: Minecraft + Call of Duty cards land on their words. */
const C12: React.FC = () => (
  <Push dur={8.95} amt={0.03} start={60.65}>
    <Pill>CHAPTER 1 — THE BEDROOM</Pill>
    <div style={{position: 'absolute', top: 130, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
      <KineticType words={[{text: 'GAMING'}, {text: 'VIDEOS.'}]} startSec={60.85} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
      <KineticType words={[{text: 'AND', color: GOLD}, {text: 'ONE', color: GOLD}, {text: 'OBSESSION', color: GOLD}]} startSec={61.11} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
    </div>
    <Card x={240} y={400} w={680} h={440} img="mrbeast/minecraft_scene.webp" label="MINECRAFT" sub="LET'S PLAYS" at={wordStart('Minecraft.', 15)} entrance="pop" />
    <Card x={1000} y={400} w={680} h={440} img="mrbeast/cod_scene.webp" label="CALL OF DUTY" sub="LET'S PLAYS" at={wordStart('Call', 16)} entrance="pop" />
    <div style={{position: 'absolute', top: 880, width: '100%', display: 'flex', justifyContent: 'center', gap: 18, ...useLand(66.5, 0.4, 30)}}>
      <Chip>GUESSING OTHER YOUTUBERS' WEALTH</Chip>
      <Chip>STUDIED YOUTUBE LIKE AN EXAM</Chip>
    </div>
  </Push>
);

/** 1Bc 69.60–74.05 — S19–S20: "obsession" stamp, "get a life". */
const C13: React.FC = () => (
  <Push dur={4.45} amt={0.03} start={69.60}>
    <Pill>CHAPTER 1 — THE BEDROOM</Pill>
    <div style={{position: 'absolute', top: 150, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
      <KineticType words={[{text: 'HE'}, {text: 'CALLED'}, {text: 'IT'}]} startSec={70.05} staggerSec={0.13} risePx={60} fontSize={140} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
      <KineticType words={[{text: 'AN', color: GOLD}, {text: 'OBSESSION', color: GOLD}]} startSec={70.44} staggerSec={0.13} risePx={60} fontSize={140} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
    </div>
    <Stamp text="OBSESSION" x={700} y={480} at={wordStart('obsession.', 19)} color={RED} size={110} />
    <div style={{position: 'absolute', top: 700, width: '100%', display: 'flex', justifyContent: 'center', ...useLand(71.9, 0.4, 30)}}>
      <Chip size={30}>HIS FRIENDS TOLD HIM TO GET A LIFE</Chip>
    </div>
  </Push>
);

/** 1Bd 74.05–81.90 — S21–S22: counter climbs to 100,000 — JULY 2016. */
const C14: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Push dur={7.85} amt={0.03} start={74.05}>
      <Pill>CHAPTER 1 — THE BEDROOM</Pill>
      <div style={{position: 'absolute', top: 130, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
        <KineticType words={[{text: 'BY'}, {text: 'THE'}, {text: 'SUMMER'}, {text: 'OF'}, {text: '2016'}]} startSec={74.05} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
        <KineticType words={[{text: 'FOUR', color: GOLD}, {text: 'YEARS', color: GOLD}, {text: 'OF', color: GOLD}, {text: 'TRYING', color: GOLD}]} startSec={74.70} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
      </div>
      <div style={{position: 'absolute', top: 400, width: '100%', textAlign: 'center', ...popStyle(frame, 74.05)}}>
        <div style={{fontFamily: 'Bebas Neue, sans-serif', fontSize: 190, color: GOLD, letterSpacing: 2, lineHeight: 1}}>
          <Counter bare to={100000} startSec={74.05} durSec={5.5} />
        </div>
        <div style={{marginTop: 12, fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 28, letterSpacing: 4, color: TEXT}}>
          SUBSCRIBERS — JULY 2016
        </div>
        <div style={{marginTop: 16}}><Chip>MOST PEOPLE WOULD HAVE QUIT</Chip></div>
      </div>
    </Push>
  );
};

/** 1Be 81.90–87.55 — S23: East Carolina University; dropout stamp. */
const C15: React.FC = () => {
  const frame = useCurrentFrame();
  return (
  <Push dur={5.65} amt={0.03} start={81.90}>
    <Pill>CHAPTER 1 — THE BEDROOM</Pill>
    <div style={{position: 'absolute', top: 130, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
      <KineticType words={[{text: 'HE'}, {text: 'ENROLLED'}, {text: 'AT'}]} startSec={81.90} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
      <KineticType words={[{text: 'EAST', color: GOLD}, {text: 'CAROLINA', color: GOLD}, {text: 'UNIVERSITY', color: GOLD}]} startSec={82.29} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
    </div>
    <Card x={240} y={400} w={700} h={440} img="mrbeast/ecu_campus.webp" label="EAST CAROLINA UNIVERSITY" sub="FALL 2016 · GREENVILLE, NC" at={81.9} entrance="pop" />
    <Stamp text="DROPPED OUT — 2 WEEKS" x={1020} y={480} at={wordStart('dropped', 23)} color={RED} size={72} />
    <div style={{position: 'absolute', left: 1020, top: 640, width: 660, ...popStyle(frame, 84.5)}}>
      <div style={{background: PANEL, border: `2px solid ${CARD_BORDER}`, borderRadius: 20, padding: '28px 32px', boxSizing: 'border-box'}}>
        <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 26, color: TEXT, lineHeight: 1.45}}>He graduated high school. He enrolled<br />because his mother asked him to.<br />Then he quit — after two weeks.</div>
      </div>
    </div>
  </Push>
  );
};

/** 1Bf-a 87.55–92.10 — S24: the car, editing in the parking lot; native timeline strip. */
const C16: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  const clips = [0, 1, 2, 3, 4, 5, 6, 7];
  return (
    <Push dur={4.55} amt={0.03} start={87.55}>
      <Pill>CHAPTER 1 — THE BEDROOM</Pill>
      <div style={{position: 'absolute', top: 130, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
        <KineticType words={[{text: 'HE'}, {text: 'SPENT'}, {text: 'CLASS'}, {text: 'TIME'}]} startSec={87.55} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
        <KineticType words={[{text: 'SITTING', color: GOLD}, {text: 'IN', color: GOLD}, {text: 'HIS', color: GOLD}, {text: 'CAR,', color: GOLD}, {text: 'EDITING', color: GOLD}]} startSec={88.07} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
      </div>
      <Card x={360} y={380} w={1200} h={380} img="mrbeast/car_editing.webp" label="THE CAR · UNIVERSITY PARKING LOT" sub="EDITING VIDEOS INSTEAD OF CLASS" at={87.55} objectPosition="center center" goldBorder entrance="pop" />
      <div style={{position: 'absolute', left: 360, top: 790, width: 1200, height: 80, background: '#0A0F1A', border: `2px solid ${CARD_BORDER}`, borderRadius: 14, padding: '12px 16px', boxSizing: 'border-box', display: 'flex', gap: 10, ...popStyle(frame, 88.6)}}>
        {clips.map((c) => {
          const on = t >= 88.6 + c * 0.35;
          return (
            <div key={c} style={{flex: 1, borderRadius: 8, background: on ? GOLD : 'rgba(245,197,24,0.18)', border: `2px solid ${on ? GOLD : 'rgba(126,156,205,0.3)'}`, opacity: on ? 1 : 0.5, transition: 'none'}} />
          );
        })}
      </div>
    </Push>
  );
};

/** 1Bf-b 92.10–99.04 — S25–S27: the door closes; KICKED OUT; no money, no safety net. */
const C17: React.FC = () => (
  <Push dur={6.94} amt={0.03} start={92.10}>
    <Pill>CHAPTER 1 — THE BEDROOM</Pill>
    <div style={{position: 'absolute', top: 130, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
      <KineticType words={[{text: 'WHEN'}, {text: 'HE'}, {text: 'QUIT,'}]} startSec={92.10} staggerSec={0.13} risePx={60} fontSize={140} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
      <KineticType words={[{text: 'HIS', color: GOLD}, {text: 'MOTHER', color: GOLD}, {text: 'KICKED', color: GOLD}, {text: 'HIM', color: GOLD}, {text: 'OUT', color: GOLD}]} startSec={92.49} staggerSec={0.13} risePx={60} fontSize={140} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
    </div>
    <Stamp text="KICKED OUT" x={700} y={460} at={wordStart('kicked', 25)} color={RED} size={110} />
    <div style={{position: 'absolute', top: 680, width: '100%', display: 'flex', justifyContent: 'center', gap: 18, ...useLand(96.45, 0.4, 30)}}>
      <Chip size={30}>NO MONEY</Chip>
      <Chip size={30}>NO SAFETY NET</Chip>
    </div>
  </Push>
);

/** 1Ca 99.04–108.65 — S28–S30: the counting room; giant counter starts on "counted". */
const C18: React.FC = () => {
  const frame = useCurrentFrame();
  const countStart = wordStart('counted', 28);
  return (
    <Push dur={9.61} amt={0.03} start={99.04}>
      <Pill at={99.04}>CHAPTER 1 — THE COUNT</Pill>
      <div style={{position: 'absolute', top: 130, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
        <KineticType words={[{text: 'THEN,'}, {text: 'IN'}, {text: 'JANUARY'}, {text: '2017,'}]} startSec={99.10} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
        <KineticType words={[{text: 'HE', color: GOLD}, {text: 'SAT', color: GOLD}, {text: 'DOWN', color: GOLD}, {text: '—', color: GOLD}, {text: 'AND', color: GOLD}, {text: 'COUNTED', color: GOLD}]} startSec={99.62} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
      </div>
      <div style={{position: 'absolute', top: 420, width: '100%', textAlign: 'center', ...popStyle(frame, 99.1)}}>
        <div style={{fontFamily: 'Bebas Neue, sans-serif', fontSize: 200, color: GOLD, letterSpacing: 2, lineHeight: 1}}>
          <Counter bare to={100000} startSec={countStart} durSec={11.58} />
        </div>
        <div style={{marginTop: 12, fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 28, letterSpacing: 4, color: TEXT}}>
          OUT LOUD · ONE NUMBER AT A TIME
        </div>
      </div>
    </Push>
  );
};

/** 1Cb 108.65–114.90 — S31–S34: the clock spins past 40+ hours; voice breaks, eyes close. */
const C19: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  const countStart = wordStart('counted', 28);
  // Stylised fast-spinning clock hand: one revolution per 1.6 s.
  const handDeg = ((t - 108.65) / 1.6) * 360;
  return (
    <Push dur={6.25} amt={0.03} start={108.65}>
      <Pill>CHAPTER 1 — THE COUNT</Pill>
      <div style={{position: 'absolute', top: 130, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
        <KineticType words={[{text: 'IT'}, {text: 'TOOK'}, {text: 'HIM'}]} startSec={108.65} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
        <KineticType words={[{text: 'MORE', color: GOLD}, {text: 'THAN', color: GOLD}, {text: 'FORTY', color: GOLD}, {text: 'HOURS', color: GOLD}]} startSec={109.04} staggerSec={0.13} risePx={60} fontSize={132} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
      </div>
      <div style={{position: 'absolute', left: 240, top: 400, width: 420, height: 420, borderRadius: 20, overflow: 'hidden', border: `2px solid ${CARD_BORDER}`, boxShadow: '0 24px 60px rgba(0,0,0,0.55)', background: PANEL, ...popStyle(frame, 108.65)}}>
        <Img src={staticFile('mrbeast/clock.webp')} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center center'}} />
        <div style={{position: 'absolute', left: '50%', top: '50%', width: 6, height: 150, background: GOLD, transformOrigin: '50% 0%', transform: `translate(-50%, 0) rotate(${handDeg}deg)`, borderRadius: 3, boxShadow: '0 0 12px rgba(245,197,24,0.8)'}} />
        <div style={{position: 'absolute', left: '50%', top: '50%', width: 18, height: 18, background: GOLD, borderRadius: '50%', transform: 'translate(-50%, -50%)'}} />
      </div>
      <div style={{position: 'absolute', left: 740, top: 400, width: 940, ...popStyle(frame, 109.5)}}>
        <div style={{background: PANEL, border: `2px solid ${GOLD_DIM}`, borderRadius: 20, padding: '36px 40px', boxSizing: 'border-box'}}>
          <div style={{fontFamily: 'Bebas Neue, sans-serif', fontSize: 110, color: GOLD, lineHeight: 1}}>40+ HOURS</div>
          <div style={{marginTop: 14, fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 28, color: TEXT, lineHeight: 1.45}}>His voice broke. His eyes closed.<br />He kept going.</div>
        </div>
        <div style={{marginTop: 24, textAlign: 'center'}}>
          <div style={{fontFamily: 'Bebas Neue, sans-serif', fontSize: 120, color: '#FFFFFF', letterSpacing: 2, lineHeight: 1}}><Counter bare to={100000} startSec={countStart} durSec={11.58} /></div>
        </div>
      </div>
    </Push>
  );
};

/** 1Cc 114.90–123.00 — S35–S36: the counter hits 100,000; the viral spike shoots up.
 *  CHART DOT = LINE TIP (skill global fix): the dot rides exactly on the line's
 *  drawing tip — same progress parameter, interpolated along the polyline. */
const CHART_PTS: [number, number][] = [
  [40, 360], [300, 340], [520, 320], [760, 280], [980, 190], [1150, 90], [1300, 40], [1400, 10],
];
const CHART_LEN = CHART_PTS.slice(1).reduce((acc, p, i) => {
  const [x0, y0] = CHART_PTS[i];
  return acc + Math.hypot(p[0] - x0, p[1] - y0);
}, 0);
const chartPointAt = (p: number): [number, number] => {
  const target = p * CHART_LEN;
  let acc = 0;
  for (let i = 1; i < CHART_PTS.length; i++) {
    const [x0, y0] = CHART_PTS[i - 1];
    const [x1, y1] = CHART_PTS[i];
    const seg = Math.hypot(x1 - x0, y1 - y0);
    if (acc + seg >= target) {
      const q = seg === 0 ? 0 : (target - acc) / seg;
      return [x0 + (x1 - x0) * q, y0 + (y1 - y0) * q];
    }
    acc += seg;
  }
  return CHART_PTS[CHART_PTS.length - 1];
};

const C20: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  const drawP = easeOutCubic(clamp01((t - 114.9) / 4.5));
  const [dotX, dotY] = chartPointAt(drawP);
  return (
    <Push dur={8.10} amt={0.03} start={114.90}>
      <Pill>CHAPTER 1 — THE COUNT</Pill>
      <div style={{position: 'absolute', top: 130, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
        <KineticType words={[{text: 'AND'}, {text: 'THE'}, {text: 'INTERNET'}]} startSec={114.90} staggerSec={0.13} risePx={60} fontSize={140} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
        <KineticType words={[{text: 'FINALLY', color: GOLD}, {text: 'LOOKED', color: GOLD}]} startSec={115.29} staggerSec={0.13} risePx={60} fontSize={140} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
      </div>
      <div style={{position: 'absolute', left: 240, top: 390, width: 1440, height: 400, background: PANEL, border: `2px solid ${GOLD_DIM}`, borderRadius: 20, boxShadow: '0 24px 60px rgba(0,0,0,0.55)', overflow: 'hidden', ...popStyle(frame, 114.9)}}>
        <svg style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} viewBox="0 0 1440 400">
          <path d="M 40 360 L 300 340 L 520 320 L 760 280 L 980 190 L 1150 90 L 1300 40 L 1400 10"
            fill="none" stroke={GOLD} strokeWidth={10} strokeLinecap="round"
            strokeDasharray={CHART_LEN} strokeDashoffset={CHART_LEN * (1 - drawP)} />
          <path d="M 40 360 L 300 340 L 520 320 L 760 280 L 980 190 L 1150 90 L 1300 40 L 1400 10 L 1400 400 L 40 400 Z"
            fill="rgba(245,197,24,0.12)" opacity={drawP} />
          <circle cx={dotX} cy={dotY} r={14} fill={GOLD} opacity={drawP > 0 ? 1 : 0} />
        </svg>
        <div style={{position: 'absolute', left: 30, top: 24, fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 26, letterSpacing: 3, color: GOLD}}>THE COUNTING VIDEO TAKES OFF</div>
        <div style={{position: 'absolute', right: 30, bottom: 20, fontFamily: 'Bebas Neue, sans-serif', fontSize: 96, color: '#FFFFFF', lineHeight: 1}}>100,000</div>
      </div>
      <div style={{position: 'absolute', top: 820, width: '100%', display: 'flex', justifyContent: 'center', ...useLand(117.4, 0.4, 30)}}>
        <Chip>THE FIRST TIME THE WORLD NOTICED A KID FROM GREENVILLE</Chip>
      </div>
    </Push>
  );
};

/** 1Cd 123.00–127.10 — S37 + end plate: everything after this starts here. */
const C21: React.FC = () => {
  const frame = useCurrentFrame();
  return (
  <Push dur={4.10} amt={0.03} start={123.0}>
    <Pill at={123.0}>ON TOP DOCUMENTARY</Pill>
    <div style={{position: 'absolute', top: 200, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
      <KineticType words={[{text: 'EVERYTHING'}, {text: 'AFTER'}, {text: 'THIS'}]} startSec={123.75} staggerSec={0.13} risePx={60} fontSize={140} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
      <KineticType words={[{text: 'STARTS', color: GOLD}, {text: 'HERE', color: GOLD}]} startSec={124.14} staggerSec={0.13} risePx={60} fontSize={140} letterSpacing={2} lineHeight={0.98} style={{textAlign: 'center'}} />
    </div>
    <div style={{position: 'absolute', top: 560, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, ...popStyle(frame, 124.6)}}>
      <Chip size={30}>CHAPTER 2 — THE LOOP · COMING NEXT</Chip>
      <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 26, letterSpacing: 2, color: TEXT}}>
        HOW GIVING IT ALL AWAY BUILT AN EMPIRE
      </div>
    </div>
  </Push>
  );
};

export const MrBeastPart1: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  return (
    <AbsoluteFill style={{background: BG, fontFamily: 'Inter, sans-serif'}}>
      <SceneBackground />
      {t < 4.7 ? <C1 /> :
       t < 11.08 ? <C2 /> :
       t < 14.25 ? <C3 /> :
       t < 19.35 ? <C4 /> :
       t < 23.75 ? <C5 /> :
       t < 27.25 ? <C6 /> :
       t < 35.64 ? <C7 /> :
       t < 42.05 ? <C8 /> :
       t < 48.25 ? <C9 /> :
       t < 56.76 ? <C10 /> :
       t < 60.65 ? <C11 /> :
       t < 69.6 ? <C12 /> :
       t < 74.05 ? <C13 /> :
       t < 81.9 ? <C14 /> :
       t < 87.55 ? <C15 /> :
       t < 92.1 ? <C16 /> :
       t < 99.04 ? <C17 /> :
       t < 108.65 ? <C18 /> :
       t < 114.9 ? <C19 /> :
       t < 123.0 ? <C20 /> : <C21 />}
      <CaptionBar />
    </AbsoluteFill>
  );
};

