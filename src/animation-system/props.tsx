import React from 'react';
import {CharacterRig} from './rig';
import {walk, walkFreqForSpeed} from './actions';
import {DEFAULT_POSE, CharacterSpec, fillPose} from './pose';

// ENVIRONMENT ANIMATION KIT — reusable animated props. All props take the
// current frame `f` (30fps) and render absolutely-positioned inside whatever
// plane the scene puts them in. Nothing here loops visibly: speeds, phases
// and spacings are parameterised so a scene can stagger them.

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---------- conveyor belt carrying parcels ----------

export const ConveyorBelt: React.FC<{
  x: number;
  y: number; // top surface line
  w: number;
  f: number;
  speed?: number; // px per frame
  parcels?: number;
  parcelColor?: string;
  h?: number;
}> = ({x, y, w, f, speed = 2.2, parcels = 4, parcelColor = '#FB7701', h = 40}) => {
  const off = (f * speed) % 46;
  const span = w + 120;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h + 60}}>
      {/* parcels ride on the top surface */}
      {Array.from({length: parcels}).map((_, i) => {
        const px = ((i * (span / parcels) + f * speed) % span) - 60;
        const bob = Math.sin(f * 0.12 + i * 1.7) * 1.6;
        const rot = Math.sin(f * 0.07 + i * 2.3) * 1.6;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: px,
              top: -44 + bob,
              width: 56,
              height: 44,
              backgroundColor: parcelColor,
              borderRadius: 4,
              transform: `rotate(${rot}deg)`,
              boxShadow: '0 3px 0 rgba(0,0,0,0.25)',
            }}
          >
            <div style={{position: 'absolute', left: '50%', top: 0, width: 8, height: '100%', marginLeft: -4, backgroundColor: 'rgba(120,50,0,0.45)'}} />
            <div style={{position: 'absolute', top: '50%', left: 0, width: '100%', height: 7, marginTop: -3, backgroundColor: 'rgba(120,50,0,0.35)'}} />
          </div>
        );
      })}
      {/* belt body */}
      <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, backgroundColor: '#1A2438', border: '3px solid #2C425F', borderRadius: 8, overflow: 'hidden'}}>
        {Array.from({length: Math.ceil(w / 46) + 1}).map((_, i) => (
          <div key={i} style={{position: 'absolute', left: i * 46 + off - 46, top: 0, width: 3, height: '100%', backgroundColor: 'rgba(255,255,255,0.10)'}} />
        ))}
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 6, backgroundColor: '#31435F'}} />
      </div>
      {/* legs */}
      {[0.06, 0.5, 0.94].map((p, i) => (
        <div key={i} style={{position: 'absolute', left: w * p, top: h, width: 12, height: 34, backgroundColor: '#141C2E'}} />
      ))}
    </div>
  );
};

// ---------- vehicle travelling a path ----------

export type PathPoint = {x: number; y: number};

export const pointOnPath = (
  pts: PathPoint[],
  p: number
): {x: number; y: number; angle: number} => {
  const segs: number[] = [];
  let total = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const d = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
    segs.push(d);
    total += d;
  }
  let dist = Math.max(0, Math.min(1, p)) * total;
  for (let i = 0; i < segs.length; i++) {
    if (dist <= segs[i] || i === segs.length - 1) {
      const local = segs[i] === 0 ? 0 : dist / segs[i];
      const x = pts[i].x + (pts[i + 1].x - pts[i].x) * local;
      const y = pts[i].y + (pts[i + 1].y - pts[i].y) * local;
      const angle = (Math.atan2(pts[i + 1].y - pts[i].y, pts[i + 1].x - pts[i].x) * 180) / Math.PI;
      return {x, y, angle};
    }
    dist -= segs[i];
  }
  const last = pts[pts.length - 1];
  return {x: last.x, y: last.y, angle: 0};
};

const PlaneSilhouette: React.FC<{color: string}> = ({color}) => (
  <svg width="170" height="90" viewBox="0 0 170 90">
    <path
      d="M6 50 L64 45 L102 16 L118 16 L104 45 L152 43 L157 49 L157 54 L104 54 L117 76 L104 76 L84 54 L22 58 Z"
      fill={color}
    />
    <rect x="126" y="46" width="18" height="8" fill="#FB7701" />
  </svg>
);

const ShipSilhouette: React.FC<{color: string}> = ({color}) => (
  <svg width="300" height="120" viewBox="0 0 300 120">
    <path d="M8 78 L292 78 L272 108 L40 108 Z" fill={color} />
    <rect x="52" y="48" width="52" height="30" fill="#B3502E" />
    <rect x="110" y="48" width="52" height="30" fill="#2E6B8A" />
    <rect x="52" y="20" width="52" height="26" fill="#8A5A2B" />
    <rect x="228" y="26" width="34" height="52" fill={color} />
    <rect x="236" y="34" width="18" height="10" fill="#F7C873" />
  </svg>
);

const TruckSilhouette: React.FC<{color: string; f: number}> = ({color, f}) => {
  const spin = (f * 14) % 360;
  return (
    <svg width="240" height="110" viewBox="0 0 240 110">
      <rect x="8" y="14" width="140" height="62" rx="5" fill={color} />
      <path d="M148 34 L186 34 L206 58 L206 76 L148 76 Z" fill={color} />
      <rect x="158" y="40" width="26" height="16" fill="#BFD6EA" />
      {[44, 178].map((cx, i) => (
        <g key={i} transform={`rotate(${spin} ${cx} 84)`}>
          <circle cx={cx} cy={84} r="17" fill="#0C1220" />
          <rect x={cx - 2.5} y={70} width="5" height="28" fill="#3D5A80" />
          <rect x={cx - 14} y={81.5} width="28" height="5" fill="#3D5A80" />
        </g>
      ))}
    </svg>
  );
};

export const VehicleOnPath: React.FC<{
  path: PathPoint[];
  f: number;
  start: number; // frame the journey begins
  dur: number; // frames for the full path
  kind: 'plane' | 'ship' | 'truck';
  color?: string;
  scale?: number;
  loop?: boolean;
}> = ({path, f, start, dur, kind, color = '#C7D3E6', scale = 1, loop = false}) => {
  let p = (f - start) / dur;
  if (loop) p = ((p % 1) + 1) % 1;
  if (p < 0 || p > 1) return null;
  const pos = pointOnPath(path, p);
  const w = kind === 'plane' ? 170 : kind === 'ship' ? 300 : 240;
  const h = kind === 'plane' ? 90 : kind === 'ship' ? 120 : 110;
  // Sprites are drawn facing right. Rotating by the raw path angle turns
  // the vehicle UPSIDE DOWN on any leftward path (angle beyond +/-90).
  // Mirror the sprite instead and keep only the residual tilt, so the
  // vehicle always stays upright and faces its direction of travel.
  // (Mirroring also reverses the apparent wheel-spin direction, which is
  // correct for leftward travel.)
  const flip = pos.angle > 90 || pos.angle < -90;
  const tilt = flip ? pos.angle - Math.sign(pos.angle) * 180 : pos.angle;
  return (
    <div
      style={{
        position: 'absolute',
        left: pos.x - (w * scale) / 2,
        top: pos.y - (h * scale) / 2,
        transform: `rotate(${tilt}deg) scaleX(${flip ? -1 : 1}) scale(${scale})`,
        transformOrigin: '50% 50%',
      }}
    >
      {kind === 'plane' ? (
        <PlaneSilhouette color={color} />
      ) : kind === 'ship' ? (
        <ShipSilhouette color={color} />
      ) : (
        <TruckSilhouette color={color} f={f} />
      )}
    </div>
  );
};

// ---------- smoke emitter ----------

export const SmokeEmitter: React.FC<{
  x: number;
  y: number; // emission point
  f: number;
  count?: number;
  scale?: number;
  rate?: number; // cycles per frame
}> = ({x, y, f, count = 5, scale = 1, rate = 0.008}) => (
  <div style={{position: 'absolute', left: x, top: y, width: 0, height: 0}}>
    {Array.from({length: count}).map((_, i) => {
      const ph = (f * rate + i / count) % 1;
      const r = (14 + ph * 34) * scale;
      return (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: -r / 2 - ph * 22 * scale + Math.sin(ph * 5 + i) * 4,
            top: -ph * 95 * scale - r / 2,
            width: r,
            height: r,
            borderRadius: '50%',
            backgroundColor: '#8FA3BF',
            opacity: 0.30 * (1 - ph),
          }}
        />
      );
    })}
  </div>
);

// ---------- flickering light + glowing window ----------

export const FlickerLight: React.FC<{
  x: number;
  y: number;
  r?: number;
  f: number;
  seed?: number;
  intensity?: number;
  color?: string;
}> = ({x, y, r = 190, f, seed = 1, intensity = 1, color = '255,180,90'}) => {
  const flick =
    0.8 +
    0.13 * Math.sin(f * 0.9 + seed * 7) +
    0.07 * Math.sin(f * 2.7 + seed * 3) +
    (rnd(Math.floor(f / 9) + seed * 31) > 0.86 ? -0.22 : 0);
  return (
    <div
      style={{
        position: 'absolute',
        left: x - r,
        top: y - r,
        width: r * 2,
        height: r * 2,
        borderRadius: '50%',
        background: `radial-gradient(circle, rgba(${color},${0.34 * intensity * flick}) 0%, rgba(${color},0) 65%)`,
        pointerEvents: 'none',
      }}
    />
  );
};

export const GlowWindow: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  lit: number; // 0..1
  f: number;
  seed?: number;
}> = ({x, y, w, h, lit, f, seed = 0}) => {
  const flick = lit > 0.03 && lit < 0.97 ? 0.9 + 0.1 * Math.sin(f * 3.1 + seed * 9) : 1;
  const l = Math.max(0, Math.min(1, lit * flick));
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        borderRadius: 4,
        border: '3px solid #0E1626',
        backgroundColor: l > 0.03 ? '#F7C873' : '#131D31',
        opacity: 0.25 + 0.75 * Math.max(l, 0.25),
        boxShadow: l > 0.03 ? `0 0 ${30 * l}px ${7 * l}px rgba(247,200,115,0.35)` : 'none',
        overflow: 'hidden',
      }}
    >
      <div style={{position: 'absolute', left: '50%', top: 0, width: 3, height: '100%', backgroundColor: '#0E1626', opacity: 0.55}} />
      <div style={{position: 'absolute', top: '50%', left: 0, width: '100%', height: 3, backgroundColor: '#0E1626', opacity: 0.55}} />
    </div>
  );
};

// ---------- crowd / passers-by (rig at low detail) ----------

export interface CrowdSpec {
  spec: CharacterSpec;
  y: number; // ground line for this figure
  height: number;
  x0: number; // starting x at frame 0
  speed: number; // px per frame (sign = direction)
  phase?: number;
}

export const CrowdRow: React.FC<{
  f: number;
  width: number; // wrap width of the street
  crowd: CrowdSpec[];
}> = ({f, width, crowd}) => (
  <div style={{position: 'absolute', inset: 0}}>
    {crowd.map((c, i) => {
      const span = width + 500;
      const raw = c.x0 + c.speed * f + 250;
      const x = ((raw % span) + span) % span - 250;
      const freq = walkFreqForSpeed(Math.abs(c.speed), c.height);
      const pose = fillPose(
        DEFAULT_POSE,
        walk({freq, stride: 1, phase: (c.phase ?? 0) * 37 + i * 2.4})(f)
      );
      const h = c.height;
      return (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: x,
            top: c.y - h,
            width: h * (200 / 420),
            height: h,
          }}
        >
          <CharacterRig spec={c.spec} pose={pose} detail="low" flip={c.speed < 0} height={h} />
        </div>
      );
    })}
  </div>
);
