import React from 'react';
import {
  AbsoluteFill,
  useCurrentFrame,
  Easing,
} from 'remotion';
import '../../fonts';
import {
  CAST,
  CharacterSpec,
  CharacterRig,
  Camera25D,
  Plane,
  ShotList,
  ShotDef,
  evalTrack,
  reactPose,
  turnPose,
  pointPose,
  raiseArmPose,
  type as typeAction,
  walk,
  idle,
  fillPose,
  lerpPose,
  blendPartial,
  DEFAULT_POSE,
  TrackSegment,
  FlickerLight,
  SmokeEmitter,
} from '../../animation-system';

// TEMU — SCENE 11 (Ch2 beats 12–14, "Fined for the Privilege").
// 1805 frames @30fps = 60.17s, timed to MEASURED speech onsets in
// vo_parts/part2.mp3 (silencedetect -35dB d=0.18; fine pass -42dB
// d=0.07). Scene 11 = part2 168.80 -> 228.96 (end of part 2).
// Phrase onsets (part2 s -> scene-local s): set-their-prices
// 168.80+0.20 · fined-for-the-privilege +2.26 · late-delivery +4.04 ·
// FINED +5.09 · complaint +5.84 · FINED +7.10 · one-to-five-times
// +7.77 · from-April-2024 +10.84 · returned-item +12.56 ·
// five-times +14.72 · refund +17.13 · customer-kept-the-goods +18.08 ·
// withdraw +21.89 · they-found-it +25.35 · FROZEN ~+26.20 (word-level,
// fine pass) · one-seller-counted +26.74 · $110k figure +28.59 ->
// dollars +29.85 · crime-of-selling-cheap +32.01 · one-woman +34.03 ·
// $276k figure +36.58 -> dollars +38.38 · locked-away ~+40.70 ·
// her-words +41.91 · desperate +42.97 · lose-my-family +44.48 ·
// July-2024 +48.12 · marched +49.65 · chanting +53.48 · empire-of-
// cheap +55.49 · speech ends +59.96.
// Three shots: A the penalty invoice on a factory desk (fines stamp
// in, the balance drains, FROZEN locks it, the $110k ledger —
// REPORTED, FACTS #25); B the woman's shop (her ledger: ~$276,000 of
// completed sales, REPORTED/CNN, FACTS #24; her quoted words on a
// hand-written note card, played in near-silence); C the Guangzhou
// protest — merchants march on the glass TEMU tower and its door
// stays shut (FACTS #23). No invented figures: the balance card is a
// unit-less level bar, exactly as the visual script stages it.

const ORANGE = '#FB7701';
const ORANGE_B = '#FF9A3D';
const BG = '#070A10';
const TEXT = '#F2F5FA';
const MUTED = '#9AA7BD';
const INK = '#23202A';
const PAPER = '#F3EDDD';
const LOSS = '#D63A2F';
const ICE = '#BFE0FF';
const WOOD_T = '#3A2C1E';
const WOOD_F = '#1B130B';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const prog = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const EO = Easing.bezier(0.16, 1, 0.3, 1);
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const money = (v: number) => (Math.round(v / 100) * 100).toLocaleString('en-US');

// key frames (global, 30fps)
const K = {
  sweep0: 68,
  l1In: 121, stamp1: 153,
  l2In: 175, stamp2: 213, multStart: 233, multEnd: 257,
  l3In: 325, l3Full: 377, stamp3: 442,
  l4In: 514, stamp4: 542,
  withdraw: 657, frozen: 786,
  ledgerFlip: 802, count110Start: 858, count110Lock: 897, crimeSweep: 960,
  count276Start: 1097, count276Lock: 1151, lockedStamp: 1221,
  noteIn: 1257, q1: 1289, q2: 1334, q3: 1398,
  chant: 1604, windowOff: 1746,
};

// ============================ shared bits ============================

const Stamp: React.FC<{
  f: number; at: number; x: number; y: number; label: string;
  color?: string; size?: number; rot?: number;
}> = ({f, at, x, y, label, color = LOSS, size = 30, rot = -8}) => {
  const p = prog(f, at, at + 7);
  if (p <= 0) return null;
  const s = lerp(1.8, 1, EO(p));
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        opacity: Math.min(1, p * 3),
        transform: `rotate(${rot}deg) scale(${s})`,
        transformOrigin: '50% 50%',
        border: `3.5px solid ${color}`,
        borderRadius: 7,
        padding: '3px 13px 5px',
        color,
        fontFamily: 'Bebas Neue',
        fontSize: size,
        letterSpacing: 2.5,
        backgroundColor: 'rgba(20,8,4,0.10)',
        boxShadow: '0 6px 14px rgba(0,0,0,0.25)',
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </div>
  );
};

const ReportedPill: React.FC<{style?: React.CSSProperties}> = ({style}) => (
  <div
    style={{
      display: 'inline-block',
      backgroundColor: '#1B2947',
      color: MUTED,
      fontFamily: 'Inter',
      fontWeight: 700,
      fontSize: 11.5,
      letterSpacing: 2.2,
      padding: '4px 11px',
      borderRadius: 5,
      ...style,
    }}
  >
    REPORTED
  </div>
);

// ============================ SHOT A — the invoice ============================

const BAL_STEPS: [number, number][] = [
  [K.stamp1, 76],
  [K.stamp2, 54],
  [K.stamp3, 31],
  [K.stamp4, 12],
];
const balanceLevel = (f: number) => {
  let lvl = 100;
  let prev = 100;
  for (const [at, target] of BAL_STEPS) {
    if (f > at) lvl = lerp(prev, target, EO(prog(f, at, at + 20)));
    prev = target;
  }
  return lvl;
};

const InvoiceLine: React.FC<{
  f: number; inAt: number | null; top: number; label: string; children?: React.ReactNode;
}> = ({f, inAt, top, label, children}) => {
  const p = inAt === null ? 1 : EO(prog(f, inAt, inAt + 10));
  if (p <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: 26,
        right: 26,
        top,
        height: 74,
        borderBottom: '2px dashed #C9C0AA',
        opacity: p,
        transform: `translateX(${lerp(-30, 0, p)}px)`,
      }}
    >
      <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 21, letterSpacing: 0.6, color: INK, paddingTop: 8}}>
        {label}
      </div>
      {children}
    </div>
  );
};

const Invoice: React.FC<{f: number}> = ({f}) => {
  const sweep = prog(f, K.sweep0, K.sweep0 + 18);
  const multN = f < K.multStart ? 0 : Math.min(5, 1 + Math.floor((f - K.multStart) / 6));
  const multPulse = 1 + 0.16 * (1 - prog(f, K.multEnd, K.multEnd + 9));
  return (
    <div
      style={{
        position: 'absolute',
        left: 470,
        top: 140,
        width: 600,
        height: 520,
        transform: 'rotate(-0.8deg)',
        filter: 'drop-shadow(0 18px 26px rgba(0,0,0,0.55))',
      }}
    >
      <div style={{backgroundColor: PAPER, borderRadius: 6, padding: '20px 0 0', height: '100%', boxSizing: 'border-box', position: 'relative'}}>
        <div style={{textAlign: 'center'}}>
          <span style={{fontFamily: 'Bebas Neue', fontSize: 31, letterSpacing: 2.5, color: INK}}>
            TEMU · SELLER INVOICE
          </span>
        </div>
        <div style={{textAlign: 'center', fontFamily: 'Inter', fontWeight: 700, fontSize: 12.5, letterSpacing: 2.6, color: '#6E6450', marginTop: 2}}>
          PENALTIES — APPLIED AUTOMATICALLY
        </div>
        <div style={{borderTop: '2.5px dashed #9A917E', margin: '10px 26px 0'}} />
        {/* line 0 — the setup: prices set by Temu */}
        <InvoiceLine f={f} inAt={null} top={104} label="THE PRICE OF YOUR GOODS">
          <div style={{position: 'absolute', right: 0, top: 6, backgroundColor: ORANGE, color: '#FFF', fontFamily: 'Inter', fontWeight: 800, fontSize: 14.5, letterSpacing: 1.2, padding: '5px 12px', borderRadius: 5}}>
            SET BY TEMU
          </div>
          <div style={{position: 'absolute', left: 0, bottom: 8, height: 9, width: `${sweep * 62}%`, backgroundColor: 'rgba(251,119,1,0.30)', borderRadius: 4}} />
        </InvoiceLine>
        {/* line 1 — late delivery */}
        <InvoiceLine f={f} inAt={K.l1In} top={180} label="LATE DELIVERY" />
        <Stamp f={f} at={K.stamp1} x={428} y={196} label="FINED" />
        {/* line 2 — complaint, x1-x5 */}
        <InvoiceLine f={f} inAt={K.l2In} top={256} label="CUSTOMER COMPLAINT">
          {multN > 0 && (
            <div style={{position: 'absolute', left: 0, bottom: 7, fontFamily: 'Inter', fontWeight: 800, fontSize: 15.5, color: LOSS, transform: `scale(${multN === 5 ? multPulse : 1})`, transformOrigin: '0 50%'}}>
              FINE: ×{multN} THE PRODUCT'S VALUE
            </div>
          )}
        </InvoiceLine>
        <Stamp f={f} at={K.stamp2} x={428} y={272} label="FINED" />
        {/* line 3 — returns, from April 2024 */}
        <InvoiceLine f={f} inAt={K.l3In} top={332} label="RETURNED ITEM">
          <div style={{fontFamily: 'Inter', fontWeight: 700, fontSize: 13.5, letterSpacing: 1.6, color: '#6E6450', marginTop: 3, opacity: prog(f, K.l3Full - 8, K.l3Full + 6)}}>
            RULE FROM APRIL 2024
          </div>
          {f >= K.stamp3 && (
            <div style={{position: 'absolute', left: 190, bottom: 7, fontFamily: 'Inter', fontWeight: 800, fontSize: 15.5, color: LOSS, opacity: prog(f, K.stamp3, K.stamp3 + 6)}}>
              ×5 THE SALE PRICE
            </div>
          )}
        </InvoiceLine>
        <Stamp f={f} at={K.stamp3} x={428} y={348} label="FINED" />
        {/* line 4 — refund: customer keeps the goods */}
        <InvoiceLine f={f} inAt={K.l4In} top={408} label="REFUND">
          <div style={{fontFamily: 'Inter', fontWeight: 700, fontSize: 13.5, letterSpacing: 1.2, color: '#6E6450', marginTop: 3}}>
            CUSTOMER KEEPS THE GOODS
          </div>
        </InvoiceLine>
        <Stamp f={f} at={K.stamp4} x={428} y={424} label="FINED" />
      </div>
    </div>
  );
};

const BalanceCard: React.FC<{f: number}> = ({f}) => {
  const lvl = balanceLevel(f);
  const frozenP = prog(f, K.frozen, K.frozen + 10);
  const pressP = prog(f, K.withdraw, K.withdraw + 8) * (1 - prog(f, K.frozen - 6, K.frozen + 6));
  const barColor = lvl < 35 ? LOSS : ORANGE;
  return (
    <div
      style={{
        position: 'absolute',
        left: 1180,
        top: 330,
        width: 350,
        height: 330,
        transform: 'rotate(0.7deg)',
        filter: 'drop-shadow(0 16px 24px rgba(0,0,0,0.5))',
      }}
    >
      <div style={{backgroundColor: '#101827', border: '2px solid #26334D', borderRadius: 12, height: '100%', boxSizing: 'border-box', padding: '22px 24px', position: 'relative', overflow: 'hidden'}}>
        <div style={{fontFamily: 'Bebas Neue', fontSize: 27, letterSpacing: 2.5, color: TEXT}}>
          SELLER BALANCE
        </div>
        <div style={{fontFamily: 'Inter', fontWeight: 600, fontSize: 13, letterSpacing: 1.4, color: MUTED, marginTop: 2}}>
          MONEY YOU HAVE ALREADY EARNED
        </div>
        {/* the draining bar */}
        <div style={{marginTop: 34, height: 30, borderRadius: 8, backgroundColor: '#0A0F1A', border: '2px solid #26334D', overflow: 'hidden'}}>
          <div style={{height: '100%', width: `${lvl}%`, background: `linear-gradient(90deg, ${barColor}, ${barColor}CC)`, borderRadius: 6}} />
        </div>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 10}}>
          <span style={{fontFamily: 'Inter', fontWeight: 700, fontSize: 14, color: MUTED, letterSpacing: 1.2}}>REMAINING</span>
          <span style={{fontFamily: 'Bebas Neue', fontSize: 34, color: lvl < 35 ? '#FF7A6B' : TEXT}}>{Math.round(lvl)}%</span>
        </div>
        {/* withdraw button */}
        <div
          style={{
            marginTop: 26,
            border: `2.5px solid ${ORANGE}`,
            borderRadius: 9,
            textAlign: 'center',
            padding: '10px 0',
            fontFamily: 'Inter',
            fontWeight: 800,
            fontSize: 17,
            letterSpacing: 2.2,
            color: ORANGE_B,
            transform: `scale(${1 + 0.045 * pressP * Math.sin(f * 0.55)})`,
            backgroundColor: `rgba(251,119,1,${0.10 + 0.13 * pressP})`,
          }}
        >
          WITHDRAW →
        </div>
        {/* the freeze */}
        {frozenP > 0 && (
          <div style={{position: 'absolute', inset: 0, backgroundColor: `rgba(140,190,255,${0.16 * frozenP})`}} />
        )}
        <Stamp f={f} at={K.frozen} x={62} y={128} label="FROZEN" color={ICE} size={44} rot={-10} />
      </div>
      {/* stand feet */}
      <div style={{position: 'absolute', left: 30, bottom: -12, width: 36, height: 15, backgroundColor: '#0B0F18', transform: 'skewX(-24deg)', borderRadius: 3}} />
      <div style={{position: 'absolute', right: 30, bottom: -12, width: 36, height: 15, backgroundColor: '#0B0F18', transform: 'skewX(24deg)', borderRadius: 3}} />
    </div>
  );
};

const DeskLedger: React.FC<{f: number}> = ({f}) => {
  const flip = EO(prog(f, K.ledgerFlip, K.ledgerFlip + 14));
  const counting = prog(f, K.count110Start, K.count110Lock);
  const fig = 110000 * EO(counting);
  const sweep = prog(f, K.crimeSweep, K.crimeSweep + 16);
  return (
    <div style={{position: 'absolute', left: 1506, top: 512, width: 344, height: 148, filter: 'drop-shadow(0 12px 18px rgba(0,0,0,0.5))'}}>
      {/* closed cover */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: '#4A2E1B',
          borderRadius: 6,
          transformOrigin: '0 50%',
          transform: `scaleX(${1 - flip})`,
          opacity: 1 - flip * 0.4,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <span style={{fontFamily: 'Bebas Neue', fontSize: 26, letterSpacing: 5, color: '#D8B98A'}}>LEDGER</span>
      </div>
      {/* open pages */}
      {flip > 0.25 && (
        <div style={{position: 'absolute', inset: 0, backgroundColor: PAPER, borderRadius: 6, opacity: prog(f, K.ledgerFlip + 4, K.ledgerFlip + 14), padding: '13px 17px', boxSizing: 'border-box'}}>
          <div style={{position: 'absolute', left: '50%', top: 8, bottom: 8, width: 2, backgroundColor: '#D8CFB6'}} />
          {/* left page: tally lines */}
          {[0, 1, 2, 3].map((i) => (
            <div key={i} style={{width: 118, height: 7, borderRadius: 3, backgroundColor: '#C9BC9C', marginTop: i === 0 ? 16 : 13, opacity: 0.8}} />
          ))}
          <div style={{position: 'absolute', left: 172, top: 13, right: 15}}>
            <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 12, letterSpacing: 1.2, color: '#6E6450', whiteSpace: 'nowrap'}}>
              FINES IN ONE YEAR
            </div>
            <div style={{fontFamily: 'Bebas Neue', fontSize: 33, color: LOSS, marginTop: 3}}>
              {counting <= 0 ? '$ —' : `≈ $${money(fig)}`}
            </div>
            <div style={{position: 'relative', height: 8, marginTop: 2}}>
              <div style={{position: 'absolute', left: 0, height: 8, width: `${sweep * 96}%`, backgroundColor: 'rgba(251,119,1,0.35)', borderRadius: 4}} />
            </div>
            <ReportedPill style={{marginTop: 7}} />
          </div>
        </div>
      )}
    </div>
  );
};

const SellerA: React.FC<{g: number}> = ({g}) => {
  const REST = {lean: 5, headTilt: 5, armNear: {sh: -50, el: -34}, armFar: {sh: -46, el: -32}};
  const track: TrackSegment[] = [
    {start: 0, end: 1004, pose: () => REST, blendIn: 1, blendOut: 0},
    {start: 0, end: 118, pose: (f) => typeAction({rate: 0.85, phase: 3})(f), blendIn: 6, blendOut: 16},
    {start: K.stamp1, end: 1004, pose: () => reactPose('worried', 0.35), blendIn: 10, blendOut: 0},
    {start: K.stamp2, end: 1004, pose: () => reactPose('worried', 0.52), blendIn: 10, blendOut: 0},
    {start: K.stamp3, end: 1004, pose: () => reactPose('worried', 0.68), blendIn: 10, blendOut: 0},
    {start: K.stamp4, end: 1004, pose: () => reactPose('worried', 0.84), blendIn: 12, blendOut: 0},
    {start: K.withdraw, end: 776, pose: () => ({...pointPose(0.8), ...turnPose(-0.28)}), blendIn: 12, blendOut: 16},
    {start: K.frozen, end: 1004, pose: () => reactPose('worried', 1), blendIn: 14, blendOut: 0},
    {start: K.frozen, end: 1004, pose: () => ({lean: 10, headTilt: 17}), blendIn: 22, blendOut: 0},
  ];
  return (
    <div style={{position: 'absolute', left: 96, top: 300}}>
      <CharacterRig spec={CAST.seller} pose={evalTrack(track, g, 11)} height={442} />
    </div>
  );
};

const ShotA: React.FC<{g: number}> = ({g}) => {
  const f = g;
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <Camera25D
        keys={[
          {frame: 0, x: 10, y: 0, zoom: 1.0},
          {frame: 330, x: -14, y: 0, zoom: 1.045, ease: 'io'},
          {frame: 657, x: -44, y: -3, zoom: 1.08, ease: 'io'},
          {frame: 1004, x: -70, y: -6, zoom: 1.115, ease: 'io'},
        ]}
      >
        <Plane depth={0.35}>
          <div style={{position: 'absolute', left: -200, top: -160, width: 2400, height: 900, background: 'linear-gradient(180deg, #0C1322 0%, #080C14 100%)'}} />
          {/* factory window */}
          <div style={{position: 'absolute', left: 120, top: 84, width: 620, height: 380, background: 'linear-gradient(180deg, rgba(110,138,175,0.20) 0%, rgba(76,98,128,0.10) 100%)', borderRadius: 4}}>
            <div style={{position: 'absolute', left: '33%', top: 0, width: 9, height: '100%', backgroundColor: '#0A0F18'}} />
            <div style={{position: 'absolute', left: '66%', top: 0, width: 9, height: '100%', backgroundColor: '#0A0F18'}} />
            <div style={{position: 'absolute', top: '50%', left: 0, height: 9, width: '100%', backgroundColor: '#0A0F18'}} />
            <div style={{position: 'absolute', inset: -10, border: '10px solid #131C2E', borderRadius: 6}} />
            {/* factory silhouette + chimney outside */}
            <div style={{position: 'absolute', left: 300, bottom: 0, width: 290, height: 120, backgroundColor: 'rgba(10,15,24,0.75)'}} />
            <div style={{position: 'absolute', left: 520, bottom: 110, width: 34, height: 130, backgroundColor: 'rgba(10,15,24,0.75)'}} />
          </div>
          <SmokeEmitter x={537} y={228} f={f} count={5} scale={0.9} rate={0.007} />
          <div style={{position: 'absolute', left: 1300, top: 118, fontFamily: 'Bebas Neue', fontSize: 33, letterSpacing: 7, color: MUTED, opacity: 0.42}}>
            SELLER CENTRE · GUANGZHOU
          </div>
          {/* shelf silhouettes */}
          {[1330, 1760].map((sx, si) => (
            <div key={si} style={{position: 'absolute', left: sx, top: 210, width: 330, height: 260}}>
              {[0, 1].map((r) => (
                <div key={r} style={{position: 'absolute', left: 0, top: 96 + r * 118, width: 330, height: 11, backgroundColor: '#131D31'}} />
              ))}
              {[0, 1, 2, 3].map((b) => {
                const bw = 62 + rnd(si * 31 + b * 7) * 52;
                const bh = 44 + rnd(si * 13 + b * 3) * 38;
                const bx = (b % 2) * 168 + rnd(b * 5 + si) * 30;
                const boardTop = 96 + Math.floor(b / 2) * 118;
                return <div key={b} style={{position: 'absolute', left: bx, top: boardTop - bh, width: bw, height: bh, backgroundColor: b % 2 ? '#101827' : '#0D1421', borderRadius: 3}} />;
              })}
            </div>
          ))}
        </Plane>
        <Plane depth={0.65}>
          <div style={{position: 'absolute', left: 949, top: -160, width: 4, height: 300, backgroundColor: '#0D1420'}} />
          <div style={{position: 'absolute', left: 884, top: 134, width: 138, height: 54, backgroundColor: '#241A10', clipPath: 'polygon(20% 0, 80% 0, 100% 100%, 0 100%)'}} />
          <FlickerLight x={953} y={196} r={360} f={f} seed={4} intensity={0.55} />
          {/* wall clock — second hand really turns */}
          <div style={{position: 'absolute', left: 1630, top: 216, width: 74, height: 74, borderRadius: '50%', border: '5px solid #26334D', backgroundColor: '#0D1421'}}>
            <div style={{position: 'absolute', left: '50%', top: '50%', width: 3, height: 24, marginLeft: -1.5, backgroundColor: MUTED, transformOrigin: '50% 0%', transform: `rotate(${180 + f * 0.2}deg)`}} />
            <div style={{position: 'absolute', left: '50%', top: '50%', width: 4, height: 17, marginLeft: -2, backgroundColor: TEXT, transformOrigin: '50% 0%', transform: `rotate(${180 + 305}deg)`}} />
          </div>
        </Plane>
        <Plane depth={1}>
          <div style={{position: 'absolute', left: -260, top: 806, width: 2500, height: 420, backgroundColor: '#090C12'}} />
          <SellerA g={g} />
          {/* the long desk (drawn over her lower body) */}
          <div style={{position: 'absolute', left: -260, top: 660, width: 2500, height: 34, background: `linear-gradient(180deg, ${WOOD_T} 0%, #2A1F14 100%)`, boxShadow: '0 4px 0 rgba(0,0,0,0.3)'}} />
          <div style={{position: 'absolute', left: -260, top: 694, width: 2500, height: 390, background: `repeating-linear-gradient(90deg, ${WOOD_F} 0 218px, #150E07 218px 222px)`}} />
          {/* parcels she ships, stacked at her end of the desk */}
          {[0, 1, 2].map((i) => (
            <div key={i} style={{position: 'absolute', left: 330 + (i % 2) * 10, top: 660 - 54 - Math.floor(i / 2) * 0 - (i === 2 ? 52 : 0), width: 92, height: 52, backgroundColor: i === 1 ? '#E06400' : ORANGE, borderRadius: 6, boxShadow: 'inset 0 -9px 16px rgba(110,40,0,0.35), 0 7px 12px rgba(0,0,0,0.4)'}}>
              <div style={{position: 'absolute', left: '50%', top: 0, width: 7, marginLeft: -3.5, height: '100%', backgroundColor: 'rgba(110,40,0,0.45)'}} />
            </div>
          ))}
          <Invoice f={f} />
          <BalanceCard f={f} />
          <DeskLedger f={f} />
        </Plane>
      </Camera25D>
    </AbsoluteFill>
  );
};

// ============================ SHOT B — her shop ============================

const HerLedger: React.FC<{f: number}> = ({f}) => {
  const counting = prog(f, K.count276Start, K.count276Lock);
  const fig = 276000 * EO(counting);
  return (
    <div style={{position: 'absolute', left: 520, top: 460, width: 880, height: 230, transform: 'rotate(-0.5deg)', filter: 'drop-shadow(0 16px 24px rgba(0,0,0,0.55))'}}>
      <div style={{backgroundColor: PAPER, borderRadius: 8, height: '100%', position: 'relative', padding: '22px 30px', boxSizing: 'border-box'}}>
        <div style={{position: 'absolute', left: '50%', top: 12, bottom: 12, width: 2.5, backgroundColor: '#D8CFB6'}} />
        {/* left page — her sales */}
        <div style={{position: 'absolute', left: 30, top: 22, width: 380}}>
          <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 15, letterSpacing: 1.8, color: '#6E6450'}}>
            COMPLETED SALES
          </div>
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} style={{display: 'flex', justifyContent: 'space-between', marginTop: 13, borderBottom: '1.5px dashed #D8CFB6', paddingBottom: 5}}>
              <div style={{width: 150 + rnd(i * 7) * 60, height: 8, borderRadius: 3, backgroundColor: '#C9BC9C'}} />
              <div style={{width: 44, height: 8, borderRadius: 3, backgroundColor: '#B4A67F'}} />
            </div>
          ))}
        </div>
        {/* right page — what Temu holds */}
        <div style={{position: 'absolute', left: 478, top: 22, width: 372}}>
          <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 15, letterSpacing: 1.8, color: '#6E6450'}}>
            HELD BACK BY TEMU
          </div>
          <div style={{fontFamily: 'Bebas Neue', fontSize: 62, color: INK, marginTop: 10, letterSpacing: 1}}>
            {counting <= 0 ? '$ —' : `≈ $${money(fig)}`}
          </div>
          <div style={{fontFamily: 'Inter', fontWeight: 700, fontSize: 14.5, letterSpacing: 1.2, color: '#6E6450'}}>
            OF HER COMPLETED SALES
          </div>
          <ReportedPill style={{marginTop: 12}} />
        </div>
        <Stamp f={f} at={K.lockedStamp} x={92} y={94} label="FROZEN" color={LOSS} size={38} rot={-9} />
      </div>
    </div>
  );
};

const NoteCard: React.FC<{f: number}> = ({f}) => {
  const p = EO(prog(f, K.noteIn, K.noteIn + 14));
  if (p <= 0) return null;
  const line = (at: number) => prog(f, at, at + 10);
  return (
    <div
      style={{
        position: 'absolute',
        left: 742,
        top: 218,
        width: 548,
        height: 222,
        opacity: p,
        transform: `rotate(-2deg) translateY(${lerp(46, 0, p)}px)`,
        filter: 'drop-shadow(0 16px 26px rgba(0,0,0,0.6))',
      }}
    >
      <div style={{backgroundColor: '#F7F1DE', borderRadius: 6, height: '100%', padding: '18px 26px', boxSizing: 'border-box', position: 'relative'}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <span style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 12.5, letterSpacing: 2.4, color: '#8A7A52'}}>
            HER WORDS
          </span>
          <span style={{fontFamily: 'Inter', fontWeight: 700, fontSize: 11, letterSpacing: 1.8, color: '#A08C5A'}}>
            AS REPORTED BY CNN
          </span>
        </div>
        <div style={{borderTop: '2px solid #E2D7B8', margin: '10px 0 12px'}} />
        <div style={{fontFamily: 'Inter', fontStyle: 'italic', fontWeight: 600, fontSize: 25.5, lineHeight: 1.42, color: '#33302A'}}>
          <div style={{opacity: line(K.q1)}}>“I'm really desperate now.</div>
          <div style={{opacity: line(K.q2)}}>I think I'm about to lose my family</div>
          <div style={{opacity: line(K.q3)}}>and my business.”</div>
        </div>
      </div>
    </div>
  );
};

const WomanB: React.FC<{g: number}> = ({g}) => {
  const REST = {lean: 4, headTilt: 8, armNear: {sh: -44, el: -28}, armFar: {sh: -40, el: -26}};
  const track: TrackSegment[] = [
    {start: 990, end: 1471, pose: () => REST, blendIn: 1, blendOut: 0},
    {start: 990, end: 1471, pose: () => reactPose('worried', 0.72), blendIn: 18, blendOut: 0},
    {start: K.count276Lock, end: 1471, pose: () => reactPose('worried', 0.9), blendIn: 16, blendOut: 0},
    {start: K.count276Lock, end: 1471, pose: () => ({headTilt: 14, lean: 7}), blendIn: 18, blendOut: 0},
    {start: K.lockedStamp, end: 1471, pose: () => reactPose('worried', 1), blendIn: 14, blendOut: 0},
    {start: K.noteIn, end: 1471, pose: () => ({headTilt: 19, lean: 8}), blendIn: 16, blendOut: 0},
  ];
  return (
    <div style={{position: 'absolute', left: 316, top: 282}}>
      <CharacterRig spec={CAST.seller} pose={evalTrack(track, g, 23)} height={448} />
    </div>
  );
};

// simple household-goods silhouettes for her shelves
const GoodsShelf: React.FC<{x: number; y: number; w: number; seed: number}> = ({x, y, w, seed}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: 150}}>
    {[0, 1].map((r) => (
      <div key={r} style={{position: 'absolute', left: 0, top: 62 + r * 76, width: w, height: 10, backgroundColor: '#1A1426', borderRadius: 3}} />
    ))}
    {[0, 1, 2, 3, 4, 5].map((b) => {
      const bw = 40 + rnd(seed * 19 + b * 11) * 34;
      const bh = 30 + rnd(seed * 7 + b * 5) * 26;
      const bx = (b % 3) * (w / 3) + 12 + rnd(b * 3 + seed) * 16;
      const boardTop = 62 + Math.floor(b / 3) * 76;
      const kettle = b % 3 === 2;
      return (
        <div key={b} style={{position: 'absolute', left: bx, top: boardTop - bh, width: bw, height: bh, backgroundColor: b % 2 ? '#171021' : '#130C1D', borderRadius: kettle ? '46% 46% 8px 8px' : 5}}>
          {kettle && <div style={{position: 'absolute', right: -11, top: 7, width: 13, height: 9, backgroundColor: '#130C1D', borderRadius: 3}} />}
        </div>
      );
    })}
  </div>
);

const ShotB: React.FC<{g: number}> = ({g}) => {
  const f = g;
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <Camera25D
        keys={[
          {frame: 990, x: 0, y: 0, zoom: 1.0},
          {frame: 1257, x: -16, y: -3, zoom: 1.05, ease: 'io'},
          {frame: 1471, x: -34, y: -8, zoom: 1.11, ease: 'io'},
        ]}
      >
        <Plane depth={0.35}>
          <div style={{position: 'absolute', left: -200, top: -160, width: 2400, height: 900, background: 'linear-gradient(180deg, #120D1C 0%, #08070F 100%)'}} />
          <GoodsShelf x={90} y={120} w={520} seed={3} />
          <GoodsShelf x={1330} y={110} w={520} seed={8} />
          <div style={{position: 'absolute', left: 596, top: 150, fontFamily: 'Bebas Neue', fontSize: 30, letterSpacing: 7, color: MUTED, opacity: 0.36}}>
            HOUSEHOLD GOODS
          </div>
          {/* evening window — dim hand-drawn panes (a flat glow slab
              read as cardboard in the stills check) */}
          <div style={{position: 'absolute', left: 1560, top: 330, width: 240, height: 260, background: 'linear-gradient(180deg, rgba(96,110,150,0.22) 0%, rgba(70,80,115,0.10) 100%)', borderRadius: 4}}>
            <div style={{position: 'absolute', left: '50%', top: 0, width: 8, marginLeft: -4, height: '100%', backgroundColor: '#0A0812'}} />
            <div style={{position: 'absolute', top: '50%', left: 0, height: 8, marginTop: -4, width: '100%', backgroundColor: '#0A0812'}} />
            <div style={{position: 'absolute', inset: -9, border: '9px solid #171126', borderRadius: 6}} />
            <div style={{position: 'absolute', left: 18, top: 20, width: 70, height: 44, backgroundColor: `rgba(255,190,110,${0.10 + 0.02 * Math.sin(f * 0.8)})`, borderRadius: 3}} />
          </div>
        </Plane>
        <Plane depth={0.65}>
          <div style={{position: 'absolute', left: 953, top: -160, width: 4, height: 290, backgroundColor: '#0D0A14'}} />
          <div style={{position: 'absolute', left: 890, top: 124, width: 130, height: 52, backgroundColor: '#1D1426', clipPath: 'polygon(20% 0, 80% 0, 100% 100%, 0 100%)'}} />
          <FlickerLight x={955} y={188} r={330} f={f} seed={12} intensity={0.5} />
          <GoodsShelf x={1080} y={300} w={430} seed={14} />
        </Plane>
        <Plane depth={1}>
          <div style={{position: 'absolute', left: -260, top: 820, width: 2500, height: 400, backgroundColor: '#08060D'}} />
          <WomanB g={g} />
          {/* the counter (drawn over her lower body) */}
          <div style={{position: 'absolute', left: -260, top: 690, width: 2500, height: 32, background: 'linear-gradient(180deg, #2E2118 0%, #211710 100%)', boxShadow: '0 4px 0 rgba(0,0,0,0.3)'}} />
          <div style={{position: 'absolute', left: -260, top: 722, width: 2500, height: 360, background: `repeating-linear-gradient(90deg, #150E14 0 218px, #100A10 218px 222px)`}} />
          {/* goods on the counter */}
          <div style={{position: 'absolute', left: 216, top: 596, width: 74, height: 94, backgroundColor: '#241A30', borderRadius: '44% 44% 9px 9px', boxShadow: '0 8px 14px rgba(0,0,0,0.45)'}}>
            <div style={{position: 'absolute', right: -15, top: 16, width: 17, height: 11, backgroundColor: '#241A30', borderRadius: 3}} />
            <div style={{position: 'absolute', left: '50%', top: -13, width: 26, marginLeft: -13, height: 13, backgroundColor: '#241A30', borderRadius: '50% 50% 0 0'}} />
          </div>
          {[0, 1].map((i) => (
            <div key={i} style={{position: 'absolute', left: 1470 + i * 8, top: 622 - i * 34, width: 96, height: 68 - i * 10, backgroundColor: i ? '#5E4020' : '#6E4E28', borderRadius: 5, boxShadow: '0 8px 14px rgba(0,0,0,0.4)'}}>
              <div style={{position: 'absolute', inset: 6, border: '4px solid rgba(30,18,6,0.5)', borderRadius: 3}} />
            </div>
          ))}
          <HerLedger f={f} />
          <NoteCard f={f} />
        </Plane>
      </Camera25D>
    </AbsoluteFill>
  );
};

// ============================ SHOT C — the protest ============================

const MARCHERS: {
  spec: CharacterSpec; detail: 'full' | 'low'; height: number; x0: number; x1: number;
  t0: number; t1: number; feet: number; phase: number; banner?: 'lines' | 'blank';
}[] = [
  {spec: CAST.worker, detail: 'full', height: 436, x0: -320, x1: 660, t0: 1457, t1: 1600, feet: 838, phase: 2, banner: 'lines'},
  {spec: CAST.shopper, detail: 'full', height: 424, x0: -560, x1: 470, t0: 1470, t1: 1612, feet: 852, phase: 7, banner: 'blank'},
  {spec: CAST.seller, detail: 'full', height: 430, x0: -180, x1: 880, t0: 1464, t1: 1606, feet: 830, phase: 13, banner: 'lines'},
  {spec: CAST.worker, detail: 'low', height: 372, x0: -420, x1: 300, t0: 1486, t1: 1620, feet: 812, phase: 21},
  {spec: CAST.shopper, detail: 'low', height: 360, x0: -700, x1: 140, t0: 1500, t1: 1630, feet: 806, phase: 27},
  {spec: CAST.seller, detail: 'low', height: 382, x0: -260, x1: 1020, t0: 1494, t1: 1624, feet: 818, phase: 31},
  {spec: CAST.huangYoung, detail: 'low', height: 366, x0: -820, x1: 40, t0: 1520, t1: 1644, feet: 800, phase: 37},
  {spec: CAST.worker, detail: 'low', height: 352, x0: -980, x1: -60, t0: 1540, t1: 1656, feet: 796, phase: 41},
  {spec: CAST.shopper, detail: 'low', height: 392, x0: -120, x1: 1120, t0: 1508, t1: 1636, feet: 824, phase: 43},
];

const marchX = (m: (typeof MARCHERS)[number], f: number) =>
  m.x0 + (m.x1 - m.x0) * EO(prog(f, m.t0, m.t1));

const Marcher: React.FC<{m: (typeof MARCHERS)[number]; f: number}> = ({m, f}) => {
  const x = marchX(m, f);
  const sp = Math.max(0, x - marchX(m, f - 1));
  const wAmt = clamp01(sp / 3.0);
  const walkP = fillPose(DEFAULT_POSE, walk({freq: Math.max(0.05, sp * 0.058), stride: 1, phase: m.phase})(f));
  const idleP = fillPose(DEFAULT_POSE, idle(m.phase)(f));
  let pose = lerpPose(idleP, walkP, wAmt);
  if (m.banner) {
    const rp = prog(f, K.chant, K.chant + 16);
    if (rp > 0) pose = blendPartial(pose, raiseArmPose(1), rp * 0.9);
  }
  const w = m.height * (200 / 420);
  return (
    <div style={{position: 'absolute', left: x, top: m.feet - m.height}}>
      <CharacterRig spec={m.spec} pose={pose} detail={m.detail} height={m.height} />
      {m.banner && (
        <div style={{position: 'absolute', left: w * 0.56, top: 0, width: 0, height: 0}}>
          <div style={{position: 'absolute', left: -2, top: -m.height * 0.16, width: 4.5, height: m.height * 0.78, backgroundColor: '#8A6F42', borderRadius: 2}} />
          <div
            style={{
              position: 'absolute',
              left: 2,
              top: -m.height * 0.16,
              width: 196,
              height: 86,
              backgroundColor: '#EDE4CB',
              borderRadius: 4,
              transform: `rotate(${Math.sin(f * 0.07 + m.phase) * 1.7 - prog(f, K.chant, K.chant + 16) * 3}deg)`,
              transformOrigin: '0 50%',
              boxShadow: '0 8px 16px rgba(0,0,0,0.4)',
              padding: '14px 16px',
              boxSizing: 'border-box',
            }}
          >
            {m.banner === 'lines' &&
              [0, 1, 2].map((i) => (
                <div key={i} style={{height: 8, borderRadius: 3, backgroundColor: '#4A4234', marginTop: i ? 9 : 2, width: `${88 - i * 17}%`, opacity: 0.75}} />
              ))}
          </div>
        </div>
      )}
    </div>
  );
};

const Tower: React.FC<{f: number}> = ({f}) => {
  const winOff = 1 - prog(f, K.windowOff, K.windowOff + 6);
  return (
    <div style={{position: 'absolute', left: 1252, top: 118, width: 540, height: 662}}>
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(165deg, #1C2A42 0%, #101A2C 55%, #0C1424 100%)', borderRadius: '10px 10px 0 0', border: '2px solid #2A3B5C', borderBottom: 'none', overflow: 'hidden'}}>
        {/* mullions */}
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} style={{position: 'absolute', left: `${i * 16.6}%`, top: 0, width: 3, height: '100%', backgroundColor: 'rgba(6,10,18,0.55)'}} />
        ))}
        {[1, 2, 3].map((i) => (
          <div key={i} style={{position: 'absolute', top: `${i * 25}%`, left: 0, height: 3, width: '100%', backgroundColor: 'rgba(6,10,18,0.55)'}} />
        ))}
        {/* lit windows (cell 2 skipped — it sits behind the sign) */}
        {Array.from({length: 26}).map((_, i) => {
          if (i === 2) return null;
          const lit = rnd(i * 3 + 5) > 0.45 ? 0.5 + rnd(i * 11) * 0.4 : 0.06;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: `${(i % 6) * 16.6 + 4}%`,
                top: `${Math.floor(i / 6) * 25 + 7}%`,
                width: '9%',
                height: '13%',
                backgroundColor: `rgba(255,196,110,${lit * (0.92 + 0.08 * Math.sin(f * 0.6 + i * 2.4))})`,
                borderRadius: 2,
              }}
            />
          );
        })}
        {/* the one window that goes dark on the last line */}
        <div style={{position: 'absolute', left: '70.4%', top: '32%', width: '9%', height: '13%', backgroundColor: `rgba(255,214,140,${0.85 * winOff})`, borderRadius: 2}} />
        {/* the sign */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 26, textAlign: 'center', fontFamily: 'Bebas Neue', fontSize: 64, letterSpacing: 14, color: ORANGE, textShadow: '0 0 26px rgba(251,119,1,0.55)'}}>
          TEMU
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 102, textAlign: 'center', fontFamily: 'Inter', fontWeight: 700, fontSize: 12.5, letterSpacing: 4, color: MUTED}}>
          GUANGZHOU OFFICES
        </div>
      </div>
      {/* the door — shut, dark, for the whole scene */}
      <div style={{position: 'absolute', left: '50%', marginLeft: -64, bottom: 0, width: 128, height: 196, background: 'linear-gradient(180deg, #0A0E16 0%, #070A10 100%)', border: '4px solid #22314E', borderBottom: 'none', borderRadius: '8px 8px 0 0'}}>
        <div style={{position: 'absolute', left: '50%', top: 0, width: 3, height: '100%', backgroundColor: '#22314E'}} />
        <div style={{position: 'absolute', right: 14, top: '52%', width: 22, height: 5, borderRadius: 3, backgroundColor: '#3A4E73'}} />
        <div style={{position: 'absolute', left: 14, top: '52%', width: 22, height: 5, borderRadius: 3, backgroundColor: '#3A4E73'}} />
      </div>
    </div>
  );
};

const ShotC: React.FC<{g: number}> = ({g}) => {
  const f = g;
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <Camera25D
        keys={[
          {frame: 1457, x: 70, y: 0, zoom: 1.0},
          {frame: 1560, x: 30, y: -2, zoom: 1.03, ease: 'io'},
          {frame: 1665, x: 0, y: -4, zoom: 1.06, ease: 'io'},
          {frame: 1805, x: -26, y: -5, zoom: 1.1, ease: 'io'},
        ]}
      >
        <Plane depth={0.35}>
          <div style={{position: 'absolute', left: -200, top: -160, width: 2400, height: 940, background: 'linear-gradient(180deg, #191226 0%, #0B0A16 70%, #08070F 100%)'}} />
          {/* Guangzhou skyline silhouettes */}
          {[60, 300, 520, 860, 1060].map((sx, si) => (
            <div key={si} style={{position: 'absolute', left: sx, top: 300 - (si % 3) * 60, width: 130 + (si % 2) * 60, height: 480, backgroundColor: 'rgba(8,8,16,0.8)'}}>
              {Array.from({length: 8}).map((_, wi) =>
                rnd(si * 41 + wi * 3) > 0.55 ? (
                  <div key={wi} style={{position: 'absolute', left: `${12 + (wi % 3) * 30}%`, top: `${10 + Math.floor(wi / 3) * 26}%`, width: '14%', height: '9%', backgroundColor: 'rgba(255,196,110,0.35)', borderRadius: 1}} />
                ) : null
              )}
            </div>
          ))}
          <div style={{position: 'absolute', left: 170, top: 88, fontFamily: 'Bebas Neue', fontSize: 30, letterSpacing: 7, color: MUTED, opacity: 0.4}}>
            GUANGZHOU · JULY 2024
          </div>
        </Plane>
        <Plane depth={0.65}>
          <Tower f={f} />
          <div style={{position: 'absolute', left: 330, top: 330, width: 5, height: 300, backgroundColor: '#0D0F18'}} />
          <div style={{position: 'absolute', left: 286, top: 316, width: 96, height: 30, backgroundColor: '#131A29', borderRadius: '50% 50% 6px 6px'}} />
          <FlickerLight x={334} y={352} r={210} f={f} seed={19} intensity={0.5} />
        </Plane>
        <Plane depth={1}>
          {/* the street */}
          <div style={{position: 'absolute', left: -260, top: 780, width: 2500, height: 340, backgroundColor: '#0A0A12'}} />
          <div style={{position: 'absolute', left: -260, top: 780, width: 2500, height: 7, backgroundColor: '#1D1A2A'}} />
          <div style={{position: 'absolute', left: -260, top: 906, width: 2500, height: 5, background: 'repeating-linear-gradient(90deg, rgba(220,210,180,0.13) 0 90px, transparent 90px 190px)'}} />
          {MARCHERS.map((m, i) => (
            <Marcher key={i} m={m} f={f} />
          ))}
        </Plane>
      </Camera25D>
    </AbsoluteFill>
  );
};

// ============================ captions ============================

type Cap = {from: number; to: number; segs: [string, boolean][]};
const CAPS: Cap[] = [
  {from: 0.2, to: 4.04, segs: [['Temu set their prices — then ', false], ['fined', true], [' them for the privilege.', false]]},
  {from: 4.04, to: 5.84, segs: [['A late delivery? ', false], ['Fined.', true]]},
  {from: 5.84, to: 10.84, segs: [['A customer complaint? Fined — ', false], ['one to five times', true], [' the value of the product.', false]]},
  {from: 10.84, to: 17.13, segs: [['From April 2024, a returned item could cost a seller ', false], ['five times', true], [' what it sold for.', false]]},
  {from: 17.13, to: 21.89, segs: [['A refund? The customer ', false], ['kept the goods', true], [', and the factory ate the cost.', false]]},
  {from: 21.89, to: 26.74, segs: [['And when sellers tried to withdraw money they had already earned... they found it ', false], ['frozen', true], ['.', false]]},
  {from: 26.74, to: 34.03, segs: [['One seller counted fines of about ', false], ['$110,000', true], [' in a single year — for the crime of selling cheap.', false]]},
  {from: 34.03, to: 41.91, segs: [['One woman who sold household goods discovered that about ', false], ['$276,000', true], [' of her completed sales had been locked away.', false]]},
  {from: 41.91, to: 48.12, segs: [['Her words: ', true], ['“I’m really desperate now. I think I’m about to lose my family and my business.”', false]]},
  {from: 48.12, to: 55.49, segs: [['In July 2024, hundreds of those sellers marched on Temu’s offices in Guangzhou, ', false], ['chanting for their own money', true], ['.', false]]},
  {from: 55.49, to: 60.17, segs: [['The empire of cheap was built on ', false], ['people who could not afford to feed it', true], ['.', false]]},
];

const Captions: React.FC<{t: number}> = ({t}) => {
  const cap = CAPS.find((c) => t >= c.from && t < c.to);
  if (!cap) return null;
  const fadeIn = clamp01((t - cap.from) / 0.1);
  const fadeOut = clamp01((cap.to - t) / 0.1);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 44, display: 'flex', justifyContent: 'center', opacity: Math.min(fadeIn, fadeOut)}}>
      <div
        style={{
          maxWidth: 1420,
          backgroundColor: 'rgba(6,9,16,0.78)',
          borderRadius: 12,
          padding: '12px 26px',
          fontFamily: 'Inter',
          fontWeight: 700,
          fontSize: 33,
          lineHeight: 1.3,
          textAlign: 'center',
          color: TEXT,
        }}
      >
        {cap.segs.map(([s, hot], i) => (
          <span key={i} style={hot ? {color: ORANGE_B} : undefined}>
            {s}
          </span>
        ))}
      </div>
    </div>
  );
};

// ============================ composition ============================

export const TEMU_S11_FRAMES = 1805;

export const TemuScene11: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const shots: ShotDef[] = [
    {from: 0, to: 1004, fadeIn: 0, fadeOut: 14, render: (_local, g) => <ShotA g={g} />},
    {from: 990, to: 1471, fadeIn: 14, fadeOut: 14, render: (_local, g) => <ShotB g={g} />},
    {from: 1457, to: 1805, fadeIn: 14, fadeOut: 0, render: (_local, g) => <ShotC g={g} />},
  ];
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <ShotList shots={shots} />
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,0.42) 100%)', pointerEvents: 'none'}} />
      <Captions t={t} />
    </AbsoluteFill>
  );
};
