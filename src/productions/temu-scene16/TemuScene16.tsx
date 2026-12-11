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
  TrackSegment,
  FlickerLight,
  GlowWindow,
  SmokeEmitter,
  ConveyorBelt,
} from '../../animation-system';

// TEMU — SCENE 16 (Ch3 beat 13, Q&A — "Did Temu Die?").
// 361 frames @30fps = 12.03s, timed to MEASURED speech onsets in
// vo_parts/part3.mp3 (silencedetect -35dB d=0.18; fine pass -42dB
// d=0.07). Scene 16 = part3 136.862 -> 148.880 (end of part3 =
// end of Chapter 3; Chapter 4 opens in part4). Sentence onsets
// (part3 s = scene-local s): So... 0.00 · did-Temu-die 0.60 ·
// headlines-said 2.15 · but 4.01 · watch-the-machine 4.37 ·
// a-machine-does-not-die 7.04 · sixty-seven-billion 10.82 ·
// speech ends 11.79.
// Two shots, overlapping crossfade f192-208 placed in the measured
// silence gap (local 6.52-7.04) so no impact beat sits inside the
// transition:
// A) a wall of newspaper front pages (our recreations) screaming
// orange charge headlines — IT'S OVER / DEATH OF TEMU — fluttering
// as the camera pushes in; a shopper reads them, worried. On
// "watch the machine" she turns and points at the wall's centre
// page; the pages tear/slide apart as the camera pushes THROUGH.
// B) behind the wall, in the dark: the machine itself — factory +
// warehouse miniature, conveyor still running with parcels, one
// lit window, a worker tending the line — quiet but intact, and
// the vault plate from Scene 1 glowing $67 BILLION (FACTS #41:
// PDD cash $67.9B as of 30 Sep 2026 VERIFIED; the narration's
// "sixty-seven billion" is the rounded figure, the plate carries
// the narration's number as in Scene 1). The plate's glow lands
// on the measured "sixty-seven billion dollars" onset. No music.

const ORANGE = '#FB7701';
const ORANGE_B = '#FF9A3D';
const BG = '#070A12';
const TEXT = '#F2F5FA';
const MUTED = '#9AA7BD';
const EDGE = '#2C425F';
const INK = '#23202A';
const PAPER = '#EDE6D2';
const PAPER2 = '#E2D9C2';
const LOSS = '#E8483F';
const STEEL = '#31435F';
const GOLD = '#E9C46A';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const prog = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const EO = Easing.bezier(0.16, 1, 0.3, 1);
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const TOTAL = 361;

// ============================ SHOT A — the headline wall ============================

type PageSpec = {
  x: number; y: number; w: number; h: number; rot: number; seed: number;
  mast: string; head: string; headSize: number; sub: string; tone: string;
  torn?: 'left' | 'right';
};

const PAGES: PageSpec[] = [
  {x: 60, y: 90, w: 520, h: 660, rot: -2.4, seed: 3, mast: 'THE DAILY LEDGER', head: "IT'S OVER", headSize: 92, sub: 'TEMU ERA ENDS IN RUINS', tone: PAPER},
  {x: 700, y: 60, w: 540, h: 700, rot: 1.2, seed: 7, mast: 'MARKET WATCH', head: 'DEATH OF TEMU', headSize: 74, sub: 'THE CHEAP EMPIRE IS FINISHED', tone: PAPER2, torn: 'left'},
  {x: 700, y: 60, w: 540, h: 700, rot: 1.2, seed: 7, mast: 'MARKET WATCH', head: 'DEATH OF TEMU', headSize: 74, sub: 'THE CHEAP EMPIRE IS FINISHED', tone: PAPER2, torn: 'right'},
  {x: 1360, y: 100, w: 500, h: 640, rot: 2.6, seed: 11, mast: 'THE MORNING POST', head: 'TEMU IS DEAD', headSize: 80, sub: 'SHOPPERS MOURN THE $2 DEAL', tone: PAPER},
  {x: 240, y: 700, w: 470, h: 330, rot: 1.8, seed: 15, mast: 'BUSINESS DAILY', head: 'GAME OVER', headSize: 66, sub: 'LOOPHOLE CLOSED FOR GOOD', tone: PAPER2},
  {x: 1230, y: 690, w: 480, h: 340, rot: -1.6, seed: 19, mast: 'THE HERALD', head: 'R.I.P. TEMU', headSize: 70, sub: 'AN EMPIRE OF CHEAP, GONE', tone: PAPER},
];

const NewsPage: React.FC<{p: PageSpec; f: number; tear: number}> = ({p, f, tear}) => {
  const sway = Math.sin(f * 0.045 + p.seed * 2.1) * 0.7 + Math.sin(f * 0.13 + p.seed) * 0.22;
  const flutter = 1 + 0.012 * Math.sin(f * 0.3 + p.seed * 3.7);
  let tx = 0, rot = p.rot + sway;
  if (p.torn === 'left') { tx = -560 * EO(tear); rot -= 14 * EO(tear); }
  if (p.torn === 'right') { tx = 560 * EO(tear); rot += 14 * EO(tear); }
  if (!p.torn) { tx = (p.x + p.w / 2 - 1020) * 0.22 * EO(tear); }
  const clip = p.torn === 'left'
    ? 'polygon(0 0, 54% 0, 46% 22%, 58% 45%, 44% 68%, 55% 100%, 0 100%)'
    : p.torn === 'right'
      ? 'polygon(54% 0, 100% 0, 100% 100%, 55% 100%, 44% 68%, 58% 45%, 46% 22%)'
      : undefined;
  return (
    <div style={{
      position: 'absolute', left: p.x, top: p.y, width: p.w, height: p.h,
      transform: `translateX(${tx}px) rotate(${rot}deg) scale(${flutter})`,
      transformOrigin: '50% 6%',
      clipPath: clip,
    }}>
      <div style={{width: '100%', height: '100%', backgroundColor: p.tone, borderRadius: 4, boxShadow: '0 22px 44px rgba(0,0,0,0.6)', padding: '26px 30px', boxSizing: 'border-box', overflow: 'hidden'}}>
        <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 21, letterSpacing: 3.5, color: INK, textAlign: 'center'}}>{p.mast}</div>
        <div style={{marginTop: 8, borderTop: '4px solid rgba(35,32,42,0.7)', borderBottom: '2px solid rgba(35,32,42,0.5)', height: 6}} />
        <div style={{marginTop: 26, fontFamily: 'Bebas Neue', fontSize: p.headSize, lineHeight: 0.98, color: ORANGE, textAlign: 'center', letterSpacing: 1}}>{p.head}</div>
        <div style={{marginTop: 14, fontFamily: 'Inter', fontWeight: 700, fontSize: 17, letterSpacing: 1.6, color: '#5A544A', textAlign: 'center'}}>{p.sub}</div>
        {[0.92, 0.85, 0.9, 0.7].map((w, i) => (
          <div key={i} style={{marginTop: i === 0 ? 24 : 13, width: `${w * 100}%`, height: 9, borderRadius: 5, backgroundColor: 'rgba(35,32,42,0.20)'}} />
        ))}
        <div style={{marginTop: 18, display: 'flex', gap: 14}}>
          <div style={{flex: 1, height: 110, backgroundColor: 'rgba(35,32,42,0.13)', borderRadius: 4}} />
          <div style={{flex: 1}}>
            {[0.95, 0.88, 0.92].map((w, i) => (
              <div key={i} style={{marginTop: i === 0 ? 2 : 11, width: `${w * 100}%`, height: 9, borderRadius: 5, backgroundColor: 'rgba(35,32,42,0.20)'}} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const ShotA: React.FC<{f: number}> = ({f}) => {
  // tear opens f186..208 — inside the measured silence before
  // "A machine does not die" (f211); the push-through itself
  // carries across the ShotList crossfade (f192-208).
  const tear = prog(f, 186, 208);
  const shopperTrack: TrackSegment[] = [
    {start: 0, end: 215, pose: () => ({headTilt: 4}), blendIn: 1, blendOut: 0},
    {start: 6, end: 120, pose: () => reactPose('surprised', 0.7), blendIn: 14, blendOut: 20},
    {start: 65, end: 150, pose: () => reactPose('worried', 0.8), blendIn: 20, blendOut: 18},
    {start: 131, end: 215, pose: () => pointPose(0.85), blendIn: 16, blendOut: 0},
    {start: 150, end: 215, pose: () => reactPose('neutral', 0.4), blendIn: 20, blendOut: 0},
  ];
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <Camera25D
        keys={[
          {frame: 0, x: -18, y: -6, zoom: 1.01},
          {frame: 120, x: 6, y: 6, zoom: 1.07, ease: 'io'},
          {frame: 215, x: 26, y: 16, zoom: 1.22, ease: 'io'},
        ]}
      >
        <Plane depth={0.4}>
          <div style={{position: 'absolute', left: -60, top: -60, width: 2320, height: 1360, background: 'linear-gradient(180deg, #05080F 0%, #0A1120 60%, #070B13 100%)'}} />
        </Plane>
        <Plane depth={0.7}>
          {PAGES.slice(0, 3).map((p, i) => (
            <NewsPage key={i} p={p} f={f} tear={tear} />
          ))}
        </Plane>
        <Plane depth={1}>
          {PAGES.slice(3).map((p, i) => (
            <NewsPage key={i} p={p} f={f} tear={tear} />
          ))}
          {/* the reader, small before the wall of verdicts */}
          <div style={{position: 'absolute', left: 830, top: 640}}>
            <CharacterRig spec={CAST.shopper} pose={evalTrack(shopperTrack, f, 4)} height={380} />
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 1010, height: 221, background: 'linear-gradient(180deg, #101827, #070B12)'}} />
          <FlickerLight x={1020} y={180} r={240} f={f} seed={31} intensity={0.22} />
        </Plane>
      </Camera25D>
    </AbsoluteFill>
  );
};

// ============================ SHOT B — the machine, alive ============================

const ShotB: React.FC<{f: number}> = ({f}) => {
  // local f = global - 192. Plate glow lands at local 133
  // (global 325 = the measured "sixty-seven billion" onset).
  const glow = prog(f, 133, 152);
  const platePulse = 0.75 + 0.25 * Math.sin(f * 0.06);
  const workerTrack: TrackSegment[] = [
    {start: 0, end: 169, pose: () => ({headTilt: 2}), blendIn: 1, blendOut: 0},
    {start: 30, end: 169, pose: () => pointPose(0.4), blendIn: 24, blendOut: 30},
    {start: 120, end: 169, pose: () => reactPose('pleased', 0.5), blendIn: 22, blendOut: 0},
  ];
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <Camera25D
        keys={[
          {frame: 0, x: -30, y: -10, zoom: 1.03},
          {frame: 90, x: -8, y: 2, zoom: 1.07, ease: 'io'},
          {frame: 169, x: 6, y: 10, zoom: 1.11, ease: 'io'},
        ]}
      >
        <Plane depth={0.35}>
          <div style={{position: 'absolute', left: -60, top: -60, width: 2320, height: 1360, background: 'linear-gradient(180deg, #04070D 0%, #081020 55%, #05080F 100%)'}} />
          {Array.from({length: 18}).map((_, i) => (
            <div key={i} style={{position: 'absolute', left: rnd(i * 6.3) * 2100 + 20, top: rnd(i * 4.9) * 700 + 20, width: 3, height: 3, borderRadius: '50%', backgroundColor: '#B9CBE8', opacity: 0.05 + 0.09 * Math.abs(Math.sin(f * 0.025 + i * 2.3))}} />
          ))}
          {/* distant skyline silhouettes, asleep */}
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} style={{position: 'absolute', left: 120 + i * 390, top: 300 - (i % 3) * 60, width: 240, height: 480, backgroundColor: '#0A1220', border: `2px solid rgba(44,66,95,0.5)`}} />
          ))}
        </Plane>
        <Plane depth={0.65}>
          {/* the factory: quiet roofline, one chimney breathing slowly */}
          <div style={{position: 'absolute', left: 250, top: 430, width: 760, height: 330, backgroundColor: '#101B31', border: `3px solid ${EDGE}`, borderRadius: 8}} />
          <div style={{position: 'absolute', left: 250, top: 396, width: 760, height: 40, backgroundColor: '#16233A', transform: 'skewX(-24deg)', transformOrigin: '0 100%'}} />
          <div style={{position: 'absolute', left: 850, top: 250, width: 64, height: 190, backgroundColor: '#16233A', border: `3px solid ${EDGE}`}} />
          <SmokeEmitter x={882} y={238} f={f} count={4} scale={0.8} rate={0.006} />
          <GlowWindow x={370} y={520} w={86} h={110} lit={1} f={f} seed={5} />
          <GlowWindow x={510} y={520} w={86} h={110} lit={0} f={f} seed={9} />
          <GlowWindow x={650} y={520} w={86} h={110} lit={0} f={f} seed={13} />
          <div style={{position: 'absolute', left: 296, top: 700, fontFamily: 'Inter', fontWeight: 800, fontSize: 16, letterSpacing: 3, color: MUTED}}>FACTORY — GUANGDONG</div>
          {/* the warehouse beside it */}
          <div style={{position: 'absolute', left: 1060, top: 480, width: 620, height: 280, backgroundColor: '#0E1830', border: `3px solid ${EDGE}`, borderRadius: 8}} />
          <div style={{position: 'absolute', left: 1060, top: 448, width: 620, height: 36, backgroundColor: '#142238'}} />
          {[0, 1, 2].map((i) => (
            <div key={i} style={{position: 'absolute', left: 1100 + i * 190, top: 560, width: 130, height: 150, backgroundColor: '#0A1220', border: `2.5px solid ${EDGE}`, borderRadius: 4}} />
          ))}
          <div style={{position: 'absolute', left: 1106, top: 516, fontFamily: 'Inter', fontWeight: 800, fontSize: 16, letterSpacing: 3, color: MUTED}}>WAREHOUSE</div>
        </Plane>
        <Plane depth={1}>
          {/* the line is still running */}
          <ConveyorBelt x={300} y={880} w={1150} f={f} speed={1.6} parcels={6} />
          <div style={{position: 'absolute', left: 1520, top: 560}}>
            <CharacterRig spec={CAST.worker} pose={evalTrack(workerTrack, f, 6)} height={330} />
          </div>
          {/* the vault plate from Scene 1 — third appearance, now the answer.
              It sits on the warehouse wall, engraved metal, and its glow
              answers the narration's figure on the measured onset. */}
          <div style={{
            position: 'absolute', left: 1150, top: 210, width: 560, height: 170,
            background: 'linear-gradient(180deg, #2A2118, #1D1712)',
            border: `3px solid ${GOLD}`,
            borderRadius: 10,
            boxShadow: `0 0 ${30 + 90 * glow * platePulse}px rgba(233,196,106,${0.18 + 0.5 * glow})`,
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          }}>
            <div style={{fontFamily: 'Bebas Neue', fontSize: 84, letterSpacing: 4, color: GOLD, lineHeight: 1, textShadow: `0 0 ${18 * glow}px rgba(233,196,106,0.8)`}}>
              $67.9 BILLION
            </div>
            <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 16, letterSpacing: 3.4, color: MUTED, marginTop: 6}}>
              CASH — PDD HOLDINGS
            </div>
            <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 12, letterSpacing: 2, color: MUTED, marginTop: 5}}>
              SOURCE: PDD Q3 2026 RESULTS · FACTS #41 — VERIFIED
            </div>
          </div>
          <FlickerLight x={500} y={575} r={170} f={f} seed={41} intensity={0.4} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 1010, height: 221, background: 'linear-gradient(180deg, #101827, #070B12)'}} />
        </Plane>
      </Camera25D>
    </AbsoluteFill>
  );
};

// ============================ captions ============================

type Cap = {from: number; to: number; segs: [string, boolean][]};
const CAPS: Cap[] = [
  {from: 0.0, to: 1.53, segs: [['So... ', false], ['did Temu die?', true]]},
  {from: 2.15, to: 3.54, segs: [['That is what the ', false], ['headlines', true], [' said.', false]]},
  {from: 4.01, to: 6.52, segs: [['But ', false], ['watch the machine', true], [', not the headlines.', false]]},
  {from: 7.04, to: 10.63, segs: [['A machine does not die while it is ', false], ['sitting on', true]]},
  {from: 10.82, to: 11.79, segs: [['sixty-seven billion dollars', true], ['.', false]]},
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

export const TEMU_S16_FRAMES = TOTAL;

export const TemuScene16: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <ShotList
        shots={[
          {from: 0, to: 208, fadeIn: 0, fadeOut: 16, render: (local) => <ShotA f={local} />},
          {from: 192, to: TOTAL, fadeIn: 16, fadeOut: 0, render: (local) => <ShotB f={local} />},
        ]}
      />
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,0.42) 100%)', pointerEvents: 'none'}} />
      <Captions t={t} />
    </AbsoluteFill>
  );
};
