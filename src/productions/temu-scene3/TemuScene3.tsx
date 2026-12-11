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
  pointOnPath,
  raiseArmPose,
  reactPose,
  walk,
  TrackSegment,
} from '../../animation-system';

// TEMU — SCENE 3 (Ch1 beats 4-5, "Shop Together, Pay Less"). 1012 frames
// @30fps = 33.73s, timed to the MEASURED speech onsets in vo_parts/part1.mp3
// (silencedetect -35dB, d=0.18). Scene 3 = part1 29.90 -> 63.63. Built on
// the animation system: rig characters (Huang x2, four neighbours, exchange
// audience), a Camera25D per shot, ShotList choreography with overlaps.
// Three shots: A the street of shops (the name lands) -> B the group-buy
// phone (neighbours join, price falls like a stone) -> C the Nasdaq bell
// and the buyers chart that overtakes Alibaba. All art is our recreation.

const ORANGE = '#FB7701';
const ORANGE_B = '#FF9A3D';
const PDD_RED = '#E02E24';
const BG = '#0A0E17';
const PANEL = '#131C30';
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

// ============================ SHOT A — the street of shops ============================
// local t in seconds (shot starts at film 0)

const ShopA: React.FC<{w: number; sign: string; lit: number; shutter: number}> = ({w, sign, lit, shutter}) => (
  <div style={{position: 'relative', width: w, height: '100%'}}>
    <div style={{position: 'absolute', inset: 0, backgroundColor: '#141D31', border: `3px solid ${EDGE}`, borderBottom: 'none'}} />
    {/* sign */}
    <div
      style={{
        position: 'absolute',
        left: 18,
        top: 16,
        right: 18,
        padding: '8px 0',
        textAlign: 'center',
        backgroundColor: '#0E1626',
        border: `2px solid ${EDGE}`,
        borderRadius: 6,
        fontFamily: 'Inter',
        fontWeight: 700,
        fontSize: 19,
        letterSpacing: 3,
        color: TEXT,
        opacity: 0.35 + 0.65 * lit,
      }}
    >
      {sign}
    </div>
    {/* shutter slats over the lower part */}
    <div style={{position: 'absolute', left: 14, right: 14, top: '46%', bottom: 0, overflow: 'hidden', opacity: shutter}}>
      {Array.from({length: 9}).map((_, i) => (
        <div key={i} style={{height: 12, marginBottom: 5, backgroundColor: '#26395C', borderRadius: 3}} />
      ))}
    </div>
    {/* dark window above the shutter */}
    <div style={{position: 'absolute', left: 14, right: 14, top: '30%', height: '14%', backgroundColor: '#0C1424', borderRadius: 4}} />
  </div>
);

const ShotA: React.FC<{local: number}> = ({local}) => {
  const f = local;
  const t = f / 30;
  // sign drop for the big shop: lowered in at "Pinduoduo" (6.26 -> 6.66),
  // invisible before that so the reveal lands; swings after landing
  const dropP = EO(prog(t, 6.26, 6.66));
  const swing = t > 6.66 ? 3.4 * Math.sin((t - 6.66) * 7) * Math.exp(-(t - 6.66) * 1.7) : 0;
  const signY = -215 * (1 - dropP);
  const signOp = dropP <= 0 ? 0 : Math.min(1, dropP * 2.5);
  const winLit = EO(prog(t, 6.9, 7.3));
  const flick1 = t > 1.81 && t < 2.15 ? 0.55 + 0.45 * Math.sin((t - 1.81) * 60) : 0;
  const flick2 = t > 2.31 && t < 2.65 ? 0.55 + 0.45 * Math.sin((t - 2.31) * 60) : 0;

  const huangTrack: TrackSegment[] = [
    {
      start: 158,
      end: 215,
      pose: (fr) =>
        raiseArmPose(
          Math.min(EO(prog(fr, 158, 176)), 1 - EO(prog(fr, 198, 215)))
        ),
      blendIn: 2,
      blendOut: 2,
    },
    {
      start: 40,
      end: 90,
      pose: (fr) => ({headTurn: 0.4 * Math.sin(prog(fr, 40, 90) * Math.PI)}),
      blendIn: 4,
      blendOut: 4,
    },
  ];
  const pose = evalTrack(huangTrack, f, 3);

  return (
    <Camera25D
      keys={[
        {frame: 0, x: 0, y: 0, zoom: 1},
        {frame: 262, x: 40, y: 10, zoom: 1.07, ease: 'io'},
      ]}
    >
      <Plane depth={0.35}>
        <AbsoluteFill>
          <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #0A0E17 0%, #101A2E 52%, #33241C 82%, #453023 100%)'}} />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} style={{position: 'absolute', left: 40 + i * 340, top: 430 - (i % 3) * 34, width: 200, height: 450, backgroundColor: '#0D1524', opacity: 0.8}}>
              <div style={{position: 'absolute', left: 78, top: -48, width: 26, height: 48, backgroundColor: '#0D1524'}} />
              {/* lit windows in the far towers — two of them breathe (upgrade) */}
              {[0, 1, 2, 3, 4, 5].map((w) => {
                const flick = (i * 6 + w) % 9 === 4 ? 0.55 + 0.45 * Math.sin(t * 2.2 + i * 2 + w) : 1;
                return (
                  <div
                    key={w}
                    style={{
                      position: 'absolute',
                      left: 28 + (w % 2) * 84,
                      top: 40 + Math.floor(w / 2) * 92,
                      width: 34,
                      height: 44,
                      backgroundColor: (i + w) % 3 === 0 ? '#0A1220' : WARM,
                      opacity: ((i + w) % 3 === 0 ? 0.3 : 0.34) * flick,
                      borderRadius: 2,
                    }}
                  />
                );
              })}
            </div>
          ))}
        </AbsoluteFill>
      </Plane>
      <Plane depth={0.65}>
        <AbsoluteFill>
          {/* string lanterns swaying over the street (upgrade pass) */}
          <div style={{position: 'absolute', left: 0, top: 0, transform: `rotate(${Math.sin(t * 0.7) * 0.5}deg)`, transformOrigin: '0 0'}}>
            <svg width="1560" height="360" style={{position: 'absolute', left: 30, top: 196}}>
              <path d="M10 20 Q780 190 1550 6" fill="none" stroke="#3D5A80" strokeWidth="3" />
              {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
                const q = (i + 0.5) / 9;
                const bx = (1 - q) * (1 - q) * 10 + 2 * (1 - q) * q * 780 + q * q * 1550;
                const by = (1 - q) * (1 - q) * 20 + 2 * (1 - q) * q * 190 + q * q * 6;
                const glow = 0.7 + 0.3 * Math.sin(t * 3 + i * 1.3);
                return (
                  <g key={i}>
                    <line x1={bx} y1={by} x2={bx} y2={by + 14} stroke="#3D5A80" strokeWidth="3" />
                    <circle cx={bx} cy={by + 26} r="11" fill={i % 3 === 1 ? ORANGE_B : WARM} opacity={glow} />
                    <circle cx={bx} cy={by + 26} r="20" fill={i % 3 === 1 ? ORANGE_B : WARM} opacity={0.13 * glow} />
                  </g>
                );
              })}
            </svg>
          </div>
          {/* shop 1 + 2 (the two he already built — shuttered, dim) */}
          <div style={{position: 'absolute', left: 96, top: 470, width: 300, height: 410}}>
            <ShopA w={300} sign="SHOP · No. 1" lit={flick1} shutter={0.9} />
          </div>
          <div style={{position: 'absolute', left: 436, top: 440, width: 300, height: 440}}>
            <ShopA w={300} sign="SHOP · No. 2" lit={flick2} shutter={0.9} />
          </div>
          {/* shop 3 — the big one, dark until named */}
          <div style={{position: 'absolute', left: 790, top: 330, width: 610, height: 550}}>
            <div style={{position: 'absolute', inset: 0, backgroundColor: '#16203A', border: `3px solid ${EDGE}`, borderBottom: 'none'}} />
            <div
              style={{
                position: 'absolute',
                left: 36,
                top: 210,
                width: 250,
                height: 220,
                borderRadius: 6,
                border: '3px solid #0E1626',
                backgroundColor: winLit > 0.03 ? WARM : '#101A2E',
                boxShadow: winLit > 0.03 ? `0 0 ${38 * winLit}px ${10 * winLit}px rgba(247,200,115,0.4)` : 'none',
              }}
            />
            <div style={{position: 'absolute', right: 44, top: 190, width: 130, height: 360, backgroundColor: '#0C1424', borderRadius: '8px 8px 0 0'}} />
            {/* hanging sign, drops at "Pinduoduo" */}
            <div style={{position: 'absolute', left: 55, top: 58, width: 500, height: 130, transform: `translateY(${signY}px)`, opacity: signOp}}>
              <div style={{position: 'absolute', left: 60, top: -58, width: 4, height: 58, backgroundColor: '#3D5A80'}} />
              <div style={{position: 'absolute', right: 60, top: -58, width: 4, height: 58, backgroundColor: '#3D5A80'}} />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  backgroundColor: '#0E1626',
                  border: `3px solid ${ORANGE}`,
                  borderRadius: 10,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transform: `rotate(${swing}deg)`,
                  transformOrigin: '50% -58px',
                  boxShadow: '0 18px 40px rgba(0,0,0,0.5)',
                }}
              >
                <span style={{fontFamily: 'Bebas Neue', fontSize: 76, letterSpacing: 10, color: ORANGE_B}}>PINDUODUO</span>
              </div>
            </div>
          </div>
        </AbsoluteFill>
      </Plane>
      <Plane depth={1}>
        <AbsoluteFill>
          <div style={{position: 'absolute', left: 0, right: 0, top: 880, bottom: 0, backgroundColor: '#11182A'}}>
            <div style={{height: 5, backgroundColor: EDGE}} />
          </div>
          {/* a neighbour crosses the street on foot while the shops are named */}
          {(() => {
            const walkP = prog(t, 2.8, 7.8);
            const fade = prog(t, 2.8, 3.1) * (1 - prog(t, 7.5, 8.1));
            if (walkP <= 0 || fade <= 0) return null;
            const track: TrackSegment[] = [
              {start: 0, end: 400, pose: walk({freq: 0.42, phase: 1}), blendIn: 0, blendOut: 0},
            ];
            const p = evalTrack(track, f, 7);
            return (
              <div style={{position: 'absolute', left: lerp(-180, 1360, EIO(walkP)), top: 722, opacity: fade * 0.92}}>
                <CharacterRig spec={CAST.worker} pose={p} detail="low" height={168} />
              </div>
            );
          })()}
          {/* crate he stands on */}
          <div style={{position: 'absolute', left: 1470, top: 806, width: 120, height: 74, backgroundColor: '#4A3626', border: '3px solid #2E2015', borderRadius: 4}} />
          <div style={{position: 'absolute', left: 1440, top: 492}}>
            <CharacterRig spec={CAST.huangYoung} pose={pose} height={388} />
          </div>
        </AbsoluteFill>
      </Plane>
      {/* foreground plane: a street lamp and stacked crates pass closest to camera */}
      <Plane depth={1.3}>
        <AbsoluteFill>
          <div style={{position: 'absolute', left: 1762, top: 520, width: 14, height: 560, backgroundColor: '#0A0F1A'}} />
          <div style={{position: 'absolute', left: 1722, top: 486, width: 94, height: 40, borderRadius: 12, backgroundColor: '#0A0F1A'}} />
          <div
            style={{
              position: 'absolute',
              left: 1740,
              top: 494,
              width: 58,
              height: 24,
              borderRadius: 10,
              backgroundColor: WARM,
              opacity: 0.75 + 0.25 * Math.sin(t * 2.4 + 1),
              boxShadow: `0 0 ${30 + 8 * Math.sin(t * 2.4)}px 12px rgba(247,200,115,0.30)`,
            }}
          />
          <div style={{position: 'absolute', left: 40, top: 986, width: 150, height: 94, backgroundColor: '#0A0F1A', borderRadius: 5}} />
          <div style={{position: 'absolute', left: 66, top: 906, width: 118, height: 80, backgroundColor: '#0C1322', borderRadius: 5}} />
        </AbsoluteFill>
      </Plane>
    </Camera25D>
  );
};

// ============================ SHOT B — the group-buy phone ============================
// shot-local frames; shot starts at film 224 (7.47s). All times below are
// FILM seconds — converted with (sec - 7.4667) * 30 inside.

const B0 = 7.4667; // film-second where shot B local frame 0 sits
const bf = (filmSec: number) => (filmSec - B0) * 30;

interface Join {
  land: number; // film second the avatar lands in its slot
  fromX: number;
  fromY: number;
  slot: number; // 1..4 (slot 0 is YOU)
  color: string;
  spec: (typeof CAST)[keyof typeof CAST];
  houseX: number;
}

const JOINS: Join[] = [
  {land: 8.2, fromX: 345, fromY: 900, slot: 1, color: '#7A4A63', spec: CAST.shopper, houseX: 260},
  {land: 10.26, fromX: 1095, fromY: 900, slot: 2, color: '#2E4057', spec: CAST.worker, houseX: 1010},
  {land: 10.9, fromX: 1555, fromY: 900, slot: 3, color: '#8A5A2B', spec: CAST.seller, houseX: 1470},
  {land: 12.17, fromX: 1775, fromY: 900, slot: 4, color: '#3D6B4F', spec: CAST.shopper, houseX: 1690},
];
const PRICE_STEPS: Array<{at: number; price: number}> = [
  {at: 0, price: 30},
  {at: 8.2, price: 25},
  {at: 10.26, price: 21},
  {at: 10.9, price: 18},
  {at: 12.17, price: 15},
];
// Team slots in FRAME coordinates — the phone screen below is built on a
// fixed absolute layout so these are exact: phone (460,60) + screen (18,40)
// + card x 36 + slot centres (89 + i*70, 647 phone-local).
const SLOT_X = [549, 619, 689, 759, 829];
const SLOT_Y = 707;

const AvatarBubble: React.FC<{x: number; y: number; r: number; color: string; scale?: number}> = ({x, y, r, color, scale = 1}) => (
  <div
    style={{
      position: 'absolute',
      left: x - r,
      top: y - r,
      width: r * 2,
      height: r * 2,
      borderRadius: '50%',
      backgroundColor: color,
      border: '3px solid rgba(255,255,255,0.75)',
      transform: `scale(${scale})`,
      overflow: 'hidden',
    }}
  >
    <div style={{position: 'absolute', left: '50%', top: '26%', width: r * 0.52, height: r * 0.52, marginLeft: -r * 0.26, borderRadius: '50%', backgroundColor: '#E8B48C'}} />
    <div style={{position: 'absolute', left: '50%', bottom: -r * 0.28, width: r * 1.05, height: r * 0.62, marginLeft: -r * 0.52, borderRadius: '50%', backgroundColor: 'rgba(0,0,0,0.22)'}} />
  </div>
);

const ShotB: React.FC<{local: number}> = ({local}) => {
  const t = B0 + local / 30; // film seconds
  const phoneIn = EO(prog(t, 7.6, 8.7));
  const phoneOut = prog(t, 16.6, 17.55);
  const phoneScale = lerp(0.82, 1, phoneIn) * lerp(1, 0.5, phoneOut);
  const phoneY = lerp(46, 0, phoneIn) + phoneOut * -30;
  const phoneOpacity = 1 - phoneOut;

  // price: steps down with joins, then falls like a stone
  let price = 30;
  for (const s of PRICE_STEPS) if (t >= s.at) price = s.price;
  const fallP = prog(t, 13.61, 14.3);
  const fallY = fallP <= 0 ? 0 : fallP < 0.82 ? 118 * Easing.in(Easing.quad)(fallP / 0.82) : 118 - 22 * Math.sin(((fallP - 0.82) / 0.18) * Math.PI);
  const landed = t >= 14.32;
  if (landed) price = 9.9;
  const chipPulse = PRICE_STEPS.reduce((acc, s) => {
    const p = prog(t, s.at, s.at + 0.22);
    return p > 0 && p < 1 ? 1 + 0.14 * Math.sin(p * Math.PI) : acc;
  }, 1);
  // after the stone lands, the price breathes once on "about a dollar forty"
  // (keeps the held beat alive — measured near-freeze without it)
  const landedPulse = landed ? 1 + 0.07 * Math.sin(prog(t, 14.9, 16.35) * Math.PI) : 1;
  const chipScale = chipPulse * landedPulse;

  const teamCount = 1 + JOINS.filter((j) => t >= j.land).length;

  // slow push-in across the whole shot — the camera is never still here
  // (without it, the beats between joins measured as near-freezes)
  const camPush = lerp(1, 1.055, EO(prog(t, 7.47, 17.57)));

  return (
    <AbsoluteFill style={{transform: `scale(${camPush})`, transformOrigin: '50% 40%'}}>
      {/* neighbourhood backdrop */}
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #0B1120 0%, #14202F 60%, #241B12 100%)', opacity: phoneOpacity}} />
      {/* night sky life: twinkling stars and a hazy moon (upgrade pass) */}
      <div style={{position: 'absolute', inset: 0, opacity: phoneOpacity}}>
        {Array.from({length: 26}).map((_, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 60 + rnd(i * 3 + 1) * 1780,
              top: 30 + rnd(i * 7 + 2) * 300,
              width: 4,
              height: 4,
              borderRadius: '50%',
              backgroundColor: '#DCE6F2',
              opacity: 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2 + i * 1.7)),
            }}
          />
        ))}
        <div style={{position: 'absolute', left: 1630, top: 84, width: 62, height: 62, borderRadius: '50%', backgroundColor: '#E8EDF5', opacity: 0.85, boxShadow: '0 0 44px 14px rgba(220,230,245,0.20)'}} />
      </div>
      {[40, 260, 1010, 1240, 1470, 1690].map((hx, i) => {
        const joined = JOINS.find((j) => j.houseX === hx);
        const lit = joined ? EO(prog(t, joined.land - 0.4, joined.land + 0.4)) : i % 2 ? 0.3 : 0.12;
        return (
          <div key={i} style={{position: 'absolute', left: hx, top: 640, width: 190, height: 300, opacity: phoneOpacity}}>
            <div style={{position: 'absolute', left: 8, top: 34, width: 174, height: 266, backgroundColor: '#131D31', border: '3px solid #22334F'}} />
            <div style={{position: 'absolute', left: 0, top: 0, width: 190, height: 44, backgroundColor: '#0C1424', clipPath: 'polygon(50% 0, 100% 100%, 0 100%)'}} />
            <div style={{position: 'absolute', left: 66, top: 120, width: 58, height: 74, backgroundColor: lit > 0.05 ? WARM : '#0E1626', opacity: 0.3 + 0.7 * lit, borderRadius: 3}} />
            <div style={{position: 'absolute', left: 70, top: 226, width: 50, height: 74, backgroundColor: '#0A0F1A'}} />
            {/* chimney smoke drifts from two rooftops */}
            {(i === 1 || i === 4) &&
              [0, 1, 2].map((k) => {
                const ph = (t * 0.22 + k * 0.33 + i * 0.1) % 1;
                return (
                  <div
                    key={k}
                    style={{
                      position: 'absolute',
                      left: 138 + ph * 22,
                      top: -14 - ph * 58,
                      width: 18 + ph * 26,
                      height: 18 + ph * 26,
                      borderRadius: '50%',
                      backgroundColor: '#5A6E8C',
                      opacity: 0.17 * (1 - ph),
                    }}
                  />
                );
              })}
          </div>
        );
      })}
      {/* neighbours (rigs, low detail) standing in their doorways; they cheer as their avatar flies */}
      {JOINS.map((j, i) => {
        const waveP = Math.min(EO(prog(t, j.land - 0.85, j.land - 0.55)), 1 - EO(prog(t, j.land + 0.7, j.land + 1.15)));
        const track: TrackSegment[] = [
          {start: 0, end: 400, pose: () => raiseArmPose(waveP), blendIn: 0, blendOut: 0},
          {start: 0, end: 400, pose: () => reactPose('pleased', waveP), blendIn: 0, blendOut: 0},
        ];
        const pose = evalTrack(track, Math.round(bf(t)), i + 1);
        return (
          <div key={i} style={{position: 'absolute', left: j.houseX + 62, top: 940 - 128, opacity: phoneOpacity}}>
            <CharacterRig spec={j.spec} pose={pose} detail="low" height={128} />
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 0, right: 0, top: 940, bottom: 0, backgroundColor: '#0D1322', opacity: phoneOpacity}} />
      {/* a streetlamp pools light on the near pavement, breathing gently */}
      <div style={{position: 'absolute', left: 44, top: 596, opacity: phoneOpacity}}>
        <div style={{position: 'absolute', left: 10, top: 40, width: 9, height: 330, backgroundColor: '#0A0F1A'}} />
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: 30,
            height: 30,
            borderRadius: '50%',
            backgroundColor: WARM,
            opacity: 0.8 + 0.2 * Math.sin(t * 2.4),
            boxShadow: `0 0 ${34 + 7 * Math.sin(t * 2.4)}px 13px rgba(247,200,115,0.30)`,
          }}
        />
        <div style={{position: 'absolute', left: -52, top: 300, width: 134, height: 46, borderRadius: '50%', background: 'radial-gradient(circle, rgba(247,200,115,0.13) 0%, transparent 70%)'}} />
      </div>

      {/* flying avatars */}
      {JOINS.map((j, i) => {
        const p = prog(t, j.land - 0.55, j.land);
        if (p <= 0 || p >= 1) return null;
        const x = lerp(j.fromX, SLOT_X[j.slot], EIO(p));
        const y = lerp(j.fromY, SLOT_Y, EIO(p)) - Math.sin(p * Math.PI) * 130;
        return <AvatarBubble key={i} x={x} y={y} r={27} color={j.color} scale={0.8 + 0.2 * p} />;
      })}
      {/* burst at "It exploded" */}
      {t > 16.45 &&
        Array.from({length: 8}).map((_, i) => {
          const p = prog(t, 16.49 + i * 0.055, 16.49 + i * 0.055 + 0.3);
          if (p <= 0) return null;
          const ang = (i / 8) * Math.PI * 2 + 0.4;
          const x = 700 + Math.cos(ang) * lerp(60, 330, EO(p));
          const y = 480 + Math.sin(ang) * lerp(40, 300, EO(p));
          return <AvatarBubble key={i} x={x} y={y} r={20} color={JOINS[i % 4].color} scale={p * (1 - phoneOut)} />;
        })}

      {/* the phone, held in two hands */}
      <div
        style={{
          position: 'absolute',
          left: 460,
          top: 60 + phoneY,
          width: 480,
          height: 880,
          opacity: phoneOpacity,
          // hand-held sway: the phone is never tripod-still — this carries the
          // held beats (joins done, price landed) that measured as freezes
          transform: `scale(${phoneScale}) rotate(${Math.sin(t * 0.85) * 0.38}deg) translate(${Math.sin(t * 0.62 + 1) * 3.2}px, ${Math.cos(t * 0.78) * 2.6}px)`,
          transformOrigin: '50% 60%',
        }}
      >
        {/* hands behind the phone */}
        <div style={{position: 'absolute', left: -34, bottom: 30, width: 120, height: 210, borderRadius: '50px', backgroundColor: '#C98F5F', transform: 'rotate(-13deg)'}} />
        <div style={{position: 'absolute', right: -34, bottom: 30, width: 120, height: 210, borderRadius: '50px', backgroundColor: '#C98F5F', transform: 'rotate(13deg)'}} />
        {/* body */}
        <div style={{position: 'absolute', inset: 0, backgroundColor: '#0B0F18', borderRadius: 44, border: '4px solid #2A3448', boxShadow: '0 34px 80px rgba(0,0,0,0.6)'}} />
        {/* screen */}
        <div style={{position: 'absolute', left: 18, top: 40, width: 444, height: 800, backgroundColor: '#FFF7EE', borderRadius: 30, overflow: 'hidden'}}>
          {/* app header */}
          <div style={{height: 74, backgroundColor: PDD_RED, display: 'flex', alignItems: 'center', padding: '0 22px', gap: 14}}>
            <span style={{fontFamily: 'Bebas Neue', fontSize: 34, letterSpacing: 3, color: '#FFFFFF'}}>PINDUODUO</span>
            <div style={{flex: 1, height: 36, backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: 18}} />
          </div>
          {/* product card */}
          <div style={{margin: '18px 18px 0', height: 433, boxSizing: 'border-box', backgroundColor: '#FFFFFF', borderRadius: 16, boxShadow: '0 4px 18px rgba(60,30,0,0.10)', padding: 16}}>
            <div style={{height: 168, borderRadius: 12, background: 'linear-gradient(140deg, #FFE3B3, #FFC978)', position: 'relative', overflow: 'hidden'}}>
              {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} style={{position: 'absolute', left: 30 + (i % 4) * 62 + (i > 3 ? 26 : 0), top: 24 + Math.floor(i / 4) * 66, width: 56, height: 56, borderRadius: '50%', backgroundColor: ORANGE, border: '3px solid #E56A00'}}>
                  <div style={{position: 'absolute', left: '50%', top: -7, width: 5, height: 12, marginLeft: -2, backgroundColor: '#4A7A3A', borderRadius: 3}} />
                </div>
              ))}
              <div style={{position: 'absolute', right: 12, bottom: 10, fontFamily: 'Inter', fontWeight: 700, fontSize: 15, color: '#8A4B00'}}>FARM ORANGES · 5 KG</div>
            </div>
            <div style={{marginTop: 12, fontFamily: 'Inter', fontWeight: 600, fontSize: 19, color: '#5A4632'}}>Fresh farm oranges, picked this week</div>
            {/* price row — the chip is what falls */}
            <div style={{position: 'relative', height: 190, marginTop: 6}}>
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  top: fallY,
                  transform: `scale(${chipScale}) rotate(${fallP > 0 && fallP < 0.82 ? -7 * fallP : 0}deg)`,
                  transformOrigin: '20% 50%',
                }}
              >
                <span style={{fontFamily: 'Bebas Neue', fontSize: 62, color: PDD_RED}}>¥{price.toFixed(1)}</span>
              </div>
              <span style={{position: 'absolute', right: 4, top: 16, fontFamily: 'Inter', fontWeight: 600, fontSize: 20, color: '#A08B6D', textDecoration: 'line-through'}}>¥30.0 solo</span>
            </div>
          </div>
          {/* team row */}
          <div style={{position: 'absolute', left: 18, top: 534, width: 408, boxSizing: 'border-box', backgroundColor: '#FFFFFF', borderRadius: 16, boxShadow: '0 4px 18px rgba(60,30,0,0.10)', padding: '14px 16px'}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
              <span style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 17, letterSpacing: 1, color: '#5A4632'}}>TEAM — SHOP TOGETHER</span>
              <span style={{fontFamily: 'Inter', fontWeight: 700, fontSize: 16, color: PDD_RED}}>{teamCount}/5 JOINED</span>
            </div>
            <div style={{position: 'relative', height: 74, marginTop: 8}}>
              {SLOT_X.map((sx, i) => {
                const filled = i === 0 || JOINS.some((j) => j.slot === i && t >= j.land);
                return (
                  <div
                    key={i}
                    style={{
                      position: 'absolute',
                      left: 6 + i * 70,
                      top: 6,
                      width: 62,
                      height: 62,
                      borderRadius: '50%',
                      border: filled ? '3px solid rgba(255,255,255,0.9)' : '3px dashed #D8C6A8',
                      backgroundColor: filled ? (i === 0 ? ORANGE : JOINS.find((j) => j.slot === i)?.color) : 'transparent',
                      overflow: 'hidden',
                    }}
                  >
                    {filled && (
                      <>
                        <div style={{position: 'absolute', left: '50%', top: '24%', width: 32, height: 32, marginLeft: -16, borderRadius: '50%', backgroundColor: '#E8B48C'}} />
                        <div style={{position: 'absolute', left: '50%', bottom: -16, width: 62, height: 36, marginLeft: -31, borderRadius: '50%', backgroundColor: 'rgba(0,0,0,0.22)'}} />
                      </>
                    )}
                    {i === 0 && <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 3, fontFamily: 'Inter', fontWeight: 800, fontSize: 11, color: '#fff'}}>YOU</div>}
                  </div>
                );
              })}
            </div>
          </div>
          {/* buy button */}
          <div
            style={{
              position: 'absolute',
              left: 18,
              right: 18,
              top: 676,
              height: 66,
              borderRadius: 33,
              backgroundColor: PDD_RED,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `scale(${1 - 0.05 * Math.sin(prog(t, 7.45, 7.62) * Math.PI)})`,
            }}
          >
            <span style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 24, letterSpacing: 2, color: '#FFFFFF'}}>TEAM UP · BUY TOGETHER</span>
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 754, textAlign: 'center', fontFamily: 'Inter', fontWeight: 600, fontSize: 15, color: '#A08B6D'}}>
            {teamCount >= 5 ? 'TEAM COMPLETE — GROUP PRICE UNLOCKED' : 'GROUP PRICE UNLOCKS AT 5 PEOPLE'}
          </div>
        </div>
        {/* fingers over the edges */}
        {[0, 1, 2].map((i) => (
          <div key={`l${i}`} style={{position: 'absolute', left: -12, bottom: 120 + i * 62, width: 34, height: 48, borderRadius: 16, backgroundColor: '#DCA57C', border: '2px solid rgba(120,70,30,0.35)'}} />
        ))}
        {[0, 1, 2].map((i) => (
          <div
            key={`r${i}`}
            style={{
              position: 'absolute',
              right: -12,
              bottom: 120 + i * 62,
              width: 34,
              height: 48,
              borderRadius: 16,
              backgroundColor: '#DCA57C',
              border: '2px solid rgba(120,70,30,0.35)',
              // the index finger dips onto the button at the tap (7.45-7.62)
              transform: i === 0 ? `translateY(${Math.sin(prog(t, 7.45, 7.62) * Math.PI) * 7}px)` : undefined,
            }}
          />
        ))}
      </div>
      {/* sparkle burst the moment the price lands at ¥9.9 (14.32) */}
      {t >= 14.32 &&
        [0, 1, 2, 3, 4, 5].map((i) => {
          const p = prog(t, 14.32, 14.9);
          if (p >= 1) return null;
          const ang = (i / 6) * Math.PI * 2 + 0.5;
          const r = lerp(8, 58, EO(p));
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: 565 + Math.cos(ang) * r - 5,
                top: 562 + Math.sin(ang) * r - 5,
                width: 10,
                height: 10,
                backgroundColor: ORANGE_B,
                transform: `rotate(${45 + p * 90}deg)`,
                opacity: (1 - p) * phoneOpacity,
              }}
            />
          );
        })}
      {/* the discount badge: ¥30 -> ¥9.9 is -67%, stamped on the product image */}
      {(() => {
        const bp = prog(t, 14.45, 16.3);
        if (bp <= 0 || bp >= 1) return null;
        const inP = EO(prog(t, 14.45, 14.7));
        const outP = 1 - prog(t, 15.9, 16.3);
        return (
          <div
            style={{
              position: 'absolute',
              left: 806,
              top: 186,
              width: 96,
              height: 46,
              backgroundColor: PDD_RED,
              borderRadius: 8,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `rotate(-8deg) scale(${inP})`,
              opacity: outP * phoneOpacity,
              boxShadow: '0 8px 20px rgba(0,0,0,0.35)',
            }}
          >
            <span style={{fontFamily: 'Bebas Neue', fontSize: 30, color: '#FFFFFF', letterSpacing: 1}}>−67%</span>
          </div>
        );
      })()}
    </AbsoluteFill>
  );
};

// ============================ SHOT C — the bell and the chart ============================
// shot-local frames; shot starts at film 498 (16.6s). Bell pull at film
// 18.82s = local frame 67. Chart in board coords (absolute in this shot).

const C0 = 16.6;
const cf = (filmSec: number) => (filmSec - C0) * 30;

const GREY_PTS = [
  {x: 190, y: 285},
  {x: 600, y: 262},
  {x: 1230, y: 255},
];
const ORANGE_PTS = [
  {x: 190, y: 565},
  {x: 450, y: 505},
  {x: 680, y: 345},
  {x: 900, y: 262},
  {x: 1230, y: 200},
];
const pathFromPts = (pts: Array<{x: number; y: number}>) =>
  pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x} ${p.y}`).join(' ');

const TICKER: Array<{label: string; at: number; hot?: boolean}> = [
  {label: 'PDD', at: 17.3},
  {label: 'NASDAQ', at: 20.5},
  {label: 'IPO · 2018', at: 21.9},
  {label: 'RAISED $1.6 BILLION', at: 23.28, hot: true},
];

const ShotC: React.FC<{local: number}> = ({local}) => {
  const t = C0 + local / 30;
  const bellPull = cf(18.82);
  const swing =
    local > bellPull
      ? 15 * Math.sin((local - bellPull) * 0.30) * Math.exp(-(local - bellPull) / 65)
      : 0;
  const greyP = prog(t, 26.9, 29.6);
  const orangeP = prog(t, 27.3, 32.4);
  const tip = pointOnPath(ORANGE_PTS, orangeP);
  const crossTick = prog(t, 30.9, 31.25);

  const huangTrack: TrackSegment[] = [
    // reach up to the rope
    {
      start: Math.round(cf(18.3)),
      end: Math.round(cf(19.9)),
      pose: (fr) => {
        const up = EO(prog(fr, cf(18.3), cf(18.78)));
        const down = EO(prog(fr, cf(18.82), cf(19.25)));
        return {
          armNear: {sh: (1 - down) * -128 * up + down * -34, el: -8},
          rootY: 7 * Math.sin(prog(fr, cf(18.82), cf(19.5)) * Math.PI),
          lean: 3 * Math.sin(prog(fr, cf(18.82), cf(19.6)) * Math.PI),
        };
      },
      blendIn: 2,
      blendOut: 6,
    },
    // pleased as the bell rings out
    {
      start: Math.round(cf(19.4)),
      end: Math.round(cf(22.5)),
      pose: (fr) => reactPose('pleased', Math.min(EO(prog(fr, cf(19.4), cf(20.1))), 1 - EO(prog(fr, cf(21.8), cf(22.5))))),
      blendIn: 2,
      blendOut: 2,
    },
  ];
  const pose = evalTrack(huangTrack, local, 5);

  return (
    <Camera25D
      keys={[
        {frame: 0, x: 0, y: 0, zoom: 1},
        {frame: 514, x: -30, y: 14, zoom: 1.06, ease: 'io'},
      ]}
    >
      <Plane depth={0.4}>
        <AbsoluteFill>
          <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #080C15 0%, #0D1524 70%, #101725 100%)'}} />
          {/* the market board */}
          <div style={{position: 'absolute', left: 70, top: 80, width: 1780, height: 620, backgroundColor: PANEL, border: `3px solid ${EDGE}`, borderRadius: 14, overflow: 'hidden'}}>
            {/* ticker ribbon */}
            <div style={{position: 'absolute', left: 0, right: 0, top: 22, height: 56, backgroundColor: '#0A0F1C', display: 'flex', alignItems: 'center', padding: '0 28px', gap: 34}}>
              {TICKER.map((seg, i) => {
                const lit = EO(prog(t, seg.at, seg.at + 0.35));
                const pulse = seg.hot ? 1 + 0.1 * Math.sin(prog(t, 23.28, 23.7) * Math.PI) : 1;
                return (
                  <span
                    key={i}
                    style={{
                      fontFamily: 'Bebas Neue',
                      fontSize: 34,
                      letterSpacing: 4,
                      color: seg.hot && lit > 0 ? ORANGE_B : TEXT,
                      opacity: 0.25 + 0.75 * lit,
                      transform: `scale(${pulse})`,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {seg.label}
                    {i < TICKER.length - 1 && <span style={{color: MUTED, marginLeft: 34}}>·</span>}
                  </span>
                );
              })}
              {/* live-feed indicator blinking at the ribbon's end */}
              <span style={{marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 10}}>
                <span
                  style={{
                    width: 13,
                    height: 13,
                    borderRadius: '50%',
                    backgroundColor: '#E02E24',
                    opacity: t * 2 % 1 < 0.62 ? 1 : 0.15,
                    display: 'inline-block',
                  }}
                />
                <span style={{fontFamily: 'Bebas Neue', fontSize: 24, letterSpacing: 3, color: MUTED}}>LIVE</span>
              </span>
            </div>
            {/* chart */}
            <svg width="1780" height="620" style={{position: 'absolute', inset: 0}}>
              {/* axes */}
              <line x1="190" y1="600" x2="1290" y2="600" stroke={EDGE} strokeWidth="3" />
              <line x1="190" y1="180" x2="190" y2="600" stroke={EDGE} strokeWidth="3" />
              {/* faint grid lines breathing behind the race */}
              {[300, 400, 500].map((gy) => (
                <line key={gy} x1="190" y1={gy} x2="1290" y2={gy} stroke={EDGE} strokeWidth="1.5" opacity={0.10 + 0.04 * Math.sin(t * 1.3 + gy)} />
              ))}
              {/* grey — Alibaba */}
              <path d={pathFromPts(GREY_PTS)} fill="none" stroke="#8A97AC" strokeWidth="6" strokeLinecap="round" pathLength={1000} strokeDasharray="1000" strokeDashoffset={1000 - greyP * 1000} />
              {/* orange — Pinduoduo */}
              <path d={pathFromPts(ORANGE_PTS)} fill="none" stroke={ORANGE} strokeWidth="7" strokeLinecap="round" pathLength={1000} strokeDasharray="1000" strokeDashoffset={1000 - orangeP * 1000} />
              {orangeP > 0 && orangeP < 1 && <circle cx={tip.x} cy={tip.y} r="11" fill={ORANGE_B} stroke="#0A0E17" strokeWidth="4" />}
              {orangeP >= 1 && <circle cx={1230} cy={200} r="12" fill={ORANGE_B} stroke="#0A0E17" strokeWidth="4" />}
            </svg>
            <div style={{position: 'absolute', left: 210, top: 108, fontFamily: 'Inter', fontWeight: 700, fontSize: 19, letterSpacing: 3, color: MUTED}}>ANNUAL BUYERS</div>
            <div style={{position: 'absolute', left: 206, top: 236, fontFamily: 'Bebas Neue', fontSize: 27, letterSpacing: 3, color: '#8A97AC', opacity: greyP}}>ALIBABA</div>
            <div
              style={{
                position: 'absolute',
                left: Math.min(tip.x + 16, 1080),
                top: Math.max(tip.y - 52, 120),
                fontFamily: 'Bebas Neue',
                fontSize: 27,
                letterSpacing: 3,
                color: ORANGE_B,
                opacity: orangeP > 0.02 ? 1 : 0,
              }}
            >
              PINDUODUO
            </div>
            {/* year axis */}
            {[2018, 2019, 2020, 2021].map((yr, i) => (
              <div key={yr} style={{position: 'absolute', left: [176, 526, 876, 1196][i], top: 566, fontFamily: 'Inter', fontWeight: 600, fontSize: 18, color: MUTED, opacity: prog(t, 26.8, 27.4)}}>
                {yr}
              </div>
            ))}
            {/* cross flash */}
            <div style={{position: 'absolute', left: 906, top: 196, width: 54, height: 54, borderRadius: '50%', border: `4px solid ${ORANGE_B}`, opacity: (1 - crossTick) * (t > 30.9 ? 1 : 0), transform: `scale(${0.4 + crossTick * 1.3})`}} />
            {/* a light band sweeps the board as the $1.6B figure locks (23.28) */}
            {(() => {
              const gp = prog(t, 23.2, 24.6);
              if (gp <= 0 || gp >= 1) return null;
              return (
                <div
                  style={{
                    position: 'absolute',
                    left: lerp(-320, 1900, gp),
                    top: -80,
                    width: 260,
                    height: 780,
                    background: 'linear-gradient(100deg, transparent, rgba(255,255,255,0.10), transparent)',
                    transform: 'rotate(10deg)',
                    opacity: Math.sin(gp * Math.PI),
                  }}
                />
              );
            })()}
          </div>
        </AbsoluteFill>
      </Plane>
      <Plane depth={0.7}>
        <AbsoluteFill>
          {/* exchange floor + audience silhouettes */}
          <div style={{position: 'absolute', left: 0, right: 0, top: 700, bottom: 0, backgroundColor: '#0B1120'}} />
          {[150, 380, 610, 840, 1070].map((ax, i) => {
            const cheerP = Math.min(EO(prog(t, 18.9 + i * 0.14, 19.5 + i * 0.14)), 1 - EO(prog(t, 21.4, 22.3)));
            const track: TrackSegment[] = [
              {start: 0, end: 600, pose: () => raiseArmPose(cheerP, i === 1), blendIn: 0, blendOut: 0},
            ];
            const p = evalTrack(track, local, i * 2 + 2);
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: ax,
                  top: 700,
                  opacity: 0.9,
                  // the crowd is never statue-still, even before the bell
                  transform: `translateY(${Math.sin(t * 1.1 + i * 1.3) * 2.6}px) rotate(${Math.sin(t * 0.7 + i * 2.1) * 0.8}deg)`,
                  transformOrigin: '50% 100%',
                }}
              >
                <CharacterRig spec={[CAST.worker, CAST.shopper, CAST.seller, CAST.worker, CAST.shopper][i]} pose={p} detail="low" height={196} />
              </div>
            );
          })}
        </AbsoluteFill>
      </Plane>
      <Plane depth={1}>
        <AbsoluteFill>
          {/* podium platform + bell stand + bell + Huang */}
          <div style={{position: 'absolute', left: 1300, top: 856, width: 540, height: 42, backgroundColor: '#1A2438', border: `3px solid ${EDGE}`, borderRadius: 8}} />
          <div style={{position: 'absolute', left: 1452, top: 866, width: 220, textAlign: 'center', fontFamily: 'Inter', fontWeight: 700, fontSize: 16, letterSpacing: 3, color: MUTED}}>
            COLIN HUANG
          </div>
          {/* stand */}
          <div style={{position: 'absolute', left: 1552, top: 300, width: 14, height: 556, backgroundColor: '#31435F'}} />
          <div style={{position: 'absolute', left: 1440, top: 288, width: 250, height: 14, backgroundColor: '#31435F'}} />
          {/* rope from bell to his hand */}
          <svg width="1920" height="1080" style={{position: 'absolute', inset: 0}}>
            <line x1={1560} y1={392} x2={1506} y2={640 + (pose.rootY ?? 0)} stroke="#C7B299" strokeWidth="5" />
          </svg>
          {/* bell, swinging around its mount */}
          <div style={{position: 'absolute', left: 1560 - 88, top: 300, width: 176, height: 130, transform: `rotate(${swing}deg)`, transformOrigin: '50% 6px'}}>
            <svg width="176" height="130" viewBox="0 0 176 130">
              <path d="M88 8 Q140 8 146 74 Q148 100 162 112 L14 112 Q28 100 30 74 Q36 8 88 8 Z" fill="#C9962E" />
              <rect x="10" y="108" width="156" height="12" rx="6" fill="#A87B22" />
              <circle cx="88" cy="126" r="7" fill="#8A6420" />
              <rect x="80" y="0" width="16" height="12" rx="4" fill="#8A6420" />
            </svg>
          </div>
          <div style={{position: 'absolute', left: 1308, top: 856 - 460}}>
            <CharacterRig spec={CAST.huangYoung} pose={pose} height={460} />
          </div>
          {/* sound rings bloom off the bell as it rings (18.82, echo 19.55) */}
          {[18.82, 19.55].map((at, ri) => {
            const rp = prog(t, at, at + 1.1);
            if (rp <= 0 || rp >= 1) return null;
            const r = lerp(14, 200, EO(rp));
            return (
              <div
                key={ri}
                style={{
                  position: 'absolute',
                  left: 1560 - r,
                  top: 365 - r,
                  width: r * 2,
                  height: r * 2,
                  borderRadius: '50%',
                  border: `3px solid ${ORANGE_B}`,
                  opacity: (1 - rp) * 0.5,
                }}
              />
            );
          })}
          {/* confetti bursts from the bell and rains over the podium */}
          {(() => {
            const tt = t - 18.82;
            if (tt < 0 || tt > 2.9) return null;
            const COLORS = [ORANGE, ORANGE_B, '#57A773', '#E9C46A', '#7FB2E5', PAPER];
            return Array.from({length: 26}).map((_, i) => {
              const vx = (rnd(i * 3 + 1) - 0.5) * 430;
              const vy = -(70 + rnd(i * 7 + 2) * 170);
              const x = 1560 + vx * tt;
              const y = 380 + vy * tt + 265 * tt * tt;
              if (y > 1010) return null;
              return (
                <div
                  key={i}
                  style={{
                    position: 'absolute',
                    left: x,
                    top: y,
                    width: 11,
                    height: 7,
                    backgroundColor: COLORS[i % COLORS.length],
                    transform: `rotate(${tt * (240 + i * 37)}deg)`,
                    opacity: tt > 2.1 ? 1 - (tt - 2.1) / 0.8 : 1,
                  }}
                />
              );
            });
          })()}
        </AbsoluteFill>
      </Plane>
    </Camera25D>
  );
};

// ============================ captions ============================

type Cap = {from: number; to: number; segs: Array<[string, boolean]>};
const CAPS: Cap[] = [
  {from: 0.14, to: 1.71, segs: [['It was not his ', false], ['first company', true], ['.', false]]},
  {from: 1.81, to: 3.26, segs: [['He had already built ', false], ['two', true], ['.', false]]},
  {from: 3.36, to: 5.37, segs: [['But this one was ', false], ['different', true], ['.', false]]},
  {from: 5.57, to: 6.35, segs: [['He called it', false]]},
  {from: 6.45, to: 7.35, segs: [['Pinduoduo', true], ['.', false]]},
  {from: 7.45, to: 8.69, segs: [['Shop together', true], [', pay less.', false]]},
  {from: 8.69, to: 9.93, segs: [['The trick was ', false], ['beautiful', true], [':', false]]},
  {from: 10.26, to: 11.68, segs: [['team up with your ', false], ['neighbours', true], [',', false]]},
  {from: 12.17, to: 13.14, segs: [['buy as a ', false], ['crowd', true], [',', false]]},
  {from: 13.61, to: 16.12, segs: [['and the price ', false], ['falls like a stone', true], ['.', false]]},
  {from: 16.49, to: 17.14, segs: [['It ', false], ['exploded', true], ['.', false]]},
  {from: 17.14, to: 21.15, segs: [['Three years later he rang the ', false], ['bell', true], [' on the ', false], ['Nasdaq', true], [',', false]]},
  {from: 21.9, to: 26.59, segs: [['and Pinduoduo raised ', false], ['one point six billion dollars', true], [' in a single day.', false]]},
  {from: 26.79, to: 29.45, segs: [['By ', false], ['twenty twenty-one', true], [', his platform had more buyers', false]]},
  {from: 29.55, to: 33.32, segs: [['than ', false], ['Alibaba', true], [' \u2014 the giant everyone said could never be beaten.', false]]},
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

export const TEMU_S3_FRAMES = 1012;

export const TemuScene3: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const shots: ShotDef[] = [
    {from: 0, to: 262, fadeIn: 0, fadeOut: 38, render: (local) => <ShotA local={local} />},
    {from: 224, to: 528, fadeIn: 38, fadeOut: 30, render: (local) => <ShotB local={local} />},
    {from: 498, to: 1012, fadeIn: 30, fadeOut: 0, render: (local) => <ShotC local={local} />},
  ];
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <ShotList shots={shots} />
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,0.42) 100%)', pointerEvents: 'none'}} />
      <Captions t={t} />
    </AbsoluteFill>
  );
};
