import React from 'react';
import { NV } from './theme';
import { clamp01 } from '../../components/lib';

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** A computer chip card with pins. p = draw-in progress. */
export const ChipCard: React.FC<{ w?: number; h?: number; label: string; sub?: string; color?: string; p?: number; crack?: number }> = ({ w = 560, h = 380, label, sub, color = NV.green, p = 1, crack = 0 }) => (
  <div style={{ width: w, height: h, position: 'relative' }}>
    {Array.from({ length: 7 }).map((_, i) => (
      <React.Fragment key={`t${i}`}>
        <div style={{ position: 'absolute', top: -26, left: 40 + i * ((w - 110) / 6), width: 16, height: 30, background: color, opacity: 0.75, borderRadius: 3 }} />
        <div style={{ position: 'absolute', bottom: -26, left: 40 + i * ((w - 110) / 6), width: 16, height: 30, background: color, opacity: 0.75, borderRadius: 3 }} />
      </React.Fragment>
    ))}
    {Array.from({ length: 4 }).map((_, i) => (
      <React.Fragment key={`s${i}`}>
        <div style={{ position: 'absolute', left: -26, top: 40 + i * ((h - 110) / 3), width: 30, height: 16, background: color, opacity: 0.75, borderRadius: 3 }} />
        <div style={{ position: 'absolute', right: -26, top: 40 + i * ((h - 110) / 3), width: 30, height: 16, background: color, opacity: 0.75, borderRadius: 3 }} />
      </React.Fragment>
    ))}
    <div style={{ position: 'absolute', inset: 0, background: '#0B120A', border: `4px solid ${color}`, borderRadius: 26, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      <div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontSize: 92, color: NV.ink, letterSpacing: 2 }}>{label}</div>
      {sub ? <div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 700, fontSize: 30, color, letterSpacing: 4, marginTop: 8 }}>{sub}</div> : null}
      {/* GLOBAL RULE G3 (user QC 2026-12-06): failure is marked with a clean
          ❌ cross badge, never scratch/crack lines. */}
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: 'absolute', inset: 0 }}>
        {crack > 0 && (
          <g opacity={crack}>
            <circle cx={w * 0.5} cy={h * 0.52} r={56} fill="rgba(12,4,4,0.78)" stroke={NV.red} strokeWidth={5} />
            <line x1={w * 0.5 - 30} y1={h * 0.52 - 30} x2={w * 0.5 + 30} y2={h * 0.52 + 30} stroke={NV.red} strokeWidth={12} strokeLinecap="round" />
            <line x1={w * 0.5 + 30} y1={h * 0.52 - 30} x2={w * 0.5 - 30} y2={h * 0.52 + 30} stroke={NV.red} strokeWidth={12} strokeLinecap="round" />
          </g>
        )}
      </svg>
      <div style={{ position: 'absolute', inset: 0, background: `rgba(229,72,77,${crack * 0.12})` }} />
      <div style={{ position: 'absolute', inset: 0, transform: `scaleX(${p})`, transformOrigin: 'left', background: 'transparent' }} />
    </div>
  </div>
);

/** Diner booth scene, code-drawn. lampSwing in radians. */
export const Diner: React.FC<{ p: number; lampSwing?: number }> = ({ p, lampSwing = 0 }) => (
  <svg width={880} height={600} viewBox="0 0 880 600">
    {/* window with blinds */}
    <g opacity={p}>
      <rect x={70} y={40} width={740} height={300} rx={18} fill="#101B0E" stroke={NV.panelEdge} strokeWidth={4} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={90} y={66 + i * 44} width={700} height={16} rx={8} fill={NV.green} opacity={0.16 + 0.05 * Math.sin(i)} />
      ))}
      <circle cx={700} cy={110} r={34} fill={NV.gold} opacity={0.5} />
    </g>
    {/* hanging lamp */}
    <g transform={`rotate(${(lampSwing * 180) / Math.PI} 440 0)`}>
      <line x1={440} y1={0} x2={440} y2={150} stroke={NV.dim} strokeWidth={5} />
      <path d="M 385 205 L 495 205 L 465 148 L 415 148 Z" fill={NV.green} opacity={0.9 * p} />
      <ellipse cx={440} cy={212} rx={62} ry={12} fill={NV.gold} opacity={0.55 * p} />
    </g>
    {/* table */}
    <g opacity={p}>
      <rect x={300} y={400} width={280} height={26} rx={10} fill="#22331B" />
      <rect x={424} y={426} width={32} height={110} fill="#22331B" />
      <rect x={380} y={536} width={120} height={16} rx={8} fill="#22331B" />
      {/* coffee cups + notebook */}
      <rect x={345} y={372} width={34} height={28} rx={5} fill={NV.ink} opacity={0.9} />
      <rect x={500} y={372} width={34} height={28} rx={5} fill={NV.ink} opacity={0.9} />
      <rect x={408} y={366} width={64} height={36} rx={4} fill={NV.gold} opacity={0.85} transform="rotate(-4 440 384)" />
    </g>
    {/* benches */}
    <g opacity={p}>
      <rect x={120} y={360} width={150} height={180} rx={20} fill="#31441F" />
      <rect x={120} y={360} width={150} height={54} rx={20} fill={NV.green} opacity={0.5} />
      <rect x={610} y={360} width={150} height={180} rx={20} fill="#31441F" />
      <rect x={610} y={360} width={150} height={54} rx={20} fill={NV.green} opacity={0.5} />
    </g>
  </svg>
);

/** Person icon; off = greyed/fired. */
export const Person: React.FC<{ size?: number; off?: boolean; color?: string }> = ({ size = 92, off = false, color = NV.greenHi }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ opacity: off ? 0.32 : 1 }}>
    <circle cx={50} cy={30} r={17} fill={off ? NV.grey : color} />
    <path d="M 18 92 C 18 62 34 52 50 52 C 66 52 82 62 82 92 Z" fill={off ? NV.grey : color} />
    {off ? <g stroke={NV.red} strokeWidth={6} strokeLinecap="round"><line x1={22} y1={22} x2={78} y2={80} /><line x1={78} y1={22} x2={22} y2={80} /></g> : null}
  </svg>
);

/** Horizontal gauge 0..1 with segments. */
export const Gauge: React.FC<{ frac: number; w?: number; color?: string }> = ({ frac, w = 760, color = NV.red }) => (
  <div style={{ width: w, height: 44, borderRadius: 12, border: `3px solid ${NV.panelEdge}`, background: '#0A0F09', overflow: 'hidden', position: 'relative' }}>
    <div style={{ position: 'absolute', inset: 0, width: `${clamp01(frac) * 100}%`, background: `linear-gradient(90deg, ${color}88, ${color})` }} />
    {Array.from({ length: 9 }).map((_, i) => (
      <div key={i} style={{ position: 'absolute', top: 0, bottom: 0, left: `${(i + 1) * 10}%`, width: 2, background: 'rgba(0,0,0,0.45)' }} />
    ))}
  </div>
);

/** Server rack with blinking lights. seed varies pattern; lit 0..1 how many rows lit. */
export const Rack: React.FC<{ w?: number; h?: number; seed?: number; lit?: number; t?: number }> = ({ w = 150, h = 380, seed = 1, lit = 1, t = 0 }) => {
  const rows = 8;
  return (
    <div style={{ width: w, height: h, background: '#0B110A', border: `3px solid ${NV.panelEdge}`, borderRadius: 14, padding: 12, boxSizing: 'border-box' }}>
      {Array.from({ length: rows }).map((_, r) => {
        const on = r / rows < lit;
        const blink = Math.sin(t * 6 + seed * 7 + r * 2.3) > 0.1;
        return (
          <div key={r} style={{ height: (h - 24) / rows - 8, marginBottom: 8, borderRadius: 6, background: on ? '#16240F' : '#0A0D09', display: 'flex', alignItems: 'center', gap: 8, paddingLeft: 10 }}>
            <div style={{ width: 12, height: 12, borderRadius: 6, background: on ? (blink ? NV.greenHi : NV.green) : '#2A3324' }} />
            <div style={{ width: 12, height: 12, borderRadius: 6, background: on ? (blink ? NV.green : '#33510F') : '#232B1E' }} />
            <div style={{ flex: 1, height: 6, borderRadius: 3, background: on ? '#243B12' : '#1B2117', marginRight: 10 }} />
          </div>
        );
      })}
    </div>
  );
};

/** Rising value line (chart family visual). p = draw progress 0..1.
 *  GLOBAL RULE G1 (user QC 2026-12-06): the dot is GLUED to the line's drawing
 *  tip — its position is the true arc-length point of the same cubic path at
 *  (p × total path length), and the dash uses the measured path length, so dot,
 *  tip and progress can never drift apart. The dot is a plain circle in the
 *  same coordinate space (no transforms) so it never distorts.
 *  (Was: dot positioned by rough linear mixes — it lagged and stuck.) */
export const RocketLine: React.FC<{ p: number; w?: number; h?: number }> = ({ p, w = 880, h = 420 }) => {
  const P0: [number, number] = [20, h - 30];
  const P1: [number, number] = [w * 0.3, h - 40];
  const P2: [number, number] = [w * 0.45, h * 0.78];
  const P3: [number, number] = [w * 0.62, h * 0.52];
  const P4: [number, number] = [w * 0.78, h * 0.3];
  const P5: [number, number] = [w * 0.88, h * 0.16];
  const P6: [number, number] = [w - 24, 26];
  const cubic = (a: [number, number], b: [number, number], c: [number, number], d: [number, number], u: number): [number, number] => {
    const v = 1 - u;
    return [
      v * v * v * a[0] + 3 * v * v * u * b[0] + 3 * v * u * u * c[0] + u * u * u * d[0],
      v * v * v * a[1] + 3 * v * v * u * b[1] + 3 * v * u * u * c[1] + u * u * u * d[1],
    ];
  };
  const pts: Array<[number, number]> = [];
  for (let i = 0; i <= 120; i++) pts.push(cubic(P0, P1, P2, P3, i / 120));
  for (let i = 1; i <= 120; i++) pts.push(cubic(P3, P4, P5, P6, i / 120));
  const cum: number[] = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = cum[cum.length - 1];
  const target = clamp01(p) * total;
  let idx = 1;
  while (idx < cum.length - 1 && cum[idx] < target) idx++;
  const segLen = cum[idx] - cum[idx - 1] || 1;
  const fr = (target - cum[idx - 1]) / segLen;
  const ex = pts[idx - 1][0] + (pts[idx][0] - pts[idx - 1][0]) * fr;
  const ey = pts[idx - 1][1] + (pts[idx][1] - pts[idx - 1][1]) * fr;
  const path = `M ${P0[0]} ${P0[1]} C ${P1[0]} ${P1[1]}, ${P2[0]} ${P2[1]}, ${P3[0]} ${P3[1]} C ${P4[0]} ${P4[1]}, ${P5[0]} ${P5[1]}, ${P6[0]} ${P6[1]}`;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      {[0.25, 0.5, 0.75].map((f) => (
        <line key={f} x1={0} y1={h * f} x2={w} y2={h * f} stroke={NV.panelEdge} strokeWidth={2} strokeDasharray="4 10" opacity={0.6} />
      ))}
      <path d={path} stroke={NV.greenHi} strokeWidth={9} fill="none" strokeLinecap="round" strokeDasharray={total} strokeDashoffset={total * (1 - clamp01(p))} />
      <circle cx={ex} cy={ey} r={15} fill={NV.gold} opacity={p > 0.02 ? 1 : 0} />
      <circle cx={ex} cy={ey} r={28} fill="none" stroke={NV.gold} strokeWidth={3} opacity={p > 0.02 ? 0.5 : 0} />
    </svg>
  );
};

/** Falling trend line for flop scenes. G1 applies here too: the dot rides the
 *  true arc-length point of the polyline at (p × total length). */
export const DownTrend: React.FC<{ p: number; w?: number; h?: number }> = ({ p, w = 920, h = 150 }) => {
  const pts: Array<[number, number]> = [[10, 18], [240, 52], [470, 78], [700, 108], [910, 136]];
  const toPath = pts.map((q, i) => `${i === 0 ? 'M' : 'L'}${q[0]} ${q[1]}`).join(' ');
  const segs = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]));
  const total = segs.reduce((a, b) => a + b, 0);
  let d = clamp01(p) * total;
  let dx = pts[0][0], dy = pts[0][1];
  for (let i = 0; i < segs.length; i++) {
    if (d <= segs[i]) {
      const fr = segs[i] === 0 ? 0 : d / segs[i];
      dx = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * fr;
      dy = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * fr;
      break;
    }
    d -= segs[i];
    dx = pts[i + 1][0]; dy = pts[i + 1][1];
  }
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <path d={toPath} fill="none" stroke={NV.red} strokeWidth={7} strokeLinecap="round" strokeDasharray={1000} strokeDashoffset={1000 * (1 - clamp01(p))} opacity={0.85} />
      {p > 0.02 && <circle cx={dx} cy={dy} r={12} fill={NV.red} />}
    </svg>
  );
};

export const GamepadIcon: React.FC<{ size?: number; color?: string }> = ({ size = 190, color = NV.ink }) => (
  <svg width={size} height={size * 0.72} viewBox="0 0 200 144">
    <path d="M 38 26 L 162 26 C 186 26 196 52 192 84 C 188 116 168 128 148 112 L 132 98 L 68 98 L 52 112 C 32 128 12 116 8 84 C 4 52 14 26 38 26 Z" fill="none" stroke={color} strokeWidth={9} />
    <path d="M 52 52 L 52 84 M 36 68 L 68 68" stroke={color} strokeWidth={9} strokeLinecap="round" />
    <circle cx={140} cy={58} r={9} fill={NV.redSoft} />
    <circle cx={162} cy={78} r={9} fill={NV.gold} />
    <circle cx={118} cy={78} r={9} fill={NV.teal} />
  </svg>
);

export const FlaskIcon: React.FC<{ size?: number; color?: string }> = ({ size = 170, color = NV.teal }) => (
  <svg width={size} height={size} viewBox="0 0 160 160">
    <path d="M 64 14 L 96 14 M 70 14 L 70 58 L 34 128 C 28 141 36 150 50 150 L 110 150 C 124 150 132 141 126 128 L 90 58 L 90 14" fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M 48 108 L 112 108" stroke={color} strokeWidth={7} strokeLinecap="round" opacity={0.7} />
    <circle cx={66} cy={128} r={7} fill={color} opacity={0.8} />
    <circle cx={92} cy={120} r={5} fill={color} opacity={0.6} />
    <circle cx={80} cy={136} r={4} fill={color} opacity={0.9} />
  </svg>
);
