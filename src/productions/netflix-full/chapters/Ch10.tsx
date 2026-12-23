import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {EASE, easeOutBack, easeOutCubic, lerp, prog} from '../../../components/lib';
import {C, BEBAS, INTER} from '../theme';

// CH 10 — ONE DAY, THE WHOLE WORLD (local 0–29.24). Port of the givemotion
// partD #ch10 timeline, beat-for-beat at the film's local times.
// Map approach: SVG dot-grid world (PORT_SPEC fallback). DeckMap is a
// full-frame deck.gl hero with its own camera/labels and cannot reproduce the
// reference's 1200x560 dot field at (360,225) with w1/w2/w3 wave lighting and
// in-SVG expansion arcs; the dot-grid is deterministic (dots generated from
// fixed continent ellipses on a fixed grid) and matches the shipped film.

const useT = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {frame, fps, t: frame / fps};
};
const spring01 = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : easeOutBack(x, 2));

// ---- deterministic dot-grid world: continent ellipses on a 25px grid ----
const ELLIPSES: Array<[number, number, number, number]> = [
  // [cx, cy, rx, ry] in the 1200x560 map space
  [95, 75, 62, 42], // Alaska
  [205, 145, 155, 92], // North America
  [255, 235, 62, 55], // Central America
  [330, 365, 72, 112], // South America
  [580, 128, 82, 56], // Europe
  [605, 285, 98, 122], // Africa
  [855, 148, 225, 102], // Asia
  [875, 295, 58, 68], // India
  [955, 330, 70, 42], // SE Asia
  [975, 385, 95, 24], // Indonesia
  [1025, 425, 82, 50], // Australia
  [1085, 95, 60, 45], // Siberia east
];
type Dot = {x: number; y: number; wave: number; seed: number};
const DOTS: Dot[] = (() => {
  const out: Dot[] = [];
  let i = 0;
  for (let y = 32; y <= 540; y += 25) {
    for (let x = 35; x <= 1180; x += 20) {
      const inside = ELLIPSES.some(([cx, cy, rx, ry]) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1);
      if (!inside) continue;
      out.push({x, y, wave: x < 400 ? 0 : x < 800 ? 1 : 2, seed: i++});
    }
  }
  return out;
})();
const WAVE_START = [6.1, 7.6, 9.1];

const WorldMap: React.FC = () => {
  const {t, frame} = useT();
  const mapIn = lerp(frame, [174, 207], [0, 1], EASE.expoOut);
  const mapScale = 0.96 + 0.04 * prog(t, 5.8, 1.1);
  let dim = 1;
  if (t >= 6.6 && t < 18.6) dim = lerp(frame, [198, 216], [1, 0.5], EASE.sineInOut);
  else if (t >= 18.6) dim = lerp(frame, [558, 576], [0.5, 1], EASE.sineInOut);
  const mapOp = mapIn * dim;
  // arcs (draw) + landing pulses, V3 expansion beats
  const arc = (start: number) => prog(t, start, 0.6);
  const pulse = (start: number, cx: number, cy: number) => {
    const p = prog(t, start, 0.8);
    if (p <= 0 || p >= 1) return null;
    return <circle cx={cx} cy={cy} r={10 + 18 * p} fill="none" stroke={C.amber} strokeWidth={3} opacity={0.9 * (1 - p)} />;
  };
  return (
    <div style={{position: 'absolute', left: 360, top: 225, width: 1200, opacity: mapOp, transform: `scale(${mapScale})`}}>
      <svg viewBox="0 0 1200 560" width={1200} height={560}>
        {DOTS.map((d, i) => {
          const start = WAVE_START[d.wave] + (d.seed % 90) * 0.004;
          const lit = prog(t, start, 0.4);
          const flick = lit >= 1 ? 0.88 + 0.12 * Math.sin(frame / 41 + d.seed * 1.7) : 1;
          return (
            <circle key={i} cx={d.x} cy={d.y} r={5.5} fill={C.red}
              opacity={(0.13 + 0.87 * lit) * flick} />
          );
        })}
        {/* expansion arcs USA -> cities */}
        <path d="M210,180 Q560,60 880,265" fill="none" stroke={C.amber} strokeWidth={3.5} strokeLinecap="round"
          pathLength={1} strokeDasharray={1} strokeDashoffset={1 - arc(18.7)} opacity={0.85} />
        <path d="M210,180 Q240,330 330,440" fill="none" stroke={C.amber} strokeWidth={3.5} strokeLinecap="round"
          pathLength={1} strokeDasharray={1} strokeDashoffset={1 - arc(20.7)} opacity={0.85} />
        <path d="M210,180 Q470,140 700,300" fill="none" stroke={C.amber} strokeWidth={3.5} strokeLinecap="round"
          pathLength={1} strokeDasharray={1} strokeDashoffset={1 - arc(22.7)} opacity={0.85} />
        <path d="M210,180 Q385,60 560,150" fill="none" stroke={C.amber} strokeWidth={3.5} strokeLinecap="round"
          pathLength={1} strokeDasharray={1} strokeDashoffset={1 - arc(24.7)} opacity={0.85} />
        {pulse(19.3, 880, 265)}
        {pulse(21.3, 330, 440)}
        {pulse(23.3, 700, 300)}
        {pulse(25.3, 560, 150)}
      </svg>
    </div>
  );
};

const CityTag: React.FC<{label: string; left: number; top: number; atSec: number}> = ({label, left, top, atSec}) => {
  const {frame, fps, t} = useT();
  if (t < atSec) return null;
  const p = spring01((frame - atSec * fps) / (0.3 * fps));
  const out = lerp(frame, [(atSec + 1.7) * fps, (atSec + 2.0) * fps], [1, 0], EASE.power2In);
  const breathe = 1 + 0.015 * Math.sin((t - atSec) * 2.4);
  return (
    <div style={{position: 'absolute', left, top, padding: '14px 30px', borderRadius: 14,
      background: 'rgba(17,26,44,.92)', border: `2px solid ${C.amber}`, fontFamily: INTER,
      fontSize: 42, fontWeight: 900, letterSpacing: '0.12em', color: C.amber,
      boxShadow: '0 16px 40px rgba(0,0,0,.45)', opacity: out,
      transform: `scale(${(1.6 - 0.6 * p) * breathe})`}}>
      {label}
    </div>
  );
};

export const Ch10: React.FC = () => {
  const {frame, fps, t} = useT();

  // kicker chars (1.6, stagger .03) — exit with the button at 6.35
  const kickExit = lerp(frame, [191, 206], [1, 0], EASE.power2In);
  const kickScale = 1 + 0.25 * prog(t, 6.35, 0.5);
  const kicker = 'LAS VEGAS · JANUARY 6 · 2016';

  // big red button: in 2.2 (back.out), breathe-presses 3.0–5.0, THE press 5.5
  const btnIn = spring01((frame - 2.2 * fps) / (0.55 * fps));
  const btnExit = lerp(frame, [191, 206], [1, 0], EASE.power2In);
  let coreScale = 1;
  if (t >= 3.0 && t <= 5.0) coreScale = 1 - 0.07 * Math.abs(Math.sin(prog(t, 3.0, 2.0) * Math.PI * 2));
  if (t >= 5.5 && t < 5.62) coreScale = 1 - 0.16 * prog(t, 5.5, 0.12);
  else if (t >= 5.62) coreScale = 1 - 0.16 * (1 - spring01((t - 5.62) / 0.3));
  const btnGlow = 0.75 + 0.25 * Math.sin(t * 2.2);
  const ring = (start: number, max: number) => {
    const p = prog(t, start, start === 5.58 ? 0.85 : 1.0);
    return {opacity: p <= 0 || p >= 1 ? 0 : 0.9 * (1 - p), transform: `scale(${0.8 + (max - 0.8) * p})`};
  };

  // counter box: in 6.6, out 18.5. Two count events (reference onFrame):
  // 0→130+ over 6.8–11.6 ("ONE DAY"), then 130→190+ over 13.4–17.6 ("TOTAL").
  const cntIn = lerp(frame, [198, 213], [0, 1], EASE.expoOut);
  const cntY = 40 * (1 - cntIn);
  const cntOut = lerp(frame, [555, 567], [1, 0], EASE.power2In);
  const cntVal = t < 13.2
    ? easeOutCubic(prog(t, 6.8, 4.8)) * 130
    : 130 + 60 * easeOutCubic(prog(t, 13.4, 4.2));
  const cntBreathe = t > 17.6 ? 1 + 0.012 * Math.sin((t - 17.6) * 2.0) : 1;

  // closing kinetic line 27.3, stagger .08
  const word = (base: number, i: number, text: string, color?: string) => {
    const p = lerp(frame, [(base + i * 0.08) * fps, (base + i * 0.08 + 0.42) * fps], [0, 1], EASE.expoOut);
    return (
      <span key={i} style={{display: 'inline-block', opacity: p, transform: `translateY(${48 * (1 - p)}px)`,
        color, filter: `blur(${8 * (1 - p)}px)`}}>{text}</span>
    );
  };

  return (
    <>
      {/* kicker */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 84, textAlign: 'center', fontFamily: INTER,
        fontSize: 50, fontWeight: 800, letterSpacing: '0.34em', color: C.ink,
        opacity: kickExit, transform: `scale(${kickScale})`}}>
        {kicker.split('').map((ch, i) => {
          const p = lerp(frame, [(1.6 + i * 0.03) * fps, (1.6 + i * 0.03 + 0.55) * fps], [0, 1], EASE.expoOut);
          return (
            <span key={i} style={{display: 'inline-block', opacity: p,
              transform: `translateY(${60 * (1 - p)}px)`, filter: `blur(${10 * (1 - p)}px)`}}>
              {ch === ' ' ? ' ' : ch}
            </span>
          );
        })}
      </div>

      {/* the big red button */}
      <div style={{position: 'absolute', left: 810, top: 330, width: 300, height: 300,
        opacity: btnIn * btnExit, transform: `scale(${(0.7 + 0.3 * btnIn) * (1 + 0.25 * prog(t, 6.35, 0.5))})`}}>
        <div style={{position: 'absolute', inset: 0, borderRadius: '50%',
          background: 'radial-gradient(circle at 36% 30%, #FF4D55, #B00610)',
          boxShadow: `0 24px 70px rgba(229,9,20,${0.45 * btnGlow}), inset 0 -14px 30px rgba(0,0,0,.35)`,
          transform: `scale(${coreScale})`}} />
        <div style={{position: 'absolute', inset: 0, border: '5px solid rgba(229,9,20,.75)', borderRadius: '50%', ...ring(5.58, 1.9)}} />
        <div style={{position: 'absolute', inset: 0, border: '5px solid rgba(229,9,20,.75)', borderRadius: '50%', ...ring(5.78, 2.3)}} />
        <div style={{position: 'absolute', left: 0, top: 128, width: '100%', textAlign: 'center',
          fontFamily: BEBAS, fontSize: 44, letterSpacing: 4, color: C.ink}}>GO LIVE</div>
      </div>

      <WorldMap />

      {/* country counter */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 300, textAlign: 'center',
        opacity: cntIn * cntOut, transform: `translateY(${cntY - 30 * (1 - cntOut)}px) scale(${cntBreathe})`, zIndex: 5}}>
        <div style={{fontFamily: BEBAS, fontSize: 200, lineHeight: 1.02, color: C.red,
          fontVariantNumeric: 'tabular-nums', textShadow: '0 0 54px rgba(229,9,20,.35)'}}>
          {Math.round(cntVal)}+
        </div>
        <div style={{fontFamily: INTER, fontSize: 38, fontWeight: 800, letterSpacing: '0.3em', color: C.ink, marginTop: 10}}>
          {t < 13.2 ? 'COUNTRIES · ONE DAY' : 'COUNTRIES · TOTAL'}
        </div>
      </div>

      <CityTag label="SEOUL" left={1330} top={270} atSec={19.3} />
      <CityTag label="SÃO PAULO" left={210} top={700} atSec={21.3} />
      <CityTag label="MUMBAI" left={1080} top={640} atSec={23.3} />
      <CityTag label="BERLIN" left={830} top={180} atSec={25.3} />

      {/* closing line */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 706, textAlign: 'center',
        fontFamily: BEBAS, fontSize: 58, letterSpacing: 2, color: C.ink,
        opacity: t >= 27.3 ? 1 : 0}}>
        {word(27.3, 0, 'LOCAL')}{' '}{word(27.3, 1, 'STORIES,')}{' '}{word(27.3, 2, 'EVERYWHERE.', C.amber)}
      </div>
    </>
  );
};
