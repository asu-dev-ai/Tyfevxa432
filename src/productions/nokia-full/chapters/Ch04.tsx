import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp01, easeInOutQuad, easeOutCubic, fmtInt, pathLength, prog} from '../../../components/lib';
import {C, INTER} from '../theme';

// CH 4 — THE CROWN (local 0–32.32). Port of the givemotion partB #ch4
// timeline (t4), beat-for-beat at the film's local times. Scenes: the
// 1998 race bars (Nokia passes Motorola), the production-line belt with
// the 100,000,000-phones odometer, the Nokia Tune phone + waveform, and
// Finland-at-peak stat panels (4% / 21% / 70%) over the filling map.

const useT = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {frame, fps, t: frame / fps};
};
const P = (t: number, start: number, dur: number, ease: (x: number) => number = easeOutCubic) =>
  ease(clamp01((t - start) / dur));
const cnt = (t: number, a: number, b: number, to: number) =>
  to * easeOutCubic(prog(t, a, b - a));

const Chip: React.FC<{left: number; top: number; fontSize: number; children: React.ReactNode; opacity: number; y: number}> =
  ({left, top, fontSize, children, opacity, y}) => (
    <div style={{position: 'absolute', left, top, padding: '14px 30px', borderRadius: 999,
      fontWeight: 900, letterSpacing: '0.18em', background: 'rgba(10,13,19,.72)',
      border: '2px solid rgba(255,196,107,.55)', color: C.amber, whiteSpace: 'nowrap',
      fontFamily: INTER, opacity, transform: `translateY(${y}px)`, fontSize}}>{children}</div>
  );
const Lab: React.FC<{top: number; children: React.ReactNode; style?: React.CSSProperties}> =
  ({top, children, style}) => (
    <div style={{position: 'absolute', left: 0, width: 1920, top, textAlign: 'center', fontSize: 30,
      fontWeight: 800, letterSpacing: '0.3em', textIndent: '0.3em', color: C.muted, fontFamily: INTER, ...style}}>
      {children}
    </div>
  );

// ---- race bars -------------------------------------------------------------
const Race: React.FC = () => {
  const {t} = useT();
  const inP = prog(t, 1.6, 0.4);
  const outP = prog(t, 6.45, 0.45);
  const opacity = inP * (1 - outP);
  if (opacity <= 0) return null;
  const moto = P(t, 2.1, 1.1);
  const nokia = easeInOutQuad(prog(t, 2.7, 1.7));
  const chipIn = P(t, 5.3, 0.5);
  const glow = 1 + 0.01 * Math.sin(t * 2);
  return (
    <div style={{position: 'absolute', inset: 0, opacity, transform: `translateY(${-40 * outP}px)`}}>
      <Lab top={170}>GLOBAL PHONE MARKET · BEST-SELLING BRAND</Lab>
      <div style={{position: 'absolute', left: 230, top: 300, fontSize: 34, fontWeight: 900, letterSpacing: '0.14em', color: C.muted, fontFamily: INTER}}>MOTOROLA</div>
      <div style={{position: 'absolute', left: 230, top: 352, width: 1460, height: 92, borderRadius: 14, background: 'rgba(242,241,234,.07)'}}>
        <div style={{height: '100%', width: 1050, borderRadius: 14, background: '#5A6B8C', transformOrigin: 'left', transform: `scaleX(${moto})`}} />
      </div>
      <div style={{position: 'absolute', left: 230, top: 520, fontSize: 34, fontWeight: 900, letterSpacing: '0.14em', color: C.ink, fontFamily: INTER}}>NOKIA</div>
      <div style={{position: 'absolute', left: 230, top: 572, width: 1460, height: 92, borderRadius: 14, background: 'rgba(242,241,234,.07)'}}>
        <div style={{height: '100%', width: 1300, borderRadius: 14, background: 'linear-gradient(90deg,#124191,#3D7BFF)',
          transformOrigin: 'left', transform: `scaleX(${nokia * glow})`}} />
      </div>
      <div style={{position: 'absolute', left: 230, top: 716, width: 1460, borderTop: '3px solid rgba(242,241,234,.25)'}} />
      <Chip left={660} top={790} fontSize={34} opacity={chipIn} y={22 * (1 - chipIn)}>OCTOBER 1998 · WORLD #1</Chip>
    </div>
  );
};

// ---- production line ---------------------------------------------------------
const Line: React.FC = () => {
  const {t} = useT();
  const inP = prog(t, 6.8, 0.4);
  const outP = prog(t, 10.45, 0.45);
  const opacity = inP * (1 - outP);
  if (opacity <= 0) return null;
  const chipIn = P(t, 9.5, 0.45);
  const v = cnt(t, 7.2, 10.2, 100000000);
  return (
    <div style={{position: 'absolute', inset: 0, opacity}}>
      <div style={{position: 'absolute', left: 0, top: 640, width: 1920, height: 26, background: '#1A2436'}} />
      {Array.from({length: 8}, (_, i) => {
        const x = ((i * 265 + t * 150 + 140) % 2200) - 140;
        const hl = i === 3;
        const sc = hl && t > 8.3 && t < 10.5 ? 1.16 : 1;
        return (
          <div key={i} style={{position: 'absolute', top: 520, width: 74, height: 118, borderRadius: 10,
            background: hl ? '#17356E' : '#182136', boxSizing: 'border-box',
            border: `2px solid ${hl ? C.amber : 'rgba(143,180,255,.3)'}`,
            boxShadow: hl ? '0 0 34px rgba(255,196,107,.55)' : 'none',
            transform: `translateX(${x}px) scale(${sc})`}}>
            <div style={{position: 'absolute', left: 10, right: 10, top: 12, height: 34, borderRadius: 3, background: 'rgba(143,180,255,.35)'}} />
            <div style={{position: 'absolute', left: 10, right: 10, top: 58, bottom: 10, borderRadius: 3,
              background: 'repeating-linear-gradient(180deg, rgba(242,241,234,.16) 0 6px, transparent 6px 13px)'}} />
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 230, textAlign: 'center'}}>
        <div style={{fontSize: 150, fontWeight: 900, lineHeight: 1.02, color: C.ink,
          fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', fontFamily: INTER}}>
          {fmtInt(v)}
        </div>
        <div style={{fontSize: 30, fontWeight: 800, letterSpacing: '0.3em', textIndent: '0.3em', color: C.muted, marginTop: 6, fontFamily: INTER}}>
          PHONES BUILT · AND COUNTING
        </div>
      </div>
      <Chip left={726} top={448} fontSize={32} opacity={chipIn} y={20 * (1 - chipIn)}>DECEMBER 1998</Chip>
    </div>
  );
};

// ---- the Nokia Tune ------------------------------------------------------------
const NOTE_D = 'M96,170 L96,60 L168,44 L168,146 M96,170 a26,20 0 1 1 -8,-19 M168,146 a26,20 0 1 1 -8,-19';
const TWAVE_D = 'M0,100 L60,100 L84,40 L112,160 L136,70 L160,100 L230,100 L254,52 L280,148 L304,100 L380,100 L404,40 L430,160 L454,70 L478,100 L550,100 L574,52 L600,148 L624,100 L700,100 L724,64 L748,128 L760,100';
const Tune: React.FC = () => {
  const {t} = useT();
  const inP = prog(t, 10.8, 0.45);
  const outP = prog(t, 15.9, 0.45);
  const opacity = inP * (1 - outP);
  if (opacity <= 0) return null;
  const scale = (1 + 0.03 * easeInOutQuad(prog(t, 10.8, 5.1))) * (1 + 0.004 * Math.sin(t * 1.5));
  const noteLen = pathLength(NOTE_D);
  const noteP = prog(t, 11.1, 1.1);
  const waveLen = pathLength(TWAVE_D);
  const waveP = prog(t, 11.6, 2.2);
  return (
    <div style={{position: 'absolute', inset: 0, opacity, transform: `scale(${scale}) translateY(${-36 * outP}px)`}}>
      <svg width={430} height={600} viewBox="0 0 430 600" style={{position: 'absolute', left: 240, top: 210}}>
        <rect x={70} y={60} width={290} height={500} rx={42} fill="#182136" stroke="#33456B" strokeWidth={4} />
        <rect x={106} y={100} width={218} height={104} rx={12} fill="#0D1524" />
        <g fill="#8FB4FF">
          {[128, 162].map((cy) => [150, 192, 234, 276].map((cx) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={8} />
          )))}
        </g>
        <rect x={106} y={238} width={218} height={80} rx={10} fill="#A8BF97" opacity={0.85} />
        <g fill="#33456B">
          {[368, 424, 480].map((cy) => [150, 215, 280].map((cx) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={16} />
          )))}
        </g>
      </svg>
      <svg width={240} height={240} viewBox="0 0 240 240" style={{position: 'absolute', left: 760, top: 190}}>
        <path d={NOTE_D} fill="none" stroke="#FFC46B" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round"
          strokeDasharray={noteLen} strokeDashoffset={noteLen * (1 - easeInOutQuad(noteP))} />
      </svg>
      <svg width={760} height={200} viewBox="0 0 760 200" style={{position: 'absolute', left: 740, top: 430}}>
        <path d={TWAVE_D} fill="none" stroke="#3D7BFF" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round"
          strokeDasharray={waveLen} strokeDashoffset={waveLen * (1 - easeInOutQuad(waveP))} />
      </svg>
      <div style={{position: 'absolute', left: 760, top: 660, width: 760, fontFamily: INTER}}>
        <div style={{fontSize: 30, fontWeight: 800, letterSpacing: '0.3em', color: C.muted}}>THE NOKIA TUNE</div>
        <div style={{fontSize: 44, fontWeight: 900, marginTop: 8, color: C.ink, lineHeight: 1.25}}>
          <span style={{color: C.amber}}>~1.8 BILLION</span> PLAYS A DAY<br />AT PEAK
        </div>
      </div>
    </div>
  );
};

// ---- Finland at peak --------------------------------------------------------------
const FINLAND_D = 'M60,470 L95,430 L70,330 L85,240 L110,170 L150,95 L210,30 L300,45 L345,90 L330,150 L310,230 L335,300 L300,390 L330,450 L240,505 L150,520 Z';
const STATS: Array<{at: number; ca: number; cb: number; to: number; label: string; color: string; top: number}> = [
  {at: 16.9, ca: 17.2, cb: 18.8, to: 4, label: "OF FINLAND'S GDP", color: C.blue, top: 140},
  {at: 20.2, ca: 20.5, cb: 22.1, to: 21, label: "OF FINLAND'S EXPORTS", color: C.blue, top: 350},
  {at: 23.5, ca: 23.8, cb: 25.4, to: 70, label: 'OF THE STOCK MARKET', color: C.amber, top: 560},
];
const Fin: React.FC = () => {
  const {t} = useT();
  const inP = prog(t, 16.3, 0.45);
  const outP = prog(t, 28.1, 0.5);
  const opacity = inP * (1 - outP);
  if (opacity <= 0) return null;
  const scale = 1 + 0.035 * easeInOutQuad(prog(t, 16.3, 11.6));
  const fillOp = 0.85 * easeInOutQuad(prog(t, 16.8, 2.4));
  return (
    <div style={{position: 'absolute', inset: 0, opacity, transform: `scale(${scale})`}}>
      <svg width={400} height={560} viewBox="0 0 400 560" style={{position: 'absolute', left: 170, top: 230}}>
        <path d={FINLAND_D} fill="#101B31" stroke="#3D7BFF" strokeWidth={3} />
        <path d={FINLAND_D} fill="#124191" opacity={fillOp} />
      </svg>
      <div style={{position: 'absolute', left: 150, top: 194, width: 440, textAlign: 'center', fontSize: 30,
        fontWeight: 800, letterSpacing: '0.3em', textIndent: '0.3em', color: C.muted, fontFamily: INTER}}>
        FINLAND · AT PEAK, 2000
      </div>
      {STATS.map((s, i) => {
        const ip = P(t, s.at, 0.5);
        const breathe = 1 + 0.006 * Math.sin(t * 1.3 + i * 1.4);
        return (
          <div key={i} style={{position: 'absolute', left: 700, top: s.top, width: 760, borderRadius: 20,
            background: C.card, padding: '30px 44px', boxShadow: '0 22px 54px rgba(0,0,0,.42)',
            boxSizing: 'border-box', fontFamily: INTER, opacity: clamp01(ip * 2),
            transform: `translateX(${70 * (1 - ip)}px) scale(${breathe})`}}>
            <div style={{fontSize: 96, fontWeight: 900, lineHeight: 1, fontVariantNumeric: 'tabular-nums', color: s.color}}>
              {Math.round(cnt(t, s.ca, s.cb, s.to))}%
            </div>
            <div style={{fontSize: 28, fontWeight: 800, letterSpacing: '0.22em', color: C.muted, marginTop: 8}}>{s.label}</div>
          </div>
        );
      })}
    </div>
  );
};

// ---- closing klines ------------------------------------------------------------------
const KWords: React.FC<{words: string[]; at: number; stagger: number; top: number; fontSize: number; outAt?: number}> =
  ({words, at, stagger, top, fontSize, outAt}) => {
    const {t} = useT();
    const outP = outAt !== undefined ? prog(t, outAt, 0.3) : 0;
    return (
      <div style={{position: 'absolute', left: 0, width: 1920, top, textAlign: 'center', fontWeight: 900,
        letterSpacing: '0.02em', fontSize, color: C.ink, fontFamily: INTER, opacity: 1 - outP,
        transform: `translateY(${-30 * outP}px)`}}>
        {words.map((w, i) => {
          const wp = P(t, at + i * stagger, 0.42);
          return (
            <React.Fragment key={i}>
              {i > 0 ? ' ' : ''}
              <span style={{display: 'inline-block', opacity: wp, transform: `translateY(${48 * (1 - wp)}px)`,
                filter: `blur(${8 * (1 - wp)}px)`}}>{w}</span>
            </React.Fragment>
          );
        })}
      </div>
    );
  };
const Close: React.FC = () => {
  const {t} = useT();
  const slamP = P(t, 31.2, 0.28, (x) => Math.pow(x, 4));
  return (
    <>
      <KWords words={['NOKIA', 'WAS', 'NOT', 'A', 'FINNISH', 'COMPANY', 'ANYMORE.']}
        at={28.5} stagger={0.09} top={450} fontSize={66} outAt={30.85} />
      <div style={{position: 'absolute', left: 0, width: 1920, top: 420, textAlign: 'center',
        fontWeight: 900, letterSpacing: '0.02em', fontSize: 110, color: C.ink, fontFamily: INTER,
        opacity: slamP, transform: `scale(${1.6 - 0.6 * slamP})`, filter: `blur(${12 * (1 - slamP)}px)`}}>
        <span style={{display: 'inline-block'}}>NOKIA</span>{' '}<span style={{display: 'inline-block'}}>WAS</span>{' '}
        <span style={{display: 'inline-block', color: C.blue}}>FINLAND.</span>
      </div>
    </>
  );
};

export const Ch04: React.FC = () => (
  <>
    <Race />
    <Line />
    <Tune />
    <Fin />
    <Close />
  </>
);
