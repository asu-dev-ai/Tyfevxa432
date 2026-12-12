// Tiny deterministic 3D engine: polygon meshes, articulated rigs, painter's
// algorithm, flat shading. Pure function of frame — no Math.random/Date.now.
// Coordinates: x right, y up, z toward camera-ish. Character forward = +x.
export type V3 = [number, number, number];
export type Face = {pts: V3[]; color: string; glow?: number};

export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => { t = clamp(t); return t * t * (3 - 2 * t); };
export const seg = (t: number, a: number, b: number) => smooth((t - a) / (b - a));
export const pingpong = (t: number) => { const m = ((t % 2) + 2) % 2; return m < 1 ? m : 2 - m; };
// seeded rng
export const rng = (seed: number) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a: V3, s: number): V3 => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const norm = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return mul(a, 1 / l); };

export type Mat = (p: V3) => V3;
export const ident: Mat = (p) => p;
export const tr = (x: number, y: number, z: number): Mat => (p) => [p[0] + x, p[1] + y, p[2] + z];
export const rotX = (a: number): Mat => (p) => {
  const c = Math.cos(a), s = Math.sin(a);
  return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c];
};
export const rotY = (a: number): Mat => (p) => {
  const c = Math.cos(a), s = Math.sin(a);
  return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c];
};
export const rotZ = (a: number): Mat => (p) => {
  const c = Math.cos(a), s = Math.sin(a);
  return [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]];
};
export const scl = (x: number, y = x, z = x): Mat => (p) => [p[0] * x, p[1] * y, p[2] * z];
export const compose = (...ms: Mat[]): Mat => (p) => ms.reduceRight((q, m) => m(q), p);
// pivot rotation: rotate about a point
export const pivot = (px: number, py: number, pz: number, m: Mat): Mat =>
  compose(tr(px, py, pz), m, tr(-px, -py, -pz));

export const xform = (faces: Face[], m: Mat): Face[] =>
  faces.map((f) => ({...f, pts: f.pts.map(m)}));

const F = (pts: V3[], color: string): Face => ({pts, color});

// ellipsoid (low-poly sphere), centre c, radii r
export function ellipsoid(c: V3, r: V3, color: string, segN = 10, rings = 7): Face[] {
  const faces: Face[] = [];
  const pt = (i: number, j: number): V3 => {
    const phi = (i / rings) * Math.PI; // 0 top .. PI bottom
    const th = (j / segN) * Math.PI * 2;
    return [
      c[0] + r[0] * Math.sin(phi) * Math.cos(th),
      c[1] + r[1] * Math.cos(phi),
      c[2] + r[2] * Math.sin(phi) * Math.sin(th),
    ];
  };
  for (let i = 0; i < rings; i++) {
    for (let j = 0; j < segN; j++) {
      const a = pt(i, j), b = pt(i, j + 1), d = pt(i + 1, j + 1), e = pt(i + 1, j);
      if (i === 0) faces.push(F([a, d, e], color));
      else if (i === rings - 1) faces.push(F([a, b, d], color));
      else faces.push(F([a, b, d, e], color));
    }
  }
  return faces;
}

// tapered cylinder between two points (limbs, trunk, branches, tail segments)
export function limb(a: V3, b: V3, r1: number, r2: number, color: string, segN = 8): Face[] {
  const axis = norm(sub(b, a));
  const helper: V3 = Math.abs(axis[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
  const u = norm(cross(axis, helper));
  const v = cross(axis, u);
  const ring = (c: V3, r: number): V3[] =>
    Array.from({length: segN}, (_, j) => {
      const th = (j / segN) * Math.PI * 2;
      return add(c, add(mul(u, Math.cos(th) * r), mul(v, Math.sin(th) * r)));
    });
  const ra = ring(a, r1), rb = ring(b, r2);
  const faces: Face[] = [];
  for (let j = 0; j < segN; j++) {
    const j1 = (j + 1) % segN;
    faces.push(F([ra[j], rb[j], rb[j1], ra[j1]], color));
  }
  // end cap at b
  for (let j = 0; j < segN; j++) {
    const j1 = (j + 1) % segN;
    faces.push(F([b, rb[j1], rb[j]], color));
  }
  return faces;
}

// cone: base centre c, apex p, base radius r
export function cone(c: V3, p: V3, r: number, color: string, segN = 9): Face[] {
  return limb(c, p, r, 0.001, color, segN);
}

// box centred c, size s
export function box(c: V3, s: V3, color: string): Face[] {
  const [x, y, z] = c, [w, h, d] = [s[0] / 2, s[1] / 2, s[2] / 2];
  const v: V3[] = [
    [x - w, y - h, z - d], [x + w, y - h, z - d], [x + w, y + h, z - d], [x - w, y + h, z - d],
    [x - w, y - h, z + d], [x + w, y - h, z + d], [x + w, y + h, z + d], [x - w, y + h, z + d],
  ];
  const quads = [[0, 1, 2, 3], [5, 4, 7, 6], [4, 0, 3, 7], [1, 5, 6, 2], [3, 2, 6, 7], [4, 5, 1, 0]];
  return quads.map((q) => F(q.map((i) => v[i]), color));
}

// flat quad on ground / plane strip
export function quad(a: V3, b: V3, c: V3, d: V3, color: string): Face {
  return F([a, b, c, d], color);
}

// ---- shading + projection ----
const shadeCache = new Map<string, string>();
export function shade(hex: string, f: number): string {
  const key = hex + '|' + f.toFixed(2);
  const hit = shadeCache.get(key);
  if (hit) return hit;
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.round(((n >> 16) & 255) * f));
  const g = Math.min(255, Math.round(((n >> 8) & 255) * f));
  const b = Math.min(255, Math.round((n & 255) * f));
  const out = `rgb(${r},${g},${b})`;
  shadeCache.set(key, out);
  return out;
}

export type Camera = {pos: V3; look: V3; fov: number};
export type Poly = {points: string; fill: string; depth: number};

const LIGHT = norm([-0.45, 0.85, 0.55]);

export function project(faces: Face[], cam: Camera, W: number, H: number): Poly[] {
  const fwd = norm(sub(cam.look, cam.pos));
  const right = norm(cross(fwd, [0, 1, 0]));
  const up = cross(right, fwd);
  const f = (H / 2) / Math.tan((cam.fov * Math.PI) / 360);
  const out: Poly[] = [];
  for (const face of faces) {
    const camPts = face.pts.map((p) => {
      const d = sub(p, cam.pos);
      return [dot(d, right), dot(d, up), dot(d, fwd)] as V3;
    });
    if (camPts.some((p) => p[2] < 0.35)) continue;
    const depth = camPts.reduce((s, p) => s + p[2], 0) / camPts.length;
    // face normal in world space for flat shading
    const n = norm(cross(sub(face.pts[1], face.pts[0]), sub(face.pts[2], face.pts[0])));
    const lit = 0.62 + 0.5 * Math.abs(dot(n, LIGHT));
    const points = camPts
      .map((p) => `${(W / 2 + (f * p[0]) / p[2]).toFixed(1)},${(H / 2 - (f * p[1]) / p[2]).toFixed(1)}`)
      .join(' ');
    out.push({points, fill: shade(face.color, lit * (face.glow ?? 1)), depth});
  }
  out.sort((a, b) => b.depth - a.depth);
  return out;
}

// soft blob shadow on ground y=0.02
export function shadow(x: number, z: number, rx: number, rz: number): Face {
  const pts: V3[] = [];
  for (let j = 0; j < 12; j++) {
    const th = (j / 12) * Math.PI * 2;
    pts.push([x + Math.cos(th) * rx, 0.02, z + Math.sin(th) * rz]);
  }
  return {pts, color: '#1d4a26', glow: 0.55};
}
