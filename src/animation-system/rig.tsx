import React from 'react';
import {CharacterSpec, Pose, sanitizePose} from './pose';

// CHARACTER RIG — one reusable rigged character. Local space: viewBox
// 0 0 200 420, origin at the feet (ground line y=420), facing +x (right) in
// 3/4 profile. Every body part is an independent layer positioned/rotated
// from the Pose object: legs (hip/knee), torso (lean), arms (shoulder/elbow),
// head (tilt/turn) with independent eyes, eyebrows and mouth. Cast different
// characters from CAST in pose.ts (worker / young Huang / shopper / seller)
// or pass any CharacterSpec. detail="low" drops the face for crowd use.

const BUILD_W: Record<CharacterSpec['build'], {hip: number; sh: number}> = {
  slim: {hip: 15, sh: 20},
  regular: {hip: 18, sh: 24},
  broad: {hip: 22, sh: 29},
};

const MouthPath: React.FC<{pose: Pose; fx: number}> = ({pose, fx}) => {
  const cx = 120 + fx;
  const stroke = '#8A5A34';
  switch (pose.mouth) {
    case 'smile':
      return <path d={`M ${cx - 11} 115 Q ${cx} 127 ${cx + 12} 113`} fill="none" stroke={stroke} strokeWidth="4" strokeLinecap="round" />;
    case 'frown':
      return <path d={`M ${cx - 11} 123 Q ${cx} 112 ${cx + 12} 121`} fill="none" stroke={stroke} strokeWidth="4" strokeLinecap="round" />;
    case 'tight':
      return (
        <g stroke={stroke} strokeWidth="4.4" strokeLinecap="round">
          <line x1={cx - 11} y1={119} x2={cx + 12} y2={119} />
          <line x1={cx - 11} y1={119} x2={cx - 13} y2={123} />
          <line x1={cx + 12} y1={119} x2={cx + 14} y2={123} />
        </g>
      );
    case 'open':
      return <ellipse cx={cx} cy={120} rx={6} ry={3 + 8 * pose.mouthOpen} fill="#5A2E22" />;
    default:
      return <line x1={cx - 9} y1={119} x2={cx + 10} y2={119} stroke={stroke} strokeWidth="4" strokeLinecap="round" />;
  }
};

const Hair: React.FC<{spec: CharacterSpec}> = ({spec}) => {
  const c = spec.hair;
  switch (spec.hairStyle) {
    case 'cap':
      return (
        <g>
          <path d="M64 82 Q62 38 104 36 Q144 38 142 82 L142 86 L64 86 Z" fill={spec.cap ?? c} />
          <rect x="98" y="66" width="58" height="9" rx="4" fill={spec.cap ?? c} />
        </g>
      );
    case 'bun':
      return (
        <g fill={c}>
          <path d="M64 86 Q60 34 104 32 Q146 34 142 86 Q140 54 116 48 Q82 42 70 62 Q65 70 64 86 Z" />
          <circle cx="70" cy="36" r="13" />
        </g>
      );
    case 'curly':
      return (
        <g fill={c}>
          {[70, 84, 98, 112, 126, 138].map((x, i) => (
            <circle key={i} cx={x} cy={44 + (i % 2) * 5 - Math.abs(i - 2.5) * 2} r={13} />
          ))}
          <rect x="62" y="44" width="82" height="22" rx="10" />
        </g>
      );
    case 'buzz':
      return <path d="M65 78 Q64 40 104 38 Q143 40 141 78 Q138 52 104 50 Q70 52 65 78 Z" fill={c} />;
    case 'none':
      return null;
    default: // neat
      return (
        <path
          d="M64 86 Q59 34 104 32 Q148 34 142 86 Q141 55 117 48 Q84 41 71 60 Q65 69 64 86 Z"
          fill={c}
        />
      );
  }
};

const Leg: React.FC<{
  side: 'near' | 'far';
  hip: number;
  knee: number;
  spec: CharacterSpec;
}> = ({side, hip, knee, spec}) => {
  const far = side === 'far';
  // SIGN FIX: SVG rotate() is clockwise in screen space, so a limb pointing
  // DOWN rotates toward −x (backward) for positive angles. Pose space says
  // hip + = forward and knee − = backward, so both leg rotations must be
  // NEGATED to render as documented. The old code used the raw values,
  // which swung the thigh backward for a "forward" pose and bent the shin
  // FORWARD at the knee — the broken-leg / moonwalk look.
  return (
    <g
      transform={`translate(${far ? 93 : 107} 262) rotate(${-hip})`}
      opacity={far ? 0.72 : 1}
    >
      <rect x="-10" y="-4" width="20" height="82" rx="9" fill={spec.bottom} />
      <g transform={`translate(0 78) rotate(${-knee})`}>
        <rect x="-8" y="-2" width="17" height="78" rx="8" fill={spec.bottom} />
        {/* foot, toe toward +x */}
        <rect x="-9" y="66" width="31" height="12" rx="5" fill={spec.shoes} />
      </g>
    </g>
  );
};

const Arm: React.FC<{
  side: 'near' | 'far';
  sh: number;
  el: number;
  spec: CharacterSpec;
}> = ({side, sh, el, spec}) => {
  const far = side === 'far';
  const sleeve = far ? spec.topDark : spec.top;
  return (
    <g
      transform={`translate(${far ? 94 : 108} 168) rotate(${sh})`}
      opacity={far ? 0.78 : 1}
    >
      <rect x="-9" y="-6" width="19" height="62" rx="9" fill={sleeve} />
      <g transform={`translate(0 56) rotate(${el})`}>
        <rect x="-8" y="-4" width="16" height="54" rx="8" fill={sleeve} />
        <circle cx="1" cy="52" r="9.5" fill={spec.skin} />
      </g>
    </g>
  );
};

export const CharacterRig: React.FC<{
  spec: CharacterSpec;
  pose: Pose;
  detail?: 'full' | 'low';
  flip?: boolean;
  height?: number;
}> = ({spec, pose: rawPose, detail = 'full', flip = false, height = 420}) => {
  const pose = sanitizePose(rawPose); // no scene can render a broken joint
  const w = BUILD_W[spec.build];
  const fx = -pose.headTurn * 4.5; // face features shift with the turn
  // HEAD STABILISATION: a real head counter-tilts against the torso instead
  // of stacking its own tilt on top of the lean (lean 8 + tilt 19 used to
  // render as a 27° slumped, "broken-neck" head). The rendered head angle
  // removes 45% of the lean and is hard-clamped to a natural nod range.
  const headRenderTilt = Math.max(-16, Math.min(20, pose.headTilt - pose.lean * 0.45));
  const eyeRy = Math.max(0.4, 6 * pose.eyeOpen);
  const browY = 76 - pose.browRaise * 5;
  const browInnerY = browY + pose.browAngle * 5.5;
  const browOuterY = browY - pose.browAngle * 2;
  const width = height * (200 / 420);
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 200 420"
      style={flip ? {transform: 'scaleX(-1)'} : undefined}
    >
      <g transform={`translate(0 ${pose.rootY})`}>
        {/* far limbs behind the torso */}
        <Leg side="far" hip={pose.legFar.hip} knee={pose.legFar.knee} spec={spec} />
        <Arm side="far" sh={pose.armFar.sh} el={pose.armFar.el} spec={spec} />
        {/* torso, leaning around the hip pivot */}
        <g transform={`rotate(${pose.lean} 100 262)`}>
          <path
            d={`M ${100 - w.hip} 266 Q ${100 - w.sh - 3} 210 ${100 - w.sh} 156
                Q 100 146 ${100 + w.sh} 156 Q ${100 + w.sh + 3} 210 ${100 + w.hip} 266
                Q 100 274 ${100 - w.hip} 266 Z`}
            fill={spec.top}
          />
          {spec.apron && (
            <path d="M 84 176 L 124 176 L 130 262 L 80 262 Z" fill="#C7B299" opacity="0.9" />
          )}
          {/* fixed neck base — does NOT rotate with the head, so the neck
              always emerges from the same anchored socket in the torso */}
          <rect x="87" y="124" width="27" height="38" rx="10" fill={spec.skin} />
          <path d="M84 163 L88 141 L114 141 L118 163 Q101 170 84 163 Z" fill={spec.topDark} opacity="0.5" />
          {/* collar */}
          <path d="M 88 152 L 103 168 L 118 152 L 110 148 L 103 156 L 96 148 Z" fill="#E8E2D2" opacity="0.85" />
          {/* head + a long neck, tilting around the BASE of the neck
              (101,150) so the bottom of the neck stays planted while the
              head nods above it — never detached, never counter-rotating */}
          <g transform={`translate(${pose.headTurn * 2} 0) rotate(${headRenderTilt} 101 150)`}>
            <rect x="89" y="112" width="24" height="44" rx="9" fill={spec.skin} />
            <rect x="64" y="42" width="78" height="92" rx="31" fill={spec.skin} />
            <circle cx="66" cy="92" r="8" fill={spec.skin} />
            <Hair spec={spec} />
            {detail === 'full' && (
              <g>
                {/* nose */}
                <path d={`M ${137 + fx} 98 L ${143 + fx} 108 Q ${139 + fx} 112 ${134 + fx} 110`} fill="none" stroke="#B97F4E" strokeWidth="4" strokeLinecap="round" />
                {/* eyes */}
                <ellipse cx={121 + fx} cy={93} rx={5} ry={eyeRy} fill="#191410" />
                <ellipse cx={103 + fx} cy={93} rx={4} ry={Math.max(0.4, 5 * pose.eyeOpen)} fill="#191410" />
                {/* brows: outer end at left, inner end (nose side) at right */}
                <line x1={109 + fx} y1={browOuterY} x2={133 + fx} y2={browInnerY} stroke={spec.hair === '#1B2947' ? '#10182A' : spec.hair} strokeWidth="5" strokeLinecap="round" />
                <line x1={93 + fx} y1={browOuterY + 1} x2={111 + fx} y2={browInnerY + 1} stroke={spec.hair === '#1B2947' ? '#10182A' : spec.hair} strokeWidth="4.4" strokeLinecap="round" />
                <MouthPath pose={pose} fx={fx} />
                {spec.glasses && (
                  <g fill="rgba(255,255,255,0.06)" stroke="#101418" strokeWidth="4.4">
                    <rect x={109 + fx} y={80} width="27" height="25" rx="8" />
                    <rect x={91 + fx} y={80} width="23" height="25" rx="8" />
                    <line x1={114 + fx} y1={88} x2={109 + fx} y2={88} />
                    <line x1={91 + fx} y1={87} x2={68} y2={84} />
                  </g>
                )}
              </g>
            )}
          </g>
        </g>
        {/* near limbs in front */}
        <Leg side="near" hip={pose.legNear.hip} knee={pose.legNear.knee} spec={spec} />
        <Arm side="near" sh={pose.armNear.sh} el={pose.armNear.el} spec={spec} />
      </g>
    </svg>
  );
};
