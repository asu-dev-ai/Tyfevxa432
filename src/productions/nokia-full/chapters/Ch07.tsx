import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp01, easeOutBack, easeOutCubic, pathLength, pathPointAt, prog} from '../../../components/lib';
import {C} from '../theme';

// CH 7 — THE SLIDE (local 0–34.40). Port of the givemotion partC #ch7
// timeline, beat-for-beat. Shell renders card/captions/timeline/ambience.

const useT = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {frame, fps, t: frame / fps};
};
const P = (t: number, start: number, dur: number, ease: (x: number) => number = easeOutCubic) =>
  ease(clamp01((t - start) / dur));
const lab: React.CSSProperties = {fontSize: 30, fontWeight: 800, letterSpacing: '0.3em', textIndent: '0.3em', color: C.muted, textAlign: 'center'};
const wrapX = (v: number, min: number, max: number) => min + (((v - min) % (max - min)) + (max - min)) % (max - min);

const Prod: React.FC = () => {
  const {t} = useT();
  const inP = prog(t, 1.7, 0.4);
  const outP = prog(t, 8.95, 0.45);
  const opacity = inP * (1 - outP);
  if (opacity <= 0) return null;
  const num = 468 * easeOutCubic(prog(t, 3.0, 5.2));
  const chipIn = P(t, 7.7, 0.35, (x) => easeOutBack(x, 2));
  return (
    <div style={{position: 'absolute', inset: 0, opacity, transform: `translateY(${-40 * outP}px)`}}>
      <div style={{position: 'absolute', left: 0, top: 640, width: 1920, height: 26, background: '#1A2436'}} />
      {Array.from({length: 8}, (_, i) => {
        const x = wrapX(i * 265 + t * 165, -140, 2060);
        const hl = i === 5;
        return (
          <div key={i} style={{position: 'absolute', left: 0, top: 520, width: 74, height: 118, borderRadius: 10,
            background: hl ? '#17356E' : '#182136',
            border: `2px solid ${hl ? C.amber : 'rgba(143,180,255,.3)'}`,
            boxShadow: hl ? '0 0 34px rgba(255,196,107,.55)' : 'none',
            transform: `translateX(${x}px)`, boxSizing: 'border-box'}}>
            <div style={{position: 'absolute', left: 10, right: 10, top: 12, height: 34, borderRadius: 3, background: 'rgba(143,180,255,.35)'}} />
            <div style={{position: 'absolute', left: 10, right: 10, top: 58, bottom: 10, borderRadius: 3,
              background: 'repeating-linear-gradient(180deg, rgba(242,241,234,.16) 0 6px, transparent 6px 13px)'}} />
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 215, textAlign: 'center'}}>
        <div style={{fontSize: 150, fontWeight: 900, lineHeight: 1.02, color: C.ink, fontVariantNumeric: 'tabular-nums'}}>
          {Math.round(num)} <span style={{fontSize: 64}}>MILLION</span>
        </div>
        <div style={{...lab, marginTop: 6}}>DEVICES SHIPPED · 2008</div>
      </div>
      <div style={{position: 'absolute', left: '50%', marginLeft: -230, top: 452, fontSize: 32,
        padding: '14px 30px', borderRadius: 999, fontWeight: 900, letterSpacing: '0.18em',
        background: 'rgba(10,13,19,.72)', border: '2px solid rgba(255,196,107,.55)', color: C.amber,
        whiteSpace: 'nowrap', opacity: Math.min(1, chipIn), transform: `scale(${1.5 - 0.5 * chipIn})`}}>
        THE HIGHEST EVER
      </div>
    </div>
  );
};

const BEND_D = 'M20,70 C300,66 520,110 720,190 C900,262 1080,340 1215,382';
const GROUND: Array<{w: string; red?: boolean}> = [{w: 'THE'}, {w: 'GROUND'}, {w: 'WAS'}, {w: 'MOVING.', red: true}];
const Bend: React.FC = () => {
  const {t} = useT();
  const inP = prog(t, 9.25, 0.4);
  const outP = prog(t, 11.8, 0.45);
  const opacity = inP * (1 - outP);
  if (opacity <= 0) return null;
  const len = pathLength(BEND_D);
  const draw = prog(t, 9.4, 2.1);
  const dotP = prog(t, 9.4, 2.1);
  const dot = pathPointAt(BEND_D, dotP);
  return (
    <div style={{position: 'absolute', inset: 0, opacity}}>
      <div style={{...lab, position: 'absolute', left: 0, width: 1920, top: 250}}>NOKIA SMARTPHONE SHARE · DIRECTION</div>
      <svg width={1240} height={430} viewBox="0 0 1240 430" style={{position: 'absolute', left: 340, top: 330}}>
        <path d="M10,420 L10,10 M10,420 L1230,420" stroke="#33456B" strokeWidth={4} fill="none" />
        <path d={BEND_D} fill="none" stroke="#E5484D" strokeWidth={8} strokeLinecap="round"
          strokeDasharray={len} strokeDashoffset={len * (1 - draw)} />
        <circle cx={dot.x} cy={dot.y} r={13} fill="#FFC46B" />
      </svg>
      <div style={{position: 'absolute', left: 0, width: 1920, top: 830, textAlign: 'center',
        fontWeight: 900, letterSpacing: '0.02em', fontSize: 52, color: C.ink}}>
        {GROUND.map((k, i) => {
          const wp = P(t, 10.7 + i * 0.09, 0.4);
          return (
            <React.Fragment key={i}>
              {i > 0 ? ' ' : ''}
              <span style={{display: 'inline-block', opacity: wp, transform: `translateY(${44 * (1 - wp)}px)`,
                filter: `blur(${8 * (1 - wp)}px)`, color: k.red ? C.red : C.ink}}>{k.w}</span>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

const Rivals: React.FC = () => {
  const {t} = useT();
  const inP = prog(t, 12.05, 0.35);
  const outP = prog(t, 16.1, 0.45);
  const opacity = inP * (1 - outP);
  if (opacity <= 0) return null;
  const aIn = P(t, 12.2, 0.55), sIn = P(t, 13.6, 0.55);
  const panel: React.CSSProperties = {position: 'absolute', top: 300, width: 640, borderRadius: 22,
    background: C.card, padding: 40, textAlign: 'center', boxShadow: '0 24px 60px rgba(0,0,0,.45)', boxSizing: 'border-box'};
  const rh: React.CSSProperties = {fontFamily: '"Bebas Neue", sans-serif', fontSize: 66, letterSpacing: '0.08em', color: C.ink};
  const tag: React.CSSProperties = {display: 'inline-block', padding: '16px 34px', borderRadius: 16, background: C.card2,
    fontWeight: 900, boxShadow: '0 18px 44px rgba(0,0,0,.4)', whiteSpace: 'nowrap', fontSize: 24};
  return (
    <div style={{position: 'absolute', inset: 0, opacity, transform: `translateY(${-34 * outP}px)`}}>
      <div style={{...panel, left: 200, opacity: aIn, transform: `translateX(${-70 * (1 - aIn)}px) scale(${1 + 0.005 * Math.sin(t * 1.5)})`}}>
        <svg width={120} height={120} viewBox="0 0 120 120"><g fill="#3ED598"><rect x={28} y={42} width={64} height={52} rx={12} /><circle cx={60} cy={34} r={20} /><rect x={38} y={16} width={6} height={18} rx={3} transform="rotate(-24 41 25)" /><rect x={76} y={16} width={6} height={18} rx={3} transform="rotate(24 79 25)" /><circle cx={52} cy={32} r={3.4} fill="#0A0D13" /><circle cx={68} cy={32} r={3.4} fill="#0A0D13" /><rect x={16} y={48} width={10} height={34} rx={5} /><rect x={94} y={48} width={10} height={34} rx={5} /></g></svg>
        <div style={rh}>ANDROID</div>
        <div style={{...tag, marginTop: 12, color: C.amber}}>FREE FOR EVERY RIVAL</div>
      </div>
      <div style={{...panel, left: 1080, opacity: sIn, transform: `translateX(${70 * (1 - sIn)}px) scale(${1 + 0.005 * Math.sin(t * 1.5 + 2)})`}}>
        <div style={{...rh, paddingTop: 26}}>SAMSUNG</div>
        <div style={{display: 'flex', gap: 16, justifyContent: 'center', marginTop: 22}}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{position: 'relative', width: 74, height: 118, borderRadius: 10, background: '#182136', border: '2px solid rgba(143,180,255,.3)', boxSizing: 'border-box'}}>
              <div style={{position: 'absolute', left: 10, right: 10, top: 12, height: 34, borderRadius: 3, background: 'rgba(143,180,255,.35)'}} />
              <div style={{position: 'absolute', left: 10, right: 10, top: 58, bottom: 10, borderRadius: 3,
                background: 'repeating-linear-gradient(180deg, rgba(242,241,234,.16) 0 6px, transparent 6px 13px)'}} />
            </div>
          ))}
        </div>
        <div style={{...tag, marginTop: 20, color: C.sky}}>LEARNED SPEED</div>
      </div>
    </div>
  );
};

const ShareSlide: React.FC = () => {
  const {t} = useT();
  const inP = prog(t, 16.4, 0.4);
  const outP = prog(t, 23.05, 0.45);
  const opacity = inP * (1 - outP);
  if (opacity <= 0) return null;
  // counter 38→28 over 17.2–20.8 (reference counter ease-out cubic); the bar's
  // own GSAP tween is power2.inOut scaleX 1→.737 over the same window.
  const val = 38 + (28 - 38) * easeOutCubic(prog(t, 17.2, 3.6));
  const barP = clamp01((t - 17.2) / 3.6);
  const barEase = barP < 0.5 ? 2 * barP * barP : 1 - Math.pow(-2 * barP + 2, 2) / 2;
  const barScale = 1 + (0.737 - 1) * barEase;
  const profP = clamp01((t - 21.9) / 1.4);
  const profEase = profP < 0.5 ? 2 * profP * profP : 1 - Math.pow(-2 * profP + 2, 2) / 2;
  const profScale = 1 + (0.38 - 1) * profEase;
  const profOp = 1 - 0.45 * profEase;
  const labIn = P(t, 22.5, 0.4);
  const barLab: React.CSSProperties = {fontSize: 34, fontWeight: 900, letterSpacing: '0.14em', position: 'absolute', left: 230};
  return (
    <div style={{position: 'absolute', inset: 0, opacity}}>
      <div style={{...lab, position: 'absolute', left: 0, width: 1920, top: 250}}>NOKIA SMARTPHONE SHARE</div>
      <div style={{...barLab, top: 360, color: C.ink}}>SHARE · 2010</div>
      <div style={{position: 'absolute', left: 230, top: 412, width: 1300, height: 92, borderRadius: 14, background: 'rgba(242,241,234,.07)'}}>
        <div style={{position: 'absolute', left: 0, top: 0, height: '100%', width: 494, borderRadius: 14,
          background: 'linear-gradient(90deg,#124191,#3D7BFF)', transformOrigin: 'left', transform: `scaleX(${barScale})`}} />
      </div>
      <div style={{position: 'absolute', left: 1600, top: 412, fontSize: 84, fontWeight: 900, color: C.ink, fontVariantNumeric: 'tabular-nums'}}>
        {Math.round(val)}%
      </div>
      <div style={{...barLab, top: 580, color: C.muted}}>PROFITS</div>
      <div style={{position: 'absolute', left: 230, top: 632, width: 1300, height: 44, borderRadius: 12, background: 'rgba(242,241,234,.07)'}}>
        <div style={{position: 'absolute', left: 0, top: 0, height: 44, width: 900, borderRadius: 10, background: '#5A6B8C',
          transformOrigin: 'left', transform: `scaleX(${profScale})`, opacity: profOp}} />
      </div>
      <div style={{...lab, position: 'absolute', left: 1180, top: 640, textIndent: 0, opacity: labIn}}>THINNING…</div>
    </div>
  );
};

const ELOP: Array<{w: string; sky?: boolean}> = [{w: 'STEPHEN'}, {w: 'ELOP', sky: true}];
const Elop: React.FC = () => {
  const {t} = useT();
  const inP = prog(t, 23.4, 0.4);
  if (inP <= 0) return null;
  const doorP = clamp01((t - 25.2) / 1.1);
  const doorEase = doorP < 0.5 ? 4 * doorP * doorP * doorP : 1 - Math.pow(-2 * doorP + 2, 3) / 2;
  const bustIn = P(t, 26.6, 0.9);
  const subIn = P(t, 31.7, 0.45);
  const door: React.CSSProperties = {position: 'absolute', top: 190, width: 240, height: 560,
    background: 'linear-gradient(90deg, #141C2E, #0E141F)', border: '3px solid #26314A', boxSizing: 'border-box'};
  return (
    <div style={{position: 'absolute', inset: 0, opacity: inP}}>
      <div style={{position: 'absolute', left: '50%', top: 150, marginLeft: -270, width: 540, height: 640,
        background: 'radial-gradient(ellipse at 50% 40%, rgba(255,196,107,.28), rgba(255,196,107,.05) 70%)',
        opacity: 0.4 + 0.6 * doorEase}} />
      {/* V4 FIX 2: a real doorway — lintel, jambs, handles and a light
          spill on the floor, so the entrance reads at a glance */}
      <div style={{position: 'absolute', left: 676, top: 166, width: 568, height: 26,
        background: '#1B2436', border: '3px solid #33456B', boxSizing: 'border-box'}} />
      <div style={{position: 'absolute', left: 676, top: 166, width: 26, height: 610,
        background: '#1B2436', border: '3px solid #33456B', boxSizing: 'border-box'}} />
      <div style={{position: 'absolute', left: 1218, top: 166, width: 26, height: 610,
        background: '#1B2436', border: '3px solid #33456B', boxSizing: 'border-box'}} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
        <polygon points="716,776 1204,776 1404,1006 516,1006"
          fill="rgba(255,196,107,0.10)" opacity={doorEase} />
      </svg>
      <div style={{...door, left: 700, transform: `translateX(${-215 * doorEase}px)`}}>
        <div style={{position: 'absolute', right: 16, top: 268, width: 16, height: 16, borderRadius: '50%',
          background: '#FFC46B', boxShadow: '0 0 10px rgba(255,196,107,.6)'}} />
      </div>
      <div style={{...door, left: 980, transform: `translateX(${215 * doorEase}px)`}}>
        <div style={{position: 'absolute', left: 16, top: 268, width: 16, height: 16, borderRadius: '50%',
          background: '#FFC46B', boxShadow: '0 0 10px rgba(255,196,107,.6)'}} />
      </div>
      <svg width={360} height={480} viewBox="0 0 430 480" style={{position: 'absolute', left: 780, top: 250,
        opacity: bustIn, transform: `translateY(${60 * (1 - bustIn)}px) scale(${0.92 + 0.08 * bustIn})`}}>
        <circle cx={215} cy={130} r={82} fill="#0C1220" stroke="#8FB4FF" strokeWidth={4} />
        <path d="M55,480 C60,330 140,268 215,268 C290,268 370,330 375,480 Z" fill="#0C1220" stroke="#8FB4FF" strokeWidth={4} />
        {/* executive detail: shirt V + tie, so the silhouette reads as a
            suited CEO, not a UI glyph (still fully abstract — no likeness) */}
        <path d="M188,282 L215,330 L242,282 L232,268 L198,268 Z" fill="#1B2436" stroke="#46587E" strokeWidth={3} />
        <path d="M215,296 L206,312 L215,352 L224,312 Z" fill="#33456B" />
      </svg>
      {/* V4 readability lift: in V3 the name's lower half and the whole
          sub-label sat behind the caption plate; both now end above it */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 722, textAlign: 'center',
        fontWeight: 900, letterSpacing: '0.02em', fontSize: 80, color: C.ink}}>
        {ELOP.map((k, i) => {
          const wp = P(t, 30.9 + i * 0.13, 0.45);
          return (
            <React.Fragment key={i}>
              {i > 0 ? ' ' : ''}
              <span style={{display: 'inline-block', opacity: wp, transform: `translateY(${52 * (1 - wp)}px)`,
                filter: `blur(${8 * (1 - wp)}px)`, color: k.sky ? C.sky : C.ink}}>{k.w}</span>
            </React.Fragment>
          );
        })}
      </div>
      <div style={{...lab, position: 'absolute', left: 0, width: 1920, top: 818,
        opacity: subIn, transform: `translateY(${18 * (1 - subIn)}px)`}}>
        FIRST NON-FINN CEO · FORMERLY MICROSOFT
      </div>
    </div>
  );
};

export const Ch07: React.FC = () => (
  <>
    <Prod />
    <Bend />
    <Rivals />
    <ShareSlide />
    <Elop />
  </>
);
