import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {EASE, easeOutBack, easeOutCubic, lerp, prog} from '../../../components/lib';
import {Counter} from '../../../components/Counter';
import {Stamp} from '../../../components/Stamp';
import {C, BEBAS, INTER} from '../theme';

// CH 1 — THE HOOK (local 0–32.68). Port of the givemotion partA #ch1 timeline,
// beat-for-beat at the film's local times, plus the V6 hook overlay (user rule:
// first 5 seconds carry the hook; VO is locked so the hook is on-screen text —
// it takes the scene-kicker slot at 1.75s, the "2000 · DALLAS" fact already
// lives on the chapter card's era line).

const useT = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {frame, fps, t: frame / fps};
};

// deterministic skyline: buildings + lit windows (frame-pure flicker)
const BUILDINGS = [
  {x: 40, w: 150, h: 300}, {x: 210, w: 110, h: 210}, {x: 340, w: 180, h: 380},
  {x: 540, w: 120, h: 260}, {x: 680, w: 200, h: 430}, {x: 900, w: 130, h: 240},
  {x: 1050, w: 170, h: 350}, {x: 1240, w: 120, h: 280}, {x: 1380, w: 190, h: 400},
  {x: 1590, w: 140, h: 230}, {x: 1750, w: 150, h: 330},
];
const Skyline: React.FC = () => {
  const {frame, t} = useT();
  const fadeIn = lerp(frame, [63, 90], [0, 0.95], EASE.sineOut);
  const dim = lerp(frame, [552, 576], [1, 0.53], EASE.sineInOut);
  const die = prog(t, 17.55, 1.4); // windows go dark as the empire dies
  return (
    <svg width={1920} height={484} style={{position: 'absolute', left: 0, top: 596, opacity: fadeIn * dim}}>
      {BUILDINGS.map((b, bi) => (
        <g key={bi}>
          <rect x={b.x} y={484 - b.h} width={b.w} height={b.h} fill="#0E1626" stroke="#22314f" strokeWidth={2} />
          {Array.from({length: Math.floor(b.h / 44)}, (_, r) =>
            Array.from({length: Math.floor(b.w / 34)}, (_, c) => {
              const seed = bi * 131 + r * 17 + c * 7;
              const lit = Math.sin(seed * 12.9898) * 43758.5453 % 1 > -0.35;
              if (!lit) return null;
              const flick = 0.55 + 0.45 * Math.sin(frame / 47 + seed);
              const dead = die * ((seed % 10) / 10);
              return (
                <rect key={`${r}-${c}`} x={b.x + 12 + c * 34} y={484 - b.h + 14 + r * 44}
                  width={13} height={18} fill="#FFC46B"
                  opacity={Math.max(0.05, (1 - dead)) * flick} />
              );
            }),
          )}
        </g>
      ))}
    </svg>
  );
};

const SlideCard: React.FC<{
  fromX: number; atSec: number; landSec: number; style: React.CSSProperties;
  children: React.ReactNode; fallAt?: number;
}> = ({fromX, atSec, landSec, style, children, fallAt}) => {
  const {frame, fps, t} = useT();
  const x = lerp(frame, [atSec * fps, (atSec + 0.55) * fps], [fromX, 0], EASE.expoOut);
  const op = lerp(frame, [atSec * fps, (atSec + 0.55) * fps], [0, 1]);
  // squash-land keyframes at landSec
  const sq = prog(t, landSec, 0.29);
  const squash = sq <= 0 ? 1 : sq < 0.24 ? 0.93 : 1 + 0.03 * Math.sin((sq - 0.24) / 0.76 * Math.PI) * (1 - sq);
  // empire fall: rotate + drop + fade (Ch1 Blockbuster at 18.15, 1.15s power2.in)
  const fp = fallAt !== undefined ? prog(t, fallAt, 1.15) : 0;
  const fallY = 1050 * fp * fp;
  const fallOp = 1 - fp;
  const fallRot = 5 * fp;
  return (
    <div style={{position: 'absolute', opacity: op * fallOp,
      transform: `translate(${x}px, ${fallY}px) rotate(${fallRot}deg) scaleY(${squash})`, ...style}}>
      {children}
    </div>
  );
};

const Chip: React.FC<{label: string; atSec: number; color: string; dimAt?: number}> = ({label, atSec, color, dimAt}) => {
  const {frame, fps, t} = useT();
  const p = spring01((frame - atSec * fps) / (0.28 * fps));
  const dim = dimAt !== undefined ? lerp(frame, [dimAt * fps, (dimAt + 0.35) * fps], [1, 0.35]) : 1;
  if (t < atSec) return null;
  return (
    <div style={{
      display: 'inline-block', padding: '14px 26px 17px', borderRadius: 14,
      background: C.card, border: `3px solid ${C.line}`, fontSize: 29, fontWeight: 900,
      letterSpacing: '0.14em', color, fontFamily: INTER,
      opacity: dim, transform: `scale(${1.5 - 0.5 * p})`,
    }}>{label}</div>
  );
};
const spring01 = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : easeOutBack(x, 2));

export const Ch01: React.FC = () => {
  const {frame, fps, t} = useT();

  // hook overlay (1.75–5.05)
  const hookIn = lerp(frame, [52, 66], [0, 1], EASE.expoOut);
  const hookOut = lerp(frame, [146, 153], [1, 0], EASE.power2In);
  const hookOp = Math.min(hookIn, hookOut);
  const hookLineIn = lerp(frame, [64, 84], [0, 1], EASE.expoOut);

  // offer block
  const offerOp = lerp(frame, [144, 159], [0, 1], EASE.expoOut);
  const offerY = lerp(frame, [144, 159], [30, 0], EASE.expoOut);
  const offerPop = 1 + 0.09 * Math.sin(Math.min(1, Math.max(0, (t - 7.45) / 0.39)) * Math.PI) * (t >= 7.45 && t <= 7.84 ? 1 : 0);
  const offerExit = lerp(frame, [521, 531], [1, 0], EASE.power2In);

  // ten years later
  const tyIn = prog(t, 17.57, 0.32);
  const tyOp = Math.min(lerp(frame, [527, 537], [0, 1]), lerp(frame, [570, 581], [1, 0], EASE.power2In));
  const flash = Math.min(
    lerp(frame, [524, 531], [0, 0.84], EASE.sineOut),
    lerp(frame, [570, 581], [0.84, 0], EASE.sineInOut),
  );

  // bankrupt block lands 19.65, out 25.9
  const bkP = prog(t, 19.35, 0.3);
  const bkOp = Math.min(bkP <= 0 ? 0 : 1, lerp(frame, [777, 789], [1, 0], EASE.power2In));
  const bkScale = 1.6 - 0.6 * easeOutCubic(bkP);

  // nfCard second life: moves centre + grows 18.35–19.6, breathes, exits 25.9
  const nfMove = lerp(frame, [551, 588], [0, 1], EASE.cubicInOut);
  const nfBreathe = t > 20.5 ? 1.42 + 0.038 * Math.sin(((t - 20.5) / 2.9) * Math.PI * 2) : 1.42;
  const nfGlow = t > 19.65 ? 0.32 + 0.2 * (0.5 + 0.5 * Math.sin(((t - 19.65) / 2.9) * Math.PI * 2)) : 0;
  const nfScale = t < 18.35 ? 1 : nfMove < 1 ? 1 + 0.42 * nfMove : nfBreathe;
  const nfExit = lerp(frame, [777, 792], [1, 0], EASE.power2In);
  const nfShake = t >= 14.9 && t <= 15.18 ? Math.sin((t - 14.9) / 0.28 * Math.PI * 4) * 12 * (1 - (t - 14.9) / 0.28) : 0;

  // deal flow lines
  const l1 = prog(t, 5.0, 1.1);
  const l2 = prog(t, 6.5, 0.9);
  const flowExit = lerp(frame, [519, 530], [1, 0], EASE.power2In);
  const xP = prog(t, 14.62, 0.22);
  const l2err = lerp(frame, [443, 453], [0, 1]);

  // end lines
  const kl = (base: number, outAt?: number) => {
    const op = outAt !== undefined
      ? Math.min(lerp(frame, [base * fps, base * fps + 6], [0, 1]), lerp(frame, [outAt * fps, outAt * fps + 9], [1, 0], EASE.power2In))
      : lerp(frame, [base * fps, base * fps + 6], [0, 1]);
    return op;
  };
  const word = (base: number, i: number, text: string, color?: string) => {
    const p = lerp(frame, [(base + i * 0.13) * fps, (base + i * 0.13 + 0.45) * fps], [0, 1], EASE.expoOut);
    return (
      <span key={i} style={{display: 'inline-block', opacity: p, transform: `translateY(${56 * (1 - p)}px)`, color, filter: `blur(${8 * (1 - p)}px)`}}>
        {text}
      </span>
    );
  };
  const line = (base: number, words: Array<[string, string?]>) => (
    <>
      {words.map(([w, c], i) => (
        <React.Fragment key={i}>
          {word(base, i, w, c)}
          {i < words.length - 1 ? ' ' : ''}
        </React.Fragment>
      ))}
    </>
  );

  return (
    <>
      <Skyline />
      {/* boardroom table bed */}
      <div style={{position: 'absolute', left: 250, top: 918, width: 1420, height: 30, borderRadius: 10,
        background: 'linear-gradient(180deg,#1B2947,#101A30)', opacity: 0.8 * lerp(frame, [69, 93], [0, 1], EASE.sineOut) * flowExit}} />
      {/* HOOK overlay */}
      <div style={{position: 'absolute', top: 96, width: '100%', textAlign: 'center', opacity: hookOp, zIndex: 8}}>
        <div style={{fontFamily: INTER, fontSize: 34, fontWeight: 800, letterSpacing: '0.34em', color: C.amber}}>
          DID YOU KNOW?
        </div>
        <div style={{fontFamily: BEBAS, fontSize: 52, letterSpacing: 2, color: C.ink, marginTop: 10, opacity: hookLineIn,
          transform: `translateY(${18 * (1 - hookLineIn)}px)`}}>
          BLOCKBUSTER WAS OFFERED <span style={{color: C.gold}}>NETFLIX</span> — AND{' '}
          <span style={{color: '#ff5b63'}}>LAUGHED</span>
        </div>
      </div>

      {/* Blockbuster card */}
      <SlideCard fromX={-980} atSec={2.3} landSec={2.85} fallAt={18.15}
        style={{left: 120, top: 252, width: 860, border: `3px solid ${C.amber}`, borderRadius: 22, background: C.card, padding: '40px 50px'}}>
        <div style={{fontFamily: BEBAS, fontSize: 92, color: C.amber, lineHeight: 1}}>BLOCKBUSTER</div>
        <div style={{fontFamily: INTER, fontSize: 27, fontWeight: 800, letterSpacing: '0.2em', marginTop: 14, color: C.muted}}>
          THE BIGGEST MOVIE RENTAL EMPIRE ON EARTH
        </div>
        <svg viewBox="0 0 800 260" preserveAspectRatio="none" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
          <path d="M-10,120 L110,96 L205,150 L330,84 L440,138 L565,98 L690,152 L810,118" fill="none" stroke="#F5EFE0" strokeWidth={5}
            pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog(t, 17.6, 0.3)} />
          <path d="M330,84 L300,160 L350,250" fill="none" stroke="#F5EFE0" strokeWidth={4}
            pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog(t, 17.75, 0.25)} />
        </svg>
      </SlideCard>
      {/* Netflix card */}
      <div style={{position: 'absolute', left: 1170, top: 252, width: 560, opacity: nfExit, zIndex: 4,
        transform: `translate(${-470 * nfMove + nfShake}px, ${30 * nfMove}px) scale(${nfScale})`,
        filter: t > 19.65 ? `drop-shadow(0 0 45px rgba(229,9,20,${nfGlow.toFixed(3)}))` : undefined}}>
        <SlideCard fromX={900} atSec={3.7} landSec={4.25}
          style={{position: 'relative', border: `3px solid ${C.red}`, borderRadius: 22, background: C.card, padding: '40px 50px', textAlign: 'center'}}>
          <div style={{fontFamily: BEBAS, fontSize: 96, color: C.red, lineHeight: 1}}>NETFLIX</div>
          <div style={{fontFamily: INTER, fontSize: 27, fontWeight: 800, letterSpacing: '0.2em', marginTop: 14, color: C.muted}}>
            A LITTLE COMPANY
          </div>
        </SlideCard>
      </div>

      {/* offer + counter */}
      <div style={{position: 'absolute', left: 1120, top: 520, width: 660, textAlign: 'center',
        opacity: offerOp * offerExit, transform: `translateY(${offerY - 30 * (1 - offerExit)}px) scale(${offerPop})`, zIndex: 5}}>
        <div style={{fontFamily: INTER, fontSize: 30, fontWeight: 800, letterSpacing: '0.3em', color: C.muted}}>THE OFFER</div>
        <div style={{fontFamily: BEBAS, fontSize: 158, color: C.amber, lineHeight: 1.05}}>
          <Counter bare to={50} from={0} startSec={5.0} durSec={2.4} format={(v) => '$' + Math.round(v)} />
          <span style={{fontSize: 64}}> MILLION</span>
        </div>
      </div>
      <div style={{opacity: lerp(frame, [521, 531], [1, 0], EASE.power2In)}}>
        <Stamp text="REJECTED" fallStartFrame={438} landFrame={446} top={430} width={620} fontSize={96} />
      </div>

      {/* deal flow */}
      <div style={{position: 'absolute', left: 330, top: 688, width: 1260, height: 96, opacity: flowExit,
        display: 'flex', alignItems: 'center', gap: 0}}>
        <Chip label="NETFLIX" atSec={4.95} color={C.red} />
        <div style={{flex: 1, height: 6, background: C.line, transform: `scaleX(${l1})`, transformOrigin: 'left', margin: '0 10px'}} />
        <Chip label="$50M OFFER" atSec={6.15} color={C.amber} />
        <div style={{flex: 1, height: 6, background: l2err > 0.5 ? C.loss : C.line, transform: `scaleX(${l2})`, transformOrigin: 'left', margin: '0 10px'}} />
        <Chip label="BLOCKBUSTER" atSec={7.45} color={C.amber} dimAt={14.75} />
        <div style={{position: 'absolute', right: 60, top: -18, fontSize: 110, fontWeight: 900, color: C.loss,
          fontFamily: INTER, opacity: xP <= 0 ? 0 : 1, transform: `scale(${2.3 - 1.3 * easeOutCubic(xP)})`}}>✕</div>
      </div>

      {/* 10 years later */}
      <div style={{position: 'absolute', inset: 0, background: '#04060B', opacity: flash}} />
      <div style={{position: 'absolute', top: 430, width: '100%', textAlign: 'center', fontFamily: BEBAS,
        fontSize: 120, letterSpacing: 8, color: C.ink, opacity: tyOp,
        transform: `scale(${1.7 - 0.7 * easeOutCubic(tyIn)})`, filter: `blur(${14 * (1 - tyIn)}px)`, zIndex: 7}}>
        10 YEARS LATER
      </div>

      {/* bankrupt */}
      <div style={{position: 'absolute', left: 120, top: 300, width: 860, textAlign: 'center', opacity: bkOp,
        transform: `scale(${bkScale})`, filter: `blur(${12 * (1 - bkP)}px)`, zIndex: 6}}>
        <div style={{fontFamily: INTER, fontSize: 34, fontWeight: 800, letterSpacing: '0.3em', color: C.muted}}>BLOCKBUSTER</div>
        <div style={{fontFamily: BEBAS, fontSize: 130, color: C.loss, lineHeight: 1.05}}>BANKRUPT · 2010</div>
      </div>

      {/* closing lines */}
      <div style={{position: 'absolute', top: 800, width: '100%', textAlign: 'center', fontFamily: BEBAS, fontSize: 64, letterSpacing: 3, opacity: kl(26.4, 29.05), color: C.ink,
        transform: `translateY(${t > 27.4 ? -6 * (0.5 - 0.5 * Math.cos(((t - 27.4) / 1.7) * Math.PI * 2)) : 0}px)`}}>
        {line(26.4, [['FROM'], ['A'], ['$40', C.amber], ['LATE', C.amber], ['FEE…', C.amber]])}
      </div>
      <div style={{position: 'absolute', top: 800, width: '100%', textAlign: 'center', fontFamily: BEBAS, fontSize: 64, letterSpacing: 3, opacity: kl(29.3), color: C.ink,
        transform: `translateY(${t > 30.3 ? -6 * (0.5 - 0.5 * Math.cos(((t - 30.3) / 1.7) * Math.PI * 2)) : 0}px)`}}>
        {line(29.3, [['…TO'], ['AN'], ['$80', '#ff5b63'], ['BILLION', '#ff5b63'], ['EMPIRE', '#ff5b63']])}
      </div>
    </>
  );
};
