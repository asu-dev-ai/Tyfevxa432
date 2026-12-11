import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp01, easeOutBack, easeOutCubic, prog} from '../../../components/lib';
import {IPhoneOriginal, NokiaN95} from '../components/BrandMarks';
import {C, BEBAS} from '../theme';

// CH 6 — THE TOY THEY LAUGHED AT (local 0–33.52). Port of the givemotion
// partB #ch6 timeline, beat-for-beat. Shell renders card/captions/timeline.

const useT = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {frame, fps, t: frame / fps};
};
const P = (t: number, start: number, dur: number, ease: (x: number) => number = easeOutCubic) =>
  ease(clamp01((t - start) / dur));
const lab: React.CSSProperties = {fontSize: 30, fontWeight: 800, letterSpacing: '0.3em', textIndent: '0.3em', color: C.muted, textAlign: 'center'};

// V4 FIX 2: the iPhone is the shared original-iPhone recreation
// (chrome bezel, black glass, earpiece, home button, icon grid).
const IPhoneSVG = IPhoneOriginal;

const Stage: React.FC = () => {
  const {t} = useT();
  const inP = prog(t, 1.5, 0.4);
  const outP = prog(t, 4.6, 0.45);
  const opacity = inP * (1 - outP);
  if (opacity <= 0) return null;
  const screenIn = P(t, 2.4, 0.8);
  const presIn = P(t, 2.9, 0.55);
  const iphIn = P(t, 3.5, 0.6);
  const date = 'JANUARY 9 · 2007';
  return (
    <div style={{position: 'absolute', inset: 0, opacity}}>
      <div style={{position: 'absolute', left: 0, width: 1920, top: 100, textAlign: 'center',
        fontFamily: BEBAS, fontSize: 104, letterSpacing: '0.14em', textIndent: '0.14em', color: C.ink}}>
        {date.split('').map((ch, i) => {
          const cp = P(t, 2.1 + i * 0.035, 0.5);
          return (
            <span key={i} style={{display: 'inline-block', opacity: cp, whiteSpace: 'pre',
              transform: `translateY(${90 * (1 - cp)}px)`, filter: `blur(${10 * (1 - cp)}px)`}}>{ch}</span>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: 560, top: 250, width: 800, height: 480, borderRadius: 18,
        background: 'linear-gradient(180deg,#16233F,#0C1424)', border: '3px solid rgba(143,180,255,.4)',
        boxShadow: `0 0 ${70 + 14 * Math.sin(t * 2)}px rgba(61,123,255,.3)`, boxSizing: 'border-box',
        opacity: screenIn, transform: `scale(${0.3 + 0.7 * screenIn})`}}>
        <div style={{position: 'absolute', left: 250, top: 30, opacity: iphIn, transform: `scale(${0.85 + 0.15 * iphIn})`}}>
          <IPhoneSVG w={300} h={420} gid="scr6g" />
        </div>
      </div>
      <svg width={300} height={430} viewBox="0 0 300 430" style={{position: 'absolute', left: 210, top: 300,
        opacity: presIn, transform: `translateX(${-50 * (1 - presIn)}px)`}}>
        <circle cx={150} cy={80} r={52} fill="#05070C" />
        <path d="M40,430 C48,270 100,205 150,205 C200,205 252,270 260,430 Z" fill="#05070C" />
        <path d="M196,250 L330,205 L336,228 L205,285 Z" fill="#05070C" />
      </svg>
      {Array.from({length: 9}, (_, i) => (
        <React.Fragment key={i}>
          <div style={{position: 'absolute', left: 180 + i * 175, top: 838 + 3 * Math.sin(t * 1.3 + i), width: 74, height: 74, borderRadius: '50%', background: '#05070C'}} />
          <div style={{position: 'absolute', left: 152 + i * 175, top: 896, width: 130, height: 60, borderRadius: '60px 60px 0 0', background: '#05070C'}} />
        </React.Fragment>
      ))}
    </div>
  );
};

const Callout: React.FC<{at: number; left: number; top: number; text: string}> = ({at, left, top, text}) => {
  const {t} = useT();
  const p = P(t, at, 0.4);
  return (
    <div style={{position: 'absolute', left, top, fontSize: 26, fontWeight: 900, letterSpacing: '0.1em',
      color: C.sky, background: 'rgba(10,13,19,.75)', padding: '8px 18px', borderRadius: 10,
      whiteSpace: 'nowrap', opacity: p, transform: `translateX(${-24 * (1 - p)}px)`}}>{text}</div>
  );
};

const Vs: React.FC = () => {
  const {t} = useT();
  const inP = prog(t, 4.95, 0.35);
  const outP = prog(t, 12.15, 0.45);
  const opacity = inP * (1 - outP);
  if (opacity <= 0) return null;
  const nIn = P(t, 5.0, 0.6), iIn = P(t, 5.15, 0.6);
  const badgeIn = P(t, 5.7, 0.4, (x) => easeOutBack(x, 2));
  const panel: React.CSSProperties = {position: 'absolute', top: 240, width: 620, height: 560, borderRadius: 24,
    background: C.card, boxShadow: '0 24px 60px rgba(0,0,0,.45)', textAlign: 'center', paddingTop: 30, boxSizing: 'border-box'};
  const vh: React.CSSProperties = {fontFamily: BEBAS, fontSize: 54, letterSpacing: '0.1em', color: C.ink};
  return (
    <div style={{position: 'absolute', inset: 0, opacity, transform: `translateY(${-36 * outP}px)`}}>
      <div style={{...panel, left: 170, opacity: nIn, transform: `translateX(${-420 * (1 - nIn)}px) scale(${1 + 0.005 * Math.sin(t * 1.5)})`}}>
        <div style={vh}>NOKIA N95</div>
        {/* V4 FIX 2: a real N95 — two-way slider shown open, D-pad cluster */}
        <div style={{marginTop: 8}}><NokiaN95 w={250} h={400} /></div>
        <Callout at={7.2} left={36} top={316} text="5MP CAMERA ✓" />
        <Callout at={8.5} left={64} top={386} text="GPS ✓" />
        <Callout at={9.8} left={8} top={456} text="EVERYTHING — ON PAPER ✓" />
      </div>
      <div style={{position: 'absolute', left: '50%', top: 470, marginLeft: -44, width: 88, height: 88,
        borderRadius: '50%', background: C.blue, color: '#fff', fontFamily: BEBAS, fontSize: 44,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        opacity: Math.min(1, badgeIn), transform: `scale(${badgeIn})`}}>VS</div>
      <div style={{...panel, left: 1130, opacity: iIn, transform: `translateX(${420 * (1 - iIn)}px) scale(${1 + 0.005 * Math.sin(t * 1.5 + 2)})`}}>
        <div style={vh}>iPHONE</div>
        <div style={{marginTop: 8}}><IPhoneSVG w={250} h={350} gid="scr6g2" /></div>
        <div style={{fontSize: 26, fontWeight: 900, letterSpacing: '0.12em', color: C.muted, marginTop: 6}}>ONE GLASS SCREEN</div>
      </div>
    </div>
  );
};

const Share: React.FC = () => {
  const {t} = useT();
  const inP = prog(t, 12.55, 0.4);
  const outP = prog(t, 17.35, 0.45);
  const opacity = inP * (1 - outP);
  if (opacity <= 0) return null;
  const nP = P(t, 12.8, 1.2);
  const aP = P(t, 13.6, 0.7);
  const glow = prog(t, 16.4, 0.8);
  const barLab: React.CSSProperties = {fontSize: 34, fontWeight: 900, letterSpacing: '0.14em', position: 'absolute', left: 230};
  const track: React.CSSProperties = {position: 'absolute', left: 230, width: 1460, height: 92, borderRadius: 14, background: 'rgba(242,241,234,.07)'};
  return (
    <div style={{position: 'absolute', inset: 0, opacity}}>
      <div style={{...lab, position: 'absolute', left: 0, width: 1920, top: 190}}>SMARTPHONE MARKET SHARE · LATE 2007</div>
      <div style={{...barLab, top: 330, color: C.ink}}>NOKIA</div>
      <div style={{...track, top: 382}}>
        <div style={{position: 'absolute', left: 0, top: 0, height: '100%', width: 1310, borderRadius: 14,
          background: 'linear-gradient(90deg,#124191,#3D7BFF)', transformOrigin: 'left', transform: `scaleX(${nP})`}} />
      </div>
      <div style={{position: 'absolute', left: 1568, top: 392, fontSize: 44, fontWeight: 900, color: C.ink}}>~50%</div>
      <div style={{...barLab, top: 540, color: C.muted}}>APPLE</div>
      <div style={{...track, top: 592}}>
        <div style={{position: 'absolute', left: 0, top: 0, height: '100%', width: 131, borderRadius: 14,
          background: '#8E9BB5', transformOrigin: 'left', transform: `scaleX(${aP})`,
          boxShadow: glow > 0 ? `0 0 ${26 * glow}px rgba(255,196,107,.85)` : 'none'}} />
      </div>
      <div style={{position: 'absolute', left: 390, top: 602, fontSize: 44, fontWeight: 900, color: C.ink}}>5%</div>
    </div>
  );
};

const Phrase: React.FC<{at: number; left: number; children: React.ReactNode; title: string}> = ({at, left, children, title}) => {
  const {t} = useT();
  const p = P(t, at, 0.5, (x) => easeOutBack(x, 1.6));
  return (
    <div style={{position: 'absolute', left, top: 330, width: 470, borderRadius: 20, background: C.card,
      padding: '34px 30px', textAlign: 'center', boxShadow: '0 22px 54px rgba(0,0,0,.42)', boxSizing: 'border-box',
      opacity: Math.min(1, p), transform: `translateY(${56 * (1 - p)}px) scale(${1 + 0.006 * Math.sin(t * 1.6 + left)})`}}>
      {children}
      <div style={{fontFamily: BEBAS, fontSize: 58, letterSpacing: '0.06em', marginTop: 14, color: C.ink}}>{title}</div>
    </div>
  );
};

const Phrases: React.FC = () => {
  const {t} = useT();
  const inP = prog(t, 17.7, 0.3);
  const outP = prog(t, 25.3, 0.45);
  const opacity = inP * (1 - outP);
  if (opacity <= 0) return null;
  const npIn = P(t, 18.0, 0.5);
  const npOut = prog(t, 20.15, 0.4);
  const strike = prog(t, 19.2, 0.45);
  return (
    <div style={{position: 'absolute', inset: 0, opacity}}>
      <div style={{position: 'absolute', left: 0, width: 1920, top: 330, textAlign: 'center',
        fontFamily: BEBAS, fontSize: 120, letterSpacing: '0.05em', color: C.ink,
        opacity: npIn * (1 - npOut), transform: `translateY(${30 * (1 - npIn) - 30 * npOut}px)`}}>
        NOT SELLING A{' '}
        <span style={{position: 'relative'}}>PHONE
          <span style={{position: 'absolute', left: -6, right: -6, top: '52%', height: 10, background: C.red,
            borderRadius: 5, transformOrigin: 'left', transform: `scaleX(${strike})`}} />
        </span>
      </div>
      <Phrase at={20.6} left={130} title="A COMPUTER">
        <svg width={110} height={110} viewBox="0 0 120 120"><g fill="#3D7BFF">{[14, 47, 80].map((y) => [14, 47, 80].map((x) => (<rect key={`${x}-${y}`} x={x} y={y} width={26} height={26} rx={6} />)))}</g></svg>
      </Phrase>
      <Phrase at={22.2} left={725} title="A STORE">
        <svg width={110} height={110} viewBox="0 0 120 120"><g fill="none" stroke="#FFC46B" strokeWidth={6}><path d="M28,44 L92,44 L86,100 L34,100 Z" /><path d="M44,44 L44,32 a16,14 0 0 1 32,0 L76,44" /></g></svg>
      </Phrase>
      <Phrase at={23.8} left={1320} title="A FUTURE">
        <svg width={110} height={110} viewBox="0 0 120 120"><g fill="none" stroke="#3ED598" strokeWidth={7} strokeLinecap="round"><path d="M18,92 L62,48 L84,66 L104,30" /><path d="M80,28 L106,26 L104,52" /></g></svg>
      </Phrase>
    </div>
  );
};

const RINGS = [
  {at: 26.2, left: 120, top: 110, size: 60, o: 0.9, end: 1.5},
  {at: 26.7, left: 105, top: 95, size: 90, o: 0.8, end: 1.4},
  {at: 27.2, left: 90, top: 80, size: 120, o: 0.7, end: 1.3},
  {at: 28.3, left: 120, top: 110, size: 60, o: 0.9, end: 1.5},
];
const Touch: React.FC = () => {
  const {t} = useT();
  const inP = prog(t, 25.65, 0.4);
  const outP = prog(t, 29.7, 0.4);
  const opacity = inP * (1 - outP);
  if (opacity <= 0) return null;
  const rot = 360 * prog(t, 25.9, 3.6);
  return (
    <div style={{position: 'absolute', inset: 0, opacity}}>
      <div style={{position: 'absolute', left: 170, top: 270, width: 620, textAlign: 'center'}}>
        <svg width={300} height={300} viewBox="0 0 300 300">
          <g fill="#26314A">{[70, 140, 210].map((cy) => [80, 150, 220].map((cx) => (<circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={24} />)))}</g>
          <circle cx={150} cy={140} r={105} fill="none" stroke="#FFC46B" strokeWidth={6}
            strokeDasharray="70 40" strokeLinecap="round" transform={`rotate(${rot} 150 140)`} />
        </svg>
        <div style={{...lab, marginTop: 16}}>POLISHING BUTTONS</div>
      </div>
      <div style={{position: 'absolute', left: 1130, top: 270, width: 620, textAlign: 'center'}}>
        <div style={{position: 'relative', width: 300, height: 300, margin: '0 auto', borderRadius: 26,
          background: 'linear-gradient(150deg,#1B2A47,#0D1524)', border: '3px solid rgba(143,180,255,.5)'}}>
          {RINGS.map((r, i) => {
            const rp = prog(t, r.at, 1.1);
            return (
              <div key={i} style={{position: 'absolute', left: r.left, top: r.top, width: r.size, height: r.size,
                border: '5px solid rgba(143,180,255,.8)', borderRadius: '50%', boxSizing: 'border-box',
                opacity: rp > 0 && rp < 1 ? r.o * (1 - rp) + 0 : 0,
                transform: `scale(${0.4 + (r.end - 0.4) * rp})`}} />
            );
          })}
          <div style={{position: 'absolute', left: 138, top: 138, width: 24, height: 24, borderRadius: '50%', background: '#8FB4FF'}} />
        </div>
        <div style={{...lab, marginTop: 16}}>TOUCHING GLASS</div>
      </div>
    </div>
  );
};

const LAUGH: Array<{w: string; amb?: boolean}> = [{w: 'THE'}, {w: 'MOST'}, {w: 'EXPENSIVE', amb: true}, {w: 'LAUGH', amb: true}, {w: 'IN'}, {w: 'BUSINESS'}, {w: 'HISTORY.'}];
const Laugh: React.FC = () => {
  const {t} = useT();
  if (t < 30.05) return null;
  return (
    <div style={{position: 'absolute', left: 0, width: 1920, top: 440, textAlign: 'center',
      fontWeight: 900, letterSpacing: '0.02em', fontSize: 68, color: C.ink}}>
      {LAUGH.map((k, i) => {
        const wp = P(t, 30.05 + i * 0.11, 0.45);
        return (
          <React.Fragment key={i}>
            {i > 0 ? ' ' : ''}
            <span style={{display: 'inline-block', opacity: wp, transform: `translateY(${52 * (1 - wp)}px)`,
              filter: `blur(${8 * (1 - wp)}px)`, color: k.amb ? C.amber : C.ink}}>{k.w}</span>
          </React.Fragment>
        );
      })}
    </div>
  );
};

export const Ch06: React.FC = () => (
  <>
    <Stage />
    <Vs />
    <Share />
    <Phrases />
    <Touch />
    <Laugh />
  </>
);
