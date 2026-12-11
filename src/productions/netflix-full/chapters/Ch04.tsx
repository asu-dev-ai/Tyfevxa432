import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {EASE, easeOutBack, easeOutCubic, lerp, pathPointAt, prog} from '../../../components/lib';
import {Counter} from '../../../components/Counter';
import {Stamp} from '../../../components/Stamp';
import {ChartLine} from '../../../components/ChartLine';
import {C, BEBAS, INTER} from '../theme';

// CH 4 — THE CRASH AND THE LAUGH (local 0–36.24). Port of the givemotion partB
// #ch4 timeline + the scene-level #chart4 / #chart4b charts, beat-for-beat at
// the film's local times. The shell owns the chapter card, captions and
// timeline; this renders only the scenes. One task-directed addition: the
// REJECTED stamp lands on the Dallas $50M card at 9.3s (the Ch1 verdict
// returning for the laugh beat) and exits with the card — it has no separate
// timeline entry in the reference.

const useT = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {frame, fps, t: frame / fps};
};
const spring01 = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : easeOutBack(x, 2));

/** polyline path through values scaled 0..max into a w×h box */
const chartD = (values: number[], w: number, h: number, max: number, pad = 12) =>
  values
    .map((v, i) => {
      const x = pad + (i * (w - 2 * pad)) / (values.length - 1);
      const y = h - pad - (v / max) * (h - 2 * pad);
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
const chartFillD = (values: number[], w: number, h: number, max: number, pad = 12) =>
  chartD(values, w, h, max, pad) + ` L${w - pad},${h} L${pad},${h} Z`;

/** decaying shake offset (the reference shake() beats) */
const shakeX = (t: number, at: number, amp: number, dur = 0.3) =>
  t >= at && t <= at + dur
    ? Math.sin(((t - at) / dur) * Math.PI * 6) * amp * (1 - (t - at) / dur)
    : 0;

const word = (frame: number, fps: number, base: number, i: number, stag: number, text: string, color?: string) => {
  const p = lerp(frame, [(base + i * stag) * fps, (base + i * stag + 0.5) * fps], [0, 1], EASE.expoOut);
  return (
    <span key={i} style={{display: 'inline-block', opacity: p, transform: `translateY(${60 * (1 - p)}px)`, color, filter: `blur(${9 * (1 - p)}px)`}}>
      {text}
    </span>
  );
};
const line = (frame: number, fps: number, base: number, stag: number, words: Array<[string, string?]>) => (
  <>
    {words.map(([w, c], i) => (
      <React.Fragment key={i}>
        {word(frame, fps, base, i, stag, w, c)}
        {i < words.length - 1 ? ' ' : ''}
      </React.Fragment>
    ))}
  </>
);
/** char-by-char rise (dates / kickers) */
const chars = (frame: number, fps: number, base: number, stag: number, text: string, dy = 90) =>
  text.split('').map((ch, i) => {
    const p = lerp(frame, [(base + i * stag) * fps, (base + i * stag + 0.5) * fps], [0, 1], EASE.expoOut);
    return (
      <span key={i} style={{display: 'inline-block', opacity: p, transform: `translateY(${dy * (1 - p)}px)`, filter: `blur(${10 * (1 - p)}px)`}}>
        {ch === ' ' ? ' ' : ch}
      </span>
    );
  });

const LAB: React.CSSProperties = {fontFamily: INTER, fontSize: 30, fontWeight: 800, letterSpacing: '0.3em', textIndent: '0.3em', color: C.muted};
const NUM: React.CSSProperties = {fontFamily: BEBAS, fontVariantNumeric: 'tabular-nums', lineHeight: 1.02};

// boardroom silhouettes behind the Dallas card (reference #board4)
const BOARD_X = [300, 580, 860, 1140, 1420];
const Boardroom: React.FC = () => {
  const {frame, fps, t} = useT();
  const op = Math.min(
    lerp(frame, [6.0 * fps, 6.7 * fps], [0, 0.85], EASE.sineOut),
    lerp(frame, [12.45 * fps, 12.85 * fps], [0.85, 0]),
  );
  if (t < 6.0) return null;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: op}}>
      {BOARD_X.map((x, i) => (
        <React.Fragment key={i}>
          <div style={{position: 'absolute', left: x + 24, top: 618, width: 44, height: 44, borderRadius: '50%', background: '#2A4066'}} />
          <div style={{position: 'absolute', left: x, top: 658, width: 92, height: 50, borderRadius: '42px 42px 0 0', background: 'linear-gradient(180deg,#2A4066,#1A2947)'}} />
        </React.Fragment>
      ))}
      <div style={{position: 'absolute', left: 210, top: 700, width: 1500, height: 28, borderRadius: 10, background: '#22355E', boxShadow: '0 18px 40px rgba(0,0,0,.5)'}} />
    </div>
  );
};

// red envelope that pops then drifts off (reference .envS in ch4)
const EnvSlide: React.FC<{atSec: number; left: number; driftX: number; driftDur: number}> = ({atSec, left, driftX, driftDur}) => {
  const {frame, fps, t} = useT();
  if (t < atSec) return null;
  const pop = spring01((frame - atSec * fps) / (0.3 * fps));
  const drift = prog(t, atSec + 0.3, driftDur);
  const de = EASE.sineInOut(drift);
  const out = lerp(frame, [22.5 * fps, 22.9 * fps], [1, 0]);
  return (
    <div style={{position: 'absolute', left, top: 800, width: 120, opacity: out,
      transform: `translate(${driftX * de}px, ${-30 * de}px) scale(${0.4 + 0.6 * pop})`,
      filter: 'drop-shadow(0 14px 24px rgba(0,0,0,.5))'}}>
      <svg viewBox="0 0 120 84" width={120} height={84}>
        <rect x="4" y="6" width="112" height="72" rx="8" fill={C.red} />
        <path d="M4,14 L60,52 L116,14" fill="none" stroke={C.ink} strokeWidth="5" />
      </svg>
    </div>
  );
};

const CHART4_VALS = [40, 85, 100, 35, 15];
const CHART4B_VALS = [150, 272, 501, 682, 997];

export const Ch04: React.FC = () => {
  const {frame, fps, t} = useT();

  // --- crash chart (#chart4): draws 1.8–5.6, out 5.9 ---
  const chart4Out = lerp(frame, [5.9 * fps, 6.3 * fps], [1, 0], EASE.power2In);
  const rider4Op = lerp(frame, [3.7 * fps, 4.0 * fps], [0, 1]);

  // --- cash box: in 1.9, out 5.9 ---
  const cashIn = lerp(frame, [1.9 * fps, 2.4 * fps], [0, 1], EASE.expoOut);
  const cashOut = lerp(frame, [5.9 * fps, 6.3 * fps], [1, 0], EASE.power2In);
  const cashOp = Math.min(cashIn, cashOut);
  const cashY = 40 * (1 - cashIn) - 40 * (1 - cashOut);
  const cashNumP = prog(t, 2.2, 1.2);
  const cashNumScale = 0.82 + 0.18 * easeOutCubic(cashNumP) + (t > 3.4 ? 0.012 * Math.sin((t - 3.4) * 3.2) : 0);

  // --- Dallas card: in 6.3 (back.out), out with HA group 12.5 ---
  const dallasIn = prog(t, 6.3, 0.55);
  const dallasOp = Math.min(dallasIn <= 0 ? 0 : 1, lerp(frame, [12.5 * fps, 12.95 * fps], [1, 0], EASE.power2In));
  const dallasX = 480 * (1 - lerp(frame, [12.5 * fps, 12.95 * fps], [0, 1], EASE.power2In));
  const dallasScale = 0.92 + 0.08 * easeOutBack(dallasIn, 1.6);
  const dallasGlow = t > 6.85 ? 0.5 + 0.5 * Math.sin((t - 6.85) * 2.1) : 0;

  // --- HA HA HA: slams at 9.6 / 10.2 / 10.8 ---
  const ha = (atSec: number, dur: number) => {
    const p = prog(t, atSec, dur);
    const slam = p * p * p; // power4.in-style accelerating slam
    return {op: p <= 0 ? 0 : dallasOp, scale: 2.1 - 1.1 * slam};
  };
  const ha1 = ha(9.6, 0.22);
  const ha2 = ha(10.2, 0.22);
  const ha3p = prog(t, 10.8, 0.24);
  const ha3 = {op: ha3p <= 0 ? 0 : dallasOp, scale: 2.3 - 1.3 * ha3p * ha3p * ha3p};

  // --- survived line: in 13.1, out 15.9 ---
  const survOp = Math.min(lerp(frame, [13.1 * fps, 13.3 * fps], [0, 1]), lerp(frame, [15.9 * fps, 16.25 * fps], [1, 0], EASE.power2In));

  // --- cuts group: out 22.5 ---
  const cutsOut = lerp(frame, [22.5 * fps, 22.9 * fps], [1, 0], EASE.power2In);
  const cutP = spring01((frame - 16.6 * fps) / (0.28 * fps));
  const staffIn = lerp(frame, [17.8 * fps, 18.3 * fps], [0, 1], EASE.expoOut);
  const barP = prog(t, 18.4, 2.0);
  const barScale = 1 - 0.33 * (barP < 0.5 ? 2 * barP * barP : 1 - Math.pow(-2 * barP + 2, 2) / 2);
  const iconsIn = lerp(frame, [17.9 * fps, 18.35 * fps], [0, 1], EASE.expoOut);

  // --- IPO group: in 22.9, out 31.4 ---
  const ipoOp = Math.min(lerp(frame, [22.9 * fps, 23.2 * fps], [0, 1]), lerp(frame, [31.4 * fps, 31.85 * fps], [1, 0], EASE.power2In));
  const ipoY = -50 * (1 - lerp(frame, [31.4 * fps, 31.85 * fps], [0, 1], EASE.power2In));
  const pricePop = spring01((frame - 23.3 * fps) / (0.3 * fps));

  // --- revenue chart (#chart4b): fades in 23.6, draws 24.0–29.2, out 31.3 ---
  const chart4bOp = Math.min(lerp(frame, [23.6 * fps, 24.0 * fps], [0, 1]), lerp(frame, [31.3 * fps, 31.7 * fps], [1, 0], EASE.power2In));
  const d4b = chartD(CHART4B_VALS, 1400, 250, 1000);
  const p4b = EASE.sineInOut(prog(t, 24.0, 5.2));
  const riderPt = pathPointAt(d4b, Math.max(0.001, p4b));
  const riderIdx = p4b * (CHART4B_VALS.length - 1);
  const riderLo = Math.floor(riderIdx);
  const riderVal = CHART4B_VALS[riderLo] + (CHART4B_VALS[Math.min(4, riderLo + 1)] - CHART4B_VALS[riderLo]) * (riderIdx - riderLo);

  // --- future line: in 31.8, holds to the shell exit (breathes) ---
  const futureOp = lerp(frame, [31.8 * fps, 32.0 * fps], [0, 1]);
  const futureBreathe = t > 32.3 ? 1 + 0.008 * Math.sin((t - 32.3) * 2.4) : 1;

  const wrapShake = shakeX(t, 11.04, 8);

  return (
    <div style={{position: 'absolute', inset: 0, transform: `translateX(${wrapShake}px)`}}>
      {/* dot-com crash chart */}
      <div style={{position: 'absolute', left: 200, top: 270, opacity: chart4Out}}>
        <ChartLine d={chartD(CHART4_VALS, 1520, 480, 100)} fillD={chartFillD(CHART4_VALS, 1520, 480, 100)}
          width={1520} height={480} drawStartSec={1.8} drawDurSec={3.8}
          stroke={C.loss} strokeWidth={7} dotColor={C.loss} dotRadius={11} dotPulse
          fillColor={C.loss} fillMaxOpacity={0.16} />
        <div style={{position: 'absolute', left: 648, top: 6, fontFamily: INTER, fontSize: 34, fontWeight: 900,
          color: C.loss, opacity: rider4Op, textShadow: '0 2px 14px rgba(0,0,0,.7)'}}>THE BUBBLE BURSTS</div>
        <div style={{display: 'flex', justifyContent: 'space-between', width: 1520, marginTop: 6,
          fontFamily: INTER, fontSize: 24, fontWeight: 800, color: C.muted}}>
          {['1998', '1999', '2000', '2001', '2002'].map((y) => <span key={y}>{y}</span>)}
        </div>
      </div>

      {/* cash drain */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 300, textAlign: 'center', opacity: cashOp, transform: `translateY(${cashY}px)`}}>
        <div style={LAB}>NETFLIX · 2000</div>
        <div style={{...NUM, fontSize: 118, color: C.loss, marginTop: 8, transform: `scale(${cashNumScale})`,
          filter: `blur(${8 * (1 - easeOutCubic(cashNumP))}px)`, textShadow: '0 0 44px rgba(255,107,74,.35)'}}>LOSING MILLIONS</div>
        <div style={{fontFamily: INTER, fontSize: 34, fontWeight: 800, letterSpacing: '0.3em', textIndent: '0.3em', color: C.muted, marginTop: 10}}>
          CASH BURNING · INVESTORS GONE
        </div>
      </div>

      <Boardroom />

      {/* Dallas $50M offer card */}
      <div style={{position: 'absolute', left: 480, top: 240, width: 960, boxSizing: 'content-box',
        border: `3px solid ${C.amber}`, borderRadius: 22, background: C.card, padding: '40px 50px',
        textAlign: 'center', opacity: dallasOp,
        transform: `translate(${dallasX}px, ${90 * (1 - easeOutBack(dallasIn, 1.6))}px) scale(${dallasScale})`,
        boxShadow: `0 24px 60px rgba(0,0,0,.45), 0 0 ${30 + 40 * dallasGlow}px rgba(255,196,107,${0.12 + 0.15 * dallasGlow})`}}>
        <div style={{...LAB, color: C.amber}}>DALLAS · FOR SALE</div>
        <div style={{...NUM, fontSize: 88, color: C.ink, marginTop: 10}}>NETFLIX</div>
        <div style={{...NUM, fontSize: 110, color: C.amber, marginTop: 8}}>$50 MILLION</div>
      </div>
      {/* the Ch1 verdict returns on the offer (task-directed; exits with the card) */}
      <div style={{opacity: lerp(frame, [12.5 * fps, 12.95 * fps], [1, 0], EASE.power2In)}}>
        <Stamp text="REJECTED" fallStartFrame={271} landFrame={279} top={428} width={560} fontSize={88} />
      </div>

      {/* the laugh */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 720, textAlign: 'center',
        transform: `translateX(${dallasX}px)`}}>
        <span style={{display: 'inline-block', fontFamily: BEBAS, fontSize: 70, color: C.amber, margin: '0 26px', opacity: ha1.op, transform: `scale(${ha1.scale})`}}>HA.</span>
        <span style={{display: 'inline-block', fontFamily: BEBAS, fontSize: 100, color: C.amber, margin: '0 26px', opacity: ha2.op, transform: `scale(${ha2.scale})`}}>HA.</span>
        <span style={{display: 'inline-block', fontFamily: BEBAS, fontSize: 140, color: C.loss, margin: '0 26px', opacity: ha3.op, transform: `scale(${ha3.scale})`}}>HA!</span>
      </div>

      {/* SO THEY SURVIVED. */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 430, textAlign: 'center', fontFamily: BEBAS,
        fontSize: 110, letterSpacing: 2, color: C.ink, opacity: survOp,
        transform: `translateY(${-40 * (1 - lerp(frame, [15.9 * fps, 16.25 * fps], [0, 1], EASE.power2In))}px)`}}>
        {t >= 13.1 ? line(frame, fps, 13.1, 0.12, [['SO'], ['THEY'], ['SURVIVED.', C.green]]) : null}
      </div>

      {/* costs cut + staff cut */}
      {t >= 16.6 ? (
        <div style={{position: 'absolute', left: 300, top: 330, padding: '16px 34px', borderRadius: 16,
          background: C.card, fontFamily: INTER, fontSize: 48, fontWeight: 900, color: C.ink,
          boxShadow: '0 18px 44px rgba(0,0,0,.4)', opacity: cutsOut, transform: `scale(${1.8 - 0.8 * cutP})`}}>
          COSTS CUT
        </div>
      ) : null}
      <div style={{position: 'absolute', left: 1060, top: 300, width: 560, opacity: staffIn * cutsOut,
        transform: `translateX(${60 * (1 - staffIn)}px)`}}>
        <div style={LAB}>STAFF</div>
        <div style={{marginTop: 26, width: 560, height: 54, borderRadius: 12, background: 'rgba(245,239,224,.12)', overflow: 'hidden'}}>
          <div style={{width: '100%', height: '100%', background: C.amber, transformOrigin: 'left', transform: `scaleX(${barScale})`}} />
        </div>
        <div style={{...NUM, fontSize: 84, color: C.ink, marginTop: 14}}>
          <Counter bare to={200} from={300} startSec={18.4} durSec={2.0} format={(v) => String(Math.round(v))} />
        </div>
      </div>
      {/* staff figures: three leave as the bar shrinks */}
      <div style={{position: 'absolute', left: 1060, top: 552, width: 560, display: 'flex', gap: 14, opacity: iconsIn * cutsOut,
        transform: `translateY(${16 * (1 - iconsIn)}px)`}}>
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
          const gone = i % 3 === 2;
          const gi = Math.floor(i / 3);
          const gp = gone ? prog(t, 19.3 + gi * 0.3, 0.8) : 0;
          const ge = EASE.sineInOut(gp);
          return (
            <div key={i} style={{width: 40, textAlign: 'center', opacity: gone ? 1 - 0.84 * ge : 1, transform: `translateY(${14 * ge}px)`}}>
              <div style={{width: 19, height: 19, borderRadius: '50%', background: C.amber, margin: '0 auto'}} />
              <div style={{width: 40, height: 36, borderRadius: '16px 16px 6px 6px', marginTop: 3, background: 'linear-gradient(180deg,#FFC46B,#C98F2E)'}} />
            </div>
          );
        })}
      </div>

      <EnvSlide atSec={19.6} left={180} driftX={300} driftDur={2.4} />
      <EnvSlide atSec={20.3} left={880} driftX={300} driftDur={2.2} />
      <EnvSlide atSec={21.0} left={1560} driftX={280} driftDur={2.0} />

      {/* IPO */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 0, textAlign: 'center', opacity: ipoOp, transform: `translateY(${ipoY}px)`}}>
        <div style={{...NUM, fontSize: 104, color: C.ink, marginTop: 130}}>
          {t >= 22.9 ? chars(frame, fps, 23.0, 0.035, 'MAY 29 · 2002', 100) : null}
        </div>
        <div style={{marginTop: 70, display: 'flex', justifyContent: 'center', gap: 190}}>
          <div style={{transform: `scale(${0.6 + 0.4 * pricePop})`, opacity: pricePop <= 0 ? 0 : 1}}>
            <div style={{...NUM, fontSize: 130, color: C.green}}>$15</div>
            <div style={{...LAB, marginTop: 10}}>PER SHARE</div>
          </div>
          <div>
            <div style={{...NUM, fontSize: 130, color: C.green}}>
              <Counter bare to={82.5} from={0} startSec={26.3} durSec={3.0} format={(v) => '$' + v.toFixed(1) + 'M'} />
            </div>
            <div style={{...LAB, marginTop: 10}}>RAISED</div>
          </div>
        </div>
      </div>

      {/* revenue chart under the IPO numbers */}
      <div style={{position: 'absolute', left: 264, top: 474, ...LAB, color: C.green, opacity: chart4bOp}}>NETFLIX REVENUE</div>
      <div style={{position: 'absolute', left: 260, top: 520, opacity: chart4bOp}}>
        <ChartLine d={d4b} fillD={chartFillD(CHART4B_VALS, 1400, 250, 1000)} width={1400} height={250}
          drawStartSec={24.0} drawDurSec={5.2} stroke={C.green} strokeWidth={7}
          dotColor={C.green} dotRadius={10} dotPulse fillColor={C.green} fillMaxOpacity={0.15} />
        {p4b > 0 ? (
          <div style={{position: 'absolute', left: riderPt.x - 20, top: Math.max(0, riderPt.y - 58),
            fontFamily: INTER, fontSize: 34, fontWeight: 900, color: C.green, whiteSpace: 'nowrap',
            textShadow: '0 2px 14px rgba(0,0,0,.7)'}}>${Math.round(riderVal)}M</div>
        ) : null}
        <div style={{display: 'flex', justifyContent: 'space-between', width: 1400, marginTop: 6,
          fontFamily: INTER, fontSize: 24, fontWeight: 800, color: C.muted}}>
          {['2002', '2003', '2004', '2005', '2006'].map((y) => <span key={y}>{y}</span>)}
        </div>
      </div>

      {/* IT BOUGHT ITSELF A FUTURE. */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 450, textAlign: 'center', fontFamily: BEBAS,
        fontSize: 84, letterSpacing: 2, color: C.ink, opacity: futureOp, transform: `scale(${futureBreathe})`}}>
        {t >= 31.8 ? line(frame, fps, 31.8, 0.09, [['IT'], ['BOUGHT'], ['ITSELF'], ['A'], ['FUTURE.', C.green]]) : null}
      </div>
    </div>
  );
};
