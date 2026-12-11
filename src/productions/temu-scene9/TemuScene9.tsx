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
  pointPose,
  raiseArmPose,
  turnPose,
  TrackSegment,
  FlickerLight,
  GlowWindow,
  SmokeEmitter,
} from '../../animation-system';

// TEMU — SCENE 9 (Ch2 beats 9-10, "The Magic, and the Peak"). 756 frames
// @30fps = 25.20s, timed to the MEASURED speech onsets in
// vo_parts/part2.mp3 (silencedetect -35dB d=0.18; fine pass -42dB
// d=0.07). Scene 9 = part2 130.40 -> 155.60. Phrase onsets (part2 s ->
// scene-local s): ordinary-shopper 130.27->-0.13 (already speaking at
// frame 0) · school-shoes 133.68->3.28 · kitchen-gadget 136.48->6.08 ·
// nobody-asked 138.58->8.18 · august 141.15->10.75 · walked-away
// 142.37->11.97 · eighteen-days 144.74->14.34 · richest ~145.5->15.1 ·
// 48.6-billion 147.70->17.30 · no-desk 150.43->20.03 · ran-nothing
// 151.80->21.40 · richer-tycoons 152.89->22.49 · speech ends
// 155.26->24.86.
// Two shots, one continuous crane between them. A: a warm kitchen table
// — a parent opens two orange parcels (school shoes, a kitchen gadget)
// while price tags flip in tied to the coffee cup and the parcel; a
// child bounces at the shoes. B: the camera rises through the ceiling
// into a night skyline where the CHINA RICH LIST is a physical board:
// five planks grow, HUANG's plank physically climbs past the others to
// the top row, a crown of light settles on it, a calendar card flips up
// "18 DAYS" (its page trembles at the end — foreshadowing Scene 12),
// and $48.6 BILLION is engraved on a brass plaque. Below, an empty desk
// in a pool of light: its lamp clicks off on "He ran nothing."
// Figures per FACTS.md: #5 Huang richest in China at $48.6B, held 18
// days, Aug 2024, Bloomberg Billionaires Index — VERIFIED, attributed
// on the board itself. The other four planks carry industry labels
// only and NO figures — dramatisation, not sourced data.

const ORANGE = '#FB7701';
const ORANGE_B = '#FF9A3D';
const GOLD = '#F5B93F';
const GOLD_B = '#FFD97A';
const BG = '#0A0E17';
const TEXT = '#F2F5FA';
const MUTED = '#9AA7BD';
const EDGE = '#2C425F';
const INK = '#23202A';
const PAPER = '#F3EDDD';
const RED = '#D63A2F';
// warm kitchen palette (Shot A)
const WALL = '#3B2410';
const WALL_D = '#2A170A';
const WOOD = '#6B4226';
const WOOD_D = '#4A2C16';
const CREAM = '#F5E6C8';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const prog = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const EO = Easing.bezier(0.16, 1, 0.3, 1);
const EIO = Easing.inOut(Easing.cubic);
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// key frames (global, 30fps)
const SHOES_F = 98; // parcel 1 opens on "School shoes"
const TAG1_F = 122; // "SHOES ≈ ONE COFFEE" tag flips in
const GADGET_F = 182; // parcel 2 opens on "A kitchen gadget"
const TAG2_F = 202; // "LESS THAN THE BUS FARE" tag flips in
const NOBODY_F = 245; // parent looks up on "Nobody asked"
const AUGUST_F = 323; // crane begins, warmth drains, on "August 2024"
const BARS_F = 356; // rich-list planks start growing on "walked away became"
const CLIMB_F = 430; // Huang's plank starts climbing; calendar flips on "eighteen days"
const CROWN_F = 466; // crown of light settles as he tops the list
const PLAQUE_F = 519; // $48.6 BILLION engraves across "Forty-eight point six billion"
const NODESK_F = 601; // empty desk fades into its pool of light on "owned no desk"
const LAMPOFF_F = 642; // desk lamp clicks off on "He ran nothing"
const TYCOONS_F = 675; // skyline windows light in waves on "richer than every tycoon"
const TREMBLE_F = 728; // calendar page trembles — foreshadow

const CHILD: CharacterSpec = {
  skin: '#E8B48C',
  hair: '#2A1A10',
  hairStyle: 'neat',
  top: '#C96F2E',
  topDark: '#A85A24',
  bottom: '#2E2A3A',
  shoes: '#171320',
  build: 'slim',
};

// ============================ shared bits ============================

// an orange Temu parcel with a flap lid that swings open
const Parcel: React.FC<{
  x: number; y: number; w: number; h: number; open: number; // y = bottom
}> = ({x, y, w, h, open}) => (
  <div style={{position: 'absolute', left: x, top: y - h, width: w, height: h}}>
    {/* lid flap, pivots on the top-left corner */}
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: -14,
        width: w,
        height: 16,
        backgroundColor: '#C75B00',
        borderRadius: 4,
        transformOrigin: '4px 14px',
        transform: `rotate(${-108 * EO(open)}deg)`,
        boxShadow: '0 4px 10px rgba(60,20,0,0.4)',
      }}
    />
    <div style={{position: 'absolute', inset: 0, backgroundColor: ORANGE, borderRadius: 7, boxShadow: 'inset 0 -14px 24px rgba(120,45,0,0.35), 0 12px 22px rgba(40,15,0,0.45)'}}>
      <div style={{position: 'absolute', left: '50%', top: 0, width: 11, marginLeft: -5.5, height: '100%', backgroundColor: 'rgba(120,45,0,0.5)'}} />
      <div style={{position: 'absolute', top: '50%', left: 0, height: 9, marginTop: -4.5, width: '100%', backgroundColor: 'rgba(120,45,0,0.35)'}} />
      {/* dark mouth of the box once open */}
      <div style={{position: 'absolute', left: 6, top: 0, right: 6, height: 12 * open, backgroundColor: '#571F00', borderRadius: '0 0 6px 6px', opacity: open}} />
    </div>
  </div>
);

// a pair of school shoes — dark uppers, white soles, laces
const Shoes: React.FC<{rise: number}> = ({rise}) => {
  const y = lerp(668, 566, EO(rise));
  const shoe = (dx: number, rot: number) => (
    <div style={{position: 'absolute', left: dx, top: 0, width: 92, height: 62, transform: `rotate(${rot}deg)`}}>
      <div style={{position: 'absolute', left: 2, top: 30, width: 88, height: 26, backgroundColor: '#1D2A44', borderRadius: '10px 22px 8px 6px'}} />
      <div style={{position: 'absolute', left: 0, top: 52, width: 92, height: 11, backgroundColor: '#EDEAE2', borderRadius: 5}} />
      {[0, 1, 2].map((i) => (
        <div key={i} style={{position: 'absolute', left: 34 + i * 13, top: 33 + i * 2, width: 14, height: 3.4, backgroundColor: '#EDEAE2', borderRadius: 2, transform: 'rotate(24deg)'}} />
      ))}
    </div>
  );
  return (
    <div style={{position: 'absolute', left: 972, top: y, width: 190, height: 70, opacity: prog(rise, 0, 0.25)}}>
      {shoe(2, -5)}
      {shoe(96, 4)}
    </div>
  );
};

// a mini blender — the kitchen gadget
const Gadget: React.FC<{rise: number}> = ({rise}) => {
  const y = lerp(664, 552, EO(rise));
  return (
    <div style={{position: 'absolute', left: 1202, top: y, width: 76, height: 118, opacity: prog(rise, 0, 0.25)}}>
      {/* jar */}
      <div style={{position: 'absolute', left: 14, top: 6, width: 48, height: 56, backgroundColor: 'rgba(214,232,244,0.75)', borderRadius: '6px 6px 10px 10px', border: '2px solid rgba(240,248,255,0.9)'}} />
      <div style={{position: 'absolute', left: 10, top: 0, width: 56, height: 10, backgroundColor: ORANGE, borderRadius: 4}} />
      <div style={{position: 'absolute', left: 24, top: 34, width: 28, height: 5, backgroundColor: 'rgba(90,110,130,0.55)', borderRadius: 3, transform: 'rotate(-18deg)'}} />
      {/* base */}
      <div style={{position: 'absolute', left: 6, top: 64, width: 64, height: 50, backgroundColor: '#33404F', clipPath: 'polygon(8% 0, 92% 0, 100% 100%, 0 100%)', borderRadius: 4}} />
      <div style={{position: 'absolute', left: 31, top: 78, width: 14, height: 14, borderRadius: '50%', backgroundColor: ORANGE_B, boxShadow: '0 0 8px rgba(255,154,61,0.8)'}} />
    </div>
  );
};

// a swing price tag that flips in and hangs from its string
const PriceTag: React.FC<{
  x: number; y: number; rot: number; flip: number; f: number;
  title: string; sub: string; small?: boolean;
}> = ({x, y, rot, flip, f, title, sub, small}) => {
  const sway = Math.sin(f * 0.045 + x) * 1.6;
  const s = 0.25 + 0.75 * EO(flip);
  return (
    <div style={{position: 'absolute', left: x, top: y, opacity: flip, transform: `rotate(${rot + sway}deg) scale(${s})`, transformOrigin: '50% -24px'}}>
      <div style={{position: 'absolute', left: '50%', top: -26, width: 2.5, height: 28, marginLeft: -1.25, backgroundColor: 'rgba(35,32,42,0.65)'}} />
      <div style={{backgroundColor: PAPER, borderRadius: 9, padding: small ? '10px 16px' : '12px 20px', boxShadow: '0 10px 22px rgba(30,10,0,0.5)', border: '2px solid rgba(35,32,42,0.25)', textAlign: 'center'}}>
        <div style={{width: 11, height: 11, borderRadius: '50%', border: `2.5px solid ${INK}`, margin: '0 auto 5px', backgroundColor: 'transparent'}} />
        <div style={{fontFamily: 'Bebas Neue', fontSize: small ? 27 : 31, color: INK, lineHeight: 1.05, whiteSpace: 'nowrap'}}>{title}</div>
        <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: small ? 15.5 : 17, color: '#8A4A12', whiteSpace: 'nowrap'}}>{sub}</div>
      </div>
    </div>
  );
};

const Sparkles: React.FC<{f: number; cx: number; cy: number}> = ({f, cx, cy}) => (
  <>
    {[
      {dx: -52, dy: -18, d: 0},
      {dx: 58, dy: -34, d: 7},
      {dx: 4, dy: -58, d: 13},
    ].map((s, i) => {
      const p = prog(f, 118 + s.d, 152 + s.d);
      const a = Math.sin(p * Math.PI);
      return (
        <div key={i} style={{position: 'absolute', left: cx + s.dx, top: cy + s.dy, opacity: a * 0.95, transform: `scale(${0.5 + a * 0.7}) rotate(${p * 40}deg)`}}>
          <div style={{position: 'absolute', left: -2, top: -11, width: 4, height: 22, backgroundColor: GOLD_B, borderRadius: 2}} />
          <div style={{position: 'absolute', left: -11, top: -2, width: 22, height: 4, backgroundColor: GOLD_B, borderRadius: 2}} />
        </div>
      );
    })}
  </>
);

// ============================ SHOT A — the kitchen table ============================

const ParentA: React.FC<{g: number}> = ({g}) => {
  const reach = {lean: 6, headTilt: 7, armNear: {sh: -56, el: -26}, armFar: {sh: -44, el: -30}};
  const track: TrackSegment[] = [
    {start: SHOES_F - 12, end: 152, pose: () => reach, blendIn: 8, blendOut: 10},
    {start: 116, end: 214, pose: () => reactPose('pleased', 0.6), blendIn: 8, blendOut: 12},
    {start: GADGET_F - 12, end: 240, pose: () => reach, blendIn: 8, blendOut: 10},
    {
      start: NOBODY_F, end: 345, blendIn: 10, blendOut: 14,
      pose: () => ({...turnPose(-0.35), armFar: {sh: -24, el: -58}, browRaise: 0.25, headTilt: -4}),
    },
  ];
  return (
    <div style={{position: 'absolute', left: 716, top: 275}}>
      <CharacterRig spec={CAST.shopper} pose={evalTrack(track, g, 1)} height={470} />
    </div>
  );
};

const ChildA: React.FC<{g: number}> = ({g}) => {
  const track: TrackSegment[] = [
    {
      start: 112, end: 178, blendIn: 5, blendOut: 8,
      pose: (fr) => {
        const hop = Math.abs(Math.sin((fr - 112) * 0.21));
        return {...raiseArmPose(0.85), ...reactPose('pleased', 0.85), rootY: -hop * 12};
      },
    },
    {start: 178, end: 345, pose: () => reactPose('pleased', 0.45), blendIn: 10, blendOut: 14},
  ];
  return (
    <div style={{position: 'absolute', left: 1408, top: 697}}>
      <CharacterRig spec={CHILD} pose={evalTrack(track, g, 3.7)} height={268} />
    </div>
  );
};

const ShotA: React.FC<{g: number}> = ({g}) => {
  const f = g;
  const open1 = prog(f, SHOES_F, SHOES_F + 14);
  const open2 = prog(f, GADGET_F, GADGET_F + 14);
  const drain = prog(f, AUGUST_F, 395);
  return (
    <AbsoluteFill style={{backgroundColor: WALL_D}}>
      <Camera25D
        keys={[
          {frame: 0, x: 0, y: 0, zoom: 1.0},
          {frame: 300, x: 26, y: 0, zoom: 1.05, ease: 'io'},
          {frame: 395, x: 30, y: -185, zoom: 1.07, ease: 'in'},
        ]}
      >
        <Plane depth={0.35}>
          {/* wall */}
          <div style={{position: 'absolute', left: -140, top: -140, width: 2200, height: 1360, background: `linear-gradient(180deg, ${WALL} 0%, ${WALL_D} 78%)`}} />
          {/* window, warm evening light */}
          <div style={{position: 'absolute', left: 150, top: 130, width: 370, height: 410}}>
            <GlowWindow x={0} y={0} w={370} h={410} lit={0.92} f={f} seed={9} />
            <div style={{position: 'absolute', left: '50%', top: 0, width: 12, marginLeft: -6, height: '100%', backgroundColor: WALL_D}} />
            <div style={{position: 'absolute', top: '50%', left: 0, height: 12, marginTop: -6, width: '100%', backgroundColor: WALL_D}} />
            <div style={{position: 'absolute', inset: -12, border: `12px solid ${WOOD_D}`, borderRadius: 8}} />
            <div style={{position: 'absolute', left: -16, top: -12, width: 74, height: 434, backgroundColor: '#5E2430', borderRadius: '0 0 14px 0', opacity: 0.92}} />
            <div style={{position: 'absolute', right: -16, top: -12, width: 74, height: 434, backgroundColor: '#5E2430', borderRadius: '0 0 0 14px', opacity: 0.92}} />
          </div>
          {/* shelf with jars, right */}
          <div style={{position: 'absolute', left: 1330, top: 268, width: 470, height: 16, backgroundColor: WOOD_D, borderRadius: 4}} />
          {[0, 1, 2, 3].map((i) => (
            <div key={i} style={{position: 'absolute', left: 1362 + i * 112, top: 196 + (i % 2) * 10, width: 62, height: 74 - (i % 2) * 10, backgroundColor: '#54341A', borderRadius: '10px 10px 6px 6px', boxShadow: 'inset 0 6px 0 rgba(255,190,110,0.25)'}} />
          ))}
          {/* sideboard silhouette, left */}
          <div style={{position: 'absolute', left: 40, top: 566, width: 470, height: 150, backgroundColor: '#331C0C', borderRadius: 8}} />
        </Plane>
        <Plane depth={0.65}>
          {/* hanging lamp */}
          <div style={{position: 'absolute', left: 957, top: -160, width: 4, height: 360, backgroundColor: '#1D1108'}} />
          <div style={{position: 'absolute', left: 884, top: 196, width: 152, height: 62, backgroundColor: '#8A5A1E', clipPath: 'polygon(18% 0, 82% 0, 100% 100%, 0 100%)'}} />
          <FlickerLight x={960} y={272} r={330} f={f} seed={4} intensity={0.85} />
        </Plane>
        <Plane depth={1}>
          {/* floor */}
          <div style={{position: 'absolute', left: -140, top: 905, width: 2200, height: 320, backgroundColor: '#201005'}} />
          <ParentA g={g} />
          {/* table (drawn over the parent's legs — she stands behind it) */}
          <div style={{position: 'absolute', left: 40, top: 692, width: 1840, height: 34, backgroundColor: WOOD, borderRadius: 6, boxShadow: '0 6px 0 rgba(0,0,0,0.25)'}} />
          <div style={{position: 'absolute', left: 60, top: 726, width: 1800, height: 180, backgroundColor: WOOD_D}} />
          {/* parcels + contents on the table */}
          <Parcel x={955} y={700} w={170} h={110} open={open1} />
          <Shoes rise={prog(f, SHOES_F + 6, SHOES_F + 34)} />
          <Sparkles f={f} cx={1045} cy={600} />
          <Parcel x={1178} y={700} w={118} h={84} open={open2} />
          <Gadget rise={prog(f, GADGET_F + 8, GADGET_F + 34)} />
          {/* coffee cup on the table, steam rising */}
          <div style={{position: 'absolute', left: 1306, top: 686, width: 118, height: 14, backgroundColor: '#D8CDB2', borderRadius: '50%'}} />
          <div style={{position: 'absolute', left: 1322, top: 642, width: 78, height: 48, backgroundColor: CREAM, borderRadius: '6px 6px 22px 22px', boxShadow: 'inset 0 -8px 12px rgba(120,80,30,0.25)'}}>
            <div style={{position: 'absolute', left: 6, top: 3, right: 6, height: 12, backgroundColor: '#4A2C14', borderRadius: '50%'}} />
            <div style={{position: 'absolute', right: -19, top: 10, width: 24, height: 24, border: `6px solid ${CREAM}`, borderRadius: '50%'}} />
          </div>
          <SmokeEmitter x={1361} y={634} f={f} count={3} scale={0.32} rate={0.006} />
          <PriceTag x={1262} y={706} rot={-8} flip={prog(f, TAG1_F, TAG1_F + 20)} f={f} title="SHOES" sub="≈ ONE COFFEE" />
          <PriceTag x={1172} y={700} rot={7} flip={prog(f, TAG2_F, TAG2_F + 20)} f={f} title="GADGET" sub="LESS THAN THE BUS FARE" small />
          <ChildA g={g} />
        </Plane>
      </Camera25D>
      {/* warm grade that drains as the crane rises */}
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(255,166,66,0.16) 0%, rgba(255,120,30,0.05) 55%, rgba(20,8,0,0.28) 100%)', opacity: 1 - drain * 0.85, pointerEvents: 'none'}} />
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(16,30,58,0.55) 0%, rgba(10,14,23,0.25) 100%)', opacity: drain * 0.9, pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};

// ============================ SHOT B — the rich-list board ============================

const BOARD = {x: 500, y: 235, w: 1330, h: 625};
const ROW0 = 372;
const ROWH = 72;
const BAR_X = 840; // absolute x where bars start (board-local labels end)

type Plank = {label: string; len: number; color: [string, string]; labelColor: string};
const OTHERS: Plank[] = [
  {label: 'REAL ESTATE', len: 690, color: ['#46648C', '#2C425F'], labelColor: MUTED},
  {label: 'E-COMMERCE', len: 750, color: ['#46648C', '#2C425F'], labelColor: MUTED},
  {label: 'EV BATTERIES', len: 710, color: ['#46648C', '#2C425F'], labelColor: MUTED},
  {label: 'SOCIAL APPS', len: 630, color: ['#46648C', '#2C425F'], labelColor: MUTED},
];

const PlankRow: React.FC<{p: Plank; rowY: number; len: number; crowned?: boolean}> = ({p, rowY, len, crowned}) => (
  <div style={{position: 'absolute', left: BOARD.x + 50, top: rowY, width: BOARD.w - 100, height: 52}}>
    <div style={{position: 'absolute', left: 0, top: 12, width: 262, fontFamily: 'Inter', fontWeight: 800, fontSize: 23, letterSpacing: 1.2, color: p.labelColor, whiteSpace: 'nowrap', overflow: 'hidden'}}>
      {p.label}
    </div>
    <div
      style={{
        position: 'absolute',
        left: BAR_X - (BOARD.x + 50),
        top: 0,
        width: Math.max(0, len),
        height: 52,
        background: `linear-gradient(180deg, ${p.color[0]}, ${p.color[1]})`,
        borderRadius: 8,
        boxShadow: crowned ? '0 0 34px rgba(245,185,63,0.45), inset 0 2px 0 rgba(255,255,255,0.25)' : 'inset 0 2px 0 rgba(255,255,255,0.16)',
      }}
    />
  </div>
);

const Crown: React.FC<{f: number; x: number; y: number}> = ({f, x, y}) => {
  const p = prog(f, CROWN_F, CROWN_F + 22);
  const bob = Math.sin(f * 0.06) * 3;
  return (
    <div style={{position: 'absolute', left: x, top: y + bob, opacity: p, transform: `scale(${0.6 + 0.4 * EO(p)})`, transformOrigin: '50% 100%'}}>
      <div style={{position: 'absolute', left: -58, top: -34, width: 190, height: 120, background: 'radial-gradient(ellipse at center, rgba(245,185,63,0.4) 0%, rgba(245,185,63,0) 70%)'}} />
      <svg width="76" height="52" viewBox="0 0 76 52">
        <polygon points="4,48 4,16 22,32 38,8 54,32 72,16 72,48" fill={GOLD} stroke={GOLD_B} strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx="38" cy="26" r="4.5" fill="#FFF3D0" />
        <circle cx="15" cy="34" r="3.2" fill="#FFF3D0" />
        <circle cx="61" cy="34" r="3.2" fill="#FFF3D0" />
      </svg>
    </div>
  );
};

const CalendarCard: React.FC<{f: number}> = ({f}) => {
  const flip = prog(f, CLIMB_F, CLIMB_F + 18);
  const tremble =
    f >= TREMBLE_F ? Math.sin(f * 2.3) * 1.5 * prog(f, TREMBLE_F, TREMBLE_F + 8) * (1 - prog(f, 746, 756)) : 0;
  return (
    <div
      style={{
        position: 'absolute',
        left: 1608,
        top: 492,
        width: 218,
        height: 258,
        opacity: flip,
        transform: `rotate(${-3 + tremble}deg) scaleY(${0.12 + 0.88 * EO(flip)})`,
        transformOrigin: '50% 0%',
        filter: 'drop-shadow(0 16px 22px rgba(0,0,0,0.55))',
      }}
    >
      <div style={{backgroundColor: PAPER, borderRadius: 10, overflow: 'hidden', height: '100%'}}>
        <div style={{backgroundColor: RED, color: '#FFF', fontFamily: 'Bebas Neue', fontSize: 27, letterSpacing: 3, textAlign: 'center', padding: '9px 0 6px'}}>
          AUGUST 2024
        </div>
        <div style={{fontFamily: 'Bebas Neue', fontSize: 118, color: INK, textAlign: 'center', lineHeight: 1.12}}>18</div>
        <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 25, letterSpacing: 9, color: '#8A4A12', textAlign: 'center'}}>DAYS</div>
        <div style={{margin: '12px 22px 0', borderTop: '3px solid rgba(35,32,42,0.18)'}} />
        <div style={{margin: '7px 22px 0', borderTop: '3px solid rgba(35,32,42,0.12)'}} />
      </div>
      <div style={{position: 'absolute', left: '50%', top: -9, width: 18, height: 18, marginLeft: -9, borderRadius: '50%', backgroundColor: GOLD, boxShadow: '0 3px 6px rgba(0,0,0,0.5)'}} />
    </div>
  );
};

const HuangB: React.FC<{g: number}> = ({g}) => {
  const track: TrackSegment[] = [
    {start: 440, end: 520, pose: () => reactPose('pleased', 0.5), blendIn: 12, blendOut: 14},
    {
      start: NODESK_F - 5, end: 662, blendIn: 9, blendOut: 12,
      pose: () => ({armNear: {sh: -20, el: -52}, armFar: {sh: -20, el: -52}, browRaise: 0.3}),
    },
    {start: 648, end: 706, pose: () => turnPose(0.45), blendIn: 10, blendOut: 12},
    {start: 672, end: 756, pose: () => reactPose('pleased', 0.35), blendIn: 12, blendOut: 0},
  ];
  return (
    <div style={{position: 'absolute', left: 235, top: 580}}>
      <CharacterRig spec={CAST.huangYoung} pose={evalTrack(track, g, 2)} height={450} />
    </div>
  );
};

// the empty desk in its pool of light
const EmptyDesk: React.FC<{f: number}> = ({f}) => {
  const appear = prog(f, NODESK_F - 3, NODESK_F + 21);
  const lamp = 1 - prog(f, LAMPOFF_F, LAMPOFF_F + 8);
  return (
    <div style={{position: 'absolute', left: 1420, top: 815, width: 420, height: 250, opacity: appear}}>
      {/* pool of light */}
      <div style={{position: 'absolute', left: -70, top: -30, width: 560, height: 300, background: 'radial-gradient(ellipse at 62% 30%, rgba(255,196,96,0.34) 0%, rgba(255,196,96,0) 68%)', opacity: 0.3 + 0.7 * lamp}} />
      {/* chair behind the desk, empty */}
      <div style={{position: 'absolute', left: 58, top: 6, width: 96, height: 104, backgroundColor: '#1B2942', borderRadius: '14px 14px 4px 4px', boxShadow: 'inset 0 0 0 3px #2C425F'}} />
      <div style={{position: 'absolute', left: 82, top: 108, width: 48, height: 26, backgroundColor: '#141F33'}} />
      {/* desk */}
      <div style={{position: 'absolute', left: 0, top: 118, width: 400, height: 17, backgroundColor: '#3A2A18', borderRadius: 4, boxShadow: '0 5px 0 rgba(0,0,0,0.35)'}} />
      <div style={{position: 'absolute', left: 14, top: 135, width: 372, height: 82, backgroundColor: '#2A1E10'}} />
      <div style={{position: 'absolute', left: 236, top: 148, width: 128, height: 26, border: '2.5px solid rgba(245,230,200,0.28)', borderRadius: 3}} />
      <div style={{position: 'absolute', left: 236, top: 182, width: 128, height: 26, border: '2.5px solid rgba(245,230,200,0.2)', borderRadius: 3}} />
      {/* lamp on the desk's right end */}
      <div style={{position: 'absolute', left: 356, top: 58, width: 6, height: 62, backgroundColor: '#54677F', transform: 'rotate(14deg)', transformOrigin: '50% 100%'}} />
      <div style={{position: 'absolute', left: 330, top: 40, width: 40, height: 24, backgroundColor: lamp > 0.5 ? GOLD : '#54677F', borderRadius: '10px 10px 3px 3px', transform: 'rotate(14deg)'}} />
      {lamp > 0.03 && <FlickerLight x={352} y={66} r={120} f={f} seed={11} intensity={0.5 * lamp} />}
    </div>
  );
};

const ShotB: React.FC<{g: number}> = ({g}) => {
  const f = g;
  // plank growth + climb choreography
  const slides = [0, 1, 2, 3].map((k) => EIO(prog(f, CLIMB_F + k * 9, CLIMB_F + k * 9 + 9)));
  const huangLen =
    f < CLIMB_F + 8
      ? 600 * EO(prog(f, BARS_F, BARS_F + 82))
      : lerp(600, 920, EIO(prog(f, CLIMB_F + 8, CLIMB_F + 36)));
  const huangRowY = ROW0 + 4 * ROWH - ROWH * (slides[0] + slides[1] + slides[2] + slides[3]);
  const otherRowY = (i: number) => ROW0 + i * ROWH + ROWH * slides[3 - i];
  const otherLen = (i: number) => OTHERS[i].len * EO(prog(f, BARS_F + i * 13, BARS_F + i * 13 + 74));
  // engraving wipe on the brass plaque
  const engrave = prog(f, PLAQUE_F, PLAQUE_F + 47);
  // skyline windows: base wave + the tycoons-at-work wave
  const winLit = (i: number) => {
    const base = rnd(i * 3.1 + 5) < 0.38 ? 0.9 : 0;
    const wave = f > TYCOONS_F && rnd(i * 7.7 + 2) < prog(f, TYCOONS_F, TYCOONS_F + 55) * 0.85 ? 0.9 : 0;
    return Math.max(base, wave);
  };
  const buildings = Array.from({length: 15}).map((_, i) => {
    const w = 120 + rnd(i * 1.7) * 130;
    const h = 190 + rnd(i * 2.3) * 260;
    const x = -120 + i * 148 + rnd(i * 4.1) * 40;
    return {w, h, x, top: 1010 - h};
  });
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <Camera25D
        keys={[
          {frame: 330, x: 0, y: 165, zoom: 1.13},
          {frame: 425, x: 0, y: 0, zoom: 1.05, ease: 'io'},
          {frame: 660, x: 0, y: 0, zoom: 1.05},
          {frame: 756, x: 0, y: -10, zoom: 0.985, ease: 'io'},
        ]}
      >
        <Plane depth={0.35}>
          <div style={{position: 'absolute', left: -140, top: -140, width: 2200, height: 1360, background: 'linear-gradient(180deg, #060A13 0%, #0C1524 70%, #0A0E17 100%)'}} />
          {/* stars */}
          {Array.from({length: 42}).map((_, i) => (
            <div key={i} style={{position: 'absolute', left: rnd(i * 9.3) * 2050 - 60, top: rnd(i * 5.7) * 430 - 60, width: 3.4, height: 3.4, borderRadius: '50%', backgroundColor: '#DCE8FA', opacity: 0.25 + 0.55 * Math.abs(Math.sin(f * 0.04 + i * 1.7))}} />
          ))}
          {/* moon */}
          <div style={{position: 'absolute', left: 1690, top: 66, width: 74, height: 74, borderRadius: '50%', backgroundColor: '#E8EEF6', boxShadow: '0 0 60px rgba(220,232,250,0.35)'}} />
          {/* skyline */}
          {buildings.map((b, i) => (
            <div key={i} style={{position: 'absolute', left: b.x, top: b.top, width: b.w, height: b.h + 210, backgroundColor: i % 2 ? '#0B1322' : '#0D1626'}} />
          ))}
          {buildings.map((b, bi) =>
            Array.from({length: 4}).map((_, wi) => {
              const idx = bi * 4 + wi;
              const wx = b.x + 16 + (wi % 2) * (b.w / 2 - 8);
              const wy = b.top + 26 + Math.floor(wi / 2) * 62 + rnd(idx) * 14;
              if (wx > b.x + b.w - 30) return null;
              return <GlowWindow key={idx} x={wx} y={wy} w={17} h={23} lit={winLit(idx)} f={f} seed={idx} />;
            }),
          )}
        </Plane>
        <Plane depth={0.65}>
          {/* board posts + panel */}
          <div style={{position: 'absolute', left: 570, top: 830, width: 20, height: 190, backgroundColor: '#1B2942'}} />
          <div style={{position: 'absolute', left: 1690, top: 830, width: 20, height: 190, backgroundColor: '#1B2942'}} />
          <div style={{position: 'absolute', left: BOARD.x, top: BOARD.y, width: BOARD.w, height: BOARD.h, backgroundColor: '#101A2E', border: `3px solid ${EDGE}`, borderRadius: 12, boxShadow: '0 30px 60px rgba(0,0,0,0.55)'}} />
          <div style={{position: 'absolute', left: BOARD.x + 50, top: BOARD.y + 26, fontFamily: 'Bebas Neue', fontSize: 57, letterSpacing: 4, color: GOLD_B}}>
            CHINA RICH LIST
          </div>
          <div style={{position: 'absolute', left: BOARD.x + BOARD.w - 610, top: BOARD.y + 48, width: 560, textAlign: 'right', fontFamily: 'Inter', fontWeight: 700, fontSize: 18.5, letterSpacing: 1.6, color: MUTED}}>
            BLOOMBERG BILLIONAIRES INDEX · AUG 2024
          </div>
          <div style={{position: 'absolute', left: BOARD.x + 50, top: BOARD.y + 100, width: BOARD.w - 100, height: 2.5, backgroundColor: EDGE}} />
          {/* the four industry planks (labels only — no figures) */}
          {OTHERS.map((p, i) => (
            <PlankRow key={p.label} p={p} rowY={otherRowY(i)} len={otherLen(i)} />
          ))}
          {/* Huang's plank — grows, then climbs to the top row */}
          <PlankRow
            p={{label: 'COLIN HUANG · PDD', len: 920, color: ['#FF8A1E', '#D95F00'], labelColor: ORANGE_B}}
            rowY={huangRowY}
            len={huangLen}
            crowned={f > CROWN_F}
          />
          <Crown f={f} x={BAR_X + huangLen - 128} y={huangRowY - 30} />
          {/* brass plaque — the fortune, engraved */}
          <div style={{position: 'absolute', left: 835, top: 748, width: 660, height: 98, opacity: prog(f, PLAQUE_F - 19, PLAQUE_F), transform: `scale(${0.94 + 0.06 * EO(prog(f, PLAQUE_F - 19, PLAQUE_F))})`, background: 'linear-gradient(180deg, #C9962E 0%, #A87B1F 55%, #8A6414 100%)', borderRadius: 9, boxShadow: 'inset 0 2px 3px rgba(255,240,200,0.7), inset 0 -3px 5px rgba(60,40,0,0.55), 0 10px 22px rgba(0,0,0,0.5)'}}>
            <div style={{position: 'absolute', inset: 0, overflow: 'hidden', width: `${engrave * 100}%`}}>
              <div style={{width: 660, textAlign: 'center', paddingTop: 10}}>
                <span style={{fontFamily: 'Bebas Neue', fontSize: 53, letterSpacing: 3, color: '#2E2004', textShadow: '0 1.5px 0 rgba(255,240,200,0.55)'}}>$48.6 BILLION</span>
              </div>
            </div>
            <div style={{position: 'absolute', left: 0, right: 0, bottom: 8, textAlign: 'center', fontFamily: 'Inter', fontWeight: 800, fontSize: 15.5, letterSpacing: 2.6, color: 'rgba(46,32,4,0.85)', opacity: engrave}}>
              COLIN HUANG · NET WORTH · AUGUST 2024
            </div>
            {/* engraving shine at the wipe edge */}
            {engrave > 0 && engrave < 1 && (
              <div style={{position: 'absolute', left: `${engrave * 100}%`, top: 0, width: 26, height: '100%', marginLeft: -13, background: 'linear-gradient(90deg, transparent, rgba(255,246,214,0.75), transparent)'}} />
            )}
          </div>
          {/* rooftop */}
          <div style={{position: 'absolute', left: -140, top: 1000, width: 2200, height: 220, backgroundColor: '#0C1322'}} />
          <div style={{position: 'absolute', left: -140, top: 968, width: 2200, height: 34, backgroundColor: '#141F36'}} />
          <div style={{position: 'absolute', left: -140, top: 968, width: 2200, height: 4, backgroundColor: '#22345A'}} />
        </Plane>
        <Plane depth={1}>
          <CalendarCard f={f} />
          <EmptyDesk f={f} />
          <HuangB g={g} />
        </Plane>
      </Camera25D>
    </AbsoluteFill>
  );
};

// ============================ captions ============================

type Cap = {from: number; to: number; segs: [string, boolean][]};
const CAPS: Cap[] = [
  {from: 0.0, to: 3.28, segs: [['And for the ordinary shopper, let us be honest... it felt like ', false], ['magic', true], ['.', false]]},
  {from: 3.28, to: 6.08, segs: [['School shoes', true], [' for the price of ', false], ['a coffee', true], ['.', false]]},
  {from: 6.08, to: 8.18, segs: [['A ', false], ['kitchen gadget', true], [' for less than ', false], ['the bus fare', true], [' to the store.', false]]},
  {from: 8.18, to: 10.75, segs: [['Nobody asked', true], [' where the magic came from.', false]]},
  {from: 10.75, to: 14.34, segs: [['And in ', false], ['August 2024', true], [', the man who had walked away became,', false]]},
  {from: 14.34, to: 17.3, segs: [['for ', false], ['eighteen days', true], [', the ', false], ['richest person in China', true], ['.', false]]},
  {from: 17.3, to: 20.03, segs: [['Forty-eight point six billion dollars', true], ['.', false]]},
  {from: 20.03, to: 21.4, segs: [['Colin Huang ', false], ['owned no desk', true], [' at the company.', false]]},
  {from: 21.4, to: 22.49, segs: [['He ', false], ['ran nothing', true], ['.', false]]},
  {from: 22.49, to: 25.2, segs: [['And he was ', false], ['richer than every tycoon', true], [' who still showed up to work.', false]]},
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

export const TEMU_S9_FRAMES = 756;

export const TemuScene9: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const shots: ShotDef[] = [
    {from: 0, to: 395, fadeIn: 0, fadeOut: 65, render: (_local, g) => <ShotA g={g} />},
    {from: 330, to: 756, fadeIn: 65, fadeOut: 0, render: (_local, g) => <ShotB g={g} />},
  ];
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <ShotList shots={shots} />
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,0.42) 100%)', pointerEvents: 'none'}} />
      <Captions t={t} />
    </AbsoluteFill>
  );
};
