// Momo — KIDS-CARTOON monkey, built ENTIRELY from code (three.js).
// No third-party model, no attribution owed anywhere. Forward = +X,
// up = +Y, ground y = 0. Deterministic: pose is a pure function of frame.
//
// Design (user 2026-12-12: "jo actually cartoons mein chalta hai bachon
// wale, waisa banao, aur kisi ka name nahi likhna" — after rejecting
// cute-doll v1, realistic capuchin, and broken-looking limbs): modern 3D
// kids'-cartoon proportions — huge head, pear body, LONG monkey arms
// reaching the knees, big hands/feet, cream heart face + muzzle, round
// glossy eyes, smile-line mouth. Limbs are ONE continuous tapered tube
// through shoulder-elbow-wrist / hip-knee-ankle (radius bulges at joints)
// so bends never look broken or segmented — no visible seams anywhere.
import React, {useMemo} from 'react';
import * as THREE from 'three';

export type MomoExpressionName =
  | 'happy' | 'surprised' | 'sad' | 'laughing' | 'sleepy' | 'determined';

export type MomoPose = {
  walkPhase?: number;
  walkAmp?: number;
  wave?: number;
  wavePhase?: number;
  armRaise?: number;
  earWiggle?: number;
  tailCurl?: number;
  headYaw?: number;
  headPitch?: number;
  headTilt?: number;
  blink?: number;
  sit?: number;
  bounce?: number;
  expressions?: Partial<Record<MomoExpressionName, number>>;
};

export const MOMO_LEG_LEN = 0.66;
export const MOMO_SWING_AMP = 0.5;
export const momoWalkSpeed = (freq: number, amp = 1) =>
  4 * MOMO_LEG_LEN * Math.sin(MOMO_SWING_AMP * amp) * freq;

const FUR = '#a06a3c';
const FUR_DARK = '#8a5a30';
const FUR_DEEP = '#6f4525';
const CREAM = '#f7e3c2';
const CREAM_SOFT = '#fbeed6';
const PINK = '#f6b8c9';
const BLUSH = '#f2a9a0';
const DARK = '#33241a';
const MOUTH_LINE = '#6b4530';
const MOUTH_DARK = '#7d4453';
const TONGUE = '#e79cae';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const Fur: React.FC<{color?: string; rough?: number}> = ({color = FUR, rough = 0.62}) => (
  <meshPhysicalMaterial color={color} roughness={rough} metalness={0}
    sheen={0.5} sheenRoughness={0.7} sheenColor="#ffe9d2"
    clearcoat={0.05} clearcoatRoughness={0.85} />
);
const Mat: React.FC<{color: string; rough?: number}> = ({color, rough = 0.55}) => (
  <meshStandardMaterial color={color} roughness={rough} metalness={0} />
);
const Ball: React.FC<{
  p: [number, number, number]; s: [number, number, number];
  color?: string; rough?: number; rot?: [number, number, number]; fur?: boolean;
}> = ({p, s, color = FUR, rough, rot, fur = true}) => (
  <mesh position={p} scale={s} rotation={rot} castShadow receiveShadow>
    <sphereGeometry args={[1, 40, 28]} />
    {fur ? <Fur color={color} rough={rough} /> : <Mat color={color} rough={rough} />}
  </mesh>
);
const Capsule: React.FC<{
  p: [number, number, number]; r: number; len: number;
  color?: string; rot?: [number, number, number];
}> = ({p, r, len, color = FUR, rot}) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow>
    <capsuleGeometry args={[r, len, 10, 24]} />
    <Fur color={color} />
  </mesh>
);

const tubeGeometry = (
  pts: THREE.Vector3[],
  radiusAt: (t: number) => number,
  radialSegs = 20,
): THREE.BufferGeometry => {
  const curve = new THREE.CatmullRomCurve3(pts);
  const segs = Math.max(16, pts.length * 6);
  const normals: THREE.Vector3[] = [];
  const binormals: THREE.Vector3[] = [];
  let prevN = new THREE.Vector3(0, 0, 1);
  for (let i = 0; i <= segs; i++) {
    const tan = curve.getTangentAt(i / segs).normalize();
    let n = prevN.clone().sub(tan.clone().multiplyScalar(prevN.dot(tan)));
    if (n.lengthSq() < 1e-6) n = new THREE.Vector3(1, 0, 0).cross(tan);
    n.normalize();
    const b = new THREE.Vector3().crossVectors(tan, n).normalize();
    normals.push(n); binormals.push(b);
    prevN = n;
  }
  const pos: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const c = curve.getPointAt(t);
    const r = radiusAt(t);
    const N = normals[i];
    const B = binormals[i];
    for (let j = 0; j <= radialSegs; j++) {
      const a = (j / radialSegs) * Math.PI * 2;
      const sin = Math.sin(a);
      const cos = Math.cos(a);
      pos.push(
        c.x + r * (cos * N.x + sin * B.x),
        c.y + r * (cos * N.y + sin * B.y),
        c.z + r * (cos * N.z + sin * B.z),
      );
    }
  }
  for (let i = 0; i < segs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * (radialSegs + 1) + j;
      const b = a + radialSegs + 1;
      idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
};

const Tube: React.FC<{
  pts: [number, number, number][];
  radiusAt: (t: number) => number;
  color?: string; rough?: number; fur?: boolean;
}> = ({pts, radiusAt, color = FUR, rough, fur = true}) => {
  const geo = useMemo(
    () => tubeGeometry(pts.map((p) => new THREE.Vector3(...p)), radiusAt),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [JSON.stringify(pts)],
  );
  return (
    <mesh geometry={geo} castShadow receiveShadow>
      {fur ? <Fur color={color} rough={rough} /> : <Mat color={color} rough={rough} />}
    </mesh>
  );
};

type FaceParams = {
  browRaise: number; browInner: number; lidOpen: number; eyeScale: number;
  mouthOpen: number; mouthSmile: number; mouthO: number;
  earSpread: number; earDroop: number; headPitchAdd: number; blushAmt: number;
};
const NEUTRAL: FaceParams = {
  browRaise: 0, browInner: 0, lidOpen: 1, eyeScale: 1, mouthOpen: 0.1,
  mouthSmile: 0.55, mouthO: 0, earSpread: 0, earDroop: 0,
  headPitchAdd: 0, blushAmt: 0.6,
};
const EXPRESSIONS: Record<MomoExpressionName, Partial<FaceParams>> = {
  happy: {browRaise: 0.4, lidOpen: 0.9, mouthOpen: 0.2, mouthSmile: 1, earSpread: 0.3, headPitchAdd: 0.05, blushAmt: 1},
  surprised: {browRaise: 1, lidOpen: 1.3, eyeScale: 1.15, mouthOpen: 0.6, mouthSmile: 0, mouthO: 1, earSpread: 0.7, headPitchAdd: 0.1, blushAmt: 0.4},
  sad: {browRaise: 0.25, browInner: 1, lidOpen: 0.5, mouthOpen: 0.05, mouthSmile: -1, earSpread: -0.4, earDroop: 0.8, headPitchAdd: -0.2, blushAmt: 0.25},
  laughing: {browRaise: 0.55, lidOpen: 0.08, mouthOpen: 1, mouthSmile: 1, earSpread: 0.55, headPitchAdd: 0.14, blushAmt: 1},
  sleepy: {browRaise: -0.35, lidOpen: 0.2, mouthOpen: 0.4, mouthSmile: 0.1, mouthO: 0.55, earSpread: -0.25, earDroop: 0.5, headPitchAdd: -0.13, blushAmt: 0.45},
  determined: {browRaise: -0.85, browInner: -1.4, lidOpen: 0.8, mouthOpen: 0.02, mouthSmile: -0.1, earSpread: 0.25, headPitchAdd: -0.04, blushAmt: 0.35},
};
const faceParams = (w?: Partial<Record<MomoExpressionName, number>>): FaceParams => {
  const out = {...NEUTRAL};
  if (!w) return out;
  (Object.keys(w) as MomoExpressionName[]).forEach((name) => {
    const weight = clamp01(w[name] ?? 0);
    if (!weight) return;
    const preset = EXPRESSIONS[name];
    (Object.keys(preset) as (keyof FaceParams)[]).forEach((k) => {
      out[k] = lerp(out[k], preset[k] as number, weight);
    });
  });
  return out;
};

// Joint chain in sagittal plane: angles from straight-down, + = forward.
const chain = (
  root: [number, number, number],
  lens: number[],
  angles: number[],
  zDrift: number[] = [],
): [number, number, number][] => {
  const pts: [number, number, number][] = [root];
  let [x, y, z] = root;
  let a = 0;
  lens.forEach((len, i) => {
    a += angles[i] ?? 0;
    x += Math.sin(a) * len;
    y -= Math.cos(a) * len;
    z += zDrift[i] ?? 0;
    pts.push([x, y, z]);
  });
  return pts;
};
const limbRadius = (rRoot: number, rMid: number, rTip: number) => (t: number) => {
  if (t < 0.5) return lerp(rRoot, rMid, Math.sin((t / 0.5) * Math.PI * 0.5));
  return lerp(rMid, rTip, Math.sin(((t - 0.5) / 0.5) * Math.PI * 0.5));
};

const Hand: React.FC<{
  p: [number, number, number]; side: 1 | -1; pitch: number;
  spread?: number; curl?: number;
}> = ({p, side, pitch, spread = 0.25, curl = 0.35}) => (
  <group position={p} rotation={[0, 0, pitch]}>
    <Ball p={[0.02, -0.07, 0]} s={[0.105, 0.13, 0.115]} color={CREAM} rough={0.6} />
    {[-0.078, -0.027, 0.027, 0.078].map((dz, i) => (
      <Capsule key={i}
        p={[0.045 + curl * 0.02, -0.2, dz * (1 + spread * 0.5)]}
        r={0.027} len={0.085 - Math.abs(i - 1.5) * 0.012} color={CREAM}
        rot={[dz * (2.2 + spread * 3), 0, -0.25 - curl * 0.55]} />
    ))}
    <Capsule p={[0.07, -0.1, -side * 0.1]} r={0.03} len={0.07} color={CREAM}
      rot={[side * 0.9, 0, -0.5]} />
  </group>
);

const Arm: React.FC<{
  side: 1 | -1; shoulder: [number, number, number];
  swing: number; elbow: number; lift: number;
  waveOsc?: number; spread?: number;
}> = ({side, shoulder, swing, elbow, lift, waveOsc = 0, spread = 0.25}) => {
  const liftAngle = lift * Math.PI * 0.92;
  const pts = chain(shoulder, [0.4, 0.38], [swing, elbow], [side * 0.05, side * 0.03]);
  // Frontal lift: rotate (dy,dz) so the down-hanging arm swings
  // outward to the side and up overhead.
  const rot2 = (p: [number, number, number]): [number, number, number] => {
    const dy = p[1] - shoulder[1];
    const dz = p[2] - shoulder[2];
    const a = liftAngle;
    // rotate in YZ plane by -side*a around X
    const ca = Math.cos(a);
    const sa = Math.sin(a) * side;
    return [p[0], shoulder[1] + dy * ca + dz * sa, shoulder[2] - dy * sa + dz * ca];
  };
  const rpts = pts.map(rot2);
  const wrist = rpts[2];
  const handPitch = -swing - elbow + lift * 2.6;
  return (
    <group>
      <Ball p={shoulder} s={[0.17, 0.18, 0.17]} color={FUR} />
      <Tube pts={rpts} radiusAt={limbRadius(0.145, 0.115, 0.085)} color={FUR} />
      <group rotation={[waveOsc * lift * 2.2, 0, 0]}>
        <Hand p={wrist} side={side} pitch={handPitch} spread={spread}
          curl={lift > 0.5 ? 0.05 : 0.35} />
      </group>
    </group>
  );
};

const Leg: React.FC<{
  side: 1 | -1; hip: [number, number, number];
  phase: number; amp: number; sit: number;
}> = ({side, hip, phase, amp, sit}) => {
  const swing = Math.sin(phase) * MOMO_SWING_AMP * amp * (1 - sit);
  const swingForward = Math.max(0, Math.cos(phase));
  const knee = -Math.pow(swingForward, 1.3) * 0.95 * amp * (1 - sit) - 0.06;
  const hipAngle = lerp(swing, 1.25, sit);
  const kneeAngle = lerp(knee, -1.5, sit);
  const pts = chain(hip, [0.34, 0.32], [hipAngle, kneeAngle], [side * 0.02, side * 0.015]);
  const ankle = pts[2];
  const footPitch = swing * 0.5 + Math.pow(swingForward, 1.3) * 0.5 * amp * (1 - sit) - sit * 0.2;
  return (
    <group>
      <Ball p={hip} s={[0.19, 0.2, 0.18]} color={FUR} />
      <Tube pts={pts} radiusAt={limbRadius(0.2, 0.15, 0.105)} color={FUR} />
      <group position={ankle} rotation={[0, 0, footPitch]}>
        <Ball p={[0.09, -0.045, 0]} s={[0.21, 0.085, 0.13]} color={CREAM} rough={0.6} />
        {[-0.07, 0, 0.07].map((dz, i) => (
          <Ball key={i} p={[0.245, -0.055, dz]} s={[0.05, 0.045, 0.042]} color={CREAM} rough={0.6} />
        ))}
      </group>
    </group>
  );
};

const Eye: React.FC<{side: 1 | -1; lidOpen: number; eyeScale: number; blink: number}> = ({
  side, lidOpen, eyeScale, blink,
}) => {
  const open = clamp01(lidOpen) * (1 - clamp01(blink));
  const wide = Math.max(0, lidOpen - 1);
  const h = (0.035 + open * 0.115) * eyeScale;
  return (
    <group position={[0.47, 0.16, side * 0.2]} rotation={[0, side * 0.22, 0]} scale={1 + wide * 0.12}>
      <Ball p={[0, 0, 0]} s={[0.07, h, 0.125 * eyeScale]} color="#ffffff" rough={0.15} fur={false} />
      <Ball p={[0.045, -0.005, 0]} s={[0.05, h * 0.9, 0.1 * eyeScale]} color="#5a3413" rough={0.12} fur={false} />
      <Ball p={[0.07, -0.005, 0]} s={[0.035, h * 0.62, 0.068 * eyeScale]} color="#241407" rough={0.1} fur={false} />
      <Ball p={[0.095, h * 0.4, 0.035]} s={[0.03, 0.03, 0.03]} color="#ffffff" rough={0.05} fur={false} />
      <Ball p={[0.09, -h * 0.38, -0.032]} s={[0.016, 0.016, 0.016]} color="#ffffff" rough={0.05} fur={false} />
      <Ball p={[-0.02, h * 1.15 - (1 - open) * h * 1.5, 0]} s={[0.075, 0.045, 0.125 * eyeScale]} color={FUR} />
      <group position={[0.075, h * 0.85 - (1 - open) * h * 1.25, 0]}>
        {[-0.08, -0.028, 0.028, 0.08].map((dz, i) => (
          <Capsule key={i} p={[0.012, 0.03, dz * eyeScale]} r={0.0095} len={0.034}
            color={DARK} rot={[dz * 5.5, 0, -0.85]} />
        ))}
      </group>
    </group>
  );
};

const Brow: React.FC<{side: 1 | -1; raise: number; inner: number}> = ({side, raise, inner}) => {
  const y = 0.38 + raise * 0.07;
  const innerDy = inner * 0.055;
  const pts: [number, number, number][] = [
    [0.48, y + innerDy, side * 0.09],
    [0.51, y + 0.035 + innerDy * 0.4, side * 0.2],
    [0.46, y - 0.005, side * 0.31],
  ];
  return <Tube pts={pts} radiusAt={(t) => 0.021 * (1 - Math.abs(t - 0.5) * 0.7)} color={FUR_DEEP} rough={0.65} fur={false} />;
};

const Mouth: React.FC<{face: FaceParams}> = ({face}) => {
  const open = clamp01(face.mouthOpen);
  const smile = face.mouthSmile;
  const o = clamp01(face.mouthO);
  const surfX = (y: number, z: number) => {
    const q = 1 - Math.pow((y + 0.2) / 0.21, 2) - Math.pow(z / 0.31, 2);
    return 0.4 + 0.27 * Math.sqrt(Math.max(0.02, q));
  };
  const w = lerp(0.2, 0.07, o) * (0.8 + Math.abs(smile) * 0.3);
  const baseY = -0.3 + (smile < 0 ? 0.015 : 0);
  const arcPts: [number, number, number][] = [];
  const SEG = 9;
  for (let i = 0; i < SEG; i++) {
    const u = -1 + (2 * i) / (SEG - 1);
    const z = u * w;
    const y = baseY + smile * 0.07 * u * u - open * 0.01 * (1 - u * u);
    arcPts.push([surfX(y, z) + 0.004, y, z]);
  }
  const laughOpen = clamp01((open - 0.8) / 0.2);
  const ovalAmt = Math.max(laughOpen, o);
  const ovalH = lerp(0.045, 0.055, o) * ovalAmt;
  const ovalW = lerp(w * 0.52, 0.06, o) * Math.max(ovalAmt, 0.001);
  const ovalY = baseY + ovalH * 0.85;
  return (
    <group>
      {ovalAmt > 0.05 && (
        <>
          <Ball p={[surfX(ovalY, 0) - 0.04, ovalY, 0]} s={[0.045, ovalH, ovalW]}
            color={MOUTH_DARK} rough={0.5} fur={false} />
          {laughOpen > 0.3 && o < 0.5 && (
            <Ball p={[surfX(ovalY - ovalH * 0.35, 0) - 0.028, ovalY - ovalH * 0.38, 0]}
              s={[0.035, ovalH * 0.34, ovalW * 0.55]} color={TONGUE} rough={0.4} fur={false} />
          )}
        </>
      )}
      <Tube pts={arcPts}
        radiusAt={(t) => 0.016 * (1 - ovalAmt * 0.35) * (1 - o * 0.75) * (0.65 + 0.35 * Math.sin(t * Math.PI))}
        color={MOUTH_LINE} rough={0.65} fur={false} />
    </group>
  );
};

export const Momo: React.FC<{pose?: MomoPose}> = ({pose = {}}) => {
  const face = faceParams(pose.expressions);
  const walk = pose.walkPhase ?? 0;
  const amp = clamp01(pose.walkAmp ?? 0);
  const sit = clamp01(pose.sit ?? 0);
  const walking = amp * (1 - sit);
  const wave = clamp01(pose.wave ?? 0);
  const cheer = clamp01(pose.armRaise ?? 0);

  const bob = Math.abs(Math.sin(walk)) * 0.045 * walking + (pose.bounce ?? 0);
  const roll = Math.sin(walk) * 0.06 * walking;
  const yaw = Math.sin(walk) * 0.07 * walking;
  const bodyY = 0.98 + bob - sit * 0.34;
  const bodyPitch = 0.06 + sit * 0.18 + Math.sin(walk * 2) * 0.02 * walking;
  const swayZ = Math.sin(walk) * 0.03 * walking;

  const armSwing = (side: 1 | -1) =>
    Math.sin(walk + (side === 1 ? Math.PI : 0)) * 0.55 * walking + 0.08;
  const armElbow = (side: 1 | -1) =>
    0.38 + Math.max(0, Math.sin(walk + (side === 1 ? Math.PI : 0))) * 0.35 * walking;
  const waveOsc = Math.sin(pose.wavePhase ?? 0) * 0.14;

  const headPitch = (pose.headPitch ?? 0) + face.headPitchAdd - sit * 0.08
    + Math.sin(walk * 2 - 0.6) * 0.03 * walking;
  const headYaw = (pose.headYaw ?? 0) + Math.sin(walk) * 0.06 * walking;
  const earSpread = face.earSpread + (pose.earWiggle ?? 0) * 0.4;
  const tailCurl = clamp01(pose.tailCurl ?? 0.55);

  const tailSway = Math.sin(walk - 0.8) * 0.12 * walking + Math.sin(walk * 0.5) * 0.03;
  const tailPts: [number, number, number][] = [
    [-0.36, 0.82 - sit * 0.3, 0],
    [-0.72, 0.72 - sit * 0.28, tailSway * 0.4],
    [-0.92, 0.95 - sit * 0.2, tailSway],
    [-0.88, 1.28 - sit * 0.15, tailSway * 1.3],
    [-0.68 - (1 - tailCurl) * 0.25, 1.42 - sit * 0.12 - (1 - tailCurl) * 0.2, tailSway * 1.5],
  ];

  return (
    <group>
      <Leg side={1} hip={[0, 0.68 + bob * 0.6 - sit * 0.3, 0.24 + swayZ * 0.4]}
        phase={walk} amp={amp} sit={sit} />
      <Leg side={-1} hip={[0, 0.68 + bob * 0.6 - sit * 0.3, -0.24 + swayZ * 0.4]}
        phase={walk + Math.PI} amp={amp} sit={sit} />

      <Tube pts={tailPts} radiusAt={(t) => 0.055 * (1 - t * 0.4)} color={FUR_DARK} />
      <Ball p={tailPts[4]} s={[0.045, 0.045, 0.045]} color={CREAM} rough={0.6} />

      <group position={[0, bodyY, swayZ]} rotation={[roll, yaw, bodyPitch]}>
        <Ball p={[0, 0, 0]} s={[0.46, 0.52, 0.44]} color={FUR} />
        <Ball p={[-0.06, -0.3, 0]} s={[0.44, 0.38, 0.42]} color={FUR} />
        <Ball p={[0.04, 0.34, 0]} s={[0.38, 0.34, 0.38]} color={FUR} />
        <Ball p={[0.28, -0.14, 0]} s={[0.2, 0.34, 0.27]} color={CREAM_SOFT} rough={0.7} />

        <Arm side={1} shoulder={[0.06, 0.3, 0.4]}
          swing={armSwing(1) * (1 - wave) * (1 - cheer) + cheer * 0.15}
          elbow={armElbow(1) * (1 - wave) * (1 - cheer) + wave * 0.55 + cheer * 0.12}
          lift={Math.max(wave, cheer)} waveOsc={waveOsc}
          spread={0.25 + Math.max(wave, cheer) * 0.75} />
        <Arm side={-1} shoulder={[0.06, 0.3, -0.4]}
          swing={armSwing(-1) * (1 - cheer) + cheer * 0.15}
          elbow={armElbow(-1) * (1 - cheer) + cheer * 0.12}
          lift={cheer} spread={0.25 + cheer * 0.75} />

        <group position={[0.06, 0.72, 0]}
          rotation={[pose.headTilt ?? 0, headYaw, headPitch]}>
          <Ball p={[0, 0, 0]} s={[0.52, 0.5, 0.48]} color={FUR} />
          <Ball p={[0.24, 0.14, 0.17]} s={[0.2, 0.32, 0.26]} color={CREAM} rough={0.68} />
          <Ball p={[0.24, 0.14, -0.17]} s={[0.2, 0.32, 0.26]} color={CREAM} rough={0.68} />
          <Ball p={[0.27, 0.02, 0]} s={[0.19, 0.34, 0.34]} color={CREAM} rough={0.68} />
          <Ball p={[0.4, -0.2, 0]} s={[0.27, 0.21, 0.31]} color={CREAM_SOFT} rough={0.65} />
          <Ball p={[0.63, -0.1, 0]} s={[0.07, 0.05, 0.11]} color="#c98a6b" rough={0.45} />
          <Ball p={[0.685, -0.115, 0.04]} s={[0.018, 0.014, 0.018]} color={DARK} fur={false} />
          <Ball p={[0.685, -0.115, -0.04]} s={[0.018, 0.014, 0.018]} color={DARK} fur={false} />
          {[1, -1].map((side) => {
            const bs = 0.7 + face.blushAmt * 0.5;
            return (
              <Ball key={side} p={[0.44, -0.16, side * 0.33]}
                s={[0.02, 0.05 * bs, 0.085 * bs]} color={BLUSH} rough={0.9}
                rot={[0, -side * 0.65, 0]} />
            );
          })}
          {[1, -1].map((side) => (
            <group key={side} position={[-0.06, 0.1, side * 0.47]}
              rotation={[side * (0.15 + earSpread * 0.35 + face.earDroop * 0.5), 0, -face.earDroop * 0.35]}>
              <Ball p={[0, 0, 0]} s={[0.2, 0.23, 0.09]} color={FUR} />
              <Ball p={[0.045, 0, side * 0.055]} s={[0.14, 0.165, 0.05]} color={PINK} rough={0.7} />
            </group>
          ))}
          <Eye side={1} lidOpen={face.lidOpen} eyeScale={face.eyeScale} blink={pose.blink ?? 0} />
          <Eye side={-1} lidOpen={face.lidOpen} eyeScale={face.eyeScale} blink={pose.blink ?? 0} />
          <Brow side={1} raise={face.browRaise} inner={face.browInner} />
          <Brow side={-1} raise={face.browRaise} inner={face.browInner} />
          <Mouth face={face} />
          <Tube
            pts={[[0.02, 0.48, 0], [0.1, 0.62, 0.02], [0.24, 0.66, 0.05], [0.3, 0.56, 0.08]]}
            radiusAt={(t) => 0.045 * (1 - t * 0.45)}
            color={FUR_DEEP}
          />
          <Capsule p={[-0.12, 0.52, -0.1]} r={0.032} len={0.12} color={FUR_DEEP} rot={[-0.4, 0, 0.45]} />
          <Capsule p={[-0.05, 0.55, 0.14]} r={0.032} len={0.12} color={FUR_DEEP} rot={[0.45, 0, 0.2]} />
        </group>
      </group>
    </group>
  );
};
