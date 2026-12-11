import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {EASE, easeOutBack, easeOutCubic, lerp, prog, yoyo} from '../../../components/lib';
import {Counter} from '../../../components/Counter';
import {C, BEBAS, INTER} from '../theme';

// CH 2 — A FORTY-DOLLAR LATE FEE (local 0–32.96). Port of the givemotion partA
// #ch2 timeline, beat-for-beat at the film's local times. The shell owns the
// chapter card, captions and timeline; this renders only the scenes:
// rental-store set, Apollo 13 receipt + $40 counter + LATE stamp, the late-fee
// wall, the founders, and the red envelope drawing itself.

const useT = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {frame, fps, t: frame / fps};
};

// ---------- rental-store environment (reference #store2) ----------
const SPINE_COLS = ['#C8553D', '#3E6FA8', '#C9A227', '#4E7A51', '#7A4E8C', '#B5BDC9', '#31567A', '#8C3B4E'];
const SpineRow: React.FC<{seed: number}> = ({seed}) => {
  const spines: Array<{x: number; w: number; h: number; c: string}> = [];
  let x = 0;
  let i = 0;
  while (x < 398) {
    const w = 15 + ((i * 29 + seed * 47) % 13);
    spines.push({x, w: w - 3, h: i % 4 === 0 ? 72 : 88, c: SPINE_COLS[(i * 5 + seed * 3) % SPINE_COLS.length]});
    x += w;
    i++;
  }
  return (
    <div style={{position: 'relative', height: 96}}>
      {spines.map((s, j) => (
        <div key={j} style={{position: 'absolute', bottom: 4, left: s.x, width: s.w, height: s.h,
          borderRadius: 2, opacity: 0.78, background: s.c,
          boxShadow: 'inset 0 0 0 1px rgba(0,0,0,.3), inset 0 -14px 0 rgba(0,0,0,.22)'}} />
      ))}
    </div>
  );
};
const Shelf: React.FC<{left: number; sign: string; seed: number}> = ({left, sign, seed}) => (
  <div style={{position: 'absolute', left, top: 148, width: 430}}>
    <div style={{textAlign: 'center', fontFamily: INTER, fontSize: 23, fontWeight: 900,
      letterSpacing: '0.3em', textIndent: '0.3em', color: C.amber, marginBottom: 12}}>{sign}</div>
    {[0, 1, 2, 3].map((r) => (
      <React.Fragment key={r}>
        <SpineRow seed={seed * 4 + r} />
        <div style={{height: 12, background: '#2A3852', borderRadius: 3, margin: '2px 0 14px',
          boxShadow: '0 10px 20px rgba(0,0,0,.45)'}} />
      </React.Fragment>
    ))}
  </div>
);
const Figure: React.FC<{left: number; top: number; children?: React.ReactNode; style?: React.CSSProperties}> =
  ({left, top, children, style}) => (
    <div style={{position: 'absolute', left, top, width: 64, ...style}}>
      <div style={{width: 30, height: 30, borderRadius: '50%', background: '#2A4066', margin: '0 auto'}} />
      <div style={{width: 64, height: 112, borderRadius: '30px 30px 10px 10px', marginTop: 4,
        background: 'linear-gradient(180deg,#2A4066,#1A2947)'}} />
      {children}
    </div>
  );
const StoreCounter: React.FC<{left: number; regRight?: boolean; lightOpacity?: number}> = ({left, regRight, lightOpacity}) => (
  <div style={{position: 'absolute', left, top: 962, width: 430, height: 118,
    background: 'linear-gradient(180deg,#22355E,#141F38)', borderRadius: '10px 10px 0 0',
    boxShadow: '0 -6px 30px rgba(0,0,0,.35)'}}>
    <div style={{position: 'absolute', top: -34, [regRight ? 'right' : 'left']: 60, width: 74, height: 40,
      background: '#2A3852', borderRadius: 6} as React.CSSProperties} />
    <div style={{position: 'absolute', top: -26, [regRight ? 'right' : 'left']: 88, width: 16, height: 16,
      borderRadius: '50%', background: C.amber, opacity: lightOpacity ?? 0.25,
      boxShadow: '0 0 18px rgba(255,196,107,.9)'} as React.CSSProperties} />
  </div>
);

const Store: React.FC = () => {
  const {frame, fps, t} = useT();
  const fadeIn = lerp(frame, [1.1 * fps, 2.0 * fps], [0, 0.92], EASE.sineOut);
  const dim = lerp(frame, [24 * fps, 24.6 * fps], [1, 0.3 / 0.92], EASE.sineInOut);
  const out = lerp(frame, [29.9 * fps, 30.45 * fps], [1, 0], EASE.power2In);
  const op = fadeIn * dim * out;
  // walking figure: x 0→742 over 3.4–8.4 (sine.inOut), bobbing as it walks
  const walkP = prog(t, 3.4, 5.0);
  const walkE = 0.5 - 0.5 * Math.cos(walkP * Math.PI);
  const bob = t >= 3.4 && t <= 8.4 ? -7 * Math.abs(Math.sin((t - 3.4) / 0.31 * Math.PI)) : 0;
  // browsing figure sway (givemotion yoyo rotate, repeat -1)
  const sway = 1.8 * Math.sin((t / 1.7) * Math.PI);
  // right register light blink sequence at 9.35, then a living flicker
  const blink = t < 9.35 ? 0.25
    : t < 9.47 ? 1 : t < 9.61 ? 0.3 : t < 9.73 ? 1 : t < 10.03 ? 0.45
    : 0.3 + 0.18 * Math.sin(t * 2.3);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: op, pointerEvents: 'none'}}>
      <Shelf left={36} sign="NEW RELEASES" seed={0} />
      <Shelf left={1454} sign="CLASSICS" seed={1} />
      <Figure left={512} top={706} style={{transform: `rotate(${sway}deg)`, transformOrigin: 'bottom center'}} />
      <Figure left={580} top={716} style={{transform: `translate(${742 * walkE}px, ${bob}px)`}}>
        <div style={{position: 'absolute', left: 44, top: 62, width: 40, height: 26, borderRadius: 3,
          background: '#0E1626', border: '2px solid #7FB2F0'}} />
      </Figure>
      <Figure left={1330} top={700} />
      <StoreCounter left={36} />
      <StoreCounter left={1454} regRight lightOpacity={blink} />
    </div>
  );
};

// ---------- background mini posters (reference .mini2) ----------
const MINIS = [
  {left: 520, top: 104, rot: 2}, {left: 884, top: 92, rot: -2}, {left: 1248, top: 110, rot: 3},
  {left: 1584, top: 96, rot: -3}, {left: 540, top: 600, rot: -2}, {left: 900, top: 614, rot: 2},
  {left: 1260, top: 596, rot: -2}, {left: 1600, top: 610, rot: 3},
];
const Minis: React.FC = () => {
  const {t} = useT();
  return (
    <>
      {MINIS.map((m, i) => {
        const inn = 0.3 * prog(t, 18.7 + i * 0.09, 0.7);
        const dimF = 1 - (1 - 0.08 / 0.3) * prog(t, 24.0, 0.6);
        const outF = 1 - prog(t, 29.9, 0.55);
        return (
          <div key={i} style={{position: 'absolute', left: m.left, top: m.top, width: 300, height: 380,
            borderRadius: 8, opacity: inn * dimF * outF, transform: `rotate(${m.rot}deg)`,
            background: 'repeating-linear-gradient(180deg, transparent 0 44px, rgba(11,15,25,.22) 44px 48px), linear-gradient(180deg, rgba(229,9,20,.65) 0 52px, rgba(229,9,20,0) 52px), linear-gradient(180deg, #F5EFE0, #D9D2BE)',
            boxShadow: '0 16px 44px rgba(0,0,0,.45)'}} />
        );
      })}
    </>
  );
};

export const Ch02: React.FC = () => {
  const {frame, fps, t} = useT();

  // --- receipt: flip-in 1.6 (.65), bob from 2.4, move to corner 17.9, out 24.0 ---
  const rIn = prog(t, 1.6, 0.65);
  const rInE = 1 - Math.pow(1 - rIn, 3); // power3.out approx via cubic out on prog
  const bobY = -11 * yoyo(t, 2.4, 2.1);
  const mv = lerp(frame, [17.9 * fps, 18.9 * fps], [0, 1], EASE.cubicInOut);
  const rOut = lerp(frame, [24 * fps, 24.6 * fps], [1, 0], EASE.sineInOut);
  // LATE stamp inside the receipt: slams at 9.55, lands 9.77 (power4.in)
  const stampP = prog(t, 9.55, 0.22);
  const stampScale = 2.1 - 1.1 * Math.pow(stampP, 4);

  // --- fee-days ticks: group in 5.9, ticks colour from 6.2 stagger .5, out 17.2 ---
  const fdOp = Math.min(prog(t, 5.9, 0.45), 1 - prog(t, 17.2, 0.35));
  const fdY = 18 * (1 - easeOutCubic(prog(t, 5.9, 0.45)));

  // --- polish tag / anger line ---
  const tagOp = Math.min(lerp(frame, [11.2 * fps, 11.7 * fps], [0, 1], EASE.expoOut), 1 - prog(t, 17.3, 0.4));
  const tagX = lerp(frame, [11.2 * fps, 11.7 * fps], [70, 0], EASE.expoOut);
  const angOp = Math.min(lerp(frame, [15.6 * fps, 16.1 * fps], [0, 1], EASE.expoOut), 1 - prog(t, 17.3, 0.4));
  const angY = lerp(frame, [15.6 * fps, 16.1 * fps], [24, 0], EASE.expoOut);

  // --- late-fee wall: in 18.0, biz line 18.6, wallNum zoom 20.2, out 24.0 ---
  const wallOp = Math.min(lerp(frame, [18 * fps, 18.6 * fps], [0, 1], EASE.expoOut), 1 - prog(t, 24.0, 0.6));
  const wallY = lerp(frame, [18 * fps, 18.6 * fps], [40, 0], EASE.expoOut);
  const wallNumP = prog(t, 20.2, 1.15);
  const wallNumE = easeOutCubic(wallNumP);
  const wallBreathe = t > 21.35 ? 1 + 0.012 * Math.sin((t - 21.35) * 2.2) : 1;
  const bizOp = lerp(frame, [18.6 * fps, 19.05 * fps], [0, 1], EASE.expoOut);
  const bizY = lerp(frame, [18.6 * fps, 19.05 * fps], [24, 0], EASE.expoOut);

  // --- date + founders: group in 24.3, chars 24.4, loc 25.9, names 27.7/27.85, plus 28.3, out 29.9 ---
  const dateOp = Math.min(prog(t, 24.3, 0.25), 1 - prog(t, 29.9, 0.55));
  const dateY = -60 * prog(t, 29.9, 0.55);
  const locOp = lerp(frame, [25.9 * fps, 26.45 * fps], [0, 1], EASE.expoOut);
  const nameA = lerp(frame, [27.7 * fps, 28.25 * fps], [0, 1], EASE.expoOut);
  const nameB = lerp(frame, [27.85 * fps, 28.4 * fps], [0, 1], EASE.expoOut);
  const plusP = prog(t, 28.3, 0.35);
  const plusScale = 1.8 - 0.8 * easeOutBack(plusP, 2);
  const dateChars = 'AUGUST 29 · 1997'.split('');

  // --- envelope: wrap in 30.1, body draw 30.2 (1.0), flap 30.9 (.75), fill 31.5, pulse 32.15 ---
  const envOp = prog(t, 30.1, 0.25);
  const bodyDraw = lerp(frame, [30.2 * fps, 31.2 * fps], [0, 1], EASE.power2InOut);
  const flapDraw = lerp(frame, [30.9 * fps, 31.65 * fps], [0, 1], EASE.power2InOut);
  const fillOp = prog(t, 31.5, 0.55);
  const pulseP = prog(t, 32.15, 0.54);
  const envScale = pulseP <= 0 ? 1 : pulseP < 0.44 ? 1 + 0.07 * (pulseP / 0.44) : 1 + 0.07 * (1 - (pulseP - 0.44) / 0.56);

  // --- kill line words: from 31.0, stagger .1 (Ch01 word idiom) ---
  const word = (base: number, i: number, text: string, color?: string) => {
    const p = lerp(frame, [(base + i * 0.1) * fps, (base + i * 0.1 + 0.45) * fps], [0, 1], EASE.expoOut);
    return (
      <span key={i} style={{display: 'inline-block', opacity: p, transform: `translateY(${54 * (1 - p)}px)`,
        color, filter: `blur(${8 * (1 - p)}px)`}}>{text}</span>
    );
  };
  const killWords: Array<[string, string?]> = [['KILL'], ['THE'], ['LATE', C.red], ['FEE.', C.red], ['FOREVER.']];

  const row = (k: string, v: string) => (
    <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 28, fontWeight: 800, margin: '10px 0'}}>
      <span style={{color: '#6B6B78'}}>{k}</span><span>{v}</span>
    </div>
  );

  return (
    <>
      <Store />
      <Minis />

      {/* Apollo 13 receipt */}
      <div style={{position: 'absolute', left: 690, top: 176, width: 540, boxSizing: 'border-box',
        background: C.ink, color: '#1B1B24', borderRadius: 10, padding: '38px 44px 30px',
        boxShadow: '0 30px 80px rgba(0,0,0,.5)', fontFamily: INTER,
        opacity: rIn * rOut,
        transform: `perspective(1200px) rotateY(${88 * (1 - rInE)}deg) rotate(${-3 - 3 * mv}deg) translate(${-580 * mv}px, ${bobY - 46 * mv}px) scale(${1 - 0.4 * mv})`}}>
        <div style={{textAlign: 'center', fontSize: 36, fontWeight: 900, letterSpacing: '0.18em'}}>BLOCKBUSTER VIDEO</div>
        <div style={{textAlign: 'center', fontSize: 21, fontWeight: 800, letterSpacing: '0.3em', color: '#6B6B78', marginTop: 4}}>RENTAL RECEIPT</div>
        <div style={{borderTop: '3px dashed #B9B3A4', margin: '22px 0'}} />
        {row('MOVIE', 'APOLLO 13')}
        {row('DUE BACK', 'TUESDAY')}
        {row('RETURNED', 'FRIDAY — LATE')}
        <div style={{borderTop: '3px dashed #B9B3A4', margin: '22px 0'}} />
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 6}}>
          <span style={{fontSize: 34, fontWeight: 900, letterSpacing: '0.08em'}}>LATE FEE</span>
          <span style={{fontFamily: BEBAS, fontSize: 88, color: C.red}}>
            <Counter bare to={40} from={0} startSec={6.0} durSec={3.3} format={(v) => '$' + Math.round(v)} />
          </span>
        </div>
        <div style={{textAlign: 'center', fontSize: 20, fontWeight: 800, letterSpacing: '0.3em', color: '#6B6B78', marginTop: 14}}>THANK YOU</div>
        <div style={{position: 'absolute', right: 26, top: 118, padding: '4px 18px 8px',
          border: `5px solid ${C.red}`, borderRadius: 10, color: C.red, fontSize: 40, fontWeight: 900,
          fontFamily: BEBAS, letterSpacing: 2,
          opacity: stampP <= 0 ? 0 : 1, transform: `rotate(10deg) scale(${stampScale})`}}>LATE!</div>
      </div>

      {/* days-late ticks */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 784, display: 'flex', justifyContent: 'center',
        alignItems: 'center', gap: 18, opacity: fdOp, transform: `translateY(${fdY}px)`}}>
        <div style={{fontFamily: INTER, fontSize: 21, fontWeight: 800, letterSpacing: '0.3em', color: C.muted}}>DAYS LATE</div>
        <div style={{display: 'flex', gap: 10, width: 420}}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} style={{flex: 1, height: 16, borderRadius: 4,
              background: t >= 6.2 + i * 0.5 + 0.15 ? C.loss : '#22314F',
              boxShadow: t >= 6.2 + i * 0.5 + 0.15 ? '0 0 12px rgba(255,107,74,.5)' : undefined}} />
          ))}
        </div>
      </div>

      {/* polish tag + anger line */}
      <div style={{position: 'absolute', left: 1180, top: 300, padding: '16px 34px', borderRadius: 16,
        background: C.card, border: '2px solid rgba(255,196,107,.5)', fontFamily: INTER, fontSize: 36,
        fontWeight: 900, color: C.amber, boxShadow: '0 18px 44px rgba(0,0,0,.4)', whiteSpace: 'nowrap',
        opacity: tagOp, transform: `translateX(${tagX}px)`}}>“POLISHED FOR THE CAMERAS”</div>
      <div style={{position: 'absolute', left: 0, width: 1920, top: 856, textAlign: 'center', fontFamily: INTER,
        fontSize: 46, fontWeight: 900, color: C.loss, letterSpacing: '0.06em',
        opacity: angOp, transform: `translateY(${angY}px)`}}>BUT THE ANGER BEHIND IT WAS REAL.</div>

      {/* late-fee wall */}
      <div style={{position: 'absolute', left: 520, top: 268, width: 1340, textAlign: 'center',
        opacity: wallOp, transform: `translateY(${wallY}px)`}}>
        <div style={{fontFamily: INTER, fontSize: 52, fontWeight: 800, letterSpacing: '0.3em', textIndent: '0.3em', color: C.ink}}>LATE-FEE INCOME</div>
        <div style={{fontFamily: BEBAS, fontSize: 104, color: C.red, lineHeight: 1.12, letterSpacing: 1,
          textShadow: '0 0 54px rgba(229,9,20,.35)', marginTop: 18,
          transform: `scale(${(0.8 + 0.2 * wallNumE) * wallBreathe})`, filter: `blur(${8 * (1 - wallNumE)}px)`}}>
          HUNDREDS OF<br />MILLIONS
        </div>
        <div style={{fontFamily: INTER, fontSize: 46, fontWeight: 800, letterSpacing: '0.24em', textIndent: '0.24em', color: C.muted, marginTop: 18}}>EVERY YEAR</div>
        <div style={{fontFamily: INTER, fontSize: 42, fontWeight: 900, color: C.amber, letterSpacing: '0.1em',
          marginTop: 34, opacity: bizOp, transform: `translateY(${bizY}px)`}}>A BUSINESS MODEL.</div>
      </div>

      {/* date + founders */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 0, textAlign: 'center',
        opacity: dateOp, transform: `translateY(${dateY}px)`}}>
        <div style={{marginTop: 238, fontFamily: BEBAS, fontSize: 128, letterSpacing: 2, lineHeight: 1, color: C.ink}}>
          {dateChars.map((ch, i) => {
            const p = lerp(frame, [(24.4 + i * 0.04) * fps, (24.4 + i * 0.04 + 0.5) * fps], [0, 1], EASE.expoOut);
            return (
              <span key={i} style={{display: 'inline-block', opacity: p, whiteSpace: 'pre',
                transform: `translateY(${120 * (1 - p)}px)`, filter: `blur(${12 * (1 - p)}px)`}}>{ch}</span>
            );
          })}
        </div>
        <div style={{marginTop: 30, fontFamily: INTER, fontSize: 42, fontWeight: 800, letterSpacing: '0.34em',
          textIndent: '0.34em', color: C.muted, opacity: locOp,
          transform: `translateY(${26 * (1 - locOp)}px)`}}>SCOTTS VALLEY, CALIFORNIA</div>
        <div style={{marginTop: 92, fontFamily: BEBAS, fontSize: 78, whiteSpace: 'nowrap', color: C.ink}}>
          <span style={{display: 'inline-block', opacity: nameA, transform: `translateX(${-700 * (1 - nameA)}px)`}}>REED HASTINGS</span>
          <span style={{display: 'inline-block', color: C.red, margin: '0 30px',
            opacity: plusP <= 0 ? 0 : 1, transform: `scale(${Math.max(0.01, plusScale)})`}}>+</span>
          <span style={{display: 'inline-block', opacity: nameB, transform: `translateX(${700 * (1 - nameB)}px)`}}>MARC RANDOLPH</span>
        </div>
      </div>

      {/* red envelope draws */}
      <div style={{position: 'absolute', left: 650, top: 218, width: 620, height: 400, opacity: envOp,
        transform: `scale(${envScale})`}}>
        <svg width={620} height={400} viewBox="0 0 620 400">
          <path d="M16,84 L310,282 L604,84 L604,368 Q604,386 586,386 L34,386 Q16,386 16,368 Z" fill={C.red} opacity={fillOp} />
          <rect x={16} y={70} width={588} height={316} rx={16} fill="none" stroke={C.ink} strokeWidth={7}
            pathLength={1} strokeDasharray={1} strokeDashoffset={1 - bodyDraw} />
          <path d="M16,84 L310,282 L604,84" fill="none" stroke={C.ink} strokeWidth={7}
            pathLength={1} strokeDasharray={1} strokeDashoffset={1 - flapDraw} />
        </svg>
      </div>

      {/* kill line */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 706, textAlign: 'center', fontFamily: BEBAS,
        fontSize: 74, letterSpacing: 2, color: C.ink}}>
        {killWords.map(([w, c], i) => (
          <React.Fragment key={i}>{word(31.0, i, w, c)}{i < killWords.length - 1 ? ' ' : ''}</React.Fragment>
        ))}
      </div>
    </>
  );
};
