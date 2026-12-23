import React from 'react';
import {useCurrentFrame, interpolate, Easing} from 'remotion';

// The stickman hero — ONE geometric character, identical in every scene.
// Round white head, black line body, dot eyes. All motion is a pure function
// of the current frame (bob / walk cycle / wave are phase math, never clocks).
// Poses are hand targets in a 240x360 viewBox; the story beat picks the pose.

export type StickPose =
  | 'idle'
  | 'point'
  | 'walk'
  | 'march'
  | 'salute'
  | 'shrug'
  | 'facepalm'
  | 'proud'
  | 'wave';

export type StickExpr = {
  eyes: 'dots' | 'wide' | 'happy' | 'worried';
  mouth: 'smile' | 'flat' | 'o' | 'grin' | 'wavy';
};

type Pt = [number, number];

const HANDS: Record<StickPose, {l: Pt; r: Pt}> = {
  idle: {l: [68, 176], r: [172, 176]},
  point: {l: [66, 170], r: [200, 82]},
  walk: {l: [70, 172], r: [170, 172]},
  march: {l: [68, 174], r: [172, 128]},
  salute: {l: [64, 172], r: [150, 36]},
  shrug: {l: [44, 92], r: [196, 92]},
  facepalm: {l: [60, 178], r: [142, 54]},
  proud: {l: [80, 200], r: [160, 200]},
  wave: {l: [66, 170], r: [190, 38]},
};

const HEAD_TILT: Partial<Record<StickPose, number>> = {
  shrug: -6,
  facepalm: 9,
  proud: -3,
};

export const Stickman: React.FC<{
  pose: StickPose;
  expr: StickExpr;
  height?: number;
  flip?: boolean;
  style?: React.CSSProperties;
}> = ({pose, expr, height = 430, flip = false, style}) => {
  const frame = useCurrentFrame();
  const t = frame / 30;

  // entrance: pop in over the first 0.45 s of the scene
  const enter = interpolate(frame, [0, 13], [0.6, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.back(1.6)),
  });
  const enterOpacity = interpolate(frame, [0, 8], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const walking = pose === 'walk' || pose === 'march';
  const bobAmp = walking ? 5 : 3;
  const bobRate = walking ? 2.4 : 0.9;
  const bob = Math.sin(t * Math.PI * 2 * bobRate * 0.5) * bobAmp;

  // feet: base stance, walk adds a scissor + lift
  let footL: Pt = [88, 322];
  let footR: Pt = [152, 322];
  if (walking) {
    const ph = t * Math.PI * 2 * 1.2;
    footL = [88 + Math.sin(ph) * 26, 322 - Math.max(0, Math.cos(ph)) * 13];
    footR = [152 - Math.sin(ph) * 26, 322 - Math.max(0, -Math.cos(ph)) * 13];
  }
  if (pose === 'proud') {
    footL = [80, 322];
    footR = [160, 322];
  }

  let {l: handL, r: handR} = HANDS[pose];
  if (walking) {
    const ph = t * Math.PI * 2 * 1.2;
    handL = [handL[0] + Math.sin(ph) * 12, handL[1] - Math.abs(Math.cos(ph)) * 6];
    if (pose === 'walk') {
      handR = [handR[0] - Math.sin(ph) * 12, handR[1] - Math.abs(Math.sin(ph)) * 6];
    }
  }
  if (pose === 'wave') {
    const w = Math.sin(t * Math.PI * 2 * 1.6) * 14;
    handR = [handR[0] + w, handR[1] - Math.abs(w) * 0.3];
  }
  if (pose === 'shrug') {
    const s = Math.sin(t * Math.PI * 2 * 0.5) * 4;
    handL = [handL[0], handL[1] + s];
    handR = [handR[0], handR[1] + s];
  }

  const tilt = HEAD_TILT[pose] ?? 0;
  const ink = '#171310';
  const sw = 8.5;

  const mouth = (() => {
    switch (expr.mouth) {
      case 'smile':
        return <path d="M 106 66 Q 120 78 134 66" fill="none" stroke={ink} strokeWidth={5} strokeLinecap="round" />;
      case 'grin':
        return <path d="M 104 64 Q 120 82 136 64 Q 120 72 104 64 Z" fill={ink} />;
      case 'flat':
        return <line x1="108" y1="70" x2="132" y2="70" stroke={ink} strokeWidth={5} strokeLinecap="round" />;
      case 'o':
        return <circle cx="120" cy="70" r="7" fill="none" stroke={ink} strokeWidth={5} />;
      case 'wavy':
        return <path d="M 104 70 Q 112 62 120 70 Q 128 78 136 70" fill="none" stroke={ink} strokeWidth={5} strokeLinecap="round" />;
    }
  })();

  const eyes = (() => {
    switch (expr.eyes) {
      case 'dots':
        return (
          <>
            <circle cx="106" cy="48" r="5" fill={ink} />
            <circle cx="134" cy="48" r="5" fill={ink} />
          </>
        );
      case 'wide':
        return (
          <>
            <circle cx="106" cy="48" r="7" fill={ink} />
            <circle cx="134" cy="48" r="7" fill={ink} />
            <path d="M 96 32 L 114 28" stroke={ink} strokeWidth={5} strokeLinecap="round" />
            <path d="M 144 32 L 126 28" stroke={ink} strokeWidth={5} strokeLinecap="round" />
          </>
        );
      case 'happy':
        return (
          <>
            <path d="M 98 50 Q 106 40 114 50" fill="none" stroke={ink} strokeWidth={5} strokeLinecap="round" />
            <path d="M 126 50 Q 134 40 142 50" fill="none" stroke={ink} strokeWidth={5} strokeLinecap="round" />
          </>
        );
      case 'worried':
        return (
          <>
            <circle cx="106" cy="50" r="5" fill={ink} />
            <circle cx="134" cy="50" r="5" fill={ink} />
            <path d="M 96 34 L 114 40" stroke={ink} strokeWidth={5} strokeLinecap="round" />
            <path d="M 144 34 L 126 40" stroke={ink} strokeWidth={5} strokeLinecap="round" />
          </>
        );
    }
  })();

  const width = (height * 240) / 360;
  return (
    <div
      style={{
        width,
        height,
        opacity: enterOpacity,
        transform: `scale(${flip ? -enter : enter}, ${enter})`,
        transformOrigin: '50% 100%',
        ...style,
      }}
    >
      <svg viewBox="0 0 240 360" width={width} height={height}>
        {/* ground shadow */}
        <ellipse cx="120" cy="330" rx="72" ry="10" fill="rgba(30,18,6,0.30)" />
        <g transform={`translate(0 ${bob})`}>
          {/* legs */}
          <line x1="120" y1="208" x2={footL[0]} y2={footL[1]} stroke={ink} strokeWidth={sw} strokeLinecap="round" />
          <line x1="120" y1="208" x2={footR[0]} y2={footR[1]} stroke={ink} strokeWidth={sw} strokeLinecap="round" />
          {/* body */}
          <line x1="120" y1="94" x2="120" y2="208" stroke={ink} strokeWidth={sw} strokeLinecap="round" />
          {/* arms */}
          <line x1="120" y1="118" x2={handL[0]} y2={handL[1]} stroke={ink} strokeWidth={sw} strokeLinecap="round" />
          <line x1="120" y1="118" x2={handR[0]} y2={handR[1]} stroke={ink} strokeWidth={sw} strokeLinecap="round" />
          {/* head */}
          <g transform={`rotate(${tilt} 120 56)`}>
            <circle cx="120" cy="56" r="38" fill="#FFFDF6" stroke={ink} strokeWidth={7} />
            {eyes}
            {mouth}
          </g>
        </g>
      </svg>
    </div>
  );
};
