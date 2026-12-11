import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp01, easeInOutQuad, easeOutCubic, prog} from '../../../components/lib';
import {GalaxyPhone, MiniHandset, NokiaWordmark} from '../components/BrandMarks';
import {C, BEBAS} from '../theme';

// CH 9 — THE CROWN IS TAKEN (local 0–31.16). Port of the givemotion partC
// #ch9 timeline (t9) + its gm.onFrame counters, beat-for-beat: the crown
// crosses NOKIA → SAMSUNG, the crash metrics fall in sequence, the JUNK
// stamp slams, and the €303B → €5B counter completes its fall.

const useT = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {frame, fps, t: frame / fps};
};
const P = (t: number, start: number, dur: number, ease: (x: number) => number = easeOutCubic) =>
  ease(clamp01((t - start) / dur));

// ---- crown handover (1.7–8.85) ----
const Crown: React.FC = () => {
  const {t} = useT();
  const inP = prog(t, 1.7, 0.4);
  const outP = prog(t, 8.4, 0.45);
  const opacity = inP * (1 - outP);
  if (opacity <= 0) return null;
  const nkIn = P(t, 1.85, 0.55);
  const smIn = P(t, 2.0, 0.55);
  const nkDim = prog(t, 5.0, 0.6);
  const smGlow = prog(t, 5.0, 0.6);
  // crown keyframes: (0,0) → (480,−120) over .8 power2.out → (960,0) over .7 power2.in
  let cx = 0, cy = 0;
  if (t >= 3.4 && t < 4.2) {
    const p = 1 - Math.pow(1 - prog(t, 3.4, 0.8), 2);
    cx = 480 * p; cy = -120 * p;
  } else if (t >= 4.2 && t < 4.9) {
    const p = Math.pow(prog(t, 4.2, 0.7), 2);
    cx = 480 + 480 * p; cy = -120 + 120 * p;
  } else if (t >= 4.9) {
    cx = 960; cy = 0;
  }
  const bob = t >= 4.9 ? 5 * Math.sin((t - 4.9) * 1.8) : 0;
  const chipIn = P(t, 6.3, 0.5);
  const panel: React.CSSProperties = {position: 'absolute', top: 330, width: 560, height: 330, borderRadius: 22,
    background: C.card, textAlign: 'center', paddingTop: 34, boxSizing: 'border-box'};
  return (
    <div style={{position: 'absolute', inset: 0, opacity}}>
      {/* V4 FIX 2: real wordmark lockups + the phones, not bare text panels */}
      <div style={{...panel, left: 200, opacity: nkIn * (1 - 0.55 * nkDim),
        transform: `translateX(${-60 * (1 - nkIn)}px)`,
        boxShadow: '0 24px 60px rgba(0,0,0,.45)'}}>
        <NokiaWordmark fontSize={66} />
        <div style={{fontSize: 26, fontWeight: 800, letterSpacing: '0.2em', color: C.muted, marginTop: 8}}>WORLD #1 SINCE 1998</div>
        <div style={{display: 'flex', justifyContent: 'center', marginTop: 12}}><MiniHandset h={140} /></div>
      </div>
      <div style={{...panel, left: 1160, opacity: smIn,
        transform: `translateX(${60 * (1 - smIn)}px)`,
        boxShadow: `0 24px 60px rgba(0,0,0,.45), 0 0 ${70 * smGlow}px rgba(255,196,107,${0.4 * smGlow})`}}>
        <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 900, fontSize: 58,
          letterSpacing: '0.3em', textIndent: '0.3em', color: C.ink, lineHeight: 1.1}}>SAMSUNG</div>
        <div style={{fontSize: 26, fontWeight: 800, letterSpacing: '0.2em', color: C.muted, marginTop: 8}}>THE CHALLENGER</div>
        <div style={{display: 'flex', justifyContent: 'center', marginTop: 10}}><GalaxyPhone w={82} h={144} gid="g9" /></div>
      </div>
      <svg width={300} height={150} viewBox="0 0 380 180"
        style={{position: 'absolute', left: 330, top: 140, transform: `translate(${cx}px, ${cy + bob}px)`,
          filter: `drop-shadow(0 0 ${10 + 5 * Math.sin(t * 2.6)}px rgba(255,196,107,.45))`}}>
        <path d="M24,148 L44,52 L116,108 L190,28 L264,108 L336,52 L356,148 Z M24,162 L356,162"
          fill="none" stroke={C.amber} strokeWidth={8} strokeLinejoin="round" />
      </svg>
      <div style={{position: 'absolute', left: '50%', marginLeft: -330, top: 760, fontSize: 32, fontWeight: 900,
        letterSpacing: '0.18em', padding: '14px 30px', borderRadius: 999,
        background: 'rgba(10,13,19,.72)', border: '2px solid rgba(255,196,107,.55)', color: C.amber,
        whiteSpace: 'nowrap', opacity: chipIn, transform: `translateY(${22 * (1 - chipIn)}px)`}}>
        APRIL 2012 · 14-YEAR REIGN ENDS
      </div>
    </div>
  );
};

// ---- "THE NUMBERS LOOK IMPOSSIBLE." kline (8.65–11.5) ----
const NUMS: Array<{w: string; red?: boolean}> = [{w: 'THE'}, {w: 'NUMBERS'}, {w: 'LOOK'}, {w: 'IMPOSSIBLE.', red: true}];
const Nums: React.FC = () => {
  const {t} = useT();
  if (t < 8.65) return null;
  const outP = prog(t, 11.15, 0.35);
  return (
    <div style={{position: 'absolute', left: 0, width: 1920, top: 440, textAlign: 'center',
      fontWeight: 900, letterSpacing: '0.02em', fontSize: 70, opacity: 1 - outP,
      transform: `translateY(${-30 * outP}px)`}}>
      {NUMS.map((k, i) => {
        const wp = P(t, 8.65 + i * 0.11, 0.45);
        return (
          <React.Fragment key={i}>
            {i > 0 ? ' ' : ''}
            <span style={{display: 'inline-block', opacity: wp,
              transform: `translateY(${50 * (1 - wp)}px)`, filter: `blur(${8 * (1 - wp)}px)`,
              color: k.red ? C.red : C.ink}}>{k.w}</span>
          </React.Fragment>
        );
      })}
    </div>
  );
};

// ---- crash metrics (11.4–20.1): three bars fall in sequence, JUNK stamp ----
const MetRow: React.FC<{top: number; label: string; inAt: number; fillFrom: number; fillTo: number;
  fillAt: number; fillDur: number; val: string; valColor: string}> =
  ({top, label, inAt, fillFrom, fillTo, fillAt, fillDur, val, valColor}) => {
    const {t} = useT();
    const inP = P(t, inAt, 0.45);
    const fp = easeInOutQuad(prog(t, fillAt, fillDur));
    const sx = fillFrom + (fillTo - fillFrom) * fp;
    return (
      <div style={{position: 'absolute', left: 210, width: 1500, top, opacity: inP,
        transform: `translateX(${-50 * (1 - inP)}px)`}}>
        <div style={{fontSize: 32, fontWeight: 900, letterSpacing: '0.16em', width: 300,
          position: 'absolute', left: 0, top: 22, color: C.ink}}>{label}</div>
        <div style={{position: 'absolute', left: 330, top: 8, width: 830, height: 74, borderRadius: 12,
          background: 'rgba(242,241,234,.07)'}}>
          <div style={{position: 'absolute', left: 0, top: 0, height: '100%', width: fillFrom, borderRadius: 12,
            background: C.blue, transformOrigin: 'left', transform: `scaleX(${sx / fillFrom})`}} />
        </div>
        <div style={{position: 'absolute', left: 1210, top: 2, fontSize: 76, fontWeight: 900,
          fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', color: valColor}}>{val}</div>
      </div>
    );
  };

const Metrics: React.FC = () => {
  const {t, frame, fps} = useT();
  const inP = prog(t, 11.4, 0.35);
  const outP = prog(t, 19.6, 0.5);
  const opacity = inP * (1 - outP);
  if (opacity <= 0) return null;
  // share value counter (reference onFrame): 34 → 3.4 over 15.1–18.4, power2.inOut
  let s = 34;
  if (t >= 15.1 && t < 18.4) s = 34 + (3.4 - 34) * easeInOutQuad(prog(t, 15.1, 3.3));
  else if (t >= 18.4) s = 3.4;
  const shareTxt = (s % 1 ? s.toFixed(1) : String(Math.round(s))) + '%';
  // JUNK stamp: falls 18.85→19.09 (power4.in), shake of the whole wrap at 19.05
  const stampP = Math.pow(prog(t, 18.85, 0.24), 4);
  const shT = (frame - Math.round(19.05 * fps)) / fps;
  let shakeY = 0;
  if (shT >= 0 && shT < 0.28) {
    const segs: Array<[number, number]> = [[0.06, 9], [0.07, -5.4], [0.07, 2.7], [0.08, 0]];
    let acc = 0, prev = 0;
    for (const [d, v] of segs) {
      if (shT < acc + d) { shakeY = prev + (v - prev) * ((shT - acc) / d); break; }
      acc += d; prev = v;
    }
  }
  const junkIn = prog(t, 18.7, 0.25);
  return (
    <div style={{position: 'absolute', inset: 0, opacity, transform: `translateY(${shakeY}px)`}}>
      <MetRow top={230} label="REVENUE" inAt={11.45} fillFrom={830} fillTo={830 * 0.6} fillAt={11.7} fillDur={1.1} val="−40%" valColor={C.red} />
      <MetRow top={390} label="PROFITS" inAt={11.6} fillFrom={830} fillTo={830 * 0.05} fillAt={13.15} fillDur={1.5} val="−95%" valColor={C.red} />
      <MetRow top={550} label="SMARTPHONE SHARE" inAt={11.75} fillFrom={282} fillTo={282 * 0.1} fillAt={15.1} fillDur={3.0} val={shareTxt} valColor={C.ink} />
      <div style={{position: 'absolute', left: 210, top: 730, opacity: junkIn}}>
        <span style={{fontSize: 32, fontWeight: 900, letterSpacing: '0.16em', color: C.muted}}>CREDIT RATING:</span>
        <span style={{display: 'inline-block', fontSize: 52, fontWeight: 900, letterSpacing: '0.04em',
          padding: '12px 38px 18px', border: `7px solid ${C.red}`, borderRadius: 14, color: C.red,
          background: 'rgba(10,13,19,.4)', marginLeft: 26, verticalAlign: 'middle', whiteSpace: 'nowrap',
          opacity: stampP > 0 ? 1 : 0,
          transform: `scale(${2.2 - 1.2 * stampP}) rotate(-8deg)`}}>JUNK</span>
      </div>
    </div>
  );
};

// ---- market value finale (19.85–31.0): €303B counter falls to €5B ----
const Value: React.FC = () => {
  const {t} = useT();
  const inP = prog(t, 19.85, 0.4);
  const outP = prog(t, 30.5, 0.5);
  const opacity = inP * (1 - outP);
  if (opacity <= 0) return null;
  let v = 303;
  if (t >= 20.2 && t < 26.6) v = 303 + (5 - 303) * Math.pow(prog(t, 20.2, 6.4), 3);
  else if (t >= 26.6) v = 5;
  const red = t >= 21.4;
  const tagIn = P(t, 26.9, 0.5);
  const breathe = 1 + 0.006 * Math.sin(t * 1.4);
  return (
    <div style={{position: 'absolute', inset: 0, opacity, transform: `scale(${breathe})`}}>
      <div style={{position: 'absolute', left: 0, width: 1920, top: 230, textAlign: 'center',
        fontSize: 30, fontWeight: 800, letterSpacing: '0.3em', textIndent: '0.3em', color: C.muted}}>
        MARKET VALUE · PEAK vs 2012
      </div>
      <div style={{position: 'absolute', left: 0, width: 1920, top: 330, textAlign: 'center',
        fontSize: 200, fontWeight: 900, lineHeight: 1.02, fontVariantNumeric: 'tabular-nums',
        whiteSpace: 'nowrap', color: red ? C.red : C.ink}}>
        €{Math.round(v)} <span style={{fontSize: 64}}>BILLION</span>
      </div>
      <div style={{position: 'absolute', left: 0, width: 1920, top: 600, textAlign: 'center',
        opacity: tagIn, transform: `translateY(${24 * (1 - tagIn)}px)`}}>
        <span style={{fontSize: 110, fontWeight: 900, lineHeight: 1.02, color: C.red}}>−98%</span>
        <div style={{fontSize: 30, fontWeight: 800, letterSpacing: '0.3em', textIndent: '0.3em',
          color: C.ink, marginTop: 8}}>GONE IN TWELVE YEARS</div>
      </div>
    </div>
  );
};

export const Ch09: React.FC = () => (
  <>
    <Crown />
    <Nums />
    <Metrics />
    <Value />
  </>
);
