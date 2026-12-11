import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp01, easeOutBack, easeOutCubic, fmtInt, pathLength, prog} from '../../../components/lib';
import {C} from '../theme';

// CH 5 — THE GOLDEN YEARS (local 0–35.56). Port of the givemotion partB #ch5
// timeline, beat-for-beat. Shell renders card/captions/timeline/ambience.

const useT = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {frame, fps, t: frame / fps};
};
const P = (t: number, start: number, dur: number, ease: (x: number) => number = easeOutCubic) =>
  ease(clamp01((t - start) / dur));
const lab: React.CSSProperties = {fontSize: 30, fontWeight: 800, letterSpacing: '0.3em', textIndent: '0.3em', color: C.muted, textAlign: 'center'};

const Hero3310: React.FC = () => {
  const {t} = useT();
  const inP = P(t, 1.8, 0.6);
  const outP = prog(t, 5.75, 0.45);
  const opacity = inP * (1 - outP);
  if (opacity <= 0) return null;
  const sway = t < 2.2 ? 0 : -7 + 12 * (0.5 - 0.5 * Math.cos(((t - 2.2) / 3.2) * Math.PI));
  const breathe = 1 + 0.008 * Math.sin(t * 1.6);
  return (
    <div style={{position: 'absolute', left: 560, top: 190, opacity,
      transform: `translateY(${60 * (1 - inP) - 40 * outP}px) perspective(1200px) rotateY(${sway}deg) scale(${breathe})`}}>
      <svg width={400} height={640} viewBox="0 0 400 640">
        <rect x={55} y={30} width={290} height={580} rx={90} fill="#2A3550" stroke="#46587E" strokeWidth={4} />
        <rect x={100} y={86} width={200} height={120} rx={16} fill="#A8BF97" opacity={0.9} />
        <ellipse cx={200} cy={258} rx={52} ry={34} fill="#1B2436" stroke="#46587E" strokeWidth={4} />
        <circle cx={200} cy={258} r={13} fill="#8FB4FF" />
        <g fill="#1B2436" stroke="#46587E" strokeWidth={3}>
          {[330, 382, 434, 486].map((y) => [112, 174, 236].map((x) => (
            <rect key={`${x}-${y}`} x={x} y={y} width={52} height={34} rx={15} />
          )))}
        </g>
        <rect x={150} y={548} width={100} height={12} rx={6} fill="#46587E" />
      </svg>
      <div style={{...lab, color: C.ink, marginTop: 10}}>NOKIA 3310</div>
    </div>
  );
};

const SHIELD_D = 'M110,14 L196,44 L196,118 C196,180 158,216 110,236 C62,216 24,180 24,118 L24,44 Z';
const TICK_D = 'M66,124 L98,156 L156,88';
const Shield: React.FC = () => {
  const {t} = useT();
  const inP = P(t, 3.3, 0.5, (x) => easeOutBack(x, 1.8));
  const outP = prog(t, 5.75, 0.45);
  const opacity = Math.min(1, inP) * (1 - outP);
  if (opacity <= 0) return null;
  const sLen = pathLength(SHIELD_D), kLen = pathLength(TICK_D);
  const glow = 0.75 + 0.25 * Math.sin(t * 2.4);
  return (
    <div style={{position: 'absolute', left: 1180, top: 330, opacity, textAlign: 'center',
      transform: `translateY(${-40 * outP}px) scale(${0.6 + 0.4 * inP})`}}>
      <svg width={220} height={250} viewBox="0 0 220 250" style={{filter: `drop-shadow(0 0 ${14 * glow}px rgba(62,213,152,.55))`}}>
        <path d={SHIELD_D} fill="none" stroke="#3ED598" strokeWidth={9} strokeLinejoin="round"
          strokeDasharray={sLen} strokeDashoffset={sLen * (1 - prog(t, 3.4, 0.8))} />
        <path d={TICK_D} fill="none" stroke="#3ED598" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round"
          strokeDasharray={kLen} strokeDashoffset={kLen * (1 - prog(t, 4.1, 0.5))} />
      </svg>
      <div style={{fontSize: 32, fontWeight: 900, letterSpacing: '0.14em', marginTop: 12, color: C.ink}}>NEARLY<br />UNBREAKABLE</div>
    </div>
  );
};

const Mult1100: React.FC = () => {
  const {t} = useT();
  const wrapIn = prog(t, 6.1, 0.4);
  const outP = prog(t, 13.35, 0.5);
  const opacity = wrapIn * (1 - outP);
  if (opacity <= 0) return null;
  const fill = easeOutCubic(prog(t, 6.3, 6.6));
  const heroIn = P(t, 6.2, 0.65);
  const soldIn = P(t, 6.5, 0.5);
  const sold = 250000000 * easeOutCubic(prog(t, 6.6, 6.1));
  const chipIn = P(t, 11.9, 0.35, (x) => easeOutBack(x, 2));
  return (
    <>
      <div style={{position: 'absolute', left: 210, top: 150, width: 1500, height: 640, opacity}}>
        {Array.from({length: 75}, (_, i) => {
          const r = Math.floor(i / 15), c = i % 15;
          const lit = (i + 1) / 75 <= fill;
          return (
            <div key={i} style={{position: 'absolute', left: c * 100 + 8, top: r * 128 + 6, width: 44, height: 72,
              borderRadius: 8, background: '#141C2E', border: '2px solid rgba(143,180,255,.22)',
              opacity: lit ? 0.8 : 0, boxSizing: 'border-box'}}>
              <div style={{position: 'absolute', left: 7, right: 7, top: 8, height: 20, borderRadius: 2, background: 'rgba(143,180,255,.3)'}} />
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: 828, top: 118, opacity: heroIn * (1 - outP),
        transform: `scale(${(0.8 + 0.2 * heroIn) * (1 + 0.008 * Math.sin(t * 1.5))}) rotate(${-6 * (1 - heroIn)}deg)`}}>
        <svg width={264} height={480} viewBox="0 0 330 600">
          <circle cx={165} cy={26} r={13} fill="#FFC46B" />
          <rect x={45} y={44} width={240} height={520} rx={70} fill="#232C42" stroke="#3D4E73" strokeWidth={4} />
          <rect x={84} y={92} width={162} height={104} rx={12} fill="#A8BF97" opacity={0.9} />
          <g fill="#141B2C" stroke="#3D4E73" strokeWidth={3}>
            {[238, 296, 354, 412, 470].map((y) => (<rect key={y} x={88} y={y} width={154} height={40} rx={18} />))}
          </g>
        </svg>
        <div style={{...lab, color: C.ink, marginTop: 8}}>NOKIA 1100</div>
      </div>
      {/* V4: lifted 64px so the label row + chip clear the caption plate
          (V3 nit: the label sat partly behind the plate) */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 636, textAlign: 'center',
        opacity: soldIn * (1 - outP), transform: `translateY(${26 * (1 - soldIn)}px)`}}>
        <div style={{fontSize: 130, fontWeight: 900, lineHeight: 1.02, color: C.amber, fontVariantNumeric: 'tabular-nums'}}>
          {fmtInt(sold)}
        </div>
        <div style={{...lab, color: C.ink}}>SOLD · MORE THAN ANY PHONE, CAR OR CONSOLE IN HISTORY</div>
        <div style={{position: 'absolute', left: '50%', marginLeft: -215, top: 182, fontSize: 30,
          padding: '14px 30px', borderRadius: 999, fontWeight: 900, letterSpacing: '0.18em',
          background: 'rgba(10,13,19,.72)', border: '2px solid rgba(255,196,107,.55)', color: C.amber,
          whiteSpace: 'nowrap', opacity: Math.min(1, chipIn), transform: `scale(${1.5 - 0.5 * chipIn})`}}>
          BEST-SELLING PHONE EVER
        </div>
      </div>
    </>
  );
};

const MetPanel: React.FC<{left: number; at: number; children: React.ReactNode}> = ({left, at, children}) => {
  const {t} = useT();
  const inP = P(t, at, 0.5, (x) => easeOutBack(x, 1.5));
  return (
    <div style={{position: 'absolute', top: 330, left, width: 500, borderRadius: 22, background: C.card,
      padding: '44px 40px', textAlign: 'center', boxShadow: '0 24px 60px rgba(0,0,0,.45)', boxSizing: 'border-box',
      opacity: Math.min(1, inP), transform: `translateY(${56 * (1 - inP)}px) scale(${1 + 0.006 * Math.sin(t * 1.7 + left)})`}}>
      {children}
    </div>
  );
};
const mv: React.CSSProperties = {fontSize: 92, fontWeight: 900, lineHeight: 1.02, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap'};
const ml: React.CSSProperties = {fontSize: 27, fontWeight: 800, letterSpacing: '0.22em', color: C.muted, marginTop: 14};

const Metrics: React.FC = () => {
  const {t} = useT();
  const inP = prog(t, 13.8, 0.4);
  const outP = prog(t, 23.9, 0.45);
  const opacity = inP * (1 - outP);
  if (opacity <= 0) return null;
  const a = 437 * easeOutCubic(prog(t, 14.2, 2.7));
  const b = 51.5 * easeOutCubic(prog(t, 17.7, 2.6));
  const c = 7.2 * easeOutCubic(prog(t, 21.2, 2.1));
  return (
    <div style={{position: 'absolute', inset: 0, opacity, transform: `translateY(${-36 * outP}px)`}}>
      <div style={{...lab, position: 'absolute', left: 0, width: 1920, top: 170}}>THE RECORD YEAR · 2007</div>
      <MetPanel left={130} at={13.9}><div style={{...mv, color: C.amber}}>{Math.round(a)}</div><div style={ml}>MILLION PHONES SOLD</div></MetPanel>
      <MetPanel left={710} at={17.4}><div style={{...mv, color: C.blue}}>€{b.toFixed(1)}</div><div style={ml}>BILLION REVENUE</div></MetPanel>
      <MetPanel left={1290} at={20.9}><div style={{...mv, color: C.green}}>€{c.toFixed(1)}</div><div style={ml}>BILLION PROFIT</div></MetPanel>
    </div>
  );
};

const BEST: Array<{w: string; amb?: boolean}> = [{w: 'THE'}, {w: 'BEST', amb: true}, {w: 'YEAR', amb: true}, {w: 'IN'}, {w: 'ITS'}, {w: 'HISTORY.'}];
const Cal: React.FC = () => {
  const {t} = useT();
  const inP = prog(t, 24.15, 0.3);
  if (inP <= 0) return null;
  const zoom = 1 + 0.1 * prog(t, 29.6, 5.5);
  const bestOut = prog(t, 26.9, 0.4);
  const dark = prog(t, 27.4, 1.2);
  const rectIn = P(t, 28.3, 0.8);
  const pulse = 1 + 0.06 * (0.5 - 0.5 * Math.cos(((Math.max(0, t - 29.2)) / 1.8) * Math.PI)) * (t >= 29.2 ? 1 : 0);
  const chipIn = P(t, 29.4, 0.5);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: inP, transform: `scale(${zoom})`}}>
      <div style={{position: 'absolute', left: 0, width: 1920, top: 300, textAlign: 'center',
        fontWeight: 900, letterSpacing: '0.02em', fontSize: 72, opacity: 1 - bestOut, color: C.ink}}>
        {BEST.map((k, i) => {
          const wp = P(t, 24.3 + i * 0.1, 0.45);
          return (
            <React.Fragment key={i}>
              {i > 0 ? ' ' : ''}
              <span style={{display: 'inline-block', opacity: wp, transform: `translateY(${50 * (1 - wp)}px)`,
                filter: `blur(${8 * (1 - wp)}px)`, color: k.amb ? C.amber : C.ink}}>{k.w}</span>
            </React.Fragment>
          );
        })}
      </div>
      <div style={{position: 'absolute', inset: 0, opacity: dark,
        background: 'radial-gradient(ellipse 46% 40% at 50% 46%, transparent 40%, rgba(3,5,9,.88) 100%)'}} />
      {/* V4 FIX 2: the tease is now unmistakably the original iPhone —
          chrome edge, black glass, earpiece slit, round home button —
          still dark-screened (the full reveal is Ch6's stage) */}
      <div style={{position: 'absolute', left: '50%', top: 392, width: 150, height: 250, marginLeft: -75,
        boxShadow: `0 0 ${60 + 18 * Math.sin(t * 2.1)}px rgba(120,170,255,.65)`, borderRadius: 22,
        opacity: rectIn, transform: `scale(${(0.55 + 0.45 * rectIn) * pulse})`}}>
        <svg width={150} height={250} viewBox="0 0 150 250">
          <rect x={5} y={5} width={140} height={240} rx={21} fill="#0B0D12" stroke="#B9C4D6" strokeWidth={5} />
          <rect x={63} y={24} width={24} height={5} rx={2.5} fill="#39415A" />
          <rect x={21} y={42} width={108} height={152} rx={4} fill="#16233F" />
          <polygon points="30,42 66,42 40,194 21,194" fill="#FFFFFF" opacity={0.07} />
          <circle cx={75} cy={218} r={10} fill="#101114" stroke="#8A94A8" strokeWidth={3} />
        </svg>
      </div>
      <div style={{position: 'absolute', left: '50%', marginLeft: -248, top: 730, fontSize: 32,
        padding: '14px 30px', borderRadius: 999, fontWeight: 900, letterSpacing: '0.18em',
        background: 'rgba(10,13,19,.72)', border: '2px solid rgba(255,196,107,.55)', color: C.amber,
        whiteSpace: 'nowrap', opacity: chipIn, transform: `translateY(${20 * (1 - chipIn)}px)`}}>
        JANUARY 2007 · CALIFORNIA
      </div>
    </div>
  );
};

export const Ch05: React.FC = () => (
  <>
    <Hero3310 />
    <Shield />
    <Mult1100 />
    <Metrics />
    <Cal />
  </>
);
