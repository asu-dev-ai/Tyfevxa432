import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import '../../fonts';
import {
  CAST,
  CharacterRig,
  Camera25D,
  Plane,
  ConveyorBelt,
  SmokeEmitter,
  GlowWindow,
  FlickerLight,
  evalTrack,
  walk,
  sitPose,
  type,
  pointPose,
  reactPose,
  EO,
  prog,
  TrackSegment,
} from '../../animation-system';

// ANIMATION SYSTEM DEMO — 540 frames (18s), no VO. One rigged worker:
// walks across a factory (conveyor + parcels running) → sits at a desk and
// types → stands, points at a tipped parcel → reacts surprised → angry.
// All under a 3-plane parallax camera (BG 0.35 / MID 0.65 / FG 1.0).

export const DEMO_FRAMES = 540;

const BG = '#0A0E17';
const EDGE = '#2C425F';
const TEXT = '#F2F5FA';
const MUTED = '#9AA7BD';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

// the worker's action track for the whole demo
const TRACK: TrackSegment[] = [
  // walk across (travel handled by the wrapper)
  {start: 0, end: 172, pose: walk({freq: 0.32, stride: 1}), blendIn: 6, blendOut: 10, replace: true},
  // sit down at the desk
  {
    start: 166,
    end: 332,
    pose: (f) => sitPose(EO(prog(f, 166, 198)) * (1 - EO(prog(f, 322, 350)))),
    blendIn: 4,
    blendOut: 4,
    replace: true,
  },
  // typing while seated
  {start: 204, end: 326, pose: type({rate: 0.85}), blendIn: 12, blendOut: 10},
  // head turn as he notices something
  {
    start: 344,
    end: 372,
    pose: (f) => ({headTurn: -0.7 + 1.1 * EO(prog(f, 344, 366))}),
    blendIn: 4,
    blendOut: 4,
  },
  // point at the tipped parcel
  {
    start: 360,
    end: 428,
    pose: (f) => pointPose(Math.min(EO(prog(f, 360, 378)), 1 - EO(prog(f, 408, 428)))),
    blendIn: 2,
    blendOut: 2,
  },
  // surprised (with a little hop)
  {
    start: 420,
    end: 474,
    pose: (f) => reactPose('surprised', Math.min(EO(prog(f, 420, 434)), 1 - EO(prog(f, 458, 474)))),
    blendIn: 2,
    blendOut: 2,
  },
  {
    start: 420,
    end: 448,
    pose: (f) => ({rootY: -9 * Math.sin(prog(f, 420, 448) * Math.PI)}),
    blendIn: 0,
    blendOut: 0,
  },
  // angry
  {
    start: 472,
    end: 540,
    pose: (f) => reactPose('angry', EO(prog(f, 472, 492))),
    blendIn: 2,
    blendOut: 0,
  },
  {
    start: 472,
    end: 540,
    pose: () => ({armNear: {sh: 7, el: -3}, armFar: {sh: 7, el: -3}}),
    blendIn: 10,
    blendOut: 0,
  },
];

const BEATS: Array<{from: number; label: string}> = [
  {from: 0, label: 'WALK — rig + conveyor + parallax pan'},
  {from: 166, label: 'SIT — procedural action blend'},
  {from: 204, label: 'TYPE — hands on keys'},
  {from: 344, label: 'TURN + POINT'},
  {from: 420, label: 'REACT — SURPRISED'},
  {from: 472, label: 'REACT — ANGRY'},
];

const BgPlane: React.FC<{f: number}> = ({f}) => (
  <AbsoluteFill>
    <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #0A0E17 0%, #101A2E 55%, #2A2019 100%)'}} />
    {/* far factory silhouettes */}
    {[0, 1, 2, 3].map((i) => (
      <div key={i} style={{position: 'absolute', left: 180 + i * 560, top: 330 - (i % 2) * 60, width: 380, height: 560, backgroundColor: '#0C1322', opacity: 0.85}}>
        <div style={{position: 'absolute', left: 60, top: -90, width: 34, height: 90, backgroundColor: '#0C1322'}} />
        <div style={{position: 'absolute', left: 250, top: -60, width: 26, height: 60, backgroundColor: '#0C1322'}} />
      </div>
    ))}
    <FlickerLight x={420} y={300} r={260} f={f} seed={3} intensity={0.5} />
  </AbsoluteFill>
);

const MidPlane: React.FC<{f: number}> = ({f}) => {
  const tip = EO(prog(f, 350, 368)); // the parcel that tips over — he points at it
  return (
    <AbsoluteFill>
      {/* factory building */}
      <div style={{position: 'absolute', left: 120, top: 190, width: 1560, height: 620, backgroundColor: '#16203A', border: `3px solid ${EDGE}`}}>
        {[0, 1, 2].map((r) =>
          [0, 1, 2, 3, 4, 5, 6, 7].map((c) => (
            <GlowWindow
              key={`${r}-${c}`}
              x={50 + c * 185}
              y={44 + r * 128}
              w={104}
              h={76}
              lit={(r * 8 + c) % 5 === 3 ? 0.25 : (r * 8 + c) % 3 === 0 ? 0.9 : 0.55}
              f={f}
              seed={r * 8 + c}
            />
          ))
        )}
        <div style={{position: 'absolute', right: 36, top: 26, fontFamily: 'Bebas Neue', fontSize: 34, letterSpacing: 6, color: MUTED}}>
          WORKSHOP 7
        </div>
      </div>
      {/* chimney + smoke */}
      <div style={{position: 'absolute', left: 300, top: 66, width: 44, height: 128, backgroundColor: '#131C30', border: `3px solid ${EDGE}`, borderBottom: 'none'}} />
      <SmokeEmitter x={322} y={62} f={f} count={5} scale={1.15} />
      {/* conveyor with parcels */}
      <ConveyorBelt x={170} y={806} w={1330} f={f} speed={2.2} parcels={5} />
      {/* the tipped parcel + spill, on the floor past the belt's end */}
      <div style={{position: 'absolute', left: 1560, top: 838, width: 58, height: 46, backgroundColor: '#FB7701', borderRadius: 4, transform: `rotate(${tip * 68}deg)`, transformOrigin: '85% 90%'}}>
        <div style={{position: 'absolute', left: '50%', top: 0, width: 8, height: '100%', marginLeft: -4, backgroundColor: 'rgba(120,50,0,0.45)'}} />
      </div>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{position: 'absolute', left: 1640 + i * 34, top: 884 - tip * 4, width: 15, height: 15, borderRadius: 3, backgroundColor: '#C7D3E6', opacity: tip}} />
      ))}
    </AbsoluteFill>
  );
};

const FgPlane: React.FC<{f: number}> = ({f}) => {
  // character travel: walk 60 → 1000, then stays at the desk
  const walkX = 60 + 940 * Math.min(1, f / 170);
  const pose = evalTrack(TRACK, f);
  return (
    <AbsoluteFill>
      {/* floor */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 872, bottom: 0, backgroundColor: '#11182A'}}>
        <div style={{height: 5, backgroundColor: EDGE}} />
        <div style={{position: 'absolute', top: 92, left: 0, right: 0, height: 3, background: 'repeating-linear-gradient(90deg, #33486B 0 60px, transparent 60px 120px)', opacity: 0.45}} />
      </div>
      {/* chair (behind the character) */}
      <div style={{position: 'absolute', left: 1036, top: 646, width: 16, height: 150, backgroundColor: '#22334F', borderRadius: 6}} />
      <div style={{position: 'absolute', left: 1028, top: 782, width: 148, height: 15, backgroundColor: '#22334F', borderRadius: 6}} />
      <div style={{position: 'absolute', left: 1050, top: 796, width: 12, height: 76, backgroundColor: '#1A2740'}} />
      <div style={{position: 'absolute', left: 1140, top: 796, width: 12, height: 76, backgroundColor: '#1A2740'}} />
      {/* the character */}
      <div style={{position: 'absolute', left: walkX, top: 872 - 430}}>
        <CharacterRig spec={CAST.worker} pose={pose} height={430} />
      </div>
      {/* desk (slab + far leg only, so his thighs stay visible under it) */}
      <div style={{position: 'absolute', left: 1150, top: 724, width: 360, height: 18, backgroundColor: '#2A3A56', borderRadius: 4}} />
      <div style={{position: 'absolute', left: 1476, top: 742, width: 14, height: 130, backgroundColor: '#22334F'}} />
      {/* laptop on the desk, screen glowing */}
      <div style={{position: 'absolute', left: 1216, top: 640, width: 128, height: 86, backgroundColor: '#070C16', border: '3px solid #31435F', borderRadius: 6, overflow: 'hidden'}}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{margin: '9px 10px 0', height: 9, width: `${78 - i * 13}%`, backgroundColor: i % 2 ? '#3D5A80' : '#57A773', borderRadius: 3, opacity: 0.85}} />
        ))}
      </div>
      <div style={{position: 'absolute', left: 1208, top: 726, width: 144, height: 9, backgroundColor: '#31435F', borderRadius: 3}} />
      <FlickerLight x={1280} y={680} r={120} f={f} seed={8} intensity={0.35} color="150,190,255" />
      {/* foreground pillars (fastest parallax) */}
      <div style={{position: 'absolute', left: -30, top: 0, width: 92, height: '100%', backgroundColor: '#070B14', opacity: 0.9}} />
      <div style={{position: 'absolute', right: -46, top: 0, width: 110, height: '100%', backgroundColor: '#070B14', opacity: 0.9}} />
    </AbsoluteFill>
  );
};

export const AnimDemo: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <Camera25D
        keys={[
          {frame: 0, x: 0, y: 0, zoom: 1},
          {frame: 170, x: 175, zoom: 1.05, ease: 'io'},
          {frame: 330, x: 235, y: 30, zoom: 1.17, ease: 'io'},
          {frame: 362, x: 120, y: 8, zoom: 1.07, ease: 'out'},
          {frame: 540, x: 155, y: 16, zoom: 1.15, ease: 'io'},
        ]}
      >
        <Plane depth={0.35}>
          <BgPlane f={f} />
        </Plane>
        <Plane depth={0.65}>
          <MidPlane f={f} />
        </Plane>
        <Plane depth={1}>
          <FgPlane f={f} />
        </Plane>
      </Camera25D>
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,0.42) 100%)', pointerEvents: 'none'}} />
      {/* beat labels — screen-fixed overlay (plane bleed would push
          bottom-anchored content off-frame) */}
      <div style={{position: 'absolute', left: 48, bottom: 34, fontFamily: 'Inter', fontWeight: 700, fontSize: 21, letterSpacing: 3, color: TEXT, opacity: 0.85}}>
        {([...BEATS].reverse().find((b) => f >= b.from) ?? BEATS[0]).label}
      </div>
      <div style={{position: 'absolute', right: 48, bottom: 34, fontFamily: 'Inter', fontWeight: 600, fontSize: 19, letterSpacing: 2, color: MUTED}}>
        ANIMATION SYSTEM DEMO
      </div>
    </AbsoluteFill>
  );
};
