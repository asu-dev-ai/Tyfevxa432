import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp01, easeInOutQuad, easeOutCubic, pathLength, prog} from '../../../components/lib';
import {WpMark} from '../components/BrandMarks';
import {C, BEBAS} from '../theme';

// CH 8 — THE BURNING PLATFORM (local 0–30.52). Port of the givemotion partC
// #ch8 timeline (t8), beat-for-beat: memo card flips in, "BURNING PLATFORM"
// types itself char by char, the platform scene burns, SYMBIAN vs WINDOWS
// PHONE cards, then the market verdict chart — slide, then cliff.

const useT = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {frame, fps, t: frame / fps};
};
const P = (t: number, start: number, dur: number, ease: (x: number) => number = easeOutCubic) =>
  ease(clamp01((t - start) / dur));
const easeInQuad = (p: number) => p * p;

// ---- memo card (1.8–7.4): rotateX flip-in, typed headline, exit shrink ----
const BURN = 'BURNING PLATFORM';
const Memo: React.FC = () => {
  const {t} = useT();
  const inP = P(t, 1.8, 0.7);
  const outP = prog(t, 6.9, 0.5);
  const opacity = inP * (1 - outP);
  if (opacity <= 0) return null;
  const breathe = 1 + 0.004 * Math.sin(t * 1.6);
  const lineP = P(t, 4.9, 0.7, easeInOutQuad);
  return (
    <div style={{position: 'absolute', left: 550, top: 210, width: 820, height: 600, borderRadius: 14,
      background: '#EDEBE2', color: '#22242E', padding: '54px 64px', boxSizing: 'border-box',
      boxShadow: '0 34px 90px rgba(0,0,0,.55)', opacity,
      transform: `perspective(1400px) rotateX(${62 * (1 - inP)}deg) translateY(${60 * (1 - inP) - 30 * outP}px) scale(${(0.85 + 0.15 * inP) * (1 - 0.15 * outP) * breathe})`}}>
      <div style={{fontSize: 26, fontWeight: 900, letterSpacing: '0.3em', color: '#6B6B78'}}>INTERNAL MEMO · FEBRUARY 2011</div>
      {[88, 96, 80].map((w, i) => (
        <div key={i} style={{height: 17, borderRadius: 8, background: '#C9C5B8', marginTop: 30, width: `${w}%`}} />
      ))}
      <div style={{fontFamily: BEBAS, fontSize: 96, letterSpacing: '0.04em', color: '#C22F33', marginTop: 42}}>
        {BURN.split('').map((ch, i) => {
          const cp = prog(t, 3.1 + i * 0.09, 0.06);
          return ch === ' '
            ? <React.Fragment key={i}> </React.Fragment>
            : <span key={i} style={{display: 'inline-block', opacity: cp}}>{ch}</span>;
        })}
      </div>
      <div style={{height: 9, background: '#C22F33', borderRadius: 5, marginTop: 16,
        transformOrigin: 'left', transform: `scaleX(${lineP})`}} />
      {[92, 70].map((w, i) => (
        <div key={i} style={{height: 17, borderRadius: 8, background: '#C9C5B8', marginTop: 30, width: `${w}%`}} />
      ))}
    </div>
  );
};

// ---- burning platform scene (7.3–12.25): slow push-in, flickering flames ----
const FLAME_D = 'M45,4 C60,34 78,52 78,80 A33,34 0 1 1 12,80 C12,52 30,34 45,4 Z';
const flameScale = (t: number, start: number, keys: Array<[number, number]>, phase: number) => {
  let acc = start, prev = 1;
  for (const [dur, target] of keys) {
    if (t < acc + dur) {
      const p = clamp01((t - acc) / dur);
      const e = 0.5 - 0.5 * Math.cos(p * Math.PI);
      return prev + (target - prev) * e;
    }
    acc += dur; prev = target;
  }
  // after the keyframed flicker, keep the flame alive (micro-motion)
  return 1 + 0.09 * Math.sin((t - acc) * 7 + phase) + 0.04 * Math.sin((t - acc) * 13 + phase * 2);
};
const Plat: React.FC = () => {
  const {t} = useT();
  const inP = prog(t, 7.3, 4.2);
  const outP = prog(t, 11.75, 0.5);
  const opacity = Math.min(1, inP * 3) * (1 - outP);
  if (opacity <= 0) return null;
  const flames: Array<{left: number; top: number; w: number; h: number; start: number; keys: Array<[number, number]>; fill: string; op: number; ph: number}> = [
    {left: 712, top: 492, w: 90, h: 120, start: 8.2, keys: [[0.34, 1.18], [0.3, 0.92], [0.32, 1.14], [0.3, 0.95], [0.34, 1.1], [0.3, 1]], fill: '#E5484D', op: 0.85, ph: 0},
    {left: 1150, top: 508, w: 70, h: 96, start: 8.5, keys: [[0.3, 0.9], [0.34, 1.2], [0.3, 0.94], [0.32, 1.12], [0.3, 1]], fill: '#FF8A3D', op: 0.85, ph: 2.1},
    {left: 920, top: 520, w: 60, h: 80, start: 8.8, keys: [[0.3, 1.15], [0.32, 0.9], [0.3, 1.08], [0.3, 1]], fill: '#E5484D', op: 0.7, ph: 4.2},
  ];
  return (
    <div style={{position: 'absolute', inset: 0, opacity, transform: `scale(${1.14 - 0.14 * inP})`}}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
        <path d="M0,900 Q480,860 960,895 T1920,885 L1920,1080 L0,1080 Z" fill="#0D2B57" />
        <path d="M760,600 L1160,600 L1120,900 L800,900 Z" fill="#141C2E" />
        <rect x={700} y={560} width={520} height={44} rx={8} fill="#1E2A44" />
        <path d="M790,604 L760,900 M1130,604 L1160,900" stroke="#26314A" strokeWidth={12} />
      </svg>
      <svg width={200} height={300} viewBox="0 0 200 300" style={{position: 'absolute', left: 860, top: 270}}>
        <rect x={45} y={60} width={110} height={220} rx={18} fill="#1B2436" stroke="#46587E" strokeWidth={4} />
        <rect x={66} y={88} width={68} height={52} rx={6} fill="#A8BF97" opacity={0.85} />
        <g fill="#33456B">
          {[82, 100, 118].map((cx) => [176, 204].map((cy) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={9} />))}
        </g>
      </svg>
      {flames.map((f, i) => (
        <svg key={i} width={f.w} height={f.h} viewBox="0 0 90 120"
          style={{position: 'absolute', left: f.left, top: f.top, transformOrigin: '50% 100%',
            transform: `scale(${t >= f.start ? flameScale(t, f.start, f.keys, f.ph) : 1})`,
            opacity: prog(t, f.start, 0.2)}}>
          <path d={FLAME_D} fill={f.fill} opacity={f.op} />
        </svg>
      ))}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 150, textAlign: 'center',
        fontSize: 30, fontWeight: 800, letterSpacing: '0.3em', textIndent: '0.3em', color: C.red,
        textShadow: `0 0 ${18 + 8 * Math.sin(t * 3.1)}px rgba(229,72,77,.55)`}}>
        STANDING ON A BURNING PLATFORM
      </div>
    </div>
  );
};

// ---- platform cards (12.0–21.8): SYMBIAN gets the ❌ and dims, WINDOWS PHONE lands ----
const Cards: React.FC = () => {
  const {t} = useT();
  const wrapIn = prog(t, 12.0, 0.35);
  const wrapOut = prog(t, 21.35, 0.45);
  const opacity = wrapIn * (1 - wrapOut);
  if (opacity <= 0) return null;
  const symIn = P(t, 12.15, 0.5);
  const symDim = prog(t, 17.3, 0.8);
  const symOp = symIn * (1 - 0.62 * symDim);
  const winIn = P(t, 15.3, 0.55, (p) => 1 + 2.4 * Math.pow(p - 1, 3) + 1.4 * Math.pow(p - 1, 2)); // back.out(1.4) approx
  // V4 global rule: failure is marked with a clean ❌, never scratch/crack
  // lines — the old crack paths are gone; the cross stamps in at the same
  // story moment (16.4s, where the cracks used to draw).
  const xIn = P(t, 16.4, 0.22, (x) => Math.pow(x, 4));
  const breathe = 1 + 0.005 * Math.sin(t * 1.3);
  const cardBase: React.CSSProperties = {position: 'absolute', top: 276, width: 600, height: 448, borderRadius: 22,
    background: C.card, boxShadow: '0 24px 60px rgba(0,0,0,.45)', textAlign: 'center', paddingTop: 40, boxSizing: 'border-box'};
  return (
    <div style={{position: 'absolute', inset: 0, opacity}}>
      <div style={{...cardBase, left: 200, opacity: symOp,
        transform: `translateY(${50 * (1 - symIn) + 26 * symDim}px) rotate(${-2.5 * symDim}deg) scale(${breathe})`}}>
        <div style={{fontFamily: BEBAS, fontSize: 76, letterSpacing: '0.06em', color: C.muted}}>SYMBIAN</div>
        <div style={{fontSize: 28, fontWeight: 800, letterSpacing: '0.18em', color: C.muted, marginTop: 16}}>NOKIA'S OWN SYSTEM</div>
        <div style={{display: 'inline-block', fontSize: 26, fontWeight: 900, padding: '16px 34px', borderRadius: 16,
          background: C.card, boxShadow: '0 18px 44px rgba(0,0,0,.4)', marginTop: 26, color: C.red}}>ABANDONED</div>
        <svg width={300} height={300} viewBox="0 0 300 300"
          style={{position: 'absolute', left: 150, top: 74, opacity: xIn,
            transform: `scale(${1.7 - 0.7 * xIn}) rotate(-6deg)`,
            filter: 'drop-shadow(0 10px 24px rgba(0,0,0,.5))'}}>
          <path d="M52,52 L248,248 M248,52 L52,248" stroke={C.red} strokeWidth={34}
            strokeLinecap="round" fill="none" />
        </svg>
      </div>
      <div style={{...cardBase, left: 1120, opacity: clamp01(winIn),
        transform: `translateY(${-70 * (1 - clamp01(winIn))}px) scale(${breathe})`}}>
        {/* V4 FIX 2: the Windows Phone tile mark rides the card */}
        <div style={{display: 'flex', justifyContent: 'center'}}><WpMark size={80} /></div>
        <div style={{fontFamily: BEBAS, fontSize: 70, letterSpacing: '0.06em', color: C.ink, marginTop: 14}}>WINDOWS PHONE</div>
        <div style={{fontSize: 28, fontWeight: 800, letterSpacing: '0.18em', color: C.muted, marginTop: 12}}>MICROSOFT'S PLATFORM</div>
        <div style={{width: 84, height: 84, borderRadius: '50%', background: C.amber, color: '#14100A', fontSize: 56,
          fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '24px auto 0',
          transform: `scale(${1 + 0.06 * Math.sin(t * 2.4)})`}}>?</div>
        <div style={{fontSize: 24, fontWeight: 800, letterSpacing: '0.14em', color: C.muted, marginTop: 16}}>ALMOST NOBODY WAS USING IT</div>
      </div>
    </div>
  );
};

// ---- verdict (21.7–end): kline, slide line, cliff drop, customers leaving ----
const SLIDE_D = 'M20,60 C300,80 520,120 760,170';
const CLIFF_D = 'M760,170 C900,200 1010,300 1215,372';
const VERD: Array<{w: string; red?: boolean}> = [{w: 'THE'}, {w: 'VERDICT:'}, {w: 'INSTANT.', red: true}, {w: 'BRUTAL.', red: true}];
const Verdict: React.FC = () => {
  const {t} = useT();
  const inP = prog(t, 21.7, 0.35);
  if (inP <= 0) return null;
  const slideLen = pathLength(SLIDE_D), cliffLen = pathLength(CLIFF_D);
  const slideP = easeInOutQuad(prog(t, 22.3, 1.7));
  const cliffP = easeInQuad(prog(t, 24.35, 1.9));
  return (
    <div style={{position: 'absolute', inset: 0, opacity: inP}}>
      <div style={{position: 'absolute', left: 0, width: 1920, top: 170, textAlign: 'center',
        fontWeight: 900, letterSpacing: '0.02em', fontSize: 58}}>
        {VERD.map((k, i) => {
          const wp = P(t, 21.8 + i * 0.09, 0.4);
          return (
            <React.Fragment key={i}>
              {i > 0 ? ' ' : ''}
              <span style={{display: 'inline-block', opacity: wp,
                transform: `translateY(${44 * (1 - wp)}px)`, filter: `blur(${8 * (1 - wp)}px)`,
                color: k.red ? C.red : C.ink}}>{k.w}</span>
            </React.Fragment>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: 0, width: 1920, top: 300, textAlign: 'center',
        fontSize: 30, fontWeight: 800, letterSpacing: '0.3em', textIndent: '0.3em', color: C.muted}}>
        MARKET REACTION · FEBRUARY 2011 · SCHEMATIC
      </div>
      <svg width={1240} height={400} viewBox="0 0 1240 400" style={{position: 'absolute', left: 340, top: 360}}>
        <path d="M10,390 L10,10 M10,390 L1230,390" stroke="#33456B" strokeWidth={4} fill="none" />
        <path d={SLIDE_D} fill="none" stroke={C.amber} strokeWidth={8} strokeLinecap="round"
          strokeDasharray={slideLen} strokeDashoffset={slideLen * (1 - slideP)} />
        <path d={CLIFF_D} fill="none" stroke={C.red} strokeWidth={8} strokeLinecap="round"
          strokeDasharray={cliffLen} strokeDashoffset={cliffLen * (1 - cliffP)} />
      </svg>
      {Array.from({length: 6}, (_, i) => {
        const cIn = P(t, 25.2 + i * 0.3, 0.4);
        const cDim = prog(t, 27.6 + i * 0.28, 0.5);
        return (
          <div key={i} style={{position: 'absolute', left: 470 + i * 165, top: 830, width: 54, height: 88,
            borderRadius: 9, background: '#182136', border: '2px solid rgba(143,180,255,.35)',
            boxSizing: 'border-box', opacity: cIn * (1 - 0.86 * cDim),
            transform: `translateY(${24 * (1 - cIn)}px)`}}>
            <div style={{position: 'absolute', left: 8, right: 8, top: 9, height: 24, borderRadius: 3,
              background: 'rgba(143,180,255,.4)'}} />
          </div>
        );
      })}
    </div>
  );
};

export const Ch08: React.FC = () => (
  <>
    <Memo />
    <Plat />
    <Cards />
    <Verdict />
  </>
);
