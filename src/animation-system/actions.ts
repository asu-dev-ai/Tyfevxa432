import {Easing} from 'remotion';
import {DEFAULT_POSE, LegPose, Pose, blendPartial, fillPose, lerpPose, sanitizePose} from './pose';

// CHARACTER ACTIONS — procedural clips that drive the rig. Every action is a
// pure function of frame → Partial<Pose>, so clips compose: the track
// evaluator blends any set of them over the idle base. Times are in FRAMES
// (30fps in this system). Actions never move the character through the world —
// travel is the scene's job (translate the rig wrapper); walk() is written so
// its stride reads correctly against ground moving at a matching speed.

export type PoseFn = (f: number) => Partial<Pose>;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const prog = (f: number, a: number, b: number) => clamp01((f - a) / (b - a));
export const EO = Easing.bezier(0.16, 1, 0.3, 1);
export const EIO = Easing.inOut(Easing.cubic);

/** Breathing, blinking, micro-sway — always running under everything.
 *  The head's sway is DERIVED from the torso sway (counter-tilted, like a
 *  real stabilised head) plus a small independent nod — never an unrelated
 *  sine that can drift against the body and make the neck look broken. */
export const idle = (phase = 0): PoseFn => (f) => {
  const blinkCycle = (f + phase * 67) % 213;
  const eyeOpen = blinkCycle < 6 ? 0.08 : 1;
  const sway = Math.sin((f + phase * 40) * 0.021);
  const lean = 0.7 * sway;
  return {
    lean,
    headTilt: -0.4 * lean + 0.45 * Math.sin((f + phase * 40) * 0.016 + 1.3),
    headTurn: 0.05 * Math.sin((f + phase * 40) * 0.009),
    eyeOpen,
    armNear: {sh: 1.5 * sway, el: -6},
    armFar: {sh: -1.5 * sway, el: -6},
  };
};

// ---------- walk: a foot-target gait, not independent sine curves ----------
// ROOT CAUSE of the old moonwalk/broken-leg look: hip and knee were two
// unrelated sine waves, the rig applied their signs inverted, and nothing
// tied the leg phase to the ground. A foot could be moving FORWARD relative
// to the body while the body travelled forward (double forward = the eye
// reads it as sliding/backwards), and the shin bent forward at the knee.
//
// THE FIX: the gait is built from FOOT TARGETS + two-bone IK.
//  - During a foot's stance phase (half the cycle) its target moves
//    backward relative to the body at a CONSTANT rate, exactly cancelling
//    the matching ground travel — a planted foot does not slide, by
//    construction, at any speed.
//  - During swing the target arcs forward with lift; the IK knee can only
//    flex backward (the knee joint is placed forward of the hip→foot line,
//    so the shin always folds the anatomical way).
//  - Phase is a function of DISTANCE TRAVELLED, not of the clock: use
//    walkPhaseForDistance() for the phase and translate the wrapper by the
//    same distance. If a scene instead drives walk() by frame, it must use
//    walkFreqForSpeed() with its true travel speed.

export const WALK_GEOMETRY = {
  footAmplitude: 27, // rig px, foot target ± this around the hip at stride 1
  footLift: 17, // rig px of swing-phase lift at stride 1
  thigh: 78,
  shin: 78,
  hipToGround: 156, // hip pivot → sole, rig px (matches rig.tsx)
} as const;

const TAU = Math.PI * 2;
const modTau = (v: number) => ((v % TAU) + TAU) % TAU;
const smootherstep = (s: number) => s * s * s * (s * (s * 6 - 15) + 10);

/** Ground speed (px/frame, at the given rendered rig height) that a walk
 *  frequency is locked to. At height 420, freq 0.30 ⇒ ≈5.16 px/frame. */
export const walkGroundSpeed = (freq: number, stride = 1, rigHeight = 420): number =>
  ((2 * WALK_GEOMETRY.footAmplitude * stride) / Math.PI) * freq * (rigHeight / 420);

/** The walk frequency that matches a wrapper travelling at `speedPxPerFrame`
 *  (rendered px/frame) for a rig rendered `rigHeight` px tall. */
export const walkFreqForSpeed = (speedPxPerFrame: number, rigHeight = 420, stride = 1): number =>
  (speedPxPerFrame / (rigHeight / 420)) * (Math.PI / (2 * WALK_GEOMETRY.footAmplitude * stride));

/** Gait phase (radians) after travelling `distancePx` rendered px. Use the
 *  DISTANCE TRAVELLED (always positive, even when walking left — mirror the
 *  rig with flip / scaleX for direction) so the phase can never run
 *  backwards or drift out of sync when speed changes. */
export const walkPhaseForDistance = (distancePx: number, rigHeight = 420, stride = 1): number =>
  (Math.abs(distancePx) / (rigHeight / 420)) * (Math.PI / (2 * WALK_GEOMETRY.footAmplitude * stride));

export interface WalkFootState {
  /** sole position in rig coordinates (viewBox 200×420) */
  x: number;
  y: number;
  contact: boolean;
  lift: number;
}

export interface WalkState {
  phase: number;
  rootY: number;
  pose: Partial<Pose>;
  nearFoot: WalkFootState;
  farFoot: WalkFootState;
}

const footTargetAt = (phase: number, stride: number): {x: number; lift: number; contact: boolean} => {
  const A = WALK_GEOMETRY.footAmplitude * stride;
  const u = modTau(phase);
  if (u <= Math.PI) {
    // stance: linear backward sweep — this is the no-slide guarantee
    return {x: A * (1 - (2 * u) / Math.PI), lift: 0, contact: true};
  }
  const s = (u - Math.PI) / Math.PI;
  return {
    x: -A + 2 * A * smootherstep(s),
    lift: WALK_GEOMETRY.footLift * stride * Math.pow(Math.sin(Math.PI * s), 1.2),
    contact: false,
  };
};

// The rig's sole midpoint sits at (6.5, 78) in shin space — 4.76° forward
// of the shin line and 78.27 long. The IK therefore targets the SOLE with
// that effective second link and un-kinks the shin angle afterwards, so a
// planted sole is exact (an ankle-targeted IK left it drifting ~0.3px and
// bobbing ~2px against the ground — measured, then fixed).
const SOLE_LEN = Math.hypot(6.5, WALK_GEOMETRY.shin);
const SOLE_KINK = (Math.atan2(6.5, WALK_GEOMETRY.shin) * 180) / Math.PI;

/** Two-bone IK for one leg. (x, lift) is the SOLE target relative to the
 *  hip; returns pose-space hip/knee (hip + = forward, knee − = backward). */
const solveLeg = (x: number, lift: number, rootY: number): LegPose => {
  const L1 = WALK_GEOMETRY.thigh;
  const L2 = SOLE_LEN;
  const tx = x;
  let ty = WALK_GEOMETRY.hipToGround - rootY - lift;
  let r = Math.hypot(tx, ty);
  const maxR = L1 + L2 - 1.2; // never demand a straighter-than-possible leg
  if (r > maxR) {
    const k = maxR / r;
    r = maxR;
    ty *= k;
  }
  const a = (L1 * L1 - L2 * L2 + r * r) / (2 * r);
  const h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  // knee sits FORWARD of the hip→sole line ⇒ the shin folds backward only
  const kneeX = (tx * a) / r + (ty / r) * h;
  const kneeY = (ty * a) / r - (tx / r) * h;
  const hip = (Math.atan2(kneeX, kneeY) * 180) / Math.PI;
  const soleLineAngle = (Math.atan2(tx - kneeX, ty - kneeY) * 180) / Math.PI;
  const shinAngle = soleLineAngle - SOLE_KINK;
  return {hip, knee: Math.min(0, shinAngle - hip)};
};

/** Full gait state at a phase — the pose plus where each foot actually is,
 *  so scenes and QC tools can verify planting instead of guessing. */
export const walkStateAtPhase = (phase: number, stride = 1): WalkState => {
  const s = Math.max(0, stride);
  const rootY = s * (2.4 + 1.1 * Math.cos(2 * phase));
  const nearT = footTargetAt(phase, s);
  const farT = footTargetAt(phase + Math.PI, s);
  const c = Math.cos(phase);
  const bob2 = Math.sin(2 * phase);
  const pose: Partial<Pose> = {
    rootY,
    lean: s * (3.2 + 0.6 * bob2),
    // head bob is locked to the gait (2 bobs per cycle) and counter-leaned;
    // the rig's stabilisation removes the lean component at render time
    headTilt: 1.2 + s * 0.9 * Math.sin(2 * phase - 0.7),
    headTurn: 0,
    legNear: solveLeg(nearT.x, nearT.lift, rootY),
    legFar: solveLeg(farT.x, farT.lift, rootY),
    // arms counter-swing against their own side's leg; the elbow bends a
    // little MORE as the arm comes forward and straightens as it goes back
    armNear: {sh: 20 * c * s, el: -6 + (-7 + 5 * c) * s},
    armFar: {sh: -20 * c * s, el: -6 + (-7 - 5 * c) * s},
  };
  const foot = (t: {x: number; lift: number; contact: boolean}, hipX: number): WalkFootState => ({
    x: hipX + t.x,
    y: WALK_GEOMETRY.hipToGround + 262 - t.lift,
    contact: t.contact,
    lift: t.lift,
  });
  return {phase, rootY, pose, nearFoot: foot(nearT, 107), farFoot: foot(farT, 93)};
};

/** Forward kinematics: where a posed leg's sole actually lands in rig
 *  coordinates. Uses the rig's exact pivots and sign conventions — QC and
 *  scenes measure with this, never with a re-derived copy. */
export const rigFootPosition = (
  leg: LegPose,
  side: 'near' | 'far',
  rootY = 0
): {x: number; y: number} => {
  const hipX = side === 'far' ? 93 : 107;
  const hipY = 262 + rootY;
  const a1 = (-leg.hip * Math.PI) / 180; // rendered thigh rotation (SVG)
  const a2 = a1 + (-leg.knee * Math.PI) / 180; // rendered shin rotation
  const kneeX = hipX - Math.sin(a1) * WALK_GEOMETRY.thigh;
  const kneeY = hipY + Math.cos(a1) * WALK_GEOMETRY.thigh;
  // sole midpoint of the foot rect (x −9..+22, bottom edge) rel. the ankle
  return {
    x: kneeX + Math.cos(a2) * 6.5 - Math.sin(a2) * WALK_GEOMETRY.shin,
    y: kneeY + Math.sin(a2) * 6.5 + Math.cos(a2) * WALK_GEOMETRY.shin,
  };
};

/** Walk cycle, clock-driven form. For ground-locked travel prefer driving
 *  the phase from distance (walkPhaseForDistance) and translating the
 *  wrapper by the same distance; if you drive by frame, `freq` MUST be
 *  walkFreqForSpeed(your travel speed) or the feet will slide. */
export const walk = (opts: {freq?: number; stride?: number; phase?: number} = {}): PoseFn => {
  const freq = opts.freq ?? 0.3;
  const stride = opts.stride ?? 1;
  const ph = opts.phase ?? 0;
  return (f) => walkStateAtPhase(f * freq + ph, stride).pose;
};

/** Sit on a chair whose seat is at ground − 76px in rig space. p: 0 stand → 1 seated. */
export const sitPose = (p: number): Partial<Pose> => ({
  rootY: 74 * p,
  lean: 2 * p,
  headTilt: 2 * p,
  legNear: {hip: 84 * p, knee: -82 * p},
  legFar: {hip: 80 * p, knee: -78 * p},
  armNear: {sh: -8 * p, el: -18 * p},
  armFar: {sh: -8 * p, el: -18 * p},
});

/** Typing: forearms up to a keyboard, fingers drumming in alternation.
 *  Blend over sitPose(1) (or a standing desk) — this clip only adds arms/head. */
export const type = (opts: {rate?: number; phase?: number} = {}): PoseFn => {
  const rate = opts.rate ?? 0.85;
  const ph = opts.phase ?? 0;
  return (f) => {
    const a = Math.sin(f * rate + ph);
    const b = Math.sin(f * rate * 1.13 + ph + 2.1);
    return {
      headTilt: 9,
      headTurn: 0.08 * Math.sin(f * 0.05 + ph),
      lean: 5,
      armNear: {sh: -34, el: -72 + 7 * a},
      armFar: {sh: -34, el: -72 + 7 * b},
      rootY: 74 + 0.8 * Math.sin(f * rate * 0.5 + ph),
    };
  };
};

/** Point with the near arm (blend in with p). far=true uses the far arm. */
export const pointPose = (p: number, far = false): Partial<Pose> => {
  const arm = {sh: -86 * p, el: -5 * p};
  return {
    headTurn: 0.25 * p,
    headTilt: -2 * p,
    lean: 3 * p,
    ...(far ? {armFar: arm} : {armNear: arm}),
  };
};

/** Raise one arm high (cheer / hail / wave base). p blends in. */
export const raiseArmPose = (p: number, far = false): Partial<Pose> => {
  const arm = {sh: -158 * p, el: -10 * p};
  return far ? {armFar: arm} : {armNear: arm};
};

/** Head/body turn toward a target: p sweeps headTurn −1..+1 through amount. */
export const turnPose = (amount: number): Partial<Pose> => ({
  headTurn: amount,
  lean: amount * 1.5,
});

export type Emotion = 'neutral' | 'surprised' | 'angry' | 'worried' | 'pleased';

export const EMOTIONS: Record<Emotion, Partial<Pose>> = {
  neutral: {browRaise: 0, browAngle: 0, eyeOpen: 1, mouth: 'neutral', mouthOpen: 0, headTilt: 0},
  surprised: {browRaise: 1, browAngle: -0.15, eyeOpen: 1.12, mouth: 'open', mouthOpen: 0.85, headTilt: -4},
  angry: {browRaise: -0.45, browAngle: 1, eyeOpen: 0.82, mouth: 'tight', mouthOpen: 0, headTilt: 4, lean: 4},
  worried: {browRaise: 0.75, browAngle: -0.8, eyeOpen: 1, mouth: 'frown', mouthOpen: 0.15, headTilt: 3},
  pleased: {browRaise: 0.3, browAngle: 0, eyeOpen: 0.92, mouth: 'smile', mouthOpen: 0, headTilt: -2},
};

/** Emotion as a pose partial — blend with p, or use inside a track segment. */
export const reactPose = (emotion: Emotion, p = 1): Partial<Pose> => {
  const e = EMOTIONS[emotion];
  const out: Partial<Pose> = {...e};
  if (e.browRaise !== undefined) out.browRaise = e.browRaise * p;
  if (e.browAngle !== undefined) out.browAngle = e.browAngle * p;
  if (e.headTilt !== undefined) out.headTilt = e.headTilt * p;
  if (e.lean !== undefined) out.lean = e.lean * p;
  if (p < 0.5) out.mouth = 'neutral';
  return out;
};

// ---------- track evaluator ----------

export interface TrackSegment {
  start: number; // first frame the segment can appear
  end: number; // last frame (weight ramps down to 0 here)
  pose: PoseFn;
  blendIn?: number; // frames to reach full weight (default 8)
  blendOut?: number; // frames to fade out (default 8)
  /** when true the segment REPLACES lower layers for the fields it sets
   *  (sequential actions: walk → sit); when false it adds over (emotions). */
  replace?: boolean;
}

const segWeight = (s: TrackSegment, f: number): number => {
  if (f < s.start || f > s.end) return 0;
  const bi = s.blendIn ?? 8;
  const bo = s.blendOut ?? 8;
  const wIn = bi <= 0 ? 1 : clamp01((f - s.start) / bi);
  const wOut = bo <= 0 ? 1 : clamp01((s.end - f) / bo);
  return Math.min(wIn, wOut);
};

/**
 * Evaluate a shot's action track at frame f. Base = idle. Segments apply in
 * order; `replace` segments lerp the whole accumulated pose toward their
 * (base-filled) pose, plain segments blend their partial over the result.
 */
export const evalTrack = (segments: TrackSegment[], f: number, basePhase = 0): Pose => {
  let pose = fillPose(DEFAULT_POSE, idle(basePhase)(f));
  for (const s of segments) {
    const w = segWeight(s, f);
    if (w <= 0) continue;
    const part = s.pose(f);
    pose = s.replace
      ? lerpPose(pose, fillPose(pose, part), w)
      : blendPartial(pose, part, w);
  }
  // stacked segments can sum past a joint's range even when each segment is
  // legal on its own — clamp the evaluated result, always
  return sanitizePose(pose);
};
