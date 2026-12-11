import React from 'react';
import {useCurrentFrame} from 'remotion';

// ── INK-ON-PAPER RIG — The Dancing Plague of 1518 ─────────────────────────
// Every figure is a procedural 2-bone skeleton (shoulder/elbow, hip/knee)
// posed by pure functions of the frame. Limbs genuinely articulate: dance
// steps, arm flourishes, walk cycles, collapses. Lines are drawn as
// quadratic paths whose control points jitter deterministically every 2
// frames — the classic hand-drawn "line boil" — so nothing is ever a
// static pasted image.

export const PAPER = '#f5edd8';
export const PAPER_DARK = '#eadfc6';
export const INK = '#221812';
export const INK_SOFT = 'rgba(34,24,18,0.55)';
export const INK_FAINT = 'rgba(34,24,18,0.30)';
export const RED = '#b3231b';

// deterministic hash → [0,1)
export const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
// line-boil wobble: changes every 2 frames, ±amp units
export const wob = (frame: number, seed: number, amp = 1.6) =>
  (hash(seed * 91.7 + Math.floor(frame / 2) * 17.31) - 0.5) * 2 * amp;

const rad = (deg: number) => (deg * Math.PI) / 180;
// segment endpoint: from joint (x,y), angle measured from straight-down
// (screen coords, y down), positive angle swings toward +x.
const seg = (x: number, y: number, deg: number, len: number): [number, number] => [
  x + Math.sin(rad(deg)) * len,
  y + Math.cos(rad(deg)) * len,
];

type Pt = [number, number];

// One ink stroke: slightly bowed quadratic path with boiling control point.
export const Stroke: React.FC<{
  a: Pt;
  b: Pt;
  frame: number;
  seed: number;
  w?: number;
  color?: string;
  bow?: number;
  opacity?: number;
}> = ({a, b, frame, seed, w = 5, color = INK, bow = 0.06, opacity = 1}) => {
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.max(1, Math.hypot(dx, dy));
  const nx = -dy / len;
  const ny = dx / len;
  const off = len * bow + wob(frame, seed, 1.1);
  const cx = mx + nx * off;
  const cy = my + ny * off;
  return (
    <path
      d={`M ${a[0].toFixed(1)} ${a[1].toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`}
      stroke={color}
      strokeWidth={w}
      strokeLinecap="round"
      fill="none"
      opacity={opacity}
    />
  );
};

export type Pose =
  | 'dance' // arms up, stepping bounce
  | 'dance2' // arms out, spin illusion via scaleX
  | 'walk'
  | 'idle'
  | 'musician' // drum at belly, alternating stick hits
  | 'point' // one arm raised, presenting
  | 'hold' // strong man: both arms forward-up, bracing
  | 'pray'; // kneeling, hands together

type PoseOut = {
  armL: [number, number];
  armR: [number, number];
  legL: [number, number];
  legR: [number, number];
  lean: number;
  bob: number;
  hipDrop: number;
  headTilt: number;
};

const poseAt = (pose: Pose, t: number): PoseOut => {
  const TAU = Math.PI * 2;
  switch (pose) {
    case 'dance': {
      const c = t * 1.9 * TAU; // ~1.9 steps/sec
      const liftL = Math.max(0, Math.sin(c));
      const liftR = Math.max(0, Math.sin(c + Math.PI));
      return {
        legL: [Math.sin(c) * 24, -liftL * 46],
        legR: [Math.sin(c + Math.PI) * 24, -liftR * 46],
        armL: [-148 + Math.sin(c * 0.5) * 22, -18 + Math.sin(c) * 14],
        armR: [150 + Math.cos(c * 0.5) * 22, 18 - Math.cos(c) * 14],
        lean: Math.sin(c * 0.5) * 5,
        bob: -Math.abs(Math.sin(c)) * 5,
        hipDrop: 0,
        headTilt: Math.sin(c * 0.5 + 1) * 6,
      };
    }
    case 'dance2': {
      const c = t * 1.6 * TAU;
      const liftL = Math.max(0, Math.sin(c));
      const liftR = Math.max(0, Math.sin(c + Math.PI));
      return {
        legL: [Math.sin(c) * 20, -liftL * 40],
        legR: [Math.sin(c + Math.PI) * 20, -liftR * 40],
        armL: [-96 + Math.sin(c) * 10, -8],
        armR: [96 - Math.sin(c) * 10, 8],
        lean: Math.sin(c) * 3,
        bob: -Math.abs(Math.cos(c)) * 4,
        hipDrop: 0,
        headTilt: 0,
      };
    }
    case 'walk': {
      const c = t * 1.7 * TAU;
      return {
        legL: [Math.sin(c) * 27, -Math.max(0, -Math.cos(c)) * 34],
        legR: [Math.sin(c + Math.PI) * 27, -Math.max(0, Math.cos(c)) * 34],
        armL: [Math.sin(c + Math.PI) * 18, -6],
        armR: [Math.sin(c) * 18, -6],
        lean: 4,
        bob: -Math.abs(Math.sin(c)) * 2.5,
        hipDrop: 0,
        headTilt: 0,
      };
    }
    case 'musician': {
      const hit = t * 5.2 * TAU;
      return {
        legL: [-9, 0],
        legR: [11, 0],
        armL: [-52 + Math.max(0, Math.sin(hit)) * 16, -38],
        armR: [52 + Math.max(0, Math.sin(hit + Math.PI)) * 16, 38],
        lean: 3,
        bob: -Math.abs(Math.sin(hit)) * 1.2,
        hipDrop: 0,
        headTilt: Math.sin(t * 0.9) * 4,
      };
    }
    case 'point':
      return {
        legL: [-7, 0],
        legR: [9, 0],
        armL: [-12, -8],
        armR: [118 + Math.sin(t * 1.3) * 5, 6],
        lean: -2,
        bob: 0,
        hipDrop: 0,
        headTilt: -4,
      };
    case 'hold': {
      const c = t * 1.9 * TAU;
      return {
        legL: [-14, -4],
        legR: [16, -4],
        armL: [-90 + Math.sin(c) * 7, -14],
        armR: [90 - Math.sin(c) * 7, 14],
        lean: Math.sin(c) * 2.5,
        bob: -Math.abs(Math.sin(c)) * 1.6,
        hipDrop: 0,
        headTilt: 0,
      };
    }
    case 'pray':
      return {
        legL: [0, 0],
        legR: [0, 0],
        armL: [-38, -52],
        armR: [38, 52],
        lean: 13,
        bob: Math.sin(t * 0.8) * 1.2,
        hipDrop: 40,
        headTilt: 16,
      };
    default: // idle — breathing sway, never fully still
      return {
        legL: [-5, 0],
        legR: [6, 0],
        armL: [-9 + Math.sin(t * 1.1) * 3.5, -5],
        armR: [9 - Math.cos(t * 0.9) * 3.5, -5],
        lean: Math.sin(t * 0.7) * 1.6,
        bob: Math.sin(t * 1.1) * 1.1,
        hipDrop: 0,
        headTilt: Math.sin(t * 0.5) * 3,
      };
  }
};

// ── The figure ────────────────────────────────────────────────────────────
// Local space: ground at (0,0), figure ~185 units tall. `fall` 0→1 rotates
// the whole body down around the ground point and sprawls the limbs — a
// collapse is a pose transition, not a cut.
export const Figure: React.FC<{
  x: number;
  y: number; // ground point, in parent SVG coords
  h?: number; // height px in parent coords (figure drawn 185 units tall)
  pose?: Pose;
  phase?: number;
  speed?: number;
  flip?: boolean;
  color?: string;
  w?: number;
  fall?: number; // 0 standing … 1 lying
  dress?: boolean; // skirt + headscarf (Troffea)
  face?: 'o' | 'worried' | 'calm' | null;
  redShoes?: boolean;
  seed?: number;
  opacity?: number;
}> = ({
  x,
  y,
  h = 300,
  pose = 'idle',
  phase = 0,
  speed = 1,
  flip = false,
  color = INK,
  w = 5,
  fall = 0,
  dress = false,
  face = null,
  redShoes = false,
  seed = 1,
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const p = poseAt(pose, t * speed + phase);
  const k = h / 185;
  const f = Math.min(1, Math.max(0, fall));
  const fe = f * f * (3 - 2 * f); // smoothstep

  // sprawled limb targets when fallen
  const sprawl: PoseOut = {
    armL: [-58, -24],
    armR: [66, 18],
    legL: [-16, -10],
    legR: [22, -26],
    lean: 0,
    bob: 0,
    hipDrop: 0,
    headTilt: 24,
  };
  const mix = (a: [number, number], b: [number, number]): [number, number] => [
    a[0] + (b[0] - a[0]) * fe,
    a[1] + (b[1] - a[1]) * fe,
  ];
  const armL = mix(p.armL, sprawl.armL);
  const armR = mix(p.armR, sprawl.armR);
  const legL = mix(p.legL, sprawl.legL);
  const legR = mix(p.legR, sprawl.legR);
  const lean = p.lean * (1 - fe);
  const bob = p.bob * (1 - fe);
  const hipDrop = p.hipDrop;

  // joints (local units, y up-negative from ground)
  const hip: Pt = [0, -88 + hipDrop + bob];
  const chest: Pt = [Math.sin(rad(lean)) * 40, hip[1] - Math.cos(rad(lean)) * 40];
  const neck: Pt = [Math.sin(rad(lean)) * 52, hip[1] - Math.cos(rad(lean)) * 52];
  const headC: Pt = [
    neck[0] + Math.sin(rad(lean + p.headTilt * (1 - fe) + sprawl.headTilt * fe)) * 17,
    neck[1] - Math.cos(rad(lean)) * 17,
  ];
  const shL: Pt = [chest[0] - 6, chest[1] + 2];
  const shR: Pt = [chest[0] + 6, chest[1] + 2];
  const elL = seg(shL[0], shL[1], armL[0], 33);
  const haL = seg(elL[0], elL[1], armL[0] + armL[1], 31);
  const elR = seg(shR[0], shR[1], armR[0], 33);
  const haR = seg(elR[0], elR[1], armR[0] + armR[1], 31);

  let knL: Pt, ftL: Pt, knR: Pt, ftR: Pt;
  if (pose === 'pray' && fe < 0.5) {
    // kneeling: knees on the ground, shins flat behind
    knL = [-7, -3];
    ftL = [-36, -1];
    knR = [8, -3];
    ftR = [-30, -1];
  } else {
    knL = seg(hip[0] - 4, hip[1], legL[0], 43);
    ftL = seg(knL[0], knL[1], legL[0] + legL[1], 43);
    knR = seg(hip[0] + 4, hip[1], legR[0], 43);
    ftR = seg(knR[0], knR[1], legR[0] + legR[1], 43);
  }

  const spin =
    pose === 'dance2' && fe < 0.5
      ? 0.8 + 0.2 * Math.abs(Math.cos((t * speed + phase) * 1.6 * Math.PI * 2))
      : 1;
  const rot = fe * 86 * (flip ? -1 : 1);

  return (
    <g
      transform={`translate(${x} ${y}) scale(${(flip ? -k : k) * (spin < 0.12 ? 0.12 : spin)} ${k}) rotate(${rot})`}
      opacity={opacity}
    >
      {/* legs */}
      <Stroke a={[hip[0] - 4, hip[1]]} b={knL} frame={frame} seed={seed + 1} w={w} color={color} />
      <Stroke a={knL} b={ftL} frame={frame} seed={seed + 2} w={w} color={color} />
      <Stroke a={[hip[0] + 4, hip[1]]} b={knR} frame={frame} seed={seed + 3} w={w} color={color} />
      <Stroke a={knR} b={ftR} frame={frame} seed={seed + 4} w={w} color={color} />
      {/* feet ticks */}
      <Stroke a={ftL} b={[ftL[0] + 9, ftL[1]]} frame={frame} seed={seed + 5} w={w} color={redShoes ? RED : color} />
      <Stroke a={ftR} b={[ftR[0] + 9, ftR[1]]} frame={frame} seed={seed + 6} w={w} color={redShoes ? RED : color} />
      {/* dress skirt */}
      {dress && (
        <>
          <Stroke a={hip} b={[-24, -34]} frame={frame} seed={seed + 7} w={w} color={color} />
          <Stroke a={hip} b={[24, -34]} frame={frame} seed={seed + 8} w={w} color={color} />
          <Stroke a={[-24, -34]} b={[24, -34]} frame={frame} seed={seed + 9} w={w * 0.8} color={color} />
        </>
      )}
      {/* torso */}
      <Stroke a={hip} b={chest} frame={frame} seed={seed + 10} w={w + 0.6} color={color} />
      <Stroke a={chest} b={neck} frame={frame} seed={seed + 11} w={w} color={color} />
      {/* arms */}
      <Stroke a={shL} b={elL} frame={frame} seed={seed + 12} w={w} color={color} />
      <Stroke a={elL} b={haL} frame={frame} seed={seed + 13} w={w} color={color} />
      <Stroke a={shR} b={elR} frame={frame} seed={seed + 14} w={w} color={color} />
      <Stroke a={elR} b={haR} frame={frame} seed={seed + 15} w={w} color={color} />
      {/* drum for the musician */}
      {pose === 'musician' && (
        <>
          <ellipse cx={0} cy={-96} rx={24} ry={15} fill={PAPER} stroke={color} strokeWidth={w * 0.85} />
          <Stroke a={haL} b={[-10, -104]} frame={frame} seed={seed + 16} w={w * 0.7} color={color} />
          <Stroke a={haR} b={[10, -104]} frame={frame} seed={seed + 17} w={w * 0.7} color={color} />
        </>
      )}
      {/* head */}
      <circle
        cx={headC[0] + wob(frame, seed + 18, 0.7)}
        cy={headC[1] + wob(frame, seed + 19, 0.7)}
        r={16.5}
        fill={PAPER}
        stroke={color}
        strokeWidth={w}
      />
      {dress && (
        <path
          d={`M ${headC[0] - 17} ${headC[1] - 4} A 17.5 17.5 0 0 1 ${headC[0] + 17} ${headC[1] - 4}`}
          stroke={color}
          strokeWidth={w}
          fill="none"
          strokeLinecap="round"
        />
      )}
      {face && (
        <g fill={color}>
          <circle cx={headC[0] - 5.5} cy={headC[1] - 2} r={1.9} />
          <circle cx={headC[0] + 5.5} cy={headC[1] - 2} r={1.9} />
          {face === 'o' && <circle cx={headC[0]} cy={headC[1] + 6.5} r={3.4} fill="none" stroke={color} strokeWidth={2.2} />}
          {face === 'worried' && (
            <path d={`M ${headC[0] - 4.5} ${headC[1] + 8} Q ${headC[0]} ${headC[1] + 4.5} ${headC[0] + 4.5} ${headC[1] + 8}`} stroke={color} strokeWidth={2.2} fill="none" strokeLinecap="round" />
          )}
          {face === 'calm' && (
            <path d={`M ${headC[0] - 4} ${headC[1] + 5.5} Q ${headC[0]} ${headC[1] + 8.5} ${headC[0] + 4} ${headC[1] + 5.5}`} stroke={color} strokeWidth={2.2} fill="none" strokeLinecap="round" />
          )}
        </g>
      )}
    </g>
  );
};

// ── Scenery ───────────────────────────────────────────────────────────────

// Far skyline: Strasbourg rooftops + the cathedral's single spire.
export const Skyline: React.FC<{color?: string; opacity?: number}> = ({color = INK, opacity = 0.5}) => {
  const frame = useCurrentFrame();
  const roofs: [number, number, number][] = [
    // x, base width, height
    [-40, 210, 120], [150, 170, 90], [305, 230, 140], [760, 190, 105], [930, 220, 130],
  ];
  return (
    <g opacity={opacity} stroke={color} fill="none" strokeLinecap="round">
      {roofs.map(([rx, rw, rh], i) => (
        <g key={i}>
          <path d={`M ${rx} 620 L ${rx} ${620 - rh + 40} L ${rx + rw / 2} ${620 - rh} L ${rx + rw} ${620 - rh + 40} L ${rx + rw} 620`} strokeWidth={4} />
        </g>
      ))}
      {/* cathedral: tall nave + one spire */}
      <path d={`M 520 620 L 520 400 L 545 360 L 570 400 L 570 620`} strokeWidth={4.5} />
      <path d={`M 545 360 L 545 235`} strokeWidth={4.5} />
      <path d={`M 533 268 L 557 268 M 545 218 L 545 196 M 537 206 L 553 206`} strokeWidth={3.6} />
      {/* drifting cloud strokes */}
      {[0, 1, 2].map((i) => {
        const cx = ((hash(i * 7.3) * 1300 + frame * (0.14 + i * 0.05)) % 1250) - 100;
        const cy = 120 + i * 74;
        return (
          <path key={i} d={`M ${cx} ${cy} q 34 -16 68 0 q 26 -12 48 2`} strokeWidth={3.4} opacity={0.7} />
        );
      })}
    </g>
  );
};

// Mid layer: a row of half-timbered houses (deterministic, seeded variety).
export const Houses: React.FC<{y?: number; color?: string}> = ({y = 1180, color = INK}) => {
  const frame = useCurrentFrame();
  const houses = [
    {x: -30, w: 250, h: 430},
    {x: 205, w: 215, h: 360},
    {x: 405, w: 265, h: 470},
    {x: 655, w: 225, h: 385},
    {x: 865, w: 250, h: 445},
  ];
  return (
    <g stroke={color} fill="none" strokeLinecap="round">
      {houses.map((hs, i) => {
        const top = y - hs.h;
        const ridge = top - 78;
        const seed = 40 + i * 13;
        return (
          <g key={i}>
            <Stroke a={[hs.x, y]} b={[hs.x, top]} frame={frame} seed={seed} w={5} bow={0.012} />
            <Stroke a={[hs.x + hs.w, y]} b={[hs.x + hs.w, top]} frame={frame} seed={seed + 1} w={5} bow={0.012} />
            <Stroke a={[hs.x - 14, top]} b={[hs.x + hs.w / 2, ridge]} frame={frame} seed={seed + 2} w={5.4} bow={0.02} />
            <Stroke a={[hs.x + hs.w + 14, top]} b={[hs.x + hs.w / 2, ridge]} frame={frame} seed={seed + 3} w={5.4} bow={0.02} />
            {/* timber beams */}
            {[0.34, 0.62, 0.86].map((fy, j) => (
              <Stroke key={j} a={[hs.x + 4, y - hs.h * fy]} b={[hs.x + hs.w - 4, y - hs.h * fy]} frame={frame} seed={seed + 4 + j} w={3.4} bow={0.01} />
            ))}
            <Stroke a={[hs.x + hs.w * 0.3, y]} b={[hs.x + hs.w * 0.42, top + 8]} frame={frame} seed={seed + 7} w={3.2} bow={0.01} />
            <Stroke a={[hs.x + hs.w * 0.72, y]} b={[hs.x + hs.w * 0.6, top + 8]} frame={frame} seed={seed + 8} w={3.2} bow={0.01} />
            {/* windows */}
            {[0.45, 0.72].map((fy, j) => (
              <rect key={j} x={hs.x + hs.w * (0.34 + j * 0.24)} y={y - hs.h * fy} width={30} height={40} strokeWidth={3.4} fill={PAPER} />
            ))}
            {/* door */}
            <rect x={hs.x + hs.w / 2 - 24} y={y - 96} width={48} height={96} strokeWidth={3.8} fill="none" />
          </g>
        );
      })}
    </g>
  );
};

// Cobblestone ground: rows of arcs + a street edge line.
export const Ground: React.FC<{y?: number; color?: string}> = ({y = 1180, color = INK}) => {
  const frame = useCurrentFrame();
  const arcs: React.ReactNode[] = [];
  for (let row = 0; row < 5; row++) {
    const ry = y + 42 + row * 56;
    const off = row % 2 ? 44 : 0;
    for (let cx = -30 + off; cx < 1120; cx += 88) {
      arcs.push(
        <path
          key={`${row}-${cx}`}
          d={`M ${cx} ${ry} q 22 -17 44 0`}
          stroke={INK_FAINT}
          strokeWidth={3}
          fill="none"
        />
      );
    }
  }
  return (
    <g>
      <Stroke a={[-30, y]} b={[1110, y]} frame={frame} seed={77} w={5.4} bow={0.004} />
      {arcs}
    </g>
  );
};

// Wooden stage: planks rise into place (build 0→1), posts + a back rail.
export const Stage: React.FC<{build: number; y?: number}> = ({build, y = 1180}) => {
  const frame = useCurrentFrame();
  const b = Math.min(1, Math.max(0, build));
  const topY = y - 118 * b;
  return (
    <g>
      {[0, 1, 2, 3].map((i) => {
        const px = 150 + i * 260;
        return (
          <Stroke key={i} a={[px, y]} b={[px, topY + 8]} frame={frame} seed={90 + i} w={7} bow={0.01} opacity={b} />
        );
      })}
      {[0, 1, 2].map((i) => (
        <Stroke key={i} a={[110, topY + i * 20]} b={[970, topY + i * 20]} frame={frame} seed={95 + i} w={6} bow={0.006} opacity={b} />
      ))}
      <Stroke a={[110, topY]} b={[110, topY - 120 * b]} frame={frame} seed={99} w={6} bow={0.01} opacity={b} />
      <Stroke a={[970, topY]} b={[970, topY - 120 * b]} frame={frame} seed={100} w={6} bow={0.01} opacity={b} />
      <Stroke a={[110, topY - 120 * b]} b={[970, topY - 120 * b]} frame={frame} seed={101} w={5} bow={0.006} opacity={b} />
    </g>
  );
};

// Hills + the little shrine chapel of St Vitus (Saverne).
export const ShrineScene: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <g stroke={INK} fill="none" strokeLinecap="round">
      <path d="M -40 900 Q 240 760 520 880 T 1120 830" strokeWidth={4.4} opacity={0.55} />
      <path d="M -40 1060 Q 300 940 620 1030 T 1120 990" strokeWidth={5} />
      {/* chapel on the hill */}
      <g transform="translate(700 792) scale(1.13)">
        <Stroke a={[-70, 130]} b={[-70, 10]} frame={frame} seed={120} w={5.4} bow={0.01} />
        <Stroke a={[70, 130]} b={[70, 10]} frame={frame} seed={121} w={5.4} bow={0.01} />
        <Stroke a={[-84, 12]} b={[0, -52]} frame={frame} seed={122} w={5.6} bow={0.02} />
        <Stroke a={[84, 12]} b={[0, -52]} frame={frame} seed={123} w={5.6} bow={0.02} />
        <Stroke a={[0, -52]} b={[0, -92]} frame={frame} seed={124} w={5} bow={0} />
        <Stroke a={[-13, -76]} b={[13, -76]} frame={frame} seed={125} w={5} bow={0} />
        <path d="M -20 130 L -20 62 A 20 20 0 0 1 20 62 L 20 130" strokeWidth={4.4} />
        <circle cx={0} cy={26} r={11} strokeWidth={3.8} />
      </g>
      {/* winding path dashes */}
      <path d="M 60 1560 Q 300 1330 470 1210 T 700 950" strokeWidth={4} strokeDasharray="16 14" opacity={0.6} />
      {/* sun + birds */}
      <g stroke={INK} fill="none" strokeLinecap="round" opacity={0.8}>
        <circle cx={185} cy={295} r={50} strokeWidth={4.6} />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <line key={a} x1={185 + Math.cos((a * Math.PI) / 180) * 66} y1={295 + Math.sin((a * Math.PI) / 180) * 66} x2={185 + Math.cos((a * Math.PI) / 180) * 86} y2={295 + Math.sin((a * Math.PI) / 180) * 86} strokeWidth={4.4} />
        ))}
        <path d="M 420 210 q 20 -13 40 0 q 20 -13 40 0" strokeWidth={3.6} opacity={0.6} />
        <path d="M 520 268 q 15 -10 30 0 q 15 -10 30 0" strokeWidth={3.2} opacity={0.5} />
      </g>
      {/* wagon: box, two wheels, shafts */}
      <g transform="translate(215 1470)">
        <Stroke a={[-95, -58]} b={[95, -58]} frame={frame} seed={130} w={6} bow={0.01} />
        <Stroke a={[-95, -58]} b={[-95, 6]} frame={frame} seed={131} w={6} bow={0.01} />
        <Stroke a={[95, -58]} b={[95, 6]} frame={frame} seed={132} w={6} bow={0.01} />
        <Stroke a={[-95, 6]} b={[95, 6]} frame={frame} seed={133} w={6} bow={0.01} />
        <circle cx={-58} cy={26} r={25} strokeWidth={5} fill={PAPER} />
        <circle cx={58} cy={26} r={25} strokeWidth={5} fill={PAPER} />
        <Stroke a={[95, -20]} b={[168, 4]} frame={frame} seed={134} w={5} bow={0.02} />
      </g>
    </g>
  );
};

// A rye stalk for the ergot theory card.
export const RyeStalk: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => {
  const frame = useCurrentFrame();
  const grains: React.ReactNode[] = [];
  for (let i = 0; i < 7; i++) {
    const gy = -150 + i * 17;
    grains.push(
      <g key={i}>
        <ellipse cx={-11} cy={gy} rx={8} ry={13} transform={`rotate(-32 -11 ${gy})`} fill={PAPER} stroke={INK} strokeWidth={3.4} />
        <ellipse cx={11} cy={gy} rx={8} ry={13} transform={`rotate(32 11 ${gy})`} fill={PAPER} stroke={INK} strokeWidth={3.4} />
      </g>
    );
  }
  // one blackened, ergot-infected kernel — the poison, in the accent red ring
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Stroke a={[0, 60]} b={[3, -140]} frame={frame} seed={150} w={5} bow={0.02} />
      {grains}
      <ellipse cx={0} cy={-168} rx={8} ry={15} fill={INK} stroke={RED} strokeWidth={3.4} />
      <path d="M -3 -140 L -16 -196 M 4 -138 L 12 -198" stroke={INK} strokeWidth={2.6} />
    </g>
  );
};

// Paper backdrop: warm paper, grain specks, soft vignette. Static except
// for a barely-perceptible light breathing so the frame is never dead.
export const PaperBG: React.FC<{tint?: string; tintOpacity?: number}> = ({tint, tintOpacity = 0}) => {
  const specks = React.useMemo(() => {
    const out: {cx: number; cy: number; r: number; o: number}[] = [];
    for (let i = 0; i < 46; i++) {
      out.push({cx: hash(i * 3.1) * 1080, cy: hash(i * 7.7) * 1920, r: 1 + hash(i * 5.3) * 2.2, o: 0.05 + hash(i * 9.1) * 0.08});
    }
    return out;
  }, []);
  return (
    <div style={{position: 'absolute', inset: 0, backgroundColor: PAPER, overflow: 'hidden'}}>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {specks.map((s, i) => (
          <circle key={i} cx={s.cx} cy={s.cy} r={s.r} fill={INK} opacity={s.o} />
        ))}
      </svg>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(ellipse 120% 90% at 50% 42%, rgba(0,0,0,0) 55%, rgba(84,58,20,0.16) 100%)',
        }}
      />
      {tint && (
        <div style={{position: 'absolute', inset: 0, backgroundColor: tint, opacity: tintOpacity}} />
      )}
    </div>
  );
};
