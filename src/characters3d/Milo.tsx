// Milo v2 — baby elephant hero, built ENTIRELY from code (three.js).
// Reusable rig for all jungle-movie videos: same model, colors and markings
// every time. Forward = +X, up = +Y, ground y = 0, origin under body center.
// All pose values are pure functions of the frame (deterministic render).
//
// v3 (2026-12-12, user rejected v2 face: "Muh dekho iska" — mouth read as a
// red disc/wound under the trunk, tongue slab sticking out, trunk tip
// buried in the mouth, blush a floating dot): mouth rebuilt as a clean
// smile arc hugging the face + soft embedded rose cavity (no harsh red, no
// lip ring), trunk shorter with tip curling forward/side AWAY from the
// mouth, cheeks/blush rebalanced, chin plate removed, trunk root blended.
// v4 (2026-12-12, user: "Uske muh ki niche kya hai" — the pink crescent/
// tongue under the v3 smile read as a weird flap under the chin): mouth
// simplified drastically. Neutral/happy = ONLY a clean curved smile line,
// nothing below it. Open/laughing = small dark-pink oval flush INSIDE the
// smile curve, tiny tongue inside that oval only, never below the chin.
import React, {useMemo} from 'react';
import * as THREE from 'three';

export type MiloExpressionName =
  | 'happy'
  | 'surprised'
  | 'sad'
  | 'laughing'
  | 'sleepy'
  | 'determined';

export type MiloPose = {
  walkPhase?: number; // gait phase, radians (2π = one full stride cycle)
  walkAmp?: number; // 0 standing .. 1 full walk
  earFlap?: number; // -1 folded/droopy .. 1 spread wide
  trunkCurl?: number; // 0 straight down .. 1 curled up toward mouth
  trunkRaise?: number; // 0 down .. 1 raised high (trumpet / spray)
  trunkSway?: number; // -1..1 sideways trunk swing
  headYaw?: number; // radians, + turns toward +Z
  headPitch?: number; // radians, + nose up
  headTilt?: number; // radians, sideways head tilt (cute)
  blink?: number; // 0 open .. 1 closed
  smile?: number; // 0..1 (legacy; expressions override mouth when set)
  sit?: number; // 0 standing .. 1 sitting on haunches
  bounce?: number; // extra vertical bob (units)
  tailWag?: number; // -1..1
  /** Expression weights 0..1, crossfade freely, e.g. {happy: 0.7, surprised: 0.3} */
  expressions?: Partial<Record<MiloExpressionName, number>>;
};

// Walk ground-speed matching: with walkPhase advancing at `freq` cycles/sec
// and walkAmp 1, Milo must translate at this speed (units/sec) or feet slide.
// Stance foot travels 2·legLen·sin(swingAmp) backward per half cycle.
export const MILO_LEG_LEN = 0.58;
export const MILO_SWING_AMP = 0.42;
export const miloWalkSpeed = (freqCyclesPerSec: number, amp = 1) =>
  4 * MILO_LEG_LEN * Math.sin(MILO_SWING_AMP * amp) * freqCyclesPerSec;

const SKIN = '#94b5de';
const SKIN_DARK = '#7fa4d1';
const SKIN_DEEP = '#7f9cc4';
const BELLY = '#b4cbe9';
const PINK = '#f9c3d2';
const PINK_DEEP = '#f2a7bd';
const BLUSH = '#f0b7c8';
const DARK = '#2b3040';
const BROW = '#3a4152';
const CREAM = '#faf3e3';
const MOUTH_LINE = '#5f4b5e'; // soft plum-grey smile line, never harsh red
const MOUTH_DARK = '#7d4453'; // dark-pink open-mouth oval interior
const TONGUE = '#e79cae';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// Soft skin: physical material with sheen = gentle subsurface feel, no plastic.
const Skin: React.FC<{color?: string; rough?: number}> = ({color = SKIN, rough = 0.58}) => (
  <meshPhysicalMaterial
    color={color}
    roughness={rough}
    metalness={0}
    sheen={0.55}
    sheenRoughness={0.65}
    sheenColor="#dbe8fb"
    clearcoat={0.06}
    clearcoatRoughness={0.8}
  />
);
const Mat: React.FC<{color: string; rough?: number}> = ({color, rough = 0.55}) => (
  <meshStandardMaterial color={color} roughness={rough} metalness={0} />
);

const Ball: React.FC<{
  p: [number, number, number];
  s: [number, number, number];
  color?: string;
  rough?: number;
  rot?: [number, number, number];
  skin?: boolean;
}> = ({p, s, color = SKIN, rough, rot, skin = true}) => (
  <mesh position={p} scale={s} rotation={rot} castShadow receiveShadow>
    <sphereGeometry args={[1, 40, 28]} />
    {skin ? <Skin color={color} rough={rough} /> : <Mat color={color} rough={rough} />}
  </mesh>
);

const Capsule: React.FC<{
  p: [number, number, number];
  r: number;
  len: number;
  color?: string;
  rot?: [number, number, number];
}> = ({p, r, len, color = SKIN, rot}) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow>
    <capsuleGeometry args={[r, len, 10, 24]} />
    <Skin color={color} />
  </mesh>
);

// ---------- expression system ----------
type FaceParams = {
  browRaise: number; // -1 low .. 1 high
  browInner: number; // + inner ends up (sad) .. - inner down (determined)
  lidOpen: number; // 0 closed .. 1 open .. >1 wide
  eyeScale: number;
  mouthOpen: number; // 0 closed line .. 1 wide open
  mouthSmile: number; // -1 frown .. 1 big smile
  mouthO: number; // 0..1 round O mouth
  earSpread: number; // added to earFlap
  earDroop: number; // ears rotate down
  trunkCurlAdd: number;
  trunkRaiseAdd: number;
  headPitchAdd: number;
  blushAmt: number;
};
const NEUTRAL: FaceParams = {
  browRaise: 0, browInner: 0, lidOpen: 1, eyeScale: 1, mouthOpen: 0.12,
  mouthSmile: 0.45, mouthO: 0, earSpread: 0, earDroop: 0, trunkCurlAdd: 0,
  trunkRaiseAdd: 0, headPitchAdd: 0, blushAmt: 0.55,
};
const EXPRESSIONS: Record<MiloExpressionName, Partial<FaceParams>> = {
  happy: {browRaise: 0.35, lidOpen: 0.88, mouthOpen: 0.2, mouthSmile: 1, earSpread: 0.35, trunkCurlAdd: 0.08, headPitchAdd: 0.06, blushAmt: 0.95},
  surprised: {browRaise: 1, lidOpen: 1.25, eyeScale: 1.14, mouthOpen: 0.55, mouthSmile: 0, mouthO: 1, earSpread: 0.75, trunkRaiseAdd: 0.55, headPitchAdd: 0.12, blushAmt: 0.4},
  sad: {browRaise: 0.25, browInner: 1, lidOpen: 0.52, mouthOpen: 0.05, mouthSmile: -1, earSpread: -0.55, earDroop: 0.75, trunkCurlAdd: -0.2, headPitchAdd: -0.22, blushAmt: 0.25},
  laughing: {browRaise: 0.55, lidOpen: 0.06, mouthOpen: 1, mouthSmile: 1, earSpread: 0.6, trunkRaiseAdd: 0.45, headPitchAdd: 0.16, blushAmt: 1},
  sleepy: {browRaise: -0.35, lidOpen: 0.22, mouthOpen: 0.4, mouthSmile: 0.1, mouthO: 0.55, earSpread: -0.3, earDroop: 0.45, headPitchAdd: -0.14, blushAmt: 0.45},
  determined: {browRaise: -0.85, browInner: -1.4, lidOpen: 0.78, mouthOpen: 0.02, mouthSmile: -0.15, earSpread: 0.3, trunkCurlAdd: 0.22, headPitchAdd: -0.05, blushAmt: 0.35},
};
const faceParams = (weights?: Partial<Record<MiloExpressionName, number>>): FaceParams => {
  const out = {...NEUTRAL};
  if (!weights) return out;
  (Object.keys(weights) as MiloExpressionName[]).forEach((name) => {
    const w = clamp01(weights[name] ?? 0);
    if (!w) return;
    const preset = EXPRESSIONS[name];
    (Object.keys(preset) as (keyof FaceParams)[]).forEach((k) => {
      out[k] = lerp(out[k], preset[k] as number, w);
    });
  });
  return out;
};

// ---------- tapered tube along a curve (trunk, brows, tail, mouth arcs) ----------
const tubeGeometry = (
  pts: THREE.Vector3[],
  radiusAt: (t: number) => number,
  radialSegs = 18,
): THREE.BufferGeometry => {
  const curve = new THREE.CatmullRomCurve3(pts);
  const segs = Math.max(12, pts.length * 4);
  // Parallel-transport frames with a fixed reference — Frenet frames flip
  // on the near-vertical trunk and flatten it into a ribbon.
  const tangents: THREE.Vector3[] = [];
  const normals: THREE.Vector3[] = [];
  const binormals: THREE.Vector3[] = [];
  let prevN = new THREE.Vector3(0, 0, 1);
  for (let i = 0; i <= segs; i++) {
    const tan = curve.getTangentAt(i / segs).normalize();
    let n = prevN.clone().sub(tan.clone().multiplyScalar(prevN.dot(tan)));
    if (n.lengthSq() < 1e-6) n = new THREE.Vector3(1, 0, 0).cross(tan);
    n.normalize();
    const b = new THREE.Vector3().crossVectors(tan, n).normalize();
    tangents.push(tan); normals.push(n); binormals.push(b);
    prevN = n;
  }
  const frames = {normals, binormals};
  const pos: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const c = curve.getPointAt(t);
    const r = radiusAt(t);
    const N = frames.normals[Math.min(i, segs)];
    const B = frames.binormals[Math.min(i, segs)];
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
  color?: string;
  rough?: number;
  skin?: boolean;
}> = ({pts, radiusAt, color = SKIN, rough, skin = true}) => {
  const geo = useMemo(
    () => tubeGeometry(pts.map((p) => new THREE.Vector3(...p)), radiusAt),
    // pts identity changes every frame by design (pose-driven); rebuild.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [JSON.stringify(pts)],
  );
  return (
    <mesh geometry={geo} castShadow receiveShadow>
      {skin ? <Skin color={color} rough={rough} /> : <Mat color={color} rough={rough} />}
    </mesh>
  );
};

// ---------- leg: two segments, knee bend, foot pitch, toenails ----------
const Leg: React.FC<{
  hip: [number, number, number];
  phase: number; // gait phase incl. leg offset
  amp: number;
  front: boolean;
  sit: number;
}> = ({hip, phase, amp, front, sit}) => {
  const swing = Math.sin(phase) * MILO_SWING_AMP * amp * (1 - sit);
  // Knee bends while the leg swings forward (foot lifts), straight in stance.
  const swingForward = Math.max(0, Math.cos(phase));
  const knee = Math.pow(swingForward, 1.4) * 0.85 * amp * (1 - sit);
  // Sitting: back legs fold flat forward, front legs stay as props.
  const sitHip = front ? -0.12 * sit : -1.15 * sit;
  const sitKnee = front ? 0.1 * sit : 0.55 * sit;
  const upperLen = 0.3;
  const lowerLen = MILO_LEG_LEN - upperLen;
  return (
    <group position={hip} rotation={[0, 0, -swing + sitHip]}>
      {/* thigh / upper leg — thick, tapers down */}
      <Capsule p={[0, -upperLen / 2 - 0.02, 0]} r={0.178} len={upperLen - 0.02} color={SKIN} />
      {/* knee group */}
      <group position={[0, -upperLen - 0.02, 0]} rotation={[0, 0, knee + sitKnee]}>
        <Capsule p={[0, -lowerLen / 2 + 0.03, 0]} r={0.172} len={lowerLen - 0.02} color={SKIN} />
        {/* foot — flat bottom, pitches to stay planted in stance, toe-off in swing */}
        <group
          position={[0.015, -lowerLen + 0.015, 0]}
          rotation={[0, 0, swing * 0.55 - knee * 0.35]}
        >
          <Ball p={[0.03, -0.015, 0]} s={[0.2, 0.155, 0.185]} color={SKIN} />
          {[-0.105, 0, 0.105].map((dz) => (
            <Ball
              key={dz}
              p={[0.195, -0.085, dz]}
              s={[0.06, 0.055, 0.06]}
              color={CREAM}
              rough={0.35}
              skin={false}
            />
          ))}
        </group>
      </group>
    </group>
  );
};

// ---------- trunk: one smooth tapered tube, curls/raises/sways ----------
// v3: shorter, tip curls forward + to the side AWAY from the mouth so the
// smile is never covered or intersected in neutral/happy poses.
const Trunk: React.FC<{curl: number; raise: number; sway: number}> = ({curl, raise, sway}) => {
  const pts: [number, number, number][] = [];
  const N = 9;
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1);
    // Base: out of the face, gentle S down-forward to the tip.
    let x = 0.1 + Math.sin(t * 1.65) * 0.3;
    let y = -t * 0.8 + Math.sin(t * Math.PI) * 0.04;
    // Tip upturn: last stretch curls gently up, away from the mouth.
    const up = Math.max(0, (t - 0.72) / 0.28);
    y += up * up * 0.09 * (1 - raise);
    x += up * up * 0.05;
    // Curl: tip sweeps up but stays FORWARD of the face (never into mouth).
    const c = curl * t * t;
    x -= c * 0.3;
    y += c * 0.6;
    // Raise: whole trunk lifts, tip curls slightly back (trumpet).
    y += raise * t * 1.18;
    x += raise * (t * 0.22 - t * t * 0.34);
    // Inherent gentle side curve + pose sway: tip rests beside the smile.
    const z = 0.16 * Math.pow(t, 1.3) * (1 - raise) + sway * 0.16 * t * t;
    pts.push([x, y, z]);
  }
  const tip = pts[N - 1];
  return (
    <group>
      <Tube
        pts={pts}
        radiusAt={(t) => 0.185 * (1 - t * 0.48) * (1 + Math.sin(t * Math.PI) * 0.06)}
        color={SKIN}
      />
      {/* rounded tip cap (tube is open-ended) + small embedded nostril */}
      <Ball p={[tip[0], tip[1], tip[2]]} s={[0.096, 0.096, 0.096]} color={SKIN} />
      <Ball p={[tip[0] + 0.055, tip[1] - 0.045, tip[2]]} s={[0.04, 0.032, 0.052]} color={PINK_DEEP} />
    </group>
  );
};

// ---------- ear: huge round fan (shaped extrude) + pink inner ----------
const earShape = (scale: number) => {
  const s = new THREE.Shape();
  // Fan outline in XY: narrow at top-inner (pivot), wide round bottom.
  s.moveTo(0, 0);
  s.bezierCurveTo(0.34 * scale, 0.1 * scale, 0.52 * scale, -0.18 * scale, 0.5 * scale, -0.5 * scale);
  s.bezierCurveTo(0.48 * scale, -0.84 * scale, 0.24 * scale, -1.02 * scale, -0.02 * scale, -1.0 * scale);
  s.bezierCurveTo(-0.3 * scale, -0.98 * scale, -0.44 * scale, -0.72 * scale, -0.4 * scale, -0.42 * scale);
  s.bezierCurveTo(-0.36 * scale, -0.14 * scale, -0.18 * scale, 0.04 * scale, 0, 0);
  return s;
};
const Ear: React.FC<{side: 1 | -1; flap: number; droop: number}> = ({side, flap, droop}) => {
  const outer = useMemo(
    () =>
      new THREE.ExtrudeGeometry(earShape(1), {
        depth: 0.035, bevelEnabled: true, bevelThickness: 0.032, bevelSize: 0.032,
        bevelSegments: 4, curveSegments: 36,
      }),
    [],
  );
  const inner = useMemo(
    () =>
      new THREE.ExtrudeGeometry(earShape(0.8), {
        depth: 0.02, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03,
        bevelSegments: 3, curveSegments: 32,
      }),
    [],
  );
  // Pivot at top-inner corner of the ear, attached to head side.
  // flap: fan outward; droop: rotate down/back (sad/sleepy).
  const spread = 0.12 + flap * 0.55;
  return (
    <group position={[-0.08, 0.36, side * 0.38]} scale={[1, 1, side]}>
      <group rotation={[-spread - droop * 0.35, -Math.PI / 2 + 0.38 - flap * 0.15, droop * 0.3]}>
        <mesh geometry={outer} castShadow receiveShadow>
          <Skin color={SKIN} />
        </mesh>
        <mesh geometry={inner} position={[0.02, -0.09, -0.075]} castShadow>
          <Skin color={PINK} rough={0.72} />
        </mesh>
      </group>
    </group>
  );
};

// ---------- eye: big, front-facing, glossy, lids + lashes ----------
const Eye: React.FC<{side: 1 | -1; lidOpen: number; eyeScale: number; blink: number}> = ({
  side, lidOpen, eyeScale, blink,
}) => {
  const open = clamp01(lidOpen) * (1 - clamp01(blink));
  const wide = Math.max(0, lidOpen - 1); // surprised: eyes grow
  const h = (0.07 + open * 0.105) * eyeScale;
  return (
    <group position={[0.5, 0.13, side * 0.27]} rotation={[0, side * 0.18, 0]} scale={1 + wide * 0.12}>
      {/* white */}
      <Ball p={[0, 0, 0]} s={[0.062, h, 0.14 * eyeScale]} color="#ffffff" rough={0.18} skin={false} />
      {/* iris — big warm brown */}
      <Ball p={[0.038, -0.01, 0]} s={[0.045, h * 0.88, 0.115 * eyeScale]} color="#6b3d16" rough={0.15} skin={false} />
      <Ball p={[0.062, -0.01, 0]} s={[0.03, h * 0.62, 0.078 * eyeScale]} color="#2a1a0c" rough={0.12} skin={false} />
      {/* highlights — big + small, glossy */}
      <Ball p={[0.085, h * 0.38, 0.035]} s={[0.026, 0.026, 0.026]} color="#ffffff" rough={0.05} skin={false} />
      <Ball p={[0.08, -h * 0.35, -0.03]} s={[0.014, 0.014, 0.014]} color="#ffffff" rough={0.05} skin={false} />
      {/* upper lid — skin shell that lowers with lidOpen/blink */}
      <Ball
        p={[-0.015, h * 1.18 - (1 - open) * h * 1.55, 0]}
        s={[0.07, 0.04, 0.135 * eyeScale]}
        color={SKIN}
      />
      {/* lash line + lashes on the lid edge */}
      <group position={[0.07, h * 0.82 - (1 - open) * h * 1.3, 0]}>
        {[-0.085, -0.03, 0.03, 0.085].map((dz, i) => (
          <Capsule
            key={i}
            p={[0.01, 0.028, dz * eyeScale]}
            r={0.009}
            len={0.032}
            color={DARK}
            rot={[dz * 5.5, 0, -0.85]}
          />
        ))}
      </group>
    </group>
  );
};

// ---------- brow: curved tube, raise + inner-end angle ----------
const Brow: React.FC<{side: 1 | -1; raise: number; inner: number}> = ({side, raise, inner}) => {
  const y = 0.335 + raise * 0.075;
  const innerDy = inner * 0.06;
  const pts: [number, number, number][] = [
    [0.47, y + innerDy, side * 0.115],
    [0.5, y + 0.035 + innerDy * 0.4, side * 0.235],
    [0.45, y - 0.01, side * 0.35],
  ];
  return <Tube pts={pts} radiusAt={(t) => 0.02 * (1 - Math.abs(t - 0.5) * 0.7)} color={BROW} rough={0.6} skin={false} />;
};

// ---------- mouth: smile line only; small oval only when truly open ----------
// v4 simplification (user: "Uske muh ki niche kya hai"): neutral/happy/sad
// show ONLY the curved line hugging the face — no crescent, no tongue,
// nothing below the line. The open oval appears only for laughing
// (mouthOpen > 0.8) or the surprised/sleepy O, sits flush INSIDE the smile
// curve (center above the arc's low point), and its tiny tongue stays
// inside the oval. Jaw/chin area below is clean smooth skin.
const Mouth: React.FC<{face: FaceParams}> = ({face}) => {
  const open = clamp01(face.mouthOpen);
  const smile = face.mouthSmile;
  const o = clamp01(face.mouthO);
  // Head sphere: center (0.06, 0.08), radii (0.56, 0.54, 0.52).
  const surfX = (y: number, z: number) => {
    const q = 1 - Math.pow((y - 0.08) / 0.54, 2) - Math.pow(z / 0.52, 2);
    return 0.06 + 0.56 * Math.sqrt(Math.max(0.02, q));
  };
  const w = lerp(0.24, 0.085, o) * (0.8 + Math.abs(smile) * 0.25);
  const baseY = -0.3 + (smile < 0 ? 0.02 : 0);
  // Smile/frown arc following the face surface (center dips only slightly).
  const arcPts: [number, number, number][] = [];
  const SEG = 9;
  for (let i = 0; i < SEG; i++) {
    const u = -1 + (2 * i) / (SEG - 1);
    const z = u * w;
    const y = baseY + smile * 0.075 * u * u - open * 0.012 * (1 - u * u);
    arcPts.push([surfX(y, z) + 0.004, y, z]);
  }
  // Open oval: laughing only, or O mouth. Flush, inside the smile curve —
  // its bottom stays at/above the arc's low point, never under the chin.
  const laughOpen = clamp01((open - 0.8) / 0.2);
  const ovalAmt = Math.max(laughOpen, o);
  const ovalH = lerp(0.042, 0.055, o) * ovalAmt;
  const ovalW = lerp(w * 0.5, 0.062, o) * Math.max(ovalAmt, 0.001);
  const ovalY = baseY + ovalH * 0.8;
  return (
    <group>
      {ovalAmt > 0.05 && (
        <>
          {/* dark-pink oval, embedded flush with the face */}
          <Ball
            p={[surfX(ovalY, 0) - 0.042, ovalY, 0]}
            s={[0.045, ovalH, ovalW]}
            color={MOUTH_DARK}
            rough={0.5}
            skin={false}
          />
          {/* tiny tongue inside the oval's lower half, never protruding */}
          {laughOpen > 0.3 && o < 0.5 && (
            <Ball
              p={[surfX(ovalY - ovalH * 0.35, 0) - 0.03, ovalY - ovalH * 0.38, 0]}
              s={[0.035, ovalH * 0.34, ovalW * 0.55]}
              color={TONGUE}
              rough={0.4}
              skin={false}
            />
          )}
        </>
      )}
      {/* smile line — always present, soft, tapers at the corners */}
      <Tube
        pts={arcPts}
        radiusAt={(t) =>
          0.016 * (1 - ovalAmt * 0.35) * (1 - o * 0.75) * (0.65 + 0.35 * Math.sin(t * Math.PI))
        }
        color={MOUTH_LINE}
        rough={0.65}
        skin={false}
      />
    </group>
  );
};

export const Milo: React.FC<{pose?: MiloPose}> = ({pose = {}}) => {
  const face = faceParams(pose.expressions);
  const walk = pose.walkPhase ?? 0;
  const amp = clamp01(pose.walkAmp ?? 0);
  const sit = clamp01(pose.sit ?? 0);
  const walking = amp * (1 - sit);

  // Waddle: body roll + yaw + bob, weight shifts side to side.
  const bob = Math.abs(Math.sin(walk)) * 0.04 * walking + (pose.bounce ?? 0);
  const roll = Math.sin(walk) * 0.075 * walking;
  const yaw = Math.sin(walk) * 0.045 * walking;
  const bodyY = 0.8 + bob - sit * 0.3;
  const bodyPitch = sit * 0.34 + Math.sin(walk * 2) * 0.016 * walking;
  const swayZ = Math.sin(walk) * 0.035 * walking;

  const earFlap =
    clamp01(((pose.earFlap ?? 0.25) + face.earSpread + Math.sin(walk - 0.9) * 0.22 * walking + 1) / 2) * 2 - 1;
  const trunkCurl = clamp01((pose.trunkCurl ?? 0.12) + face.trunkCurlAdd);
  const trunkRaise = clamp01((pose.trunkRaise ?? 0) + face.trunkRaiseAdd);
  const trunkSway = (pose.trunkSway ?? 0) + Math.sin(walk) * 0.55 * walking;
  const headPitch =
    (pose.headPitch ?? 0) + face.headPitchAdd - sit * 0.12 + Math.sin(walk * 2 - 0.6) * 0.035 * walking;
  const headYaw = (pose.headYaw ?? 0) + Math.sin(walk) * 0.05 * walking;

  const legs: {hip: [number, number, number]; ph: number; front: boolean}[] = [
    {hip: [0.34, 0.58, 0.3], ph: 0, front: true},
    {hip: [0.34, 0.58, -0.3], ph: Math.PI, front: true},
    {hip: [-0.4, 0.58, 0.3], ph: Math.PI, front: false},
    {hip: [-0.4, 0.58, -0.3], ph: 0, front: false},
  ];

  return (
    <group>
      {/* legs outside body group so feet stay planted while body waddles */}
      {legs.map((l, i) => (
        <Leg
          key={i}
          hip={[l.hip[0], l.hip[1] + bob * 0.55 - sit * (l.front ? 0.06 : 0.26), l.hip[2] + swayZ * 0.4]}
          phase={walk + l.ph}
          amp={amp}
          front={l.front}
          sit={sit}
        />
      ))}

      {/* body group */}
      <group position={[0, bodyY, swayZ]} rotation={[roll, yaw, bodyPitch]}>
        {/* chubby round body — shorter + rounder than v1 */}
        <Ball p={[-0.04, 0, 0]} s={[0.66, 0.56, 0.54]} color={SKIN} />
        <Ball p={[0.02, -0.22, 0]} s={[0.52, 0.4, 0.42]} color={BELLY} />
        <Ball p={[-0.44, 0.08, 0]} s={[0.42, 0.47, 0.47]} color={SKIN} />
        <Ball p={[0.38, 0.18, 0]} s={[0.44, 0.44, 0.45]} color={SKIN} />

        {/* tail — visible, with dark tuft, wags */}
        <group position={[-0.72, 0.3, 0]} rotation={[0, (pose.tailWag ?? 0) * 0.7, 0.15]}>
          <Tube
            pts={[[-0.02, 0, 0], [-0.16, -0.3, 0.02], [-0.2, -0.58, 0.05]]}
            radiusAt={(t) => 0.038 * (1 - t * 0.35)}
            color={SKIN_DARK}
          />
          <Ball p={[-0.21, -0.68, 0.05]} s={[0.055, 0.105, 0.055]} color={DARK} skin={false} rough={0.8} />
        </group>

        {/* head group — BIG baby head */}
        <group
          position={[0.44, 0.36, 0]}
          rotation={[pose.headTilt ?? 0, headYaw, headPitch]}
        >
          <Ball p={[0.06, 0.08, 0]} s={[0.56, 0.54, 0.52]} color={SKIN} />
          {/* trunk root — blends trunk base smoothly into the face */}
          <Ball p={[0.44, 0.04, 0]} s={[0.22, 0.3, 0.23]} color={SKIN} />
          {/* blush — wide soft ellipse on each cheek, expression-driven */}
          {[1, -1].map((side) => {
            const bs = 0.7 + face.blushAmt * 0.5;
            return (
              <Ball
                key={side}
                p={[0.375, -0.2, side * 0.34]}
                s={[0.018, 0.045 * bs, 0.08 * bs]}
                color={BLUSH}
                rough={0.9}
                rot={[0, -side * 0.6, 0]}
              />
            );
          })}

          <Ear side={1} flap={earFlap} droop={face.earDroop} />
          <Ear side={-1} flap={earFlap} droop={face.earDroop} />
          <Eye side={1} lidOpen={face.lidOpen} eyeScale={face.eyeScale} blink={pose.blink ?? 0} />
          <Eye side={-1} lidOpen={face.lidOpen} eyeScale={face.eyeScale} blink={pose.blink ?? 0} />
          <Brow side={1} raise={face.browRaise} inner={face.browInner} />
          <Brow side={-1} raise={face.browRaise} inner={face.browInner} />
          <Mouth face={face} />

          {/* trunk */}
          <group position={[0.42, 0.02, 0]}>
            <Trunk curl={trunkCurl} raise={trunkRaise} sway={trunkSway} />
          </group>

          {/* hair tuft — soft spikes */}
          {[
            {p: [0.08, 0.66, 0] as [number, number, number], rz: -0.3, rx: 0},
            {p: [0.18, 0.63, 0.08] as [number, number, number], rz: -0.65, rx: 0.35},
            {p: [0.0, 0.64, -0.08] as [number, number, number], rz: 0.1, rx: -0.35},
            {p: [0.14, 0.62, -0.05] as [number, number, number], rz: -0.5, rx: -0.2},
          ].map((h, i) => (
            <Capsule key={i} p={h.p} r={0.028} len={0.14} color={DARK} rot={[h.rx, 0, h.rz]} />
          ))}
        </group>
      </group>
    </group>
  );
};
