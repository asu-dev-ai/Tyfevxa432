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
  CharacterSpec,
  Camera25D,
  Plane,
  ShotList,
  ShotDef,
  evalTrack,
  reactPose,
  raiseArmPose,
  pointPose,
  walk,
  TrackSegment,
  FlickerLight,
  GlowWindow,
  pointOnPath,
  PathPoint,
} from '../../animation-system';

// TEMU — SCENE 6 (Ch2 beats 3-4, "One Line in American Law"). 1182 frames
// @30fps = 39.40s, timed to the MEASURED speech onsets in
// vo_parts/part2.mp3 (silencedetect -35dB d=0.18; fine pass -42dB d=0.07
// resolved word gaps). Scene 6 = part2 20.30 -> 59.70.
// Phrase onsets (part2 s -> scene-local s): gadget 20.32->0.02 ·
// bus-ticket 24.28->3.98 · one-line 26.53->6.23 · De minimis 28.93->8.63 ·
// any-parcel 30.39->10.09 ("eight hundred dollars" ~32.20->11.90) ·
// no-tax 33.59->13.29 · twenty-twenty-four 36.61->16.31 ·
// 1.36-billion 38.30->18.00 ("billion" ~39.52->19.22) · poured-in
// 40.45->20.15 · flood's-height 43.19->22.89 · congressional 44.40->24.10 ·
// Temu/Shein 46.01->25.71 · six-hundred-thousand 48.37->28.07 ·
// a-day 51.02->30.72 · shortcut 54.17->33.87 · empire 57.01->36.00.
// Speech ends 59.14 part2 -> 38.84 local.
// One set (a customs hall), two framings. The law book hangs over the
// scanning arch; the pillar counter rolls to 1.36 BILLION (CBP FY2024,
// VERIFIED); the SHEIN stream joins the TEMU stream at "great rival";
// the ~600,000/day stamp is tagged CONGRESSIONAL COUNT (REPORTED, House
// Select Committee — the VO itself says "by one congressional count").

const ORANGE = '#FB7701';
const ORANGE_B = '#FF9A3D';
const RED = '#D63A2F';
const RED_B = '#F0664F';
const BG = '#0A0E17';
const TEXT = '#F2F5FA';
const MUTED = '#9AA7BD';
const EDGE = '#2C425F';
const WARM = '#F7C873';
const INK = '#23202A';
const PAPER = '#F3EDDD';
const GOLD = '#D8C58F';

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
const BOOK_GLOW_F = 187; // "one line in American law"
const BOOK_OPEN_F = 259; // "De minimis."
const BOOK_OPEN_END = 286;
const HIGHLIGHT_F = 351; // sweep across "under $800 — no duty"
const HIGHLIGHT_END = 396;
const ROLL_F = 498; // counter roll begins ("twenty twenty-four alone")
const ROLL_END = 597; // locks as "billion" lands
const TEMU_SIGN_F = 774; // "Temu and its great rival Shein"
const SHEIN_SIGN_F = 810;
const STAMP_F = 914; // "~600,000 A DAY" slams mid-"six hundred thousand…"
const PULL_F = 1016; // crane pull-up begins ("did not find a shortcut")
const PULL_END = 1158;
const OUTLINE_F = 1038; // the book-page outline draws around the hall

const BELT_Y = 730; // belt top surface (design space)
const FLOOR_Y = 880; // characters' feet line

const OFFICER: CharacterSpec = {
  ...CAST.worker,
  top: '#27435F',
  topDark: '#1D324A',
  cap: '#101E33',
  hair: '#101E33',
};

// ============================ parcels ============================
// Parcels ride a path by travelled distance — every parcel has its own
// size, speed, colour and wobble phase. Nothing tiles, nothing loops
// visibly: spawn offsets are spread over the whole cycle, the flood
// parcels are phased to first enter after frame ~590, and the SHEIN
// stream only starts pouring at frame 771, when the VO names it.

type ParcelSpec = {
  off: number;
  spd: number;
  w: number;
  h: number;
  color: string;
  seed: number;
};

const CYCLE_T = 2380; // TEMU straight path: 2200 of travel + gap
const TEMU_COLORS = ['#FB7701', '#E86A00', '#FF8A2A', '#9A7448', '#FB7701', '#C75B00'];
const temuParcels: ParcelSpec[] = Array.from({length: 24}).map((_, i) => {
  const spd = 5.6 * (0.85 + 0.3 * rnd(i * 3 + 1));
  // even parcels are on the belt from the start; odd ones are phased so
  // their first entry lands between frames 592 and ~730 (the flood)
  const off =
    i % 2 === 0
      ? (i / 2) * (CYCLE_T / 12) + rnd(i * 7) * 60
      : (((-(592 + (i - 1) * 8) * spd) % CYCLE_T) + CYCLE_T) % CYCLE_T;
  return {
    off,
    spd,
    w: 46 + rnd(i * 11) * 30,
    h: 36 + rnd(i * 13) * 22,
    color: TEMU_COLORS[i % TEMU_COLORS.length],
    seed: i * 1.37,
  };
});

const SHEIN_PATH: PathPoint[] = [
  {x: -160, y: 468},
  {x: 880, y: BELT_Y},
  {x: 2080, y: BELT_Y},
];
const sheinLen = (() => {
  let L = 0;
  for (let i = 0; i < SHEIN_PATH.length - 1; i++)
    L += Math.hypot(SHEIN_PATH[i + 1].x - SHEIN_PATH[i].x, SHEIN_PATH[i + 1].y - SHEIN_PATH[i].y);
  return L;
})();
const CYCLE_S = sheinLen + 300;
const SHEIN_COLORS = ['#D63A2F', '#C22E3E', '#E0483A', '#A82C22'];
const sheinParcels: ParcelSpec[] = Array.from({length: 15}).map((_, i) => {
  const spd = 5.3 * (0.85 + 0.3 * rnd(i * 5 + 40));
  // all SHEIN parcels enter only after the stream opens at frame 771
  const entry = 771 + i * 26 + rnd(i * 3) * 18;
  const off = (((-entry * spd) % CYCLE_S) + CYCLE_S) % CYCLE_S;
  return {
    off,
    spd,
    w: 44 + rnd(i * 17 + 9) * 28,
    h: 34 + rnd(i * 19 + 9) * 20,
    color: SHEIN_COLORS[i % SHEIN_COLORS.length],
    seed: 40 + i * 1.61,
  };
});

const ParcelBody: React.FC<{w: number; h: number; color: string}> = ({w, h, color}) => (
  <div
    style={{
      width: w,
      height: h,
      backgroundColor: color,
      borderRadius: 4,
      boxShadow: '0 4px 10px rgba(0,0,0,0.4)',
      position: 'relative',
    }}
  >
    <div style={{position: 'absolute', left: '50%', top: 0, width: Math.max(4, w * 0.13), height: '100%', marginLeft: -w * 0.065, backgroundColor: 'rgba(90,40,0,0.4)'}} />
    <div style={{position: 'absolute', top: '50%', left: 0, width: '100%', height: Math.max(3, h * 0.14), marginTop: -h * 0.07, backgroundColor: 'rgba(90,40,0,0.3)'}} />
  </div>
);

const TemuStream: React.FC<{f: number}> = ({f}) => {
  const surge = 1 + 0.22 * prog(f, 590, 710);
  return (
    <>
      {temuParcels.map((p, i) => {
        const dist = (p.off + f * p.spd * surge) % CYCLE_T;
        const x = -160 + dist;
        if (x > 2060) return null;
        const wob = Math.sin(f * 0.09 + p.seed * 3.1) * 2.2;
        const bob = Math.sin(f * 0.14 + p.seed * 2.2) * 1.5;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x - p.w / 2,
              top: BELT_Y - p.h + bob,
              transform: `rotate(${wob}deg)`,
            }}
          >
            <ParcelBody w={p.w} h={p.h} color={p.color} />
          </div>
        );
      })}
    </>
  );
};

const SheinStream: React.FC<{f: number}> = ({f}) => {
  if (f < 760) return null;
  return (
    <>
      {sheinParcels.map((p, i) => {
        const dist = (p.off + f * p.spd) % CYCLE_S;
        if (dist > sheinLen) return null;
        const pt = pointOnPath(SHEIN_PATH, dist / sheinLen);
        const wob = Math.sin(f * 0.08 + p.seed * 2.7) * 2;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: pt.x - p.w / 2,
              top: pt.y - p.h,
              transform: `rotate(${pt.angle + wob}deg)`,
            }}
          >
            <ParcelBody w={p.w} h={p.h} color={p.color} />
          </div>
        );
      })}
    </>
  );
};

// the $5 gadget — the hero parcel of the opening lines
const HeroParcel: React.FC<{f: number}> = ({f}) => {
  const x = -120 + f * 6.35;
  if (x > 2080) return null;
  const bob = Math.sin(f * 0.16) * 1.8;
  return (
    <div style={{position: 'absolute', left: x - 46, top: BELT_Y - 68 + bob, transform: `rotate(${Math.sin(f * 0.1) * 1.6}deg)`}}>
      <div style={{width: 92, height: 68, backgroundColor: ORANGE, borderRadius: 5, boxShadow: '0 6px 16px rgba(0,0,0,0.5)', position: 'relative'}}>
        <div style={{position: 'absolute', left: '50%', top: 0, width: 10, height: '100%', marginLeft: -5, backgroundColor: 'rgba(90,40,0,0.4)'}} />
        <div style={{position: 'absolute', left: 10, top: 12, backgroundColor: '#FFFFFF', borderRadius: 4, padding: '1px 9px 0', boxShadow: '0 3px 8px rgba(0,0,0,0.35)'}}>
          <span style={{fontFamily: 'Bebas Neue', fontSize: 30, color: INK}}>$5</span>
        </div>
        <div style={{position: 'absolute', right: 8, bottom: 6, fontFamily: 'Inter', fontWeight: 800, fontSize: 10, letterSpacing: 1.5, color: 'rgba(255,255,255,0.85)'}}>
          GADGET
        </div>
      </div>
    </div>
  );
};

// ============================ the law book ============================

const TextLines: React.FC<{widths: number[]; top: number; left?: number; color?: string}> = ({widths, top, left = 0, color = 'rgba(35,32,42,0.28)'}) => (
  <>
    {widths.map((w, i) => (
      <div key={i} style={{position: 'absolute', left, top: top + i * 17, width: w, height: 6, borderRadius: 3, backgroundColor: color}} />
    ))}
  </>
);

const LawBook: React.FC<{f: number}> = ({f}) => {
  const glow = prog(f, BOOK_GLOW_F, BOOK_GLOW_F + 26);
  const openP = EO(prog(f, BOOK_OPEN_F, BOOK_OPEN_END));
  const sweep = prog(f, HIGHLIGHT_F, HIGHLIGHT_END);
  return (
    <div style={{position: 'absolute', left: 890, top: 58, width: 560, height: 340}}>
      {/* lectern struts down toward the arch beam — kept clear of the
          beam's centre label */}
      <div style={{position: 'absolute', left: 36, top: 330, width: 13, height: 74, backgroundColor: '#3A2C1C'}} />
      <div style={{position: 'absolute', left: 511, top: 330, width: 13, height: 74, backgroundColor: '#3A2C1C'}} />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 10,
          boxShadow: `0 0 ${70 * glow}px rgba(251,170,40,${0.35 * glow}), 0 24px 50px rgba(0,0,0,0.55)`,
        }}
      />
      {/* open pages (revealed as the cover swings) */}
      <div style={{position: 'absolute', inset: 0, opacity: prog(f, BOOK_OPEN_F + 6, BOOK_OPEN_F + 22)}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: 280, height: 340, backgroundColor: PAPER, borderRadius: '10px 4px 4px 10px', border: '3px solid #C9BC96'}}>
          <div style={{position: 'absolute', left: 30, top: 30, fontFamily: 'Bebas Neue', fontSize: 30, letterSpacing: 3, color: INK}}>TARIFF ACT</div>
          <div style={{position: 'absolute', left: 30, top: 66, fontFamily: 'Inter', fontWeight: 700, fontSize: 14, letterSpacing: 2, color: 'rgba(35,32,42,0.55)'}}>OF 1930 · AS AMENDED</div>
          <TextLines widths={[210, 224, 196, 218, 205]} top={112} left={30} />
          <TextLines widths={[218, 200, 222, 188]} top={216} left={30} />
        </div>
        <div style={{position: 'absolute', right: 0, top: 0, width: 280, height: 340, backgroundColor: PAPER, borderRadius: '4px 10px 10px 4px', border: '3px solid #C9BC96'}}>
          <div style={{position: 'absolute', left: 28, top: 26, fontFamily: 'Bebas Neue', fontSize: 40, letterSpacing: 3, color: INK}}>SECTION 321</div>
          <TextLines widths={[216, 228, 202]} top={86} left={28} />
          {/* the operative line — highlighted as the VO states it */}
          <div style={{position: 'absolute', left: 22, top: 152, width: 240, height: 44}}>
            <div style={{position: 'absolute', left: -4, top: 4, height: 34, width: `${sweep * 100}%`, backgroundColor: 'rgba(251,170,40,0.6)', borderRadius: 3}} />
            <div style={{position: 'relative', fontFamily: 'Inter', fontWeight: 800, fontSize: 21, color: INK, whiteSpace: 'nowrap', paddingTop: 8}}>
              under $800 — no duty
            </div>
          </div>
          <TextLines widths={[224, 208, 220, 196]} top={222} left={28} />
          <div style={{position: 'absolute', right: 24, bottom: 20, width: 52, height: 52, borderRadius: '50%', border: `4px solid ${RED}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: 'rotate(-10deg)', opacity: 0.85}}>
            <span style={{fontFamily: 'Bebas Neue', fontSize: 19, color: RED}}>321</span>
          </div>
        </div>
        {/* spine shadow */}
        <div style={{position: 'absolute', left: 274, top: 0, width: 12, height: 340, background: 'linear-gradient(90deg, rgba(0,0,0,0.20), rgba(0,0,0,0.02) 60%, rgba(0,0,0,0.20))'}} />
      </div>
      {/* cover — swings open on "De minimis." */}
      {openP < 1 && (
        <div style={{position: 'absolute', left: 130, top: 0, width: 300, height: 340, perspective: 1100}}>
          <div
            style={{
              width: 300,
              height: 340,
              backgroundColor: '#5E1F1F',
              border: `4px solid ${GOLD}`,
              borderRadius: 8,
              transformOrigin: '0% 50%',
              transform: `rotateY(${-158 * openP}deg)`,
              opacity: 1 - prog(openP, 0.55, 0.8),
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 18px 40px rgba(0,0,0,0.5)',
            }}
          >
            <div style={{fontFamily: 'Bebas Neue', fontSize: 46, letterSpacing: 6, color: GOLD}}>TARIFF</div>
            <div style={{fontFamily: 'Bebas Neue', fontSize: 46, letterSpacing: 6, color: GOLD}}>ACT</div>
            <div style={{marginTop: 14, fontFamily: 'Inter', fontWeight: 700, fontSize: 15, letterSpacing: 4, color: 'rgba(216,197,143,0.75)'}}>1930</div>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================ pillar counter ============================

const PillarCounter: React.FC<{f: number}> = ({f}) => {
  const p = EO(prog(f, ROLL_F, ROLL_END));
  const val = 1.36 * p;
  const lockPulse = 1 + 0.05 * Math.sin(prog(f, ROLL_END, ROLL_END + 14) * Math.PI);
  return (
    <div style={{position: 'absolute', left: 96, top: 130, width: 240}}>
      {/* pillar */}
      <div style={{position: 'absolute', left: 0, top: 0, width: 240, height: 750, background: 'linear-gradient(90deg, #1A2639 0%, #24344E 50%, #182437 100%)', border: '3px solid #31435F', borderRadius: 8}} />
      <div style={{position: 'absolute', left: -12, top: -16, width: 264, height: 26, backgroundColor: '#2C425F', borderRadius: 5}} />
      {[210, 470, 640].map((y) => (
        <div key={y} style={{position: 'absolute', left: 14, right: 14, top: y, height: 3, backgroundColor: 'rgba(255,255,255,0.07)'}} />
      ))}
      {/* the counter plate */}
      <div
        style={{
          position: 'absolute',
          left: 18,
          top: 108,
          width: 204,
          backgroundColor: '#0B1220',
          border: `3px solid ${p >= 1 ? ORANGE : EDGE}`,
          borderRadius: 10,
          padding: '12px 0 10px',
          textAlign: 'center',
          transform: `scale(${lockPulse})`,
          boxShadow: p >= 1 ? '0 0 30px rgba(251,119,1,0.35)' : '0 10px 24px rgba(0,0,0,0.45)',
        }}
      >
        <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 14, letterSpacing: 3, color: MUTED}}>PARCELS · 2024</div>
        <div style={{fontFamily: 'Bebas Neue', fontSize: 62, lineHeight: 1.05, color: p >= 1 ? ORANGE_B : TEXT}}>{val.toFixed(2)}</div>
        <div style={{fontFamily: 'Bebas Neue', fontSize: 21, letterSpacing: 6, color: p >= 1 ? ORANGE_B : MUTED}}>BILLION</div>
      </div>
    </div>
  );
};

// ============================ signs & stamp ============================

const HangSign: React.FC<{f: number; at: number; x: number; y: number; w: number; label: string; color: string; colorB: string}> = ({f, at, x, y, w, label, color, colorB}) => {
  const on = prog(f, at, at + 12);
  return (
    <div style={{position: 'absolute', left: x, top: y - 66, width: w}}>
      <div style={{position: 'absolute', left: 26, top: 0, width: 4, height: 66, backgroundColor: '#31435F'}} />
      <div style={{position: 'absolute', right: 26, top: 0, width: 4, height: 66, backgroundColor: '#31435F'}} />
      <div
        style={{
          position: 'absolute',
          top: 66,
          width: w,
          height: 64,
          borderRadius: 9,
          backgroundColor: on > 0 ? color : '#2A2430',
          border: `3px solid ${on > 0 ? colorB : '#3D4457'}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: 0.55 + 0.45 * on,
          boxShadow: on > 0 ? `0 0 ${34 * on}px ${color}66` : 'none',
        }}
      >
        <span style={{fontFamily: 'Bebas Neue', fontSize: 38, letterSpacing: 6, color: on > 0 ? '#FFFFFF' : MUTED}}>{label}</span>
      </div>
    </div>
  );
};

const DayStamp: React.FC<{f: number}> = ({f}) => {
  const p = prog(f, STAMP_F, STAMP_F + 6);
  if (p <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: 800,
        top: 520,
        transform: `rotate(-7deg) scale(${lerp(1.8, 1, EO(p))})`,
        opacity: Math.min(1, p * 3),
        border: `5px solid ${ORANGE}`,
        borderRadius: 10,
        padding: '10px 26px 8px',
        backgroundColor: 'rgba(24,12,2,0.72)',
        boxShadow: '0 14px 34px rgba(0,0,0,0.55)',
        textAlign: 'center',
      }}
    >
      <div style={{fontFamily: 'Bebas Neue', fontSize: 54, letterSpacing: 3, color: ORANGE_B, whiteSpace: 'nowrap'}}>~600,000 A DAY</div>
      <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 15, letterSpacing: 3.5, color: TEXT, marginTop: 2}}>TOGETHER · CONGRESSIONAL COUNT</div>
    </div>
  );
};

// ============================ officers ============================

const STAMP_TIMES = [238, 388, 538, 688, 838, 988, 1138];
const stampEnv = (fr: number) => {
  let v = 0;
  for (const T of STAMP_TIMES) {
    if (fr >= T - 16 && fr < T - 3) v = Math.max(v, (fr - (T - 16)) / 13);
    else if (fr >= T - 3 && fr < T + 5) v = Math.max(v, 1 - (fr - (T - 3)) / 8);
  }
  return v;
};

const StamperOfficer: React.FC<{f: number}> = ({f}) => {
  const track: TrackSegment[] = [
    {start: 0, end: 1182, pose: (fr) => raiseArmPose(stampEnv(fr)), blendIn: 0, blendOut: 0},
  ];
  return (
    <div style={{position: 'absolute', left: 1408, top: FLOOR_Y - 440}}>
      <CharacterRig spec={OFFICER} pose={evalTrack(track, f, 2)} height={440} flip />
    </div>
  );
};

const CounterOfficer: React.FC<{f: number}> = ({f}) => {
  const track: TrackSegment[] = [
    {start: 492, end: 602, pose: () => pointPose(0.85), blendIn: 8, blendOut: 8},
    {start: 592, end: 656, pose: () => reactPose('surprised', 0.9), blendIn: 5, blendOut: 8},
    {start: 690, end: 1182, pose: () => reactPose('worried', 0.75), blendIn: 24, blendOut: 0},
  ];
  return (
    <div style={{position: 'absolute', left: 392, top: FLOOR_Y - 435}}>
      <CharacterRig spec={CAST.shopper} pose={evalTrack(track, f, 5)} height={435} flip />
    </div>
  );
};

const WalkerOfficer: React.FC<{f: number}> = ({f}) => {
  let x: number;
  let flip = false;
  if (f < 560) x = 60 + 2.57 * f;
  else if (f < 576) x = 1500;
  else if (f < 1136) {
    x = 1500 - 2.57 * (f - 576);
    flip = true;
  } else x = 60;
  if (f >= 1144) flip = false;
  const moving = (f < 560) || (f >= 576 && f < 1136);
  const track: TrackSegment[] = [
    {start: 0, end: 1182, pose: walk({freq: 0.149, stride: 0.85, phase: 1}), blendIn: 0, blendOut: 0},
  ];
  const pose = moving ? evalTrack(track, f, 8) : evalTrack([], f, 8);
  return (
    <div style={{position: 'absolute', left: x, top: FLOOR_Y - 420, opacity: 0.96}}>
      <CharacterRig spec={OFFICER} pose={pose} height={420} flip={flip} />
    </div>
  );
};

// ============================ the hall ============================

const Belt: React.FC<{f: number}> = ({f}) => {
  const off = (f * 5.6) % 46;
  return (
    <div style={{position: 'absolute', left: -140, top: BELT_Y, width: 2200, height: 52}}>
      <div style={{position: 'absolute', inset: 0, backgroundColor: '#1A2438', border: '3px solid #2C425F', borderRadius: 8, overflow: 'hidden'}}>
        {Array.from({length: 50}).map((_, i) => (
          <div key={i} style={{position: 'absolute', left: i * 46 + off - 46, top: 0, width: 3, height: '100%', backgroundColor: 'rgba(255,255,255,0.10)'}} />
        ))}
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 6, backgroundColor: '#31435F'}} />
      </div>
      {[0.05, 0.32, 0.58, 0.84].map((p, i) => (
        <div key={i} style={{position: 'absolute', left: 2200 * p, top: 52, width: 14, height: 48, backgroundColor: '#141C2E'}} />
      ))}
    </div>
  );
};

const Ramp: React.FC<{f: number}> = ({f}) => {
  const angle = (Math.atan2(BELT_Y - 468, 880 - -160) * 180) / Math.PI;
  const len = Math.hypot(880 - -160, BELT_Y - 468);
  const off = (f * 5.3) % 46;
  return (
    <div style={{position: 'absolute', left: -160, top: 468, width: len, height: 46, transform: `rotate(${angle}deg)`, transformOrigin: '0 0'}}>
      <div style={{position: 'absolute', inset: 0, backgroundColor: '#241A20', border: '3px solid #4A2C33', borderRadius: 8, overflow: 'hidden'}}>
        {Array.from({length: 26}).map((_, i) => (
          <div key={i} style={{position: 'absolute', left: i * 46 + off - 46, top: 0, width: 3, height: '100%', backgroundColor: 'rgba(255,255,255,0.09)'}} />
        ))}
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 6, backgroundColor: '#5A3540'}} />
      </div>
    </div>
  );
};

const Arch: React.FC<{f: number}> = ({f}) => {
  const heroIn = f >= 172 && f <= 226;
  const sweepY = heroIn ? ((f - 172) % 18) / 18 : 0;
  const laneLit = prog(f, BOOK_OPEN_F, BOOK_OPEN_F + 18);
  return (
    <div>
      {/* posts */}
      <div style={{position: 'absolute', left: 1086, top: 452, width: 26, height: BELT_Y - 452, backgroundColor: '#31435F', borderRadius: 4}} />
      <div style={{position: 'absolute', left: 1254, top: 452, width: 26, height: BELT_Y - 452, backgroundColor: '#31435F', borderRadius: 4}} />
      {/* beam */}
      <div style={{position: 'absolute', left: 1060, top: 420, width: 246, height: 34, backgroundColor: '#22334F', border: `3px solid ${laneLit > 0 ? ORANGE : EDGE}`, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: laneLit > 0 ? '0 0 22px rgba(251,119,1,0.35)' : 'none'}}>
        <span style={{fontFamily: 'Bebas Neue', fontSize: 19, letterSpacing: 4, color: laneLit > 0 ? ORANGE_B : MUTED}}>SECTION 321 LANE</span>
      </div>
      {/* scan plane while the gadget passes */}
      {heroIn && (
        <div style={{position: 'absolute', left: 1112, top: 454, width: 142, height: BELT_Y - 454, background: 'linear-gradient(180deg, rgba(251,170,40,0.20), rgba(251,170,40,0.03))'}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: `${sweepY * 92}%`, height: 5, backgroundColor: ORANGE_B, boxShadow: '0 0 14px rgba(255,154,61,0.8)'}} />
        </div>
      )}
    </div>
  );
};

const Hall: React.FC<{f: number}> = ({f}) => (
  <div style={{position: 'absolute', left: 134, top: 76, width: 1920, height: 1080}}>
    {/* wall */}
    <div style={{position: 'absolute', left: -140, top: -80, width: 2200, height: 850, background: 'linear-gradient(180deg, #0D1524 0%, #101A2E 70%, #0C1322 100%)'}} />
    <GlowWindow x={1460} y={96} w={300} h={190} lit f={f} seed={18} />
    {/* floor */}
    <div style={{position: 'absolute', left: -140, top: 770, width: 2200, height: 390, backgroundColor: '#151009'}}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{position: 'absolute', left: 0, right: 0, top: 58 + i * 92, height: 3, backgroundColor: 'rgba(0,0,0,0.45)'}} />
      ))}
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 5, backgroundColor: 'rgba(247,200,115,0.10)'}} />
    </div>
    <PillarCounter f={f} />
    <Ramp f={f} />
    <HangSign f={f} at={SHEIN_SIGN_F} x={560} y={96} w={290} label="SHEIN" color={RED} colorB={RED_B} />
    <Belt f={f} />
    <SheinStream f={f} />
    <TemuStream f={f} />
    <HeroParcel f={f} />
    <Arch f={f} />
    <LawBook f={f} />
    <HangSign f={f} at={TEMU_SIGN_F} x={120} y={470} w={310} label="TEMU" color={ORANGE} colorB={ORANGE_B} />
    <DayStamp f={f} />
    <CounterOfficer f={f} />
    <StamperOfficer f={f} />
    <WalkerOfficer f={f} />
  </div>
);

// wall dressing that lives in the parallax planes (plane-space coords)
const WallDressing: React.FC<{f: number; dark?: boolean}> = ({f, dark}) => (
  <AbsoluteFill>
    <div style={{position: 'absolute', left: -160, top: -140, width: 2240, height: 1360, background: dark ? 'linear-gradient(180deg, #070B14 0%, #0A1120 100%)' : 'linear-gradient(180deg, #0A111F 0%, #0C1526 100%)'}} />
    <FlickerLight x={330} y={170} r={300} f={f} seed={4} intensity={0.32} />
    <FlickerLight x={1760} y={150} r={320} f={f} seed={13} intensity={0.3} />
    {[330, 1760].map((lx, i) => (
      <div key={i} style={{position: 'absolute', left: lx - 34, top: 58, width: 68, height: 26, backgroundColor: '#1B2942', borderRadius: 6, border: '2px solid #2C425F'}} />
    ))}
  </AbsoluteFill>
);

// ============================ SHOT A — the hall, wide ============================

const ShotA: React.FC<{g: number}> = ({g}) => (
  <Camera25D
    keys={[
      {frame: 0, x: 0, y: 0, zoom: 1.04},
      {frame: 300, x: 30, y: -3, zoom: 1.06, ease: 'io'},
      {frame: 520, x: 60, y: -6, zoom: 1.09, ease: 'io'},
    ]}
  >
    <Plane depth={0.35}>
      <WallDressing f={g} />
    </Plane>
    <Plane depth={1}>
      <Hall f={g} />
    </Plane>
  </Camera25D>
);

// ============================ SHOT B — counter, streams, the reveal ========

const BookOutline: React.FC<{g: number}> = ({g}) => {
  const draw = EIO(prog(g, OUTLINE_F, OUTLINE_F + 114));
  const labelIn = prog(g, 1100, 1150);
  if (draw <= 0) return null;
  return (
    <>
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, transparent 52%, rgba(2,3,6,0.55) 100%)', opacity: draw}} />
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
        <path
          d="M118 96 C 420 60, 700 84, 958 138 C 1216 84, 1500 60, 1802 96 L 1802 952 C 1500 916, 1216 940, 958 992 C 700 940, 420 916, 118 952 Z"
          fill="rgba(243,237,221,0.05)"
          stroke={GOLD}
          strokeWidth="5"
          pathLength={100}
          strokeDasharray={100}
          strokeDashoffset={100 * (1 - draw)}
        />
        <line x1="958" y1="138" x2="958" y2="992" stroke={GOLD} strokeWidth="3" opacity={0.55 * draw} />
      </svg>
    </>
  );
};

const ShotB: React.FC<{g: number}> = ({g}) => (
  <>
    {/* the page itself fades in behind the hall for the reveal */}
    <div
      style={{
        position: 'absolute',
        left: 96,
        top: 52,
        width: 1728,
        height: 976,
        backgroundColor: PAPER,
        borderRadius: 14,
        opacity: 0.10 * EIO(prog(g, OUTLINE_F, OUTLINE_F + 114)),
      }}
    />
    <Camera25D
      keys={[
        {frame: 504, x: -530, y: -70, zoom: 1.22},
        {frame: 1016, x: -470, y: -58, zoom: 1.27, ease: 'io'},
        {frame: 1158, x: 0, y: 0, zoom: 0.9, ease: 'io'},
        {frame: 1182, x: 0, y: 0, zoom: 0.9},
      ]}
    >
      <Plane depth={0.35}>
        <WallDressing f={g} dark />
      </Plane>
      <Plane depth={1}>
        <Hall f={g} />
      </Plane>
    </Camera25D>
    <BookOutline g={g} />
  </>
);

// ============================ captions ============================
// Phrase windows from the measured phrase map (slice-relative seconds).

type Cap = {from: number; to: number; segs: Array<[string, boolean]>};
const CAPS: Cap[] = [
  {from: 0.02, to: 3.62, segs: [['A ', false], ['five dollar gadget', true], [' could travel ten thousand kilometres', false]]},
  {from: 3.98, to: 5.84, segs: [['and arrive ', false], ['cheaper than a bus ticket', true], ['…', false]]},
  {from: 6.23, to: 8.18, segs: [['because of ', false], ['one line in American law', true], ['.', false]]},
  {from: 8.63, to: 9.49, segs: [['De minimis', true], ['.', false]]},
  {from: 10.09, to: 12.93, segs: [['Any parcel worth less than ', false], ['eight hundred dollars', true]]},
  {from: 13.29, to: 15.69, segs: [['entered the United States with ', false], ['no tax at all', true], ['.', false]]},
  {from: 16.31, to: 17.64, segs: [['In ', false], ['twenty twenty-four', true], [' alone,', false]]},
  {from: 18.0, to: 19.87, segs: [['more than ', false], ['one point three six billion', true]]},
  {from: 20.15, to: 22.17, segs: [['of those parcels ', false], ['poured in', true], ['.', false]]},
  {from: 22.89, to: 23.77, segs: [["At the flood's height,", false]]},
  {from: 24.1, to: 25.23, segs: [['by one ', false], ['congressional count', true], [',', false]]},
  {from: 25.71, to: 27.75, segs: [['Temu', true], [' and its great rival ', false], ['Shein', true]]},
  {from: 28.07, to: 30.5, segs: [['were together sending some ', false], ['six hundred thousand', true]]},
  {from: 30.72, to: 33.11, segs: [['parcels ', false], ['a day', true], [' into America.', false]]},
  {from: 33.87, to: 35.53, segs: [['Temu ', false], ['did not find a shortcut', true], ['.', false]]},
  {from: 36.0, to: 38.82, segs: [['It built its ', false], ['entire empire', true], [' inside one.', false]]},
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

export const TEMU_S6_FRAMES = 1182;

export const TemuScene6: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const shots: ShotDef[] = [
    {from: 0, to: 520, fadeIn: 0, fadeOut: 16, render: (_local, g) => <ShotA g={g} />},
    {from: 504, to: 1182, fadeIn: 16, fadeOut: 0, render: (_local, g) => <ShotB g={g} />},
  ];
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <ShotList shots={shots} />
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,0.42) 100%)', pointerEvents: 'none'}} />
      <Captions t={t} />
    </AbsoluteFill>
  );
};
