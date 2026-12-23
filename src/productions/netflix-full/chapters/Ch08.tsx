import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {EASE, lerp, prog} from '../../../components/lib';
import {Counter} from '../../../components/Counter';
import {C, BEBAS, INTER} from '../theme';

// CH 8 — QWIKSTER: THE DISASTER (local 0–38.04). Port of the givemotion partC
// #ch8 timeline, beat-for-beat: price card 1.7, $15.98 slam + +60% flash 5.2 /
// 5.75, wordmark split 8.3–9.6, QWIKSTER glitch 10.3–11.54, the three TWO …
// slams 14.6 / 15.5 / 16.4 (each its own impact), revolt slam 17.3, subscriber
// bleed −800,000 over 18.4–21.9 with the crowd walking away, stock plunge
// −75% (22.8–26.5) + −$12 BILLION (24.5–28.3), 22 DAYS counter 29.9–32.6,
// wound line 34.0. Per the port brief the split wordmark also SLAMS BACK
// together at 13.9–14.25 before the split box exits at 14.3 (the reference
// timeline only has the exit; the rejoin is the brief's explicit beat).

const useT = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {frame, fps, t: frame / fps};
};

const shakeX = (t: number, at: number, amp: number) =>
  t >= at && t <= at + 0.45 ? amp * Math.sin(((t - at) / 0.45) * Math.PI * 4) * (1 - (t - at) / 0.45) : 0;

// slam-in helper: scale from big + blur → 1 over dur, power4.in feel (cubic-in)
const slamP = (t: number, at: number, dur: number) => {
  const p = prog(t, at, dur);
  return p <= 0 ? 0 : p * p * p;
};

// ---- walking-away crowd (V3 env): 10 figures, fade in 18.25 stagger .15,
// walk off + fade 19.0–21.2 stagger .15 ----
const FIG_LEFTS = [120, 295, 470, 645, 820, 995, 1170, 1345, 1520, 1695];
const Figures: React.FC = () => {
  const {t} = useT();
  return (
    <>
      {FIG_LEFTS.map((left, i) => {
        const inP = prog(t, 18.25 + i * 0.15, 0.4);
        const walkP = prog(t, 19.0 + i * 0.15, 2.2);
        const walkE = walkP * walkP; // sine.in feel
        const x = 40 * (0.5 - 0.5 * Math.cos(Math.min(1, inP) * Math.PI)) + 190 * walkE;
        const op = inP * (1 - prog(t, 19.0 + i * 0.15 + 1.5, 0.7));
        if (op <= 0) return null;
        return (
          <div key={i} style={{position: 'absolute', left, top: 196, width: 36, textAlign: 'center',
            opacity: op, transform: `translateX(${x}px)`}}>
            <div style={{width: 20, height: 20, borderRadius: '50%', background: C.loss, margin: '0 auto'}} />
            <div style={{width: 36, height: 38, borderRadius: '16px 16px 5px 5px', marginTop: 3,
              background: 'linear-gradient(180deg,#FF6B4A,#C24A30)'}} />
          </div>
        );
      })}
    </>
  );
};

// one of the three TWO … slam tags — each lands on its OWN impact
const TwoTag: React.FC<{at: number; children: string}> = ({at, children}) => {
  const {t} = useT();
  const p = slamP(t, at, 0.24);
  if (p <= 0) return null;
  return (
    <div style={{position: 'relative', display: 'inline-block', margin: '0 16px', padding: '16px 34px',
      borderRadius: 16, background: C.card, fontFamily: INTER, fontWeight: 900, fontSize: 54,
      color: C.ink, boxShadow: '0 18px 44px rgba(0,0,0,.4)', opacity: p,
      transform: `scale(${1.3 - 0.3 * p})`}}>
      {children}
    </div>
  );
};

export const Ch08: React.FC = () => {
  const {frame, fps, t} = useT();
  const sx = shakeX(t, 5.5, 7) + shakeX(t, 17.6, 10);

  // ---- price card: in 1.7 (back.out), new price slam 5.2, +60% slam 5.75, out 7.3 ----
  const ptIn = prog(t, 1.7, 0.55);
  const ptBack = ptIn <= 0 ? 0 : ptIn >= 1 ? 1 : 1 + 2.2 * Math.pow(ptIn - 1, 3) + 1.2 * Math.pow(ptIn - 1, 2); // back.out(1.5)-ish
  const ptOut = lerp(frame, [7.3 * fps, 7.75 * fps], [1, 0], EASE.power2In);
  const ptY = (1 - ptBack) * 40 + lerp(frame, [7.3 * fps, 7.75 * fps], [0, -50], EASE.power2In);
  const ptScale = 0.9 + 0.1 * ptBack;
  const ptBreathe = t > 2.3 && t < 7.3 ? 1 + 0.008 * Math.sin(((t - 2.3) / 2.4) * Math.PI * 2) : 1;
  const newP = slamP(t, 5.2, 0.3);
  const oldDim = lerp(frame, [5.2 * fps, 5.5 * fps], [1, 0.45]);
  const oldScale = lerp(frame, [5.2 * fps, 5.5 * fps], [1, 0.82]);
  const pctP = slamP(t, 5.75, 0.28);
  const pctPulse = t > 6.1 && t < 7.3 ? 1 + 0.05 * Math.sin(((t - 6.1) / 0.6) * Math.PI) : 1;

  // ---- split wordmark: box in 7.6, halves part 8.3–9.6, QWIKSTER glitch
  // 10.3–11.54, halves slam back 13.9–14.25, box out 14.3 ----
  const spIn = lerp(frame, [7.6 * fps, 7.9 * fps], [0, 1]);
  const spOut = lerp(frame, [14.3 * fps, 14.75 * fps], [1, 0], EASE.power2In);
  const spY = lerp(frame, [14.3 * fps, 14.75 * fps], [0, -44], EASE.power2In);
  const partP = lerp(frame, [8.3 * fps, 9.6 * fps], [0, 1], EASE.cubicInOut);
  const backP = slamP(t, 13.9, 0.35);
  const sep = 90 * partP * (1 - backP);
  const qwOp = t < 10.3 ? 0 : 1;
  // glitch: x jitter keyframes 10.45–10.71, opacity flicker 11.3–11.54
  let qwX = 0;
  if (t >= 10.45 && t < 10.71) {
    const seg = Math.floor((t - 10.45) / 0.05);
    qwX = [-9, 8, -6, 4, 0][Math.min(4, seg)];
  } else if (t >= 10.3 && t < 10.45) qwX = -9 * prog(t, 10.3, 0.15);
  let qwFlick = 1;
  if (t >= 11.3 && t < 11.54) {
    const seg = Math.floor((t - 11.3) / 0.06);
    qwFlick = [0.25, 1, 0.4, 1][Math.min(3, seg)];
  }
  const qwOut = 1 - backP; // glitch name crushed as the halves slam back

  // ---- two group: slams, revolt 17.3, group out 17.9 ----
  const twoOut = lerp(frame, [17.9 * fps, 18.3 * fps], [1, 0], EASE.power2In);
  const twoY = lerp(frame, [17.9 * fps, 18.3 * fps], [0, -40], EASE.power2In);
  const revP = slamP(t, 17.3, 0.3);

  // ---- bleed: box in 18.15, counter 18.4–21.9, pulse 22.0, out 22.15 ----
  const blIn = lerp(frame, [18.15 * fps, 18.65 * fps], [0, 1], EASE.expoOut);
  const blY = lerp(frame, [18.15 * fps, 18.65 * fps], [40, 0], EASE.expoOut);
  const blOut = lerp(frame, [22.15 * fps, 22.55 * fps], [1, 0], EASE.power2In);
  const blPulseP = prog(t, 22.0, 0.46);
  const blPulse = 1 + 0.07 * Math.sin(Math.min(1, blPulseP) * Math.PI);

  // ---- stock: box in 22.5, out 29.3 ----
  const skIn = lerp(frame, [22.5 * fps, 23.0 * fps], [0, 1], EASE.expoOut);
  const skY = lerp(frame, [22.5 * fps, 23.0 * fps], [40, 0], EASE.expoOut);
  const skOut = lerp(frame, [29.3 * fps, 29.7 * fps], [1, 0], EASE.power2In);
  const plungeGlow = 0.7 + 0.3 * Math.sin(frame / 19);

  // ---- days: box in 29.6, counter 29.9–32.6, out 33.6 ----
  const dyIn = lerp(frame, [29.6 * fps, 30.1 * fps], [0, 1], EASE.expoOut);
  const dyY = lerp(frame, [29.6 * fps, 30.1 * fps], [40, 0], EASE.expoOut);
  const dyOut = lerp(frame, [33.6 * fps, 34.0 * fps], [1, 0], EASE.power2In);

  // ---- wound line 34.0, words stagger .07 ----
  const woundWords: Array<[string, string?]> = [
    ['THE'], ['BIGGEST'], ['SELF-INFLICTED', C.loss], ['WOUND', C.loss], ['IN'], ['ITS'], ['HISTORY.'],
  ];

  return (
    <div style={{position: 'absolute', inset: 0, transform: `translateX(${sx}px)`}}>
      <Figures />

      {/* price card */}
      <div style={{position: 'absolute', left: 460, top: 290, width: 1000, textAlign: 'center',
        background: C.card, borderRadius: 22, padding: '44px 0 40px',
        boxShadow: '0 24px 60px rgba(0,0,0,.45)', opacity: ptBack * ptOut,
        transform: `translateY(${ptY}px) scale(${ptScale * ptBreathe})`}}>
        <div style={{fontFamily: INTER, fontSize: 30, fontWeight: 800, letterSpacing: '0.3em', color: C.muted}}>
          COMBINED PLAN
        </div>
        <div style={{marginTop: 20, fontFamily: BEBAS, fontSize: 108, lineHeight: 1.05}}>
          <span style={{color: C.muted, display: 'inline-block', opacity: oldDim, transform: `scale(${oldScale})`}}>$9.99</span>
          <span style={{color: C.muted, margin: '0 28px', fontSize: 80}}>→</span>
          <span style={{color: C.red, display: 'inline-block', opacity: newP,
            transform: `scale(${1.9 - 0.9 * newP})`, filter: `blur(${8 * (1 - newP)}px)`}}>$15.98</span>
        </div>
        <div style={{marginTop: 8, fontFamily: BEBAS, fontSize: 118, color: C.loss, opacity: pctP,
          transform: `scale(${(2.1 - 1.1 * pctP) * pctPulse})`}}>
          +60%
        </div>
      </div>

      {/* split wordmark */}
      <div style={{position: 'absolute', left: 260, top: 330, width: 1400, height: 320,
        opacity: spIn * spOut, transform: `translateY(${spY}px)`}}>
        <div style={{position: 'absolute', top: 0, left: 300, width: 560, background: C.card,
          borderRadius: 20, padding: '36px 0 30px', boxShadow: '0 24px 60px rgba(0,0,0,.45)',
          textAlign: 'right', transform: `translateX(${-sep}px)`}}>
          <span style={{fontFamily: BEBAS, fontSize: 100, color: C.red, marginRight: 6, lineHeight: 1.05}}>NET</span>
          <div style={{fontFamily: INTER, fontSize: 26, fontWeight: 800, letterSpacing: '0.22em',
            marginTop: 12, color: C.muted, textAlign: 'right', marginRight: 10}}>STREAMING</div>
        </div>
        <div style={{position: 'absolute', top: 0, left: 940, width: 560, background: C.card,
          borderRadius: 20, padding: '36px 0 30px', boxShadow: '0 24px 60px rgba(0,0,0,.45)',
          textAlign: 'left', transform: `translateX(${sep}px)`}}>
          <span style={{fontFamily: BEBAS, fontSize: 100, color: C.ink, marginLeft: 6, lineHeight: 1.05}}>FLIX</span>
          <div style={{fontFamily: INTER, fontSize: 26, fontWeight: 800, letterSpacing: '0.22em',
            marginTop: 12, color: C.muted, textAlign: 'left', marginLeft: 10}}>DVD BY MAIL</div>
        </div>
        <div style={{position: 'absolute', left: -260, top: 252, width: 1920, textAlign: 'center',
          fontFamily: BEBAS, fontSize: 96, color: C.loss, letterSpacing: '0.05em',
          opacity: qwOp * qwFlick * qwOut, transform: `translateX(${qwX}px)`,
          textShadow: '0 0 40px rgba(255,107,74,.4)'}}>
          QWIKSTER
        </div>
      </div>

      {/* TWO … slams + revolt */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 360, textAlign: 'center',
        opacity: twoOut, transform: `translateY(${twoY}px)`}}>
        <TwoTag at={14.6}>TWO WEBSITES.</TwoTag>
        <TwoTag at={15.5}>TWO BILLS.</TwoTag>
        <TwoTag at={16.4}>TWO QUEUES.</TwoTag>
        <div style={{marginTop: 64, fontFamily: BEBAS, fontSize: 84, color: C.red, letterSpacing: '0.03em',
          opacity: revP, transform: `scale(${1.45 - 0.45 * revP})`, filter: `blur(${10 * (1 - revP)}px)`}}>
          CUSTOMERS REVOLTED.
        </div>
      </div>

      {/* subscriber bleed −800,000 */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 310, textAlign: 'center',
        opacity: blIn * blOut, transform: `translateY(${blY}px)`}}>
        <div style={{fontFamily: INTER, fontSize: 30, fontWeight: 800, letterSpacing: '0.3em', color: C.muted}}>
          SUBSCRIBERS · ONE QUARTER
        </div>
        <div style={{fontFamily: BEBAS, fontSize: 190, lineHeight: 1.02, color: C.loss,
          transform: `scale(${blPulse})`}}>
          <Counter bare to={-800000} from={0} startSec={18.4} durSec={3.5}
            format={(v) => '−' + Math.round(Math.abs(v)).toLocaleString('en-US')} />
        </div>
      </div>

      {/* stock plunge −75% / −$12 BILLION */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 310, textAlign: 'center',
        opacity: skIn * skOut, transform: `translateY(${skY}px)`}}>
        <div style={{fontFamily: BEBAS, fontSize: 170, lineHeight: 1.02, color: C.loss,
          textShadow: `0 0 ${50 * plungeGlow}px rgba(255,107,74,.4)`}}>
          <Counter bare to={-75} from={0} startSec={22.8} durSec={3.7}
            format={(v) => '−' + Math.round(Math.abs(v)) + '%'} />
        </div>
        <svg width={760} height={90} viewBox="0 0 760 90" style={{display: 'block', margin: '6px auto 0'}}>
          <path d="M10,14 L180,22 L340,34 L500,52 L640,68 L750,82" fill="none" stroke={C.loss}
            strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={1}
            strokeDashoffset={1 - prog(t, 22.8, 3.7)} />
        </svg>
        <div style={{fontFamily: BEBAS, fontSize: 96, lineHeight: 1.02, color: C.ink}}>
          <Counter bare to={12} from={0} startSec={24.5} durSec={3.8}
            format={(v) => '−$' + v.toFixed(1) + ' BILLION'} />
        </div>
        <div style={{fontFamily: INTER, marginTop: 14, fontSize: 30, fontWeight: 800,
          letterSpacing: '0.3em', color: C.muted}}>OF VALUE · GONE</div>
      </div>

      {/* 22 DAYS */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 310, textAlign: 'center',
        opacity: dyIn * dyOut, transform: `translateY(${dyY}px)`}}>
        <div style={{fontFamily: BEBAS, fontSize: 200, lineHeight: 1.02, color: C.amber,
          textShadow: '0 0 44px rgba(255,196,107,.35)'}}>
          <Counter bare to={22} from={0} startSec={29.9} durSec={2.7}
            format={(v) => String(Math.round(v))} />
        </div>
        <div style={{fontFamily: INTER, fontSize: 38, fontWeight: 800, letterSpacing: '0.3em', color: C.muted}}>
          DAYS — THEN KILLED
        </div>
      </div>

      {/* wound line */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 430, textAlign: 'center',
        fontFamily: BEBAS, fontSize: 70, letterSpacing: 2, color: C.ink,
        opacity: lerp(frame, [34.0 * fps, 34.2 * fps], [0, 1])}}>
        {woundWords.map(([w, c], i) => {
          const p = lerp(frame, [(34.0 + i * 0.07) * fps, (34.45 + i * 0.07) * fps], [0, 1], EASE.expoOut);
          return (
            <React.Fragment key={i}>
              <span style={{display: 'inline-block', opacity: p, color: c,
                transform: `translateY(${50 * (1 - p)}px)`, filter: `blur(${8 * (1 - p)}px)`}}>{w}</span>
              {i < woundWords.length - 1 ? ' ' : ''}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
