// Animation System — pose model.
// A Pose is the complete state of the character rig at one instant. Every part
// is independent: actions produce partial poses, the track evaluator blends
// them, and the rig renders whatever the final pose says. Rotations are in
// degrees, in screen space, for a character facing +x (right, 3/4 profile).

export type MouthShape = 'neutral' | 'smile' | 'frown' | 'open' | 'tight';

export interface ArmPose {
  /** shoulder rotation: 0 = hanging down, negative = raised forward/up */
  sh: number;
  /** elbow rotation: 0 = straight, negative = forearm bends forward */
  el: number;
}

export interface LegPose {
  /** hip rotation: 0 = straight down, positive = swung forward */
  hip: number;
  /** knee rotation: 0 = straight, negative = shin bends backward */
  knee: number;
}

export interface Pose {
  /** vertical offset of the whole body (px, + = down). Walk bob / sit drop. */
  rootY: number;
  /** whole-body scale breathing etc. — applied by the rig around the feet. */
  lean: number; // torso lean around the hip pivot, + = forward
  headTilt: number; // rotation around the neck, + = nod forward/down
  headTurn: number; // -1 (away) .. 0 (3/4) .. +1 (toward viewer)
  browRaise: number; // -1 (lowered) .. +1 (raised)
  browAngle: number; // -1 (inner ends up = worried) .. +1 (inner ends down = angry)
  eyeOpen: number; // 0 closed .. 1 open (can exceed 1 slightly for surprise)
  mouth: MouthShape;
  mouthOpen: number; // 0..1 for 'open'
  armNear: ArmPose;
  armFar: ArmPose;
  legNear: LegPose;
  legFar: LegPose;
}

export const DEFAULT_POSE: Pose = {
  rootY: 0,
  lean: 0,
  headTilt: 0,
  headTurn: 0,
  browRaise: 0,
  browAngle: 0,
  eyeOpen: 1,
  mouth: 'neutral',
  mouthOpen: 0,
  armNear: {sh: 0, el: -6},
  armFar: {sh: 0, el: -6},
  legNear: {hip: 0, knee: 0},
  legFar: {hip: 0, knee: 0},
};

// ---------- anatomical joint limits ----------
// Pose space uses the documented conventions in the interfaces above:
// hips flex forward (+), knees flex ONLY backward (-), shoulders raise
// forward/up (-), elbows flex ONLY forward (-). Blending two legal poses
// can still overshoot (idle + emotion + scene offsets stack), so every
// pose is clamped to these limits before it reaches the rig. This is the
// system-level guarantee that no scene can render a "broken" limb: a knee
// can never hyperextend forward, an elbow can never bend backward, and the
// head can never tilt past a natural nod.
export const JOINT_LIMITS = {
  rootY: {min: -30, max: 110},
  lean: {min: -12, max: 20},
  headTilt: {min: -20, max: 24},
  headTurn: {min: -1, max: 1},
  browRaise: {min: -1, max: 1.2},
  browAngle: {min: -1, max: 1},
  eyeOpen: {min: 0, max: 1.2},
  mouthOpen: {min: 0, max: 1},
  shoulder: {min: -175, max: 45},
  elbow: {min: -155, max: 0},
  hip: {min: -60, max: 95},
  knee: {min: -125, max: 0},
} as const;

const clampTo = (v: number, r: {min: number; max: number}) =>
  Math.max(r.min, Math.min(r.max, v));

/** Clamp every joint of a pose to its anatomical range. Idempotent. */
export const sanitizePose = (p: Pose): Pose => ({
  rootY: clampTo(p.rootY, JOINT_LIMITS.rootY),
  lean: clampTo(p.lean, JOINT_LIMITS.lean),
  headTilt: clampTo(p.headTilt, JOINT_LIMITS.headTilt),
  headTurn: clampTo(p.headTurn, JOINT_LIMITS.headTurn),
  browRaise: clampTo(p.browRaise, JOINT_LIMITS.browRaise),
  browAngle: clampTo(p.browAngle, JOINT_LIMITS.browAngle),
  eyeOpen: clampTo(p.eyeOpen, JOINT_LIMITS.eyeOpen),
  mouth: p.mouth,
  mouthOpen: clampTo(p.mouthOpen, JOINT_LIMITS.mouthOpen),
  armNear: {
    sh: clampTo(p.armNear.sh, JOINT_LIMITS.shoulder),
    el: clampTo(p.armNear.el, JOINT_LIMITS.elbow),
  },
  armFar: {
    sh: clampTo(p.armFar.sh, JOINT_LIMITS.shoulder),
    el: clampTo(p.armFar.el, JOINT_LIMITS.elbow),
  },
  legNear: {
    hip: clampTo(p.legNear.hip, JOINT_LIMITS.hip),
    knee: clampTo(p.legNear.knee, JOINT_LIMITS.knee),
  },
  legFar: {
    hip: clampTo(p.legFar.hip, JOINT_LIMITS.hip),
    knee: clampTo(p.legFar.knee, JOINT_LIMITS.knee),
  },
});

const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

const lerpArm = (a: ArmPose, b: ArmPose, p: number): ArmPose => ({
  sh: lerp(a.sh, b.sh, p),
  el: lerp(a.el, b.el, p),
});
const lerpLeg = (a: LegPose, b: LegPose, p: number): LegPose => ({
  hip: lerp(a.hip, b.hip, p),
  knee: lerp(a.knee, b.knee, p),
});

/** Blend pose b over pose a by weight p (0 = a, 1 = b). Mouth is discrete:
 *  b wins once p >= 0.5. */
export const lerpPose = (a: Pose, b: Pose, p: number): Pose => ({
  rootY: lerp(a.rootY, b.rootY, p),
  lean: lerp(a.lean, b.lean, p),
  headTilt: lerp(a.headTilt, b.headTilt, p),
  headTurn: lerp(a.headTurn, b.headTurn, p),
  browRaise: lerp(a.browRaise, b.browRaise, p),
  browAngle: lerp(a.browAngle, b.browAngle, p),
  eyeOpen: lerp(a.eyeOpen, b.eyeOpen, p),
  mouth: p >= 0.5 ? b.mouth : a.mouth,
  mouthOpen: lerp(a.mouthOpen, b.mouthOpen, p),
  armNear: lerpArm(a.armNear, b.armNear, p),
  armFar: lerpArm(a.armFar, b.armFar, p),
  legNear: lerpLeg(a.legNear, b.legNear, p),
  legFar: lerpLeg(a.legFar, b.legFar, p),
});

/** Fill a partial pose out to a full pose using a base. */
export const fillPose = (base: Pose, part: Partial<Pose>): Pose => {
  const out: Pose = {...base};
  (Object.keys(part) as Array<keyof Pose>).forEach((k) => {
    const v = part[k];
    if (v !== undefined) {
      // @ts-expect-error — key-wise copy from a partial of the same shape
      out[k] = v;
    }
  });
  return out;
};

/** Merge a partial pose over a full pose by weight (0..1). */
export const blendPartial = (base: Pose, part: Partial<Pose>, w: number): Pose =>
  lerpPose(base, fillPose(base, part), w);

// ---------- character casting ----------

export type HairStyle = 'neat' | 'cap' | 'bun' | 'curly' | 'buzz' | 'none';
export type Build = 'slim' | 'regular' | 'broad';

export interface CharacterSpec {
  skin: string;
  hair: string;
  hairStyle: HairStyle;
  top: string;
  topDark: string; // far-side / shaded variant
  bottom: string;
  shoes: string;
  build: Build;
  glasses?: boolean;
  apron?: boolean;
  cap?: string; // cap colour when hairStyle === 'cap'
}

export const CAST: Record<string, CharacterSpec> = {
  huangYoung: {
    skin: '#DCA57C',
    hair: '#16120F',
    hairStyle: 'neat',
    top: '#22334F',
    topDark: '#1B2942',
    bottom: '#141C2E',
    shoes: '#0B0F18',
    build: 'regular',
    glasses: true,
  },
  worker: {
    skin: '#C98F5F',
    hair: '#1B2947',
    hairStyle: 'cap',
    cap: '#1B2947',
    top: '#2E4057',
    topDark: '#25344A',
    bottom: '#141C2E',
    shoes: '#0B0F18',
    build: 'regular',
  },
  shopper: {
    skin: '#E8B48C',
    hair: '#3A2415',
    hairStyle: 'bun',
    top: '#7A4A63',
    topDark: '#633C51',
    bottom: '#232030',
    shoes: '#171320',
    build: 'slim',
  },
  seller: {
    skin: '#D9A066',
    hair: '#241A12',
    hairStyle: 'curly',
    top: '#8A5A2B',
    topDark: '#74491F',
    bottom: '#1E1A14',
    shoes: '#100D0A',
    build: 'broad',
    apron: true,
  },
};
