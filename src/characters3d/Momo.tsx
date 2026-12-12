// Momo — baby monkey, character #2, built ENTIRELY from code (three.js).
// Research 2026-12-12: no free ready-made monkey matched the cast style
// (Kenney Cube Pets monkey = CC0 animated but quadruped box, no head/arms;
// Quaternius animals = CC0 rigged but no monkey; Poly Pizza monkeys = static
// CC-BY low-poly; Gobkit proboscis = CC0 rigged quadruped; vinish capuchin =
// CC-BY 4.0 realistic quadruped). So Momo is code-built at Milo v4 quality
// for a consistent cast. Forward = +X, up = +Y, ground y = 0.
// Deterministic: pose is a pure function of frame.
import React, {useMemo} from 'react';
import * as THREE from 'three';

export type MomoExpressionName =
  | 'happy' | 'surprised' | 'sad' | 'laughing' | 'sleepy' | 'determined';

export type MomoPose = {
  walkPhase?: number;
  walkAmp?: number; // 0 standing .. 1 full walk
  armRaise?: number; // 0 arms down .. 1 both arms up (cheer)
  wave?: number; // 0..1 right-arm wave amount
  earWiggle?: number; // -1..1
  tailCurl?: number; // 0..1 extra curl
  headYaw?: number;
  headPitch?: number;
  headTilt?: number;
  blink?: number;
  sit?: number; // 0 standing .. 1 sitting
  bounce?: number;
  expressions?: Partial<Record<MomoExpressionName, number>>;
};

export const MOMO_LEG_LEN = 0.5;
export const MOMO_SWING_AMP = 0.5;
export const momoWalkSpeed = (freq: number, amp = 1) =>
  4 * MOMO_LEG_LEN * Math.sin(MOMO_SWING_AMP * amp) * freq;

const FUR = '#9a6a44';
const FUR_DARK = '#7d5433';
const CREAM = '#f7e3c3';
const CREAM_DEEP = '#eecfa5';
const PINK = '#f4b8a0';
const BLUSH = '#f0a58e';
const DARK = '#2b2118';
const BROW = '#4a3421';
const MOUTH_LINE = '#6b4632';
const MOUTH_DARK = '#7d4453';
const TONGUE = '#e79cae';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const Skin: React.FC<{color?: string; rough?: number}> = ({color = FUR, rough = 0.62}) => (
  <meshPhysicalMaterial color={color} roughness={rough} metalness={0}
    sheen={0.5} sheenRoughness={0.7} sheenColor="#ffe9d2"
    clearcoat={0.05} clearcoatRoughness={0.85} />
);
const Mat: React.FC<{color: string; rough?: number}> = ({color, rough = 0.55}) => (
  <meshStandardMaterial color={color} roughness={rough} metalness={0} />
);
const Ball: React.FC<{
  p: [number, number, number]; s: [number, number, number];
  color?: string; rough?: number; rot?: [number, number, number]; skin?: boolean;
}> = ({p, s, color = FUR, rough, rot, skin = true}) => (
  <mesh position={p} scale={s} rotation={rot} castShadow receiveShadow>
    <sphereGeometry args={[1, 40, 28]} />
    {skin ? <Skin color={color} rough={rough} /> : <Mat color={color} rough={rough} />}
  </mesh>
);
const Capsule: React.FC<{
  p: [number, number, number]; r: number; len: number;
  color?: string; rot?: [number, number, number];
}> = ({p, r, len, color = FUR, rot}) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow>
    <capsuleGeometry args={[r, len, 10, 24]} />
    <Skin color={color} />
  </mesh>
);

// ---------- expressions (same system as Milo) ----------
type FaceParams = {
  browRaise: number; browInner: number; lidOpen: number; eyeScale: number;
  mouthOpen: number; mouthSmile: number; mouthO: number;
  earSpread: number; headPitchAdd: number; blushAmt: number;
};
const NEUTRAL: FaceParams = {
  browRaise: 0, browInner: 0, lidOpen: 1, eyeScale: 1, mouthOpen: 0.1,
  mouthSmile: 0.5, mouthO: 0, earSpread: 0, headPitchAdd: 0, blushAmt: 0.5,
};
const EXPRESSIONS: Record<MomoExpressionName, Partial<FaceParams>> = {
  happy: {browRaise: 0.4, lidOpen: 0.9, mouthOpen: 0.25, mouthSmile: 1, earSpread: 0.3, headPitchAdd: 0.05, blushAmt: 0.95},
  surprised: {browRaise: 1, lidOpen: 1.3, eyeScale: 1.15, mouthOpen: 0.6, mouthSmile: 0, mouthO: 1, earSpread: 0.8, headPitchAdd: 0.12, blushAmt: 0.4},
  sad: {browRaise: 0.3, browInner: 1, lidOpen: 0.5, mouthOpen: 0.05, mouthSmile: -1, earSpread: -0.5, headPitchAdd: -0.24, blushAmt: 0.25},
  laughing: {browRaise: 0.6, lidOpen: 0.05, mouthOpen: 1, mouthSmile: 1, earSpread: 0.6, headPitchAdd: 0.18, blushAmt: 1},
  sleepy: {browRaise: -0.35, lidOpen: 0.2, mouthOpen: 0.45, mouthSmile: 0.1, mouthO: 0.6, earSpread: -0.3, headPitchAdd: -0.16, blushAmt: 0.45},
  determined: {browRaise: -0.85, browInner: -1.4, lidOpen: 0.78, mouthOpen: 0.02, mouthSmile: -0.2, earSpread: 0.25, headPitchAdd: -0.05, blushAmt: 0.35},
};
const faceParams = (w?: Partial<Record<MomoExpressionName, number>>): FaceParams => {
  const out = {...NEUTRAL};
  if (!w) return out;
  (Object.keys(w) as MomoExpressionName[]).forEach((n) => {
    const weight = clamp01(w[n] ?? 0);
    if (!weight) return;
    const preset = EXPRESSIONS[n];
    (Object.keys(preset) as (keyof FaceParams)[]).forEach((k) => {
      out[k] = lerp(out[k], preset[k] as number, weight);
    });
  });
  return out;
};

// ---------- tapered tube (tail, brows, mouth) ----------
const tubeGeometry = (pts: THREE.Vector3[], radiusAt: (t: number) => number, radialSegs = 16) => {
  const curve = new THREE.CatmullRomCurve3(pts);
  const segs = Math.max(16, pts.length * 5);
  const pos: number[] = []; const idx: number[] = [];
  let prevN = new THREE.Vector3(0, 0, 1);
  const frames: {n: THREE.Vector3; b: THREE.Vector3}[] = [];
  for (let i = 0; i <= segs; i++) {
    const tan = curve.getTangentAt(i / segs).normalize();
    let n = prevN.clone().sub(tan.clone().multiplyScalar(prevN.dot(tan)));
    if (n.lengthSq() < 1e-6) n = new THREE.Vector3(1, 0, 0).cross(tan);
    n.normalize();
    frames.push({n, b: new THREE.Vector3().crossVectors(tan, n).normalize()});
    prevN = n;
  }
  for (let i = 0; i <= segs; i++) {
    const t = i / segs; const c = curve.getPointAt(t); const r = radiusAt(t);
    const {n, b} = frames[i];
    for (let j = 0; j <= radialSegs; j++) {
      const a = (j / radialSegs) * Math.PI * 2;
      pos.push(c.x + r * (Math.cos(a) * n.x + Math.sin(a) * b.x),
               c.y + r * (Math.cos(a) * n.y + Math.sin(a) * b.y),
               c.z + r * (Math.cos(a) * n.z + Math.sin(a) * b.z));
    }
  }
  for (let i = 0; i < segs; i++) for (let j = 0; j < radialSegs; j++) {
    const a = i * (radialSegs + 1) + j; const b = a + radialSegs + 1;
    idx.push(a, a + 1, b, b, a + 1, b + 1);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx); geo.computeVertexNormals();
  return geo;
};
const Tube: React.FC<{
  pts: [number, number, number][]; radiusAt: (t: number) => number;
  color?: string; rough?: number; skin?: boolean;
}> = ({pts, radiusAt, color = FUR, rough, skin = true}) => {
  const geo = useMemo(
    () => tubeGeometry(pts.map((p) => new THREE.Vector3(...p)), radiusAt),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [JSON.stringify(pts)],
  );
  return (
    <mesh geometry={geo} castShadow receiveShadow>
      {skin ? <Skin color={color} rough={rough} /> : <Mat color={color} rough={rough} />}
    </mesh>
  );
};

// ---------- leg ----------
const Leg: React.FC<{side: 1 | -1; phase: number; amp: number; sit: number}> = ({side, phase, amp, sit}) => {
  const swing = Math.sin(phase) * MOMO_SWING_AMP * amp * (1 - sit);
  const knee = Math.pow(Math.max(0, Math.cos(phase)), 1.3) * 0.9 * amp * (1 - sit);
  return (
    <group position={[0, 0.52 - sit * 0.34, side * 0.17]}
      rotation={[0, 0, -swing - sit * 1.25]}>
      <Capsule p={[0, -0.13, 0]} r={0.135} len={0.14} color={FUR} />
      <group position={[0, -0.26, 0]} rotation={[0, 0, knee + sit * 0.5]}>
        <Capsule p={[0, -0.1, 0]} r={0.11} len={0.1} color={FUR} />
        {/* foot — cream sole toes */}
        <group position={[0.02, -0.22, 0]} rotation={[0, 0, swing * 0.5 - knee * 0.3]}>
          <Ball p={[0.05, -0.02, 0]} s={[0.16, 0.09, 0.11]} color={FUR_DARK} />
          {[-0.06, 0, 0.06].map((dz) => (
            <Ball key={dz} p={[0.19, -0.045, dz]} s={[0.045, 0.04, 0.042]} color={CREAM} />
          ))}
        </group>
      </group>
    </group>
  );
};

// ---------- arm: shoulder pivot, elbow, hand with fingers ----------
const Arm: React.FC<{
  side: 1 | -1; swing: number; raise: number; wave: number; wavePhase: number; sit: number;
}> = ({side, swing, raise, wave, wavePhase, sit}) => {
  // raise lifts arm sideways-up; wave overrides right arm up + forearm wag
  const isWave = side === 1 ? wave : 0;
  const lift = Math.max(raise, isWave);
  // Arm hangs -Y. Sideways lift = rotation about X (outward-up);
  // walk swing = rotation about Z (forward-back).
  const shoulderZ = -swing * (1 - lift) - sit * 0.2;
  const shoulderX = -side * (0.22 + lift * 2.35);
  const elbow = (0.35 + lift * 0.2) * (1 - isWave) + isWave * (0.5 + Math.sin(wavePhase) * 0.55);
  return (
    <group position={[0.02, 1.06, side * 0.34]} rotation={[shoulderX, 0, shoulderZ]}>
      <Capsule p={[0, -0.16, 0]} r={0.105} len={0.18} color={FUR} />
      <group position={[0, -0.33, 0]} rotation={[0, 0, -elbow]}>
        <Capsule p={[0, -0.14, 0]} r={0.09} len={0.15} color={FUR} />
        {/* hand */}
        <group position={[0, -0.32, 0]}>
          <Ball p={[0, 0, 0]} s={[0.1, 0.11, 0.1]} color={CREAM_DEEP} />
          {[-0.055, 0, 0.055].map((dz) => (
            <Capsule key={dz} p={[0.01, -0.11, dz]} r={0.028} len={0.05} color={CREAM_DEEP} rot={[dz * 4, 0, 0.15]} />
          ))}
          <Capsule p={[0.07, -0.05, side * 0.07]} r={0.028} len={0.045} color={CREAM_DEEP} rot={[side * 0.7, 0, -0.6]} />
        </group>
      </group>
    </group>
  );
};

// ---------- ear: round, cream inner ----------
const Ear: React.FC<{side: 1 | -1; spread: number; wiggle: number}> = ({side, spread, wiggle}) => (
  <group position={[-0.05, 0.12, side * 0.4]}
    rotation={[side * (0.25 + spread * 0.35 + wiggle * 0.18), side * 0.35, 0]}>
    <Ball p={[0, 0, side * 0.05]} s={[0.07, 0.19, 0.19]} color={FUR} />
    <Ball p={[0.035, 0, side * 0.1]} s={[0.045, 0.135, 0.135]} color={PINK} rough={0.75} />
  </group>
);

// ---------- eye ----------
const Eye: React.FC<{side: 1 | -1; face: FaceParams; blink: number}> = ({side, face, blink}) => {
  const open = clamp01(face.lidOpen) * (1 - clamp01(blink));
  const wide = Math.max(0, face.lidOpen - 1);
  const h = (0.055 + open * 0.095) * face.eyeScale;
  return (
    <group position={[0.36, 0.1, side * 0.16]} rotation={[0, side * 0.22, 0]} scale={1 + wide * 0.12}>
      <Ball p={[0, 0, 0]} s={[0.055, h, 0.105 * face.eyeScale]} color="#ffffff" rough={0.18} skin={false} />
      <Ball p={[0.035, -0.008, 0]} s={[0.04, h * 0.88, 0.088 * face.eyeScale]} color="#5a3410" rough={0.15} skin={false} />
      <Ball p={[0.058, -0.008, 0]} s={[0.027, h * 0.6, 0.06 * face.eyeScale]} color="#241407" rough={0.12} skin={false} />
      <Ball p={[0.078, h * 0.38, 0.028]} s={[0.023, 0.023, 0.023]} color="#ffffff" rough={0.05} skin={false} />
      <Ball p={[0.073, -h * 0.35, -0.024]} s={[0.012, 0.012, 0.012]} color="#ffffff" rough={0.05} skin={false} />
      <Ball p={[-0.012, h * 1.15 - (1 - open) * h * 1.5, 0]} s={[0.06, 0.035, 0.1 * face.eyeScale]} color={CREAM} />
      <group position={[0.062, h * 0.8 - (1 - open) * h * 1.25, 0]}>
        {[-0.065, -0.022, 0.022, 0.065].map((dz, i) => (
          <Capsule key={i} p={[0.008, 0.024, dz * face.eyeScale]} r={0.008} len={0.028}
            color={DARK} rot={[dz * 5.5, 0, -0.85]} />
        ))}
      </group>
    </group>
  );
};

const Brow: React.FC<{side: 1 | -1; face: FaceParams}> = ({side, face}) => {
  const y = 0.285 + face.browRaise * 0.065;
  const innerDy = face.browInner * 0.055;
  const pts: [number, number, number][] = [
    [0.35, y + innerDy, side * 0.055],
    [0.38, y + 0.03 + innerDy * 0.4, side * 0.16],
    [0.33, y - 0.008, side * 0.26],
  ];
  return <Tube pts={pts} radiusAt={(t) => 0.018 * (1 - Math.abs(t - 0.5) * 0.7)} color={BROW} rough={0.6} skin={false} />;
};

// ---------- mouth on cream muzzle: smile line only, oval when open ----------
const Mouth: React.FC<{face: FaceParams}> = ({face}) => {
  const open = clamp01(face.mouthOpen);
  const smile = face.mouthSmile;
  const o = clamp01(face.mouthO);
  // Muzzle sphere center (0.3,-0.14) radii (0.24,0.2,0.26) in head space
  const surfX = (y: number, z: number) => {
    const q = 1 - Math.pow((y + 0.14) / 0.2, 2) - Math.pow(z / 0.26, 2);
    return 0.3 + 0.24 * Math.sqrt(Math.max(0.02, q));
  };
  const w = lerp(0.15, 0.055, o) * (0.85 + Math.abs(smile) * 0.2);
  const baseY = -0.24;
  const arcPts: [number, number, number][] = [];
  for (let i = 0; i < 9; i++) {
    const u = -1 + (2 * i) / 8;
    const z = u * w;
    const y = baseY + smile * 0.055 * u * u - open * 0.01 * (1 - u * u);
    arcPts.push([surfX(y, z) + 0.004, y, z]);
  }
  const laughOpen = clamp01((open - 0.8) / 0.2);
  const ovalAmt = Math.max(laughOpen, o);
  const ovalH = lerp(0.038, 0.05, o) * ovalAmt;
  const ovalW = lerp(w * 0.52, 0.055, o) * Math.max(ovalAmt, 0.001);
  const ovalY = baseY + ovalH * 0.8;
  return (
    <group>
      {ovalAmt > 0.05 && (
        <>
          <Ball p={[surfX(ovalY, 0) - 0.038, ovalY, 0]} s={[0.04, ovalH, ovalW]}
            color={MOUTH_DARK} rough={0.5} skin={false} />
          {laughOpen > 0.3 && o < 0.5 && (
            <Ball p={[surfX(ovalY - ovalH * 0.35, 0) - 0.026, ovalY - ovalH * 0.38, 0]}
              s={[0.03, ovalH * 0.34, ovalW * 0.55]} color={TONGUE} rough={0.4} skin={false} />
          )}
        </>
      )}
      <Tube pts={arcPts}
        radiusAt={(t) => 0.014 * (1 - ovalAmt * 0.35) * (1 - o * 0.75) * (0.65 + 0.35 * Math.sin(t * Math.PI))}
        color={MOUTH_LINE} rough={0.65} skin={false} />
    </group>
  );
};

export const Momo: React.FC<{pose?: MomoPose}> = ({pose = {}}) => {
  const face = faceParams(pose.expressions);
  const walk = pose.walkPhase ?? 0;
  const amp = clamp01(pose.walkAmp ?? 0);
  const sit = clamp01(pose.sit ?? 0);
  const walking = amp * (1 - sit);
  const bounce = pose.bounce ?? 0;
  const bob = Math.abs(Math.sin(walk)) * 0.045 * walking + bounce;
  const roll = Math.sin(walk) * 0.06 * walking;
  const bodyY = bob - sit * 0.3;

  const armSwing = Math.sin(walk) * 0.55 * walking;
  const raise = clamp01(pose.armRaise ?? 0);
  const wave = clamp01(pose.wave ?? 0);

  // Tail: long, curls up behind, sways with walk
  const curl = 0.55 + clamp01(pose.tailCurl ?? 0) * 0.45;
  const sway = Math.sin(walk - 0.8) * 0.14 * walking;
  const tailPts: [number, number, number][] = [
    [-0.3, 0.62, 0],
    [-0.62, 0.5, sway * 0.4],
    [-0.85, 0.72, sway * 0.8],
    [-0.82, 1.05, sway],
    [-0.62 + (1 - curl) * 0.2, 1.28, sway],
    [-0.42 + (1 - curl) * 0.35, 1.22 - (1 - curl) * 0.3, sway * 0.9],
  ];

  return (
    <group>
      <Leg side={1} phase={walk} amp={amp} sit={sit} />
      <Leg side={-1} phase={walk + Math.PI} amp={amp} sit={sit} />

      <group position={[0, bodyY, Math.sin(walk) * 0.03 * walking]} rotation={[roll, Math.sin(walk) * 0.04 * walking, sit * 0.12]}>
        {/* tail */}
        <Tube pts={tailPts} radiusAt={(t) => 0.055 * (1 - t * 0.35)} color={FUR_DARK} />
        <Ball p={tailPts[tailPts.length - 1]} s={[0.045, 0.045, 0.045]} color={CREAM_DEEP} />

        {/* chubby body + cream belly */}
        <Ball p={[0, 0.82, 0]} s={[0.4, 0.44, 0.37]} color={FUR} />
        <Ball p={[0.15, 0.8, 0]} s={[0.28, 0.32, 0.26]} color={CREAM} />
        <Ball p={[0, 1.12, 0]} s={[0.34, 0.26, 0.34]} color={FUR} />

        <Arm side={1} swing={-armSwing} raise={raise} wave={wave} wavePhase={walk * 2.2} sit={sit} />
        <Arm side={-1} swing={armSwing} raise={raise} wave={0} wavePhase={0} sit={sit} />

        {/* head */}
        <group position={[0.02, 1.48, 0]}
          rotation={[pose.headTilt ?? 0, (pose.headYaw ?? 0) + Math.sin(walk) * 0.05 * walking,
            (pose.headPitch ?? 0) + face.headPitchAdd + Math.sin(walk * 2 - 0.6) * 0.03 * walking]}>
          <Ball p={[0, 0, 0]} s={[0.44, 0.42, 0.42]} color={FUR} />
          {/* cream face heart: brow plate + muzzle */}
          <Ball p={[0.22, 0.14, 0]} s={[0.26, 0.24, 0.3]} color={CREAM} />
          <Ball p={[0.3, -0.14, 0]} s={[0.24, 0.2, 0.26]} color={CREAM} />
          <Ball p={[0.18, -0.02, 0.2]} s={[0.2, 0.24, 0.18]} color={CREAM} />
          <Ball p={[0.18, -0.02, -0.2]} s={[0.2, 0.24, 0.18]} color={CREAM} />
          {/* nose */}
          <Ball p={[0.52, -0.08, 0]} s={[0.045, 0.035, 0.07]} color={PINK} rough={0.45} />
          {/* blush */}
          {[1, -1].map((side) => {
            const bs = 0.7 + face.blushAmt * 0.5;
            return (
              <Ball key={side} p={[0.36, -0.14, side * 0.27]}
                s={[0.016, 0.04 * bs, 0.07 * bs]} color={BLUSH} rough={0.9}
                rot={[0, -side * 0.65, 0]} />
            );
          })}
          <Ear side={1} spread={face.earSpread} wiggle={pose.earWiggle ?? 0} />
          <Ear side={-1} spread={face.earSpread} wiggle={-(pose.earWiggle ?? 0)} />
          <Eye side={1} face={face} blink={pose.blink ?? 0} />
          <Eye side={-1} face={face} blink={pose.blink ?? 0} />
          <Brow side={1} face={face} />
          <Brow side={-1} face={face} />
          <Mouth face={face} />
          {/* hair tuft */}
          {[
            {p: [0.02, 0.44, 0] as [number, number, number], rz: -0.25, rx: 0},
            {p: [0.12, 0.42, 0.07] as [number, number, number], rz: -0.6, rx: 0.3},
            {p: [-0.08, 0.42, -0.07] as [number, number, number], rz: 0.15, rx: -0.3},
          ].map((h, i) => (
            <Capsule key={i} p={h.p} r={0.026} len={0.13} color={FUR_DARK} rot={[h.rx, 0, h.rz]} />
          ))}
        </group>
      </group>
    </group>
  );
};
