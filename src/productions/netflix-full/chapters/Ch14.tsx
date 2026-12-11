import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {EASE, easeOutBack, easeOutCubic, lerp, prog} from '../../../components/lib';
import {Counter} from '../../../components/Counter';
import {CrownFinale} from '../../../components/CrownFinale';
import {KineticType} from '../../../components/KineticType';
import {C, BEBAS, INTER} from '../theme';

// CH 14 — THE BIGGEST BET IN HOLLYWOOD (film beats local 0–47.6, plus the V6
// question tail 47.6–55.6 owned by this component, per PORT_SPEC).
// CrownFinale note: the component is portrait-built (its envelope/end-line sit
// at portrait offsets >1080px), so here it renders ONLY the crown draw-on +
// jewels + glow — its envelope/end-line clocks are parked at 99s (never shown)
// and the landscape final envelope + NEVER BET line are rendered locally at
// the reference coordinates. Tail note: VO is locked — the question and the
// end plate are on-screen text only, no narration is implied.

const useT = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {frame, fps, t: frame / fps};
};
const spring01 = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : easeOutBack(x, 2));

const useLine = () => {
  const {frame, fps} = useT();
  const word = (base: number, i: number, text: string, stagger: number, rise: number, color?: string) => {
    const p = lerp(frame, [(base + i * stagger) * fps, (base + i * stagger + 0.45) * fps], [0, 1], EASE.expoOut);
    return (
      <span key={i} style={{display: 'inline-block', opacity: p, transform: `translateY(${rise * (1 - p)}px)`, color, filter: `blur(${8 * (1 - p)}px)`}}>
        {text}
      </span>
    );
  };
  const line = (base: number, stagger: number, rise: number, words: Array<[string, string?]>) => (
    <>
      {words.map(([w, c], i) => (
        <React.Fragment key={i}>
          {word(base, i, w, stagger, rise, c)}
          {i < words.length - 1 ? ' ' : ''}
        </React.Fragment>
      ))}
    </>
  );
  return {line};
};

// chapter markers on the full timeline — they glow as the draw head passes
const TL_MARKERS = [0.07, 0.2, 0.34, 0.48, 0.62, 0.76, 0.89];
const SPARKS: Array<{dx: number; top: number; size: number}> = [
  {dx: -252, top: 6, size: 36}, {dx: 216, top: 6, size: 36}, {dx: -196, top: 118, size: 28},
  {dx: 172, top: 118, size: 28}, {dx: -24, top: -16, size: 44}, {dx: -288, top: 64, size: 26},
];

export const Ch14: React.FC = () => {
  const {frame, fps, t} = useT();
  const {line} = useLine();

  // --- breaking news banner 1.65, out 7.1 ---
  const newsIn = prog(t, 1.65, 0.5);
  const newsOut = lerp(frame, [7.1 * fps, 7.5 * fps], [1, 0], EASE.power2In);

  // --- studio lot backdrop 7.4–19.55, beams sway (frame-pure sine) ---
  const studioIn = prog(t, 7.4, 0.6);
  const studioOut = lerp(frame, [19.55 * fps, 20.0 * fps], [1, 0], EASE.power2In);
  const beamL = t > 7.6 ? 3 * Math.sin(((t - 7.6) / 3.2) * Math.PI) * (t < 14 ? 1 : Math.cos(((t - 14) / 6.4) * Math.PI * 0.5)) : 0;
  const beamR = -beamL;

  // --- takeover stage 7.5, out 19.6 ---
  const stageIn = prog(t, 7.5, 0.3);
  const stageOut = lerp(frame, [19.6 * fps, 20.05 * fps], [1, 0], EASE.power2In);
  const nfP = prog(t, 7.6, 0.55);
  const nfBreathe = t > 8.2 ? 1 + 0.012 * Math.sin((t - 8.2) * 1.9) : 1;
  const cardIn = (at: number, fromX: number) => {
    const p = prog(t, at, 0.55);
    return {opacity: p, x: fromX * (1 - easeOutCubic(p))};
  };
  const wbW = cardIn(9.2, -80), wbH = cardIn(10.35, 80), wbM = cardIn(11.45, 80), wbD = cardIn(12.55, 80);
  const plus = (at: number) => spring01((frame - at * fps) / (0.3 * fps));
  const discIn = prog(t, 13.6, 0.5);
  const discDim = lerp(frame, [15.2 * fps, 16.0 * fps], [0, 1], EASE.sineInOut);
  const wbLineIn = prog(t, 17.2, 0.5);
  const dealIn = prog(t, 17.7, 0.5);

  // --- mini offer 20.2, pulse 22.6, out 26.4 ---
  const moIn = prog(t, 20.2, 0.55);
  const moOut = lerp(frame, [26.4 * fps, 26.8 * fps], [1, 0], EASE.power2In);
  const moPulse = t >= 22.6 && t <= 23.3 ? 1 + 0.045 * Math.sin(((t - 22.6) / 0.7) * Math.PI) : 1;

  // --- full timeline 26.9: bar draws 27.0–30.6, head rides, out 31.1 ---
  const tlIn = prog(t, 26.9, 0.3);
  const tlOut = lerp(frame, [31.1 * fps, 31.5 * fps], [1, 0], EASE.power2In);
  const tlDraw = EASE.expoOut(prog(t, 27.0, 3.6));
  const headOp = lerp(frame, [30.75 * fps, 31.05 * fps], [1, 0]);

  // --- final stack 31.3: members 31.5–34.2, revenue 33.2–35.0 (separate), out 34.95 ---
  const fsIn = prog(t, 31.3, 0.5);
  const fsOut = lerp(frame, [34.95 * fps, 35.3 * fps], [1, 0], EASE.power2In);
  const fsBreathe = t > 34.2 ? 1 + 0.01 * Math.sin((t - 34.2) * 2.1) : 1;

  // --- survive line 35.35, out 37.8 ---
  const survOut = lerp(frame, [37.8 * fps, 38.1 * fps], [1, 0], EASE.power2In);

  // --- crown finale 38.1: draw 38.3–39.55, line 39.5, sparks 39.55,
  //     crown recedes 40.6 (op .22, y-140, scale .94), finale out 45.9 ---
  const crownIn = prog(t, 38.1, 0.25);
  const crownRecede = lerp(frame, [40.6 * fps, 41.1 * fps], [0, 1], EASE.sineInOut);
  const finaleOut = lerp(frame, [45.9 * fps, 46.35 * fps], [1, 0], EASE.power2In);
  const crownLineIn = prog(t, 39.5, 0.5);

  // --- final envelope 41.0: body 41.1, flap 41.85, fill+glow 42.5, pulse 43.3 ---
  const envIn = prog(t, 41.0, 0.25);
  const envBody = EASE.sineInOut(prog(t, 41.1, 0.95));
  const envFlap = EASE.sineInOut(prog(t, 41.85, 0.7));
  const envFill = prog(t, 42.5, 0.55);
  const glowIn = prog(t, 42.5, 0.8);
  const envPulse = t >= 43.3 && t <= 43.84 ? 1 + 0.07 * Math.sin(((t - 43.3) / 0.54) * Math.PI) : 1;
  const envBreathe = t > 43.9 ? 1 + 0.015 * Math.sin((t - 43.9) * 1.8) : 1;

  // --- film end card 46.0 (pulse 46.9), then the whole finale is gone by ~48.2 ---
  const endIn = prog(t, 46.0, 0.6);
  const endOut = lerp(frame, [47.6 * fps, 48.2 * fps], [1, 0], EASE.power2In);
  const subPulse = t >= 46.9 && t <= 47.55 ? 1 + 0.06 * Math.sin(((t - 46.9) / 0.65) * Math.PI) : 1;

  // ================= QUESTION TAIL (47.6–55.6) =================
  // question card in ~48.4, out ~53.2; end plate at ~53.4
  const qIn = prog(t, 48.4, 0.5);
  const qOut = lerp(frame, [53.2 * fps, 53.6 * fps], [1, 0], EASE.power2In);
  const qSubIn = prog(t, 50.6, 0.5);
  const plateIn = prog(t, 53.4, 0.6);
  const plateEnv = EASE.sineInOut(prog(t, 53.7, 0.9));
  const plateSubIn = prog(t, 54.1, 0.5);
  const plateGlow = t > 54.4 ? 0.5 + 0.3 * Math.sin((t - 54.4) * 2.2) : 0;

  const wbCardStyle: React.CSSProperties = {
    background: C.card, border: `3px solid ${C.amber}`, borderRadius: 18, padding: '22px 36px 26px',
    fontFamily: INTER, fontSize: 50, fontWeight: 900, color: C.amber, letterSpacing: '0.04em',
    boxShadow: '0 24px 60px rgba(0,0,0,0.45)',
  };

  return (
    <>
      {/* ===== breaking news ===== */}
      <div style={{position: 'absolute', left: 0, top: 120, width: 1920, textAlign: 'center',
        opacity: newsIn * newsOut, transform: `translateY(${-34 * (1 - easeOutCubic(newsIn)) - 26 * (1 - newsOut) * (t > 7.1 ? 1 : 0)}px)`, zIndex: 6}}>
        <span style={{background: C.red, color: C.ink, fontFamily: INTER, fontSize: 40, fontWeight: 900,
          letterSpacing: '0.2em', padding: '12px 30px 15px', borderRadius: 10, marginRight: 28,
          boxShadow: `0 0 ${30 * (0.6 + 0.4 * Math.sin(t * 3))}px rgba(229,9,20,0.45)`}}>BREAKING</span>
        <span style={{fontFamily: INTER, fontSize: 54, fontWeight: 900, letterSpacing: '0.14em', color: C.ink}}>DECEMBER 5 · 2025</span>
      </div>

      {/* ===== hollywood studio lot backdrop ===== */}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080"
        style={{position: 'absolute', left: 0, top: 0, opacity: studioIn * studioOut, pointerEvents: 'none'}}>
        <polygon points="120,120 215,120 720,1010 400,1010" fill="#FFC46B" opacity={0.05}
          transform={`rotate(${beamL} 167 120)`} />
        <polygon points="1705,120 1800,120 1520,1010 1200,1010" fill="#FFC46B" opacity={0.05}
          transform={`rotate(${beamR} 1752 120)`} />
        <path d="M0,1010 L0,770 Q165,668 330,770 L330,1010 Z" fill="#141F36" stroke="#31456E" strokeWidth={2} />
        <path d="M1590,1010 L1590,800 Q1755,700 1920,800 L1920,1010 Z" fill="#141F36" stroke="#31456E" strokeWidth={2} />
        <polygon points="1680,384 1890,384 1785,302" fill="#16233C" stroke="#31456E" strokeWidth={2} />
        <rect x={1692} y={384} width={186} height={92} fill="#16233C" stroke="#31456E" strokeWidth={2} />
        <ellipse cx={1785} cy={384} rx={93} ry={16} fill="#16233C" stroke="#31456E" strokeWidth={2} />
        <rect x={1712} y={476} width={10} height={180} fill="#16233C" stroke="#31456E" strokeWidth={2} />
        <rect x={1848} y={476} width={10} height={180} fill="#16233C" stroke="#31456E" strokeWidth={2} />
        <rect x={1702} y={566} width={166} height={8} fill="#16233C" stroke="#31456E" strokeWidth={2} />
      </svg>

      {/* ===== takeover stage ===== */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 170, textAlign: 'center',
        opacity: stageIn * stageOut, transform: `translateY(${-44 * (1 - stageOut) * (t > 19.6 ? 1 : 0)}px)`, zIndex: 4}}>
        <div style={{fontFamily: BEBAS, fontSize: 96, color: C.red, lineHeight: 1.05,
          textShadow: '0 0 60px rgba(229,9,20,0.45)',
          opacity: nfP, transform: `scale(${(1.3 - 0.3 * easeOutCubic(nfP)) * nfBreathe})`, filter: `blur(${10 * (1 - nfP)}px)`}}>
          NETFLIX
        </div>
        <div style={{marginTop: 28, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 30}}>
          <div style={{...wbCardStyle, opacity: wbW.opacity, transform: `translateX(${wbW.x}px)`}}>WARNER BROS</div>
          <div style={{fontFamily: INTER, fontSize: 58, fontWeight: 900, color: C.ink, opacity: plus(9.85), transform: `scale(${1.9 - 0.9 * plus(9.85)})`}}>+</div>
          <div style={{...wbCardStyle, opacity: wbH.opacity, transform: `translateX(${wbH.x}px)`}}>HBO</div>
          <div style={{fontFamily: INTER, fontSize: 58, fontWeight: 900, color: C.ink, opacity: plus(10.95), transform: `scale(${1.9 - 0.9 * plus(10.95)})`}}>+</div>
          <div style={{...wbCardStyle, opacity: wbM.opacity, transform: `translateX(${wbM.x}px)`}}>HBO MAX</div>
          <div style={{fontFamily: INTER, fontSize: 58, fontWeight: 900, color: C.ink, opacity: plus(12.05), transform: `scale(${1.9 - 0.9 * plus(12.05)})`}}>+</div>
          <div style={{...wbCardStyle, opacity: wbD.opacity, transform: `translateX(${wbD.x}px)`}}>DC</div>
        </div>
        <div>
          <span style={{display: 'inline-block', marginTop: 18, background: C.card, border: '3px dashed #5A6478',
            borderRadius: 18, padding: '16px 34px 19px', fontFamily: INTER, fontSize: 38, fontWeight: 900,
            color: C.muted, letterSpacing: '0.06em',
            opacity: discIn * (1 - 0.62 * discDim), transform: `translateY(${-16 * (1 - easeOutCubic(discIn)) + 26 * discDim}px)`}}>
            DISCOVERY GLOBAL · SPUN OFF ON ITS OWN
          </span>
        </div>
        {/* $82.7 BILLION — count 11.0–16.6, done chime on the land (see beats) */}
        <div style={{fontFamily: BEBAS, fontSize: 118, color: C.amber, lineHeight: 1.02, marginTop: 26}}>
          <Counter bare to={82.7} from={0} startSec={11.0} durSec={5.6} format={(v) => '$' + v.toFixed(1) + ' BILLION'} />
        </div>
        <div style={{marginTop: 20, fontFamily: INTER, fontSize: 42, fontWeight: 900, letterSpacing: '0.22em',
          color: C.muted, opacity: wbLineIn, transform: `translateY(${24 * (1 - easeOutCubic(wbLineIn))}px)`}}>
          THE BIGGEST TAKEOVER IN MOVIE HISTORY
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, width: 1920, top: 616, textAlign: 'center', fontFamily: INTER,
        fontSize: 30, fontWeight: 900, letterSpacing: '0.06em', color: C.ink,
        opacity: dealIn * stageOut, transform: `translateY(${20 * (1 - easeOutCubic(dealIn))}px)`, zIndex: 4}}>
        <span style={{color: C.amber}}>$27.75</span> PER SHARE = <span style={{color: C.amber}}>$23.25</span> CASH +{' '}
        <span style={{color: C.amber}}>$4.50</span> NETFLIX STOCK · CLOSE IN <span style={{color: C.amber}}>12–18 MONTHS</span>
      </div>

      {/* ===== refused then, buying now ===== */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 330, textAlign: 'center', opacity: moIn * moOut,
        transform: `translateY(${36 * (1 - easeOutCubic(moIn))}px)`, zIndex: 4}}>
        <div style={{display: 'inline-block', fontFamily: INTER, fontSize: 54, fontWeight: 900, color: C.muted,
          textDecoration: 'line-through', textDecorationColor: C.loss, textDecorationThickness: 6}}>
          REFUSED FOR $50 MILLION · 2000
        </div>
        <div style={{fontSize: 70, color: C.amber, margin: '26px 0'}}>↓</div>
        <div style={{fontFamily: INTER, fontSize: 68, fontWeight: 900, color: C.ink, transform: `scale(${moPulse})`}}>
          NOW BUYING THE STUDIO SYSTEM ITSELF.
        </div>
      </div>

      {/* ===== full timeline 1997 → 2025, markers glow as the head passes ===== */}
      <div style={{position: 'absolute', left: 200, top: 470, width: 1520, opacity: tlIn * tlOut, zIndex: 4}}>
        <div style={{position: 'relative', width: 1520, height: 8, borderRadius: 4, transformOrigin: 'left',
          transform: `scaleX(${tlDraw})`, background: 'linear-gradient(90deg,#E50914,#FFC46B)',
          boxShadow: '0 0 24px rgba(255,196,107,0.55)'}} />
        <div style={{position: 'absolute', top: -11, left: tlDraw * 1490, width: 30, height: 30, borderRadius: '50%',
          background: C.amber, boxShadow: '0 0 30px 10px rgba(255,196,107,0.65)', opacity: headOp}} />
        {TL_MARKERS.map((f, i) => {
          const lit = tlDraw >= f ? 1 : 0;
          const glowPulse = lit ? 0.7 + 0.3 * Math.sin(t * 3 + i) : 0;
          return (
            <div key={i} style={{position: 'absolute', top: -6, left: f * 1520 - 10, width: 20, height: 20,
              borderRadius: '50%', background: lit ? C.amber : '#2A3852',
              border: `2px solid ${lit ? C.amber : 'rgba(245,239,224,0.35)'}`,
              boxShadow: lit ? `0 0 ${16 * glowPulse + 6}px rgba(255,196,107,0.85)` : 'none'}} />
          );
        })}
        <div style={{position: 'absolute', top: 30, left: 0, fontFamily: INTER, fontSize: 30, fontWeight: 800, color: C.muted, letterSpacing: '0.12em'}}>1997</div>
        <div style={{position: 'absolute', top: 30, right: 0, fontFamily: INTER, fontSize: 30, fontWeight: 800, color: C.muted, letterSpacing: '0.12em'}}>2025</div>
      </div>

      {/* ===== final stack — two separate count events ===== */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 210, textAlign: 'center',
        opacity: fsIn * fsOut, transform: `translateY(${40 * (1 - easeOutCubic(fsIn))}px) scale(${fsBreathe})`, zIndex: 4}}>
        <div style={{fontFamily: BEBAS, fontSize: 150, color: C.red, lineHeight: 1.02}}>
          <Counter bare to={325} from={0} startSec={31.5} durSec={2.7} format={(v) => String(Math.round(v))} />
        </div>
        <div style={{fontFamily: INTER, fontSize: 36, fontWeight: 800, letterSpacing: '0.3em', color: C.muted}}>MILLION MEMBERS</div>
        <div style={{fontFamily: BEBAS, fontSize: 110, color: C.green, lineHeight: 1.02, marginTop: 44}}>
          <Counter bare to={45.2} from={0} startSec={33.2} durSec={1.8} format={(v) => '$' + v.toFixed(1)} />
        </div>
        <div style={{fontFamily: INTER, fontSize: 36, fontWeight: 800, letterSpacing: '0.3em', color: C.muted}}>BILLION · 2025</div>
      </div>

      {/* ===== survive line ===== */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 400, textAlign: 'center', fontFamily: BEBAS,
        fontSize: 76, letterSpacing: 2, color: C.ink, opacity: survOut,
        transform: `translateY(${-32 * (1 - survOut) * (t > 37.8 ? 1 : 0)}px)`}}>
        {t >= 35.35 ? line(35.35, 0.07, 50, [['IT'], ['DID'], ['NOT'], ['JUST'], ['SURVIVE'], ['EVERY'], ['CRISIS.']]) : null}
      </div>

      {/* ===== crown finale (CrownFinale draw-on) + sparkles + crown line ===== */}
      <div style={{position: 'absolute', left: 0, top: -162, width: 1920, height: 1080,
        opacity: crownIn * (1 - 0.78 * crownRecede) * finaleOut,
        transform: `translateY(${-140 * crownRecede}px) scale(${1 - 0.06 * crownRecede})`, zIndex: 4}}>
        <CrownFinale drawAtSec={38.3} drawDurSec={1.25} jewelsAtSec={39.3}
          envelopeAtSec={99} endLineAtSec={99} />
      </div>
      <div style={{position: 'absolute', left: 0, width: 1920, top: 300, textAlign: 'center',
        opacity: crownIn * (1 - 0.78 * crownRecede) * finaleOut,
        transform: `translateY(${-140 * crownRecede}px) scale(${1 - 0.06 * crownRecede})`, zIndex: 5, pointerEvents: 'none'}}>
        {SPARKS.map((s, i) => {
          const p = spring01((frame - (39.55 + i * 0.12) * fps) / (0.35 * fps));
          const tw = t > 40 ? 0.65 + 0.35 * Math.sin(t * 4 + i * 1.7) : 1;
          return (
            <span key={i} style={{position: 'absolute', left: '50%', marginLeft: s.dx, top: s.top,
              fontSize: s.size, lineHeight: 1, color: C.amber, opacity: p * tw,
              transform: `scale(${p})`}}>✦</span>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: 0, width: 1920, top: 556, textAlign: 'center', fontFamily: INTER,
        fontSize: 66, fontWeight: 900, color: C.ink, opacity: crownLineIn * finaleOut,
        transform: `translateY(${24 * (1 - easeOutCubic(crownLineIn)) - 140 * crownRecede}px)`}}>
        IT TURNED EVERY CRISIS INTO A <span style={{color: C.amber}}>CROWN.</span>
      </div>

      {/* ===== final envelope + glow ===== */}
      <div style={{position: 'absolute', left: 560, top: 210, width: 800, height: 600, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(229,9,20,0.35), rgba(229,9,20,0) 65%)',
        opacity: glowIn * finaleOut, pointerEvents: 'none'}} />
      <div style={{position: 'absolute', left: 680, top: 330, width: 560, height: 362,
        opacity: envIn * finaleOut, transform: `scale(${envPulse * envBreathe})`, zIndex: 4}}>
        <svg width={560} height={362} viewBox="0 0 620 400">
          <path d="M16,84 L310,282 L604,84 L604,368 Q604,386 586,386 L34,386 Q16,386 16,368 Z" fill={C.red} opacity={envFill} />
          <rect x={16} y={70} width={588} height={316} rx={16} fill="none" stroke={C.ink} strokeWidth={7}
            pathLength={1} strokeDasharray={1} strokeDashoffset={1 - envBody} />
          <path d="M16,84 L310,282 L604,84" fill="none" stroke={C.ink} strokeWidth={7}
            pathLength={1} strokeDasharray={1} strokeDashoffset={1 - envFlap} />
        </svg>
      </div>
      <div style={{position: 'absolute', left: 0, width: 1920, top: 790, textAlign: 'center', fontFamily: BEBAS,
        fontSize: 72, letterSpacing: 2, color: C.ink, opacity: finaleOut}}>
        {t >= 43.7 ? line(43.7, 0.09, 52, [['NEVER'], ['BET'], ['AGAINST'], ['THE'], ['RED', C.red], ['ENVELOPE.', C.red]]) : null}
      </div>

      {/* ===== film end card (46.0) — fades with the finale by 48.2 ===== */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 300, textAlign: 'center',
        opacity: endIn * endOut, transform: `scale(${0.94 + 0.06 * easeOutCubic(endIn)})`, zIndex: 5}}>
        <div style={{fontFamily: BEBAS, fontSize: 110, color: C.red, lineHeight: 1.05}}>NETFLIX</div>
        <div style={{marginTop: 24, fontFamily: INTER, fontSize: 40, fontWeight: 800, letterSpacing: '0.3em', color: C.muted}}>
          THE FULL STORY · 1997 – 2025
        </div>
        <div>
          <span style={{display: 'inline-block', marginTop: 52, padding: '16px 34px', borderRadius: 16, background: C.card,
            border: `3px solid ${C.red}`, fontFamily: INTER, fontSize: 40, fontWeight: 900, color: C.ink,
            boxShadow: '0 18px 44px rgba(0,0,0,0.4)', transform: `scale(${subPulse})`}}>
            SUBSCRIBE FOR MORE STORIES
          </span>
        </div>
      </div>

      {/* ================= QUESTION TAIL ================= */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 300, textAlign: 'center',
        opacity: qIn * qOut, transform: `translateY(${36 * (1 - easeOutCubic(qIn))}px)`, zIndex: 6}}>
        <div style={{fontFamily: INTER, fontSize: 34, fontWeight: 800, letterSpacing: '0.34em', color: C.amber}}>
          ONE QUESTION FOR YOU
        </div>
      </div>
      {t >= 48.4 ? (
        <KineticType
          words={[
            {text: 'WOULD'}, {text: 'YOU'}, {text: 'HAVE'}, {text: 'BOUGHT'},
            {text: 'NETFLIX', color: C.red}, {text: 'FOR'},
            {text: '$50', color: C.gold}, {text: 'MILLION?', color: C.gold},
          ]}
          startSec={48.8} staggerSec={0.11} risePx={52} fontSize={92} letterSpacing={2}
          style={{position: 'absolute', top: 380, width: 1920, textAlign: 'center', padding: '0 120px',
            boxSizing: 'border-box', opacity: qOut, zIndex: 6}} />
      ) : null}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 620, textAlign: 'center', fontFamily: INTER,
        fontSize: 44, fontWeight: 800, color: C.muted, opacity: qSubIn * qOut,
        transform: `translateY(${20 * (1 - easeOutCubic(qSubIn))}px)`, zIndex: 6}}>
        Drop your answer in the comments.
      </div>

      {/* ===== ON TOP DOCUMENTARY end plate (~53.4) ===== */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 250, textAlign: 'center',
        opacity: plateIn, transform: `scale(${0.94 + 0.06 * easeOutCubic(plateIn)})`, zIndex: 6}}>
        <svg width={300} height={196} viewBox="0 0 620 400" style={{display: 'block', margin: '0 auto'}}>
          <path d="M16,84 L310,282 L604,84 L604,368 Q604,386 586,386 L34,386 Q16,386 16,368 Z" fill={C.red} opacity={plateEnv} />
          <rect x={16} y={70} width={588} height={316} rx={16} fill="none" stroke={C.red} strokeWidth={10}
            pathLength={1} strokeDasharray={1} strokeDashoffset={1 - plateEnv} />
          <path d="M16,84 L310,282 L604,84" fill="none" stroke={C.red} strokeWidth={10}
            pathLength={1} strokeDasharray={1} strokeDashoffset={1 - plateEnv} />
        </svg>
        <div style={{fontFamily: BEBAS, fontSize: 104, letterSpacing: 4, color: C.ink, marginTop: 30,
          textShadow: `0 0 ${34 * plateGlow}px rgba(229,9,20,0.55)`}}>
          ON TOP <span style={{color: C.red}}>DOCUMENTARY</span>
        </div>
        <div style={{marginTop: 26, fontFamily: INTER, fontSize: 40, fontWeight: 800, letterSpacing: '0.3em',
          color: C.amber, opacity: plateSubIn, transform: `translateY(${20 * (1 - easeOutCubic(plateSubIn))}px)`}}>
          SUBSCRIBE FOR THE NEXT STORY
        </div>
      </div>
    </>
  );
};
