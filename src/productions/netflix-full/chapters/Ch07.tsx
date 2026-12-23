import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {EASE, easeOutCubic, lerp, prog} from '../../../components/lib';
import {Counter} from '../../../components/Counter';
import {C, BEBAS, INTER} from '../theme';

// CH 7 — THE KING FALLS (local 0–30.20). Port of the givemotion partC #ch7
// timeline, beat-for-beat: date chars 1.6, Blockbuster wordmark in 2.4, cracks
// 8.3/8.45, the fall 9.2, BANKRUPT slam 10.15, store counter 9,000→0 over
// 13.2–17.6 while the storefront row dies window by window, dot world map
// 20.5 (USA glows 20.7, Canada 21.7 + arc), $50M card returns 23.2, living
// room 25.6, era line 28.05. Shell owns card/captions/timeline/exit.

const useT = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {frame, fps, t: frame / fps};
};

// wrap shake (reference: shake at 10.45, amp 11) — decaying sine burst
const shakeX = (t: number, at: number, amp: number) =>
  t >= at && t <= at + 0.45 ? amp * Math.sin(((t - at) / 0.45) * Math.PI * 4) * (1 - (t - at) / 0.45) : 0;

// char-by-char date (reference: chars rise y90 + blur, stagger 0.03 from 1.6)
const CharDate: React.FC<{text: string; top: number; exitAt: number}> = ({text, top, exitAt}) => {
  const {frame, fps, t} = useT();
  const exit = lerp(frame, [exitAt * fps, (exitAt + 0.4) * fps], [1, 0], EASE.power2In);
  const exitY = lerp(frame, [exitAt * fps, (exitAt + 0.4) * fps], [0, -30], EASE.power2In);
  return (
    <div style={{position: 'absolute', left: 0, width: 1920, top, textAlign: 'center', fontFamily: BEBAS,
      fontSize: 92, lineHeight: 1, color: C.ink, opacity: exit, transform: `translateY(${exitY}px)`}}>
      {text.split('').map((ch, i) => {
        const p = easeOutCubic(prog(t, 1.6 + i * 0.03, 0.5));
        return (
          <span key={i} style={{display: 'inline-block', opacity: p, whiteSpace: 'pre',
            transform: `translateY(${90 * (1 - p)}px)`, filter: `blur(${10 * (1 - p)}px)`}}>{ch}</span>
        );
      })}
    </div>
  );
};

// word-by-word kinetic line (Ch01 line() idiom; space as sibling text node)
const WordLine: React.FC<{
  base: number; words: Array<[string, string?]>; top: number; fontSize: number; stagger?: number;
}> = ({base, words, top, fontSize, stagger = 0.07}) => {
  const {frame, fps} = useT();
  const cont = lerp(frame, [base * fps, (base + 0.2) * fps], [0, 1]);
  return (
    <div style={{position: 'absolute', left: 0, width: 1920, top, textAlign: 'center', fontFamily: BEBAS,
      fontSize, letterSpacing: 2, color: C.ink, opacity: cont}}>
      {words.map(([w, c], i) => {
        const p = lerp(frame, [(base + i * stagger) * fps, (base + i * stagger + 0.4) * fps], [0, 1], EASE.expoOut);
        return (
          <React.Fragment key={i}>
            <span style={{display: 'inline-block', opacity: p, color: c,
              transform: `translateY(${52 * (1 - p)}px)`, filter: `blur(${8 * (1 - p)}px)`}}>{w}</span>
            {i < words.length - 1 ? ' ' : ''}
          </React.Fragment>
        );
      })}
    </div>
  );
};

// ---- storefront row: 6 fronts in at 12.9 (stagger .08), windows die in turn ----
const FRONT_LEFTS = [60, 370, 680, 990, 1300, 1610];
const FRONT_DIE = [13.8, 14.4, 15.0, 15.6, 16.2, 16.8];
const Fronts: React.FC = () => {
  const {frame, fps, t} = useT();
  const exit = lerp(frame, [19.7 * fps, 20.1 * fps], [1, 0], EASE.power2In);
  return (
    <>
      {FRONT_LEFTS.map((left, i) => {
        const inp = easeOutCubic(prog(t, 12.9 + i * 0.08, 0.5));
        const die = prog(t, FRONT_DIE[i], 0.3);
        let winOp = 0.85 * (1 - die) + 0.07 * die;
        if (i === 2) { // front3 flicker 13.35→13.45 before dying at 15.0
          if (t >= 13.35 && t < 13.45) winOp = 0.25;
          else if (t >= 13.45 && t < 13.53) winOp = 0.85;
        }
        const frontOp = inp * (1 - 0.5 * die) * exit;
        return (
          <div key={i} style={{position: 'absolute', left, top: 640, width: 280, height: 170,
            borderRadius: '10px 10px 0 0', background: 'linear-gradient(180deg,#1B2947,#101A2E)',
            border: '2px solid #31456E', opacity: frontOp, transform: `translateY(${26 * (1 - inp)}px)`}}>
            <div style={{height: 44, borderRadius: '8px 8px 0 0', display: 'grid', placeItems: 'center',
              background: 'linear-gradient(180deg,#FFC46B,#E8A33D)', color: '#14213D',
              fontFamily: INTER, fontWeight: 900, fontSize: 21, letterSpacing: '0.1em'}}>
              {i === 0 ? 'BLOCKBUSTER' : ''}
            </div>
            {[0, 1].map((w) => (
              <div key={w} style={{display: 'inline-block', width: 102, height: 82, margin: '20px 0 0 17px',
                borderRadius: 6, background: C.amber, opacity: winOp * (0.92 + 0.08 * Math.sin(frame / 40 + i * 3 + w))}} />
            ))}
          </div>
        );
      })}
    </>
  );
};

// ---- stylized dot world map (palette recreation of the reference dot grid) ----
type Seg = {r: number; c0: number; c1: number; reg: 'can' | 'usa' | 'oth'};
const SEGS: Seg[] = [
  {r: 0, c0: 4, c1: 16, reg: 'can'}, {r: 1, c0: 0, c1: 18, reg: 'can'},
  {r: 2, c0: 0, c1: 19, reg: 'can'}, {r: 3, c0: 1, c1: 18, reg: 'can'},
  {r: 4, c0: 3, c1: 16, reg: 'can'},
  {r: 5, c0: 4, c1: 15, reg: 'usa'}, {r: 6, c0: 4, c1: 15, reg: 'usa'},
  {r: 7, c0: 5, c1: 14, reg: 'usa'},
  {r: 8, c0: 6, c1: 11, reg: 'oth'}, {r: 9, c0: 7, c1: 10, reg: 'oth'},
  {r: 11, c0: 12, c1: 16, reg: 'oth'}, {r: 12, c0: 12, c1: 17, reg: 'oth'},
  {r: 13, c0: 13, c1: 17, reg: 'oth'}, {r: 14, c0: 13, c1: 16, reg: 'oth'},
  {r: 15, c0: 14, c1: 15, reg: 'oth'}, {r: 16, c0: 14, c1: 15, reg: 'oth'},
  {r: 1, c0: 25, c1: 29, reg: 'oth'}, {r: 2, c0: 24, c1: 30, reg: 'oth'},
  {r: 3, c0: 25, c1: 29, reg: 'oth'}, {r: 4, c0: 26, c1: 28, reg: 'oth'},
  {r: 6, c0: 25, c1: 30, reg: 'oth'}, {r: 7, c0: 24, c1: 31, reg: 'oth'},
  {r: 8, c0: 24, c1: 31, reg: 'oth'}, {r: 9, c0: 25, c1: 30, reg: 'oth'},
  {r: 10, c0: 26, c1: 29, reg: 'oth'}, {r: 11, c0: 26, c1: 28, reg: 'oth'},
  {r: 12, c0: 27, c1: 28, reg: 'oth'},
  {r: 0, c0: 32, c1: 48, reg: 'oth'}, {r: 1, c0: 31, c1: 50, reg: 'oth'},
  {r: 2, c0: 31, c1: 52, reg: 'oth'}, {r: 3, c0: 32, c1: 50, reg: 'oth'},
  {r: 4, c0: 33, c1: 47, reg: 'oth'}, {r: 5, c0: 34, c1: 44, reg: 'oth'},
  {r: 6, c0: 35, c1: 42, reg: 'oth'},
  {r: 7, c0: 34, c1: 37, reg: 'oth'}, {r: 8, c0: 35, c1: 36, reg: 'oth'},
  {r: 8, c0: 40, c1: 42, reg: 'oth'}, {r: 9, c0: 41, c1: 42, reg: 'oth'},
  {r: 11, c0: 40, c1: 47, reg: 'oth'},
  {r: 4, c0: 51, c1: 52, reg: 'oth'},
  {r: 12, c0: 44, c1: 49, reg: 'oth'}, {r: 13, c0: 45, c1: 48, reg: 'oth'},
];
const DOTS: Array<{x: number; y: number; reg: 'can' | 'usa' | 'oth'; idx: number}> = [];
{
  const counts = {can: 0, usa: 0, oth: 0};
  for (const s of SEGS) for (let c = s.c0; c <= s.c1; c++)
    DOTS.push({x: c * 20 + 10, y: s.r * 20 + 10, reg: s.reg, idx: counts[s.reg]++});
}
const WorldMap: React.FC = () => {
  const {frame, fps, t} = useT();
  const boxIn = lerp(frame, [20.5 * fps, 21.1 * fps], [0, 1], EASE.expoOut);
  const boxScale = lerp(frame, [20.5 * fps, 21.1 * fps], [0.94, 1], EASE.expoOut);
  const boxOut = lerp(frame, [25.4 * fps, 25.9 * fps], [1, 0], EASE.power2In);
  const arcP = prog(t, 21.7, 0.8);
  const arcE = 0.5 - 0.5 * Math.cos(Math.min(1, arcP) * Math.PI);
  const pulseP = prog(t, 22.5, 0.9);
  const canLab = lerp(frame, [22.5 * fps, 22.95 * fps], [0, 1], EASE.expoOut);
  const canLabX = lerp(frame, [22.5 * fps, 22.95 * fps], [-18, 0], EASE.expoOut);
  return (
    <div style={{position: 'absolute', left: 360, top: 150, width: 1200, opacity: boxIn * boxOut,
      transform: `scale(${boxScale})`}}>
      <svg viewBox="0 0 1200 560" width={1200} height={560}>
        {DOTS.map((d, i) => {
          let fill = '#22314F';
          let op = 0.18;
          if (d.reg === 'usa') {
            fill = C.red;
            op = 0.18 + 0.82 * prog(t, 20.7 + d.idx * 0.012, 0.5) * (0.9 + 0.1 * Math.sin(frame / 31 + d.idx));
          } else if (d.reg === 'can') {
            fill = C.amber;
            op = 0.18 + 0.82 * prog(t, 21.7 + d.idx * 0.012, 0.5) * (0.9 + 0.1 * Math.sin(frame / 29 + d.idx * 1.7));
          }
          return <circle key={i} cx={d.x} cy={d.y} r={5.5} fill={fill} opacity={op} />;
        })}
        <path d="M260,150 Q180,105 200,68" fill="none" stroke={C.amber} strokeWidth={4}
          strokeLinecap="round" opacity={0.9} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - arcE} />
        <circle cx={200} cy={68} r={11 * (0.4 + 1.3 * pulseP)} fill="none" stroke={C.amber}
          strokeWidth={3} opacity={pulseP <= 0 ? 0 : 0.9 * (1 - pulseP)} />
      </svg>
      <div style={{marginTop: 16, textAlign: 'center', fontFamily: INTER, fontSize: 42, fontWeight: 900,
        letterSpacing: '0.2em', color: C.ink}}>
        <span>USA</span>
        <span style={{color: C.amber, opacity: canLab, display: 'inline-block',
          transform: `translateX(${canLabX}px)`, marginLeft: 26}}>→ CANADA · 2010</span>
      </div>
    </div>
  );
};

export const Ch07: React.FC = () => {
  const {frame, fps, t} = useT();
  const sx = shakeX(t, 10.45, 11);

  // Blockbuster fall block: in 2.4, cracks 8.3/8.45, falls 9.2 (rot -4, y+920, 1.1s)
  const bbIn = lerp(frame, [2.4 * fps, 2.95 * fps], [0, 1], EASE.expoOut);
  const bbY = lerp(frame, [2.4 * fps, 2.95 * fps], [50, 0], EASE.expoOut);
  const fallP = prog(t, 9.2, 1.1);
  const fallE = fallP * fallP;
  const bbBreathe = t > 3 && t < 8.3 ? 1 + 0.012 * Math.sin(((t - 3) / 2.6) * Math.PI * 2) : 1;
  const crack1 = prog(t, 8.3, 0.3);
  const crack2 = prog(t, 8.45, 0.25);

  // BANKRUPT slam 10.15, out 12.6
  const bkP = prog(t, 9.85, 0.3);
  const bkOp = Math.min(bkP <= 0 ? 0 : 1, lerp(frame, [12.6 * fps, 13.0 * fps], [1, 0], EASE.power2In));
  const bkY = lerp(frame, [12.6 * fps, 13.0 * fps], [0, -34], EASE.power2In);

  // store counter block: in 12.85, out 19.8
  const stIn = lerp(frame, [12.85 * fps, 13.35 * fps], [0, 1], EASE.expoOut);
  const stY = lerp(frame, [12.85 * fps, 13.35 * fps], [40, 0], EASE.expoOut);
  const stOut = lerp(frame, [19.8 * fps, 20.25 * fps], [1, 0], EASE.power2In);
  const stGlow = 0.75 + 0.25 * Math.sin(frame / 23);

  // $50M card returns: slides in from left 23.2, breathes while held
  const fcIn = lerp(frame, [23.2 * fps, 23.8 * fps], [0, 1], EASE.expoOut);
  const fcX = lerp(frame, [23.2 * fps, 23.8 * fps], [-640, 0], EASE.expoOut);
  const fcOut = lerp(frame, [25.4 * fps, 25.9 * fps], [1, 0], EASE.power2In);
  const fcBreathe = 1 + 0.015 * Math.sin(((t - 23.8) / 2.2) * Math.PI * 2) * (t > 23.8 ? 1 : 0);

  // living room: tv/sofa/laptop in 25.6 stagger .12, out 29.35
  const lrOut = lerp(frame, [29.35 * fps, 29.75 * fps], [1, 0], EASE.power2In);
  const lrIn = (i: number) => lerp(frame, [(25.6 + i * 0.12) * fps, (26.15 + i * 0.12) * fps], [0, 1], EASE.expoOut);
  const lrY = (i: number) => lerp(frame, [(25.6 + i * 0.12) * fps, (26.15 + i * 0.12) * fps], [24, 0], EASE.expoOut);

  return (
    <div style={{position: 'absolute', inset: 0, transform: `translateX(${sx}px)`}}>
      <CharDate text="SEPTEMBER 23 · 2010" top={120} exitAt={7.9} />

      {/* Blockbuster wordmark + cracks + fall */}
      <div style={{position: 'absolute', left: 510, top: 300, width: 900, textAlign: 'center',
        opacity: bbIn * (1 - fallE), transform: `translateY(${bbY + 920 * fallE}px) rotate(${-4 * fallE}deg) scale(${bbBreathe})`}}>
        <div style={{fontFamily: BEBAS, fontSize: 96, color: C.amber, lineHeight: 1.05}}>BLOCKBUSTER</div>
        <div style={{fontFamily: INTER, marginTop: 14, fontSize: 30, fontWeight: 800,
          letterSpacing: '0.22em', color: C.muted}}>9,000 STORES · ONCE WORTH BILLIONS</div>
        <svg viewBox="0 0 900 240" preserveAspectRatio="none"
          style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none'}}>
          <path d="M-10,110 L130,86 L260,140 L420,74 L560,128 L700,92 L910,116" fill="none" stroke={C.ink}
            strokeWidth={5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - crack1} />
          <path d="M420,74 L395,150 L430,235" fill="none" stroke={C.ink}
            strokeWidth={4} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - crack2} />
        </svg>
      </div>

      {/* BANKRUPT slam */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 420, textAlign: 'center',
        fontFamily: BEBAS, fontSize: 150, color: C.red, opacity: bkOp,
        transform: `translateY(${bkY}px) scale(${1.7 - 0.7 * easeOutCubic(bkP)})`,
        filter: `blur(${14 * (1 - bkP)}px)`, textShadow: '0 0 60px rgba(229,9,20,.5)'}}>
        BANKRUPT
      </div>

      {/* store counter 9,000 → 0 */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 300, textAlign: 'center',
        opacity: stIn * stOut, transform: `translateY(${stY}px)`}}>
        <div style={{fontFamily: INTER, fontSize: 30, fontWeight: 800, letterSpacing: '0.3em', color: C.muted}}>
          BLOCKBUSTER STORES
        </div>
        <div style={{fontFamily: BEBAS, fontSize: 170, lineHeight: 1.02, color: C.loss,
          textShadow: `0 0 ${54 * stGlow}px rgba(255,107,74,.35)`}}>
          <Counter bare to={0} from={9000} startSec={13.2} durSec={4.4}
            format={(v) => Math.round(v).toLocaleString('en-US')} />
        </div>
      </div>
      <Fronts />

      <WorldMap />

      {/* $50M card returns */}
      <div style={{position: 'absolute', left: 520, top: 92, width: 880, textAlign: 'center',
        padding: '18px 0 22px', background: C.card, borderRadius: 16, fontFamily: INTER,
        fontSize: 38, fontWeight: 900, color: C.ink, boxShadow: '0 18px 44px rgba(0,0,0,.4)',
        opacity: fcIn * fcOut, transform: `translateX(${fcX}px) scale(${fcBreathe})`, zIndex: 5}}>
        <span>THE $50 MILLION LAUGH</span>
        <span style={{color: C.green, marginLeft: 20}}>✓ AGED BADLY</span>
      </div>

      {/* living room (streaming era): TV / sofa / laptop */}
      <div style={{position: 'absolute', left: 130, top: 170, width: 400, height: 220, borderRadius: 14,
        background: C.card2, border: '4px solid #31456E', display: 'grid', placeItems: 'center',
        opacity: lrIn(0) * lrOut, transform: `translateY(${lrY(0)}px)`}}>
        <div style={{width: 348, height: 172, borderRadius: 8, display: 'grid', placeItems: 'center',
          background: 'linear-gradient(135deg, rgba(229,9,20,.8), rgba(255,107,74,.45))'}}>
          <div style={{width: 0, height: 0, borderLeft: `44px solid ${C.ink}`,
            borderTop: '27px solid transparent', borderBottom: '27px solid transparent',
            transform: `scale(${1 + 0.06 * Math.sin(frame / 20)})`}} />
        </div>
      </div>
      <div style={{position: 'absolute', left: 110, top: 800, width: 460,
        opacity: lrIn(1) * lrOut, transform: `translateY(${lrY(1)}px)`}}>
        <div style={{height: 74, borderRadius: '28px 28px 0 0', background: 'linear-gradient(180deg,#24365C,#182740)'}} />
        <div style={{height: 42, borderRadius: '0 0 18px 18px', background: '#141F38', marginTop: 5}} />
      </div>
      <div style={{position: 'absolute', left: 1420, top: 660, width: 280,
        opacity: lrIn(2) * lrOut, transform: `translateY(${lrY(2)}px)`}}>
        <div style={{width: 280, height: 172, borderRadius: 10, background: C.card2,
          border: '3px solid #31456E', display: 'grid', placeItems: 'center'}}>
          <div style={{width: 224, height: 122, borderRadius: 6,
            background: 'linear-gradient(135deg, rgba(229,9,20,.75), rgba(255,196,107,.35))',
            opacity: 0.85 + 0.15 * Math.sin(frame / 26)}} />
        </div>
        <div style={{width: 316, height: 16, marginLeft: -18, marginTop: 6, borderRadius: 6, background: '#22355E'}} />
      </div>

      <WordLine base={28.05} top={420} fontSize={80}
        words={[['THE'], ['STREAMING', C.red], ['ERA', C.red], ['WAS'], ['GOING'], ['GLOBAL.', C.amber]]} />
    </div>
  );
};
