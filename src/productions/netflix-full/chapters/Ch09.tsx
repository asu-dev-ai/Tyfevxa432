import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {EASE, easeOutCubic, lerp, prog} from '../../../components/lib';
import {Counter} from '../../../components/Counter';
import {Stamp} from '../../../components/Stamp';
import {C, BEBAS, INTER} from '../theme';

// CH 9 — HOUSE OF CARDS (local 0–32.56). Port of the givemotion partC #ch9
// timeline, beat-for-beat: date chars 1.6, title slams 7.4, bidding war (HBO
// in 8.75, Netflix in 9.3, VS pop 9.95, $100M counter 10.2–13.5, Netflix win
// glow 13.6), data web draws 15.3 with nodes + three data tags 18.2/19.4/20.6,
// 13 episode tiles flip in 24.4 (stagger .06, rows of 7+6), binge line 26.95,
// studio lights + camera 28.4, DELIVERY line 28.5, STUDIO stamp lands 31.36.

const useT = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {frame, fps, t: frame / fps};
};

const shakeX = (t: number, at: number, amp: number) =>
  t >= at && t <= at + 0.45 ? amp * Math.sin(((t - at) / 0.45) * Math.PI * 4) * (1 - (t - at) / 0.45) : 0;

const slamP = (t: number, at: number, dur: number) => {
  const p = prog(t, at, dur);
  return p <= 0 ? 0 : p * p * p * p; // power4.in feel
};

// word slam line (title / binge): each word scales 1.9→1 + blur, staggered
const SlamWords: React.FC<{
  base: number; words: Array<[string, string?]>; top: number; fontSize: number;
  stagger: number; dur: number; exitAt?: number;
}> = ({base, words, top, fontSize, stagger, dur, exitAt}) => {
  const {frame, fps, t} = useT();
  const cont = lerp(frame, [base * fps, (base + 0.15) * fps], [0, 1]);
  const exit = exitAt !== undefined ? lerp(frame, [exitAt * fps, (exitAt + 0.35) * fps], [1, 0], EASE.power2In) : 1;
  const exitY = exitAt !== undefined ? lerp(frame, [exitAt * fps, (exitAt + 0.35) * fps], [0, -36], EASE.power2In) : 0;
  return (
    <div style={{position: 'absolute', left: 0, width: 1920, top, textAlign: 'center', fontFamily: BEBAS,
      fontSize, letterSpacing: 2, color: C.ink, opacity: cont * exit, transform: `translateY(${exitY}px)`}}>
      {words.map(([w, c], i) => {
        const p = slamP(t, base + i * stagger, dur);
        return (
          <React.Fragment key={i}>
            <span style={{display: 'inline-block', opacity: p, color: c,
              transform: `scale(${1.9 - 0.9 * p})`, filter: `blur(${12 * (1 - p)}px)`}}>{w}</span>
            {i < words.length - 1 ? ' ' : ''}
          </React.Fragment>
        );
      })}
    </div>
  );
};

// data tag pop (scale 1.7→1, back.out) — each tag its own beat
const DataTag: React.FC<{at: number; children: string}> = ({at, children}) => {
  const {frame, fps, t} = useT();
  const p = prog(t, at, 0.28);
  const back = p <= 0 ? 0 : p >= 1 ? 1 : 1 + 3 * Math.pow(p - 1, 3) + 2 * Math.pow(p - 1, 2); // back.out(2)-ish
  if (p <= 0) return null;
  return (
    <span style={{position: 'relative', display: 'inline-block', margin: '0 10px', padding: '16px 34px',
      borderRadius: 16, background: C.card, fontFamily: INTER, fontWeight: 900, fontSize: 36,
      color: C.ink, boxShadow: '0 18px 44px rgba(0,0,0,.4)', opacity: Math.min(1, back),
      transform: `scale(${1.7 - 0.7 * back}) translateY(${4 * Math.sin(frame / 30 + at)}px)`}}>
      {children}
    </span>
  );
};

// data web: 9 nodes around a hub, links draw 15.3 over 2.2s, nodes pop stagger .12
const NODES = [
  {x: 150, y: 90}, {x: 330, y: 60}, {x: 520, y: 100}, {x: 700, y: 70},
  {x: 240, y: 230}, {x: 450, y: 215}, {x: 640, y: 240}, {x: 370, y: 350}, {x: 580, y: 360},
];
const HUB = 5;
const DataWeb: React.FC = () => {
  const {frame, t} = useT();
  const drawP = prog(t, 15.3, 2.2);
  const drawE = 0.5 - 0.5 * Math.cos(Math.min(1, drawP) * Math.PI); // power2.inOut feel
  return (
    <svg viewBox="0 0 900 430" width={900} height={430}>
      {NODES.map((n, i) => {
        if (i === HUB) return null;
        const h = NODES[HUB];
        return (
          <path key={`l${i}`} d={`M${n.x},${n.y} L${h.x},${h.y}`} fill="none" stroke="#3A4E7A"
            strokeWidth={3} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - drawE} />
        );
      })}
      {NODES.map((n, i) => {
        const p = prog(t, 15.3 + i * 0.12, 0.35);
        const back = p <= 0 ? 0 : p >= 1 ? 1 : 1 + 3.4 * Math.pow(p - 1, 3) + 2.4 * Math.pow(p - 1, 2);
        const r = (i === HUB ? 16 : 13) * Math.max(0, back) * (1 + 0.1 * Math.sin(frame / 24 + i * 2));
        if (p <= 0) return null;
        return <circle key={`n${i}`} cx={n.x} cy={n.y} r={r} fill={C.amber} opacity={Math.min(1, back)} />;
      })}
    </svg>
  );
};

export const Ch09: React.FC = () => {
  const {frame, fps, t} = useT();
  const sx = shakeX(t, 31.36, 12);

  // date chars (exit 7.15)
  const dateExit = lerp(frame, [7.15 * fps, 7.55 * fps], [1, 0], EASE.power2In);
  const dateY = lerp(frame, [7.15 * fps, 7.55 * fps], [0, -30], EASE.power2In);

  // bid war
  const bidIn = lerp(frame, [8.7 * fps, 8.95 * fps], [0, 1]);
  const bidOut = lerp(frame, [14.7 * fps, 15.15 * fps], [1, 0], EASE.power2In);
  const bidY = lerp(frame, [14.7 * fps, 15.15 * fps], [0, -44], EASE.power2In);
  const hboX = lerp(frame, [8.75 * fps, 9.3 * fps], [-560, 0], EASE.expoOut);
  const hboOp = lerp(frame, [8.75 * fps, 9.3 * fps], [0, 1], EASE.expoOut);
  const nfX = lerp(frame, [9.3 * fps, 9.85 * fps], [560, 0], EASE.expoOut);
  const nfOp = lerp(frame, [9.3 * fps, 9.85 * fps], [0, 1], EASE.expoOut);
  const vsP = prog(t, 9.95, 0.3);
  const vsBack = vsP <= 0 ? 0 : vsP >= 1 ? 1 : 1 + 3 * Math.pow(vsP - 1, 3) + 2 * Math.pow(vsP - 1, 2);
  const hboDim = lerp(frame, [13.6 * fps, 14.1 * fps], [1, 0.4]);
  const nfGlow = lerp(frame, [13.6 * fps, 14.2 * fps], [0, 1], EASE.sineOut);
  const nfPulseP = prog(t, 13.65, 0.46);
  const nfPulse = 1 + 0.05 * Math.sin(Math.min(1, nfPulseP) * Math.PI);
  const nfBreathe = t > 14.2 ? 1 + 0.012 * Math.sin(((t - 14.2) / 0.5) * Math.PI) * 0.3 : 1;

  // data box: in 15.0, out 23.4
  const dIn = lerp(frame, [15.0 * fps, 15.55 * fps], [0, 1], EASE.expoOut);
  const dY = lerp(frame, [15.0 * fps, 15.55 * fps], [36, 0], EASE.expoOut);
  const dOut = lerp(frame, [23.4 * fps, 23.85 * fps], [1, 0], EASE.power2In);
  const labIn = lerp(frame, [21.8 * fps, 22.3 * fps], [0, 1], EASE.expoOut);
  const labY = lerp(frame, [21.8 * fps, 22.3 * fps], [22, 0], EASE.expoOut);

  // tiles: box in 24.3, flips 24.4 stagger .06, label 25.9, out 26.7
  const tlIn = lerp(frame, [24.3 * fps, 24.55 * fps], [0, 1]);
  const tlOut = lerp(frame, [26.7 * fps, 27.1 * fps], [1, 0], EASE.power2In);
  const tilesLabIn = lerp(frame, [25.9 * fps, 26.35 * fps], [0, 1], EASE.expoOut);
  const tilesLabY = lerp(frame, [25.9 * fps, 26.35 * fps], [22, 0], EASE.expoOut);

  // studio finale: lights/cam 28.4, delivery line 28.5
  const envIn = lerp(frame, [28.4 * fps, 29.0 * fps], [0, 1], EASE.sineOut);
  const delivIn = lerp(frame, [28.5 * fps, 29.0 * fps], [0, 1], EASE.expoOut);
  const delivY = lerp(frame, [28.5 * fps, 29.0 * fps], [30, 0], EASE.expoOut);
  const conePulse = 0.85 + 0.15 * Math.sin(frame / 27);

  const cardBase: React.CSSProperties = {
    background: C.card, borderRadius: 20, padding: '38px 48px 34px', textAlign: 'center',
    width: 580, boxShadow: '0 24px 60px rgba(0,0,0,.45)', boxSizing: 'border-box',
  };
  const sub: React.CSSProperties = {
    fontFamily: INTER, fontSize: 25, fontWeight: 800, letterSpacing: '0.18em', marginTop: 12, color: C.muted,
  };

  return (
    <div style={{position: 'absolute', inset: 0, transform: `translateX(${sx}px)`}}>
      {/* date */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 110, textAlign: 'center',
        fontFamily: BEBAS, fontSize: 92, lineHeight: 1, color: C.ink, opacity: dateExit,
        transform: `translateY(${dateY}px)`}}>
        {'FEBRUARY 1 · 2013'.split('').map((ch, i) => {
          const p = easeOutCubic(prog(t, 1.6 + i * 0.03, 0.5));
          return (
            <span key={i} style={{display: 'inline-block', opacity: p, whiteSpace: 'pre',
              transform: `translateY(${90 * (1 - p)}px)`, filter: `blur(${10 * (1 - p)}px)`}}>{ch}</span>
          );
        })}
      </div>

      <SlamWords base={7.4} top={300} fontSize={132} stagger={0.17} dur={0.34} exitAt={8.55}
        words={[['HOUSE'], ['OF'], ['CARDS', C.red]]} />

      {/* bidding war */}
      <div style={{position: 'absolute', left: 210, top: 290, width: 1500, display: 'flex', gap: 44,
        justifyContent: 'center', alignItems: 'stretch', opacity: bidIn * bidOut,
        transform: `translateY(${bidY}px)`}}>
        <div style={{...cardBase, opacity: hboOp * hboDim, transform: `translateX(${hboX}px)`}}>
          <div style={{fontFamily: BEBAS, fontSize: 76, color: C.muted, lineHeight: 1.05}}>HBO</div>
          <div style={sub}>THE OLD KING OF TV</div>
        </div>
        <div style={{alignSelf: 'center', fontFamily: BEBAS, fontSize: 62, color: C.amber,
          opacity: vsP <= 0 ? 0 : Math.min(1, vsBack), transform: `scale(${1.9 - 0.9 * vsBack})`}}>
          VS
        </div>
        <div style={{...cardBase, opacity: nfOp,
          transform: `translateX(${nfX}px) scale(${nfPulse * nfBreathe})`,
          boxShadow: `0 24px 60px rgba(0,0,0,.45), 0 0 ${95 * nfGlow}px rgba(229,9,20,${0.6 * nfGlow})`}}>
          <div style={{fontFamily: INTER, fontSize: 30, fontWeight: 800, letterSpacing: '0.3em', color: C.red}}>
            NETFLIX BIDS
          </div>
          <div style={{fontFamily: BEBAS, fontSize: 120, lineHeight: 1.02, color: C.ink}}>
            <Counter bare to={100} from={0} startSec={10.2} durSec={3.3}
              format={(v) => '$' + Math.round(v) + 'M'} />
          </div>
          <div style={sub}>TWO FULL SEASONS · SIGHT UNSEEN</div>
        </div>
      </div>

      {/* data web */}
      <div style={{position: 'absolute', left: 510, top: 30, width: 900,
        opacity: dIn * dOut, transform: `translateY(${dY}px)`}}>
        <DataWeb />
        <div style={{marginTop: 24, textAlign: 'center'}}>
          <DataTag at={18.2}>POLITICAL DRAMAS</DataTag>
          <DataTag at={19.4}>KEVIN SPACEY</DataTag>
          <DataTag at={20.6}>DAVID FINCHER</DataTag>
        </div>
        <div style={{textAlign: 'center', marginTop: 30, fontFamily: INTER, fontSize: 37, fontWeight: 800,
          letterSpacing: '0.18em', color: C.muted, opacity: labIn, transform: `translateY(${labY}px)`}}>
          GUIDED BY DATA — NOT GUT FEELING
        </div>
      </div>

      {/* episode tiles */}
      <div style={{position: 'absolute', left: 310, top: 290, width: 1300, textAlign: 'center',
        opacity: tlIn * tlOut}}>
        <div style={{display: 'flex', flexWrap: 'wrap', gap: 14, justifyContent: 'center',
          width: 1150, margin: '0 auto', perspective: 800}}>
          {Array.from({length: 13}, (_, i) => {
            const p = prog(t, 24.4 + i * 0.06, 0.42);
            const back = p <= 0 ? 0 : p >= 1 ? 1 : 1 + 2.6 * Math.pow(p - 1, 3) + 1.6 * Math.pow(p - 1, 2);
            if (p <= 0) return <div key={i} style={{width: 150, height: 100}} />;
            return (
              <div key={i} style={{width: 150, height: 100, background: C.card, border: `2px solid ${C.line}`,
                borderRadius: 12, display: 'grid', placeItems: 'center', fontFamily: INTER,
                fontSize: 30, fontWeight: 900, color: C.muted, opacity: Math.min(1, back),
                transform: `rotateX(${92 * (1 - back)}deg)`}}>
                <span>EP {i + 1}</span>
              </div>
            );
          })}
        </div>
        <div style={{marginTop: 34, fontFamily: INTER, fontSize: 44, fontWeight: 900,
          letterSpacing: '0.2em', color: C.ink, opacity: tilesLabIn, transform: `translateY(${tilesLabY}px)`}}>
          ALL EPISODES · DAY ONE
        </div>
      </div>

      <SlamWords base={26.95} top={400} fontSize={96} stagger={0.1} dur={0.3} exitAt={28.25}
        words={[['BINGE'], ['WATCHING'], ['WAS'], ['BORN.', C.red]]} />

      {/* studio lights + camera */}
      <svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, opacity: envIn * conePulse}}>
        <polygon points="80,120 260,120 560,1000 240,1000" fill={C.amber} fillOpacity={0.07} />
        <polygon points="1660,120 1840,120 1680,1000 1360,1000" fill={C.amber} fillOpacity={0.07} />
      </svg>
      <div style={{position: 'absolute', left: 150, top: 806, width: 160, opacity: envIn}}>
        <div style={{width: 160, height: 96, borderRadius: 14, background: '#1A2947',
          border: '3px solid #31456E', position: 'relative'}}>
          <div style={{position: 'absolute', right: -26, top: 26, width: 44, height: 44, borderRadius: '50%',
            background: C.card2, border: '4px solid #31456E'}} />
        </div>
        <div style={{position: 'absolute', top: 96, left: 22, width: 12, height: 92, borderRadius: 6,
          background: '#22355E', transform: 'rotate(16deg)'}} />
        <div style={{position: 'absolute', top: 96, left: 126, width: 12, height: 92, borderRadius: 6,
          background: '#22355E', transform: 'rotate(-16deg)'}} />
      </div>

      {/* delivery line + STUDIO stamp */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 370, textAlign: 'center'}}>
        <div style={{fontFamily: BEBAS, fontSize: 62, color: C.ink, opacity: delivIn,
          transform: `translateY(${delivY}px)`}}>
          NO LONGER A DELIVERY SERVICE.
        </div>
      </div>
      <Stamp text="STUDIO" fallStartFrame={Math.round(31.1 * 30)} landFrame={Math.round(31.36 * 30)}
        top={486} width={620} fontSize={110} color={C.red} restRotation={-8} />
    </div>
  );
};
