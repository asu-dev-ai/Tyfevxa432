// Character rigs — SAME models/colors/markings in every scene (character sheet).
// Milo elephant, Momo monkey, Kiki macaw, Tula turtle. Forward = +x, ground y=0.
// Pose: walk phase (radians of gait), head pitch/yaw, blink 0..1 (1=closed),
// plus per-character extras. All motion is a pure function of time.
import {
  Face, V3, ellipsoid, limb, cone, box, xform, compose, tr, rotX, rotY, rotZ,
  pivot, shadow, clamp,
} from './engine';

export type Pose = {
  x: number; z: number; y?: number; heading: number; // heading rad, 0 = +x
  walk?: number;        // gait phase; undefined/0 speed = standing (legs neutral)
  walkAmp?: number;     // 0..1 gait amplitude
  headPitch?: number; headYaw?: number;
  blink?: number; mouth?: number; // mouth open 0..1
  bounce?: number;      // extra vertical bob
  lean?: number;        // body pitch (pushing, tiptoe)
  scale?: number;
};
export type MiloPose = Pose & {trunkCurl?: number; trunkRaise?: number; earFlap?: number};
export type MomoPose = Pose & {armL?: number; armR?: number; tailCurl?: number; sit?: number};
export type KikiPose = Pose & {flap?: number; flapAmp?: number; perch?: number};
export type TulaPose = Pose & {neck?: number; dig?: number};

const place = (faces: Face[], p: Pose): Face[] =>
  xform(faces, compose(tr(p.x, p.y ?? 0, p.z), rotY(-p.heading), sclAll(p.scale ?? 1)));
const sclAll = (s: number) => (pt: V3): V3 => [pt[0] * s, pt[1] * s, pt[2] * s];

const eye = (c: V3, r: number, blink: number): Face[] => {
  const open = 1 - clamp(blink) * 0.92;
  return [
    ...ellipsoid(c, [r, r * open, r], '#20242c', 8, 6),
    ...ellipsoid([c[0] + r * 0.45, c[1] + r * 0.4 * open, c[2] + r * 0.55],
      [r * 0.34, r * 0.34 * open, r * 0.34], '#ffffff', 6, 5),
  ];
};

// ---------------- MILO — baby elephant ----------------
// blue-grey #8fa8c8, pink inner ears, dark hair tuft, white toenails
export function milo(p: MiloPose): Face[] {
  const t = p.walk ?? 0;
  const amp = p.walkAmp ?? 0;
  const bob = Math.abs(Math.sin(t)) * 0.05 * amp + (p.bounce ?? 0);
  const bodyY = 1.02 + bob;
  const f: Face[] = [shadow(0, 0, 1.05, 0.72)];
  const skin = '#8fa8c8', skinD = '#7d97ba';
  // legs: hip pivots, diagonal pairs in phase (elephant walk)
  const legPos: [number, number, number][] = [
    [0.48, 0.30, 0], [0.48, -0.30, Math.PI], [-0.52, 0.30, Math.PI], [-0.52, -0.30, 0],
  ];
  for (const [lx, lz, ph] of legPos) {
    const swing = Math.sin(t + ph) * 0.42 * amp;
    const lift = Math.max(0, Math.sin(t + ph + 0.6)) * 0.10 * amp;
    const hip: V3 = [lx, 0.82 + bob, lz];
    const foot: V3 = [lx + Math.sin(swing) * 0.78, 0.10 + lift, lz];
    f.push(...limb(hip, foot, 0.17, 0.145, skinD, 9));
    f.push(...ellipsoid([foot[0] + 0.03, 0.09 + lift, lz], [0.19, 0.10, 0.17], skin, 9, 6));
    // toenails on front feet
    if (lx > 0) for (const nz of [-0.09, 0, 0.09])
      f.push(...box([foot[0] + 0.20, 0.07 + lift, lz + nz], [0.07, 0.09, 0.07], '#f4efe2'));
  }
  // body + belly
  const lean = p.lean ?? 0;
  const body: Face[] = [
    ...ellipsoid([0, bodyY, 0], [0.78, 0.58, 0.54], skin, 12, 9),
    ...ellipsoid([-0.05, bodyY - 0.22, 0], [0.66, 0.44, 0.47], '#a7bcd8', 10, 7),
  ];
  f.push(...xform(body, pivot(0, 0.8, 0, rotZ(lean))));
  // tail with tuft, wagging
  const wag = Math.sin(t * 0.7 + 1) * 0.18 + Math.sin((p.bounce ?? 0) * 9) * 0.1;
  const tailBase: V3 = [-0.76, bodyY + 0.28, 0];
  const tailMid: V3 = [-0.92, bodyY - 0.12, wag * 0.4];
  const tailEnd: V3 = [-0.88, bodyY - 0.48, wag * 0.7];
  f.push(...limb(tailBase, tailMid, 0.05, 0.035, skinD, 7));
  f.push(...limb(tailMid, tailEnd, 0.035, 0.025, skinD, 7));
  f.push(...cone(tailEnd, [tailEnd[0], tailEnd[1] - 0.22, tailEnd[2]], 0.07, '#4a4238', 7));
  // head group (pitch/yaw about neck pivot)
  const head: Face[] = [];
  const hx = 0.82, hy = bodyY + 0.34;
  head.push(...ellipsoid([hx, hy, 0], [0.44, 0.46, 0.42], skin, 12, 9));
  head.push(...ellipsoid([hx + 0.10, hy + 0.30, 0], [0.34, 0.30, 0.34], skin, 10, 7)); // forehead dome
  // hair tuft
  for (const [dx, dz, tilt] of [[-0.05, 0, 0.25], [0.06, 0.07, -0.15], [0.02, -0.08, 0.1]] as const)
    head.push(...cone([hx + dx, hy + 0.52, dz], [hx + dx + tilt * 0.3, hy + 0.78, dz], 0.055, '#4a4238', 6));
  // ears: big flattened, flap about top edge; pink inner
  const flap = (p.earFlap ?? 0) + Math.sin(t * 0.5) * 0.06;
  for (const side of [1, -1]) {
    const ear: Face[] = [
      ...ellipsoid([hx - 0.22, hy + 0.02, side * 0.40], [0.34, 0.46, 0.07], skinD, 10, 8),
      ...ellipsoid([hx - 0.20, hy + 0.02, side * 0.465], [0.26, 0.37, 0.035], '#f2b8c6', 9, 7),
    ];
    head.push(...xform(ear, pivot(hx - 0.05, hy + 0.35, side * 0.30, rotX(side * (0.18 + flap)))));
  }
  // trunk: 4 segments, curl + raise animated
  const curl = p.trunkCurl ?? 0.35;
  const raise = p.trunkRaise ?? 0;
  let tp: V3 = [hx + 0.38, hy - 0.10, 0];
  let ang = -0.5 + raise * 1.5; // direction angle in xy plane
  const segLens = [0.34, 0.32, 0.30, 0.26];
  const segR = [0.16, 0.135, 0.11, 0.085];
  for (let i = 0; i < 4; i++) {
    const a = ang - curl * i * 0.55 + Math.sin(t * 0.8 + i) * 0.03;
    const np: V3 = [tp[0] + Math.cos(a) * segLens[i], tp[1] + Math.sin(a) * segLens[i], tp[2]];
    head.push(...limb(tp, np, segR[i], segR[i] * 0.85, i % 2 ? skinD : skin, 9));
    tp = np;
  }
  // tusks (tiny, baby)
  for (const side of [1, -1])
    head.push(...cone([hx + 0.34, hy - 0.34, side * 0.17], [hx + 0.52, hy - 0.44, side * 0.19], 0.045, '#f7f2e2', 7));
  // eyes + cheeks + mouth
  for (const side of [1, -1]) {
    head.push(...eye([hx + 0.30, hy + 0.14, side * 0.30], 0.062, p.blink ?? 0));
    head.push(...ellipsoid([hx + 0.28, hy - 0.16, side * 0.34], [0.10, 0.08, 0.05], '#f2b8c6', 7, 5));
  }
  const mo = p.mouth ?? 0;
  if (mo > 0.05)
    head.push(...ellipsoid([hx + 0.36, hy - 0.40, 0], [0.10, 0.05 + mo * 0.07, 0.11], '#7a3b47', 8, 6));
  const headM = compose(
    pivot(0.55, bodyY + 0.1, 0, rotZ(lean)),
    pivot(hx - 0.25, hy - 0.1, 0, compose(rotY(-(p.headYaw ?? 0)), rotZ(p.headPitch ?? 0))),
  );
  f.push(...xform(head, headM));
  return place(f, p);
}

// ---------------- MOMO — monkey ----------------
// warm brown #9a6a44, cream face/belly, long curling tail
export function momo(p: MomoPose): Face[] {
  const t = p.walk ?? 0;
  const amp = p.walkAmp ?? 0;
  const sit = p.sit ?? 0;
  const bob = Math.abs(Math.sin(t)) * 0.07 * amp + (p.bounce ?? 0);
  const hipY = 0.52 - sit * 0.30 + bob;
  const fur = '#9a6a44', furD = '#83572f', cream = '#f3dfc2';
  const f: Face[] = [shadow(0, 0, 0.5, 0.42)];
  // legs (bent; sitting = folded forward)
  for (const side of [1, -1]) {
    const ph = side > 0 ? 0 : Math.PI;
    const swing = Math.sin(t + ph) * 0.5 * amp;
    const hip: V3 = [0, hipY, side * 0.16];
    const knee: V3 = [0.20 + Math.sin(swing) * 0.3 + sit * 0.22, hipY - 0.26 + sit * 0.16, side * 0.24];
    const foot: V3 = [knee[0] + Math.sin(swing) * 0.34 - 0.04, 0.06 + Math.max(0, Math.sin(t + ph + 0.7)) * 0.12 * amp + sit * 0.02, side * 0.26];
    f.push(...limb(hip, knee, 0.11, 0.085, furD, 8));
    f.push(...limb(knee, foot, 0.08, 0.06, fur, 8));
    f.push(...ellipsoid([foot[0] + 0.07, foot[1], foot[2]], [0.13, 0.055, 0.075], cream, 8, 5));
  }
  // tail: 6-segment curl, animated wave
  const curl = p.tailCurl ?? 1;
  let tp: V3 = [-0.20, hipY + 0.08, 0];
  let ang = 2.6;
  for (let i = 0; i < 6; i++) {
    const a = ang + Math.sin(t * 0.6 + i * 0.9) * 0.12;
    const np: V3 = [tp[0] + Math.cos(a) * 0.20, tp[1] + Math.sin(a) * 0.20, tp[2] + Math.sin(t * 0.5 + i) * 0.02];
    f.push(...limb(tp, np, 0.045 - i * 0.004, 0.04 - i * 0.004, furD, 7));
    tp = np; ang -= 0.52 * curl;
  }
  // body + cream belly
  const lean = (p.lean ?? 0) + 0.12;
  const torso: Face[] = [
    ...ellipsoid([0.02, hipY + 0.34, 0], [0.30, 0.40, 0.27], fur, 11, 8),
    ...ellipsoid([0.16, hipY + 0.30, 0], [0.20, 0.32, 0.20], cream, 9, 7),
  ];
  f.push(...xform(torso, pivot(0, hipY, 0, rotZ(-lean))));
  // arms: shoulder pivots; armL/armR = raise angle (0 down, PI up)
  for (const side of [1, -1]) {
    const raise = side > 0 ? (p.armL ?? 0) : (p.armR ?? 0);
    const swing = Math.sin(t + (side > 0 ? Math.PI : 0)) * 0.55 * amp;
    const sh: V3 = [0.10 - lean * 0.3, hipY + 0.58, side * 0.30];
    const a1 = -1.35 + swing + raise; // upper arm direction
    const elbow: V3 = [sh[0] + Math.cos(a1) * 0.34, sh[1] + Math.sin(a1) * 0.34, side * 0.40];
    const a2 = a1 + 0.45 - raise * 0.25 + Math.sin(t * 0.7 + side) * 0.08;
    const hand: V3 = [elbow[0] + Math.cos(a2) * 0.32, elbow[1] + Math.sin(a2) * 0.32, side * 0.44];
    f.push(...limb(sh, elbow, 0.085, 0.065, fur, 8));
    f.push(...limb(elbow, hand, 0.06, 0.045, furD, 8));
    f.push(...ellipsoid(hand, [0.085, 0.07, 0.085], cream, 8, 6));
  }
  // head
  const head: Face[] = [];
  const hx = 0.16 - lean * 0.45, hy = hipY + 0.92;
  head.push(...ellipsoid([hx, hy, 0], [0.27, 0.28, 0.26], fur, 11, 8));
  head.push(...ellipsoid([hx + 0.13, hy - 0.03, 0], [0.19, 0.21, 0.20], cream, 9, 7)); // face
  head.push(...ellipsoid([hx + 0.26, hy - 0.13, 0], [0.13, 0.10, 0.14], '#e8cba4', 8, 6)); // muzzle
  for (const side of [1, -1]) {
    head.push(...ellipsoid([hx - 0.02, hy + 0.08, side * 0.28], [0.10, 0.12, 0.045], furD, 8, 6));
    head.push(...ellipsoid([hx - 0.01, hy + 0.08, side * 0.315], [0.065, 0.08, 0.03], '#e8b4a0', 7, 5));
    head.push(...eye([hx + 0.27, hy + 0.07, side * 0.105], 0.045, p.blink ?? 0));
    head.push(...ellipsoid([hx + 0.24, hy - 0.10, side * 0.17], [0.07, 0.055, 0.04], '#f2b8a0', 7, 5));
  }
  head.push(...cone([hx - 0.02, hy + 0.26, 0], [hx - 0.10, hy + 0.42, 0], 0.06, furD, 6)); // hair spike
  const mo = p.mouth ?? 0;
  head.push(...ellipsoid([hx + 0.36, hy - 0.16, 0], [0.045, 0.025 + mo * 0.05, 0.075], '#7a3b47', 7, 5));
  f.push(...xform(head, pivot(hx - 0.1, hy - 0.22, 0,
    compose(rotY(-(p.headYaw ?? 0)), rotZ(p.headPitch ?? 0)))));
  return place(f, p);
}

// ---------------- KIKI — scarlet macaw ----------------
// red body, blue/yellow wings, long red tail, cream beak
export function kiki(p: KikiPose): Face[] {
  const t = p.flap ?? 0;
  const flapAmp = p.flapAmp ?? 0;
  const perch = p.perch ?? 0;
  const bob = Math.sin(t * 2) * 0.05 * flapAmp + (p.bounce ?? 0);
  const red = '#e23b3b', redD = '#c22e35', blue = '#2b6fd4', yellow = '#f7c948';
  const f: Face[] = [];
  if (perch > 0.5) f.push(shadow(0, 0, 0.4, 0.34));
  const bodyTilt = -0.55 + perch * 0.85 + (p.lean ?? 0); // flying horizontal -> perched upright
  const body: Face[] = [];
  body.push(...ellipsoid([0, 0.42 + bob, 0], [0.34, 0.30, 0.26], red, 11, 8));
  body.push(...ellipsoid([0.14, 0.34 + bob, 0], [0.24, 0.24, 0.20], '#f0665a', 9, 7)); // chest
  // long tail feathers
  for (const [dz, col, len] of [[0, redD, 0.95], [0.09, blue, 0.8], [-0.09, blue, 0.8]] as const) {
    const tail: Face[] = [
      ...box([-0.30 - len / 2, 0.36 + bob, dz], [len, 0.035, 0.11], col),
    ];
    body.push(...xform(tail, pivot(-0.30, 0.36 + bob, dz, rotZ(0.30 - perch * 0.55 + Math.sin(t * 2 + dz * 9) * 0.05 * flapAmp))));
  }
  // wings: shoulder pivot flap; folded when perched
  for (const side of [1, -1]) {
    const flapA = Math.sin(t) * 0.95 * flapAmp - perch * 1.15;
    const wing: Face[] = [
      ...ellipsoid([-0.02, 0.50 + bob, side * 0.42], [0.34, 0.05, 0.30], yellow, 9, 6),
      ...ellipsoid([-0.10, 0.48 + bob, side * 0.68], [0.30, 0.04, 0.26], blue, 9, 6),
      ...ellipsoid([0.08, 0.54 + bob, side * 0.30], [0.26, 0.07, 0.18], red, 8, 6),
    ];
    body.push(...xform(wing, pivot(0.05, 0.52 + bob, side * 0.18, rotX(side * (0.15 + flapA)))));
  }
  // feet (visible when perched)
  if (perch > 0.1) for (const side of [1, -1]) {
    body.push(...limb([0.10, 0.20 + bob, side * 0.11], [0.12, 0.03, side * 0.12], 0.035, 0.03, '#8a8f98', 6));
    body.push(...box([0.17, 0.025, side * 0.12], [0.16, 0.04, 0.09], '#6e737c'));
  }
  // head + beak
  const head: Face[] = [];
  const hx = 0.34, hy = 0.68 + bob;
  head.push(...ellipsoid([hx, hy, 0], [0.21, 0.21, 0.19], red, 11, 8));
  head.push(...ellipsoid([hx + 0.08, hy + 0.02, 0], [0.15, 0.16, 0.155], '#fdf6ec', 9, 7)); // face patch
  // upper beak (cream, hooked) + lower beak (dark)
  head.push(...cone([hx + 0.16, hy + 0.05, 0], [hx + 0.42, hy - 0.06 - (p.mouth ?? 0) * 0.05, 0], 0.105, '#f3e3c2', 8));
  head.push(...cone([hx + 0.34, hy - 0.05, 0], [hx + 0.40, hy - 0.20, 0], 0.05, '#e5cf9f', 7));
  head.push(...cone([hx + 0.14, hy - 0.10, 0], [hx + 0.30, hy - 0.16 - (p.mouth ?? 0) * 0.12, 0], 0.07, '#4a4238', 7));
  for (const side of [1, -1])
    head.push(...eye([hx + 0.15, hy + 0.07, side * 0.13], 0.04, p.blink ?? 0));
  // crest feather
  head.push(...cone([hx - 0.06, hy + 0.18, 0], [hx - 0.22, hy + 0.38, 0], 0.045, yellow, 6));
  body.push(...xform(head, pivot(hx - 0.1, hy - 0.15, 0,
    compose(rotY(-(p.headYaw ?? 0)), rotZ(p.headPitch ?? 0)))));
  f.push(...xform(body, pivot(0, 0.35, 0, rotZ(bodyTilt * 0.45))));
  return place(f, p);
}

// ---------------- TULA — turtle ----------------
// green patterned shell, cream belly, wise slow walk
export function tula(p: TulaPose): Face[] {
  const t = p.walk ?? 0;
  const amp = p.walkAmp ?? 0;
  const bob = Math.abs(Math.sin(t)) * 0.02 * amp + (p.bounce ?? 0);
  const shell = '#4e9a51', shellD = '#3c7d40', skin = '#8fce7a', cream = '#f3e5bd';
  const f: Face[] = [shadow(0, 0, 0.72, 0.55)];
  // legs: paddle walk; dig = front legs scrape
  const legPos: [number, number, number][] = [
    [0.42, 0.34, 0], [0.42, -0.34, Math.PI], [-0.44, 0.34, Math.PI], [-0.44, -0.34, 0],
  ];
  for (const [lx, lz, ph] of legPos) {
    const dig = lx > 0 ? (p.dig ?? 0) : 0;
    const swing = Math.sin(t + ph) * 0.45 * amp + Math.sin(t * 3 + ph) * 0.6 * dig;
    const hip: V3 = [lx, 0.30 + bob, lz];
    const foot: V3 = [lx + Math.sin(swing) * 0.34, 0.05 + Math.max(0, Math.cos(t + ph)) * 0.05 * amp, lz + Math.sign(lz) * 0.08];
    f.push(...limb(hip, foot, 0.11, 0.085, skin, 8));
    f.push(...ellipsoid([foot[0] + 0.05, 0.05, foot[2]], [0.13, 0.05, 0.10], skin, 8, 5));
  }
  // shell dome + rim + belly + pattern spots
  const lean = p.lean ?? 0;
  const body: Face[] = [
    ...ellipsoid([0, 0.34 + bob, 0], [0.62, 0.34, 0.50], cream, 11, 7),
    ...ellipsoid([0, 0.46 + bob, 0], [0.66, 0.40, 0.54], shell, 12, 8),
    ...ellipsoid([0, 0.78 + bob, 0], [0.40, 0.16, 0.32], shellD, 10, 6),
  ];
  const spots: [number, number, number][] = [
    [0.28, 0.80, 0.20], [0.28, 0.80, -0.20], [-0.30, 0.80, 0.20], [-0.30, 0.80, -0.20],
    [0, 0.88, 0.30], [0, 0.88, -0.30], [0.48, 0.68, 0], [-0.50, 0.68, 0],
  ];
  for (const [sx, sy, sz] of spots)
    body.push(...ellipsoid([sx, sy + bob, sz], [0.13, 0.055, 0.13], '#f7c948', 8, 5));
  f.push(...xform(body, pivot(0, 0.3, 0, rotZ(lean))));
  // tail
  f.push(...cone([-0.62, 0.34 + bob, 0], [-0.82, 0.26 + bob + Math.sin(t * 0.8) * 0.03, 0], 0.06, skin, 7));
  // head on extendable neck
  const neck = p.neck ?? 0.6;
  const head: Face[] = [];
  const hx = 0.62 + neck * 0.34, hy = 0.48 + bob + neck * 0.14;
  head.push(...limb([0.48, 0.40 + bob, 0], [hx - 0.08, hy - 0.04, 0], 0.11, 0.095, skin, 8));
  head.push(...ellipsoid([hx, hy, 0], [0.20, 0.17, 0.17], skin, 10, 8));
  head.push(...ellipsoid([hx + 0.10, hy - 0.07, 0], [0.13, 0.09, 0.12], '#b5e39a', 8, 6)); // muzzle
  for (const side of [1, -1]) {
    head.push(...eye([hx + 0.11, hy + 0.07, side * 0.125], 0.042, p.blink ?? 0));
    head.push(...ellipsoid([hx + 0.10, hy - 0.05, side * 0.15], [0.065, 0.05, 0.04], '#f2b8a0', 7, 5));
  }
  const mo = p.mouth ?? 0;
  head.push(...ellipsoid([hx + 0.20, hy - 0.09, 0], [0.04, 0.02 + mo * 0.045, 0.07], '#7a3b47', 7, 5));
  // flower on head — Tula's signature marking
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    head.push(...ellipsoid([hx - 0.04 + Math.cos(a) * 0.075, hy + 0.17, Math.sin(a) * 0.075],
      [0.055, 0.03, 0.055], '#ff8fb5', 7, 5));
  }
  head.push(...ellipsoid([hx - 0.04, hy + 0.19, 0], [0.045, 0.035, 0.045], '#f7c948', 7, 5));
  f.push(...xform(head, pivot(0.5, 0.42 + bob, 0,
    compose(rotY(-(p.headYaw ?? 0)), rotZ(p.headPitch ?? 0)))));
  return place(f, p);
}
