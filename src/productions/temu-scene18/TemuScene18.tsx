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
  VehicleOnPath,
} from '../../animation-system';

// TEMU — SCENE 18 (Ch4 beats 5–6, "Europe Closes Its Door").
// 1083 frames @30fps = 36.10s, timed to MEASURED speech onsets in
// vo_parts/part4.mp3 (silencedetect -35dB d=0.18; fine pass -42dB
// d=0.07, no-seek full-file ground truth). Scene 18 = part4
// 43.84 -> 79.93 (Scene 17 ended 43.84; Scene 19's "So where does
// Temu stand tonight?" onsets 79.93). Sentence onsets (scene s):
// world-had-learned 0.00 (ends 3.62) · in-2024 4.21 · 4.6-billion
// ~5.55 · 91%-from-China 9.63 (S2 ends 11.94) · first-of-July
// 12.73 · Europe-closed-door 17.38 · €150-abolished 20.44 ·
// €3-duty 22.56 · €2-fee 24.14 (ends 26.91) · volumes-fell
// 27.68 ("sixty percent" ~29.2, ends 30.39) · not-American-story
// 31.04 (ends 34.09) · closing-door-every-continent 34.51
// (ends 35.85). Three shots; crossfades sit inside measured
// silence gaps (11.94–12.73 and 26.91–27.68) so no impact beat
// is inside a transition:
// A) a Europe map: parcel streams pour into the continent from
// the east; on a Brussels council building an engraved counter
// rolls to 4.6 BILLION PARCELS · 2024 (FACTS #36 VERIFIED,
// European Commission) and a proportion bar fills to 91% FROM
// CHINA; a worker handles the flood at a loading bay.
// B) the council document (FACTS #37 VERIFIED, Council
// Regulation (EU) 2026/382): lines highlight in VO order —
// 1 JULY 2026 · €150 EXEMPTION ABOLISHED · €3 DUTY EVERY ITEM ·
// €2 HANDLING FEE FROM NOV 2026 — while the EU customs gate
// beside it slides shut and a €3 coin stamps onto parcel tags.
// C) the aftermath: the streams thin, a volume counter falls
// −60%+ (FACTS #38 REPORTED, tagged on the gauge), and doors
// slam shut continent by continent as the palette drains.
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
const LOSS = '#E8483F';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const prog = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const EO = Easing.bezier(0.16, 1, 0.3, 1);
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const TOTAL = 1083;
// Slow warm light band drifting across the shot — ambient light play
// so the flat council-document shot never sits frozen between clauses.
const LightSheen: React.FC<{f: number; speed?: number; alpha?: number}> = ({f, speed = 9, alpha = 0.16}) => {
  const x = ((f * speed) % 3400) - 700;
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none',
      background: `linear-gradient(100deg, rgba(255,214,150,0) ${x - 360}px, rgba(255,214,150,${alpha}) ${x}px, rgba(255,214,150,0) ${x + 360}px)`}} />
  );
};


// ============================ shared bits ============================

const Parcel: React.FC<{x: number; y: number; s: number; rot: number; opacity?: number}> = ({x, y, s, rot, opacity = 1}) => (
  <div style={{
    position: 'absolute', left: x, top: y, width: 64 * s, height: 46 * s,
    backgroundColor: ORANGE, borderRadius: 4, opacity,
    transform: `rotate(${rot}deg)`, boxShadow: '0 4px 10px rgba(0,0,0,0.4)',
  }}>
    <div style={{position: 'absolute', left: '50%', top: 0, width: 3, height: '100%', marginLeft: -1.5, backgroundColor: 'rgba(120,50,0,0.55)'}} />
    <div style={{position: 'absolute', left: 0, top: '50%', width: '100%', height: 3, marginTop: -1.5, backgroundColor: 'rgba(120,50,0,0.4)'}} />
    <div style={{position: 'absolute', right: 4, top: 4, width: 20 * s, height: 13 * s, backgroundColor: '#FFF6E8', borderRadius: 1.5}} />
  </div>
);

// Parcels streaming right→left along lanes, each with its own
// speed / size / phase (procedural variation — never a uniform loop)
const Stream: React.FC<{f: number; lanes: number[]; baseSeed: number; count?: number; cutoffs?: number[]}> = ({f, lanes, baseSeed, count = 5, cutoffs}) => (
  <>
    {lanes.map((laneY, li) =>
      Array.from({length: count}).map((_, k) => {
        const i = baseSeed + li * 17 + k * 31;
        const speed = 3.1 + rnd(i) * 2.6;
        const range = 2250;
        const x = 1980 - ((f * speed + rnd(i + 5) * range) % range);
        const s = 0.75 + rnd(i + 9) * 0.65;
        const rot = (rnd(i + 13) - 0.5) * 14 + Math.sin(f * 0.05 + i) * 2.5;
        const bob = Math.sin(f * 0.07 + i * 1.9) * 5;
        if (cutoffs && f > cutoffs[(li * count + k) % cutoffs.length]) return null;
        return <Parcel key={`${li}-${k}`} x={x} y={laneY + bob} s={s} rot={rot} />;
      }),
    )}
  </>
);

// ============================ SHOT A — the flood into Europe ============================

const ShotA: React.FC<{f: number}> = ({f}) => {
  // counter rolls f150→232 (lands as "billion" completes);
  // the 91% bar fills f289→355 ("ninety-one percent" onset f289)
  const count = 4.6 * EO(prog(f, 150, 232));
  const bar = prog(f, 289, 355);
  const workerTrack: TrackSegment[] = [
    {start: 0, end: 390, pose: () => reactPose('surprised', 0.4), blendIn: 1, blendOut: 0},
    {start: 130, end: 390, pose: () => pointPose(0.55), blendIn: 18, blendOut: 0},
    {start: 285, end: 390, pose: () => reactPose('worried', 0.5), blendIn: 22, blendOut: 0},
  ];
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <Camera25D
        keys={[
          {frame: 0, x: -24, y: -8, zoom: 1.01},
          {frame: 200, x: 0, y: 2, zoom: 1.05, ease: 'io'},
          {frame: 390, x: 22, y: 10, zoom: 1.09, ease: 'io'},
        ]}
      >
        <Plane depth={0.35}>
          <div style={{position: 'absolute', left: -60, top: -60, width: 2320, height: 1360, background: 'linear-gradient(180deg, #060A13 0%, #0A1322 58%, #070B13 100%)'}} />
          {/* stylised EU landmass: dashed outline + country blocks */}
          <div style={{position: 'absolute', left: 150, top: 110, width: 1180, height: 620, border: `2px dashed rgba(44,66,95,0.85)`, borderRadius: 30}} />
          {[{x: 240, y: 190, w: 300, h: 190}, {x: 580, y: 160, w: 260, h: 150}, {x: 880, y: 210, w: 330, h: 210}, {x: 330, y: 430, w: 350, h: 180}, {x: 740, y: 470, w: 300, h: 150}].map((b, i) => (
            <div key={i} style={{position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, border: '1.5px solid rgba(44,66,95,0.45)', borderRadius: 14, backgroundColor: 'rgba(20,34,58,0.35)'}} />
          ))}
          <div style={{position: 'absolute', left: 186, top: 130, fontFamily: 'Inter', fontWeight: 800, fontSize: 19, letterSpacing: 4, color: '#54677F'}}>EUROPEAN UNION</div>
          <div style={{position: 'absolute', left: 1560, top: 130, fontFamily: 'Inter', fontWeight: 800, fontSize: 19, letterSpacing: 4, color: '#54677F'}}>FROM CHINA →</div>
          {/* ring of EU stars over Brussels */}
          {Array.from({length: 12}).map((_, i) => {
            const a = (i / 12) * Math.PI * 2;
            return <div key={i} style={{position: 'absolute', left: 1470 + Math.cos(a) * 74, top: 268 + Math.sin(a) * 74, fontFamily: 'Inter', fontSize: 17, color: GOLD, opacity: 0.85}}>★</div>;
          })}
        </Plane>
        <Plane depth={0.65}>
          <Stream f={f} lanes={[300, 420, 545]} baseSeed={40} count={5} />
          {/* the Brussels council building carrying the numbers */}
          <div style={{position: 'absolute', left: 1180, top: 330, width: 560, height: 400, backgroundColor: '#101B31', border: `3px solid ${EDGE}`, borderRadius: 8}}>
            <div style={{position: 'absolute', left: -18, top: -44, width: 596, height: 40, backgroundColor: '#1B2A44', border: `3px solid ${EDGE}`, borderRadius: 5}} />
            {[0, 1, 2, 3].map((i) => (
              <div key={i} style={{position: 'absolute', left: 44 + i * 128, top: 26, width: 30, height: 210, backgroundColor: 'rgba(154,167,189,0.14)', border: `2px solid ${EDGE}`, borderRadius: 3}} />
            ))}
            {/* engraved counter plate */}
            <div style={{position: 'absolute', left: 40, top: 252, width: 480, height: 118, backgroundColor: '#0A1424', border: `2.5px solid ${STEEL}`, borderRadius: 6, padding: '12px 18px', boxSizing: 'border-box'}}>
              <div style={{fontFamily: 'Bebas Neue', fontSize: 52, letterSpacing: 2, color: TEXT, lineHeight: 1}}>
                {f < 232 ? count.toFixed(2) : '4.6'} <span style={{color: ORANGE_B}}>BILLION</span>
              </div>
              <div style={{marginTop: 6, fontFamily: 'Inter', fontWeight: 800, fontSize: 14.5, letterSpacing: 2.2, color: MUTED}}>SMALL PARCELS ENTERED THE EU · 2024</div>
            </div>
          </div>
          <div style={{position: 'absolute', left: 1180, top: 752, width: 560, fontFamily: 'Inter', fontWeight: 800, fontSize: 16, letterSpacing: 3, color: MUTED}}>BRUSSELS — EU COUNCIL</div>
          {/* 91% proportion bar on the building's plinth */}
          <div style={{position: 'absolute', left: 1180, top: 800, width: 560, height: 40, border: `2.5px solid ${EDGE}`, borderRadius: 6, overflow: 'hidden', backgroundColor: 'rgba(154,167,189,0.12)'}}>
            <div style={{height: '100%', width: `${91 * EO(bar)}%`, background: `linear-gradient(90deg, ${ORANGE}, ${ORANGE_B})`}} />
            {bar > 0.55 && <div style={{position: 'absolute', left: 16, top: 8, fontFamily: 'Inter', fontWeight: 800, fontSize: 17, letterSpacing: 2, color: '#14100A'}}>91% FROM CHINA</div>}
          </div>
          <div style={{position: 'absolute', left: 1180, top: 852, fontFamily: 'Inter', fontWeight: 600, fontSize: 13.5, color: '#5F718C'}}>SOURCE: EUROPEAN COMMISSION · FACTS #36 — VERIFIED</div>
          {/* a delivery truck rolls the bottom road into the continent */}
          <div style={{position: 'absolute', left: 40, top: 986, width: 1880, height: 5, backgroundColor: 'rgba(84,103,127,0.6)'}} />
          <VehicleOnPath path={[{x: 2050, y: 962}, {x: 240, y: 962}]} f={f} start={20} dur={330} kind="truck" />
        </Plane>
        <Plane depth={1}>
          {/* the loading-bay worker, watching the flood arrive */}
          <div style={{position: 'absolute', left: 330, top: 655}}>
            <CharacterRig spec={CAST.worker} pose={evalTrack(workerTrack, f, 3)} height={320} />
          </div>
          <div style={{position: 'absolute', left: 210, top: 946, width: 460, height: 60, backgroundColor: '#14243E', border: `2.5px solid ${EDGE}`, borderRadius: 5}} />
          <div style={{position: 'absolute', left: 238, top: 962, fontFamily: 'Inter', fontWeight: 800, fontSize: 15, letterSpacing: 2.4, color: MUTED}}>LOADING BAY — ROTTERDAM</div>
          <FlickerLight x={1460} y={300} r={210} f={f} seed={19} intensity={0.22} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 1010, height: 221, background: 'linear-gradient(180deg, #101827, #070B12)'}} />
        </Plane>
      </Camera25D>
    </AbsoluteFill>
  );
};

// ============================ SHOT B — the council document ============================

const DocLine: React.FC<{y: number; hl: number; f: number; children: React.ReactNode; big?: boolean}> = ({y, hl, f, children, big}) => (
  <div style={{marginTop: y, position: 'relative', padding: '9px 14px'}}>
    <div style={{position: 'absolute', inset: 0, backgroundColor: 'rgba(251,119,1,0.32)', borderRadius: 5, transform: `scaleX(${hl})`, transformOrigin: '0 50%', opacity: hl >= 1 ? 0.86 + 0.14 * Math.sin(f * 0.06 + y) : 1}} />
    <div style={{position: 'relative', fontFamily: big ? 'Bebas Neue' : 'Inter', fontWeight: big ? 400 : 800, fontSize: big ? 47 : 27, letterSpacing: big ? 1.6 : 0.6, color: INK, lineHeight: 1.15}}>{children}</div>
  </div>
);

const CoinStamp: React.FC<{x: number; y: number; at: number; f: number}> = ({x, y, at, f}) => {
  const p = prog(f, at, at + 6);
  if (p <= 0) return null;
  const drop = lerp(-120, 0, EO(p));
  const scale = lerp(1.5, 1, EO(p));
  return (
    <>
      <div style={{
        position: 'absolute', left: x, top: y + drop, width: 74, height: 74, borderRadius: '50%',
        background: 'radial-gradient(circle at 35% 32%, #F5D67A, #C9962A)', border: '3.5px solid #8A6414',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: 'Bebas Neue', fontSize: 31, color: '#4A3405', transform: `scale(${scale})`,
        boxShadow: '0 8px 18px rgba(0,0,0,0.45)', zIndex: 3,
      }}>€3</div>
      {p >= 1 && (
        <div style={{position: 'absolute', left: x + 82, top: y + 22, fontFamily: 'Inter', fontWeight: 800, fontSize: 15, letterSpacing: 1.6, color: GREEN}}>DUTY PAID</div>
      )}
    </>
  );
};

const ShotB: React.FC<{f: number}> = ({f}) => {
  // local f = global - 374. Highlights: 1 JULY local 20 ·
  // €150 local 239 · €3 local 303 · €2 local 350. The gate
  // slides shut local 148–228 ("Europe closed its own door").
  const hl1 = prog(f, 20, 38);
  const hl2 = prog(f, 239, 257);
  const hl3 = prog(f, 303, 321);
  const hl4 = prog(f, 350, 368);
  const gate = EO(prog(f, 148, 228));
  const officialTrack: TrackSegment[] = [
    {start: 0, end: 456, pose: () => ({headTilt: 3}), blendIn: 1, blendOut: 0},
    {start: 16, end: 456, pose: () => pointPose(0.62), blendIn: 16, blendOut: 0},
    {start: 232, end: 456, pose: () => reactPose('neutral', 0.55), blendIn: 20, blendOut: 0},
  ];
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <Camera25D
        keys={[
          {frame: 0, x: -16, y: -6, zoom: 1.02},
          {frame: 228, x: 4, y: 4, zoom: 1.07, ease: 'io'},
          {frame: 456, x: 16, y: 10, zoom: 1.1, ease: 'io'},
        ]}
      >
        <Plane depth={0.4}>
          <div style={{position: 'absolute', left: -60, top: -60, width: 2320, height: 1360, background: 'linear-gradient(180deg, #05080F 0%, #0A1120 60%, #070B13 100%)'}} />
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} style={{position: 'absolute', left: 120 + i * 430, top: 60, width: 54, height: 880, backgroundColor: 'rgba(27,42,68,0.5)', border: `2px solid rgba(44,66,95,0.5)`, borderRadius: 6}} />
          ))}
        </Plane>
        <Plane depth={0.7}>
          {/* the EU customs gate — its glowing gap irises shut */}
          <div style={{position: 'absolute', left: 1470, top: 170, width: 400, height: 560, backgroundColor: '#0C1626', border: `3.5px solid ${STEEL}`, borderRadius: 8, overflow: 'hidden'}}>
            <div style={{position: 'absolute', left: 0, top: 0, width: `${50 * gate + 8}%`, height: '100%', backgroundColor: '#1B2A44', borderRight: `3px solid ${EDGE}`, zIndex: 2}} />
            <div style={{position: 'absolute', right: 0, top: 0, width: `${50 * gate + 8}%`, height: '100%', backgroundColor: '#1B2A44', borderLeft: `3px solid ${EDGE}`, zIndex: 2}} />
            <div style={{position: 'absolute', left: '50%', top: 0, width: Math.max(0, (1 - gate) * 380), height: '100%', marginLeft: -Math.max(0, (1 - gate) * 190), background: 'linear-gradient(180deg, rgba(251,119,1,0.34), rgba(251,119,1,0.10))', opacity: 0.58 + 0.42 * Math.sin(f * 0.07)}} />
            {[0, 1, 2].map((i) => (
              <div key={i} style={{position: 'absolute', left: 30 + i * 8, top: 90 + i * 150, width: 340, height: 3, backgroundColor: 'rgba(84,103,127,0.5)', zIndex: 3}} />
            ))}
          </div>
          <div style={{position: 'absolute', left: 1470, top: 752, width: 400, textAlign: 'center', fontFamily: 'Inter', fontWeight: 800, fontSize: 16, letterSpacing: 2.6, color: MUTED}}>EU CUSTOMS — LOW-VALUE GATE</div>
          {gate >= 1 && (
            <div style={{position: 'absolute', left: 1530, top: 420, transform: 'rotate(-5deg)', border: `3.5px solid ${LOSS}`, borderRadius: 6, padding: '6px 18px', fontFamily: 'Bebas Neue', fontSize: 34, letterSpacing: 3, color: LOSS, backgroundColor: 'rgba(7,10,18,0.78)', zIndex: 4}}>CLOSED</div>
          )}
          {/* parcels queue against the closing gate, then stop */}
          {prog(f, 90, 148) > 0 && [0, 1, 2].map((i) => (
            <Parcel key={i} x={lerp(1990, 1760 - i * 86, EO(prog(f, 90 + i * 14, 148 + i * 14)))} y={640 + (i % 2) * 44 + Math.sin(f * 0.06 + i * 1.9) * 5.5} s={0.9} rot={(rnd(i + 51) - 0.5) * 10} />
          ))}
        </Plane>
        <Plane depth={1}>
          {/* the council document — clauses highlight in VO order */}
          <div style={{
            position: 'absolute', left: 250, top: 105, width: 800, height: 600,
            backgroundColor: PAPER, borderRadius: 8, boxShadow: '0 26px 50px rgba(0,0,0,0.6)',
            padding: '32px 42px', boxSizing: 'border-box', transform: 'rotate(-1deg)',
          }}>
            <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 18, letterSpacing: 2.6, color: INK}}>COUNCIL OF THE EUROPEAN UNION</div>
            <div style={{marginTop: 5, fontFamily: 'Bebas Neue', fontSize: 41, letterSpacing: 1.6, color: INK}}>REGULATION (EU) 2026/382</div>
            <div style={{marginTop: 3, fontFamily: 'Inter', fontWeight: 600, fontSize: 14.5, color: '#5A544A'}}>Adopted 11 February 2026 · customs duty on low-value parcels</div>
            <DocLine y={26} hl={hl1} f={f} big>EFFECTIVE — 1 JULY 2026</DocLine>
            <DocLine y={10} hl={hl2} f={f} big>€150 EXEMPTION — ABOLISHED</DocLine>
            <DocLine y={10} hl={hl3} f={f} big>€3 DUTY — ON EVERY ITEM</DocLine>
            <DocLine y={10} hl={hl4} f={f}>Plus €2 handling fee per item — from November 2026</DocLine>
            <div style={{marginTop: 24, fontFamily: 'Inter', fontWeight: 700, fontSize: 13, letterSpacing: 1.5, color: '#5A544A'}}>SOURCE: COUNCIL REGULATION (EU) 2026/382 · FACTS #37 — VERIFIED</div>
          </div>
          {/* the official who signs it into force */}
          <div style={{position: 'absolute', left: 1120, top: 590, transform: `translateY(${Math.sin(f * 0.05 + 1.4) * 4.5}px)`}}>
            <CharacterRig spec={CAST.huangYoung} pose={evalTrack(officialTrack, f, 6)} height={330} />
          </div>
          {/* the €3 coin stamps onto every parcel tag, in rhythm */}
          {[0, 1, 2, 3, 4].map((i) => (
            <Parcel key={i} x={270 + i * 300} y={838 + Math.sin(f * 0.06 + i * 1.3) * 5.5} s={1.05} rot={(rnd(i + 71) - 0.5) * 8} />
          ))}
          {[0, 1, 2, 3, 4].map((i) => (
            <CoinStamp key={i} x={282 + i * 300} y={806} at={316 + i * 24} f={f} />
          ))}
          <FlickerLight x={650} y={240} r={200} f={f} seed={29} intensity={0.32} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 1010, height: 221, background: 'linear-gradient(180deg, #101827, #070B12)'}} />
          <LightSheen f={f} />
        </Plane>
      </Camera25D>
    </AbsoluteFill>
  );
};

// ============================ SHOT C — the thinning, the doors ============================

const Door: React.FC<{x: number; y: number; w: number; h: number; label: string; shut: number; f: number; slamAt: number}> = ({x, y, w, h, label, shut, f, slamAt}) => {
  const shake = f >= slamAt && f < slamAt + 8 ? Math.sin((f - slamAt) * 2.6) * 3.5 * (1 - (f - slamAt) / 8) : 0;
  return (
    <div style={{position: 'absolute', left: x + shake, top: y, width: w, height: h}}>
      <div style={{position: 'absolute', inset: 0, backgroundColor: '#0C1626', border: `3.5px solid ${STEEL}`, borderRadius: 7, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: `${50 * shut + 6}%`, height: '100%', backgroundColor: '#1B2A44', borderRight: `3px solid ${EDGE}`}} />
        <div style={{position: 'absolute', right: 0, top: 0, width: `${50 * shut + 6}%`, height: '100%', backgroundColor: '#1B2A44', borderLeft: `3px solid ${EDGE}`}} />
      </div>
      <div style={{position: 'absolute', left: 0, top: h + 14, width: w, textAlign: 'center', fontFamily: 'Inter', fontWeight: 800, fontSize: 16, letterSpacing: 2.6, color: MUTED}}>{label}</div>
      {shut >= 1 && (
        <div style={{position: 'absolute', left: w / 2 - 74, top: h / 2 - 24, transform: 'rotate(-5deg)', border: `3px solid ${LOSS}`, borderRadius: 6, padding: '4px 14px', fontFamily: 'Bebas Neue', fontSize: 28, letterSpacing: 3, color: LOSS, backgroundColor: 'rgba(7,10,18,0.78)'}}>CLOSED</div>
      )}
    </div>
  );
};

const ShotC: React.FC<{f: number}> = ({f}) => {
  // local f = global - 816. Volume falls local 20–100 with
  // catches; doors slam local 219 / 233 / 247 (S6).
  const fallP = prog(f, 20, 100);
  const stepped = Math.floor(EO(fallP) * 6) / 6 + (fallP >= 1 ? 0 : (EO(fallP) * 6 - Math.floor(EO(fallP) * 6)) * 0.02);
  const remaining = Math.round(100 - 62 * Math.min(1, stepped));
  const euShut = EO(prog(f, 205, 219));
  const d1 = EO(prog(f, 219, 227));
  const d2 = EO(prog(f, 233, 241));
  const d3 = EO(prog(f, 247, 255));
  const drain = prog(f, 150, 267);
  const workerTrack: TrackSegment[] = [
    {start: 0, end: 267, pose: () => reactPose('worried', 0.6), blendIn: 1, blendOut: 0},
    {start: 120, end: 267, pose: () => reactPose('neutral', 0.5), blendIn: 26, blendOut: 0},
  ];
  // staggered cutoffs: the stream thins parcel by parcel
  const cutoffs = [46, 68, 90, 112, 134, 156, 178, 200, 222, 244, 58, 80, 102, 124, 146];
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <Camera25D
        keys={[
          {frame: 0, x: -18, y: -8, zoom: 1.02},
          {frame: 130, x: 2, y: 2, zoom: 1.06, ease: 'io'},
          {frame: 267, x: 14, y: 8, zoom: 1.09, ease: 'io'},
        ]}
      >
        <Plane depth={0.35}>
          <div style={{position: 'absolute', left: -60, top: -60, width: 2320, height: 1360, background: 'linear-gradient(180deg, #05080F 0%, #0A1120 60%, #070B13 100%)'}} />
          <div style={{position: 'absolute', left: 260, top: 110, fontFamily: 'Inter', fontWeight: 800, fontSize: 19, letterSpacing: 4, color: '#54677F'}}>THE SAME DOOR — EVERYWHERE NOW</div>
        </Plane>
        <Plane depth={0.65}>
          <Stream f={f} lanes={[210, 320]} baseSeed={90} count={5} cutoffs={cutoffs} />
          {/* the volume gauge on a customs-post silhouette */}
          <div style={{position: 'absolute', left: 260, top: 430, width: 520, height: 300, backgroundColor: '#101B31', border: `3px solid ${EDGE}`, borderRadius: 8, padding: '22px 28px', boxSizing: 'border-box'}}>
            <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 15, letterSpacing: 2.6, color: MUTED}}>EU LOW-VALUE PARCEL VOLUME</div>
            <div style={{marginTop: 12, fontFamily: 'Bebas Neue', fontSize: 74, letterSpacing: 2, color: fallP >= 1 ? LOSS : TEXT, lineHeight: 1, textShadow: fallP >= 1 ? `0 0 ${18 + 8 * Math.sin(f * 0.08)}px rgba(232,72,63,0.45)` : 'none'}}>
              {fallP >= 1 ? '−60%+' : `${remaining}%`}
            </div>
            <div style={{marginTop: 14, height: 22, borderRadius: 6, backgroundColor: 'rgba(154,167,189,0.15)', overflow: 'hidden'}}>
              <div style={{height: '100%', width: `${remaining}%`, background: fallP >= 1 ? LOSS : `linear-gradient(90deg, ${ORANGE}, ${ORANGE_B})`}} />
            </div>
            <div style={{marginTop: 14, fontFamily: 'Inter', fontWeight: 600, fontSize: 13.5, color: '#5F718C', lineHeight: 1.5}}>vs the pre-duty trend · Q3 2026<br />SOURCE: EUROPEAN COMMISSION VIA FASHION LAW JOURNAL · FACTS #38 — REPORTED</div>
          </div>
          {/* doors across the continents */}
          <Door x={850} y={430} w={240} h={290} label="AMERICA — 2025" shut={1} f={f} slamAt={-99} />
          <Door x={1140} y={430} w={240} h={290} label="EUROPE — 2026" shut={euShut} f={f} slamAt={219} />
          <Door x={1450} y={470} w={160} h={250} label="AND BEYOND" shut={d1} f={f} slamAt={219} />
          <Door x={1650} y={470} w={160} h={250} label="EVERY" shut={d2} f={f} slamAt={233} />
          <Door x={1850} y={470} w={160} h={250} label="CONTINENT" shut={d3} f={f} slamAt={247} />
        </Plane>
        <Plane depth={1}>
          <div style={{position: 'absolute', left: 800, top: 700, transform: `translateY(${Math.sin(f * 0.05 + 2.6) * 3}px)`}}>
            <CharacterRig spec={CAST.worker} pose={evalTrack(workerTrack, f, 8)} height={300} />
          </div>
          <FlickerLight x={400} y={300} r={190} f={f} seed={41} intensity={0.16} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 1010, height: 221, background: 'linear-gradient(180deg, #101827, #070B12)'}} />
        </Plane>
      </Camera25D>
      {/* the orange drains out of the frame as the doors close */}
      <div style={{position: 'absolute', inset: 0, backgroundColor: 'rgba(28,32,44,0.55)', opacity: drain * 0.5, pointerEvents: 'none', mixBlendMode: 'saturation'}} />
    </AbsoluteFill>
  );
};

// ============================ captions ============================

type Cap = {from: number; to: number; segs: [string, boolean][]};
const CAPS: Cap[] = [
  {from: 0.00, to: 3.62, segs: [['But the world had ', false], ['learned the trick', true], ['.', false]]},
  {from: 4.21, to: 9.28, segs: [['In twenty twenty-four, ', false], ['four point six billion', true], [' small parcels entered the European Union —', false]]},
  {from: 9.63, to: 11.94, segs: [['ninety-one percent', true], [' of them from China.', false]]},
  {from: 12.73, to: 17.38, segs: [['So on the ', false], ['first of July, twenty twenty-six', true], [',', false]]},
  {from: 17.38, to: 20.07, segs: [['Europe ', false], ['closed its own door', true], [':', false]]},
  {from: 20.44, to: 22.33, segs: [['the ', false], ['one hundred and fifty euro exemption abolished', true], [',', false]]},
  {from: 22.56, to: 23.71, segs: [['a flat ', false], ['three euros of duty', true], [' on every single item,', false]]},
  {from: 24.14, to: 26.91, segs: [['and a ', false], ['two euro handling fee', true], [' on top from November.', false]]},
  {from: 27.68, to: 30.39, segs: [['Parcel volumes fell by ', false], ['more than sixty percent', true], ['.', false]]},
  {from: 31.04, to: 34.09, segs: [['The loophole was ', false], ['not an American story', true], [' any more.', false]]},
  {from: 34.51, to: 35.85, segs: [['It was a ', false], ['closing door, on every continent', true], [' at once.', false]]},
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

export const TEMU_S18_FRAMES = TOTAL;

export const TemuScene18: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <ShotList
        shots={[
          {from: 0, to: 390, fadeIn: 0, fadeOut: 16, render: (local) => <ShotA f={local} />},
          {from: 374, to: 830, fadeIn: 16, fadeOut: 14, render: (local) => <ShotB f={local} />},
          {from: 816, to: TOTAL, fadeIn: 14, fadeOut: 0, render: (local) => <ShotC f={local} />},
        ]}
      />
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,0.42) 100%)', pointerEvents: 'none'}} />
      <Captions t={t} />
    </AbsoluteFill>
  );
};
