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
  ConveyorBelt,
  VehicleOnPath,
} from '../../animation-system';

// TEMU — SCENE 17 (Ch4 beats 1–4, "The Rebuild").
// 1315 frames @30fps = 43.83s, timed to MEASURED speech onsets in
// vo_parts/part4.mp3 (silencedetect -35dB d=0.18; fine pass -42dB
// d=0.07). Scene 17 = part4 0.00 -> 43.84 (Chapter 4 opener; the
// next sentence "But the world had learned..." starts 43.84 and
// belongs to Scene 18). Sentence onsets (part4 s = scene s):
// rebuilt-in-the-open 0.10 · Warehouses 2.68 · Local-sellers ~3.6 ·
// new-model/semi-managed 5.04 (name lands ~6.54) · sellers-ship-bulk
// 7.97 · parcel-rolls-off-local-shelf 12.74 · slower/heavier/
// expensive/legal 17.76 (legal ~20.57) · PDD-poured-100B-yuan 22.06
// (¥100B ~24.0, $15B ~25.5) · supporting-the-merchants 27.40 ·
// gambler's-machine-suit 30.72 · chief-admitted 33.45 ·
// rebuild-is-real 41.17 · also-unfinished 42.20 · speech ends 43.40.
// Three shots; crossfades sit inside measured silence gaps
// (21.23–22.06 and 32.75–33.45) so no impact beat is inside a
// transition:
// A) construction over a stylised map: warehouse shells rise in
// America then Europe (cranes lift panels), bulk containers track
// in on rails — the reverse of Scene 1's single-parcel flight —
// local sellers walk in and plug into the warehouses; a parcel
// rolls off a local shelf to a shopper; wall tags stamp SLOWER /
// HEAVIER / MORE EXPENSIVE, then a green LEGAL stamp.
// B) the support-fund document: ¥100 BILLION highlighted, then
// ≈$15 BILLION (FACTS #40 VERIFIED: ¥100B ≈ $14.9B programme,
// Apr 2025 — the narration's "about fifteen billion"), money-flow
// lines pulse from the PDD tower to the small factory cards it
// once fined; the casino wheel from Scene 7 sits on a desk and a
// necktie drapes over it — "put on a suit".
// C) the admission + verdict: most merchant cards still sit on the
// China side of the map, few plugged in locally; a construction
// sign's progress bar fills, shudders and stops UNNUMBERED at
// "unfinished" — REBUILD: REAL — UNFINISHED. No music.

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
const LOSS = '#E8483F';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const prog = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const EO = Easing.bezier(0.16, 1, 0.3, 1);
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const TOTAL = 1315;
// Slow warm light band drifting across the shot — ambient light play
// so flat document/card shots never sit frozen between beats.
const LightSheen: React.FC<{f: number; speed?: number; alpha?: number}> = ({f, speed = 9, alpha = 0.16}) => {
  const x = ((f * speed) % 3400) - 700;
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none',
      background: `linear-gradient(100deg, rgba(255,214,150,0) ${x - 360}px, rgba(255,214,150,${alpha}) ${x}px, rgba(255,214,150,0) ${x + 360}px)`}} />
  );
};


// ============================ shared bits ============================

const Warehouse: React.FC<{x: number; y: number; w: number; build: number; label: string; sign?: string; signLit?: number}> = ({x, y, w, build, label, sign, signLit = 0}) => {
  const wallH = 240 * EO(build);
  return (
    <div style={{position: 'absolute', left: x, top: y}}>
      {/* roof lifted in by crane until build completes */}
      <div style={{
        position: 'absolute', left: -14, top: -34 - (1 - EO(build)) * 190, width: w + 28, height: 40,
        backgroundColor: '#1B2A44', border: `3px solid ${EDGE}`, borderRadius: 5,
        opacity: build <= 0 ? 0 : 1,
      }} />
      {(1 - EO(build)) > 0.02 && build > 0 && (
        <>
          <div style={{position: 'absolute', left: w * 0.3, top: -34 - (1 - EO(build)) * 190 - 150, width: 3, height: 150, backgroundColor: 'rgba(154,167,189,0.55)'}} />
          <div style={{position: 'absolute', left: w * 0.68, top: -34 - (1 - EO(build)) * 190 - 150, width: 3, height: 150, backgroundColor: 'rgba(154,167,189,0.55)'}} />
        </>
      )}
      <div style={{
        position: 'absolute', left: 0, top: 240 - wallH, width: w, height: wallH,
        backgroundColor: '#101B31', border: `3px solid ${EDGE}`, borderRadius: 6, overflow: 'hidden',
      }}>
        <div style={{position: 'absolute', left: w / 2 - 70, bottom: 0, width: 140, height: 150, backgroundColor: '#0A1220', border: `2.5px solid ${EDGE}`, borderBottom: 'none'}} />
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{position: 'absolute', left: 26 + i * ((w - 90) / 3), top: 26, width: 44, height: 52, backgroundColor: 'rgba(233,196,106,0.16)', border: `2px solid ${EDGE}`}} />
        ))}
      </div>
      <div style={{position: 'absolute', left: 16, top: 148, fontFamily: 'Inter', fontWeight: 800, fontSize: 17, letterSpacing: 3, color: MUTED, whiteSpace: 'nowrap', width: 640}}>{label}</div>
      {sign && (
        <div style={{
          position: 'absolute', left: w / 2 - 150, top: -104, width: 300, textAlign: 'center',
          fontFamily: 'Bebas Neue', fontSize: 40, letterSpacing: 4,
          color: signLit > 0.5 ? ORANGE_B : '#54677F',
          textShadow: signLit > 0.5 ? '0 0 16px rgba(251,119,1,0.65)' : 'none',
        }}>{sign}</div>
      )}
    </div>
  );
};

const PalletStack: React.FC<{x: number; y: number; n: number; seed: number}> = ({x, y, n, seed}) => (
  <div style={{position: 'absolute', left: x, top: y}}>
    {Array.from({length: n}).map((_, i) => (
      <div key={i} style={{
        position: 'absolute', left: (rnd(seed + i) - 0.5) * 6, top: -i * 34, width: 74, height: 30,
        backgroundColor: i % 2 ? '#5A4326' : '#6B4E2C', border: '2px solid rgba(0,0,0,0.35)', borderRadius: 3,
      }} />
    ))}
  </div>
);

const StampTag: React.FC<{x: number; y: number; label: string; at: number; f: number; color: string}> = ({x, y, label, at, f, color}) => {
  const p = prog(f, at, at + 7);
  if (p <= 0) return null;
  const scale = lerp(1.7, 1, EO(p));
  return (
    <div style={{
      position: 'absolute', left: x, top: y, transform: `scale(${scale}) rotate(-4deg)`, opacity: p,
      border: `3.5px solid ${color}`, borderRadius: 6, padding: '6px 16px',
      fontFamily: 'Bebas Neue', fontSize: 30, letterSpacing: 2.5, color,
      backgroundColor: 'rgba(7,10,18,0.72)',
    }}>{label}</div>
  );
};

// ============================ SHOT A — the rebuild ============================

const ShotA: React.FC<{f: number}> = ({f}) => {
  const usBuild = prog(f, 80, 205);
  const euBuild = prog(f, 112, 240);
  const signLit = prog(f, 196, 214);
  // sellers walk in from the edges and stop at their warehouses
  const sellerWalk = prog(f, 150, 330);
  const sellerX = lerp(-140, 420, EO(sellerWalk));
  const sellerPose = sellerWalk < 1
    ? evalTrack([{start: 0, end: 662, pose: walk({freq: 0.3, stride: 0.9}), blendIn: 1, blendOut: 0}], f, 2)
    : evalTrack([{start: 0, end: 662, pose: () => pointPose(0.5), blendIn: 12, blendOut: 0}], f, 2);
  const workerTrack: TrackSegment[] = [
    {start: 0, end: 662, pose: () => ({headTilt: 2}), blendIn: 1, blendOut: 0},
    {start: 382, end: 520, pose: () => pointPose(0.55), blendIn: 18, blendOut: 22},
    {start: 520, end: 662, pose: () => reactPose('pleased', 0.45), blendIn: 24, blendOut: 0},
  ];
  const shopperTrack: TrackSegment[] = [
    {start: 0, end: 662, pose: () => reactPose('surprised', 0.35), blendIn: 1, blendOut: 0},
    {start: 430, end: 662, pose: () => reactPose('pleased', 0.7), blendIn: 26, blendOut: 0},
    {start: 440, end: 662, pose: () => pointPose(0.4, true), blendIn: 20, blendOut: 0},
  ];
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <Camera25D
        keys={[
          {frame: 0, x: -22, y: -8, zoom: 1.01},
          {frame: 330, x: 4, y: 4, zoom: 1.06, ease: 'io'},
          {frame: 662, x: 22, y: 12, zoom: 1.1, ease: 'io'},
        ]}
      >
        <Plane depth={0.35}>
          <div style={{position: 'absolute', left: -60, top: -60, width: 2320, height: 1360, background: 'linear-gradient(180deg, #060A13 0%, #0A1322 58%, #070B13 100%)'}} />
          {/* stylised map: two landmass blocks, ocean between */}
          <div style={{position: 'absolute', left: 230, top: 120, width: 740, height: 560, border: `2px dashed rgba(44,66,95,0.8)`, borderRadius: 26}} />
          <div style={{position: 'absolute', left: 1180, top: 120, width: 700, height: 560, border: `2px dashed rgba(44,66,95,0.8)`, borderRadius: 26}} />
          <div style={{position: 'absolute', left: 266, top: 140, fontFamily: 'Inter', fontWeight: 800, fontSize: 19, letterSpacing: 4, color: '#54677F'}}>AMERICA</div>
          <div style={{position: 'absolute', left: 1216, top: 140, fontFamily: 'Inter', fontWeight: 800, fontSize: 19, letterSpacing: 4, color: '#54677F'}}>EUROPE</div>
          {/* the old flight route, now faded to a ghost */}
          <svg style={{position: 'absolute', left: 0, top: 0}} width={2040} height={1231} viewBox="0 0 2040 1231">
            <path d="M 120 300 C 600 120, 1300 120, 1780 300" fill="none" stroke="rgba(251,119,1,0.20)" strokeWidth={3} strokeDasharray="4 14" />
          </svg>
          <div style={{position: 'absolute', left: 760, top: 176, fontFamily: 'Inter', fontWeight: 700, fontSize: 15, letterSpacing: 2.4, color: 'rgba(154,167,189,0.55)'}}>THE OLD WAY — ONE PARCEL, ONE FLIGHT</div>
        </Plane>
        <Plane depth={0.65}>
          <Warehouse x={300} y={430} w={520} build={usBuild} label="WAREHOUSE — USA" sign="SEMI-MANAGED" signLit={signLit} />
          <Warehouse x={1230} y={430} w={500} build={euBuild} label="WAREHOUSE — EUROPE" />
          {/* bulk stock grows inside the US warehouse as the VO explains bulk shipping */}
          {prog(f, 240, 370) > 0 && (
            <>
              <PalletStack x={358} y={640} n={Math.max(1, Math.round(3 * prog(f, 240, 330)))} seed={4} />
              <PalletStack x={650} y={640} n={Math.max(1, Math.round(2 * prog(f, 280, 370)))} seed={9} />
            </>
          )}
          {/* containers track IN on rails — bulk freight, the reverse of Scene 1 */}
          <div style={{position: 'absolute', left: 60, top: 856, width: 1800, height: 5, backgroundColor: 'rgba(84,103,127,0.7)'}} />
          <div style={{position: 'absolute', left: 60, top: 872, width: 1800, height: 5, backgroundColor: 'rgba(84,103,127,0.5)'}} />
          <VehicleOnPath path={[{x: -160, y: 838}, {x: 430, y: 838}]} f={f} start={150} dur={210} kind="truck" />
          <VehicleOnPath path={[{x: 880, y: 838}, {x: 1420, y: 838}]} f={f} start={205} dur={200} kind="truck" />
        </Plane>
        <Plane depth={1}>
          {/* local seller walks in and plugs into the US warehouse */}
          <div style={{position: 'absolute', left: sellerX, top: 668, transform: `translateY(${Math.sin(f * 0.05) * 3.5}px)`}}>
            <CharacterRig spec={CAST.seller} pose={sellerPose} height={300} />
          </div>
          <div style={{position: 'absolute', left: 1330, top: 668, transform: `translateY(${Math.sin(f * 0.05 + 1.7) * 3.5}px)`}}>
            <CharacterRig spec={CAST.seller} pose={evalTrack([{start: 0, end: 662, pose: () => reactPose('pleased', 0.4), blendIn: 1, blendOut: 0}, {start: 300, end: 662, pose: () => pointPose(0.45), blendIn: 20, blendOut: 0}], f, 7)} height={300} />
          </div>
          {/* the parcel now rolls off a LOCAL shelf */}
          <ConveyorBelt x={820} y={905} w={560} f={f} speed={2.4} parcels={5} />
          <div style={{position: 'absolute', left: 760, top: 640, transform: `translateY(${Math.sin(f * 0.05 + 3.1) * 3.5}px)`}}>
            <CharacterRig spec={CAST.worker} pose={evalTrack(workerTrack, f, 5)} height={320} />
          </div>
          <div style={{position: 'absolute', left: 1470, top: 655, transform: `translateY(${Math.sin(f * 0.05 + 4.4) * 3.5}px)`}}>
            <CharacterRig spec={CAST.shopper} pose={evalTrack(shopperTrack, f, 9)} height={310} flip />
          </div>
          {/* the cost of the new way, stamped on the warehouse wall in VO order */}
          <StampTag x={330} y={726} label="SLOWER TO BUILD" at={533} f={f} color={ORANGE_B} />
          <StampTag x={562} y={726} label="HEAVIER" at={567} f={f} color={ORANGE_B} />
          <StampTag x={732} y={726} label="MORE EXPENSIVE" at={597} f={f} color={ORANGE_B} />
          <StampTag x={1210} y={726} label="✓ LEGAL" at={617} f={f} color={GREEN} />
          <FlickerLight x={470} y={330} r={190} f={f} seed={23} intensity={0.42} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 1010, height: 221, background: 'linear-gradient(180deg, #101827, #070B12)'}} />
        </Plane>
      </Camera25D>
    </AbsoluteFill>
  );
};

// ============================ SHOT B — the support fund ============================

const FlowLine: React.FC<{x1: number; y1: number; x2: number; y2: number; f: number; start: number; seed: number}> = ({x1, y1, x2, y2, f, start, seed}) => {
  const on = prog(f, start, start + 20);
  if (on <= 0) return null;
  const mx = (x1 + x2) / 2, my = Math.min(y1, y2) - 90;
  const dots = [0, 1, 2].map((i) => {
    const t = ((f * 0.02 + i / 3 + seed) % 1);
    const ix = lerp(lerp(x1, mx, t), lerp(mx, x2, t), t);
    const iy = lerp(lerp(y1, my, t), lerp(my, y2, t), t);
    return <circle key={i} cx={ix} cy={iy} r={10.5} fill={GOLD} opacity={0.9 * on} />;
  });
  return (
    <svg style={{position: 'absolute', left: 0, top: 0}} width={2040} height={1231} viewBox="0 0 2040 1231">
      <path d={`M ${x1} ${y1} Q ${mx} ${my}, ${x2} ${y2}`} fill="none" stroke="rgba(233,196,106,0.5)" strokeWidth={3} strokeDasharray="8 9" strokeDashoffset={-f * 0.8} opacity={on} />
      {dots}
    </svg>
  );
};

const ShotB: React.FC<{f: number}> = ({f}) => {
  // local f = global - 646. Highlights: ¥100B at local 74 (global
  // 720), $15B at local 119 (global 765); flows start local 164
  // (global 810); the tie drapes local 276..330 (global 922..976).
  const hl1 = prog(f, 74, 92);
  const hl2 = prog(f, 119, 137);
  const tie = prog(f, 276, 330);
  const sellerTrack: TrackSegment[] = [
    {start: 0, end: 364, pose: () => reactPose('worried', 0.55), blendIn: 1, blendOut: 0},
    {start: 190, end: 364, pose: () => reactPose('pleased', 0.65), blendIn: 26, blendOut: 0},
  ];
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <Camera25D
        keys={[
          {frame: 0, x: -16, y: -6, zoom: 1.02},
          {frame: 180, x: 2, y: 4, zoom: 1.06, ease: 'io'},
          {frame: 364, x: 14, y: 10, zoom: 1.09, ease: 'io'},
        ]}
      >
        <Plane depth={0.4}>
          <div style={{position: 'absolute', left: -60, top: -60, width: 2320, height: 1360, background: 'linear-gradient(180deg, #05080F 0%, #0A1120 60%, #070B13 100%)'}} />
          {/* the PDD tower the money pours FROM */}
          <div style={{position: 'absolute', left: 280, top: 150, width: 250, height: 640, backgroundColor: '#0D1730', border: `3px solid ${EDGE}`, borderRadius: 8}} />
          <GlowWindow x={320} y={200} w={52} h={66} lit={0.82 + 0.16 * Math.sin(f * 0.05 + 3)} f={f} seed={3} />
          <GlowWindow x={410} y={200} w={52} h={66} lit={0.82 + 0.16 * Math.sin(f * 0.05 + 6)} f={f} seed={6} />
          <GlowWindow x={320} y={310} w={52} h={66} lit={0} f={f} seed={8} />
          <GlowWindow x={410} y={310} w={52} h={66} lit={0.82 + 0.16 * Math.sin(f * 0.05 + 12)} f={f} seed={12} />
          <div style={{position: 'absolute', left: 280, top: 812, width: 250, textAlign: 'center', fontFamily: 'Inter', fontWeight: 800, fontSize: 17, letterSpacing: 3, color: MUTED}}>PDD HOLDINGS</div>
        </Plane>
        <Plane depth={0.7}>
          <FlowLine x1={530} y1={430} x2={1330} y2={330} f={f} start={36} seed={0.13} />
          <FlowLine x1={530} y1={470} x2={1400} y2={560} f={f} start={50} seed={0.47} />
          <FlowLine x1={530} y1={510} x2={1330} y2={780} f={f} start={64} seed={0.81} />
          {/* the small factory cards the money returns to */}
          {[{x: 1330, y: 250, l: 'FACTORY — SELLER A'}, {x: 1400, y: 480, l: 'FACTORY — SELLER B'}, {x: 1330, y: 700, l: 'FACTORY — SELLER C'}].map((c, i) => (
            <div key={i} style={{position: 'absolute', left: c.x, top: c.y, width: 330, height: 120, backgroundColor: '#101B31', border: `2.5px solid ${EDGE}`, borderRadius: 7, padding: '14px 18px', boxSizing: 'border-box'}}>
              <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 15, letterSpacing: 2, color: MUTED}}>{c.l}</div>
              <div style={{marginTop: 12, height: 12, borderRadius: 6, backgroundColor: 'rgba(233,196,106,0.25)', width: `${40 + 55 * prog(f, 164 + i * 14, 230 + i * 14)}%`}} />
            </div>
          ))}
          <div style={{position: 'absolute', left: 1560, top: 742, transform: `translateY(${Math.sin(f * 0.05 + 2.2) * 3.5}px) rotate(${Math.sin(f * 0.045 + 0.4) * 0.9}deg)`, transformOrigin: '50% 92%'}}>
            <CharacterRig spec={CAST.seller} pose={evalTrack(sellerTrack, f, 11)} height={270} flip />
          </div>
        </Plane>
        <Plane depth={1}>
          {/* the support-fund document — clauses highlight in VO order */}
          <div style={{
            position: 'absolute', left: 480, top: 130, width: 700, height: 520,
            backgroundColor: PAPER, borderRadius: 8, boxShadow: '0 26px 50px rgba(0,0,0,0.6)',
            padding: '34px 42px', boxSizing: 'border-box', transform: 'rotate(-1.1deg)',
          }}>
            <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 19, letterSpacing: 3, color: INK}}>PDD HOLDINGS — OFFICIAL PROGRAMME</div>
            <div style={{marginTop: 6, fontFamily: 'Bebas Neue', fontSize: 44, letterSpacing: 2, color: INK}}>MERCHANT SUPPORT FUND</div>
            <div style={{marginTop: 4, fontFamily: 'Inter', fontWeight: 600, fontSize: 15, color: '#5A544A'}}>Announced April 2025 · for the merchants who sell on Temu</div>
            <div style={{marginTop: 30, position: 'relative', padding: '10px 14px'}}>
              <div style={{position: 'absolute', inset: 0, backgroundColor: 'rgba(251,119,1,0.30)', borderRadius: 5, transform: `scaleX(${hl1})`, transformOrigin: '0 50%', opacity: hl1 >= 1 ? 0.86 + 0.14 * Math.sin(f * 0.06) : 1}} />
              <div style={{position: 'relative', fontFamily: 'Bebas Neue', fontSize: 62, letterSpacing: 2, color: INK}}>¥100 BILLION COMMITTED</div>
            </div>
            <div style={{marginTop: 12, position: 'relative', padding: '10px 14px'}}>
              <div style={{position: 'absolute', inset: 0, backgroundColor: 'rgba(251,119,1,0.30)', borderRadius: 5, transform: `scaleX(${hl2})`, transformOrigin: '0 50%', opacity: hl2 >= 1 ? 0.86 + 0.14 * Math.sin(f * 0.06 + 2) : 1}} />
              <div style={{position: 'relative', fontFamily: 'Inter', fontWeight: 800, fontSize: 30, color: INK}}>≈ $15 BILLION — IN SUPPORT &amp; FEE RELIEF</div>
            </div>
            {[0.94, 0.88, 0.9, 0.72].map((w, i) => (
              <div key={i} style={{marginTop: i === 0 ? 26 : 13, width: `${w * 100}%`, height: 9, borderRadius: 5, backgroundColor: 'rgba(35,32,42,0.20)'}} />
            ))}
            <div style={{marginTop: 22, fontFamily: 'Inter', fontWeight: 700, fontSize: 14, letterSpacing: 1.6, color: '#5A544A'}}>SOURCE: PDD PROGRAMME REPORTING · FACTS #40 — VERIFIED</div>
          </div>
          {/* the casino wheel from Scene 7, on a desk — and the suit */}
          <div style={{position: 'absolute', left: 560, top: 884, width: 560, height: 26, backgroundColor: '#3A2C1C', borderRadius: 4}} />
          <div style={{position: 'absolute', left: 700, top: 690, width: 190, height: 190, borderRadius: '50%', border: `10px solid ${STEEL}`, background: 'conic-gradient(#FB7701 0 40deg, #31435F 40deg 85deg, #E9C46A 85deg 130deg, #31435F 130deg 175deg, #FB7701 175deg 220deg, #31435F 220deg 265deg, #E9C46A 265deg 310deg, #31435F 310deg 360deg)', transform: `rotate(${18 + 26 * EO(prog(f, 240, 276)) + Math.max(0, f - 276) * 0.22}deg)`, opacity: prog(f, 236, 252)}}>
            <div style={{position: 'absolute', left: '50%', top: '50%', width: 44, height: 44, marginLeft: -22, marginTop: -22, borderRadius: '50%', backgroundColor: GOLD}} />
          </div>
          {/* the necktie drapes over the wheel with cloth ease */}
          {tie > 0 && (
            <div style={{
              position: 'absolute', left: 762, top: 674, width: 66, height: 250 * EO(tie),
              transform: `rotate(${lerp(-16, 5, EO(tie)) + (tie >= 1 ? Math.sin(f * 0.05) * 1.8 : 0)}deg)`, transformOrigin: '50% 0',
            }}>
              <div style={{width: '100%', height: '100%', background: 'linear-gradient(180deg, #7A1F1F, #5E1717)', borderRadius: '6px 6px 30px 30px', clipPath: 'polygon(18% 0, 82% 0, 100% 78%, 50% 100%, 0 78%)'}} />
              <div style={{position: 'absolute', left: 8, top: -16, width: 50, height: 34, backgroundColor: '#5E1717', borderRadius: 5, transform: 'rotate(45deg)'}} />
            </div>
          )}
          <div style={{position: 'absolute', left: 930, top: 800, fontFamily: 'Inter', fontWeight: 800, fontSize: 15, letterSpacing: 2.6, color: MUTED}}>THE GAMBLER&apos;S WHEEL — IN A SUIT</div>
          <LightSheen f={f} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 1010, height: 221, background: 'linear-gradient(180deg, #101827, #070B12)'}} />
        </Plane>
      </Camera25D>
    </AbsoluteFill>
  );
};

// ============================ SHOT C — real, and unfinished ============================

const ShotC: React.FC<{f: number}> = ({f}) => {
  // local f = global - 994. The bar fills local 240..272 (global
  // 1234..1266, "The rebuild is real"), then shudders and stops at
  // local 272 (global 1266 = the measured "unfinished" onset).
  const fill = prog(f, 240, 272);
  const stopped = prog(f, 272, 278);
  const shudder = stopped > 0 && stopped < 1 ? Math.sin(f * 2.4) * 3 * (1 - stopped) : 0;
  const barW = 0.6 * EO(fill);
  const chiefTrack: TrackSegment[] = [
    {start: 0, end: 321, pose: () => ({headTilt: 3}), blendIn: 1, blendOut: 0},
    {start: 30, end: 210, pose: () => pointPose(0.6), blendIn: 20, blendOut: 24},
    {start: 230, end: 321, pose: () => reactPose('neutral', 0.5), blendIn: 20, blendOut: 0},
  ];
  const merchantXs = [260, 460, 660, 860, 1040];
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <Camera25D
        keys={[
          {frame: 0, x: -18, y: -8, zoom: 1.02},
          {frame: 160, x: 0, y: 2, zoom: 1.06, ease: 'io'},
          {frame: 321, x: 12, y: 8, zoom: 1.09, ease: 'io'},
        ]}
      >
        <Plane depth={0.35}>
          <div style={{position: 'absolute', left: -60, top: -60, width: 2320, height: 1360, background: 'linear-gradient(180deg, #05080F 0%, #0A1120 60%, #070B13 100%)'}} />
          <div style={{position: 'absolute', left: 210, top: 110, width: 1000, height: 480, border: `2px dashed rgba(44,66,95,0.8)`, borderRadius: 26}} />
          <div style={{position: 'absolute', left: 1330, top: 110, width: 560, height: 480, border: `2px dashed rgba(44,66,95,0.8)`, borderRadius: 26}} />
          <div style={{position: 'absolute', left: 246, top: 130, fontFamily: 'Inter', fontWeight: 800, fontSize: 19, letterSpacing: 4, color: '#54677F'}}>CHINA — MOST MERCHANTS STILL HERE</div>
          <div style={{position: 'absolute', left: 1366, top: 130, fontFamily: 'Inter', fontWeight: 800, fontSize: 19, letterSpacing: 4, color: '#54677F'}}>AMERICA · EUROPE</div>
        </Plane>
        <Plane depth={0.7}>
          {/* most merchant cards stay on the China side; their dotted
              lines reach toward the warehouses and fade */}
          <svg style={{position: 'absolute', left: 0, top: 0}} width={2040} height={1231} viewBox="0 0 2040 1231">
            {merchantXs.map((x, i) => (
              <path key={i} d={`M ${x + 130} 420 C ${x + 420} 380, 1150 360, 1330 350`} fill="none" stroke="rgba(233,196,106,0.35)" strokeWidth={2.5} strokeDasharray="6 10" strokeDashoffset={-f * 0.9} opacity={0.25 + 0.35 * Math.abs(Math.sin(f * 0.03 + i * 1.7))} />
            ))}
          </svg>
          {merchantXs.map((x, i) => (
            <div key={i} style={{position: 'absolute', left: x, top: 300 + (i % 2) * 46, width: 250, height: 108, backgroundColor: '#101B31', border: `2.5px solid ${EDGE}`, borderRadius: 7, padding: '12px 16px', boxSizing: 'border-box', transform: `translate(${Math.sin(f * 0.037 + i * 1.3) * 2.5}px, ${Math.sin(f * 0.055 + i * 2.2) * 7}px)`}}>
              <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 14, letterSpacing: 1.8, color: MUTED}}>MERCHANT {String.fromCharCode(65 + i)}</div>
              <div style={{marginTop: 8, fontFamily: 'Inter', fontWeight: 700, fontSize: 14, color: TEXT}}>Ships from China</div>
              <div style={{marginTop: 6, height: 8, borderRadius: 4, backgroundColor: 'rgba(251,119,1,0.5)', width: '70%'}} />
            </div>
          ))}
          {/* only two cards made it across */}
          {[0, 1].map((i) => (
            <div key={i} style={{position: 'absolute', left: 1330 + i * 280, top: 300 + i * 60, width: 250, height: 108, backgroundColor: '#12233C', border: `2.5px solid ${GREEN}`, borderRadius: 7, padding: '12px 16px', boxSizing: 'border-box'}}>
              <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 14, letterSpacing: 1.8, color: GREEN}}>LOCAL SELLER</div>
              <div style={{marginTop: 8, fontFamily: 'Inter', fontWeight: 700, fontSize: 14, color: TEXT}}>Stocked in a local warehouse</div>
              <div style={{marginTop: 6, height: 8, borderRadius: 4, backgroundColor: 'rgba(63,185,111,0.55)', width: '85%'}} />
            </div>
          ))}
          <div style={{position: 'absolute', left: 300, top: 616, width: 780, lineHeight: 1.45, fontFamily: 'Inter', fontWeight: 600, fontSize: 16, color: MUTED}}>Temu&apos;s own chief admitted it in 2026: most merchants are still not based in America or Europe. (FACTS #44 — REPORTED)</div>
        </Plane>
        <Plane depth={1}>
          <div style={{position: 'absolute', left: 1420, top: 560, transform: `translateY(${Math.sin(f * 0.05 + 0.9) * 3}px)`}}>
            <CharacterRig spec={CAST.huangYoung} pose={evalTrack(chiefTrack, f, 13)} height={330} />
          </div>
          {/* the construction sign: the bar fills, shudders, stops —
              deliberately UNNUMBERED (no figure exists to show) */}
          <div style={{
            position: 'absolute', left: 260, top: 730, width: 1080, height: 190,
            backgroundColor: '#0D1730', border: `3px solid ${EDGE}`, borderRadius: 10,
            padding: '26px 34px', boxSizing: 'border-box',
            transform: `translateX(${shudder}px)`,
          }}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
              <div style={{fontFamily: 'Bebas Neue', fontSize: 44, letterSpacing: 3, color: TEXT}}>
                REBUILD: <span style={{color: GREEN}}>REAL</span>
                {stopped > 0 && <span style={{color: ORANGE_B}}> — UNFINISHED</span>}
              </div>
              <div style={{fontFamily: 'Inter', fontWeight: 700, fontSize: 14, letterSpacing: 2, color: MUTED}}>NO % — NO FIGURE EXISTS</div>
            </div>
            <div style={{marginTop: 20, height: 34, borderRadius: 8, backgroundColor: 'rgba(154,167,189,0.18)', overflow: 'hidden'}}>
              <div style={{height: '100%', width: `${barW * 100}%`, background: `linear-gradient(90deg, ${ORANGE}, ${ORANGE_B})`, borderRadius: 8, filter: `brightness(${1 + (stopped > 0 ? 0.17 * Math.sin(f * 0.09) : 0)})`}} />
            </div>
            <div style={{marginTop: 12, display: 'flex', gap: 8}}>
              {Array.from({length: 12}).map((_, i) => (
                <div key={i} style={{flex: 1, height: 6, borderRadius: 3, backgroundColor: i / 12 <= barW ? 'rgba(251,119,1,0.55)' : 'rgba(154,167,189,0.15)'}} />
              ))}
            </div>
          </div>
          <FlickerLight x={1560} y={300} r={200} f={f} seed={37} intensity={0.45} />
          <div style={{position: 'absolute', left: 1306, top: 706, width: 18, height: 18, borderRadius: '50%', backgroundColor: ORANGE_B, opacity: 0.35 + 0.65 * Math.abs(Math.sin(f * 0.09)), boxShadow: `0 0 ${16 + 14 * Math.abs(Math.sin(f * 0.09))}px rgba(255,154,61,0.8)`}} />
          <LightSheen f={f} speed={8} alpha={0.13} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 1010, height: 221, background: 'linear-gradient(180deg, #101827, #070B12)'}} />
        </Plane>
      </Camera25D>
    </AbsoluteFill>
  );
};

// ============================ captions ============================

type Cap = {from: number; to: number; segs: [string, boolean][]};
const CAPS: Cap[] = [
  {from: 0.10, to: 2.26, segs: [['Temu ', false], ['rebuilt itself', true], [' in the open.', false]]},
  {from: 2.68, to: 4.36, segs: [['Warehouses.', true], [' Local sellers.', true]]},
  {from: 5.04, to: 7.52, segs: [['The new model had a name — ', false], ['semi-managed', true], [':', false]]},
  {from: 7.97, to: 12.21, segs: [['sellers ship their stock ', false], ['in bulk', true], [' into warehouses inside America and Europe,', false]]},
  {from: 12.74, to: 17.19, segs: [['and the parcel that once flew from a Chinese factory now ', false], ['rolls off a local shelf', true], ['.', false]]},
  {from: 17.76, to: 21.23, segs: [['Slower to build. Heavier. More expensive... ', false], ['and legal', true], ['.', false]]},
  {from: 22.06, to: 26.98, segs: [['PDD poured ', false], ['one hundred billion yuan', true], [' — about ', false], ['fifteen billion dollars', true], [' —', false]]},
  {from: 27.40, to: 30.02, segs: [['into supporting the ', false], ['very merchants it once fined', true], ['.', false]]},
  {from: 30.72, to: 32.75, segs: [["The gambler's machine ", false], ['put on a suit', true], ['.', false]]},
  {from: 33.45, to: 37.20, segs: [["Though Temu's own chief admitted, in 2026, that ", false]]},
  {from: 37.20, to: 40.98, segs: [['most of its merchants are still not based', true], [' in America or Europe at all.', false]]},
  {from: 41.17, to: 42.20, segs: [['The rebuild is ', false], ['real', true], ['.', false]]},
  {from: 42.20, to: 43.40, segs: [['It is also ', false], ['unfinished', true], ['.', false]]},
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

export const TEMU_S17_FRAMES = TOTAL;

export const TemuScene17: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <ShotList
        shots={[
          {from: 0, to: 662, fadeIn: 0, fadeOut: 16, render: (local) => <ShotA f={local} />},
          {from: 646, to: 1010, fadeIn: 16, fadeOut: 16, render: (local) => <ShotB f={local} />},
          {from: 994, to: TOTAL, fadeIn: 16, fadeOut: 0, render: (local) => <ShotC f={local} />},
        ]}
      />
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,0.42) 100%)', pointerEvents: 'none'}} />
      <Captions t={t} />
    </AbsoluteFill>
  );
};
