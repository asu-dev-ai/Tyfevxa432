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
  TrackSegment,
  FlickerLight,
} from '../../animation-system';

// TEMU — SCENE 10 (Ch2 beat 11, "Who Was Paying?" — the Q&A). 396 frames
// @30fps = 13.20s, timed to the MEASURED speech onsets in
// vo_parts/part2.mp3 (silencedetect -35dB d=0.18; fine pass -42dB
// d=0.07). Scene 10 = part2 155.60 -> 168.80. Phrase onsets (part2 s ->
// scene-local s): so 155.96->0.36 · who-was-paying 156.56->0.96 ·
// because 159.08->3.48 · somebody-always-pays 159.43->3.83 ·
// was-it-temu 161.47->5.87 · NO 162.49->6.89 · passed-the-bill-down
// 163.32->7.72 · the-factories 167.61->12.01 · speech ends 168.39->12.79.
// One continuous tracking shot along a long warehouse table. The hook's
// receipt returns (Scene 1's TEMU · ORDER AUDIT, recreated): its
// NET LOSS -$30.00 stamp glows orange. On "No." (f207) a clean orange
// ✗ stamps beside the TEMU logo card. On "Temu passed the bill down..."
// (f234) an orange-sleeved TEMU hand slides the receipt along the
// table — past the warehouse manager, past the shipper — and it glides
// to a stop in front of the factory worker (CAST.seller, flipped to
// face it), arriving across "the smallest pair of hands" (~f290-304).
// Near-silence under "The factories." No figures are used in this
// scene: the -$30 is Scene 1's ANALYSTS' ESTIMATE, labelled on the
// receipt itself, exactly as in Scene 1.

const ORANGE = '#FB7701';
const ORANGE_B = '#FF9A3D';
const BG = '#070A10';
const TEXT = '#F2F5FA';
const MUTED = '#9AA7BD';
const INK = '#23202A';
const PAPER = '#F3EDDD';
const LOSS = '#D63A2F';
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

// key frames (global, 30fps)
const NO_F = 207; // the ✗ stamps on "No."
const PUSH_F = 234; // the hand starts the slide on "Temu passed the bill down"
const GLIDE_F = 258; // hand lets go; the receipt glides on momentum
const ARRIVE_F = 304; // receipt stops at the small hands ("...pair of hands")
const CLOSE_F = 312; // the worker's arms close over the receipt

// the receipt's journey along the table (left edge, world px) — it
// stops at the factory worker's hands, BESIDE her (she stands at
// x~2070-2250), never in front of her face.
const receiptX = (f: number) => {
  if (f < PUSH_F) return 430;
  if (f < GLIDE_F) {
    const p = (f - PUSH_F) / (GLIDE_F - PUSH_F);
    return 430 + 520 * p * p; // pushed: accelerating
  }
  if (f < ARRIVE_F) {
    const p = (f - GLIDE_F) / (ARRIVE_F - GLIDE_F);
    return 950 + 790 * (1 - Math.pow(1 - p, 3)); // glide: easing out
  }
  return 1740;
};

const SHIPPER: CharacterSpec = {
  skin: '#C98D5A',
  hair: '#14100C',
  hairStyle: 'cap',
  cap: '#7A2E1D',
  top: '#2E4A6B',
  topDark: '#22364F',
  bottom: '#141C2E',
  shoes: '#0B0F18',
  build: 'regular',
};

// ============================ the receipt (Scene 1 callback) ============================

const RRow: React.FC<{label: string; value?: string; small?: boolean; bold?: boolean; muted?: boolean}> = ({
  label, value, small, bold, muted,
}) => (
  <div
    style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'baseline',
      fontFamily: 'Inter',
      fontWeight: bold ? 800 : 700,
      fontSize: small ? 14.5 : 17.5,
      letterSpacing: small ? 1.4 : 0.4,
      color: muted ? '#6E6450' : INK,
      padding: small ? '2.5px 0' : '4px 0',
      whiteSpace: 'nowrap',
    }}
  >
    <span>{label}</span>
    {value && <span>{value}</span>}
  </div>
);

const Receipt: React.FC<{f: number}> = ({f}) => {
  const x = receiptX(f);
  const sway = Math.sin(f * 0.05) * 0.3;
  const rot = -1.1 + sway - prog(f, ARRIVE_F, ARRIVE_F + 12) * -0.5;
  const glowPulse = 0.5 + 0.22 * Math.sin(f * 0.09) + 0.25 * prog(f, 24, 34) * (1 - prog(f, 60, 90));
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: 272,
        width: 300,
        transform: `rotate(${rot}deg)`,
        transformOrigin: '50% 92%',
        filter: 'drop-shadow(0 18px 26px rgba(0,0,0,0.55))',
      }}
    >
      <div style={{backgroundColor: PAPER, borderRadius: 5, padding: '17px 21px 15px', boxSizing: 'border-box'}}>
        <div style={{fontFamily: 'Bebas Neue', fontSize: 25, letterSpacing: 2.5, color: INK, textAlign: 'center'}}>
          TEMU · ORDER AUDIT
        </div>
        <div style={{borderTop: '2.5px dashed #9A917E', margin: '8px 0 5px'}} />
        <RRow label="PHONE CASE" value="$2.00" />
        <RRow label="SHIPPING" value="$0.00 · FREE" />
        <div style={{borderTop: '2px solid #C9C0AA', margin: '7px 0 3px'}} />
        <RRow label="WHAT IT REALLY COST" small bold />
        <RRow label="FLIGHT + SHIPPING" small muted />
        <RRow label="WAREHOUSE + HANDLING" small muted />
        <RRow label="ADS + DISCOUNTS" small muted />
        <RRow label="TRUE COST" value="≈ $55.00" bold />
        <RRow label="CUSTOMER PAID" value="$25.00" bold />
        {/* the glowing verdict line */}
        <div style={{position: 'relative', margin: '13px -4px 0', height: 52}}>
          <div
            style={{
              position: 'absolute',
              inset: -6,
              borderRadius: 8,
              background: `radial-gradient(ellipse at center, rgba(251,119,1,${0.34 * glowPulse + 0.14}) 0%, rgba(251,119,1,0) 72%)`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              border: `3px solid ${LOSS}`,
              borderRadius: 6,
              transform: 'rotate(-4deg)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: `0 0 ${14 + 16 * glowPulse}px rgba(251,119,1,${0.35 + 0.3 * glowPulse})`,
            }}
          >
            <span style={{fontFamily: 'Bebas Neue', fontSize: 29, letterSpacing: 1.5, color: LOSS}}>
              NET LOSS −$30.00
            </span>
          </div>
        </div>
        <div style={{display: 'flex', justifyContent: 'center', marginTop: 11}}>
          <div
            style={{
              backgroundColor: '#1B2947',
              color: MUTED,
              fontFamily: 'Inter',
              fontWeight: 700,
              fontSize: 11.5,
              letterSpacing: 2.2,
              padding: '4px 11px',
              borderRadius: 5,
            }}
          >
            ANALYSTS' ESTIMATE
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================ the TEMU card + the ✗ ============================

const TemuCard: React.FC = () => (
  <div style={{position: 'absolute', left: 56, top: 512, width: 218, height: 164, transform: 'rotate(-2deg)'}}>
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: 'linear-gradient(160deg, #FF8A1E 0%, #FB7701 55%, #E06400 100%)',
        borderRadius: 15,
        boxShadow: '0 16px 30px rgba(0,0,0,0.5), inset 0 2px 0 rgba(255,255,255,0.35)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <span style={{fontFamily: 'Bebas Neue', fontSize: 74, letterSpacing: 5, color: '#FFF', textShadow: '0 3px 0 rgba(150,60,0,0.45)'}}>
        TEMU
      </span>
    </div>
    {/* stand feet */}
    <div style={{position: 'absolute', left: 26, bottom: -13, width: 34, height: 16, backgroundColor: '#10151F', transform: 'skewX(-24deg)', borderRadius: 3}} />
    <div style={{position: 'absolute', right: 26, bottom: -13, width: 34, height: 16, backgroundColor: '#10151F', transform: 'skewX(24deg)', borderRadius: 3}} />
  </div>
);

const NoCross: React.FC<{f: number}> = ({f}) => {
  const p = prog(f, NO_F, NO_F + 7);
  if (p <= 0) return null;
  const s = lerp(1.75, 1, EO(p));
  return (
    <div
      style={{
        position: 'absolute',
        left: 292,
        top: 352,
        width: 112,
        height: 112,
        opacity: Math.min(1, p * 3),
        transform: `rotate(-9deg) scale(${s})`,
        filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.5))',
      }}
    >
      <svg width="112" height="112" viewBox="0 0 118 118">
        <circle cx="59" cy="59" r="52" fill="rgba(20,10,4,0.35)" stroke={ORANGE} strokeWidth="7" />
        <line x1="38" y1="38" x2="80" y2="80" stroke={ORANGE} strokeWidth="11" strokeLinecap="round" />
        <line x1="80" y1="38" x2="38" y2="80" stroke={ORANGE} strokeWidth="11" strokeLinecap="round" />
      </svg>
    </div>
  );
};

// ============================ the orange-sleeved hand ============================

const PusherArm: React.FC<{f: number}> = ({f}) => {
  if (f < 220 || f >= 284) return null;
  const rx = receiptX(f);
  let off = -430;
  let lift = 0;
  let rot = 0;
  if (f < PUSH_F) {
    off = lerp(-430, 0, EO(prog(f, 220, PUSH_F)));
  } else if (f < GLIDE_F) {
    off = 0;
  } else {
    const p = prog(f, GLIDE_F, 284);
    off = -560 * p * p;
    lift = -52 * p;
    rot = -13 * p;
  }
  const left = rx - 458 + off;
  return (
    <div
      style={{
        position: 'absolute',
        left,
        top: 384 + lift,
        width: 470,
        height: 170,
        transform: `rotate(${rot}deg)`,
        transformOrigin: '0 50%',
        filter: 'drop-shadow(0 10px 16px rgba(0,0,0,0.45))',
      }}
    >
      <svg width="470" height="170" viewBox="0 0 470 170">
        <defs>
          <linearGradient id="sleeve" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FF8A1E" />
            <stop offset="55%" stopColor="#FB7701" />
            <stop offset="100%" stopColor="#D95F00" />
          </linearGradient>
        </defs>
        {/* sleeve */}
        <path d="M -6 30 L 332 56 L 332 118 L -6 148 Z" fill="url(#sleeve)" />
        <text x="44" y="104" fontFamily="Bebas Neue" fontSize="42" letterSpacing="6" fill="rgba(255,255,255,0.92)" transform="rotate(3.5 44 104)">
          TEMU
        </text>
        {/* cuff */}
        <rect x="328" y="54" width="32" height="66" rx="5" fill="#F5F2EA" />
        {/* hand: palm + fingers curled on the paper's edge */}
        <g fill="#D9A066" stroke="rgba(96,54,20,0.4)" strokeWidth="2">
          <ellipse cx="392" cy="87" rx="36" ry="29" />
          <ellipse cx="424" cy="64" rx="8.5" ry="22" />
          <ellipse cx="438" cy="76" rx="8.5" ry="27" />
          <ellipse cx="450" cy="88" rx="8.5" ry="25" />
          <ellipse cx="460" cy="99" rx="8" ry="19" />
          <ellipse cx="384" cy="114" rx="15" ry="9" transform="rotate(28 384 114)" />
        </g>
      </svg>
    </div>
  );
};

// ============================ people at the table ============================

const REST = {lean: 4, headTilt: 4, armNear: {sh: -42, el: -24}, armFar: {sh: -38, el: -22}};

const Manager: React.FC<{g: number}> = ({g}) => {
  const track: TrackSegment[] = [
    {start: 0, end: 396, pose: () => REST, blendIn: 1, blendOut: 0},
    {start: 244, end: 292, pose: () => ({...turnPose(-0.38), browRaise: 0.35}), blendIn: 8, blendOut: 10},
  ];
  return (
    <div style={{position: 'absolute', left: 838, top: 408}}>
      <CharacterRig spec={CAST.worker} pose={evalTrack(track, g, 5)} height={442} />
    </div>
  );
};

const Shipper: React.FC<{g: number}> = ({g}) => {
  const track: TrackSegment[] = [
    {start: 0, end: 396, pose: () => REST, blendIn: 1, blendOut: 0},
    {start: 274, end: 330, pose: () => reactPose('worried', 0.55), blendIn: 9, blendOut: 12},
  ];
  return (
    <div style={{position: 'absolute', left: 1448, top: 408}}>
      <CharacterRig spec={SHIPPER} pose={evalTrack(track, g, 8)} height={442} />
    </div>
  );
};

const FactoryWorker: React.FC<{g: number}> = ({g}) => {
  const track: TrackSegment[] = [
    {start: 0, end: 396, pose: () => REST, blendIn: 1, blendOut: 0},
    {start: 288, end: 396, pose: () => reactPose('worried', 0.8), blendIn: 26, blendOut: 0},
    {
      start: CLOSE_F, end: 396, blendIn: 16, blendOut: 0,
      pose: () => ({lean: 7, headTilt: 10, armNear: {sh: -54, el: -12}, armFar: {sh: -51, el: -14}}),
    },
  ];
  return (
    <div style={{position: 'absolute', left: 2070, top: 420}}>
      <CharacterRig spec={CAST.seller} pose={evalTrack(track, g, 11)} height={410} flip />
    </div>
  );
};

// ============================ station props ============================

const ParcelProp: React.FC<{x: number; y: number; w: number; h: number; tone?: string}> = ({x, y, w, h, tone}) => (
  <div style={{position: 'absolute', left: x, top: y - h, width: w, height: h, backgroundColor: tone || ORANGE, borderRadius: 6, boxShadow: 'inset 0 -10px 18px rgba(110,40,0,0.35), 0 8px 14px rgba(0,0,0,0.4)'}}>
    <div style={{position: 'absolute', left: '50%', top: 0, width: 8, marginLeft: -4, height: '100%', backgroundColor: 'rgba(110,40,0,0.45)'}} />
  </div>
);

const StationProps: React.FC = () => (
  <>
    {/* manager: parcels + clipboard */}
    <ParcelProp x={688} y={652} w={96} h={62} />
    <ParcelProp x={706} y={590} w={78} h={50} tone="#E06400" />
    <div style={{position: 'absolute', left: 1092, top: 566, width: 62, height: 88, backgroundColor: '#8A6F42', borderRadius: 5, transform: 'rotate(7deg)', boxShadow: '0 8px 14px rgba(0,0,0,0.4)'}}>
      <div style={{position: 'absolute', left: 7, top: 10, right: 7, bottom: 7, backgroundColor: PAPER, borderRadius: 3}} />
      <div style={{position: 'absolute', left: '50%', top: 2, width: 22, marginLeft: -11, height: 12, backgroundColor: '#54677F', borderRadius: 3}} />
    </div>
    {/* shipper: crate + tape roll */}
    <div style={{position: 'absolute', left: 1622, top: 572, width: 116, height: 80, backgroundColor: '#5E4020', borderRadius: 4, boxShadow: '0 8px 14px rgba(0,0,0,0.4)'}}>
      <div style={{position: 'absolute', inset: 6, border: '5px solid rgba(30,18,6,0.55)', borderRadius: 3}} />
      <div style={{position: 'absolute', left: 0, top: '50%', width: '100%', height: 7, marginTop: -3.5, backgroundColor: 'rgba(30,18,6,0.55)'}} />
    </div>
    <div style={{position: 'absolute', left: 1352, top: 610, width: 44, height: 44, borderRadius: '50%', border: '11px solid #C8CFD8', boxShadow: '0 6px 10px rgba(0,0,0,0.4)'}} />
    {/* worker: the product she makes — a small stack of phone cases + spool */}
    {[0, 1, 2].map((i) => (
      <div
        key={i}
        style={{
          position: 'absolute',
          left: 2396 + i * 7,
          top: 560 + i * 31,
          width: 58,
          height: 88,
          backgroundColor: ['#33566B', '#3E6B57', '#5B4A6B'][i],
          borderRadius: 9,
          transform: `rotate(${-4 + i * 4}deg)`,
          boxShadow: 'inset 0 0 0 3px rgba(255,255,255,0.14), 0 7px 12px rgba(0,0,0,0.4)',
        }}
      />
    ))}
    <div style={{position: 'absolute', left: 2364, top: 622, width: 26, height: 30, backgroundColor: '#7A4A63', borderRadius: 4, boxShadow: '0 5px 8px rgba(0,0,0,0.4)'}}>
      <div style={{position: 'absolute', left: -4, top: -5, width: 34, height: 7, backgroundColor: '#C9C0AA', borderRadius: 3}} />
      <div style={{position: 'absolute', left: -4, bottom: -5, width: 34, height: 7, backgroundColor: '#C9C0AA', borderRadius: 3}} />
    </div>
  </>
);

// ============================ the shot ============================

const Shot: React.FC<{g: number}> = ({g}) => {
  const f = g;
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <Camera25D
        keys={[
          {frame: 0, x: -56, y: 0, zoom: 1.02},
          {frame: 200, x: -34, y: 0, zoom: 1.075, ease: 'io'},
          {frame: 258, x: 150, y: 0, zoom: 1.075, ease: 'io'},
          {frame: 304, x: 545, y: -2, zoom: 1.09, ease: 'io'},
          {frame: 360, x: 600, y: -8, zoom: 1.14, ease: 'io'},
          {frame: 396, x: 610, y: -10, zoom: 1.15},
        ]}
      >
        <Plane depth={0.35}>
          {/* warehouse wall */}
          <div style={{position: 'absolute', left: -200, top: -160, width: 3200, height: 900, background: 'linear-gradient(180deg, #0C1322 0%, #080C14 100%)'}} />
          {/* cold high window, left — dim moonlight panes, hand-drawn
              (GlowWindow's warm fill was far too bright here) */}
          <div style={{position: 'absolute', left: 130, top: 96, width: 300, height: 330, background: 'linear-gradient(180deg, rgba(96,122,158,0.20) 0%, rgba(70,90,120,0.10) 100%)', borderRadius: 4}}>
            <div style={{position: 'absolute', left: '50%', top: 0, width: 10, marginLeft: -5, height: '100%', backgroundColor: '#0A0F18'}} />
            <div style={{position: 'absolute', top: '50%', left: 0, height: 10, marginTop: -5, width: '100%', backgroundColor: '#0A0F18'}} />
            <div style={{position: 'absolute', inset: -10, border: '10px solid #131C2E', borderRadius: 6}} />
          </div>
          {/* shelf silhouettes with box stacks */}
          {[560, 1420, 2280].map((sx, si) => (
            <div key={si} style={{position: 'absolute', left: sx, top: 190, width: 620, height: 400}}>
              {[0, 1, 2].map((r) => (
                <div key={r} style={{position: 'absolute', left: 0, top: 118 + r * 128, width: 620, height: 13, backgroundColor: '#131D31'}} />
              ))}
              {[0, 1, 2, 3, 4, 5].map((b) => {
                const bw = 74 + rnd(si * 17 + b * 3) * 66;
                const bh = 52 + rnd(si * 29 + b * 7) * 48;
                const bx = (b % 3) * 205 + rnd(b * 11 + si) * 40;
                const boardTop = 118 + Math.floor(b / 3) * 128;
                return (
                  <div key={b} style={{position: 'absolute', left: bx, top: boardTop - bh, width: bw, height: bh, backgroundColor: b % 2 ? '#101827' : '#0D1421', borderRadius: 3}} />
                );
              })}
            </div>
          ))}
          {/* dim hanging sign */}
          <div style={{position: 'absolute', left: 1560, top: 108, fontFamily: 'Bebas Neue', fontSize: 34, letterSpacing: 8, color: MUTED, opacity: 0.4}}>
            DISPATCH · RETURNS
          </div>
        </Plane>
        <Plane depth={0.65}>
          {/* one hanging lamp — the warm pool over the worker end */}
          <div style={{position: 'absolute', left: 2159, top: -160, width: 4, height: 320, backgroundColor: '#0D1420'}} />
          <div style={{position: 'absolute', left: 2090, top: 154, width: 142, height: 56, backgroundColor: '#241A10', clipPath: 'polygon(20% 0, 80% 0, 100% 100%, 0 100%)'}} />
          <FlickerLight x={2161} y={218} r={330} f={f} seed={9} intensity={0.65} />
        </Plane>
        <Plane depth={1}>
          {/* floor */}
          <div style={{position: 'absolute', left: -260, top: 806, width: 3300, height: 420, backgroundColor: '#090C12'}} />
          <div style={{position: 'absolute', left: 1900, top: 900, width: 800, height: 200, background: 'radial-gradient(ellipse at 50% 0%, rgba(255,180,90,0.10) 0%, rgba(255,180,90,0) 70%)'}} />
          {/* people behind the table */}
          <Manager g={g} />
          <Shipper g={g} />
          <FactoryWorker g={g} />
          {/* the long table (drawn over their lower bodies) */}
          <div style={{position: 'absolute', left: -260, top: 648, width: 3300, height: 42, background: `linear-gradient(180deg, ${WOOD_T} 0%, #2A1F14 100%)`, boxShadow: '0 4px 0 rgba(0,0,0,0.3)'}} />
          <div style={{position: 'absolute', left: 300, top: 660, width: 2050, height: 15, backgroundColor: 'rgba(255,190,110,0.055)', borderRadius: 8}} />
          <div style={{position: 'absolute', left: -260, top: 690, width: 3300, height: 212, background: `repeating-linear-gradient(90deg, ${WOOD_F} 0 218px, #150E07 218px 222px)`}} />
          {/* on the table */}
          <TemuCard />
          <StationProps />
          <Receipt f={f} />
          <PusherArm f={f} />
          <NoCross f={f} />
        </Plane>
      </Camera25D>
    </AbsoluteFill>
  );
};

// ============================ captions ============================

type Cap = {from: number; to: number; segs: [string, boolean][]};
const CAPS: Cap[] = [
  {from: 0.36, to: 3.48, segs: [['So who was paying for your ', false], ['two dollar phone case', true], ['?', false]]},
  {from: 3.48, to: 5.87, segs: [['Because ', true], ['somebody always pays.', false]]},
  {from: 5.87, to: 6.89, segs: [['Was it ', false], ['Temu', true], ['?', false]]},
  {from: 6.89, to: 7.72, segs: [['No.', true]]},
  {from: 7.72, to: 12.01, segs: [['Temu passed the bill down... to the ', false], ['smallest pair of hands', true], [' in the chain.', false]]},
  {from: 12.01, to: 13.2, segs: [['The factories.', true]]},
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

export const TEMU_S10_FRAMES = 396;

export const TemuScene10: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const shots: ShotDef[] = [
    {from: 0, to: 396, fadeIn: 0, fadeOut: 0, render: (_local, g) => <Shot g={g} />},
  ];
  // the quiet close: the frame dims around the worker's pool of light
  const dim = prog(frame, 348, 396);
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <ShotList shots={shots} />
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,0.42) 100%)', pointerEvents: 'none'}} />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(circle at 76% 44%, rgba(4,6,10,0) 240px, rgba(4,6,10,0.38) 880px)',
          opacity: dim,
          pointerEvents: 'none',
        }}
      />
      <Captions t={t} />
    </AbsoluteFill>
  );
};
