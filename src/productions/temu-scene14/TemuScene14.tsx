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
  TrackSegment,
  FlickerLight,
  VehicleOnPath,
} from '../../animation-system';

// TEMU — SCENE 14 (Ch3 beats 8–10, "The Numbers That Followed").
// 970 frames @30fps = 32.33s, timed to MEASURED speech onsets in
// vo_parts/part3.mp3 (silencedetect -35dB d=0.18; fine pass -42dB
// d=0.07). Scene 14 = part3 63.92 -> 96.26 (Scene 15 opens on
// "There was one false dawn" at 96.26). Sentence onsets (part3 s =
// scene-local s): numbers-brutal 0.00 · daily-users 1.93 ·
// down-52% ~3.86 · app-slid 6.28 · rank-132 ends 12.09 ·
// 27-May 12.09 · profit-47% ~19.0 · shares-dropped ~21.6 ·
// huang-5.7B ~23.7 · 29-Aug 25.07 · suspended-every-country ~28.3 ·
// nowhere-reroute 30.11 · speech ends 31.74.
// Three shots, overlapping crossfades kept clear of impact beats:
// A) the Scene-8 App Store chart, decayed — the orange icon slides
// down the ranking with little catches, rank readout 3 -> ~132,
// a DAU user-dot wall beside it bleeds to 48% lit (FACTS #32,
// Sensor Tower via CNBC, tagged on the objects);
// B) the Q1 2025 earnings document — NET INCOME -47% highlighted on
// the words, a share mini-chart dropping -13.6% beside it, and
// Huang's one-night loss -$5.7 BILLION counted on his card
// (FACTS #33 VERIFIED, Reuters / PDD results);
// C) the Scene-1 world map — the glowing loophole gaps iris shut
// country by country, the last stamping 29 AUG 2025 · ALL
// COUNTRIES (FACTS #34 VERIFIED, EO 14324), and a cargo plane
// finds every reroute blocked. No music.

const ORANGE = '#FB7701';
const ORANGE_B = '#FF9A3D';
const GOLD = '#F5B93F';
const BG = '#070A12';
const TEXT = '#F2F5FA';
const MUTED = '#9AA7BD';
const EDGE = '#2C425F';
const INK = '#23202A';
const PAPER = '#F3EDDD';
const LOSS = '#E8483F';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const prog = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const EO = Easing.bezier(0.16, 1, 0.3, 1);
const EIO = Easing.inOut(Easing.cubic);
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const TOTAL = 970;
// Slow warm light band drifting across the shot — ambient light play
// so flat document/card shots never sit frozen between beats.
const LightSheen: React.FC<{f: number; speed?: number; alpha?: number}> = ({f, speed = 9, alpha = 0.16}) => {
  const x = ((f * speed) % 3400) - 700;
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none',
      background: `linear-gradient(100deg, rgba(255,214,150,0) ${x - 360}px, rgba(255,214,150,${alpha}) ${x}px, rgba(255,214,150,0) ${x + 360}px)`}} />
  );
};


// stepped slide: progress with little catches (ease, hold, ease)
const stepped = (p: number) => {
  const stops = [0, 0.16, 0.22, 0.45, 0.52, 0.74, 0.81, 1];
  const vals = [0, 0.30, 0.30, 0.58, 0.58, 0.83, 0.83, 1];
  for (let i = 1; i < stops.length; i++) {
    if (p <= stops[i]) {
      const lp = (p - stops[i - 1]) / (stops[i] - stops[i - 1]);
      return lerp(vals[i - 1], vals[i], EO(lp));
    }
  }
  return 1;
};

// ============================ SHOT A — the fall down the chart ============================

const GREY_APPS = ['♪', '▶', '◎', '✉', '◐', '♫', '▣', '◉', '✦', '⬟', '◈', '▤'];

const ShotA: React.FC<{f: number}> = ({f}) => {
  // DAU: "down fifty-two percent" — dots die f116..170, counter 100 -> 48
  const dauP = prog(f, 116, 170);
  const dauIdx = Math.round(100 - 52 * EO(dauP));
  const litDots = Math.round(25 - 13 * dauP);
  // the slide: f188..363, stepped with catches
  const slideP = stepped(prog(f, 188, 363));
  const rank = Math.round(lerp(3, 132, slideP));
  const temuY = lerp(0, 430, slideP);
  const shopperTrack: TrackSegment[] = [
    {start: 0, end: 400, pose: (fr) => ({headTilt: 4 + 1.6 * Math.sin(fr * 0.05)}), blendIn: 1, blendOut: 0},
    {start: 150, end: 400, pose: (fr) => reactPose('worried', 0.85), blendIn: 24, blendOut: 0},
    {start: 188, end: 400, pose: () => ({headTilt: 10}), blendIn: 30, blendOut: 0},
  ];
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <Camera25D
        keys={[
          {frame: 0, x: -30, y: -10, zoom: 1.02},
          {frame: 200, x: 30, y: 16, zoom: 1.10, ease: 'io'},
          {frame: 382, x: 66, y: 30, zoom: 1.15, ease: 'io'},
        ]}
      >
        <Plane depth={0.4}>
          <div style={{position: 'absolute', left: -60, top: -60, width: 2320, height: 1360, background: 'linear-gradient(180deg, #05080F 0%, #0A1322 68%, #080D17 100%)'}} />
          {Array.from({length: 26}).map((_, i) => (
            <div key={i} style={{position: 'absolute', left: rnd(i * 6.3) * 2100 + 20, top: rnd(i * 4.9) * 1150 + 20, width: 3.2, height: 3.2, borderRadius: '50%', backgroundColor: '#B9CBE8', opacity: 0.08 + 0.13 * Math.abs(Math.sin(f * 0.03 + i * 2.3))}} />
          ))}
        </Plane>
        <Plane depth={1}>
          {/* the chart board, returned decayed */}
          <div style={{position: 'absolute', left: 560, top: 190, width: 1180, height: 850, backgroundColor: '#0B1322', border: `3px solid ${EDGE}`, borderRadius: 18, boxShadow: '0 30px 60px rgba(0,0,0,0.55)', overflow: 'hidden'}}>
            <div style={{position: 'absolute', left: 44, top: 30, fontFamily: 'Inter', fontWeight: 800, fontSize: 26, letterSpacing: 3.4, color: MUTED}}>
              US APP STORE · TOP FREE APPS
            </div>
            <div style={{position: 'absolute', right: 44, top: 26, textAlign: 'right'}}>
              <span style={{fontFamily: 'Bebas Neue', fontSize: 64, color: slideP > 0.97 ? LOSS : ORANGE_B}}>#{rank}</span>
              <div style={{fontFamily: 'Inter', fontWeight: 700, fontSize: 13, letterSpacing: 2, color: MUTED, marginTop: -6}}>TEMU · MAY 2025 vs MAR 2025</div>
            </div>
            {/* grey rows scroll up past the falling Temu row */}
            <div style={{position: 'absolute', left: 44, top: 130, right: 44, bottom: 60, overflow: 'hidden'}}>
              {GREY_APPS.map((g, i) => {
                const y = 12 + i * 62 - slideP * 200 + Math.sin(f * 0.05 + i * 1.8) * 3.4;
                if (y < -60 || y > 640) return null;
                return (
                  <div key={i} style={{position: 'absolute', left: 0, right: 240, top: y, height: 50, borderRadius: 10, backgroundColor: 'rgba(38,52,78,0.55)', display: 'flex', alignItems: 'center', gap: 16, padding: '0 18px', opacity: 0.75}}>
                    <span style={{width: 14, height: 14, borderRadius: '50%', backgroundColor: 'rgba(154,167,189,0.4)'}} />
                    <span style={{fontSize: 24, color: '#7E8DA6'}}>{g}</span>
                    <div style={{height: 9, borderRadius: 5, backgroundColor: 'rgba(154,167,189,0.30)', width: 200 + rnd(i * 7.7) * 260}} />
                  </div>
                );
              })}
              {/* the Temu row, sliding down with catches */}
              <div style={{position: 'absolute', left: 0, right: 140, top: 12 + temuY, height: 56, borderRadius: 12, background: 'linear-gradient(90deg, #FF8A1E, #E85D00)', boxShadow: `0 10px 24px rgba(0,0,0,0.45), 0 0 ${26 + 14 * Math.sin(f * 0.07)}px rgba(251,119,1,${0.30 + 0.12 * Math.sin(f * 0.07)})`, display: 'flex', alignItems: 'center', gap: 16, padding: '0 20px', opacity: 1 - 0.25 * slideP}}>
                <span style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 21, color: '#2A1503', width: 52}}>#{rank}</span>
                <span style={{fontFamily: 'Bebas Neue', fontSize: 30, letterSpacing: 2.5, color: '#FFF'}}>TEMU</span>
                <span style={{marginLeft: 'auto', fontFamily: 'Inter', fontWeight: 800, fontSize: 15, letterSpacing: 1.4, color: '#5A2400'}}>{slideP > 0.02 ? '▼ SLIDING' : 'WAS #3'}</span>
              </div>
            </div>
            <div style={{position: 'absolute', left: 44, bottom: 18, fontFamily: 'Inter', fontWeight: 700, fontSize: 13.5, letterSpacing: 1.6, color: MUTED, opacity: 0.85}}>
              SOURCE: SENSOR TOWER VIA CNBC · ANALYST DATA
            </div>
          </div>
          {/* DAU wall: user dots + index plate, on a kiosk at left */}
          <div style={{position: 'absolute', left: 215, top: 330, width: 250, height: 430}}>
            <div style={{display: 'grid', gridTemplateColumns: 'repeat(5, 40px)', gap: 10, justifyContent: 'center'}}>
              {Array.from({length: 25}).map((_, i) => {
                const lit = i < litDots;
                const flicker = lit ? 0.85 + 0.15 * Math.sin(f * 0.11 + i * 2.1) : 0.16;
                return (
                  <div key={i} style={{textAlign: 'center', opacity: flicker}}>
                    <div style={{width: 22, height: 22, margin: '0 auto', borderRadius: '50%', backgroundColor: lit ? ORANGE_B : '#3A465E'}} />
                    <div style={{width: 34, height: 20, margin: '3px auto 0', borderRadius: '12px 12px 4px 4px', backgroundColor: lit ? ORANGE : '#333F55'}} />
                  </div>
                );
              })}
            </div>
            <div style={{marginTop: 22, backgroundColor: '#101B31', border: `2.5px solid ${EDGE}`, borderRadius: 12, padding: '14px 16px', textAlign: 'center', boxShadow: `0 0 ${20 + 10 * Math.sin(f * 0.055 + 1)}px rgba(255,154,61,0.13)`}}>
              <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 14, letterSpacing: 2.2, color: MUTED}}>DAILY US USERS · INDEX</div>
              <div style={{fontFamily: 'Bebas Neue', fontSize: 58, color: dauP > 0.95 ? LOSS : TEXT, lineHeight: 1.05}}>{dauIdx}</div>
              {dauP > 0.05 && (
                <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 16, letterSpacing: 1.6, color: LOSS}}>−52% IN TWO MONTHS</div>
              )}
            </div>
          </div>
          {/* the shopper watches her app fall */}
          <div style={{position: 'absolute', left: 1790, top: 620}}>
            <CharacterRig spec={CAST.shopper} pose={evalTrack(shopperTrack, f, 3)} height={380} flip />
          </div>
          <LightSheen f={f} speed={8} alpha={0.13} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 1090, height: 141, background: 'linear-gradient(180deg, #131C2E, #0A0F18)'}} />
        </Plane>
      </Camera25D>
    </AbsoluteFill>
  );
};

// ============================ SHOT B — the earnings document ============================

const ShotB: React.FC<{f: number}> = ({f}) => {
  // local frames: doc enters 0..20; highlight sweep 175..215
  // ("forty-seven percent"); share chart draws down 270..330;
  // Huang counter 335..395 (-$5.7B)
  const hlP = prog(f, 185, 225);
  const chartP = prog(f, 255, 315);
  const huangP = prog(f, 335, 395);
  const huangLoss = (5.7 * EO(huangP)).toFixed(1);
  const CHART: [number, number][] = [[0, 30], [70, 38], [130, 30], [185, 44], [240, 96], [300, 150]];
  const chartPath = CHART.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0]},${p[1]}`).join(' ');
  const dotAt = (p: number): [number, number] => {
    const seg = Math.min(CHART.length - 2, Math.floor(p * (CHART.length - 1)));
    const lp = p * (CHART.length - 1) - seg;
    return [lerp(CHART[seg][0], CHART[seg + 1][0], lp), lerp(CHART[seg][1], CHART[seg + 1][1], lp)];
  };
  const dot = dotAt(chartP);
  const huangTrack: TrackSegment[] = [
    {start: 0, end: 420, pose: (fr) => ({headTilt: 6 + 1.5 * Math.sin(fr * 0.045 + 1), lean: 3 + 0.7 * Math.sin(fr * 0.045)}), blendIn: 1, blendOut: 0},
    {start: 170, end: 420, pose: () => reactPose('worried', 0.8), blendIn: 22, blendOut: 0},
  ];
  const enterP = EO(prog(f, 0, 20));
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <Camera25D
        keys={[
          {frame: 0, x: 20, y: 0, zoom: 1.0},
          {frame: 210, x: -14, y: 22, zoom: 1.05, ease: 'io'},
          {frame: 412, x: -40, y: 34, zoom: 1.08, ease: 'io'},
        ]}
      >
        <Plane depth={0.4}>
          <div style={{position: 'absolute', left: -60, top: -60, width: 2320, height: 1360, background: 'linear-gradient(180deg, #060A13, #0B1424 70%, #080D17)'}} />
        </Plane>
        <Plane depth={1}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 1010, height: 221, background: 'linear-gradient(180deg, #3A2A1C, #20160F)', borderTop: '4px solid #57402A'}} />
          {/* the earnings document */}
          <div style={{position: 'absolute', left: 440, top: 150 + 26 * (1 - enterP), width: 1200, height: 820, backgroundColor: PAPER, borderRadius: 8, transform: 'rotate(-1deg)', boxShadow: '0 26px 50px rgba(0,0,0,0.6)', padding: '44px 56px', boxSizing: 'border-box', opacity: enterP}}>
            <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 34, letterSpacing: 2.2, color: INK}}>PDD HOLDINGS — Q1 2025 RESULTS</div>
            <div style={{fontFamily: 'Inter', fontWeight: 700, fontSize: 17, letterSpacing: 2.6, color: '#7A7264', marginTop: 6}}>REPORTED 27 MAY 2025 · NASDAQ: PDD</div>
            <div style={{marginTop: 16, borderTop: '3px solid rgba(35,32,42,0.55)'}} />
            {[980, 900, 840].map((w, i) => (
              <div key={i} style={{marginTop: 16, width: w, height: 11, borderRadius: 5, backgroundColor: 'rgba(35,32,42,0.18)', opacity: 0.82 + 0.18 * Math.sin(f * 0.05 + i * 1.7)}} />
            ))}
            <div style={{position: 'relative', marginTop: 30, padding: '10px 14px', marginLeft: -14, width: 760}}>
              <div style={{position: 'absolute', left: 0, top: 4, width: `${hlP * 100}%`, height: 'calc(100% - 8px)', backgroundColor: 'rgba(232,72,63,0.28)', borderRadius: 4, opacity: hlP >= 1 ? 0.84 + 0.16 * Math.sin(f * 0.06) : 1}} />
              <div style={{position: 'relative', fontFamily: 'Inter', fontWeight: 800, fontSize: 40, color: INK, whiteSpace: 'nowrap'}}>
                NET INCOME <span style={{color: '#B3271E'}}>−47%</span> YEAR ON YEAR
              </div>
            </div>
            <div style={{marginTop: 8, fontFamily: 'Inter', fontWeight: 600, fontSize: 19, color: '#5A544A'}}>RMB 14.74 BILLION · COMPANY RESULTS</div>
            {/* share mini-chart on the document */}
            <div style={{position: 'absolute', right: 56, top: 330, width: 330, height: 210, border: '2px solid rgba(35,32,42,0.3)', borderRadius: 8, padding: 12, boxSizing: 'border-box'}}>
              <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 14.5, letterSpacing: 1.8, color: '#7A7264'}}>PDD SHARES · 27 MAY</div>
              <svg width="300" height="150" viewBox="0 0 300 150" style={{marginTop: 6}}>
                <path d={chartPath} fill="none" stroke={LOSS} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" pathLength={100} strokeDasharray={100} strokeDashoffset={100 * (1 - chartP)} />
              </svg>
              {chartP > 0 && (
                <div style={{position: 'absolute', left: 12 + dot[0] - 9, top: 44 + dot[1] - 9, width: 18, height: 18, borderRadius: '50%', backgroundColor: '#FFF3E8', border: `4px solid ${LOSS}`}} />
              )}
              {chartP > 0.9 && (
                <div style={{position: 'absolute', right: 14, bottom: 8, fontFamily: 'Bebas Neue', fontSize: 34, color: '#B3271E'}}>−13.6%</div>
              )}
            </div>
            {/* Huang's card, pinned to the document */}
            {f >= 340 && (<div style={{position: 'absolute', left: 56, bottom: 44, width: 560, backgroundColor: '#141C2E', borderRadius: 12, padding: '18px 22px', transform: 'rotate(1.2deg)', boxShadow: '0 14px 28px rgba(0,0,0,0.4)'}}>
              <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 15, letterSpacing: 2.2, color: MUTED}}>COLIN HUANG · ONE NIGHT</div>
              <div style={{fontFamily: 'Bebas Neue', fontSize: 54, color: huangP > 0.97 ? LOSS : ORANGE_B, lineHeight: 1.1}}>−${huangLoss} BILLION</div>
            </div>)}
          </div>
          {/* Huang at the desk, reading it */}
          <div style={{position: 'absolute', left: 150, top: 560}}>
            <CharacterRig spec={CAST.huangYoung} pose={evalTrack(huangTrack, f, 7)} height={430} />
          </div>
          <FlickerLight x={1960} y={330} r={170} f={f} seed={17} intensity={0.5} />
          <LightSheen f={f} />
          <div style={{position: 'absolute', left: 1948, top: 318, width: 26, height: 15, borderRadius: '10px 10px 3px 3px', backgroundColor: '#8A5A2B'}} />
        </Plane>
      </Camera25D>
    </AbsoluteFill>
  );
};

// ============================ SHOT C — every door on Earth closes ============================

// stylised continent blobs (plane coords on a 1500x760 map at 345,215)
const BLOBS: {cx: number; cy: number; rx: number; ry: number; n: number}[] = [
  {cx: 300, cy: 210, rx: 190, ry: 110, n: 130}, // North America
  {cx: 430, cy: 430, rx: 95, ry: 130, n: 70}, // South America
  {cx: 770, cy: 190, rx: 130, ry: 85, n: 80}, // Europe
  {cx: 800, cy: 360, rx: 140, ry: 140, n: 100}, // Africa
  {cx: 1030, cy: 230, rx: 260, ry: 130, n: 150}, // Asia
  {cx: 1210, cy: 470, rx: 100, ry: 70, n: 50}, // Oceania
];
const GAPS = [
  {x: 300, y: 210}, {x: 430, y: 430}, {x: 770, y: 190}, {x: 800, y: 360},
  {x: 960, y: 210}, {x: 1150, y: 260}, {x: 1210, y: 470}, {x: 1030, y: 300},
];

const ShotC: React.FC<{f: number}> = ({f}) => {
  // gaps iris shut in a wave: local 60..150, last (index 7, centre) at 150
  const stampP = prog(f, 134, 142);
  const rerouteP = prog(f, 168, 205);
  const darkP = prog(f, 150, 205);
  const workerTrack: TrackSegment[] = [
    {start: 0, end: 220, pose: (fr) => ({headTilt: -5 + 1.8 * Math.sin(fr * 0.05 + 2)}), blendIn: 1, blendOut: 0},
    {start: 130, end: 220, pose: () => reactPose('worried', 0.7), blendIn: 20, blendOut: 0},
  ];
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <Camera25D
        keys={[
          {frame: 0, x: 0, y: 0, zoom: 1.0},
          {frame: 150, x: -18, y: 10, zoom: 1.03, ease: 'io'},
          {frame: 220, x: -30, y: 16, zoom: 1.05, ease: 'io'},
        ]}
      >
        <Plane depth={0.4}>
          <div style={{position: 'absolute', left: -60, top: -60, width: 2320, height: 1360, background: 'linear-gradient(180deg, #04070D, #081020 70%, #060A12)'}} />
        </Plane>
        <Plane depth={1}>
          {/* the map board */}
          <div style={{position: 'absolute', left: 345, top: 250, width: 1500, height: 730, backgroundColor: '#0A1220', border: `3px solid ${EDGE}`, borderRadius: 18, overflow: 'hidden', boxShadow: '0 30px 60px rgba(0,0,0,0.55)'}}>
            {BLOBS.map((b, bi) =>
              Array.from({length: b.n}).map((_, i) => {
                const a = rnd(bi * 91.7 + i * 3.13) * Math.PI * 2;
                const r = Math.sqrt(rnd(bi * 57.3 + i * 7.71));
                const x = b.cx + Math.cos(a) * r * b.rx;
                const y = b.cy + Math.sin(a) * r * b.ry;
                return (
                  <div key={`${bi}-${i}`} style={{position: 'absolute', left: x, top: y, width: 7, height: 7, borderRadius: '50%', backgroundColor: `rgba(150,170,205,${(0.34 - 0.20 * darkP) * (0.8 + 0.2 * Math.sin(f * 0.06 + i * 1.93 + bi * 2.7))})`}} />
                );
              }),
            )}
            {/* the loophole gaps: glowing slits that iris shut */}
            {GAPS.map((g, i) => {
              const closeAt = 48 + i * 10;
              const cp = prog(f, closeAt, closeAt + 14);
              const w = 54 * (1 - EIO(cp));
              const glow = (1 - cp) * (0.8 + 0.2 * Math.sin(f * 0.09 + i * 1.3));
              return (
                <div key={i} style={{position: 'absolute', left: g.x - 27, top: g.y - 15, width: 54, height: 30}}>
                  <div style={{position: 'absolute', left: 27 - w / 2, top: 0, width: w, height: 30, borderRadius: 4, background: 'linear-gradient(180deg, #FFD9AE, #FF9A3D)', opacity: 0.92 * (1 - darkP * 0.4), boxShadow: `0 0 ${26 * glow}px rgba(255,154,61,${0.75 * glow})`}} />
                  {cp >= 1 && (
                    <div style={{position: 'absolute', left: 19, top: 6, fontFamily: 'Inter', fontWeight: 800, fontSize: 17, color: '#5A6B8A'}}>✕</div>
                  )}
                </div>
              );
            })}
            {/* the reroute plane, turned back */}
            {rerouteP > 0 && (
              <div style={{opacity: 0.8 * (1 - rerouteP * 0.5)}}>
                <VehicleOnPath
                  path={[{x: 1180, y: 120}, {x: 900, y: 90}, {x: 700, y: 130}, {x: 880, y: 200}, {x: 1150, y: 210}]}
                  f={f}
                  start={160}
                  dur={34}
                  kind="plane"
                  color="#0D1524"
                  scale={0.55}
                />
              </div>
            )}
            {rerouteP > 0.55 && (
              <div style={{position: 'absolute', left: 668, top: 96, fontFamily: 'Inter', fontWeight: 800, fontSize: 26, color: LOSS}}>✕</div>
            )}
            {/* the final stamp */}
            {stampP > 0 && (
              <div style={{position: 'absolute', left: 445, top: 560, transform: `rotate(-4deg) scale(${1.6 - 0.6 * EO(stampP)})`, opacity: stampP, border: `5px solid ${ORANGE}`, borderRadius: 10, padding: '12px 30px', backgroundColor: 'rgba(16,8,2,0.55)'}}>
                <span style={{fontFamily: 'Bebas Neue', fontSize: 52, letterSpacing: 3, color: ORANGE_B, whiteSpace: 'nowrap'}}>29 AUG 2025 · ALL COUNTRIES</span>
              </div>
            )}
            <div style={{position: 'absolute', inset: 0, backgroundColor: `rgba(30,16,6,${0.16 * darkP})`, pointerEvents: 'none'}} />
          </div>
          <div style={{position: 'absolute', left: 345, top: 150, fontFamily: 'Bebas Neue', fontSize: 54, letterSpacing: 5, color: TEXT}}>
            THE LOOPHOLE, SUSPENDED — <span style={{color: ORANGE_B}}>WORLDWIDE</span>
          </div>
          <div style={{position: 'absolute', left: 347, top: 216, fontFamily: 'Inter', fontWeight: 700, fontSize: 14.5, letterSpacing: 2, color: MUTED}}>
            EXECUTIVE ORDER 14324 · DE MINIMIS SUSPENDED FOR ALL COUNTRIES
          </div>
          {/* a customs worker watches the last gap shut */}
          <div style={{position: 'absolute', left: 265, top: 1000}}>
            <CharacterRig spec={CAST.worker} pose={evalTrack(workerTrack, f, 11)} height={200} detail="low" />
          </div>
          <LightSheen f={f} speed={8} alpha={0.13} />
        </Plane>
      </Camera25D>
    </AbsoluteFill>
  );
};

// ============================ captions ============================

type Cap = {from: number; to: number; segs: [string, boolean][]};
const CAPS: Cap[] = [
  {from: 0.0, to: 1.93, segs: [['The numbers that followed were ', false], ['brutal', true], ['.', false]]},
  {from: 1.93, to: 6.28, segs: [['Daily American users: ', false], ['down fifty-two percent', true], [' in two months.', false]]},
  {from: 6.28, to: 12.09, segs: [['The app that had owned the top of the App Store slid to around ', false], ['number one hundred and thirty-two', true], ['.', false]]},
  {from: 12.09, to: 13.82, segs: [['On the ', false], ['twenty-seventh of May', true], [',', false]]},
  {from: 13.82, to: 19.71, segs: [['PDD admitted its quarterly profit had fallen ', false], ['forty-seven percent', true], [' —', false]]},
  {from: 19.71, to: 25.07, segs: [['and its shares dropped again, wiping another ', false], ['five point seven billion dollars', true], [' off Colin Huang in a single night.', false]]},
  {from: 25.07, to: 30.11, segs: [['On the ', false], ['twenty-ninth of August', true], [', the loophole was suspended for ', false], ['every country on Earth', true], ['.', false]]},
  {from: 30.11, to: 31.74, segs: [['There was ', false], ['nowhere left to reroute', true], ['.', false]]},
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

export const TEMU_S14_FRAMES = TOTAL;

export const TemuScene14: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const endGrade = prog(frame, 880, 970);
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <ShotList
        shots={[
          {from: 0, to: 384, fadeIn: 0, fadeOut: 14, render: (local) => <ShotA f={local} />},
          {from: 370, to: 784, fadeIn: 14, fadeOut: 14, render: (local) => <ShotB f={local} />},
          {from: 770, to: TOTAL, fadeIn: 14, fadeOut: 0, render: (local) => <ShotC f={local} />},
        ]}
      />
      <div style={{position: 'absolute', inset: 0, backgroundColor: `rgba(8,14,28,${0.10 * endGrade})`, pointerEvents: 'none'}} />
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,0.42) 100%)', pointerEvents: 'none'}} />
      <Captions t={t} />
    </AbsoluteFill>
  );
};
