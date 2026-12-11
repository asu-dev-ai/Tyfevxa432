import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp01, easeInOutQuad, easeOutBack, easeOutCubic, pathLength, prog} from '../../../components/lib';
import {C, BEBAS, INTER} from '../theme';

// CH 3 — THE CALL THAT CHANGED EVERYTHING (local 0–34.40). Port of the
// givemotion partA #ch3 timeline (t3), beat-for-beat at the film's local
// times. Scenes: the first GSM call (date chars, handset with pulsing
// signal arcs, bust, Finland GSM network map with a travelling pulse),
// then Ollila's pivot — three divisions SOLD-stamped and dimmed, the
// MOBILE PHONES panel moving to centre with ALL IN — and the closing
// laugh/wrong klines.

const useT = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {frame, fps, t: frame / fps};
};
const P = (t: number, start: number, dur: number, ease: (x: number) => number = easeOutCubic) =>
  ease(clamp01((t - start) / dur));

const KWords: React.FC<{words: Array<{w: string; color?: string}>; at: number; stagger: number;
  top: number; fontSize: number; fontFamily?: string; outAt?: number; outDur?: number; y0?: number}> =
  ({words, at, stagger, top, fontSize, fontFamily = INTER, outAt, outDur = 0.3, y0 = 50}) => {
    const {t} = useT();
    const outP = outAt !== undefined ? prog(t, outAt, outDur) : 0;
    return (
      <div style={{position: 'absolute', left: 0, width: 1920, top, textAlign: 'center', fontWeight: 900,
        letterSpacing: '0.02em', fontSize, color: C.ink, fontFamily, opacity: 1 - outP,
        transform: `translateY(${-30 * outP}px)`}}>
        {words.map((k, i) => {
          const wp = P(t, at + i * stagger, 0.45);
          return (
            <React.Fragment key={i}>
              {i > 0 ? ' ' : ''}
              <span style={{display: 'inline-block', opacity: wp, transform: `translateY(${y0 * (1 - wp)}px)`,
                filter: `blur(${8 * (1 - wp)}px)`, color: k.color ?? C.ink}}>{k.w}</span>
            </React.Fragment>
          );
        })}
      </div>
    );
  };

// ---- GSM call scene --------------------------------------------------------
const NET_D = ['M185,478 L150,330', 'M150,330 L215,180', 'M215,180 L268,300', 'M150,330 L105,445'];
const FINLAND_D = 'M60,470 L95,430 L70,330 L85,240 L110,170 L150,95 L210,30 L300,45 L345,90 L330,150 L310,230 L335,300 L300,390 L330,450 L240,505 L150,520 Z';
const Gsm: React.FC = () => {
  const {t} = useT();
  const wrapIn = prog(t, 1.4, 0.4);
  const wrapOut = prog(t, 14.9, 0.5);
  const opacity = wrapIn * (1 - wrapOut);
  if (opacity <= 0) return null;
  const wrapScale = 1 + 0.03 * easeInOutQuad(prog(t, 1.4, 8.6));
  const date = 'JULY 1 · 1991';
  const hsIn = P(t, 3.4, 0.6);
  const shrink = easeInOutQuad(prog(t, 10.2, 1.0));
  const hsScale = 1 - 0.4 * shrink;
  const hsX = -70 * (1 - hsIn) - 150 * shrink;
  const hsY = -30 * shrink;
  const sigOp = (i: number) => (t < 4.4 || t > 10.2 ? 0 : 0.3 + 0.6 * Math.abs(Math.sin((t - 4.4) * 2.4 - i * 0.8)));
  const bustIn = P(t, 4.6, 0.6);
  const bustOut = prog(t, 10.2, 0.45);
  const capIn = P(t, 7.4, 0.5);
  const mapIn = P(t, 10.6, 0.6);
  // travelling network pulse: (0,0) → (-35,-148) → (30,-298), fades 14.2
  let px = 0, py = 0;
  if (t >= 12.2 && t < 13.1) { const q = easeInOutQuad(prog(t, 12.2, 0.8)); px = -35 * q; py = -148 * q; }
  else if (t >= 13.1) { const q = easeInOutQuad(prog(t, 13.1, 0.8)); px = -35 + 65 * q; py = -148 - 150 * q; }
  const pulseOp = prog(t, 12.1, 0.3) * (1 - prog(t, 14.2, 0.3));
  const pulseGlow = 1 + 0.08 * Math.sin(t * 3);
  return (
    <div style={{position: 'absolute', inset: 0, opacity, transform: `scale(${wrapScale})`}}>
      <div style={{position: 'absolute', left: 0, width: 1920, top: 110, textAlign: 'center',
        fontFamily: BEBAS, fontSize: 120, letterSpacing: '0.14em', textIndent: '0.14em', color: C.ink}}>
        {date.split('').map((ch, i) => {
          const cp = P(t, 2.3 + i * 0.04, 0.5);
          return (
            <span key={i} style={{display: 'inline-block', opacity: cp, whiteSpace: 'pre',
              transform: `translateY(${100 * (1 - cp)}px)`, filter: `blur(${10 * (1 - cp)}px)`}}>{ch}</span>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: 330, top: 300, opacity: clamp01(hsIn * 2),
        transform: `translate(${hsX}px, ${hsY}px) scale(${hsScale})`, transformOrigin: '50% 50%'}}>
        <svg width={360} height={580} viewBox="0 0 360 580">
          {/* V4 FIX 2: Nokia 1011-style brick — thick stub antenna, earpiece
              dots, NOKIA wordmark over a small mono screen, oval keypad */}
          <line x1={150} y1={118} x2={128} y2={32} stroke="#46587E" strokeWidth={17} strokeLinecap="round" />
          <circle cx={126} cy={27} r={9} fill="#8FB4FF" />
          <g stroke="#3D7BFF" fill="none" strokeWidth={7} strokeLinecap="round">
            <path d="M140,50 A38,38 0 0 1 166,14" opacity={sigOp(0)} />
            <path d="M154,70 A68,68 0 0 1 198,6" opacity={sigOp(1)} />
          </g>
          <rect x={64} y={108} width={232} height={442} rx={30} fill="#20293F" stroke="#55688F" strokeWidth={4} />
          <line x1={86} y1={150} x2={86} y2={510} stroke="rgba(255,255,255,0.07)" strokeWidth={10} strokeLinecap="round" />
          <g fill="#39496E">
            {[140, 160, 180, 200, 220].map((cx) => (
              <circle key={cx} cx={cx} cy={146} r={4} />
            ))}
          </g>
          <text x={180} y={196} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={900}
            fontSize={27} letterSpacing={5} fill="#8FB4FF">NOKIA</text>
          <rect x={92} y={214} width={176} height={70} rx={8} fill="#A8BF97" opacity={0.88} />
          <g fill="#141C2E" stroke="#46587E" strokeWidth={3}>
            {[322, 372, 422, 472].map((cy) => [122, 180, 238].map((cx) => (
              <ellipse key={`${cx}-${cy}`} cx={cx} cy={cy} rx={24} ry={17} />
            )))}
          </g>
          <circle cx={180} cy={524} r={4} fill="#39496E" />
        </svg>
      </div>
      <svg width={430} height={480} viewBox="0 0 430 480" style={{position: 'absolute', left: 1250, top: 300,
        opacity: bustIn * (1 - bustOut), transform: `translateX(${70 * (1 - bustIn)}px)`}}>
        <circle cx={215} cy={130} r={82} fill="#0C1220" stroke="#26314A" strokeWidth={4} />
        <path d="M55,480 C60,330 140,268 215,268 C290,268 370,330 375,480 Z" fill="#0C1220" stroke="#26314A" strokeWidth={4} />
        <rect x={30} y={470} width={370} height={10} fill="#26314A" />
      </svg>
      <div style={{position: 'absolute', left: 724, top: 258, padding: '14px 30px', borderRadius: 999,
        fontWeight: 900, letterSpacing: '0.18em', background: 'rgba(10,13,19,.72)', fontFamily: INTER,
        border: '2px solid rgba(255,196,107,.55)', color: C.amber, whiteSpace: 'nowrap', fontSize: 32,
        opacity: capIn * (1 - bustOut), transform: `translateY(${22 * (1 - capIn)}px)`}}>
        FIRST GSM CALL EVER
      </div>
      <div style={{position: 'absolute', left: 1060, top: 210, opacity: mapIn,
        transform: `scale(${0.92 + 0.08 * mapIn})`}}>
        <svg width={430} height={600} viewBox="0 0 400 560">
          <path d={FINLAND_D} fill="#101B31" stroke="#3D7BFF" strokeWidth={3} />
          <g stroke="#3D7BFF" strokeWidth={4} fill="none">
            {NET_D.map((d, i) => {
              const len = pathLength(d);
              const dp = prog(t, 11.0 + i * 0.3, 1.1);
              return (<path key={i} d={d} strokeDasharray={len}
                strokeDashoffset={len * (1 - easeInOutQuad(dp))} />);
            })}
          </g>
          <g fill="#8FB4FF">
            {[[185, 478], [150, 330], [215, 180], [268, 300], [105, 445]].map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r={11 + Math.sin(t * 2 + i) * 1.2} />
            ))}
          </g>
          <circle cx={185} cy={478} r={13 * pulseGlow} fill="#FFC46B" opacity={pulseOp}
            transform={`translate(${px},${py})`} />
        </svg>
        <div style={{textAlign: 'center', marginTop: 6, fontSize: 30, fontWeight: 800,
          letterSpacing: '0.3em', textIndent: '0.3em', color: C.muted, fontFamily: INTER}}>
          FINLAND · GSM NETWORK
        </div>
      </div>
    </div>
  );
};

// ---- Ollila pivot ------------------------------------------------------------
const PANELS: Array<{label: string; left: number; icon: React.ReactNode; soldAt?: number; dimAt?: number}> = [
  {label: 'BOOTS', left: 140, soldAt: 20.4, dimAt: 21.9, icon: (<g fill="none" stroke="#8FB4FF" strokeWidth={5} strokeLinejoin="round"><path d="M40,14 L64,14 L64,58 L86,74 L86,100 L32,100 L32,72 L40,60 Z" /><path d="M32,88 L86,88" /></g>)},
  {label: 'CABLES', left: 560, soldAt: 20.9, dimAt: 22.3, icon: (<g fill="none" stroke="#8FB4FF" strokeWidth={5}><circle cx={60} cy={60} r={42} /><circle cx={60} cy={60} r={27} /><circle cx={60} cy={60} r={12} /></g>)},
  {label: 'TELEVISION', left: 980, soldAt: 21.4, dimAt: 22.7, icon: (<g fill="none" stroke="#8FB4FF" strokeWidth={5}><rect x={20} y={36} width={80} height={54} rx={7} /><path d="M42,36 L58,12 M78,36 L62,12 M44,90 L38,104 M76,90 L82,104" /></g>)},
  {label: 'MOBILE PHONES', left: 1400, icon: (<g fill="none" stroke="#8FB4FF" strokeWidth={5}><rect x={38} y={12} width={44} height={96} rx={9} /><path d="M50,28 L70,28 M50,84 L70,84 M60,94 L60,96" /></g>)},
];
const Pivot: React.FC = () => {
  const {t} = useT();
  const wrapIn = prog(t, 15.3, 0.4);
  const wrapOut = prog(t, 30.1, 0.5);
  const opacity = wrapIn * (1 - wrapOut);
  if (opacity <= 0) return null;
  const subIn = P(t, 16.5, 0.45);
  const ollOut = prog(t, 23.6, 0.4);
  const allInP = P(t, 25.6, 0.35, (x) => easeOutBack(x, 2));
  return (
    <div style={{position: 'absolute', inset: 0, opacity}}>
      <KWords words={[{w: 'JORMA'}, {w: 'OLLILA', color: C.sky}]} at={15.55} stagger={0.12}
        top={130} fontSize={88} outAt={23.6} outDur={0.4} y0={54} />
      <div style={{position: 'absolute', left: 0, width: 1920, top: 248, textAlign: 'center',
        fontSize: 30, fontWeight: 800, letterSpacing: '0.3em', textIndent: '0.3em', color: C.muted,
        fontFamily: INTER, opacity: subIn * (1 - ollOut), transform: `translateY(${20 * (1 - subIn) - 30 * ollOut}px)`}}>
        THE NEW CHIEF EXECUTIVE
      </div>
      {PANELS.map((p, i) => {
        const isMobile = i === 3;
        const ip = P(t, 18.2 + i * 0.18, 0.55, (x) => easeOutBack(x, 1.5));
        let op = clamp01(ip * 2);
        let y = 64 * (1 - ip);
        let x = 0, scale = 1;
        if (!isMobile) {
          if (p.dimAt !== undefined) {
            const dp = prog(t, p.dimAt, 0.5);
            op *= 1 - 0.58 * dp;
            y += 26 * dp;
          }
          const xp = prog(t, 24.05, 0.5);
          op *= 1 - xp;
          y += 90 * xp;
        } else {
          const mp = easeInOutQuad(prog(t, 24.2, 1.1));
          x = -630 * mp;
          scale = 1 + 0.32 * mp;
          // reference pulse keyframes 25.5–28.7 (1.35/1.32 alternating, 1.1s legs),
          // continued as a held breathe so the hero panel never sits dead
          if (t >= 25.5) scale = 1.335 + 0.015 * Math.sin(((t - 25.5) / 1.1) * Math.PI);
        }
        const soldP = p.soldAt !== undefined ? P(t, p.soldAt, 0.22, (x) => Math.pow(x, 4)) : 0;
        return (
          <div key={i} style={{position: 'absolute', top: 330, left: p.left, width: 380, height: 330,
            borderRadius: 22, background: C.card, boxShadow: '0 24px 60px rgba(0,0,0,.45)',
            textAlign: 'center', paddingTop: 34, boxSizing: 'border-box', fontFamily: INTER,
            opacity: op, transform: `translate(${x}px, ${y}px) scale(${scale})`}}>
            <svg width={110} height={110} viewBox="0 0 120 120">{p.icon}</svg>
            <div style={{fontSize: 34, fontWeight: 900, letterSpacing: '0.18em', marginTop: 20, color: C.ink}}>{p.label}</div>
            {p.soldAt !== undefined ? (
              <div style={{position: 'absolute', left: 104, top: 118, padding: '4px 20px 8px',
                border: `5px solid ${C.red}`, borderRadius: 10, color: C.red, fontWeight: 900,
                fontSize: 34, opacity: soldP, transform: `rotate(-10deg) scale(${1.8 - 0.8 * soldP})`}}>
                SOLD
              </div>
            ) : null}
            {isMobile ? (
              <div style={{fontSize: 54, fontWeight: 900, color: C.amber, letterSpacing: '0.1em',
                marginTop: 8, opacity: allInP, transform: `scale(${1.6 - 0.6 * clamp01(allInP)})`}}>
                ALL IN
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};

// ---- closing klines ------------------------------------------------------------
const Close: React.FC = () => {
  const {t} = useT();
  const wrongP = P(t, 32.85, 0.28, (x) => Math.pow(x, 4));
  return (
    <>
      <KWords words={[{w: 'THE'}, {w: 'WORLD'}, {w: 'LAUGHED.'}]} at={30.5} stagger={0.1}
        top={470} fontSize={64} outAt={32.55} outDur={0.3} y0={44} />
      <div style={{position: 'absolute', left: 0, width: 1920, top: 430, textAlign: 'center',
        fontWeight: 900, letterSpacing: '0.02em', fontSize: 118, color: C.ink, fontFamily: INTER,
        opacity: wrongP, transform: `scale(${1.55 - 0.55 * wrongP})`, filter: `blur(${12 * (1 - wrongP)}px)`}}>
        <span style={{display: 'inline-block'}}>THE</span>{' '}<span style={{display: 'inline-block'}}>WORLD</span>{' '}
        <span style={{display: 'inline-block'}}>WAS</span>{' '}
        <span style={{display: 'inline-block', color: C.blue}}>WRONG.</span>
      </div>
    </>
  );
};

export const Ch03: React.FC = () => (
  <>
    <Gsm />
    <Pivot />
    <Close />
  </>
);
