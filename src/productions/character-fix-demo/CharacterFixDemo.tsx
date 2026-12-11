import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import '../../fonts';
import {
  CAST,
  CharacterRig,
  DEFAULT_POSE,
  Pose,
  TrackSegment,
  blendPartial,
  evalTrack,
  fillPose,
  idle,
  lerpPose,
  pointPose,
  prog,
  EO,
  reactPose,
  sitPose,
  type,
  walkPhaseForDistance,
  walkStateAtPhase,
} from '../../animation-system';

// CHARACTER FIX DEMO — proof render for the rebuilt gait/joint/head system.
// One worker on a fixed stage with a marked ground line:
//   walk RIGHT slow → walk RIGHT fast → turn → walk LEFT fast → walk LEFT
//   slow → sit → type → stand → turn → point → react (surprised → angry).
// Travel is phase-locked: the gait phase is computed from the DISTANCE the
// wrapper has travelled (walkPhaseForDistance), never from the clock, and
// direction is a wrapper mirror (scaleX), so a planted foot cannot slide.
// No camera moves — foot drift against the distance markers stays visible.

export const FIX_DEMO_FRAMES = 810;

const CHAR_H = 500;
const CHAR_W = (CHAR_H * 200) / 420;
const GROUND = 850;
const START_X = 180;

// travel segments: [startFrame, endFrame, fromX, toX]
const SEGMENTS: Array<[number, number, number, number]> = [
  [0, 120, START_X, 540], // slow right, 3 px/f
  [120, 240, 540, 1260], // fast right, 6 px/f
  [258, 378, 1260, 540], // fast left, 6 px/f
  [378, 498, 540, START_X], // slow left, 3 px/f
];

const travelAt = (f: number): {x: number; dist: number; moving: boolean} => {
  let dist = 0;
  for (const [a, b, x0, x1] of SEGMENTS) {
    if (f < a) return {x: x0, dist, moving: false};
    if (f <= b) {
      const d = Math.abs(x1 - x0) * ((f - a) / (b - a));
      return {x: x0 + (x1 - x0) * ((f - a) / (b - a)), dist: dist + d, moving: f < b};
    }
    dist += Math.abs(x1 - x0);
  }
  return {x: START_X, dist, moving: false};
};

// mirror direction: +1 faces right, −1 faces left; turns pass through 0
const dirScaleAt = (f: number): number => {
  if (f < 240) return 1;
  if (f < 258) return Math.cos(prog(f, 240, 258) * Math.PI); // 1 → −1
  if (f < 648) return -1;
  if (f < 678) return -Math.cos(prog(f, 648, 678) * Math.PI); // −1 → +1
  return 1;
};

const sitAmount = (fr: number) => EO(prog(fr, 498, 528)) * (1 - EO(prog(fr, 618, 648)));

const ACTION_TRACK: TrackSegment[] = [
  {start: 498, end: 648, pose: (fr) => sitPose(sitAmount(fr)), blendIn: 0, blendOut: 0, replace: true},
  {start: 528, end: 617, pose: type({rate: 0.85}), blendIn: 10, blendOut: 8},
  {
    start: 648,
    end: 708,
    pose: (fr) => ({headTurn: -0.8 + 1.3 * EO(prog(fr, 648, 690))}),
    blendIn: 4,
    blendOut: 4,
  },
  {
    start: 678,
    end: 738,
    pose: (fr) => pointPose(Math.min(EO(prog(fr, 678, 696)), 1 - EO(prog(fr, 720, 738)))),
    blendIn: 2,
    blendOut: 2,
  },
  {
    start: 738,
    end: 774,
    pose: (fr) => reactPose('surprised', Math.min(EO(prog(fr, 738, 750)), 1 - EO(prog(fr, 762, 774)))),
    blendIn: 2,
    blendOut: 2,
  },
  {
    start: 774,
    end: 810,
    pose: (fr) => reactPose('angry', EO(prog(fr, 774, 790))),
    blendIn: 2,
    blendOut: 0,
  },
];

const BEATS: Array<{from: number; label: string}> = [
  {from: 0, label: 'WALK RIGHT — SLOW · 3 PX/FRAME · PHASE FROM DISTANCE'},
  {from: 120, label: 'WALK RIGHT — FAST · 6 PX/FRAME'},
  {from: 240, label: 'TURN'},
  {from: 258, label: 'WALK LEFT — FAST · MIRRORED, PHASE STILL FROM DISTANCE'},
  {from: 378, label: 'WALK LEFT — SLOW · 3 PX/FRAME'},
  {from: 498, label: 'SIT'},
  {from: 528, label: 'TYPE'},
  {from: 618, label: 'STAND'},
  {from: 648, label: 'TURN'},
  {from: 678, label: 'POINT'},
  {from: 738, label: 'REACT — SURPRISED'},
  {from: 774, label: 'REACT — ANGRY'},
];

const Stage: React.FC = () => (
  <AbsoluteFill>
    <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #0A0E17 0%, #101A2E 62%, #182238 100%)'}} />
    {/* distance gridlines */}
    {Array.from({length: 19}).map((_, i) => (
      <div key={i} style={{position: 'absolute', left: 100 + i * 100, top: 120, width: 1.5, height: GROUND - 120, backgroundColor: 'rgba(120,150,200,0.13)'}} />
    ))}
    {/* floor */}
    <div style={{position: 'absolute', left: 0, right: 0, top: GROUND, bottom: 0, backgroundColor: '#11182A'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: GROUND, height: 5, backgroundColor: '#3D5A80'}} />
    {/* distance markers */}
    {Array.from({length: 19}).map((_, i) => (
      <div key={i} style={{position: 'absolute', left: 100 + i * 100, top: GROUND, width: 3, height: i % 2 === 0 ? 30 : 18, backgroundColor: '#5B7BA6'}} />
    ))}
    {Array.from({length: 10}).map((_, i) => (
      <div key={i} style={{position: 'absolute', left: 100 + i * 200 - 20, top: GROUND + 44, width: 80, textAlign: 'center', fontFamily: 'Inter', fontWeight: 600, fontSize: 19, color: '#8FA6C4'}}>
        {i * 200}
      </div>
    ))}
    <div style={{position: 'absolute', left: 60, top: GROUND + 96, fontFamily: 'Inter', fontWeight: 600, fontSize: 17, letterSpacing: 2, color: '#63748E'}}>
      GROUND MARKERS — 100 PX
    </div>
  </AbsoluteFill>
);

const Furniture: React.FC<{f: number}> = ({f}) => (
  <AbsoluteFill>
    {/* chair (behind the character while seated) */}
    <div style={{position: 'absolute', left: 218, top: 636, width: 15, height: 122, backgroundColor: '#22334F', borderRadius: 6}} />
    <div style={{position: 'absolute', left: 210, top: 752, width: 156, height: 15, backgroundColor: '#22334F', borderRadius: 6}} />
    <div style={{position: 'absolute', left: 232, top: 767, width: 12, height: 83, backgroundColor: '#1A2740'}} />
    <div style={{position: 'absolute', left: 330, top: 767, width: 12, height: 83, backgroundColor: '#1A2740'}} />
    {/* desk in front of the seated character (he faces left here) */}
    <div style={{position: 'absolute', left: 36, top: 646, width: 224, height: 15, backgroundColor: '#2A3A56', borderRadius: 4}} />
    <div style={{position: 'absolute', left: 48, top: 661, width: 13, height: 189, backgroundColor: '#22334F'}} />
    {/* laptop */}
    <div style={{position: 'absolute', left: 96, top: 566, width: 112, height: 74, backgroundColor: '#070C16', border: '3px solid #31435F', borderRadius: 6, overflow: 'hidden'}}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{margin: '9px 10px 0', height: 9, width: `${76 - i * 14}%`, backgroundColor: i % 2 ? '#3D5A80' : '#57A773', borderRadius: 3, opacity: 0.85}} />
      ))}
    </div>
    <div style={{position: 'absolute', left: 90, top: 640, width: 124, height: 8, backgroundColor: '#31435F', borderRadius: 3}} />
    {/* the parcel he points at (appears with a burst when the point lands) */}
    <div style={{position: 'absolute', left: 548, top: 788, width: 66, height: 56, backgroundColor: '#FB7701', borderRadius: 4, transform: `rotate(${f >= 690 ? -7 : 0}deg)`, boxShadow: '0 6px 14px rgba(0,0,0,0.4)'}}>
      <div style={{position: 'absolute', left: '50%', top: 0, width: 8, height: '100%', marginLeft: -4, backgroundColor: 'rgba(120,50,0,0.45)'}} />
    </div>
    {f >= 690 && f < 738 &&
      [0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2 + 0.4;
        return (
          <div key={i} style={{position: 'absolute', left: 581 + Math.cos(a) * 62 - 3, top: 816 + Math.sin(a) * 52 - 3, width: 7, height: 7, borderRadius: '50%', backgroundColor: '#F7C873'}} />
        );
      })}
  </AbsoluteFill>
);

export const CharacterFixDemo: React.FC = () => {
  const f = useCurrentFrame();
  let pose: Pose;
  let x = START_X;
  if (f < 498) {
    const t = travelAt(f);
    x = t.x;
    const phase = walkPhaseForDistance(t.dist, CHAR_H);
    const walkPose = fillPose(DEFAULT_POSE, walkStateAtPhase(phase).pose);
    // during the turn the travel is zero: dip to idle mid-turn, back to the
    // (frozen-phase) gait at the ends — no travel, so no slide either way
    const turnDip = f >= 240 && f < 258 ? Math.sin(prog(f, 240, 258) * Math.PI) : 0;
    pose = turnDip > 0 ? lerpPose(walkPose, fillPose(DEFAULT_POSE, idle(3)(f)), turnDip) : walkPose;
  } else {
    pose = evalTrack(ACTION_TRACK, f, 3);
  }
  const scale = dirScaleAt(f);
  const label = ([...BEATS].reverse().find((b) => f >= b.from) ?? BEATS[0]).label;
  return (
    <AbsoluteFill style={{backgroundColor: '#0A0E17'}}>
      <Stage />
      <Furniture f={f} />
      <div
        style={{
          position: 'absolute',
          left: x,
          top: GROUND - CHAR_H + 2.4, // sole (rig y=418) lands exactly on the ground line
          width: CHAR_W,
          height: CHAR_H,
          transform: `scaleX(${scale})`,
          transformOrigin: '50% 100%',
        }}
      >
        <CharacterRig spec={CAST.worker} pose={pose} height={CHAR_H} />
      </div>
      <div style={{position: 'absolute', left: 48, top: 36, fontFamily: 'Inter', fontWeight: 700, fontSize: 23, letterSpacing: 3, color: '#F2F5FA'}}>
        {label}
      </div>
      <div style={{position: 'absolute', right: 48, top: 36, fontFamily: 'Inter', fontWeight: 600, fontSize: 19, letterSpacing: 2, color: '#9AA7BD'}}>
        CHARACTER SYSTEM — FIX TEST
      </div>
      <div style={{position: 'absolute', right: 48, bottom: 30, fontFamily: 'Inter', fontWeight: 600, fontSize: 18, color: '#63748E'}}>
        FRAME {f} / {FIX_DEMO_FRAMES}
      </div>
    </AbsoluteFill>
  );
};
