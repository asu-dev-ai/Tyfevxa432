import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp01, easeOutCubic, prog} from '../../../components/lib';
import {AndroidRobot, MsLogo, NokiaWordmark} from '../components/BrandMarks';
import {C, BEBAS} from '../theme';

// CH 11 — EVEN THE BUYER LOST (local 0–31.52). Port of the givemotion partD
// #ch11 timeline, beat-for-beat at the film's local times. The reference
// ledger values are static text there; per the V3 brief they are rendered as
// counters ending on the verified values ($7.2B paid / $7.6B written off),
// and the job figures tick down (10 figures, the last 4 dim out) exactly as
// the reference timeline dims them. JULY 2015 sits in the jobs label.

const useT = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {frame, fps, t: frame / fps};
};
const P = (t: number, start: number, dur: number, ease: (x: number) => number = easeOutCubic) =>
  ease(clamp01((t - start) / dur));
const backOut = (p: number, s = 1.8) => 1 + (s + 1) * Math.pow(p - 1, 3) + s * Math.pow(p - 1, 2);

// word-by-word line: spaces BETWEEN spans as sibling text nodes
const Words: React.FC<{
  words: Array<{w: string; color?: string}>;
  at: number;
  stagger: number;
  dur?: number;
  rise?: number;
  style?: React.CSSProperties;
}> = ({words, at, stagger, dur = 0.42, rise = 48, style}) => {
  const {t} = useT();
  return (
    <span style={style}>
      {words.map((k, i) => {
        const wp = P(t, at + i * stagger, dur);
        return (
          <React.Fragment key={i}>
            {i > 0 ? ' ' : ''}
            <span style={{display: 'inline-block', opacity: wp,
              transform: `translateY(${rise * (1 - wp)}px)`,
              filter: `blur(${8 * (1 - wp)}px)`, color: k.color}}>{k.w}</span>
          </React.Fragment>
        );
      })}
    </span>
  );
};

const Twist: React.FC = () => {
  const {t} = useT();
  const outP = prog(t, 4.9, 0.4);
  if (t < 0.5 || outP >= 1) return null;
  return (
    <div style={{position: 'absolute', left: 0, width: 1920, top: 400, textAlign: 'center',
      fontWeight: 900, letterSpacing: '0.02em', fontSize: 84,
      opacity: 1 - outP, transform: `translateY(${-30 * outP}px)`, color: C.ink}}>
      <Words at={0.5} stagger={0.1} words={[{w: 'AND'}, {w: 'THEN,'}, {w: 'THE'}, {w: 'TWIST.', color: C.amber}]} />
    </div>
  );
};

const JobFig: React.FC<{i: number}> = ({i}) => {
  const {t} = useT();
  const dim = i >= 6 ? prog(t, 17.4 + (i - 6) * 0.35, 0.5) : 0;
  return (
    <span style={{display: 'inline-block', marginRight: 10, verticalAlign: 'bottom', opacity: 1 - 0.87 * dim}}>
      <svg width={52} height={70} viewBox="0 0 64 86">
        <circle cx={32} cy={18} r={13} fill="#8FB4FF" />
        <path d="M8,86 L14,48 Q32,34 50,48 L56,86 Z" fill="#5B7CC0" />
      </svg>
    </span>
  );
};

const Ledger: React.FC = () => {
  const {t} = useT();
  const inP = P(t, 5.3, 0.55);
  const outP = prog(t, 21.3, 0.55);
  if (inP <= 0 || outP >= 1) return null;
  const paidIn = P(t, 6.0, 0.45);
  const offIn = P(t, 9.3, 0.45);
  const paid = t < 6.0 ? 0 : 7.2 * easeOutCubic(prog(t, 6.0, 1.6));
  const off = t < 9.3 ? 0 : 7.6 * easeOutCubic(prog(t, 9.3, 1.6));
  const growP = backOut(prog(t, 11.6, 0.6), 2);
  const grow = 1 + 0.08 * growP;
  // held-card micro-motion: border glow breathes while the ledger sits
  const glow = 0.4 + 0.18 * Math.sin(t * 1.6);
  const jobsIn = prog(t, 16.6, 0.4);
  return (
    <div style={{position: 'absolute', left: 410, top: 190, width: 1100, borderRadius: 20,
      background: '#101623', border: '2px solid #26314A', boxSizing: 'border-box',
      padding: '46px 60px', opacity: inP * (1 - outP),
      transform: `translateY(${60 * (1 - inP)}px) scale(${1 + 0.07 * outP})`,
      boxShadow: `0 30px 80px rgba(0,0,0,.5), 0 0 ${34 * glow}px rgba(229,72,77,${0.16 * glow})`}}>
      <div style={{fontSize: 27, fontWeight: 900, letterSpacing: '0.26em', color: C.muted,
        borderBottom: '3px solid #26314A', paddingBottom: 22,
        display: 'flex', alignItems: 'center', gap: 16}}>
        <MsLogo size={26} /><span>MICROSOFT · NOKIA DEVICES · THE LEDGER</span>
      </div>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 36,
        opacity: paidIn, transform: `translateX(${-40 * (1 - paidIn)}px)`}}>
        <span style={{fontSize: 34, fontWeight: 900, letterSpacing: '0.12em', color: C.muted}}>PAID · 2013</span>
        <span style={{fontSize: 84, fontWeight: 900, fontVariantNumeric: 'tabular-nums', color: C.ink}}>
          ${paid.toFixed(1)} BILLION
        </span>
      </div>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 36,
        opacity: offIn, transform: `translateX(${40 * (1 - offIn)}px)`}}>
        <span style={{fontSize: 34, fontWeight: 900, letterSpacing: '0.12em', color: '#E58A8D'}}>WRITTEN OFF · 2015</span>
        <span style={{display: 'inline-block', fontSize: 84, fontWeight: 900, fontVariantNumeric: 'tabular-nums',
          color: C.red, transform: `scale(${grow * (1 + 0.004 * Math.sin(t * 2.1))})`, transformOrigin: '0% 50%'}}>
          ${off.toFixed(1)} BILLION
        </span>
      </div>
      <div style={{marginTop: 44, opacity: jobsIn}}>
        <div>
          {Array.from({length: 10}, (_, i) => <JobFig key={i} i={i} />)}
        </div>
        <div style={{fontSize: 30, fontWeight: 900, letterSpacing: '0.14em', color: C.muted, marginTop: 16}}>
          7,800 JOBS CUT · JULY 2015
        </div>
      </div>
    </div>
  );
};

const Giants: React.FC = () => {
  const {t} = useT();
  const wrapIn = prog(t, 21.7, 0.4);
  if (wrapIn <= 0) return null;
  const nkIn = P(t, 21.85, 0.5);
  const msIn = P(t, 22.1, 0.5);
  const dim = prog(t, 23.4, 0.8);
  const panelOp = 1 - 0.75 * dim;
  const iosIn = backOut(prog(t, 25.4, 0.45));
  const andIn = backOut(prog(t, 26.0, 0.45));
  // the two survivors stay lit — their glow pulses for the rest of the chapter
  const iosGlow = 0.5 + 0.5 * Math.sin(t * 2.0);
  const andGlow = 0.5 + 0.5 * Math.sin(t * 2.0 + 1.3);
  const panel: React.CSSProperties = {position: 'absolute', top: 250, width: 620, height: 300,
    borderRadius: 22, background: C.card, boxShadow: '0 24px 60px rgba(0,0,0,.45)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: BEBAS, fontSize: 96, letterSpacing: '0.06em'};
  const eco: React.CSSProperties = {position: 'absolute', top: 640, width: 330, padding: '26px 0',
    borderRadius: 18, textAlign: 'center', fontFamily: BEBAS, fontSize: 52, letterSpacing: '0.1em'};
  return (
    <div style={{position: 'absolute', inset: 0, opacity: wrapIn}}>
      {/* V4 FIX 2: the two dead giants carry their real lockups/marks */}
      <div style={{...panel, left: 180, opacity: nkIn * panelOp,
        transform: `translateY(${44 * (1 - nkIn)}px)`}}>
        <NokiaWordmark fontSize={84} />
      </div>
      <div style={{...panel, left: 1120, opacity: msIn * panelOp,
        transform: `translateY(${44 * (1 - msIn)}px)`}}>
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16}}>
          <MsLogo size={58} />
          <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 58,
            letterSpacing: '0.08em', color: '#DCE6F5', lineHeight: 1.1}}>MICROSOFT</div>
        </div>
      </div>
      <div style={{...eco, left: 420, background: '#1B2740', color: C.ink, opacity: Math.max(0, iosIn),
        transform: `scale(${0.8 + 0.2 * iosIn})`,
        boxShadow: `0 18px 44px rgba(0,0,0,.4), 0 0 ${18 + 16 * iosGlow}px rgba(143,180,255,${0.18 + 0.14 * iosGlow})`}}>iOS</div>
      <div style={{...eco, left: 1170, background: '#14301F', color: '#7BD88F', opacity: Math.max(0, andIn),
        transform: `scale(${0.8 + 0.2 * andIn})`,
        boxShadow: `0 18px 44px rgba(0,0,0,.4), 0 0 ${18 + 16 * andGlow}px rgba(123,216,143,${0.16 + 0.14 * andGlow})`}}>
        {/* V4 FIX 2: the green robot rides the ANDROID chip */}
        <div style={{display: 'flex', justifyContent: 'center', marginBottom: 6}}>
          <AndroidRobot size={54} />
        </div>
        ANDROID
      </div>
      <div style={{position: 'absolute', left: 0, width: 1920, top: 820, textAlign: 'center',
        fontWeight: 900, letterSpacing: '0.02em', fontSize: 52, color: C.ink}}>
        <Words at={28.7} stagger={0.09} dur={0.4} rise={42}
          words={[{w: 'THE'}, {w: 'FUTURE'}, {w: 'BELONGED'}, {w: 'TO'}, {w: 'TWO', color: C.sky}, {w: 'OTHERS.', color: C.sky}]} />
      </div>
    </div>
  );
};

export const Ch11: React.FC = () => (
  <>
    <Twist />
    <Ledger />
    <Giants />
  </>
);
