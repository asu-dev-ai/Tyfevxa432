// Jungle environment builders — code-built 3D sets, scene-matched palettes.
import {
  Face, V3, ellipsoid, limb, cone, box, quad, xform, pivot, rotZ, rotY, rng, lerp, clamp,
} from './engine';

export type EnvOpts = {
  t: number;
  seed?: number;
  river?: number;      // 0 dry .. 1 full
  riverZ?: number;
  flow?: number;       // flow phase
  trees?: number;
  groundCol?: string;
  hillCol?: string;
  dry?: number;        // 0 lush .. 1 drought
  camX?: number;       // centre of interest for scatter
  flowers?: number;
  clouds?: number;
  mist?: number;
};

export function ground(o: EnvOpts): Face[] {
  const f: Face[] = [];
  const cx = o.camX ?? 0;
  const base = o.groundCol ?? '#57a047';
  // big ground with mowing stripes for depth/speed readability
  for (let i = -8; i < 3; i++) {
    const z0 = i * 3.2, z1 = Math.min(z0 + 3.2, 8.5);
    for (let sx = -42; sx < 42; sx += 7)
      f.push(quad([cx + sx, 0, z0], [cx + sx + 7, 0, z0], [cx + sx + 7, 0, z1], [cx + sx, 0, z1],
        i % 2 ? base : shadeCol(base, 0.92)));
  }
  // dirt path along z=0.6
  for (let sx = -42; sx < 42; sx += 7)
    f.push(quad([cx + sx, 0.015, -0.5], [cx + sx + 7, 0.015, -0.5], [cx + sx + 7, 0.015, 1.7], [cx + sx, 0.015, 1.7],
      o.dry && o.dry > 0.5 ? '#c9a86a' : '#b98d5a'));
  if (o.dry && o.dry > 0.3) {
    // cracked mud patches
    const r = rng(77);
    for (let i = 0; i < 26; i++) {
      const x = cx - 18 + r() * 36, z = -6 + r() * 9;
      f.push(...ellipsoid([x, 0.02, z], [0.7 + r() * 0.9, 0.03, 0.45 + r() * 0.5], '#a97e4f', 8, 4));
    }
  }
  return f;
}

export function shadeCol(hex: string, f: number): string {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) => Math.min(255, Math.round(v * f)).toString(16).padStart(2, '0');
  return `#${c((n >> 16) & 255)}${c((n >> 8) & 255)}${c(n & 255)}`;
}

export function river(o: EnvOpts): Face[] {
  const level = o.river ?? 1;
  const z = o.riverZ ?? -3.6;
  const cx = o.camX ?? 0;
  const f: Face[] = [];
  const w = 0.7 + level * 2.3; // half width
  // sandy banks
  for (let sx = -42; sx < 42; sx += 7)
    f.push(quad([cx + sx, 0.02, z - w - 0.45], [cx + sx + 7, 0.02, z - w - 0.45],
      [cx + sx + 7, 0.02, z + w + 0.45], [cx + sx, 0.02, z + w + 0.45], '#e3cd96'));
  if (level > 0.03) {
    for (let sx = -42; sx < 42; sx += 7)
      f.push(quad([cx + sx, 0.05, z - w], [cx + sx + 7, 0.05, z - w],
        [cx + sx + 7, 0.05, z + w], [cx + sx, 0.05, z + w], '#2f9fd8'));
    // moving sparkle strips
    const flow = o.flow ?? o.t;
    for (let i = 0; i < 22; i++) {
      const r = rng(300 + i);
      const x = cx - 30 + ((r() * 60 + flow * (1.2 + level * 2.2)) % 60);
      const zz = z - w + r() * w * 2;
      const len = 0.7 + r() * 1.1;
      f.push(quad([x, 0.07, zz], [x + len, 0.07, zz], [x + len, 0.07, zz + 0.14], [x, 0.07, zz + 0.14],
        i % 3 ? '#7fd4f2' : '#c9f0fc'));
    }
  } else {
    // dry cracked riverbed
    for (let sx = -42; sx < 42; sx += 7)
      f.push(quad([cx + sx, 0.04, z - w], [cx + sx + 7, 0.04, z - w],
        [cx + sx + 7, 0.04, z + w], [cx + sx, 0.04, z + w], '#b08b57'));
  }
  return f;
}

export function tree(x: number, z: number, s: number, t: number, seed: number, dry = 0): Face[] {
  const r = rng(seed);
  const sway = Math.sin(t * 0.7 + seed) * 0.02;
  const f: Face[] = [];
  const trunkH = 2.6 * s;
  f.push(...limb([x, 0, z], [x + sway * 3, trunkH, z], 0.22 * s, 0.14 * s, '#7a5230', 8));
  // branches
  for (let i = 0; i < 3; i++) {
    const a = r() * Math.PI * 2;
    f.push(...limb([x, trunkH * 0.75, z],
      [x + Math.cos(a) * 1.1 * s, trunkH + 0.5 * s, z + Math.sin(a) * 1.1 * s],
      0.09 * s, 0.045 * s, '#7a5230', 7));
  }
  const greens = dry > 0.5 ? ['#8aa653', '#7d9a4a', '#97b25e'] : ['#2e7d3b', '#35954a', '#43a857', '#2a6e35'];
  const blobs = 4 + Math.floor(r() * 3);
  for (let i = 0; i < blobs; i++) {
    const a = (i / blobs) * Math.PI * 2 + r();
    const bx = x + Math.cos(a) * 0.85 * s + sway * 6;
    const by = trunkH + (0.55 + r() * 0.75) * s;
    const bz = z + Math.sin(a) * 0.85 * s;
    const br = (0.85 + r() * 0.55) * s * (1 - dry * 0.18);
    f.push(...ellipsoid([bx, by, bz], [br, br * 0.82, br], greens[i % greens.length], 9, 7));
  }
  return f;
}

export function forest(o: EnvOpts): Face[] {
  const f: Face[] = [];
  const cx = o.camX ?? 0;
  const r = rng(o.seed ?? 5);
  const n = o.trees ?? 16;
  for (let i = 0; i < n; i++) {
    const x = cx - 26 + r() * 52;
    const z = -7.5 - r() * 9; // background only: foreground trees cut the frame
    if (Math.abs(x - cx) < 3.4 && z > -8) continue; // keep stage clear
    f.push(...tree(x, z, 0.9 + r() * 1.15, o.t, 1000 + i * 37, o.dry ?? 0));
  }
  // bushes + grass tufts + flowers
  for (let i = 0; i < 20; i++) {
    const x = cx - 20 + r() * 40, z = -6.5 + r() * 11;
    if (Math.abs(z - 0.6) < 1.3) continue;
    f.push(...ellipsoid([x, 0.32, z], [0.55 + r() * 0.4, 0.36, 0.5], i % 2 ? '#35954a' : '#2e7d3b', 8, 6));
  }
  const fl = o.flowers ?? 14;
  const cols = ['#ff8fb5', '#f7c948', '#ff6b6b', '#c39bff', '#ffffff'];
  for (let i = 0; i < fl; i++) {
    const x = cx - 16 + r() * 32, z = -5.5 + r() * 9;
    if (Math.abs(z - 0.6) < 1.1) continue;
    const droop = (o.dry ?? 0) * 0.16;
    f.push(...limb([x, 0, z], [x + droop, 0.34 - droop, z], 0.025, 0.02, '#2e7d3b', 5));
    f.push(...ellipsoid([x + droop, 0.40 - droop, z], [0.11, 0.09, 0.11],
      (o.dry ?? 0) > 0.5 ? '#c9b458' : cols[i % cols.length], 7, 5));
  }
  return f;
}

export function hills(o: EnvOpts): Face[] {
  const cx = o.camX ?? 0;
  const col = o.hillCol ?? '#3d8a4c';
  const f: Face[] = [];
  const defs: [number, number, number, number][] = [
    [-20, -24, 17, 6.5], [2, -27, 21, 8], [24, -23, 16, 5.5], [-34, -20, 14, 5], [38, -21, 15, 6],
  ];
  for (const [x, z, rx, ry] of defs)
    f.push(...ellipsoid([cx + x, -ry * 0.25, z], [rx, ry, 7], col, 12, 7));
  return f;
}

export function clouds(o: EnvOpts): Face[] {
  const f: Face[] = [];
  const cx = o.camX ?? 0;
  const n = o.clouds ?? 5;
  for (let i = 0; i < n; i++) {
    const r = rng(500 + i * 13);
    const x = cx - 30 + ((r() * 60 + o.t * 0.35) % 60);
    const y = 8.5 + r() * 3.5, z = -19 - r() * 7;
    const s = 1.1 + r() * 1.3;
    for (const [dx, dy, rr] of [[0, 0, 1], [1.1, -0.15, 0.75], [-1.1, -0.18, 0.7], [0.4, 0.35, 0.65]] as const)
      f.push(...ellipsoid([x + dx * s, y + dy * s, z], [rr * s * 1.5, rr * s * 0.55, rr * s], '#ffffff', 9, 6));
  }
  return f;
}

export function mist(o: EnvOpts): Face[] { return []; }

export function rock(x: number, z: number, s: number, col = '#9aa0a8'): Face[] {
  return [
    ...ellipsoid([x, s * 0.42, z], [s, s * 0.62, s * 0.8], col, 8, 6),
    ...ellipsoid([x + s * 0.45, s * 0.3, z + s * 0.2], [s * 0.6, s * 0.42, s * 0.55], shadeCol(col, 0.88), 7, 5),
  ];
}

export function butterflies(t: number, cx: number, n = 5): Face[] {
  const f: Face[] = [];
  const cols = ['#ff8fb5', '#f7c948', '#7fd4f2', '#c39bff', '#ff9f5a'];
  for (let i = 0; i < n; i++) {
    const r = rng(900 + i * 7);
    const bx = cx + Math.sin(t * 0.45 + i * 2.4) * (3 + r() * 4);
    const by = 1.3 + Math.sin(t * 1.7 + i * 3) * 0.45 + r() * 0.8;
    const bz = -1.5 + Math.cos(t * 0.4 + i * 1.9) * 2.4;
    const flap = Math.abs(Math.sin(t * 11 + i * 2)) * 0.16;
    for (const side of [1, -1]) {
      f.push({
        pts: [[bx, by, bz], [bx - 0.16, by + 0.05 + flap, bz + side * 0.20],
          [bx + 0.10, by + 0.02 + flap * 0.6, bz + side * 0.22]],
        color: cols[i % cols.length],
      });
    }
    f.push(...ellipsoid([bx, by, bz], [0.09, 0.035, 0.035], '#4a4238', 6, 4));
  }
  return f;
}

// splash particles: deterministic arcs from origin, phase loops
export function splash(x: number, y: number, z: number, t: number, n = 16, col = '#7fd4f2', power = 1): Face[] {
  const f: Face[] = [];
  for (let i = 0; i < n; i++) {
    const r = rng(1400 + i * 11);
    const ph = (t * 1.4 + r()) % 1;
    const a = r() * Math.PI * 2;
    const vx = Math.cos(a) * (0.7 + r()) * power;
    const vz = Math.sin(a) * (0.7 + r()) * power;
    const vy = (1.8 + r() * 1.4) * power;
    const px = x + vx * ph, pz = z + vz * ph;
    const py = y + vy * ph - 3.4 * ph * ph * power;
    if (py < 0.04) continue;
    const s = 0.055 * (1 - ph * 0.4);
    f.push(...ellipsoid([px, py, pz], [s, s * 1.35, s], i % 3 ? col : '#c9f0fc', 6, 5));
  }
  return f;
}

// fountain arc from a point in a direction (Milo trunk spray)
export function spray(x: number, y: number, z: number, dirX: number, t: number, n = 22): Face[] {
  const f: Face[] = [];
  for (let i = 0; i < n; i++) {
    const r = rng(2100 + i * 17);
    const ph = (t * 1.15 + r()) % 1;
    const px = x + dirX * ph * 2.6 + (r() - 0.5) * 0.35 * ph;
    const py = y + ph * 2.3 - ph * ph * 3.1;
    const pz = z + (r() - 0.5) * 0.7 * ph;
    if (py < 0.05) continue;
    const s = 0.06;
    f.push(...ellipsoid([px, py, pz], [s, s * 1.4, s], i % 3 ? '#7fd4f2' : '#e2f7fe', 6, 5));
  }
  return f;
}

export function fallenTree(x: number, z: number, roll: number, lift = 0): Face[] {
  // giant trunk lying across the river (along z), roots at far end, branches up
  const f: Face[] = [];
  const cy = 1.05 + lift;
  const trunk: Face[] = [
    ...limb([x, cy, z - 5.2], [x, cy + 0.25, z + 4.6], 0.95, 0.72, '#6e4a2c', 11),
    ...ellipsoid([x, cy, z - 5.2], [0.98, 0.98, 0.35], '#c9a86a', 11, 8), // cut/root face rings
    ...ellipsoid([x, cy, z - 5.45], [0.68, 0.68, 0.2], '#a97e4f', 10, 7),
    ...ellipsoid([x, cy, z - 5.6], [0.38, 0.38, 0.14], '#8a6238', 9, 6),
  ];
  // roots
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    trunk.push(...limb([x, cy, z - 5.0],
      [x + Math.cos(a) * 1.7, cy + Math.sin(a) * 1.7, z - 6.1], 0.20, 0.07, '#6e4a2c', 7));
  }
  // branches with leaves
  const r = rng(42);
  for (let i = 0; i < 6; i++) {
    const bz = z - 3.6 + i * 1.5;
    const dir = i % 2 ? 1 : -1;
    trunk.push(...limb([x, cy + 0.5, bz], [x + dir * (1.4 + r()), cy + 2.0 + r(), bz + (r() - 0.5)],
      0.20, 0.08, '#6e4a2c', 7));
    trunk.push(...ellipsoid([x + dir * 1.8, cy + 2.5 + r() * 0.6, bz], [1.05, 0.8, 1.0],
      i % 2 ? '#35954a' : '#2e7d3b', 9, 7));
  }
  // vines wrapping trunk
  for (let i = 0; i < 4; i++) {
    const vz = z - 2.8 + i * 1.9;
    trunk.push(...ellipsoid([x, cy + 0.08, vz], [1.02, 1.02, 0.16], '#3c7d40', 11, 8));
  }
  return xform(trunk, pivot(x, 0.2, z, rotZ(roll)));
}

export function damRocks(x: number, z: number): Face[] {
  const f: Face[] = [];
  const defs: [number, number, number][] = [
    [0.9, -3.4, 1.15], [1.3, -1.6, 1.4], [1.1, 0.4, 1.2], [1.4, 2.2, 1.5], [1.0, 3.9, 1.1],
    [2.2, -2.5, 0.95], [2.4, 1.2, 1.05], [2.1, 3.2, 0.85],
  ];
  for (const [dx, dz, s] of defs) f.push(...rock(x + dx, z + dz, s));
  return f;
}

export function lake(x: number, z: number, t: number, w = 9, d = 11): Face[] {
  const f: Face[] = [
    quad([x, 0.55, z - d / 2], [x + w, 0.55, z - d / 2], [x + w, 0.55, z + d / 2], [x, 0.55, z + d / 2], '#2f9fd8'),
  ];
  for (let i = 0; i < 16; i++) {
    const r = rng(700 + i);
    const sx = x + 0.5 + ((r() * (w - 1) + t * 0.5) % (w - 1));
    const sz = z - d / 2 + r() * d;
    f.push(quad([sx, 0.58, sz], [sx + 0.9, 0.58, sz], [sx + 0.9, 0.58, sz + 0.15], [sx, 0.58, sz + 0.15], '#aee6fa'));
  }
  return f;
}

export {lerp, clamp};
export type {V3};
