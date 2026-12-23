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
  evalTrack,
  reactPose,
  turnPose,
  TrackSegment,
  GlowWindow,
} from '../../animation-system';

// TEMU — SCENE 12 (Ch3 beats 1–3, "Eighteen Days"). 739 frames @30fps
// = 24.63s, timed to MEASURED speech onsets in vo_parts/part3.mp3
// (silencedetect -35dB d=0.18; fine pass -42dB d=0.07). Scene 12 =
// part3 0.00 -> 24.64 (Scene 13 opens on "And now the dates turn into
// a countdown" at 24.64). Phrase onsets (part3 s = scene-local s):
// peak-lasted 0.10 · twenty-sixth-of-August 2.38 · PDD-shares-fell
// 5.00 · twenty-nine-percent ~6.47 (fine-pass word estimate inside
// the phrase) · worst-day 9.28 · fifty-five-billion 11.58 ·
// fourteen 14.11 · billion-of-it 14.98 · market-had-looked 18.02 ·
// what-it-ran-on 20.42 · it-ran-on-the-loophole 22.71 · speech ends
// 23.94.
// One continuous shot: the CHINA RICH LIST board from Scene 9 returns
// in its end state — Huang's plank on top, crown of light, the "18
// DAYS" calendar pinned beside it, its page still trembling (Scene
// 9's foreshadow pays off). The calendar flips faster and faster and
// lands on 26 AUGUST 2024; the share chart draws flat, then falls off
// its cliff on "fell twenty-nine percent"; the dot rides the line
// over the edge; a market-value counter spins DOWN to -$55 BILLION
// (FACTS #6, VERIFIED) and a smaller one under Huang's name to
// -$14.1 BILLION (FACTS #6, VERIFIED); an orange crack splits the
// board's frame; the crown slides off, the plank's orange drains to
// grey, and Huang himself dims and turns away on the closing lines.
// The four rival planks keep Scene 9's industry labels and NO
// figures — dramatisation, not sourced data. No music.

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
const PLANK_GREY: [string, string] = ['#46648C', '#2C425F'];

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
const FLIPS = [8, 20, 31, 41, 50, 58, 65, 71]; // calendar flip starts, accelerating
const CAL_LAND = 76; // the "26" page slaps down
const DRAW_F = 74; // chart line starts drawing (flat run)
const CLIFF_F = 194; // line reaches the cliff edge — "fell twenty-nine"
const DROP_END = 278; // line hits the bottom — "the worst day"
const DRAW_END = 312; // the jagged tail finishes
const TAG_F = 212; // -29% tag pops inside the drop
const COUNT_A = [347, 395]; // -$55B spin-down -> lock ("Fifty-five billion")
const COUNT_B = [423, 500]; // -$14.1B spin-down -> lock ("Fourteen billion")
const CRACK_F = 282; // orange crack starts splitting the board
const CROWN_OFF = [278, 430]; // crown slides off and fades
const DRAIN_F = [300, 540]; // plank orange -> grey
const DIM_F = [540, 739]; // Huang + the whole board dim toward the close

// ============================ the chart ============================

// plot points, panel-local (panel is 820x400; plot x 30..790, y 60..330)
const PLOT: [number, number][] = [
  [30, 92],
  [560, 92], // the cliff edge
  [605, 292], // the bottom
  [655, 283],
  [790, 288],
];
const segLen = (a: [number, number], b: [number, number]) =>
  Math.hypot(b[0] - a[0], b[1] - a[1]);
const SEGS = [0, 1, 2, 3].map((i) => segLen(PLOT[i], PLOT[i + 1]));
const TOTAL_LEN = SEGS.reduce((s, v) => s + v, 0);
const FRAC = SEGS.map((v) => v / TOTAL_LEN);

const drawP = (f: number) => {
  if (f < DRAW_F) return 0;
  if (f < CLIFF_F) return FRAC[0] * EO(prog(f, DRAW_F, CLIFF_F));
  if (f < DROP_END) {
    const p = prog(f, CLIFF_F, DROP_END);
    return FRAC[0] + FRAC[1] * (p * p * (3 - 2 * p) * 0.35 + p * p * 0.65); // accelerating fall
  }
  if (f < DRAW_END) return FRAC[0] + FRAC[1] + (FRAC[2] + FRAC[3]) * EO(prog(f, DROP_END, DRAW_END));
  return 1;
};

const pointAlong = (p: number): [number, number] => {
  let acc = 0;
  for (let i = 0; i < 4; i++) {
    if (p <= acc + FRAC[i] || i === 3) {
      const lp = FRAC[i] === 0 ? 0 : clamp01((p - acc) / FRAC[i]);
      return [
        lerp(PLOT[i][0], PLOT[i + 1][0], lp),
        lerp(PLOT[i][1], PLOT[i + 1][1], lp),
      ];
    }
    acc += FRAC[i];
  }
  return PLOT[4];
};

const ChartPanel: React.FC<{f: number}> = ({f}) => {
  const p = drawP(f);
  const [dx, dy] = pointAlong(p);
  const path = PLOT.map((pt, i) => `${i === 0 ? 'M' : 'L'}${pt[0]},${pt[1]}`).join(' ');
  const tagP = prog(f, TAG_F, TAG_F + 9);
  return (
    <div
      style={{
        position: 'absolute',
        left: 50,
        top: 266,
        width: 820,
        height: 400,
        backgroundColor: '#0B1322',
        border: `2.5px solid ${EDGE}`,
        borderRadius: 10,
        overflow: 'hidden',
      }}
    >
      <div style={{position: 'absolute', left: 24, top: 14, fontFamily: 'Inter', fontWeight: 800, fontSize: 19, letterSpacing: 2.2, color: MUTED}}>
        PDD HOLDINGS · NASDAQ — SHARE PRICE
      </div>
      {/* grid */}
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{position: 'absolute', left: 30, right: 30, top: 92 + i * 79.3, height: 1.5, backgroundColor: 'rgba(70,100,140,0.20)'}} />
      ))}
      <div style={{position: 'absolute', left: 30, right: 30, top: 330, height: 2, backgroundColor: 'rgba(154,167,189,0.4)'}} />
      {/* the cliff date marker */}
      <div style={{position: 'absolute', left: 560, top: 56, width: 0, height: 274, borderLeft: `2.5px dashed rgba(232,72,63,${0.75 * prog(f, CLIFF_F, CLIFF_F + 8)})`}} />
      <div style={{position: 'absolute', left: 560, top: 340, width: 170, marginLeft: -85, textAlign: 'center', fontFamily: 'Inter', fontWeight: 800, fontSize: 16.5, letterSpacing: 1.6, color: '#FF8A7A', opacity: prog(f, CLIFF_F, CLIFF_F + 8)}}>
        26 AUG 2024
      </div>
      <div style={{position: 'absolute', left: 30, top: 340, fontFamily: 'Inter', fontWeight: 700, fontSize: 14, letterSpacing: 1.6, color: MUTED, opacity: 0.75}}>
        AUG 2024
      </div>
      {/* the line + the dot riding its tip */}
      <svg style={{position: 'absolute', inset: 0}} width="820" height="400" viewBox="0 0 820 400">
        <path
          d={path}
          fill="none"
          stroke={ORANGE}
          strokeWidth="6"
          strokeLinejoin="round"
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray={100}
          strokeDashoffset={100 * (1 - p)}
          style={{filter: 'drop-shadow(0 0 7px rgba(251,119,1,0.45))'}}
        />
      </svg>
      {p > 0 && (
        <div
          style={{
            position: 'absolute',
            left: dx - 11,
            top: dy - 11,
            width: 22,
            height: 22,
            borderRadius: '50%',
            backgroundColor: '#FFD9AE',
            border: `4.5px solid ${ORANGE}`,
            boxShadow: '0 0 18px rgba(251,119,1,0.75)',
          }}
        />
      )}
      {/* -29% — the drop, labelled on the chart itself */}
      {tagP > 0 && (
        <div style={{position: 'absolute', left: 596, top: 44, opacity: tagP, transform: `scale(${0.7 + 0.3 * EO(tagP)})`, transformOrigin: '0 50%'}}>
          <span style={{fontFamily: 'Bebas Neue', fontSize: 66, color: LOSS, letterSpacing: 1}}>−29%</span>
          <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 13.5, letterSpacing: 2.2, color: '#FF8A7A', marginTop: -6}}>
            IN A SINGLE SESSION
          </div>
        </div>
      )}
    </div>
  );
};

// ============================ the calendar ============================

const CalendarCard: React.FC<{f: number}> = ({f}) => {
  // page state: 0 = the "18 DAYS" page from Scene 9 (trembling);
  // flips advance the day 19..25; the last flip lands the "26" page.
  let day = 18;
  for (const fl of FLIPS) if (f >= fl) day++;
  const landed = f >= CAL_LAND;
  // flip-flap dip right after each flip start
  let dip = 0;
  for (const fl of FLIPS) {
    const fp = prog(f, fl, fl + 5);
    if (fp > 0 && fp < 1) dip = Math.sin(fp * Math.PI);
  }
  const tremble = f < FLIPS[0] ? Math.sin(f * 2.3) * 1.4 : 0;
  const settle = landed ? 1 + 0.05 * Math.sin(prog(f, CAL_LAND, CAL_LAND + 10) * Math.PI) : 1;
  return (
    <div
      style={{
        position: 'absolute',
        left: 970,
        top: 116,
        width: 300,
        height: 250,
        transform: `rotate(${-2.5 + tremble}deg) scale(${settle})`,
        transformOrigin: '50% 0%',
        filter: 'drop-shadow(0 16px 22px rgba(0,0,0,0.55))',
      }}
    >
      <div style={{backgroundColor: PAPER, borderRadius: 10, overflow: 'hidden', height: '100%'}}>
        <div style={{backgroundColor: RED, color: '#FFF', fontFamily: 'Bebas Neue', fontSize: 29, letterSpacing: 3.5, textAlign: 'center', padding: '9px 0 6px'}}>
          AUGUST 2024
        </div>
        <div
          style={{
            fontFamily: 'Bebas Neue',
            fontSize: 128,
            color: INK,
            textAlign: 'center',
            lineHeight: 1.08,
            transform: `scaleY(${1 - 0.82 * dip})`,
            transformOrigin: '50% 0%',
          }}
        >
          {day}
        </div>
        <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 21, letterSpacing: 5, color: landed ? LOSS : '#8A4A12', textAlign: 'center'}}>
          {landed ? 'THE PEAK ENDS' : 'DAYS AT THE TOP'}
        </div>
        <div style={{margin: '10px 26px 0', borderTop: '3px solid rgba(35,32,42,0.18)'}} />
        <div style={{margin: '6px 26px 0', borderTop: '3px solid rgba(35,32,42,0.12)'}} />
      </div>
      <div style={{position: 'absolute', left: '50%', top: -9, width: 18, height: 18, marginLeft: -9, borderRadius: '50%', backgroundColor: GOLD, boxShadow: '0 3px 6px rgba(0,0,0,0.5)'}} />
    </div>
  );
};

// ============================ the counters ============================

const spinVal = (f: number, range: [number, number], target: number) => {
  const p = prog(f, range[0], range[1]);
  return target * p * p; // accelerating fall
};

const CounterPlate: React.FC<{
  f: number; top: number; label: string; range: [number, number];
  target: number; locked: string; size: number;
}> = ({f, top, label, range, target, locked, size}) => {
  const started = f >= range[0];
  const done = f >= range[1];
  const v = spinVal(f, range, target);
  const text = !started ? '$ —' : done ? locked : `−$${v.toFixed(1)} BILLION`;
  return (
    <div
      style={{
        position: 'absolute',
        left: 910,
        top,
        width: 420,
        height: 118,
        backgroundColor: '#101A2E',
        border: `2.5px solid ${EDGE}`,
        borderRadius: 10,
        boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.07), 0 12px 22px rgba(0,0,0,0.45)',
        padding: '15px 22px',
        boxSizing: 'border-box',
      }}
    >
      <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 14.5, letterSpacing: 2.4, color: MUTED}}>
        {label}
      </div>
      <div style={{fontFamily: 'Bebas Neue', fontSize: size, color: started ? '#FF8A7A' : MUTED, letterSpacing: 1.5, lineHeight: 1.12}}>
        {text}
      </div>
    </div>
  );
};

// ============================ the crown ============================

const Crown: React.FC<{f: number}> = ({f}) => {
  const off = prog(f, CROWN_OFF[0], CROWN_OFF[1]);
  const fall = off * off;
  return (
    <div
      style={{
        position: 'absolute',
        left: 700,
        top: 84 + fall * 120,
        opacity: 1 - prog(f, CROWN_OFF[0] + 90, CROWN_OFF[1]),
        transform: `rotate(${fall * 38}deg) scale(${1 - 0.15 * off})`,
        transformOrigin: '50% 100%',
      }}
    >
      <div style={{position: 'absolute', left: -58, top: -34, width: 190, height: 120, background: `radial-gradient(ellipse at center, rgba(245,185,63,${0.4 * (1 - off)}) 0%, rgba(245,185,63,0) 70%)`}} />
      <svg width="76" height="52" viewBox="0 0 76 52">
        <polygon points="4,48 4,16 22,32 38,8 54,32 72,16 72,48" fill={GOLD} stroke={GOLD_B} strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx="38" cy="26" r="4.5" fill="#FFF3D0" />
        <circle cx="15" cy="34" r="3.2" fill="#FFF3D0" />
        <circle cx="61" cy="34" r="3.2" fill="#FFF3D0" />
      </svg>
    </div>
  );
};

// ============================ the board ============================

const Board: React.FC<{f: number}> = ({f}) => {
  // board shake on the thud (DROP_END)
  const shP = prog(f, DROP_END, DROP_END + 24);
  const shAmp = shP > 0 && shP < 1 ? 7 * (1 - shP) : 0;
  const shX = Math.sin((f - DROP_END) * 2.6) * shAmp;
  const shY = Math.cos((f - DROP_END) * 2.1) * shAmp * 0.6;
  const drain = prog(f, DRAIN_F[0], DRAIN_F[1]);
  const crack = prog(f, CRACK_F, CRACK_F + 78);
  return (
    <div style={{position: 'absolute', left: 470, top: 185, width: 1380, height: 700, transform: `translate(${shX}px, ${shY}px)`}}>
      {/* posts */}
      <div style={{position: 'absolute', left: 90, top: 700, width: 20, height: 150, backgroundColor: '#1B2942'}} />
      <div style={{position: 'absolute', left: 1270, top: 700, width: 20, height: 150, backgroundColor: '#1B2942'}} />
      <div style={{position: 'absolute', inset: 0, backgroundColor: '#101A2E', border: `3px solid ${EDGE}`, borderRadius: 12, boxShadow: '0 30px 60px rgba(0,0,0,0.55)'}} />
      {/* header */}
      <div style={{position: 'absolute', left: 50, top: 24, fontFamily: 'Bebas Neue', fontSize: 54, letterSpacing: 4, color: GOLD_B, opacity: 1 - 0.35 * prog(f, DIM_F[0], DIM_F[1])}}>
        CHINA RICH LIST
      </div>
      <div style={{position: 'absolute', right: 50, top: 44, width: 560, textAlign: 'right', fontFamily: 'Inter', fontWeight: 700, fontSize: 17.5, letterSpacing: 1.6, color: MUTED}}>
        BLOOMBERG BILLIONAIRES INDEX · AUG 2024
      </div>
      <div style={{position: 'absolute', left: 50, top: 100, width: 1280, height: 2.5, backgroundColor: EDGE}} />
      {/* Huang's plank — on top, its orange draining to grey */}
      <div style={{position: 'absolute', left: 50, top: 128, width: 280, fontFamily: 'Inter', fontWeight: 800, fontSize: 23, letterSpacing: 1.2, color: ORANGE_B, whiteSpace: 'nowrap'}}>
        COLIN HUANG · PDD
      </div>
      <div style={{position: 'absolute', left: 330, top: 116, width: 950, height: 46, borderRadius: 8, background: `linear-gradient(180deg, ${PLANK_GREY[0]}, ${PLANK_GREY[1]})`, boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.16)'}} />
      <div
        style={{
          position: 'absolute',
          left: 330,
          top: 116,
          width: 950,
          height: 46,
          borderRadius: 8,
          background: 'linear-gradient(180deg, #FF8A1E, #D95F00)',
          boxShadow: `0 0 ${34 * (1 - drain)}px rgba(245,185,63,${0.45 * (1 - drain)}), inset 0 2px 0 rgba(255,255,255,0.25)`,
          opacity: 1 - EO(drain),
        }}
      />
      <Crown f={f} />
      {/* two rival planks below — Scene 9's labels, no figures, dimmed */}
      {[
        {label: 'REAL ESTATE', len: 720, y: 178},
        {label: 'E-COMMERCE', len: 790, y: 220},
      ].map((p) => (
        <div key={p.label} style={{opacity: 0.45}}>
          <div style={{position: 'absolute', left: 50, top: p.y + 5, width: 280, fontFamily: 'Inter', fontWeight: 800, fontSize: 19, letterSpacing: 1.2, color: MUTED, whiteSpace: 'nowrap'}}>
            {p.label}
          </div>
          <div style={{position: 'absolute', left: 330, top: p.y, width: p.len, height: 32, borderRadius: 7, background: `linear-gradient(180deg, ${PLANK_GREY[0]}, ${PLANK_GREY[1]})`, boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.14)'}} />
        </div>
      ))}
      <ChartPanel f={f} />
      <CalendarCard f={f} />
      <CounterPlate f={f} top={392} label="MARKET VALUE · GONE IN ONE DAY" range={COUNT_A} target={55} locked="−$55 BILLION" size={56} />
      <CounterPlate f={f} top={530} label="OF IT WAS COLIN HUANG'S" range={COUNT_B} target={14.1} locked="−$14.1 BILLION" size={50} />
      {/* the orange crack splitting the board [CHARGE] */}
      {crack > 0 && (
        <svg style={{position: 'absolute', inset: 0, overflow: 'visible'}} width="1380" height="700" viewBox="0 0 1380 700">
          <path
            d="M655,558 L604,606 L652,650 L606,706 M655,558 L724,592 L706,648 L756,706"
            fill="none"
            stroke={ORANGE}
            strokeWidth="5.5"
            strokeLinejoin="round"
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray={100}
            strokeDashoffset={100 * (1 - crack)}
            style={{filter: 'drop-shadow(0 0 9px rgba(251,119,1,0.65))'}}
          />
        </svg>
      )}
    </div>
  );
};

// ============================ Huang ============================

const Huang: React.FC<{g: number}> = ({g}) => {
  const track: TrackSegment[] = [
    {start: 0, end: 739, pose: () => ({lean: 2, headTilt: 3}), blendIn: 1, blendOut: 0},
    {start: 0, end: 205, pose: () => reactPose('pleased', 0.4), blendIn: 10, blendOut: 20},
    {start: CLIFF_F, end: 300, pose: () => reactPose('surprised', 0.9), blendIn: 7, blendOut: 14},
    {start: DROP_END, end: 739, pose: () => reactPose('worried', 0.65), blendIn: 12, blendOut: 0},
    {start: COUNT_B[0], end: 739, pose: () => reactPose('worried', 1), blendIn: 14, blendOut: 0},
    {start: COUNT_B[0], end: 739, pose: () => ({headTilt: 15, lean: 7}), blendIn: 18, blendOut: 0},
    {start: 610, end: 739, pose: () => turnPose(0.6), blendIn: 24, blendOut: 0},
  ];
  const dim = prog(g, DIM_F[0], DIM_F[1]);
  return (
    <>
      <div style={{position: 'absolute', left: 140, top: 545}}>
        <CharacterRig spec={CAST.huangYoung} pose={evalTrack(track, g, 2)} height={470} />
      </div>
      {/* the light leaves him on the closing lines */}
      <div
        style={{
          position: 'absolute',
          left: -60,
          top: 360,
          width: 760,
          height: 760,
          background: 'radial-gradient(ellipse at 34% 62%, rgba(3,5,10,0.92) 0%, rgba(3,5,10,0.55) 52%, rgba(3,5,10,0) 74%)',
          opacity: dim,
        }}
      />
    </>
  );
};

// ============================ the shot ============================

const Shot: React.FC<{g: number}> = ({g}) => {
  const f = g;
  const buildings = Array.from({length: 15}).map((_, i) => {
    const w = 120 + rnd(i * 1.7) * 130;
    const h = 190 + rnd(i * 2.3) * 260;
    const x = -120 + i * 148 + rnd(i * 4.1) * 40;
    return {w, h, x, top: 1010 - h};
  });
  const winLit = (idx: number) => {
    const base = rnd(idx * 3.1 + 5) < 0.38 ? 0.9 : 0;
    // as the fallout spreads, a few city windows go dark too
    const killed = f > 420 && rnd(idx * 7.9 + 1) > 0.86 ? 0 : 1;
    return base * killed;
  };
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <Camera25D
        keys={[
          {frame: 0, x: 6, y: 4, zoom: 1.0},
          {frame: 347, x: -16, y: 0, zoom: 1.05, ease: 'io'},
          {frame: 540, x: -26, y: -4, zoom: 1.085, ease: 'io'},
          {frame: 739, x: -22, y: -2, zoom: 1.07, ease: 'io'},
        ]}
      >
        <Plane depth={0.35}>
          <div style={{position: 'absolute', left: -140, top: -140, width: 2200, height: 1360, background: 'linear-gradient(180deg, #05080F 0%, #0B1424 70%, #0A0E17 100%)'}} />
          {Array.from({length: 42}).map((_, i) => (
            <div key={i} style={{position: 'absolute', left: rnd(i * 9.3) * 2050 - 60, top: rnd(i * 5.7) * 430 - 60, width: 3.4, height: 3.4, borderRadius: '50%', backgroundColor: '#DCE8FA', opacity: 0.25 + 0.55 * Math.abs(Math.sin(f * 0.04 + i * 1.7))}} />
          ))}
          <div style={{position: 'absolute', left: 1690, top: 66, width: 74, height: 74, borderRadius: '50%', backgroundColor: '#E8EEF6', boxShadow: '0 0 60px rgba(220,232,250,0.35)'}} />
          {buildings.map((b, i) => (
            <div key={i} style={{position: 'absolute', left: b.x, top: b.top, width: b.w, height: b.h + 210, backgroundColor: i % 2 ? '#0A1120' : '#0C1526'}} />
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
          <Board f={f} />
          {/* rooftop the board stands on */}
          <div style={{position: 'absolute', left: -140, top: 1035, width: 2200, height: 200, backgroundColor: '#0B1220'}} />
          <div style={{position: 'absolute', left: -140, top: 1003, width: 2200, height: 34, backgroundColor: '#131E34'}} />
          <div style={{position: 'absolute', left: -140, top: 1003, width: 2200, height: 4, backgroundColor: '#22345A'}} />
        </Plane>
        <Plane depth={1}>
          <Huang g={g} />
        </Plane>
      </Camera25D>
    </AbsoluteFill>
  );
};

// ============================ captions ============================

type Cap = {from: number; to: number; segs: [string, boolean][]};
const CAPS: Cap[] = [
  {from: 0.1, to: 2.38, segs: [['The peak lasted ', false], ['eighteen days', true], ['.', false]]},
  {from: 2.38, to: 5.0, segs: [['On the ', false], ['twenty-sixth of August, 2024', true], [',', false]]},
  {from: 5.0, to: 9.28, segs: [['PDD’s shares fell ', false], ['twenty-nine percent', true], [' in a single session —', false]]},
  {from: 9.28, to: 11.58, segs: [['the ', false], ['worst day', true], [' in the company’s history.', false]]},
  {from: 11.58, to: 14.11, segs: [['Fifty-five billion dollars', true], [' of value, gone.', false]]},
  {from: 14.11, to: 18.02, segs: [['Fourteen billion', true], [' of it was Colin Huang’s.', false]]},
  {from: 18.02, to: 22.71, segs: [['The market had looked inside the machine... and started asking ', false], ['what it ran on', true], ['.', false]]},
  {from: 22.71, to: 24.63, segs: [['It ran on the ', false], ['loophole', true], ['.', false]]},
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

export const TEMU_S12_FRAMES = 739;

export const TemuScene12: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const dimGrade = prog(frame, DIM_F[0], DIM_F[1]);
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <Shot g={frame} />
      {/* the grade darkens as the fallout settles */}
      <div style={{position: 'absolute', inset: 0, backgroundColor: `rgba(2,4,9,${0.20 * dimGrade})`, pointerEvents: 'none'}} />
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,0.42) 100%)', pointerEvents: 'none'}} />
      <Captions t={t} />
    </AbsoluteFill>
  );
};
