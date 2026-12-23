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
  evalTrack,
  sitPose,
  reactPose,
  TrackSegment,
  FlickerLight,
  VehicleOnPath,
} from '../../animation-system';

// TEMU — SCENE 13 (Ch3 beats 4–7, "The Countdown"). 1178 frames @30fps
// = 39.27s, timed to MEASURED speech onsets in vo_parts/part3.mp3
// (silencedetect -35dB d=0.18; fine pass -42dB d=0.07). Scene 13 =
// part3 24.64 -> 63.91 (Scene 14 opens on "The numbers that followed
// were brutal" at 63.92). Phrase onsets (part3 s = scene-local s):
// countdown 0.00 · second-of-April 2.61 · signs-the-order 4.98 ·
// loophole-dies 6.88 · ninth-of-April 9.15 · switches-off 10.39 ·
// twenty-fifth-of-April 12.93 · prices-rise 14.52 (word ~14.9) ·
// import-charges 15.93 · forty-five-percent ends ~19.40 · checkout
// ~20.8 · tax-bigger 22.02 · sales-fell 25.27 · second-of-May 28.42 ·
// door-closed 30.64 ("closed" ~31.05) · every-parcel 31.96 · pay
// ~33.7 · within-weeks 34.86 · speech ends 38.64.
// One set: a countdown board with four date cards that flip in one by
// one; inside each card its event plays in miniature — 2 APR the
// signing desk (EO 14256, FACTS #26 VERIFIED; the "de minimis ends —
// China & Hong Kong" line highlighted on the words), 9 APR a row of
// glowing ad billboards switching off in a wave (#27), 25 APR a
// checkout phone where IMPORT CHARGES +145% types itself in and the
// total flips past the $10 item (#28 VERIFIED range 130–150%; the
// $10 item is the visual script's interface dramatisation), then a
// sales mini-chart dipping -17% IN ONE WEEK (#29 REPORTED, tagged on
// the chart), 2 MAY the customs door from Scene 1 slamming shut with
// parcels bouncing off it (#30 VERIFIED). The camera pushes from
// card to card; crossfades are not used, so no impact beat ever sits
// inside one. No music.

const ORANGE = '#FB7701';
const ORANGE_B = '#FF9A3D';
const GOLD = '#F5B93F';
const GOLD_B = '#FFD97A';
const BG = '#070A12';
const TEXT = '#F2F5FA';
const MUTED = '#9AA7BD';
const EDGE = '#2C425F';
const INK = '#23202A';
const PAPER = '#F3EDDD';
const LOSS = '#E8483F';
const RED = '#D63A2F';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const prog = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const EO = Easing.bezier(0.16, 1, 0.3, 1);
const EIO = Easing.inOut(Easing.cubic);
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const TOTAL = 1178;

// key frames (global, 30fps)
const FLIP = [58, 256, 370, 836]; // card flip starts
const LAND = [76, 272, 386, 852]; // card flip lands
const SIG = [160, 196]; // the signature draws
const SEAL = 200;
const HIGHLIGHT = [208, 240]; // the EO's key line is swept
const BOARDS_OFF = [327, 340, 353, 366, 379];
const PRICE_PULSE = 447;
const TYPE = [484, 610]; // IMPORT CHARGES +145% types in
const TOTAL_LOCK = 615;
const TAG_BIGGER = 700;
const DIP = [758, 832]; // the sales line falls
const DIP_LABEL = 822;
const SLAM = 932; // the door shuts on "closed"
const LATCH = [946, 972];
const LOCK = 978;
const DUTY_IN = [958, 1000];
const STAMP = 1008;
const DUTY_OUT = [1024, 1092];
const PLANE_F = [1085, 1162];
const DIM = [1050, 1178];

// card geometry (plane coords; plane box is 2189x1231)
const CARD_W = 900;
const CARD_H = 450;
const CARDS = [
  {x: 181, y: 221, cx: 631, cy: 446},
  {x: 1109, y: 221, cx: 1559, cy: 446},
  {x: 181, y: 695, cx: 631, cy: 920},
  {x: 1109, y: 695, cx: 1559, cy: 920},
];

// ============================ shared bits ============================

const ParcelGlyph: React.FC<{x: number; y: number; s: number; rot?: number; opacity?: number}> = ({
  x, y, s, rot = 0, opacity = 1,
}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      width: s,
      height: s * 0.78,
      borderRadius: s * 0.12,
      background: 'linear-gradient(160deg, #FF8A1E, #E85D00)',
      boxShadow: '0 4px 8px rgba(0,0,0,0.4)',
      transform: `rotate(${rot}deg)`,
      opacity,
    }}
  >
    <div style={{position: 'absolute', left: '50%', top: 0, width: s * 0.16, height: '100%', marginLeft: -s * 0.08, backgroundColor: 'rgba(120,50,0,0.35)'}} />
    <div style={{position: 'absolute', left: 0, top: '50%', width: '100%', height: s * 0.13, marginTop: -s * 0.065, backgroundColor: 'rgba(120,50,0,0.35)'}} />
    <div style={{position: 'absolute', right: s * 0.1, top: s * 0.1, width: s * 0.3, height: s * 0.2, backgroundColor: 'rgba(255,255,255,0.85)', borderRadius: 2}} />
  </div>
);

// ============================ CARD 1 — the signing ============================

const PRESIDENT: CharacterSpec = {
  skin: '#DCA57C',
  hair: '#9AA0A8',
  hairStyle: 'neat',
  top: '#1D2735',
  topDark: '#151E2A',
  bottom: '#10151F',
  shoes: '#0A0D13',
  build: 'broad',
};

const SigningContent: React.FC<{f: number}> = ({f}) => {
  const sigP = prog(f, SIG[0], SIG[1]);
  const hlP = prog(f, HIGHLIGHT[0], HIGHLIGHT[1]);
  const sealP = prog(f, SEAL, SEAL + 9);
  // pen tip travels a rough signing path (doc-local signature box coords)
  const PEN_KEYS: [number, number][] = [
    [8, 24], [52, 8], [92, 26], [128, 10], [162, 22], [188, 14],
  ];
  const penAt = (p: number): [number, number] => {
    const seg = Math.min(PEN_KEYS.length - 2, Math.floor(p * (PEN_KEYS.length - 1)));
    const lp = p * (PEN_KEYS.length - 1) - seg;
    return [
      lerp(PEN_KEYS[seg][0], PEN_KEYS[seg + 1][0], lp),
      lerp(PEN_KEYS[seg][1], PEN_KEYS[seg + 1][1], lp),
    ];
  };
  const [penX, penY] = penAt(sigP);
  const penVisible = f >= SIG[0] - 6 && f <= SIG[1] + 16;
  const track: TrackSegment[] = [
    {start: 0, end: TOTAL, pose: () => sitPose(1), blendIn: 1, blendOut: 0, replace: true},
    {start: 0, end: TOTAL, pose: () => ({headTilt: 7, lean: 4}), blendIn: 1, blendOut: 0},
    {
      start: SIG[0] - 14, end: SIG[1] + 18,
      pose: (fr) => ({
        headTilt: 14,
        armNear: {sh: -42 + 4 * Math.sin(fr * 0.5), el: -30 + 3 * Math.sin(fr * 0.5 + 1)},
      }),
      blendIn: 10, blendOut: 12,
    },
    {start: HIGHLIGHT[0], end: TOTAL, pose: () => reactPose('neutral', 0.5), blendIn: 16, blendOut: 0},
  ];
  return (
    <div style={{position: 'absolute', inset: 0}}>
      {/* office wall + window with blinds */}
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #14203400 0%, rgba(0,0,0,0.25) 100%), linear-gradient(180deg, #16233A, #0C1526)'}} />
      <div style={{position: 'absolute', left: 668, top: 26, width: 196, height: 218, backgroundColor: '#0A1322', border: `2px solid ${EDGE}`, borderRadius: 6, overflow: 'hidden'}}>
        {Array.from({length: 9}).map((_, i) => (
          <div key={i} style={{position: 'absolute', left: 0, right: 0, top: 12 + i * 24, height: 9, backgroundColor: 'rgba(120,160,220,0.13)'}} />
        ))}
        <div style={{position: 'absolute', left: 30, top: 60, width: 46, height: 46, borderRadius: '50%', backgroundColor: 'rgba(220,232,250,0.20)'}} />
      </div>
      {/* the document, standing on the desk */}
      <div
        style={{
          position: 'absolute',
          left: 262,
          top: 22,
          width: 380,
          height: 282,
          backgroundColor: PAPER,
          borderRadius: 5,
          transform: 'rotate(-1.5deg)',
          boxShadow: '0 18px 30px rgba(0,0,0,0.55)',
          padding: '16px 26px',
          boxSizing: 'border-box',
        }}
      >
        <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 19.5, letterSpacing: 1.6, color: INK}}>
          EXECUTIVE ORDER 14256
        </div>
        <div style={{fontFamily: 'Inter', fontWeight: 700, fontSize: 12, letterSpacing: 2.6, color: '#7A7264', marginTop: 3}}>
          THE WHITE HOUSE · WASHINGTON
        </div>
        <div style={{marginTop: 10, borderTop: '2.5px solid rgba(35,32,42,0.55)'}} />
        {[300, 262].map((w, i) => (
          <div key={i} style={{marginTop: 9, width: w, height: 7.5, borderRadius: 4, backgroundColor: 'rgba(35,32,42,0.20)'}} />
        ))}
        <div style={{marginTop: 12, fontFamily: 'Inter', fontWeight: 700, fontSize: 12, letterSpacing: 2.0, color: '#7A7264', whiteSpace: 'nowrap'}}>
          DUTY-FREE DE MINIMIS — TERMINATED:
        </div>
        <div style={{position: 'relative', marginTop: 5, padding: '5px 8px', marginLeft: -8}}>
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 2,
              width: `${hlP * 100}%`,
              height: 'calc(100% - 4px)',
              backgroundColor: 'rgba(251,119,1,0.38)',
              borderRadius: 3,
            }}
          />
          <div style={{position: 'relative', fontFamily: 'Inter', fontWeight: 800, fontSize: 20.5, lineHeight: 1.3, color: INK}}>
            DE MINIMIS ENDS —
            <br />
            CHINA &amp; HONG KONG
          </div>
        </div>
        {/* signature */}
        <div style={{position: 'absolute', left: 26, bottom: 10, width: 200, height: 42}}>
          <div style={{fontFamily: 'Inter', fontWeight: 700, fontSize: 10.5, letterSpacing: 2.2, color: '#7A7264'}}>SIGNED:</div>
          <svg width="200" height="30" viewBox="0 0 200 30" style={{marginTop: 1}}>
            <path
              d="M4,22 C30,4 44,28 66,13 C84,1 92,25 118,15 C140,6 150,22 176,12 L196,16"
              fill="none"
              stroke="#2A3550"
              strokeWidth="2.6"
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray={100}
              strokeDashoffset={100 * (1 - sigP)}
            />
          </svg>
          {penVisible && (
            <div
              style={{
                position: 'absolute',
                left: penX - 3,
                top: penY - 26,
                width: 7,
                height: 34,
                borderRadius: 3,
                background: 'linear-gradient(180deg, #3A3F4A, #14171D)',
                transform: 'rotate(24deg)',
                transformOrigin: '50% 100%',
                boxShadow: '0 2px 4px rgba(0,0,0,0.4)',
              }}
            />
          )}
        </div>
        {/* seal */}
        {sealP > 0 && (
          <div
            style={{
              position: 'absolute',
              right: 24,
              bottom: 18,
              width: 58,
              height: 58,
              borderRadius: '50%',
              border: `3px solid ${GOLD}`,
              background: 'radial-gradient(circle, rgba(245,185,63,0.30) 0%, rgba(245,185,63,0.10) 70%)',
              transform: `scale(${0.6 + 0.4 * EO(sealP)})`,
              opacity: sealP,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg width="30" height="30" viewBox="0 0 30 30">
              <polygon points="15,3 18,11 27,11 20,17 22.5,26 15,20.5 7.5,26 10,17 3,11 12,11" fill={GOLD} opacity={0.85} />
            </svg>
          </div>
        )}
      </div>
      {/* the signer, seated behind the desk */}
      <div style={{position: 'absolute', left: 92, top: 68}}>
        <CharacterRig spec={PRESIDENT} pose={evalTrack(track, f, 5)} height={320} />
      </div>
      {/* desk */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 296, height: 92, background: 'linear-gradient(180deg, #3A2A1C, #20160F)', borderTop: '3px solid #57402A', boxShadow: '0 -8px 22px rgba(0,0,0,0.35)'}} />
      <div style={{position: 'absolute', left: 700, top: 268, width: 92, height: 10, borderRadius: 3, backgroundColor: '#E9E2D2', transform: 'rotate(-2deg)', opacity: 0.75}} />
      <div style={{position: 'absolute', left: 706, top: 280, width: 92, height: 10, borderRadius: 3, backgroundColor: '#DCD4C2', transform: 'rotate(1.5deg)', opacity: 0.6}} />
      <FlickerLight x={838} y={252} r={130} f={f} seed={13} intensity={0.55} />
      <div style={{position: 'absolute', left: 826, top: 246, width: 24, height: 14, borderRadius: '10px 10px 3px 3px', backgroundColor: '#8A5A2B'}} />
      <div style={{position: 'absolute', left: 836, top: 260, width: 4, height: 38, backgroundColor: '#5C4326'}} />
    </div>
  );
};

// ============================ CARD 2 — the billboards ============================

const BOARDS = [
  {x: 24, w: 150, top: 118, lines: ['TEMU'], size: 46, bebas: true},
  {x: 196, w: 252, top: 92, lines: ['SHOP LIKE A', 'BILLIONAIRE'], size: 23, bebas: false},
  {x: 470, w: 140, top: 126, lines: ['TEMU'], size: 42, bebas: true},
  {x: 632, w: 122, top: 100, lines: ['FREE', 'SHIPPING'], size: 18, bebas: false},
  {x: 776, w: 108, top: 130, lines: ['TEMU'], size: 33, bebas: true},
];

const BillboardsContent: React.FC<{f: number}> = ({f}) => {
  const moonP = prog(f, 388, 440);
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #0A1322, #060A13 75%)'}} />
      {Array.from({length: 16}).map((_, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: rnd(i * 3.3) * 860 + 16,
            top: rnd(i * 7.1) * 120 + 10,
            width: 3,
            height: 3,
            borderRadius: '50%',
            backgroundColor: '#DCE8FA',
            opacity: 0.16 + 0.3 * Math.abs(Math.sin(f * 0.05 + i * 1.9)),
          }}
        />
      ))}
      <div style={{position: 'absolute', left: 806, top: 26, width: 40, height: 40, borderRadius: '50%', backgroundColor: '#E8EEF6', opacity: 0.25 + 0.75 * moonP, boxShadow: `0 0 34px rgba(220,232,250,${0.3 * moonP})`}} />
      {BOARDS.map((b, i) => {
        const offF = BOARDS_OFF[i];
        const dying = prog(f, offF - 6, offF);
        const dead = f >= offF;
        const flick = dead ? 0 : dying > 0 ? (Math.sin(f * 3.4 + i * 2.0) > 0 ? 1 : 0.25) : 1;
        const pulse = 0.9 + 0.1 * Math.sin(f * 0.07 + i * 1.7);
        const lit = dead ? 0 : flick * pulse;
        return (
          <div key={i}>
            <div style={{position: 'absolute', left: b.x + b.w / 2 - 5, top: b.top + 96, width: 10, height: 340 - (b.top + 96), backgroundColor: '#1B2637'}} />
            <div
              style={{
                position: 'absolute',
                left: b.x,
                top: b.top,
                width: b.w,
                height: 96,
                borderRadius: 8,
                background: dead ? '#121A29' : 'linear-gradient(160deg, #FF8A1E, #E85D00)',
                border: `2px solid ${dead ? '#26334A' : '#FFB066'}`,
                boxShadow: dead ? 'none' : `0 0 ${30 * lit}px rgba(251,119,1,${0.5 * lit})`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                opacity: dead ? 1 : 0.35 + 0.65 * lit,
              }}
            >
              {b.lines.map((ln, li) => (
                <div
                  key={li}
                  style={{
                    fontFamily: b.bebas ? 'Bebas Neue' : 'Inter',
                    fontWeight: b.bebas ? 400 : 800,
                    fontSize: b.size,
                    letterSpacing: b.bebas ? 3 : 1.2,
                    lineHeight: 1.12,
                    color: dead ? '#39445C' : '#FFF',
                    textShadow: dead ? 'none' : '0 2px 8px rgba(120,40,0,0.45)',
                  }}
                >
                  {ln}
                </div>
              ))}
            </div>
            {!dead && (
              <div style={{position: 'absolute', left: b.x - 8, top: 322, width: b.w + 16, height: 16, borderRadius: '50%', background: `radial-gradient(ellipse at center, rgba(251,119,1,${0.16 * lit}) 0%, rgba(251,119,1,0) 70%)`}} />
            )}
          </div>
        );
      })}
      {/* street */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 340, height: 48, backgroundColor: '#0A0F18'}} />
      {Array.from({length: 9}).map((_, i) => (
        <div key={i} style={{position: 'absolute', left: 30 + i * 104, top: 362, width: 52, height: 5, borderRadius: 3, backgroundColor: 'rgba(220,230,250,0.14)'}} />
      ))}
      {/* street lamps stay on */}
      {[120, 700].map((x, i) => (
        <div key={i}>
          <div style={{position: 'absolute', left: x, top: 268, width: 5, height: 76, backgroundColor: '#232F45'}} />
          <FlickerLight x={x + 2} y={262} r={74} f={f} seed={21 + i * 3} intensity={0.7} />
          <div style={{position: 'absolute', left: x - 5, top: 256, width: 15, height: 10, borderRadius: 5, backgroundColor: '#FFD9AE'}} />
        </div>
      ))}
      {/* one onlooker watches the lights die */}
      <div style={{position: 'absolute', left: 786, top: 292}}>
        <CharacterRig spec={CAST.worker} pose={evalTrack([{start: 0, end: TOTAL, pose: () => ({headTilt: -7}), blendIn: 1, blendOut: 0}], f, 9)} height={96} detail="low" flip />
      </div>
    </div>
  );
};

// ============================ CARD 3 — the checkout ============================

const TYPE_STR = 'IMPORT CHARGES +145%';

const CheckoutContent: React.FC<{f: number}> = ({f}) => {
  const typeP = prog(f, TYPE[0], TYPE[1]);
  const chars = Math.floor(typeP * TYPE_STR.length);
  const typed = TYPE_STR.slice(0, chars);
  const charges = 14.5 * (typeP * typeP * (3 - 2 * typeP)); // smoothstep: counts WITH the typing
  const total = 10 + charges;
  const lockP = prog(f, TOTAL_LOCK, TOTAL_LOCK + 11);
  const lockScale = 1 + 0.13 * Math.sin(Math.min(1, lockP) * Math.PI);
  const pricePulse = 1 + 0.16 * Math.sin(prog(f, PRICE_PULSE, PRICE_PULSE + 16) * Math.PI);
  const tagP = prog(f, TAG_BIGGER, TAG_BIGGER + 12);
  const caretOn = f >= TYPE[0] - 4 && f <= TYPE[1] + 26 && Math.sin(f * 0.55) > -0.2;
  // sales chart: flat segment draws as the card lands; the dip draws on "Sales fell"
  const flatP = prog(f, 392, 446);
  const dipP = prog(f, DIP[0], DIP[1]);
  const FLAT: [number, number][] = [[24, 96], [150, 91], [238, 97], [298, 93]];
  const DIPSEG: [number, number][] = [[298, 93], [352, 128], [428, 192]];
  const segPath = (pts: [number, number][]) => pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0]},${p[1]}`).join(' ');
  // the dot rides the line's drawing tip at all times (house rule):
  // along the flat while it draws, parked at the join, then down the dip
  const flatDot = (p: number): [number, number] => {
    const total = 3;
    const seg = Math.min(total - 1, Math.floor(p * total));
    const lp = p * total - seg;
    return [
      lerp(FLAT[seg][0], FLAT[seg + 1][0], lp),
      lerp(FLAT[seg][1], FLAT[seg + 1][1], lp),
    ];
  };
  const dipDot: [number, number] =
    dipP > 0
      ? dipP < 0.5
        ? [lerp(298, 352, EO(dipP * 2)), lerp(93, 128, EO(dipP * 2))]
        : [lerp(352, 428, EO((dipP - 0.5) * 2)), lerp(128, 192, EO((dipP - 0.5) * 2))]
      : flatDot(flatP);
  const dipLabelP = prog(f, DIP_LABEL, DIP_LABEL + 9);
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #0D1626, #0A101D)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 348, height: 40, backgroundColor: '#131C2E'}} />
      {/* the phone */}
      <div style={{position: 'absolute', left: 54, top: 8, width: 298, height: 372, borderRadius: 30, backgroundColor: '#05070C', border: '2.5px solid #2A3648', boxShadow: '0 20px 34px rgba(0,0,0,0.5)', padding: 11, boxSizing: 'border-box'}}>
        <div style={{height: '100%', borderRadius: 21, backgroundColor: '#0E1728', padding: '16px 17px', boxSizing: 'border-box', position: 'relative', overflow: 'hidden'}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 9}}>
            <div style={{width: 17, height: 17, borderRadius: 5, backgroundColor: ORANGE}} />
            <span style={{fontFamily: 'Bebas Neue', fontSize: 24, letterSpacing: 2.5, color: TEXT}}>TEMU</span>
            <span style={{marginLeft: 'auto', fontFamily: 'Inter', fontWeight: 700, fontSize: 12, letterSpacing: 2, color: MUTED}}>CHECKOUT</span>
          </div>
          {/* item */}
          <div style={{marginTop: 15, backgroundColor: '#16223A', borderRadius: 12, padding: '12px 13px', display: 'flex', alignItems: 'center', gap: 12}}>
            <div style={{width: 50, height: 50, borderRadius: 10, background: 'linear-gradient(160deg, #FF8A1E, #E85D00)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <div style={{width: 24, height: 34, border: '3px solid rgba(255,255,255,0.9)', borderRadius: 5}} />
            </div>
            <div>
              <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 16.5, color: TEXT}}>PHONE CASE</div>
              <div style={{fontFamily: 'Inter', fontWeight: 600, fontSize: 12, color: MUTED, marginTop: 2}}>Glossy · Black</div>
            </div>
            <div style={{marginLeft: 'auto', textAlign: 'right'}}>
              <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 19, color: tagP > 0.5 ? MUTED : TEXT, transform: `scale(${pricePulse})`}}>
                $10.00
              </div>
              {f >= PRICE_PULSE && (
                <div style={{display: 'flex', alignItems: 'center', gap: 4, justifyContent: 'flex-end', marginTop: 2}}>
                  <div style={{width: 0, height: 0, borderLeft: '5px solid transparent', borderRight: '5px solid transparent', borderBottom: `8px solid ${LOSS}`}} />
                  <span style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 10, letterSpacing: 0.6, color: '#FF8A7A', whiteSpace: 'nowrap'}}>PRICES UP</span>
                </div>
              )}
            </div>
          </div>
          {/* shipping */}
          <div style={{marginTop: 14, display: 'flex', justifyContent: 'space-between', fontFamily: 'Inter', fontWeight: 700, fontSize: 14.5}}>
            <span style={{color: MUTED, letterSpacing: 1.2}}>SHIPPING</span>
            <span style={{color: '#4CC38A'}}>FREE</span>
          </div>
          {/* the typed line */}
          <div style={{marginTop: 11, minHeight: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
            <span style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 14, letterSpacing: 0.2, color: ORANGE_B, whiteSpace: 'nowrap'}}>
              {typed}
              {caretOn && <span style={{color: TEXT}}>▌</span>}
            </span>
            {f >= TYPE[0] && (
              <span style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 15.5, color: '#FF8A7A', whiteSpace: 'nowrap'}}>
                ${charges.toFixed(2)}
              </span>
            )}
          </div>
          {tagP > 0 && (
            <div style={{marginTop: 5, opacity: tagP, transform: `translateY(${6 * (1 - tagP)}px)`}}>
              <span style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 11.5, letterSpacing: 1.6, color: LOSS, border: `1.5px solid ${LOSS}`, borderRadius: 20, padding: '3px 10px'}}>
                MORE THAN THE ITEM ITSELF
              </span>
            </div>
          )}
          <div style={{marginTop: 13, borderTop: '2px solid rgba(154,167,189,0.25)'}} />
          <div style={{marginTop: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
            <span style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 15, letterSpacing: 2, color: MUTED}}>TOTAL</span>
            <span
              style={{
                fontFamily: 'Bebas Neue',
                fontSize: 37,
                letterSpacing: 1,
                color: lockP > 0 ? ORANGE_B : TEXT,
                transform: `scale(${lockScale})`,
                display: 'inline-block',
                textShadow: lockP > 0 ? '0 0 16px rgba(251,119,1,0.5)' : 'none',
              }}
            >
              ${total.toFixed(2)}
            </span>
          </div>
          {/* buy button dies once the charges land */}
          <div
            style={{
              position: 'absolute',
              left: 17,
              right: 17,
              bottom: 16,
              height: 44,
              borderRadius: 22,
              background: lockP > 0 ? '#2A3648' : 'linear-gradient(90deg, #FF8A1E, #FB7701)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `scale(${lockP > 0 || f >= TYPE[0] ? 1 : 1 + 0.025 * Math.sin(f * 0.16)})`,
            }}
          >
            <span style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 15.5, letterSpacing: 2.5, color: lockP > 0 ? MUTED : '#2A1503'}}>
              BUY NOW
            </span>
          </div>
        </div>
      </div>
      {/* the sales chart */}
      <div style={{position: 'absolute', left: 396, top: 26, width: 452, height: 322, backgroundColor: '#0B1322', border: `2.5px solid ${EDGE}`, borderRadius: 12, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 22, top: 15, fontFamily: 'Inter', fontWeight: 800, fontSize: 15, letterSpacing: 2.2, color: MUTED}}>
          TEMU · US SALES
        </div>
        <div style={{position: 'absolute', right: 22, top: 17, fontFamily: 'Inter', fontWeight: 700, fontSize: 11.5, letterSpacing: 1.6, color: MUTED, opacity: 0.8}}>
          WEEKLY INDEX
        </div>
        {[96, 146, 196].map((y, i) => (
          <div key={i} style={{position: 'absolute', left: 24, right: 24, top: y, height: 1.5, backgroundColor: 'rgba(70,100,140,0.20)'}} />
        ))}
        <div style={{position: 'absolute', left: 8, top: 76, fontFamily: 'Inter', fontWeight: 700, fontSize: 11, color: MUTED}}>100</div>
        <div style={{position: 'absolute', left: 14, top: 182, fontFamily: 'Inter', fontWeight: 700, fontSize: 11, color: MUTED}}>83</div>
        <svg style={{position: 'absolute', inset: 0}} width="452" height="322" viewBox="0 0 452 322">
          <path d={segPath(FLAT)} fill="none" stroke={ORANGE} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" pathLength={100} strokeDasharray={100} strokeDashoffset={100 * (1 - flatP)} />
          <path d={segPath(DIPSEG)} fill="none" stroke={LOSS} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" pathLength={100} strokeDasharray={100} strokeDashoffset={100 * (1 - dipP)} />
        </svg>
        {flatP > 0 && (
          <div style={{position: 'absolute', left: dipDot[0] - 9, top: dipDot[1] - 9, width: 18, height: 18, borderRadius: '50%', backgroundColor: '#FFD9AE', border: `4px solid ${dipP > 0 ? LOSS : ORANGE}`, boxShadow: '0 0 14px rgba(251,119,1,0.6)'}} />
        )}
        {dipLabelP > 0 && (
          <div style={{position: 'absolute', left: 252, top: 208, opacity: dipLabelP, transform: `scale(${0.7 + 0.3 * EO(dipLabelP)})`, transformOrigin: '0 50%'}}>
            <span style={{fontFamily: 'Bebas Neue', fontSize: 56, color: LOSS, letterSpacing: 1}}>−17%</span>
            <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 12.5, letterSpacing: 2.2, color: '#FF8A7A', marginTop: -4}}>
              IN ONE WEEK
            </div>
          </div>
        )}
        <div style={{position: 'absolute', left: 22, bottom: 13, fontFamily: 'Inter', fontWeight: 700, fontSize: 11, letterSpacing: 1.4, color: MUTED, opacity: 0.85}}>
          SOURCE: BLOOMBERG CARD DATA · REPORTED
        </div>
      </div>
    </div>
  );
};

// ============================ CARD 4 — the door ============================

// belt travel-time: runs with the frame until the slam, then eases to a stop
const travelT = (f: number) => {
  if (f <= SLAM) return f;
  if (f >= SLAM + 40) return SLAM + 23;
  return SLAM + 23 * EO(prog(f, SLAM, SLAM + 40));
};

interface StreamParcel {
  spawn: number;
  speed: number;
  size: number;
  rest?: number; // post-slam resting x (queue parcels)
  through?: boolean; // slips through the gap before the slam
  hero?: 'bounce' | 'brake';
}
const STREAM: StreamParcel[] = [
  {spawn: 724, speed: 3.95, size: 36, through: true},
  {spawn: 760, speed: 3.9, size: 40, through: true},
  {spawn: 796, speed: 3.62, size: 52, hero: 'bounce'},
  {spawn: 824, speed: 3.58, size: 46, hero: 'brake', rest: 356},
  {spawn: 852, speed: 3.3, size: 44, rest: 300},
  {spawn: 874, speed: 3.45, size: 38, rest: 225},
  {spawn: 896, speed: 3.25, size: 48, rest: 139},
  {spawn: 918, speed: 3.4, size: 40, rest: 68},
];

const DoorContent: React.FC<{f: number}> = ({f}) => {
  const ajar = 17 * (1 - Easing.in(Easing.cubic)(prog(f, SLAM - 6, SLAM)));
  const glow = 1 - prog(f, SLAM - 2, SLAM + 1);
  const shakeAmp = f >= SLAM && f < SLAM + 18 ? 6 * (1 - (f - SLAM) / 18) : 0;
  const shX = Math.sin(f * 2.7) * shakeAmp;
  const shY = Math.cos(f * 2.2) * shakeAmp * 0.55;
  const latchP = EO(prog(f, LATCH[0], LATCH[1]));
  const lockP = prog(f, LOCK, LOCK + 10);
  const beltOff = (travelT(f) * 3.3) % 46;
  const endDim = prog(f, 1090, 1178);
  // duty parcel: rolls in on the floor lane, is stamped, is turned away
  const dutyX =
    f < DUTY_IN[1]
      ? -70 + (388 + 70) * EO(prog(f, DUTY_IN[0], DUTY_IN[1]))
      : f < DUTY_OUT[0]
        ? 388
        : 388 - (388 + 90) * EIO(prog(f, DUTY_OUT[0], DUTY_OUT[1]));
  const stampP = prog(f, STAMP, STAMP + 6);
  const planeP = prog(f, PLANE_F[0], PLANE_F[1]);
  return (
    <div style={{position: 'absolute', inset: 0, transform: `translate(${shX}px, ${shY}px)`}}>
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #111B2E, #0A111F)'}} />
      {/* lintel plate */}
      <div style={{position: 'absolute', left: 250, top: 10, width: 400, height: 40, backgroundColor: '#22314C', border: `2px solid ${EDGE}`, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 14px rgba(0,0,0,0.4)'}}>
        <span style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 16.5, letterSpacing: 1.8, color: glow > 0.4 ? '#C7D3E8' : '#5A6B8A'}}>
          DE MINIMIS · UNDER $800 — NO TAX
        </span>
      </div>
      {/* the door */}
      <div style={{position: 'absolute', left: 480, top: 58, width: 300, height: 260}}>
        <div style={{position: 'absolute', inset: -8, border: `5px solid #3D5478`, borderRadius: 6}} />
        {/* light spilling from the gap */}
        {glow > 0 && (
          <>
            <div style={{position: 'absolute', left: 118, top: 0, width: 64, height: 260, background: 'linear-gradient(180deg, #FFD9AE, #FF9A3D)', opacity: 0.9 * glow, boxShadow: `0 0 44px rgba(255,154,61,${0.8 * glow})`}} />
            <div style={{position: 'absolute', left: 66, top: 252, width: 168, height: 22, borderRadius: '50%', background: `radial-gradient(ellipse at center, rgba(255,154,61,${0.34 * glow}) 0%, rgba(255,154,61,0) 70%)`}} />
          </>
        )}
        {[-1, 1].map((side) => (
          <div
            key={side}
            style={{
              position: 'absolute',
              left: side < 0 ? 0 : 150,
              top: 0,
              width: 150,
              height: 260,
              background: 'linear-gradient(160deg, #35496A, #24344F)',
              border: '2px solid #43597C',
              boxSizing: 'border-box',
              transform: `translateX(${side * ajar}px)`,
            }}
          >
            {[36, 108, 180].map((rx) => (
              <div key={rx} style={{position: 'absolute', left: rx, top: 14, bottom: 14, width: 5, borderRadius: 3, backgroundColor: 'rgba(10,16,28,0.4)'}} />
            ))}
            <div style={{position: 'absolute', left: side < 0 ? 'auto' : 12, right: side < 0 ? 12 : 'auto', top: 118, width: 52, height: 11, borderRadius: 6, backgroundColor: '#546C92'}} />
            {[
              [10, 10], [128, 10], [10, 238], [128, 238],
            ].map(([rx, ry], ri) => (
              <div key={ri} style={{position: 'absolute', left: rx, top: ry, width: 8, height: 8, borderRadius: '50%', backgroundColor: '#5E7699'}} />
            ))}
          </div>
        ))}
        {/* latch bar + padlock */}
        {latchP > 0 && (
          <div style={{position: 'absolute', left: 18, top: 104, width: 264, height: 21, borderRadius: 5, background: 'linear-gradient(180deg, #546C92, #3A4E6C)', border: '2px solid #637DA3', transform: `translateX(${300 * (1 - latchP)}px)`, boxShadow: '0 5px 10px rgba(0,0,0,0.45)'}} />
        )}
        {lockP > 0 && (
          <div style={{position: 'absolute', left: 128, top: 128 + 26 * (1 - EO(lockP)), opacity: lockP}}>
            <svg width="44" height="52" viewBox="0 0 44 52">
              <path d="M10,24 v-6 a12,12 0 0 1 24,0 v6" fill="none" stroke="#8FA3C2" strokeWidth="5.5" />
              <rect x="4" y="24" width="36" height="27" rx="5" fill={GOLD} stroke={GOLD_B} strokeWidth="2" />
              <circle cx="22" cy="35" r="4" fill="#5C4310" />
              <rect x="20" y="35" width="4" height="8" fill="#5C4310" />
            </svg>
          </div>
        )}
      </div>
      {/* slam dust */}
      {f >= SLAM && f < SLAM + 32 &&
        [0, 1, 2, 3, 4].map((i) => {
          const dp = prog(f, SLAM + i * 2, SLAM + 26 + i * 2);
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: 500 + i * 62 + rnd(i * 3.7) * 22,
                top: 306 - dp * 16,
                width: 12 + dp * 30,
                height: 12 + dp * 30,
                borderRadius: '50%',
                backgroundColor: `rgba(180,190,210,${0.30 * (1 - dp)})`,
              }}
            />
          );
        })}
      {/* conveyor */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 318, height: 70, backgroundColor: '#182238', borderTop: '3px solid #2A3A58'}}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: 'repeating-linear-gradient(90deg, transparent 0px, transparent 40px, rgba(255,255,255,0.055) 40px, rgba(255,255,255,0.055) 46px)',
            backgroundPositionX: beltOff,
          }}
        />
        <div style={{position: 'absolute', left: 0, right: 0, top: 8, height: 3, backgroundColor: 'rgba(140,170,220,0.20)'}} />
      </div>
      {/* the parcel stream */}
      {STREAM.map((p, i) => {
        if (f < p.spawn) return null;
        const xFree = -60 + (f - p.spawn) * p.speed;
        let x = xFree;
        let yOff = 0;
        let rot = Math.sin(f * 0.22 + i * 2.4) * 2.2;
        let opacity = 1 - 0.6 * endDim;
        if (p.through) {
          opacity *= 1 - prog(xFree, 436, 478); // slips behind the door's face as it enters
          if (xFree > 500) return null;
        } else if (p.hero === 'bounce') {
          if (f >= SLAM) {
            const bp = prog(f, SLAM, SLAM + 34);
            const eb = EO(bp);
            x = lerp(xFree, 236, eb);
            yOff = -52 * Math.sin(Math.min(1, bp) * Math.PI) + 15 * eb;
            rot = -17 * eb;
          }
        } else if (f >= SLAM) {
          const rest = p.rest ?? xFree;
          x = lerp(-60 + (SLAM - p.spawn) * p.speed, rest, EO(prog(f, SLAM, SLAM + 40)));
          rot *= 1 - prog(f, SLAM, SLAM + 30);
          if (p.hero === 'brake') rot = 7 * Math.sin(prog(f, SLAM, SLAM + 22) * Math.PI) + rot * 0.3;
        }
        const bob = p.hero === 'bounce' && f >= SLAM ? 0 : Math.abs(Math.sin(f * 0.3 + i * 2.4)) * 2.5;
        return (
          <ParcelGlyph
            key={i}
            x={x}
            y={318 - p.size * 0.78 - bob + yOff}
            s={p.size}
            rot={rot}
            opacity={opacity}
          />
        );
      })}
      {/* the duty parcel on the floor lane */}
      {f >= DUTY_IN[0] && f <= DUTY_OUT[1] + 4 && (
        <div style={{position: 'absolute', left: dutyX, top: 330, opacity: 1 - prog(f, DUTY_OUT[1] - 6, DUTY_OUT[1] + 4)}}>
          <ParcelGlyph x={0} y={0} s={54} />
          {stampP > 0 && (
            <div
              style={{
                position: 'absolute',
                left: 2,
                top: 4,
                transform: `rotate(-9deg) scale(${1.7 - 0.7 * EO(stampP)})`,
                opacity: stampP,
                border: `3.5px solid ${ORANGE}`,
                borderRadius: 5,
                padding: '3px 9px',
                backgroundColor: 'rgba(20,10,2,0.35)',
              }}
            >
              <span style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 16.5, letterSpacing: 1.6, color: ORANGE_B, whiteSpace: 'nowrap'}}>
                DUTY DUE
              </span>
            </div>
          )}
        </div>
      )}
      {/* a plane turns away over the hall */}
      {planeP > 0 && planeP < 1 && (
        <div style={{opacity: 0.55 * Math.sin(planeP * Math.PI)}}>
          <VehicleOnPath
            path={[
              {x: -160, y: 74},
              {x: 260, y: 44},
              {x: 620, y: -30},
            ]}
            f={f}
            start={PLANE_F[0]}
            dur={PLANE_F[1] - PLANE_F[0]}
            kind="plane"
            color="#0D1524"
            scale={0.62}
          />
        </div>
      )}
      {/* the hall dims as the shipping stops */}
      <div style={{position: 'absolute', inset: 0, backgroundColor: `rgba(3,5,10,${0.38 * endDim})`, pointerEvents: 'none'}} />
    </div>
  );
};

// ============================ the card shell ============================

const CardShell: React.FC<{
  f: number;
  idx: number;
  date: string;
  title: string;
  ghost: string;
  children: React.ReactNode;
}> = ({f, idx, date, title, ghost, children}) => {
  const c = CARDS[idx];
  const flipP = prog(f, FLIP[idx], LAND[idx]);
  const flipE = Easing.out(Easing.back(1.25))(flipP);
  const done = f >= (FLIP[idx + 1] ?? TOTAL + 999);
  return (
    <div style={{position: 'absolute', left: c.x, top: c.y, width: CARD_W, height: CARD_H}}>
      {/* the empty slot */}
      <div style={{position: 'absolute', inset: 0, border: '2.5px dashed rgba(70,100,140,0.4)', borderRadius: 14, backgroundColor: 'rgba(10,17,30,0.5)', overflow: 'hidden'}}>
        <div style={{position: 'absolute', right: 18, bottom: -38, fontFamily: 'Bebas Neue', fontSize: 190, color: 'rgba(120,150,200,0.07)'}}>
          {ghost}
        </div>
      </div>
      {flipP > 0 && (
        <div style={{position: 'absolute', inset: 0, perspective: 1500}}>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              transform: `rotateX(${-84 * (1 - flipE)}deg)`,
              transformOrigin: '50% 0%',
              opacity: Math.min(1, flipP * 2.2),
              backgroundColor: '#0C1526',
              border: `2.5px solid ${done ? '#3A2E33' : EDGE}`,
              borderRadius: 14,
              overflow: 'hidden',
              boxShadow: '0 24px 44px rgba(0,0,0,0.5)',
            }}
          >
            {/* date tab */}
            <div style={{height: 62, display: 'flex', alignItems: 'center', gap: 18, padding: '0 24px', backgroundColor: '#101B31', borderBottom: `2px solid ${EDGE}`}}>
              <span style={{fontFamily: 'Bebas Neue', fontSize: 39, letterSpacing: 2, color: done ? '#8A6A5E' : ORANGE_B}}>
                {date}
              </span>
              <span style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 17.5, letterSpacing: 2.6, color: done ? MUTED : TEXT}}>
                {title}
              </span>
              <span
                style={{
                  marginLeft: 'auto',
                  width: 13,
                  height: 13,
                  borderRadius: '50%',
                  backgroundColor: done ? LOSS : ORANGE,
                  boxShadow: done ? 'none' : '0 0 12px rgba(251,119,1,0.8)',
                }}
              />
            </div>
            <div style={{position: 'relative', height: CARD_H - 62, overflow: 'hidden'}}>{children}</div>
            {done && <div style={{position: 'absolute', inset: 0, backgroundColor: 'rgba(4,6,12,0.28)', pointerEvents: 'none'}} />}
          </div>
        </div>
      )}
    </div>
  );
};

// ============================ the board ============================

const Board: React.FC<{f: number}> = ({f}) => {
  const fill =
    f < FLIP[0] ? 0 : 0.08 + 0.84 * clamp01((f - FLIP[0]) / (LOCK - FLIP[0]));
  const nodes = [
    {label: '2 APR', at: 0.08},
    {label: '9 APR', at: 0.36},
    {label: '25 APR', at: 0.64},
    {label: '2 MAY', at: 0.92},
  ];
  return (
    <div style={{position: 'absolute', left: 145, top: 85, width: 1900, height: 1060}}>
      <div style={{position: 'absolute', inset: 0, backgroundColor: '#0D1626', border: `3px solid ${EDGE}`, borderRadius: 16, boxShadow: '0 34px 70px rgba(0,0,0,0.6)'}} />
      {/* header */}
      <div style={{position: 'absolute', left: 56, top: 26, fontFamily: 'Bebas Neue', fontSize: 56, letterSpacing: 5, color: TEXT}}>
        THE COUNTDOWN
      </div>
      <div style={{position: 'absolute', left: 58, top: 92, fontFamily: 'Inter', fontWeight: 800, fontSize: 15.5, letterSpacing: 3.4, color: ORANGE_B}}>
        APRIL – MAY 2025 · THE LOOPHOLE DIES
      </div>
      {/* countdown spine */}
      <div style={{position: 'absolute', left: 760, top: 58, width: 1060, height: 60}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 12, height: 4, borderRadius: 2, backgroundColor: 'rgba(70,100,140,0.35)'}} />
        <div style={{position: 'absolute', left: 0, top: 12, width: `${fill * 100}%`, height: 4, borderRadius: 2, backgroundColor: ORANGE, boxShadow: '0 0 10px rgba(251,119,1,0.6)'}} />
        {nodes.map((n, i) => {
          const lit = f >= FLIP[i];
          const counted = f >= (FLIP[i + 1] ?? LOCK);
          return (
            <div key={i} style={{position: 'absolute', left: `${n.at * 100}%`, top: 0, transform: 'translateX(-50%)', textAlign: 'center'}}>
              <div
                style={{
                  width: 27,
                  height: 27,
                  margin: '0 auto',
                  borderRadius: '50%',
                  backgroundColor: counted ? LOSS : lit ? ORANGE : '#1B2942',
                  border: `3px solid ${counted ? '#7A2A24' : lit ? '#FFB066' : EDGE}`,
                  boxShadow: lit && !counted ? '0 0 14px rgba(251,119,1,0.75)' : 'none',
                }}
              />
              <div style={{marginTop: 6, fontFamily: 'Inter', fontWeight: 800, fontSize: 13.5, letterSpacing: 1.6, color: counted ? '#C46A62' : lit ? TEXT : MUTED, whiteSpace: 'nowrap'}}>
                {n.label}
              </div>
            </div>
          );
        })}
      </div>
      <CardShell f={f} idx={0} date="2 APR 2025" title="THE ORDER IS SIGNED" ghost="02">
        <SigningContent f={f} />
      </CardShell>
      <CardShell f={f} idx={1} date="9 APR 2025" title="THE ADS GO DARK" ghost="09">
        <BillboardsContent f={f} />
      </CardShell>
      <CardShell f={f} idx={2} date="25 APR 2025" title="THE PRICES RISE" ghost="25">
        <CheckoutContent f={f} />
      </CardShell>
      <CardShell f={f} idx={3} date="2 MAY 2025" title="THE DOOR CLOSES" ghost="02">
        <DoorContent f={f} />
      </CardShell>
    </div>
  );
};

// ============================ the shot ============================

// camera targets: CARDS cx/cy are board-local; the board sits at
// (145, 85) in plane coords and the plane centre is (1094, 616), so
// cam = board offset + card centre - plane centre.
const camTo = (idx: number, dx = 0, dy = 0) => ({
  x: 145 + CARDS[idx].cx - 1094 + dx,
  y: 85 + CARDS[idx].cy - 616 + dy,
});
const CAM_KEYS = [
  {frame: 0, x: 0, y: 0, zoom: 1.0},
  {frame: 84, ...camTo(0), zoom: 1.52, ease: 'io' as const},
  {frame: 240, ...camTo(0), zoom: 1.61, ease: 'io' as const},
  {frame: 274, ...camTo(1), zoom: 1.52, ease: 'io' as const},
  {frame: 366, ...camTo(1), zoom: 1.57, ease: 'io' as const},
  {frame: 396, ...camTo(2), zoom: 1.52, ease: 'out' as const},
  {frame: 712, ...camTo(2, 36), zoom: 1.60, ease: 'io' as const},
  {frame: 846, ...camTo(2, 20), zoom: 1.56, ease: 'io' as const},
  {frame: 872, ...camTo(3), zoom: 1.52, ease: 'out' as const},
  {frame: 1006, ...camTo(3, 16, -8), zoom: 1.45, ease: 'io' as const},
  {frame: 1178, ...camTo(3, 44, -20), zoom: 1.38, ease: 'io' as const},
];

const Shot: React.FC<{g: number}> = ({g}) => {
  const f = g;
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <Camera25D keys={CAM_KEYS}>
        <Plane depth={0.4}>
          <div style={{position: 'absolute', left: -60, top: -60, width: 2320, height: 1360, background: 'linear-gradient(180deg, #05080F 0%, #0A1322 68%, #080D17 100%)'}} />
          <div
            style={{
              position: 'absolute',
              left: 120,
              top: 40,
              width: 900,
              height: 620,
              background: `radial-gradient(ellipse at center, rgba(251,119,1,${0.13 - 0.08 * prog(f, 380, 760)}) 0%, rgba(251,119,1,0) 70%)`,
            }}
          />
          {Array.from({length: 30}).map((_, i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: rnd(i * 6.3) * 2100 + 20,
                top: rnd(i * 4.9) * 1150 + 20,
                width: 3.2,
                height: 3.2,
                borderRadius: '50%',
                backgroundColor: '#B9CBE8',
                opacity: 0.10 + 0.16 * Math.abs(Math.sin(f * 0.03 + i * 2.3)),
              }}
            />
          ))}
        </Plane>
        <Plane depth={1}>
          <Board f={f} />
        </Plane>
        <Plane depth={1.18}>
          {Array.from({length: 22}).map((_, i) => {
            const dx = ((rnd(i * 8.7) * 2189 + f * (0.14 + rnd(i * 3.1) * 0.22)) % 2240) - 30;
            const dy = rnd(i * 5.3) * 1180 + 20 + Math.sin(f * 0.02 + i * 2.9) * 16;
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: dx,
                  top: dy,
                  width: 4 + rnd(i * 9.1) * 4,
                  height: 4 + rnd(i * 9.1) * 4,
                  borderRadius: '50%',
                  backgroundColor: 'rgba(200,214,235,0.10)',
                }}
              />
            );
          })}
        </Plane>
      </Camera25D>
    </AbsoluteFill>
  );
};

// ============================ captions ============================

type Cap = {from: number; to: number; segs: [string, boolean][]};
const CAPS: Cap[] = [
  {from: 0.0, to: 2.61, segs: [['And now the dates turn into ', false], ['a countdown', true], ['.', false]]},
  {from: 2.61, to: 6.88, segs: [['The ', false], ['second of April, 2025', true], [': the President signs the order —', false]]},
  {from: 6.88, to: 9.15, segs: [['the ', false], ['loophole dies', true], [' for China.', false]]},
  {from: 9.15, to: 12.93, segs: [['Ninth of April', true], [': Temu switches off its American advertising, almost overnight.', false]]},
  {from: 12.93, to: 14.52, segs: [['Twenty-fifth of April', true], [':', false]]},
  {from: 14.52, to: 15.93, segs: [['the ', false], ['prices rise', true], ['.', false]]},
  {from: 15.93, to: 19.4, segs: [['Import charges of up to ', false], ['one hundred and forty-five percent', true]]},
  {from: 19.59, to: 21.56, segs: [['appear at checkout', true], [' —', false]]},
  {from: 22.02, to: 24.69, segs: [['on some orders, ', false], ['the tax was bigger than the product', true], ['.', false]]},
  {from: 25.27, to: 27.84, segs: [['Sales fell ', false], ['seventeen percent', true], [' in a single week.', false]]},
  {from: 28.42, to: 30.64, segs: [['And on the ', false], ['second of May, 2025', true], [',', false]]},
  {from: 30.64, to: 31.96, segs: [['the ', false], ['door closed', true], ['.', false]]},
  {from: 31.96, to: 34.85, segs: [['Every parcel', true], [' from China would now pay.', false]]},
  {from: 34.85, to: 38.64, segs: [['Within weeks, Temu ', false], ['stopped shipping', true], [' from China to America altogether.', false]]},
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

export const TEMU_S13_FRAMES = TOTAL;

export const TemuScene13: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const coolGrade = prog(frame, 379, 720);
  const endGrade = prog(frame, 1050, 1178);
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <Shot g={frame} />
      {/* the orange drains as the countdown runs; the close darkens */}
      <div style={{position: 'absolute', inset: 0, backgroundColor: `rgba(8,14,28,${0.13 * coolGrade + 0.10 * endGrade})`, pointerEvents: 'none'}} />
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,0.42) 100%)', pointerEvents: 'none'}} />
      <Captions t={t} />
    </AbsoluteFill>
  );
};
