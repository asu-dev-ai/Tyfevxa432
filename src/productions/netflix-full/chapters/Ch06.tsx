import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {EASE, easeOutBack, easeOutCubic, lerp, prog} from '../../../components/lib';
import {ChartLine} from '../../../components/ChartLine';
import {C, BEBAS, INTER} from '../theme';

// CH 6 — THE STREAMING GAMBLE (local 0–33.76). Port of the givemotion partB
// #ch6 timeline + the scene-level #chart6 crossing-lines chart, beat-for-beat
// at the film's local times. The shell owns the chapter card, captions and
// timeline; this renders only the scenes. The two chart lines are separate
// ChartLine components with separate draws — and separate SFX events.

const useT = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {frame, fps, t: frame / fps};
};
const shakeX = (t: number, at: number, amp: number, dur = 0.3) =>
  t >= at && t <= at + dur
    ? Math.sin(((t - at) / dur) * Math.PI * 6) * amp * (1 - (t - at) / dur)
    : 0;

const chartD = (values: number[], w: number, h: number, max: number, pad = 12) =>
  values
    .map((v, i) => {
      const x = pad + (i * (w - 2 * pad)) / (values.length - 1);
      const y = h - pad - (v / max) * (h - 2 * pad);
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

const chars = (frame: number, fps: number, base: number, stag: number, dur: number, dy: number, text: string) =>
  text.split('').map((ch, i) => {
    const p = lerp(frame, [(base + i * stag) * fps, (base + i * stag + dur) * fps], [0, 1], EASE.expoOut);
    return (
      <span key={i} style={{display: 'inline-block', opacity: p, transform: `translateY(${dy * (1 - p)}px)`, filter: `blur(${10 * (1 - p)}px)`}}>
        {ch === ' ' ? ' ' : ch}
      </span>
    );
  });

const word = (frame: number, fps: number, base: number, i: number, stag: number, dur: number, dy: number, text: string, color?: string) => {
  const p = lerp(frame, [(base + i * stag) * fps, (base + i * stag + dur) * fps], [0, 1], EASE.expoOut);
  return (
    <span key={i} style={{display: 'inline-block', opacity: p, transform: `translateY(${dy * (1 - p)}px)`, color, filter: `blur(${8 * (1 - p)}px)`}}>
      {text}
    </span>
  );
};
const line = (frame: number, fps: number, base: number, stag: number, dur: number, dy: number, words: Array<[string, string?]>) => (
  <>
    {words.map(([w, c], i) => (
      <React.Fragment key={i}>
        {word(frame, fps, base, i, stag, dur, dy, w, c)}
        {i < words.length - 1 ? ' ' : ''}
      </React.Fragment>
    ))}
  </>
);

const STREAM_VALS = [4, 10, 22, 40, 62, 84, 100];
const DVD_VALS = [100, 96, 88, 74, 55, 38, 24];

// one flaw chip slam (power4.in-style accelerating fall + land)
const FlawChip: React.FC<{atSec: number; left: number; label: string; fuzzy?: boolean}> = ({atSec, left, label, fuzzy}) => {
  const {frame, fps, t} = useT();
  const p = prog(t, atSec, 0.24);
  if (p <= 0) return null;
  const slam = p * p * p;
  const out = lerp(frame, [14.6 * fps, 14.95 * fps], [1, 0], EASE.power2In);
  const blur = fuzzy ? 5 * (1 - prog(t, 14.45, 0.5)) : 0;
  return (
    <div style={{position: 'absolute', left, top: 600, padding: '16px 34px', borderRadius: 16,
      background: C.card, border: '2px solid rgba(255,107,74,.55)', fontFamily: INTER, fontSize: 46,
      fontWeight: 900, color: C.ink, whiteSpace: 'nowrap', boxShadow: '0 18px 44px rgba(0,0,0,.4)',
      opacity: out, transform: `translateY(${-26 * (1 - lerp(frame, [14.6 * fps, 14.95 * fps], [0, 1], EASE.power2In))}px) scale(${2.1 - 1.1 * slam})`,
      filter: `blur(${blur}px)`}}>
      {label}
    </div>
  );
};

// expanding press ring on the play button
const PressRing: React.FC<{atSec: number; toScale?: number}> = ({atSec, toScale = 1.55}) => {
  const {frame, fps, t} = useT();
  const p = prog(t, atSec, 0.9);
  if (p <= 0 || p >= 1) return null;
  const e = EASE.expoOut(p);
  return (
    <div style={{position: 'absolute', left: 20, top: 20, width: 300, height: 300, borderRadius: '50%',
      border: '5px solid rgba(229,9,20,.7)', opacity: 0.85 * (1 - e), transform: `scale(${0.75 + (toScale - 0.75) * e})`}} />
  );
};

const ViewFig: React.FC<{left: number}> = ({left}) => (
  <div style={{position: 'absolute', left, top: 724, width: 76}}>
    <div style={{width: 38, height: 38, borderRadius: '50%', background: '#2A4066', margin: '0 auto'}} />
    <div style={{width: 76, height: 62, borderRadius: '34px 34px 0 0', marginTop: 4, background: 'linear-gradient(180deg,#2A4066,#1A2947)'}} />
  </div>
);

export const Ch06: React.FC = () => {
  const {frame, fps, t} = useT();

  // slow cinematic push on the whole wrap (reference keyframes 1→1.03→1)
  const push = t < 17 ? 1 + 0.03 * EASE.sineInOut(prog(t, 0, 17)) : 1.03 - 0.03 * EASE.sineInOut(prog(t, 17, 16.76));

  // kicker + STREAMING word: out together at 11.2
  const headOut = lerp(frame, [11.2 * fps, 11.6 * fps], [1, 0], EASE.power2In);
  const headY = -30 * (1 - lerp(frame, [11.2 * fps, 11.6 * fps], [0, 1], EASE.power2In));

  // morph box: in 1.7; dims 14.8; returns 28.8 bigger
  const morphIn = lerp(frame, [1.7 * fps, 2.25 * fps], [0, 1], EASE.expoOut);
  const morphDim = prog(t, 14.8, 0.6);
  const morphBack = prog(t, 28.8, 0.7);
  const morphOp = morphIn * (1 - 0.78 * EASE.power2InOut(morphDim) * (1 - morphBack));
  const morphScale = (0.8 + 0.2 * morphIn) * (1 - 0.22 * morphDim) * (1 + 0.436 * easeOutCubic(morphBack) * morphDim);
  const morphY = -130 * morphDim * (1 - morphBack);
  // disc: spins 2.2–10.2 (300°, sine.out), shrinks away 3.0–3.5
  const discRot = 300 * EASE.sineOut(prog(t, 2.2, 8));
  const discOut = prog(t, 3.0, 0.5);
  // play button: in 3.05 (back.out), breathe, press pulses 29.3 / 30.7
  const playIn = prog(t, 3.05, 0.5);
  const playScaleIn = 0.45 + 0.55 * easeOutBack(playIn, 1.8);
  const breathe = t > 3.55 && t < 28.8 ? 1 + 0.012 * Math.sin((t - 3.55) * 2.4) : 1;
  const pulseAt = (at: number) => {
    const p = prog(t, at, 0.52);
    return p <= 0 || p >= 1 ? 1 : 1 + 0.09 * Math.sin(p * Math.PI);
  };
  const playScale = (playIn <= 0 ? 0.45 : playScaleIn) * breathe * pulseAt(29.3) * pulseAt(30.7);
  const glowPulse = t > 3.55 ? 0.5 + 0.5 * Math.sin((t - 3.55) * 2.4) : 0;

  // critic card: in 14.85, words 15.2, out 18.7
  const critIn = lerp(frame, [14.85 * fps, 15.4 * fps], [0, 1], EASE.expoOut);
  const critOp = Math.min(critIn, lerp(frame, [18.7 * fps, 19.1 * fps], [1, 0], EASE.power2In));
  const critY = 60 * (1 - critIn) - 40 * (1 - lerp(frame, [18.7 * fps, 19.1 * fps], [0, 1], EASE.power2In));

  // knew line: in 19.0, out 20.35
  const knewOp = Math.min(lerp(frame, [19.0 * fps, 19.2 * fps], [0, 1]),
    lerp(frame, [20.35 * fps, 20.65 * fps], [1, 0], EASE.power2In));

  // crossing chart: draws 20.8–27.5, out 28.3
  const chartOp = lerp(frame, [28.3 * fps, 28.7 * fps], [1, 0], EASE.power2In);
  const seriesLabOp = lerp(frame, [25.5 * fps, 26.0 * fps], [0, 1]);

  // die line: in 26.9, out 28.4
  const dieIn = lerp(frame, [26.9 * fps, 27.4 * fps], [0, 1], EASE.expoOut);
  const dieOp = Math.min(dieIn, lerp(frame, [28.4 * fps, 28.75 * fps], [1, 0]));

  // living room: in 28.6 (laptop 29.2), out 33.25
  const homeIn = lerp(frame, [28.6 * fps, 29.3 * fps], [0, 1], EASE.sineOut);
  const homeOut = lerp(frame, [33.25 * fps, 33.7 * fps], [1, 0], EASE.power2In);
  const homeOp = Math.min(homeIn, homeOut);
  const lapIn = lerp(frame, [29.2 * fps, 29.7 * fps], [0, 1], EASE.expoOut);
  const lapOp = Math.min(lapIn, homeOut);

  const wrapShake = shakeX(t, 11.74, 5) + shakeX(t, 13.29, 5) + shakeX(t, 14.09, 5);

  return (
    <div style={{position: 'absolute', inset: 0, transform: `translateX(${wrapShake}px) scale(${push})`}}>
      {/* crossing lines — STREAMING HOURS rises, DVD RENTALS falls (separate draws) */}
      <div style={{position: 'absolute', left: 260, top: 280, opacity: chartOp}}>
        <div style={{position: 'absolute', left: 0, top: 0}}>
          <ChartLine d={chartD(DVD_VALS, 1400, 460, 100)} width={1400} height={460}
            drawStartSec={20.8} drawDurSec={6.7} stroke={C.amber} strokeWidth={7} dotColor={C.amber} dotRadius={10} />
        </div>
        <div style={{position: 'absolute', left: 0, top: 0}}>
          <ChartLine d={chartD(STREAM_VALS, 1400, 460, 100)} width={1400} height={460}
            drawStartSec={20.8} drawDurSec={6.7} stroke={C.red} strokeWidth={7} dotColor={C.red} dotRadius={10} dotPulse />
        </div>
        <div style={{position: 'absolute', left: 1030, top: 2, fontFamily: INTER, fontSize: 25, fontWeight: 800,
          color: C.red, opacity: seriesLabOp}}>STREAMING HOURS</div>
        <div style={{position: 'absolute', left: 6, top: 2, fontFamily: INTER, fontSize: 25, fontWeight: 800,
          color: C.amber, opacity: seriesLabOp}}>DVD RENTALS</div>
        <div style={{display: 'flex', justifyContent: 'space-between', width: 1400, marginTop: 466,
          fontFamily: INTER, fontSize: 24, fontWeight: 800, color: C.muted}}>
          {['2007', '2008', '2009', '2010', '2011', '2012', '2013'].map((y) => <span key={y}>{y}</span>)}
        </div>
      </div>

      {/* kicker */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 96, textAlign: 'center', fontFamily: INTER,
        fontSize: 50, fontWeight: 800, letterSpacing: '0.34em', textIndent: '0.34em', color: C.ink,
        opacity: headOut, transform: `translateY(${headY}px)`}}>
        {t >= 1.6 ? chars(frame, fps, 1.6, 0.045, 0.55, 60, 'JANUARY · 2007') : null}
      </div>

      {/* DVD → play button morph */}
      <div style={{position: 'absolute', left: 790, top: 210, width: 340, height: 340,
        opacity: morphOp, transform: `translateY(${morphY}px) scale(${morphScale})`}}>
        {discOut < 1 ? (
          <svg width={340} height={340} viewBox="0 0 430 430"
            style={{transform: `rotate(${discRot}deg) scale(${1 - 0.5 * easeOutCubic(discOut)})`, opacity: 1 - discOut}}>
            <circle cx="215" cy="215" r="205" fill="#9FB2CC" />
            <circle cx="215" cy="215" r="58" fill={C.bg} />
            <path d="M215,20 A195,195 0 0 1 380,120" fill="none" stroke={C.amber} strokeWidth="12" opacity=".6" strokeLinecap="round" />
          </svg>
        ) : null}
        {playIn > 0 ? (
          <div style={{position: 'absolute', left: 20, top: 20, width: 300, height: 300, borderRadius: '50%',
            background: C.red, opacity: playIn,
            transform: `scale(${playScale})`,
            boxShadow: `0 0 ${70 + 50 * glowPulse}px rgba(229,9,20,${0.4 + 0.25 * glowPulse})`}}>
            <div style={{position: 'absolute', left: 112, top: 88, width: 0, height: 0,
              borderLeft: `105px solid ${C.ink}`, borderTop: '62px solid transparent', borderBottom: '62px solid transparent'}} />
          </div>
        ) : null}
        <PressRing atSec={4.3} />
        <PressRing atSec={5.5} />
        <PressRing atSec={29.35} toScale={1.6} />
      </div>

      {/* STREAMING */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 620, textAlign: 'center', fontFamily: BEBAS,
        fontSize: 120, letterSpacing: 6, color: C.ink, opacity: headOut, transform: `translateY(${headY}px)`}}>
        {t >= 3.9 ? chars(frame, fps, 3.9, 0.04, 0.5, 84, 'STREAMING') : null}
      </div>

      {/* the flaws slam in */}
      <FlawChip atSec={11.5} left={240} label="JUST 1,000 TITLES" />
      <FlawChip atSec={13.05} left={730} label="SLOW CONNECTIONS" />
      <FlawChip atSec={13.85} left={1250} label="FUZZY PICTURES" fuzzy />

      {/* critics */}
      <div style={{position: 'absolute', left: 360, top: 570, width: 1200, boxSizing: 'border-box',
        border: `2px solid ${C.line}`, borderRadius: 22, background: C.card, padding: '40px 50px',
        textAlign: 'center', opacity: critOp, transform: `translateY(${critY}px)`,
        boxShadow: '0 24px 60px rgba(0,0,0,.45)'}}>
        <div style={{fontFamily: INTER, fontSize: 30, fontWeight: 800, letterSpacing: '0.3em', textIndent: '0.3em', color: C.amber}}>
          THE CRITICS ASKED
        </div>
        <div style={{fontFamily: BEBAS, fontSize: 62, letterSpacing: 2, color: C.ink, marginTop: 22, lineHeight: 1.25}}>
          {t >= 14.85 ? line(frame, fps, 15.2, 0.055, 0.4, 40, [['“WHY'], ['IS'], ['A'], ['DVD'], ['COMPANY'], ['WASTING'], ['MONEY'], ['ON'], ['THIS?”']]) : null}
        </div>
      </div>

      {/* HASTINGS KNEW THE ANSWER. */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 400, textAlign: 'center', fontFamily: BEBAS,
        fontSize: 88, letterSpacing: 2, color: C.ink, opacity: knewOp,
        transform: `translateY(${-34 * (1 - lerp(frame, [20.35 * fps, 20.65 * fps], [0, 1], EASE.power2In))}px)`}}>
        {t >= 19.0 ? line(frame, fps, 19.0, 0.1, 0.45, 56, [['HASTINGS'], ['KNEW'], ['THE'], ['ANSWER.', C.amber]]) : null}
      </div>

      {/* THE DVD WAS GOING TO DIE. */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 430, textAlign: 'center', fontFamily: INTER,
        fontSize: 54, fontWeight: 900, letterSpacing: '0.08em', color: C.ink, opacity: dieOp,
        transform: `translateY(${26 * (1 - dieIn)}px)`}}>
        THE DVD WAS GOING TO <span style={{color: C.loss}}>DIE.</span>
      </div>

      {/* living room — millions press play */}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', left: 0, top: 0, opacity: homeOp}}>
        <polygon points="880,420 1040,420 1420,1010 500,1010" fill="#FFC46B" fillOpacity="0.10" />
      </svg>
      <div style={{opacity: homeOp}}>
        <ViewFig left={740} />
        <ViewFig left={1050} />
        <div style={{position: 'absolute', left: 545, top: 806, width: 830}}>
          <div style={{height: 96, borderRadius: '34px 34px 0 0', background: 'linear-gradient(180deg,#24365C,#182740)'}} />
          <div style={{height: 52, borderRadius: '0 0 22px 22px', background: '#141F38', marginTop: 6}} />
        </div>
      </div>
      <div style={{position: 'absolute', left: 1505, top: 772, width: 250, opacity: lapOp,
        transform: `translateY(${24 * (1 - lapIn)}px)`}}>
        <div style={{width: 250, height: 156, borderRadius: 10, background: C.card2, border: '3px solid #31456E',
          display: 'grid', placeItems: 'center', boxSizing: 'border-box'}}>
          <div style={{width: 196, height: 108, borderRadius: 6, opacity: 0.8,
            background: 'linear-gradient(135deg,rgba(229,9,20,.75),rgba(255,196,107,.35))'}} />
        </div>
        <div style={{width: 286, height: 16, marginLeft: -18, marginTop: 6, borderRadius: 6, background: '#22355E'}} />
      </div>

      {/* AND QUIETLY, MILLIONS BEGAN TO PRESS PLAY. */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 430, textAlign: 'center', fontFamily: BEBAS,
        fontSize: 72, letterSpacing: 2, color: C.ink,
        opacity: lerp(frame, [29.5 * fps, 29.7 * fps], [0, 1])}}>
        {t >= 29.5 ? line(frame, fps, 29.5, 0.08, 0.45, 52, [['AND'], ['QUIETLY,'], ['MILLIONS'], ['BEGAN'], ['TO'], ['PRESS', C.red], ['PLAY.', C.red]]) : null}
      </div>
    </div>
  );
};
