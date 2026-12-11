import React from 'react';
import {
  AbsoluteFill,
  useCurrentFrame,
  Easing,
} from 'remotion';
import '../../fonts';
import {
  CAST,
  CharacterRig,
  Camera25D,
  Plane,
  ShotList,
  evalTrack,
  reactPose,
  pointPose,
  walk,
  TrackSegment,
  FlickerLight,
  GlowWindow,
  CrowdRow,
} from '../../animation-system';

// TEMU — SCENE 19 (Ch4 beats 7–8, "Where It Stands Tonight").
// 909 frames @30fps = 30.30s, timed to MEASURED speech onsets in
// vo_parts/part4.mp3 (no-seek full-file silencedetect -35dB d=0.18;
// fine pass -42dB d=0.07 as ground truth). Scene 19 = part4
// 79.93 -> 110.20 (Scene 18 ended 79.93; Scene 20's "Here is the
// verdict" onsets 110.36). Sentence onsets (scene s):
// stand-tonight 0.00 (ends 1.52) · not-dead 2.28 (ends 4.01) ·
// parent-holds-$67.9B 4.68 (the cash figure completes ~9.07;
// growth-slowed-to-a-crawl ends 11.48) · shoppers-drifting-back
// 12.06 (ends 13.99) · one-count-+79% 14.69 ("seventy-nine
// percent" ~22.4, ends 23.97) · ordinary/local-warehouses/
// normal-prices/no-magic 24.44 (local warehouses ~26.88, normal
// prices ~27.97, no magic ~28.97; ends 29.68).
// Three shots; crossfades sit inside measured silence gaps
// (11.48–12.06 and 23.97–24.44) so no impact beat is inside a
// transition:
// A) a night high-street: the Temu storefront among ordinary
// shops, the faded $2 tag from Scene 1 in its window corner
// marked WAS; behind, the parent tower's vault plate rolls to
// $67.9 BILLION CASH (FACTS #41 VERIFIED, PDD Q3 2026) and a
// growth line on the tower draws, then flattens to a walk
// (FACTS #42 VERIFIED: Q3 2026 revenue flat year on year).
// B) the drift back: a pavement footfall plaque counts US
// visitors up in irregular steps to +79% — JUNE 2026, ONE
// COUNT (FACTS #43 REPORTED, Comscore) — as shoppers drift
// toward the store door.
// C) inside the window: the warehouse card through the back
// door lights on "Local warehouses", ordinary price tags flip
// bright on "Normal prices", and on "No magic" the orange
// drains and the window settles to an ordinary warm light.
// No music.

const ORANGE = '#FB7701';
const ORANGE_B = '#FF9A3D';
const BG = '#070A12';
const TEXT = '#F2F5FA';
const MUTED = '#9AA7BD';
const EDGE = '#2C425F';
const STEEL = '#31435F';
const GOLD = '#E9C46A';
const GREEN = '#3FB96F';
const PAPER = '#EDE6D2';
const INK = '#23202A';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const prog = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const EO = Easing.bezier(0.16, 1, 0.3, 1);
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const TOTAL = 909;
// Slow warm light band drifting across the shot — shop-window light
// play so the quiet "ordinary" shot never sits frozen.
const LightSheen: React.FC<{f: number; speed?: number; alpha?: number}> = ({f, speed = 8, alpha = 0.09}) => {
  const x = ((f * speed) % 3400) - 700;
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none',
      background: `linear-gradient(100deg, rgba(255,214,150,0) ${x - 360}px, rgba(255,214,150,${alpha}) ${x}px, rgba(255,214,150,0) ${x + 360}px)`}} />
  );
};


// ============================ shared bits ============================

const PriceTag: React.FC<{x: number; y: number; price: string; f: number; seed: number; faded?: boolean; bright?: number}> = ({x, y, price, f, seed, faded, bright = 1}) => {
  const sway = Math.sin(f * 0.06 + seed * 2.1) * 3.6;
  return (
    <div style={{
      position: 'absolute', left: x, top: y, transform: `rotate(${sway}deg)`, transformOrigin: '50% -8px',
      opacity: faded ? 0.55 : bright,
    }}>
      <div style={{width: 2.5, height: 14, backgroundColor: 'rgba(154,167,189,0.7)', margin: '0 auto'}} />
      <div style={{
        backgroundColor: faded ? '#8A7A5E' : ORANGE, borderRadius: 6, padding: '7px 16px',
        fontFamily: 'Bebas Neue', fontSize: 30, letterSpacing: 1.5, color: faded ? '#3A3226' : '#1A0E02',
        boxShadow: '0 6px 14px rgba(0,0,0,0.45)', whiteSpace: 'nowrap',
      }}>{price}</div>
      {faded && (
        <div style={{marginTop: 5, textAlign: 'center', fontFamily: 'Inter', fontWeight: 800, fontSize: 13, letterSpacing: 3, color: '#8A7A5E'}}>— WAS —</div>
      )}
    </div>
  );
};

const Shelf: React.FC<{x: number; y: number; w: number; seed: number}> = ({x, y, w, seed}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w}}>
    {[0, 1, 2].map((r) => (
      <div key={r} style={{position: 'relative', height: 54}}>
        {Array.from({length: 6}).map((_, i) => (
          <div key={i} style={{
            position: 'absolute', bottom: 8, left: 8 + i * ((w - 30) / 6) + rnd(seed + r * 13 + i * 7) * 8,
            width: 26 + rnd(seed + i * 3 + r) * 16, height: 26 + rnd(seed + i * 5 + r * 3) * 14,
            backgroundColor: ['#31435F', '#3D4E68', '#2A3B56', '#46586F'][Math.floor(rnd(seed + i + r * 7) * 4)],
            borderRadius: 3, border: '1.5px solid rgba(44,66,95,0.8)',
          }} />
        ))}
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 7, backgroundColor: '#1B2A44', borderRadius: 2}} />
      </div>
    ))}
  </div>
);

// growth line: steep climb, then flattening to a walk —
// the dot rides exactly on the drawing tip
const GrowthLine: React.FC<{f: number}> = ({f}) => {
  const pts: [number, number][] = [[0, 150], [70, 118], [140, 82], [205, 52], [262, 38], [330, 33], [410, 31], [470, 30]];
  const p = EO(prog(f, 285, 341));
  const totalLen = pts.length - 1;
  const pos = p * totalLen;
  const idx = Math.min(totalLen - 1, Math.floor(pos));
  const frac = pos - idx;
  const tipX = lerp(pts[idx][0], pts[idx + 1][0], frac);
  const tipY = lerp(pts[idx][1], pts[idx + 1][1], frac);
  const drawn = pts.slice(0, idx + 1).concat([[tipX, tipY]]);
  const d = drawn.map((q, i) => `${i === 0 ? 'M' : 'L'}${q[0]},${q[1]}`).join(' ');
  return (
    <svg width={500} height={180} style={{position: 'absolute', left: 0, top: 0}}>
      {[40, 90, 140].map((y) => (
        <line key={y} x1={0} y1={y} x2={500} y2={y} stroke="rgba(84,103,127,0.4)" strokeWidth={1.5} />
      ))}
      {p > 0 && <path d={d} fill="none" stroke={ORANGE_B} strokeWidth={4.5} strokeLinejoin="round" strokeLinecap="round" />}
      {p > 0 && <circle cx={tipX} cy={tipY} r={8} fill={ORANGE_B} stroke="#0A1424" strokeWidth={3} />}
    </svg>
  );
};

// ============================ SHOT A — the street, the tower ============================

const ShotA: React.FC<{f: number}> = ({f}) => {
  // vault plate rolls f182→272 (lands as "billion dollars in
  // cash" completes ~f272); growth line draws f285→341 and
  // flattens as "slowed to a crawl" lands.
  const cash = 67.9 * EO(prog(f, 182, 272));
  const walkX = lerp(-140, 660, EO(prog(f, 0, 205))) + (f > 205 ? 42 * EO(prog(f, 205, 362)) : 0);
  const shopperTrack: TrackSegment[] = [
    {start: 0, end: 205, pose: walk({freq: 0.24, stride: 1, phase: 1}), blendIn: 1, blendOut: 10, replace: true},
    {start: 205, end: 362, pose: () => ({}), blendIn: 10, blendOut: 0},
    {start: 232, end: 362, pose: () => pointPose(0.5), blendIn: 16, blendOut: 0},
    {start: 268, end: 362, pose: () => reactPose('pleased', 0.45), blendIn: 18, blendOut: 0},
    {start: 330, end: 362, pose: () => reactPose('neutral', 0.55), blendIn: 20, blendOut: 0},
  ];
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <Camera25D
        keys={[
          {frame: 0, x: -26, y: -10, zoom: 1.01},
          {frame: 190, x: 0, y: 0, zoom: 1.05, ease: 'io'},
          {frame: 362, x: 20, y: 8, zoom: 1.09, ease: 'io'},
        ]}
      >
        <Plane depth={0.35}>
          <div style={{position: 'absolute', left: -60, top: -60, width: 2320, height: 1360, background: 'linear-gradient(180deg, #04060C 0%, #0A1220 55%, #070B13 100%)'}} />
          {Array.from({length: 26}).map((_, i) => (
            <div key={i} style={{position: 'absolute', left: rnd(i + 3) * 2100, top: rnd(i + 31) * 300, width: 3, height: 3, borderRadius: '50%', backgroundColor: 'rgba(242,245,250,0.5)', opacity: 0.55 + 0.45 * Math.sin(f * 0.08 + i * 2.13)}} />
          ))}
          <div style={{position: 'absolute', left: 1560, top: 66, width: 84, height: 84, borderRadius: '50%', backgroundColor: 'rgba(233,196,106,0.16)'}} />
          <div style={{position: 'absolute', left: 1578, top: 84, width: 48, height: 48, borderRadius: '50%', backgroundColor: 'rgba(233,196,106,0.75)'}} />
          {/* the parent tower behind the street */}
          <div style={{position: 'absolute', left: 1330, top: 130, width: 480, height: 700, backgroundColor: '#0B1526', border: `3px solid ${EDGE}`, borderRadius: 8}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 22, textAlign: 'center', fontFamily: 'Inter', fontWeight: 800, fontSize: 16, letterSpacing: 4, color: '#54677F'}}>PDD HOLDINGS</div>
            {/* the vault plate — third film appearance, final figure */}
            <div style={{position: 'absolute', left: 34, top: 64, width: 412, height: 128, backgroundColor: '#081120', border: `2.5px solid ${STEEL}`, borderRadius: 6, padding: '14px 18px', boxSizing: 'border-box'}}>
              <div style={{fontFamily: 'Bebas Neue', fontSize: 54, letterSpacing: 2, color: TEXT, lineHeight: 1}}>
                ${f < 272 ? cash.toFixed(1) : '67.9'} <span style={{color: ORANGE_B}}>BILLION</span>
              </div>
              <div style={{marginTop: 6, fontFamily: 'Inter', fontWeight: 800, fontSize: 14, letterSpacing: 2.4, color: MUTED}}>CASH &amp; SHORT-TERM INVESTMENTS</div>
            </div>
            <div style={{position: 'absolute', left: 34, top: 214, fontFamily: 'Inter', fontWeight: 800, fontSize: 13.5, letterSpacing: 2.4, color: '#5F718C'}}>SOURCE: PDD Q3 2026 RESULTS · FACTS #41 — VERIFIED</div>
            {/* growth chart on the tower face */}
            <div style={{position: 'absolute', left: 24, top: 268, width: 500, height: 230}}>
              <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 14.5, letterSpacing: 2.6, color: MUTED}}>PDD REVENUE GROWTH — YEAR ON YEAR</div>
              <div style={{position: 'relative', marginTop: 10}}>
                <GrowthLine f={f} />
              </div>
              {f > 330 && <div style={{position: 'absolute', left: 96, top: 192, fontFamily: 'Inter', fontWeight: 800, fontSize: 15, letterSpacing: 1.8, color: ORANGE_B}}>SLOWED TO A CRAWL — Q3 2026: FLAT</div>}
            </div>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <GlowWindow key={i} x={40 + (i % 3) * 150} y={520 + Math.floor(i / 3) * 130} w={86} h={92} lit={i !== 4 ? 1 : 0} f={f} seed={100 + i * 7} />
            ))}
          </div>
        </Plane>
        <Plane depth={0.65}>
          {/* ordinary neighbouring shops */}
          {[{x: 60, n: 'BAKERY'}, {x: 330, n: 'BOOKS'}].map((s, i) => (
            <div key={i} style={{position: 'absolute', left: s.x, top: 470, width: 240, height: 330, backgroundColor: '#0D1728', border: `2.5px solid ${EDGE}`, borderRadius: 6}}>
              <div style={{position: 'absolute', left: 0, right: 0, top: 18, textAlign: 'center', fontFamily: 'Inter', fontWeight: 800, fontSize: 16, letterSpacing: 3.4, color: '#54677F'}}>{s.n}</div>
              <GlowWindow x={34} y={70} w={172} h={170} lit={1} f={f} seed={60 + i * 13} />
            </div>
          ))}
          {/* the Temu storefront */}
          <div style={{position: 'absolute', left: 620, top: 420, width: 620, height: 380, backgroundColor: '#101B31', border: `3px solid ${EDGE}`, borderRadius: 8}}>
            <div style={{position: 'absolute', left: -14, top: -46, width: 648, height: 42, backgroundColor: '#1B2A44', border: `3px solid ${EDGE}`, borderRadius: 5, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <span style={{fontFamily: 'Bebas Neue', fontSize: 30, letterSpacing: 6, color: ORANGE_B}}>TEMU</span>
            </div>
            {/* window with shelves stocked from the local warehouse */}
            <div style={{position: 'absolute', left: 30, top: 26, width: 380, height: 300, backgroundColor: 'rgba(233,196,106,0.07)', border: `2.5px solid ${STEEL}`, borderRadius: 5, overflow: 'hidden'}}>
              <Shelf x={18} y={26} w={344} seed={21} />
              <PriceTag x={36} y={196} price="$12.99" f={f} seed={2} bright={0.85} />
              <PriceTag x={196} y={210} price="$8.49" f={f} seed={5} bright={0.85} />
              {/* the faded $2 tag from Scene 1, in the corner */}
              <PriceTag x={286} y={26} price="$2.00" f={f} seed={9} faded />
            </div>
            {/* door, and through the back door a small warehouse card */}
            <div style={{position: 'absolute', left: 440, top: 60, width: 140, height: 266, backgroundColor: '#0A1424', border: `2.5px solid ${STEEL}`, borderRadius: 5}}>
              <div style={{position: 'absolute', left: 14, top: 16, right: 14, height: 96, backgroundColor: 'rgba(63,185,111,0.10)', border: '2px solid rgba(63,185,111,0.4)', borderRadius: 4, padding: '8px 10px', boxSizing: 'border-box'}}>
                <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 11.5, letterSpacing: 1.6, color: GREEN, lineHeight: 1.5}}>LOCAL<br />WAREHOUSE<br />— US</div>
              </div>
              <div style={{position: 'absolute', left: '50%', top: 190, width: 10, height: 10, marginLeft: 44, borderRadius: '50%', backgroundColor: STEEL}} />
            </div>
          </div>
          <div style={{position: 'absolute', left: 950, top: 822, width: 400, fontFamily: 'Inter', fontWeight: 800, fontSize: 15, letterSpacing: 3, color: MUTED}}>HIGH STREET — TONIGHT</div>
        </Plane>
        <Plane depth={1}>
          <div style={{position: 'absolute', left: walkX, top: 690, transform: `translateY(${f > 205 ? Math.sin((f - 205) * 0.05) * 3.5 : 0}px)`}}>
            <CharacterRig spec={CAST.shopper} pose={evalTrack(shopperTrack, f, 2)} height={330} />
          </div>
          <FlickerLight x={930} y={560} r={230} f={f} seed={17} intensity={0.2} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 1010, height: 221, background: 'linear-gradient(180deg, #101827, #070B12)'}} />
          <div style={{position: 'absolute', left: 40, top: 986, width: 1880, height: 5, backgroundColor: 'rgba(84,103,127,0.55)'}} />
        </Plane>
      </Camera25D>
    </AbsoluteFill>
  );
};

// ============================ SHOT B — the drift back ============================

const FOOT_STEPS: {at: number; v: number}[] = [
  {at: 126, v: 12}, {at: 161, v: 26}, {at: 201, v: 41}, {at: 246, v: 55},
  {at: 284, v: 66}, {at: 311, v: 74}, {at: 328, v: 79},
];

const ShotB: React.FC<{f: number}> = ({f}) => {
  // local f = global - 344. Footfall steps land on irregular
  // beats; +79% lands local 328 ("seventy-nine percent").
  const step = FOOT_STEPS.filter((s) => f >= s.at).pop();
  const foot = step ? step.v : 0;
  const doorOpen = prog(f, 210, 238);
  const shopperTrack: TrackSegment[] = [
    {start: 0, end: 389, pose: () => reactPose('pleased', 0.4), blendIn: 1, blendOut: 0},
    {start: 300, end: 389, pose: () => pointPose(0.55), blendIn: 18, blendOut: 0},
  ];
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <Camera25D
        keys={[
          {frame: 0, x: -20, y: -8, zoom: 1.02},
          {frame: 200, x: 2, y: 2, zoom: 1.06, ease: 'io'},
          {frame: 389, x: 16, y: 8, zoom: 1.1, ease: 'io'},
        ]}
      >
        <Plane depth={0.35}>
          <div style={{position: 'absolute', left: -60, top: -60, width: 2320, height: 1360, background: 'linear-gradient(180deg, #04060C 0%, #0A1220 55%, #070B13 100%)'}} />
          {Array.from({length: 20}).map((_, i) => (
            <div key={i} style={{position: 'absolute', left: rnd(i + 43) * 2100, top: rnd(i + 61) * 260, width: 3, height: 3, borderRadius: '50%', backgroundColor: 'rgba(242,245,250,0.45)'}} />
          ))}
          <div style={{position: 'absolute', left: 180, top: 120, fontFamily: 'Inter', fontWeight: 800, fontSize: 19, letterSpacing: 4, color: '#54677F'}}>THE SAME STREET — A YEAR ON</div>
        </Plane>
        <Plane depth={0.65}>
          {/* storefront again, door easing open as the crowd drifts in */}
          <div style={{position: 'absolute', left: 1180, top: 300, width: 560, height: 470, backgroundColor: '#101B31', border: `3px solid ${EDGE}`, borderRadius: 8}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 20, textAlign: 'center', fontFamily: 'Bebas Neue', fontSize: 34, letterSpacing: 6, color: ORANGE_B}}>TEMU</div>
            <div style={{position: 'absolute', left: 40, top: 84, width: 250, height: 300, backgroundColor: 'rgba(233,196,106,0.07)', border: `2.5px solid ${STEEL}`, borderRadius: 5, overflow: 'hidden'}}>
              <Shelf x={14} y={20} w={222} seed={33} />
              <PriceTag x={120} y={16} price="$2.00" f={f} seed={9} faded />
            </div>
            <div style={{position: 'absolute', left: 330, top: 84, width: 180, height: 386, backgroundColor: '#0A1424', border: `2.5px solid ${STEEL}`, borderRadius: 5, overflow: 'hidden'}}>
              <div style={{position: 'absolute', left: 0, top: 0, width: `${100 - doorOpen * 78}%`, height: '100%', backgroundColor: '#1B2A44', borderRight: `3px solid ${EDGE}`}} />
              <div style={{position: 'absolute', right: 0, top: 0, width: 22, height: '100%', background: 'rgba(233,196,106,0.20)'}} />
            </div>
          </div>
          {/* the footfall plaque set into the pavement */}
          <div style={{position: 'absolute', left: 240, top: 560, width: 620, height: 210, backgroundColor: '#0A1424', border: `3px solid ${STEEL}`, borderRadius: 8, padding: '24px 30px', boxSizing: 'border-box', transform: 'rotate(-0.6deg)'}}>
            <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 15, letterSpacing: 2.6, color: MUTED}}>FOOTFALL — US VISITORS TO TEMU</div>
            <div style={{marginTop: 10, fontFamily: 'Bebas Neue', fontSize: 82, letterSpacing: 2, color: foot >= 79 ? ORANGE_B : TEXT, lineHeight: 1}}>
              {foot === 0 ? '—' : `+${foot}%`}
            </div>
            <div style={{marginTop: 8, fontFamily: 'Inter', fontWeight: 700, fontSize: 14, letterSpacing: 1.6, color: '#5F718C'}}>JUNE 2026 vs JUNE 2025 · ONE COUNT — COMSCORE · FACTS #43 — REPORTED</div>
          </div>
        </Plane>
        <Plane depth={1}>
          <CrowdRow f={f} width={2100} crowd={[
            {spec: CAST.worker, y: 1005, height: 265, x0: 150, speed: 2.6, phase: 1},
            {spec: CAST.seller, y: 1025, height: 285, x0: 700, speed: 2.2, phase: 4},
            {spec: CAST.shopper, y: 985, height: 245, x0: 1250, speed: 3.0, phase: 8},
            {spec: CAST.huangYoung, y: 1015, height: 270, x0: 300, speed: -1.9, phase: 2},
          ]} />
          <div style={{position: 'absolute', left: 950, top: 672}}>
            <CharacterRig spec={CAST.shopper} pose={evalTrack(shopperTrack, f, 5)} height={330} />
          </div>
          <FlickerLight x={1460} y={430} r={220} f={f} seed={23} intensity={0.2} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 1010, height: 221, background: 'linear-gradient(180deg, #101827, #070B12)'}} />
        </Plane>
      </Camera25D>
    </AbsoluteFill>
  );
};

// ============================ SHOT C — ordinary ============================

const FlipTag: React.FC<{x: number; y: number; price: string; at: number; f: number}> = ({x, y, price, at, f}) => {
  const p = prog(f, at, at + 12);
  if (p <= 0) return null;
  const rot = lerp(88, 0, EO(p));
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `perspective(500px) rotateX(${rot}deg) rotate(${p >= 1 ? Math.sin(f * 0.05 + x * 0.01) * 1.6 : 0}deg)`, transformOrigin: '50% 0%'}}>
      <div style={{
        backgroundColor: ORANGE, borderRadius: 6, padding: '8px 18px',
        fontFamily: 'Bebas Neue', fontSize: 34, letterSpacing: 1.5, color: '#1A0E02',
        boxShadow: '0 8px 16px rgba(0,0,0,0.45)', whiteSpace: 'nowrap',
      }}>{price}</div>
    </div>
  );
};

const ShotC: React.FC<{f: number}> = ({f}) => {
  // local f = global - 719. Warehouse card lights local 87
  // ("Local warehouses"), ordinary tags flip local 120
  // ("Normal prices"), the orange drains local 150→185
  // ("No magic") and the frame holds, quiet, to the end.
  const whLit = prog(f, 87, 103);
  const drain = prog(f, 150, 190);
  const shopperTrack: TrackSegment[] = [
    {start: 0, end: 190, pose: () => reactPose('pleased', 0.35), blendIn: 1, blendOut: 0},
    {start: 140, end: 190, pose: () => reactPose('neutral', 0.6), blendIn: 24, blendOut: 0},
  ];
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <Camera25D
        keys={[
          {frame: 0, x: -14, y: -6, zoom: 1.03},
          {frame: 100, x: 4, y: 4, zoom: 1.08, ease: 'io'},
          {frame: 190, x: 10, y: 6, zoom: 1.11, ease: 'io'},
        ]}
      >
        <Plane depth={0.4}>
          <div style={{position: 'absolute', left: -60, top: -60, width: 2320, height: 1360, background: 'linear-gradient(180deg, #05080F 0%, #0B1322 60%, #070B13 100%)'}} />
        </Plane>
        <Plane depth={0.7}>
          {/* through the open back door: the local warehouse, lit */}
          <div style={{position: 'absolute', left: 1290, top: 190, width: 470, height: 520, backgroundColor: '#0C1626', border: `3.5px solid ${STEEL}`, borderRadius: 8, overflow: 'hidden'}}>
            <div style={{position: 'absolute', inset: 0, backgroundColor: 'rgba(63,185,111,0.10)', opacity: whLit}} />
            <div style={{position: 'absolute', left: 0, right: 0, top: 26, textAlign: 'center', fontFamily: 'Inter', fontWeight: 800, fontSize: 17, letterSpacing: 3, color: GREEN, opacity: 0.35 + whLit * 0.65}}>LOCAL WAREHOUSE — US</div>
            {[0, 1, 2].map((r) => (
              <div key={r} style={{position: 'absolute', left: 36, top: 96 + r * 128, width: 398, height: 10, backgroundColor: '#1B2A44', borderRadius: 3}} />
            ))}
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <div key={i} style={{
                position: 'absolute', left: 52 + (i % 4) * 102, top: 62 + Math.floor(i / 4) * 128 + (i % 2) * 56,
                width: 74, height: 52, backgroundColor: ORANGE, borderRadius: 4, opacity: 0.3 + whLit * 0.7,
                transform: `translateY(${Math.sin(f * 0.065 + i * 1.7) * 5}px)`,
              }}>
                <div style={{position: 'absolute', left: '50%', top: 0, width: 3, height: '100%', marginLeft: -1.5, backgroundColor: 'rgba(120,50,0,0.55)'}} />
              </div>
            ))}
            <div style={{position: 'absolute', left: 0, right: 0, bottom: 24, textAlign: 'center', fontFamily: 'Inter', fontWeight: 700, fontSize: 13.5, letterSpacing: 2, color: MUTED, opacity: whLit}}>STOCK ALREADY IN AMERICA — NO FLIGHT, NO LOOPHOLE</div>
          </div>
          <div style={{position: 'absolute', left: 1290, top: 734, width: 470, textAlign: 'center', fontFamily: 'Inter', fontWeight: 800, fontSize: 15, letterSpacing: 2.8, color: MUTED}}>THROUGH THE BACK DOOR</div>
        </Plane>
        <Plane depth={1}>
          {/* the window, close: shelves and ordinary prices */}
          <div style={{position: 'absolute', left: 300, top: 150, width: 880, height: 640, backgroundColor: 'rgba(233,196,106,0.06)', border: `3px solid ${STEEL}`, borderRadius: 8, overflow: 'hidden'}}>
            <Shelf x={50} y={60} w={800} seed={47} />
            <Shelf x={50} y={290} w={800} seed={59} />
            <FlipTag x={90} y={470} price="$12.99" at={120} f={f} />
            <FlipTag x={330} y={486} price="$8.49" at={126} f={f} />
            <FlipTag x={560} y={470} price="$24.99" at={132} f={f} />
            {/* the $2 tag hangs faded above them all */}
            <PriceTag x={700} y={36} price="$2.00" f={f} seed={9} faded />
          </div>
          <div style={{position: 'absolute', left: 300, top: 822, width: 880, fontFamily: 'Inter', fontWeight: 800, fontSize: 15, letterSpacing: 3, color: MUTED}}>NORMAL PRICES — NOTHING UNDER A DOLLAR ANY MORE</div>
          <div style={{position: 'absolute', left: 1150, top: 700, transform: `translateY(${Math.sin(f * 0.05 + 3.3) * 4}px) rotate(${Math.sin(f * 0.042 + 0.3) * 0.7}deg)`, transformOrigin: '50% 92%'}}>
            <CharacterRig spec={CAST.shopper} pose={evalTrack(shopperTrack, f, 9)} height={320} />
          </div>
          <FlickerLight x={620} y={330} r={240} f={f} seed={31} intensity={0.17 * (1 - drain * 0.45)} />
          <LightSheen f={f} speed={8} alpha={0.14} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 1010, height: 221, background: 'linear-gradient(180deg, #101827, #070B12)'}} />
        </Plane>
      </Camera25D>
      {/* on "No magic" the orange drains; the light turns ordinary */}
      <div style={{position: 'absolute', inset: 0, backgroundColor: 'rgba(30,34,46,0.5)', opacity: drain * 0.45, pointerEvents: 'none', mixBlendMode: 'saturation'}} />
      <LightSheen f={f} speed={8} alpha={0.10} />
    </AbsoluteFill>
  );
};

// ============================ captions ============================

type Cap = {from: number; to: number; segs: [string, boolean][]};
const CAPS: Cap[] = [
  {from: 0.00, to: 1.52, segs: [['So where does ', false], ['Temu stand tonight', true], ['?', false]]},
  {from: 2.28, to: 4.01, segs: [['Not dead. ', false], ['Not the killer', true], [' it was.', false]]},
  {from: 4.68, to: 11.48, segs: [['Its parent still holds ', false], ['sixty-seven point nine billion dollars', true], [' in cash — but its growth has ', false], ['slowed to a crawl', true], ['.', false]]},
  {from: 12.06, to: 13.99, segs: [['And yet... the ', false], ['shoppers are drifting back', true], ['.', false]]},
  {from: 14.69, to: 23.97, segs: [['One count put Temu\u2019s American visitors in ', false], ['June twenty twenty-six', true], [' up ', false], ['seventy-nine percent', true], [' on the year before', false]]},
  {from: 24.44, to: 29.68, segs: [['— visiting a Temu that looks... ', false], ['ordinary', true], ['. ', false], ['Local warehouses', true], ['. ', false], ['Normal prices', true], ['. ', false], ['No magic', true], ['.', false]]},
];

const Captions: React.FC<{t: number}> = ({t}) => {
  const cap = CAPS.find((c) => t >= c.from && t < c.to);
  if (!cap) return null;
  const fadeIn = clamp01((t - cap.from) / 0.1);
  const fadeOut = clamp01((cap.to - t) / 0.1);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 44, display: 'flex', justifyContent: 'center', opacity: Math.min(fadeIn, fadeOut)}}>
      <div style={{maxWidth: 1420, backgroundColor: 'rgba(6,9,16,0.78)', borderRadius: 12, padding: '12px 26px', fontFamily: 'Inter', fontWeight: 700, fontSize: 33, lineHeight: 1.3, textAlign: 'center', color: TEXT}}>
        {cap.segs.map(([s, hot], i) => (
          <span key={i} style={hot ? {color: ORANGE_B} : undefined}>{s}</span>
        ))}
      </div>
    </div>
  );
};

// ============================ composition ============================

export const TEMU_S19_FRAMES = TOTAL;

export const TemuScene19: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <ShotList
        shots={[
          {from: 0, to: 362, fadeIn: 0, fadeOut: 18, render: (local) => <ShotA f={local} />},
          {from: 344, to: 733, fadeIn: 18, fadeOut: 14, render: (local) => <ShotB f={local} />},
          {from: 719, to: TOTAL, fadeIn: 14, fadeOut: 0, render: (local) => <ShotC f={local} />},
        ]}
      />
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,0.42) 100%)', pointerEvents: 'none'}} />
      <Captions t={t} />
    </AbsoluteFill>
  );
};
