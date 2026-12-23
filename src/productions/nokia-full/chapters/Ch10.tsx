import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp01, easeInOutQuad, easeOutCubic, prog} from '../../../components/lib';
import {ClassicHandset, MsLogo, NokiaWordmark} from '../components/BrandMarks';
import {C, BEBAS} from '../theme';

// CH 10 — SOLD FOR SPARE CHANGE (local 0–35.48). Port of the givemotion
// partD #ch10 timeline (t10) + its onFrame people-slide and counter(),
// beat-for-beat: SEPTEMBER 2013 date, the two business panels, the giant
// swinging price tag (€5.44B / $7.2B), 32,000 people slide to Microsoft,
// and the closing handover cards with the phone and crown going grey.

const useT = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {frame, fps, t: frame / fps};
};
const P = (t: number, start: number, dur: number, ease: (x: number) => number = easeOutCubic) =>
  ease(clamp01((t - start) / dur));
const bounceOut = (p: number) => {
  const n1 = 7.5625, d1 = 2.75;
  if (p < 1 / d1) return n1 * p * p;
  if (p < 2 / d1) return n1 * (p -= 1.5 / d1) * p + 0.75;
  if (p < 2.5 / d1) return n1 * (p -= 2.25 / d1) * p + 0.9375;
  return n1 * (p -= 2.625 / d1) * p + 0.984375;
};
const FINLAND_D = 'M40,100 L60,60 L85,35 L150,15 L225,30 L245,60 L230,95 L150,112 L70,108 Z';
// V4 FIX 2: the old PHONE_SVG landscape slab read as a WALLET in the user's
// screenshots — replaced by the upright ClassicHandset (BrandMarks).

// ---- sale scene (1.6–6.55): date chars, NOKIA vs DEVICES & SERVICES ----
const DATE = 'SEPTEMBER 2013';
const Sale: React.FC = () => {
  const {t} = useT();
  const inP = prog(t, 1.6, 0.35);
  const outP = prog(t, 6.1, 0.45);
  const opacity = inP * (1 - outP);
  if (opacity <= 0) return null;
  const nkIn = P(t, 2.6, 0.6);
  const dvIn = P(t, 3.4, 0.6);
  const panel: React.CSSProperties = {position: 'absolute', top: 330, width: 640, height: 350, borderRadius: 22,
    background: C.card, boxShadow: '0 24px 60px rgba(0,0,0,.45)', textAlign: 'center',
    padding: '44px 40px', boxSizing: 'border-box'};
  const breathe = 1 + 0.005 * Math.sin(t * 1.5);
  return (
    <div style={{position: 'absolute', inset: 0, opacity, transform: `scale(${(1 - 0.08 * outP) * breathe})`}}>
      <div style={{position: 'absolute', left: 0, width: 1920, top: 110, textAlign: 'center',
        fontFamily: BEBAS, fontSize: 118, letterSpacing: '0.12em', textIndent: '0.12em', color: C.ink}}>
        {DATE.split('').map((ch, i) => {
          const cp = P(t, 1.7 + i * 0.055, 0.07);
          return ch === ' '
            ? <React.Fragment key={i}> </React.Fragment>
            : <span key={i} style={{display: 'inline-block', opacity: cp,
                transform: `translateY(${60 * (1 - cp)}px)`}}>{ch}</span>;
        })}
      </div>
      <div style={{...panel, left: 180, opacity: nkIn, transform: `translateX(${-80 * (1 - nkIn)}px)`}}>
        <div style={{fontFamily: BEBAS, fontSize: 58, letterSpacing: '0.06em', lineHeight: 1.05, color: C.ink}}>NOKIA</div>
        <div style={{fontSize: 25, fontWeight: 800, letterSpacing: '0.18em', color: C.muted, marginTop: 14}}>THE COMPANY</div>
        <svg width={300} height={120} viewBox="0 0 300 120" style={{marginTop: 26}}>
          <path d={FINLAND_D} fill="#124191" fillOpacity={0.35} stroke={C.blue} strokeWidth={3} />
        </svg>
      </div>
      <div style={{...panel, left: 1100, opacity: dvIn, transform: `translateX(${80 * (1 - dvIn)}px)`}}>
        <div style={{fontFamily: BEBAS, fontSize: 58, letterSpacing: '0.06em', lineHeight: 1.05, color: C.sky}}>DEVICES &amp; SERVICES</div>
        <div style={{fontSize: 25, fontWeight: 800, letterSpacing: '0.18em', color: C.muted, marginTop: 14}}>THE PHONE BUSINESS</div>
        <svg width={120} height={150} viewBox="0 0 120 150" style={{marginTop: 22}}>
          <rect x={25} y={8} width={70} height={134} rx={12} fill="#182238" stroke={C.blue} strokeWidth={3} />
          <rect x={38} y={26} width={44} height={30} rx={4} fill="#A9BC8E" />
          <g fill="#3D4E73">
            {[48, 72].map((cx) => [76, 98, 120].map((cy) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={6} />))}
          </g>
        </svg>
      </div>
    </div>
  );
};

// ---- price tag (6.45–15.75): swings in on its string, bounce landing ----
const Price: React.FC = () => {
  const {t, frame, fps} = useT();
  const inP = prog(t, 6.45, 0.3);
  const outP = prog(t, 15.3, 0.45);
  const opacity = inP * (1 - outP);
  if (opacity <= 0) return null;
  const swing = bounceOut(prog(t, 6.6, 0.8));
  let rotate = -13 + 8 * swing;
  const y = -560 + 560 * swing;
  let op = prog(t, 6.6, 0.8);
  if (t >= 7.4) {
    // pendulum settle — the tag keeps swinging gently (micro-motion)
    rotate = -5 + 3.2 * Math.sin((t - 7.4) * 2.2) * Math.exp(-(t - 7.4) * 0.3);
    op = 1;
  }
  // landing shake of the whole wrap at 7.42 (amt 7) — reaction only
  const shT = (frame - Math.round(7.42 * fps)) / fps;
  let shakeY = 0;
  if (shT >= 0 && shT < 0.28) {
    const segs: Array<[number, number]> = [[0.06, 7], [0.07, -4.2], [0.07, 2.1], [0.08, 0]];
    let acc = 0, prev = 0;
    for (const [d, v] of segs) {
      if (shT < acc + d) { shakeY = prev + (v - prev) * ((shT - acc) / d); break; }
      acc += d; prev = v;
    }
  }
  const usdIn = P(t, 9.0, 0.4);
  const subIn = prog(t, 11.4, 0.4);
  return (
    <div style={{position: 'absolute', inset: 0, opacity, transform: `translateY(${shakeY}px)`}}>
      <div style={{position: 'absolute', left: 560, top: 250, width: 800, height: 430, borderRadius: 26,
        background: 'linear-gradient(140deg, #182540, #101A2E)', border: '3px solid rgba(255,196,107,.6)',
        boxShadow: '0 34px 90px rgba(0,0,0,.55)', transformOrigin: '50% -60px', textAlign: 'center',
        opacity: op, transform: `rotate(${rotate}deg) translateY(${y}px)`}}>
        <div style={{width: 34, height: 34, borderRadius: '50%', border: '5px solid rgba(255,196,107,.7)', margin: '30px auto 0'}} />
        <div style={{fontSize: 26, fontWeight: 900, letterSpacing: '0.3em', color: C.muted, marginTop: 26}}>MICROSOFT BUYS</div>
        <div style={{fontSize: 104, fontWeight: 900, marginTop: 10, color: C.ink}}>€5.44 BILLION</div>
        <div style={{fontSize: 56, fontWeight: 900, color: C.amber, marginTop: 2,
          opacity: usdIn, transform: `translateY(${16 * (1 - usdIn)}px)`}}>≈ $7.2 BILLION</div>
        <div style={{fontSize: 24, fontWeight: 800, letterSpacing: '0.16em', color: C.muted, marginTop: 16, opacity: subIn}}>
          DEVICES &amp; SERVICES + PATENT LICENSE
        </div>
      </div>
    </div>
  );
};

// ---- employees (15.6–21.0): 12 figures slide NOKIA → MICROSOFT, counter ----
const Emp: React.FC = () => {
  const {t} = useT();
  const inP = prog(t, 15.6, 0.35);
  const outP = prog(t, 20.6, 0.4);
  const opacity = inP * (1 - outP);
  if (opacity <= 0) return null;
  const slideP = easeInOutQuad(prog(t, 17.2, 2.9));
  let n = 0;
  if (t >= 16.2) n = 32000 * easeOutCubic(prog(t, 16.2, 3.2));
  const plat: React.CSSProperties = {position: 'absolute', top: 700, width: 560, padding: '20px 0', borderRadius: 16,
    textAlign: 'center', fontFamily: BEBAS, fontSize: 44, letterSpacing: '0.12em'};
  return (
    <div style={{position: 'absolute', inset: 0, opacity}}>
      {Array.from({length: 12}, (_, i) => {
        const stag = clamp01(slideP * 1.5 - (i % 6) * 0.09);
        const bob = 3 * Math.sin(t * 2.2 + i * 1.1);
        return (
          <div key={i} style={{position: 'absolute', left: 200 + (i % 6) * 105, top: 430 + Math.floor(i / 6) * 130,
            width: 64, textAlign: 'center', transform: `translate(${stag * 1020}px, ${bob}px)`}}>
            <svg width={64} height={86} viewBox="0 0 64 86">
              <circle cx={32} cy={18} r={13} fill="#8FB4FF" />
              <path d="M8,86 L14,48 Q32,34 50,48 L56,86 Z" fill="#5B7CC0" />
            </svg>
          </div>
        );
      })}
      <div style={{...plat, left: 170, background: '#101A2E', color: C.sky}}>NOKIA</div>
      <div style={{...plat, left: 1190, background: '#12233F', color: '#9CC3FF',
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14}}>
        <MsLogo size={26} /><span>MICROSOFT</span>
      </div>
      <div style={{position: 'absolute', left: 0, width: 1920, top: 820, textAlign: 'center',
        fontSize: 64, fontWeight: 900, fontVariantNumeric: 'tabular-nums', color: C.ink}}>
        ~{Math.round(n).toLocaleString('en-US')} PEOPLE
      </div>
    </div>
  );
};

// ---- closing handover (20.6–end): deal chip, two cards, greying, kline ----
const KL: Array<{w: string}> = [{w: "FINLAND'S"}, {w: 'CHAMPION'}, {w: '—'}, {w: 'SOMEONE'}, {w: "ELSE'S"}, {w: 'DIVISION.'}];
const Close: React.FC = () => {
  const {t} = useT();
  const inP = prog(t, 20.6, 0.3);
  if (inP <= 0) return null;
  const chipIn = P(t, 20.9, 0.35, (p) => 1 + 3 * Math.pow(p - 1, 3) + 2 * Math.pow(p - 1, 2)); // back.out(2) approx
  const nkIn = P(t, 21.3, 0.5);
  const msIn = P(t, 21.6, 0.5);
  const phoneGrey = 1 - 0.55 * prog(t, 25.2, 0.8);
  const crownOp = 0.3 - 0.18 * prog(t, 26.4, 0.8);
  const card: React.CSSProperties = {position: 'absolute', top: 300, width: 600, height: 420, borderRadius: 22,
    background: C.card, boxShadow: '0 24px 60px rgba(0,0,0,.45)', textAlign: 'center',
    paddingTop: 34, boxSizing: 'border-box'};
  const breathe = 1 + 0.004 * Math.sin(t * 1.2);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: inP}}>
      <div style={{position: 'absolute', left: 660, top: 120, fontSize: 30, fontWeight: 900, letterSpacing: '0.18em',
        padding: '14px 30px', borderRadius: 999, background: 'rgba(10,13,19,.72)',
        border: '2px solid rgba(255,196,107,.55)', color: C.amber, whiteSpace: 'nowrap',
        opacity: clamp01(chipIn), transform: `scale(${1.4 - 0.4 * clamp01(chipIn)})`}}>
        DEAL CLOSED · APRIL 2014
      </div>
      <div style={{...card, left: 180, opacity: nkIn, transform: `translateY(${40 * (1 - nkIn)}px) scale(${breathe})`}}>
        <NokiaWordmark fontSize={54} />
        <div style={{marginTop: 16, display: 'flex', justifyContent: 'center'}}>
          <ClassicHandset w={138} h={244} />
        </div>
      </div>
      <div style={{...card, left: 1140, opacity: msIn, transform: `translateY(${40 * (1 - msIn)}px) scale(${breathe})`}}>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16}}>
          <MsLogo size={44} />
          <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 42,
            letterSpacing: '0.08em', color: '#DCE6F5', lineHeight: 1.1}}>MICROSOFT</div>
        </div>
        <div style={{marginTop: 14, display: 'flex', justifyContent: 'center', opacity: 0.35}}>
          <ClassicHandset w={112} h={198} grey opacity={phoneGrey} />
        </div>
        <svg width={200} height={110} viewBox="0 0 200 110" style={{marginTop: 6, opacity: crownOp}}>
          <path d="M20,85 L32,30 L68,62 L100,22 L132,62 L168,30 L180,85 Z" fill="none" stroke="#8A94A8" strokeWidth={6} strokeLinejoin="round" />
          <line x1={20} y1={98} x2={180} y2={98} stroke="#8A94A8" strokeWidth={6} />
        </svg>
      </div>
      <div style={{position: 'absolute', left: 0, width: 1920, top: 790, textAlign: 'center',
        fontWeight: 900, letterSpacing: '0.02em', fontSize: 44, color: C.ink}}>
        {KL.map((k, i) => {
          const wp = P(t, 31.0 + i * 0.1, 0.42);
          return (
            <React.Fragment key={i}>
              {i > 0 ? ' ' : ''}
              <span style={{display: 'inline-block', opacity: wp,
                transform: `translateY(${46 * (1 - wp)}px)`, filter: `blur(${8 * (1 - wp)}px)`}}>{k.w}</span>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

export const Ch10: React.FC = () => (
  <>
    <Sale />
    <Price />
    <Emp />
    <Close />
  </>
);
