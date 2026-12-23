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
  ShotDef,
  evalTrack,
  reactPose,
  sitPose,
  walk,
  TrackSegment,
} from '../../animation-system';

// TEMU — SCENE 4 (Ch1 beats 6-8, "The Walk-Away"). 1207 frames @30fps =
// 40.23s, timed to the MEASURED speech onsets in vo_parts/part1.mp3
// (silencedetect -35dB, d=0.18; fine pass -42dB for the nameplate run).
// Scene 4 = part1 63.6333 -> 103.8667. Built on the animation system:
// the rig walks Huang out of the boardroom (Shot A), and the document on
// the table carries the data — pie + lines highlighted SEQUENTIALLY as
// the VO names them, the resignation sheet sliding off it as he leaves.
// Shot B: a dark office a year later — time-lapse window, one glowing
// screen, the Temu icon draws itself, and a magnifier passes over the
// app's About line and finds no founder's name.

const ORANGE = '#FB7701';
const ORANGE_B = '#FF9A3D';
const BG = '#0A0E17';
const PAPER = '#F5EFE2';
const INK = '#191919';
const TEXT = '#F2F5FA';
const MUTED = '#9AA7BD';
const EDGE = '#2C425F';
const WARM = '#F7C873';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const prog = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const EO = Easing.bezier(0.16, 1, 0.3, 1);
const EIO = Easing.inOut(Easing.cubic);
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ============================ SHOT A — the boardroom ============================
// Film frames 0-752. Huang sits, stands (78-138), sets the pen down (122),
// walks out left (196-390) past the nameplates: CEO dims on its VO onset
// (251-297), CHAIRMAN on its (314-366). The resignation sheet slides off
// the board memo (387-429); tower lights die floor by floor (434-546);
// the memo's data highlights in VO order: pie ~25% (437-474), the study
// line (525), the $100M line (669).

const BAND_OFF = [434, 459, 486, 513, 546]; // tower window bands, floor by floor

const TowerWindows: React.FC<{f: number}> = ({f}) => (
  <svg width="2189" height="1231" style={{position: 'absolute', left: 0, top: 0}} viewBox="0 0 2189 1231">
    <rect x="1560" y="210" width="450" height="560" fill="#0B1120" />
    <rect x="1768" y="150" width="14" height="60" fill="#0B1120" />
    {Array.from({length: 60}).map((_, i) => {
      const col = i % 6;
      const row = Math.floor(i / 6);
      const band = Math.floor(row / 2);
      const off = f >= BAND_OFF[band];
      const lit = !off && rnd(i * 3 + 1) > 0.22;
      return (
        <rect
          key={i}
          x={1592 + col * 68}
          y={238 + row * 52}
          width="40"
          height="30"
          fill={lit ? WARM : '#1B2942'}
          opacity={lit ? 0.55 + 0.4 * rnd(i + 9) : 0.8}
        />
      );
    })}
  </svg>
);

const CloudGroup: React.FC<{x: number; y: number; s: number; color: string; op: number}> = ({x, y, s, color, op}) => (
  <div style={{position: 'absolute', left: x, top: y, opacity: op, transform: `scale(${s})`, transformOrigin: '0 0'}}>
    <div style={{position: 'absolute', left: 0, top: 30, width: 300, height: 62, borderRadius: 40, backgroundColor: color}} />
    <div style={{position: 'absolute', left: 60, top: 0, width: 130, height: 70, borderRadius: '50%', backgroundColor: color}} />
    <div style={{position: 'absolute', left: 150, top: 12, width: 100, height: 58, borderRadius: '50%', backgroundColor: color}} />
  </div>
);

const Nameplate: React.FC<{x: number; label: string; dim: number}> = ({x, label, dim}) => (
  <div style={{position: 'absolute', left: x, top: 796, width: 300, height: 74}}>
    {/* under-glow that dies as the title does */}
    <div
      style={{
        position: 'absolute',
        left: -30,
        top: 30,
        width: 360,
        height: 80,
        borderRadius: '50%',
        background: `radial-gradient(ellipse at center, rgba(247,200,115,${0.35 * (1 - dim)}) 0%, transparent 70%)`,
      }}
    />
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: dim > 0.5 ? '#131A2A' : '#233354',
        border: `3px solid ${dim > 0.5 ? '#1C2942' : EDGE}`,
        borderRadius: 8,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transform: 'perspective(300px) rotateX(14deg)',
        boxShadow: '0 10px 24px rgba(0,0,0,0.45)',
      }}
    >
      <span
        style={{
          fontFamily: 'Bebas Neue',
          fontSize: 30,
          letterSpacing: 4,
          whiteSpace: 'nowrap',
          color: `rgba(242,245,250,${1 - 0.72 * dim})`,
        }}
      >
        {label}
      </span>
    </div>
    <div style={{position: 'absolute', left: 131, top: 74, width: 38, height: 14, backgroundColor: '#0E1626'}} />
  </div>
);

// the board memo — the scene's document. Highlights sweep line by line.
const PIE_STEPS = [437, 446, 455, 464];
const wedgePath = (cx: number, cy: number, r: number, frac: number) => {
  // frac 0..1 of a QUARTER circle — the arc is never >90deg, large-arc = 0
  const a = (frac * Math.PI) / 2;
  const x = cx + r * Math.sin(a);
  const y = cy - r * Math.cos(a);
  return `M ${cx} ${cy} L ${cx} ${cy - r} A ${r} ${r} 0 0 1 ${x} ${y} Z`;
};

const MemoDoc: React.FC<{f: number}> = ({f}) => {
  const pieFrac = PIE_STEPS.filter((s) => f >= s).length / 4;
  const pctIn = EO(prog(f, 470, 492));
  const hl = (cue: number) => {
    const sweep = prog(f, cue, cue + 12);
    return {scale: EO(sweep), rest: f > cue + 12 ? 0.16 : 0.34 * sweep};
  };
  const h1 = hl(437);
  const h2 = hl(525);
  const h3 = hl(669);
  return (
    <div style={{position: 'absolute', left: 500, top: 634, width: 340, height: 206, transform: 'rotate(-1.5deg)'}}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: PAPER,
          borderRadius: 6,
          boxShadow: '0 22px 44px rgba(0,0,0,0.55)',
          padding: '15px 17px',
          boxSizing: 'border-box',
        }}
      >
        <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 17, letterSpacing: 2, color: INK}}>
          PDD HOLDINGS
          <span style={{float: 'right', fontWeight: 600, fontSize: 11, color: '#7A6A52'}}>17 MAR 2021</span>
        </div>
        <div style={{fontFamily: 'Inter', fontWeight: 600, fontSize: 10, letterSpacing: 3, color: '#7A6A52', marginTop: 1}}>
          BOARD MEMORANDUM
        </div>
        <div style={{height: 3, backgroundColor: '#D8C6A8', margin: '7px 0 4px'}} />
        {/* row 1 — the pie */}
        <div style={{position: 'relative', height: 50, marginTop: 2}}>
          <div style={{position: 'absolute', left: 0, top: 0, width: 306, height: 50, backgroundColor: WARM, opacity: h1.rest, transform: `scaleX(${h1.scale})`, transformOrigin: '0 50%', borderRadius: 4}} />
          <svg width="50" height="50" style={{position: 'absolute', left: 4, top: 0}}>
            <circle cx="25" cy="25" r="21" fill="none" stroke="#B9A888" strokeWidth="4" />
            {pieFrac > 0 && <path d={wedgePath(25, 25, 21, pieFrac)} fill={ORANGE} />}
          </svg>
          <div style={{position: 'absolute', left: 66, top: 2, fontFamily: 'Inter', fontWeight: 600, fontSize: 11, letterSpacing: 2, color: '#7A6A52'}}>
            SHARES KEPT
          </div>
          <div style={{position: 'absolute', left: 66, top: 18, fontFamily: 'Inter', fontWeight: 800, fontSize: 19, color: INK, opacity: pctIn}}>
            ≈25% OF THE COMPANY
          </div>
        </div>
        {/* row 2 — the study line */}
        <div style={{position: 'relative', height: 44, marginTop: 3}}>
          <div style={{position: 'absolute', left: 0, top: 4, width: 306, height: 36, backgroundColor: WARM, opacity: h2.rest, transform: `scaleX(${h2.scale})`, transformOrigin: '0 50%', borderRadius: 4}} />
          <div style={{position: 'absolute', left: 4, top: 10, fontFamily: 'Inter', fontWeight: 700, fontSize: 15.5, color: INK, whiteSpace: 'nowrap'}}>
            NEXT — STUDY FOOD &amp; LIFE SCIENCES
          </div>
        </div>
        {/* row 3 — the science fund */}
        <div style={{position: 'relative', height: 44, marginTop: 3}}>
          <div style={{position: 'absolute', left: 0, top: 4, width: 306, height: 36, backgroundColor: WARM, opacity: h3.rest, transform: `scaleX(${h3.scale})`, transformOrigin: '0 50%', borderRadius: 4}} />
          <div style={{position: 'absolute', left: 4, top: 10, fontFamily: 'Inter', fontWeight: 700, fontSize: 15.5, color: INK, whiteSpace: 'nowrap'}}>
            <span style={{color: '#C25E00', fontWeight: 800}}>$100 MILLION</span> — SCIENCE FUND
          </div>
        </div>
      </div>
      {/* the pen he set down, resting on the memo's corner */}
      <div
        style={{
          position: 'absolute',
          right: -12,
          top: 164,
          width: 96,
          height: 9,
          borderRadius: 5,
          backgroundColor: '#10151F',
          border: '2px solid #3A4A66',
          transform: `rotate(${f < 122 ? 24 : 31}deg)`,
        }}
      />
    </div>
  );
};

const ResignSheet: React.FC<{f: number}> = ({f}) => {
  const p = prog(f, 387, 429);
  const x = -300 * EO(p);
  const y = 190 * Easing.in(Easing.quad)(p);
  const rot = -13 * p;
  const op = 1 - 0.25 * p;
  if (p >= 1) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: 514,
        top: 644,
        width: 340,
        height: 206,
        transform: `translate(${x}px, ${y}px) rotate(${-1.5 + rot}deg)`,
        opacity: op,
      }}
    >
      <div style={{position: 'absolute', inset: 0, backgroundColor: '#E9E2D2', borderRadius: 6, boxShadow: '0 16px 34px rgba(0,0,0,0.5)', padding: '17px 19px', boxSizing: 'border-box'}}>
        <div style={{fontFamily: 'Bebas Neue', fontSize: 24, letterSpacing: 5, color: '#4A3F30'}}>RESIGNATION</div>
        <div style={{height: 3, backgroundColor: '#C9B896', margin: '9px 0'}} />
        {[92, 100, 78, 96, 60].map((w, i) => (
          <div key={i} style={{height: 7, width: `${w}%`, backgroundColor: '#B4A888', borderRadius: 4, marginTop: i === 0 ? 4 : 12, opacity: 0.75}} />
        ))}
        <div style={{position: 'absolute', right: 24, bottom: 16, fontFamily: 'Inter', fontStyle: 'italic', fontSize: 15, color: '#4A3F30', transform: 'rotate(-3deg)'}}>
          — C. Huang
        </div>
      </div>
    </div>
  );
};

const ShotA: React.FC<{local: number}> = ({local}) => {
  const f = local;
  const duskP = prog(f, 380, 745);

  // Huang's journey across the room
  let hx = 1245;
  if (f > 78 && f <= 196) hx = lerp(1245, 1253, EO(prog(f, 78, 150)));
  if (f > 196) hx = lerp(1253, 330, EIO(prog(f, 196, 390)));
  const hOp = 1 - prog(f, 385, 402);

  const huangTrack: TrackSegment[] = [
    {
      start: 0,
      end: 196,
      replace: true,
      pose: (fr) => sitPose(1 - EO(prog(fr, 78, 138))),
      blendIn: 0,
      blendOut: 4,
    },
    {
      start: 196,
      end: 402,
      replace: true,
      pose: (fr) => walk({freq: 0.25, stride: 0.85})(fr - 196),
      blendIn: 4,
      blendOut: 4,
    },
    {
      start: 40,
      end: 122,
      pose: (fr) => reactPose('surprised', 0.5 * Math.sin(prog(fr, 40, 122) * Math.PI)),
      blendIn: 4,
      blendOut: 4,
    },
    {
      start: 150,
      end: 252,
      pose: () => ({headTilt: 6}),
      blendIn: 6,
      blendOut: 6,
    },
  ];
  const pose = evalTrack(huangTrack, f, 7);

  const ceoDim = prog(f, 251, 297);
  const chairDim = prog(f, 314, 366);
  const doorSlit = prog(f, 380, 398) * (1 - prog(f, 404, 432));

  return (
    <Camera25D
      keys={[
        {frame: 0, x: 0, y: 0, zoom: 1.04},
        {frame: 390, x: -12, y: 3, zoom: 1.0, ease: 'io'},
        {frame: 520, x: -424, y: 133, zoom: 1.3, ease: 'io'},
        {frame: 745, x: -438, y: 138, zoom: 1.36, ease: 'io'},
      ]}
    >
      <Plane depth={0.35}>
        <AbsoluteFill>
          {/* golden-hour sky, cross-fading to dusk */}
          <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #2A3550 0%, #7A4A2E 46%, #C97B3D 68%, #8A4B28 100%)', opacity: 1 - duskP}} />
          <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #0A0E17 0%, #1B2340 52%, #4A2C22 82%, #5C3423 100%)', opacity: duskP}} />
          <div
            style={{
              position: 'absolute',
              left: 1450,
              top: 330,
              width: 560,
              height: 560,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(247,200,115,0.5) 0%, transparent 65%)',
              opacity: 1 - duskP * 0.8,
            }}
          />
          <CloudGroup x={((f * 0.55) % 2600) - 300} y={150} s={1.15} color="#3A2C28" op={0.5} />
          <CloudGroup x={((f * 0.34 + 900) % 2600) - 300} y={250} s={0.85} color="#2C2130" op={0.55} />
          <CloudGroup x={((f * 0.8 + 1700) % 2600) - 300} y={105} s={0.6} color="#453026" op={0.45} />
          {/* skyline silhouettes */}
          {[120, 420, 760, 1120].map((sx, i) => (
            <div key={i} style={{position: 'absolute', left: sx, top: 700 - (i % 2) * 40, width: 210, height: 130, backgroundColor: '#0D1322', opacity: 0.85}} />
          ))}
          <TowerWindows f={f} />
        </AbsoluteFill>
      </Plane>
      <Plane depth={0.65}>
        <AbsoluteFill>
          {/* boardroom window wall: beams + pillars, glass over the BG */}
          <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 128, backgroundColor: '#131B2E'}} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 700, height: 130, backgroundColor: '#131B2E'}} />
          {[400, 1020, 1520].map((px, i) => (
            <div key={i} style={{position: 'absolute', left: px, top: 128, width: 34, height: 572, backgroundColor: '#131B2E'}} />
          ))}
          {[420, 1040, 1540].map((gx, i) => (
            <div key={i} style={{position: 'absolute', left: gx, top: 128, width: i === 2 ? 500 : 586, height: 572, backgroundColor: 'rgba(255,220,170,0.05)', border: '2px solid rgba(60,80,110,0.5)'}}>
              <div style={{position: 'absolute', left: 0, right: 0, top: 284, height: 4, backgroundColor: 'rgba(60,80,110,0.55)'}} />
            </div>
          ))}
          {/* the exit door, far left */}
          <div style={{position: 'absolute', left: 196, top: 238, width: 208, height: 592, backgroundColor: '#0C1322', border: '4px solid #22334F', borderBottom: 'none'}}>
            <div style={{position: 'absolute', right: 14, top: 300, width: 12, height: 12, borderRadius: '50%', backgroundColor: '#5A6B88'}} />
          </div>
          <div
            style={{
              position: 'absolute',
              left: 398,
              top: 250,
              width: 7,
              height: 568,
              backgroundColor: WARM,
              opacity: doorSlit * 0.9,
              boxShadow: `0 0 ${26 * doorSlit}px ${6 * doorSlit}px rgba(247,200,115,0.55)`,
            }}
          />
        </AbsoluteFill>
      </Plane>
      <Plane depth={1}>
        <AbsoluteFill>
          {/* floor */}
          <div style={{position: 'absolute', left: 0, right: 0, top: 830, bottom: 0, backgroundColor: '#17110C'}}>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} style={{position: 'absolute', left: 0, right: 0, top: 60 + i * 84, height: 3, backgroundColor: 'rgba(0,0,0,0.4)'}} />
            ))}
          </div>
          {/* spare chair backs along the far side */}
          {[690, 1560].map((cx, i) => (
            <div key={i} style={{position: 'absolute', left: cx, top: 620, width: 150, height: 285, backgroundColor: '#101725', border: '3px solid #1D2A44', borderRadius: '14px 14px 0 0', opacity: 0.85}} />
          ))}
          {/* his chair — it stays behind, empty */}
          <div style={{position: 'absolute', left: 1217, top: 592, width: 168, height: 305, backgroundColor: '#141D31', border: '3px solid #26395C', borderRadius: '14px 14px 0 0'}} />
          <div style={{position: 'absolute', left: 1207, top: 884, width: 188, height: 26, backgroundColor: '#141D31', border: '3px solid #26395C', borderRadius: 6}} />
          {/* Huang — seated, then standing, then gone */}
          <div style={{position: 'absolute', left: hx, top: 505, opacity: hOp}}>
            <CharacterRig spec={CAST.huangYoung} pose={pose} height={470} />
          </div>
          {/* the long table (front panel occludes his legs — far side) */}
          <div style={{position: 'absolute', left: 500, top: 838, width: 1200, height: 36, backgroundColor: '#2A2019', borderTop: '3px solid #4A3626'}} />
          <div style={{position: 'absolute', left: 500, top: 874, width: 1200, height: 112, backgroundColor: '#1D150F'}}>
            <div style={{height: 4, backgroundColor: 'rgba(247,200,115,0.13)'}} />
          </div>
          <div style={{position: 'absolute', left: 540, top: 986, width: 26, height: 90, backgroundColor: '#140E09'}} />
          <div style={{position: 'absolute', left: 1634, top: 986, width: 26, height: 90, backgroundColor: '#140E09'}} />
          {/* nameplates on the table's near edge */}
          <Nameplate x={1200} label="CHIEF EXECUTIVE" dim={ceoDim} />
          <Nameplate x={880} label="CHAIRMAN" dim={chairDim} />
          {/* the memo, and the resignation sheet on top of it */}
          <MemoDoc f={f} />
          <ResignSheet f={f} />
        </AbsoluteFill>
      </Plane>
    </Camera25D>
  );
};

// ============================ SHOT B — the launch he never fronted ============================
// Shot-local frames (shot starts at film 730). A dark office a year
// later: time-lapse clouds (0-110), night settles, one screen glows.
// The icon draws itself (168-206), pulses on "Temu." (194), the tagline
// types (221-259), then the About panel slides up (262-288) and the
// magnifier sweeps it (279-405): DEVELOPER — PDD HOLDINGS... FOUNDER —
// (nothing). At 421 the founder's portrait card glows faintly on the
// wall behind: the name that is nowhere on the app.

const TAGLINE = 'TEAM UP · PRICE DOWN';

// The About panel, clipped to the monitor screen (FG coords: screen at
// 402,312 size 656x466). Rendered identically inside the magnifier lens.
const AboutRows: React.FC<{l: number}> = ({l}) => {
  const slide = EO(prog(l, 262, 288));
  const y = (1 - slide) * 520;
  const row = (top: number, label: string, value: React.ReactNode, bold = false) => (
    <div style={{position: 'absolute', left: 44, top, width: 580, transform: `translateY(${y}px)`}}>
      <div style={{fontFamily: 'Inter', fontWeight: 600, fontSize: 16, letterSpacing: 3, color: MUTED}}>{label}</div>
      <div style={{fontFamily: 'Inter', fontWeight: bold ? 800 : 600, fontSize: 27, color: TEXT, marginTop: 3}}>{value}</div>
    </div>
  );
  return (
    <div style={{position: 'absolute', left: 402, top: 312, width: 656, height: 466, overflow: 'hidden', borderRadius: 16}}>
      {row(64, 'APP', 'TEMU')}
      {row(160, 'DEVELOPER', 'PDD HOLDINGS', true)}
      {row(256, 'FOUNDER', <div style={{width: 250, borderBottom: '4px dotted #5A6B88', height: 22}} />)}
      <div style={{position: 'absolute', left: 44, top: 360, transform: `translateY(${y}px)`, fontFamily: 'Inter', fontWeight: 500, fontSize: 18, color: MUTED}}>
        Boston · September 2022
      </div>
    </div>
  );
};

const lensPath = (l: number): {x: number; y: number; op: number} => {
  // keyframes: frame, x, y — sweep the DEVELOPER row, drop to FOUNDER, linger, leave
  const K: Array<[number, number, number]> = [
    [279, 260, 502],
    [300, 480, 502],
    [330, 700, 502],
    [348, 700, 598],
    [368, 540, 598],
    [392, 540, 598],
    [408, 1020, 730],
  ];
  let x = K[0][1];
  let y = K[0][2];
  for (let i = 0; i < K.length - 1; i++) {
    const [f0, x0, y0] = K[i];
    const [f1, x1, y1] = K[i + 1];
    if (l >= f0 && l <= f1) {
      const p = EIO(prog(l, f0, f1));
      x = lerp(x0, x1, p);
      y = lerp(y0, y1, p);
    }
  }
  if (l > 408) {
    x = 1020;
    y = 730;
  }
  // the linger shake — the lens hunts for a name that is not there
  if (l >= 368 && l <= 392) {
    x += Math.sin((l - 368) * 1.4) * 5;
    y += Math.cos((l - 368) * 1.1) * 3;
  }
  const op = prog(l, 279, 292) * (1 - prog(l, 396, 410));
  return {x, y, op};
};

const ShotB: React.FC<{local: number}> = ({local}) => {
  const l = local;
  const lapse = prog(l, 0, 110);
  const night = prog(l, 88, 135);
  const glow = prog(l, 120, 200);
  const iconDraw = prog(l, 168, 194);
  const iconFill = prog(l, 188, 200);
  const glyphIn = prog(l, 194, 206);
  const pulse = 1 + 0.1 * Math.sin(prog(l, 194, 208) * Math.PI);
  const tagChars = Math.floor(prog(l, 221, 259) * TAGLINE.length + 0.0001);
  const portrait = EO(prog(l, 421, 470));
  const lens = lensPath(l);
  const cloudSpeed = 13 * (1 - lapse * 0.88);

  return (
    <Camera25D
      keys={[
        {frame: 0, x: -40, y: -6, zoom: 1.0},
        {frame: 477, x: -200, y: -30, zoom: 1.14, ease: 'io'},
      ]}
    >
      <Plane depth={0.35}>
        <AbsoluteFill>
          <div style={{position: 'absolute', inset: 0, backgroundColor: '#070A12'}} />
          {/* the office window — time-lapse sky */}
          <div style={{position: 'absolute', left: 240, top: 120, width: 760, height: 580, overflow: 'hidden', borderRadius: 6}}>
            <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #35507A 0%, #7A86A8 55%, #C98F5F 100%)', opacity: 1 - lapse}} />
            <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #D97B3D 0%, #8A4B28 60%, #4A2C22 100%)', opacity: lapse * (1 - night)}} />
            <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #05070F 0%, #0B1226 70%, #131C33 100%)', opacity: night}} />
            {[0, 1, 2, 3].map((i) => {
              const cx = (((i * 620 + 200 - l * cloudSpeed * (1 + i * 0.23)) % 1500) + 1500) % 1500 - 320;
              return <CloudGroup key={i} x={cx} y={70 + i * 95} s={0.8 + i * 0.16} color={night > 0.5 ? '#131C33' : '#2C3247'} op={0.75 - night * 0.35} />;
            })}
            {/* stars + moon */}
            {Array.from({length: 26}).map((_, i) => (
              <div key={i} style={{position: 'absolute', left: 30 + rnd(i * 7) * 700, top: 24 + rnd(i * 13) * 300, width: 3, height: 3, borderRadius: '50%', backgroundColor: '#DCE6F5', opacity: night * (0.4 + 0.6 * rnd(i))}} />
            ))}
            <div style={{position: 'absolute', right: 90, top: 60, width: 64, height: 64, borderRadius: '50%', backgroundColor: '#E8EDF7', opacity: night * 0.9, boxShadow: `0 0 ${40 * night}px ${10 * night}px rgba(220,230,250,0.35)`}} />
            {/* city lights waking up */}
            {Array.from({length: 34}).map((_, i) => (
              <div key={i} style={{position: 'absolute', left: 20 + rnd(i * 3 + 40) * 720, top: 500 + rnd(i * 5 + 2) * 170, width: 7, height: 5, backgroundColor: WARM, opacity: night * (0.35 + 0.6 * rnd(i * 11))}} />
            ))}
          </div>
        </AbsoluteFill>
      </Plane>
      <Plane depth={0.65}>
        <AbsoluteFill>
          {/* wall pieces tiling AROUND the BG window (240-1000 x 120-700) */}
          <div style={{position: 'absolute', left: 0, top: 0, width: 240, height: 1231, backgroundColor: '#0B111E'}} />
          <div style={{position: 'absolute', left: 240, top: 0, width: 760, height: 120, backgroundColor: '#0B111E'}} />
          <div style={{position: 'absolute', left: 240, top: 700, width: 760, height: 531, backgroundColor: '#0B111E'}} />
          <div style={{position: 'absolute', left: 1000, top: 0, width: 1189, height: 1231, backgroundColor: '#0B111E'}} />
          <div style={{position: 'absolute', left: 228, top: 108, width: 784, height: 604, border: '5px solid #1D2A44', borderRadius: 8, backgroundColor: 'transparent'}} />
          <div style={{position: 'absolute', left: 614, top: 112, width: 5, height: 596, backgroundColor: '#1D2A44'}} />
          {/* desk + chair silhouettes */}
          <div style={{position: 'absolute', left: 200, top: 880, width: 1080, height: 42, backgroundColor: '#0A0F1A'}} />
          <div style={{position: 'absolute', left: 240, top: 922, width: 30, height: 190, backgroundColor: '#0A0F1A'}} />
          <div style={{position: 'absolute', left: 1210, top: 922, width: 30, height: 190, backgroundColor: '#0A0F1A'}} />
          <div style={{position: 'absolute', left: 1330, top: 730, width: 170, height: 200, backgroundColor: '#0A0F1A', borderRadius: '16px 16px 0 0'}} />
          {/* the founder's portrait card — dark until the last line */}
          <div style={{position: 'absolute', left: 1420, top: 210, width: 300, height: 400}}>
            <div
              style={{
                position: 'absolute',
                inset: -30,
                borderRadius: '50%',
                background: `radial-gradient(ellipse at center, rgba(247,200,115,${0.22 * portrait}) 0%, transparent 70%)`,
              }}
            />
            <div style={{position: 'absolute', inset: 0, backgroundColor: portrait > 0.03 ? '#221A12' : '#0A0E18', border: `4px solid ${portrait > 0.03 ? '#4A3A26' : '#141D31'}`, borderRadius: 10, overflow: 'hidden'}}>
              <div style={{position: 'absolute', left: 62, top: 42, opacity: portrait}}>
                <CharacterRig spec={CAST.huangYoung} pose={evalTrack([], l, 11)} height={330} />
              </div>
            </div>
            <div style={{position: 'absolute', left: 0, right: 0, top: 414, textAlign: 'center', fontFamily: 'Inter', fontWeight: 700, fontSize: 17, letterSpacing: 4, color: WARM, opacity: portrait}}>
              THE FOUNDER
            </div>
          </div>
        </AbsoluteFill>
      </Plane>
      <Plane depth={1}>
        <AbsoluteFill>
          {/* the monitor */}
          <div style={{position: 'absolute', left: 380, top: 290, width: 700, height: 510}}>
            <div style={{position: 'absolute', inset: 0, backgroundColor: '#0B0F18', borderRadius: 26, border: '4px solid #2A3448', boxShadow: `0 0 ${70 * glow}px rgba(251,119,1,${0.13 * glow}), 0 34px 80px rgba(0,0,0,0.6)`}} />
            {/* screen */}
            <div style={{position: 'absolute', left: 22, top: 22, width: 656, height: 466, background: 'linear-gradient(160deg, #0D1830 0%, #0A1122 100%)', borderRadius: 16, overflow: 'hidden'}}>
              <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% 42%, rgba(251,119,1,${0.10 * glow}) 0%, transparent 65%)`}} />
              {/* launch phase: icon + wordmark + tagline */}
              <div style={{position: 'absolute', inset: 0, opacity: 1 - prog(l, 262, 282)}}>
                <div style={{position: 'absolute', left: 228, top: 52, width: 200, height: 200, transform: `scale(${pulse})`}}>
                  <svg width="200" height="200" viewBox="0 0 200 200">
                    <rect x="8" y="8" width="184" height="184" rx="44" fill={ORANGE} fillOpacity={iconFill} stroke={ORANGE} strokeWidth="7" pathLength={1000} strokeDasharray="1000" strokeDashoffset={1000 - iconDraw * 1000} />
                    <g opacity={glyphIn} fill="#FFFFFF">
                      <path d="M100 52 L138 92 L124 92 L124 140 L76 140 L76 92 L62 92 Z" />
                      <rect x="90" y="112" width="20" height="28" rx="3" fill={ORANGE} />
                    </g>
                  </svg>
                </div>
                <div style={{position: 'absolute', left: 0, right: 0, top: 272, textAlign: 'center'}}>
                  {['T', 'E', 'M', 'U'].map((ch, i) => (
                    <span key={i} style={{fontFamily: 'Bebas Neue', fontSize: 92, letterSpacing: 14, color: '#FFFFFF', opacity: prog(l, 194 + i * 4, 200 + i * 4)}}>
                      {ch}
                    </span>
                  ))}
                </div>
                <div style={{position: 'absolute', left: 0, right: 0, top: 392, textAlign: 'center', fontFamily: 'Inter', fontWeight: 700, fontSize: 29, letterSpacing: 5, color: ORANGE_B}}>
                  {TAGLINE.slice(0, tagChars)}
                </div>
              </div>
              {/* about phase */}
              {l >= 262 && (
                <div style={{position: 'absolute', inset: 0}}>
                  <div style={{position: 'absolute', left: 44, top: 30, fontFamily: 'Inter', fontWeight: 800, fontSize: 21, letterSpacing: 4, color: MUTED}}>
                    ABOUT THIS APP
                  </div>
                </div>
              )}
            </div>
            {/* stand */}
            <div style={{position: 'absolute', left: 322, top: 510, width: 56, height: 52, backgroundColor: '#141B29'}} />
            <div style={{position: 'absolute', left: 252, top: 558, width: 196, height: 18, borderRadius: 8, backgroundColor: '#141B29'}} />
          </div>
          {/* about rows live in FG coords so the lens duplicate aligns */}
          {l >= 262 && <AboutRows l={l} />}
          {/* the magnifier */}
          {lens.op > 0 && (
            <div style={{position: 'absolute', left: lens.x - 96, top: lens.y - 96, width: 192, height: 192, opacity: lens.op}}>
              <div style={{position: 'absolute', inset: 0, borderRadius: '50%', overflow: 'hidden', border: '7px solid #C7B299', backgroundColor: 'rgba(220,232,250,0.07)', boxShadow: '0 18px 40px rgba(0,0,0,0.55)'}}>
                <div
                  style={{
                    position: 'absolute',
                    left: -(lens.x - 96),
                    top: -(lens.y - 96),
                    width: 2189,
                    height: 1231,
                    transform: 'scale(1.5)',
                    transformOrigin: `${lens.x}px ${lens.y}px`,
                  }}
                >
                  <AboutRows l={l} />
                </div>
              </div>
              <div style={{position: 'absolute', right: -52, bottom: -34, width: 84, height: 22, borderRadius: 11, backgroundColor: '#8A6F4D', transform: 'rotate(48deg)', transformOrigin: '0 50%'}} />
            </div>
          )}
        </AbsoluteFill>
      </Plane>
    </Camera25D>
  );
};

// ============================ captions ============================
// Phrase windows from the measured phrase map (slice-relative seconds).

type Cap = {from: number; to: number; segs: Array<[string, boolean]>};
const CAPS: Cap[] = [
  {from: 0.12, to: 3.47, segs: [['And then... Colin Huang did the ', false], ['strangest thing', true], [' in modern business.', false]]},
  {from: 4.15, to: 7.17, segs: [['At ', false], ['forty-one', true], [', at the very top, he ', false], ['walked away', true], ['.', false]]},
  {from: 7.66, to: 9.85, segs: [['First the ', false], ["chief executive's job", true], ['.', false]]},
  {from: 10.47, to: 12.71, segs: [['Then the ', false], ["chairman's seat", true], ['.', false]]},
  {from: 12.88, to: 14.3, segs: [['Gone', true], ['. No scandal. No fight.', false]]},
  {from: 14.3, to: 16.3, segs: [['He kept roughly a ', false], ['quarter', true], [' of the company,', false]]},
  {from: 16.3, to: 19.36, segs: [['announced he would go and study ', false], ['food and life sciences', true], [',', false]]},
  {from: 19.78, to: 24.41, segs: [['put ', false], ['one hundred million dollars', true], [' into a science fund \u2014 and disappeared.', false]]},
  {from: 24.84, to: 27.74, segs: [['A year later, in ', false], ['September twenty twenty-two', true], [', his company \u2014 now called PDD Holdings \u2014', false]]},
  {from: 27.74, to: 30.31, segs: [['quietly launched a shopping app in ', false], ['Boston', true], ['.', false]]},
  {from: 30.8, to: 31.33, segs: [['Temu', true], ['.', false]]},
  {from: 31.7, to: 32.97, segs: [['Team Up, Price Down', true], ['.', false]]},
  {from: 33.58, to: 35.59, segs: [["The founder's name was ", false], ['nowhere', true], [' on it.', false]]},
  {from: 36.08, to: 40.06, segs: [['But the machine inside it... was ', false], ['pure Colin Huang', true], ['.', false]]},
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

export const TEMU_S4_FRAMES = 1207;

export const TemuScene4: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const shots: ShotDef[] = [
    {from: 0, to: 752, fadeIn: 0, fadeOut: 22, render: (local) => <ShotA local={local} />},
    {from: 730, to: 1207, fadeIn: 22, fadeOut: 0, render: (local) => <ShotB local={local} />},
  ];
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <ShotList shots={shots} />
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,0.42) 100%)', pointerEvents: 'none'}} />
      <Captions t={t} />
    </AbsoluteFill>
  );
};
