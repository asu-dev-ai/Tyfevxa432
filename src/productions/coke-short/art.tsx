import React from 'react';
import {C} from './theme';

// Stylized soda can (own drawing) — red body, white wave, label text.
export const CanGlyph: React.FC<{width: number; label?: string; dim?: number}> = ({width, label = 'NEW COKE', dim = 0}) => {
  const h = width * 1.9;
  return (
    <svg width={width} height={h} viewBox="0 0 200 380">
      <defs>
        <linearGradient id="canBody" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#8F121C" />
          <stop offset="28%" stopColor="#E8222D" />
          <stop offset="55%" stopColor="#FF5A52" />
          <stop offset="100%" stopColor="#7A0E16" />
        </linearGradient>
      </defs>
      <rect x="18" y="26" width="164" height="336" rx="26" fill="url(#canBody)" opacity={1 - dim * 0.55} />
      <rect x="30" y="8" width="140" height="22" rx="10" fill="#C9CDD4" />
      <rect x="52" y="13" width="96" height="9" rx="4" fill="#9AA0A8" />
      <path d="M18 218 C 70 178, 130 258, 182 208 L 182 268 C 130 316, 70 240, 18 282 Z" fill="#FFF6E9" opacity={0.92} />
      <text x="100" y="150" textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={800}
        fontSize="30" fill="#FFF6E9" letterSpacing="2">{label.split(' ')[0]}</text>
      <text x="100" y="188" textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={800}
        fontSize="30" fill="#FFF6E9" letterSpacing="2">{label.split(' ')[1] || ''}</text>
    </svg>
  );
};

// Stylized contour bottle (own drawing) — proper contour proportions:
// max body width 80 units vs 291 units of height (~1:3.6, like the real bottle).
// Redrawn in the 2026-12-06 fix pass: the old glyph squeezed the bottle into the
// middle 40% of its viewBox, so at render width it read as a thin thermometer.
export const BottleGlyph: React.FC<{width: number; glow?: number}> = ({width, glow = 0}) => {
  const h = width * 2.75;
  return (
    <svg width={width} height={h} viewBox="0 0 120 330">
      <path d="M47 16 h26 c0 12 8 16 8 28 c0 7 -2 11 -2 17 c13 9 21 24 21 44 c0 10 -4 16 -4 26 c0 8 4 13 4 22 v118 c0 24 -17 36 -40 36 s-40 -12 -40 -36 V153 c0 -9 4 -14 4 -22 c0 -10 -4 -16 -4 -26 c0 -20 8 -35 21 -44 c0 -6 -2 -10 -2 -17 c0 -12 8 -16 8 -28 Z"
        fill="#3A0D12" stroke={glow > 0 ? `rgba(255,75,85,${0.35 + 0.6 * glow})` : '#5A1A22'} strokeWidth="3" />
      <rect x="45" y="2" width="30" height="13" rx="4" fill="#C9CDD4" />
      <rect x="40" y="56" width="40" height="9" rx="4" fill="#5A1A22" />
      <path d="M25 162 c12 9 58 9 70 0 v48 c-12 9 -58 9 -70 0 Z" fill="#E8222D" opacity="0.92" />
      <text x="60" y="196" textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={800} fontSize="15" fill="#FFF6E9">CLASSIC</text>
      {[36, 48, 60, 72, 84].map((x) => (
        <path key={x} d={`M${x} 228 c2 18 2 36 0 54`} stroke="#5A1A22" strokeWidth="3" fill="none" opacity="0.85" />
      ))}
      <path d="M33 118 c-5 34 -5 110 0 148" stroke="rgba(255,255,255,0.10)" strokeWidth="6" fill="none" strokeLinecap="round" />
    </svg>
  );
};

// Two-line cola-wars chart. p1 = Pepsi (rising) draw progress, p2 = Coke (falling).
// Fix pass 2026-12-06: labels are anchored to each line's END (PEPSI above the blue
// line's end, COKE below the red line's end) and fade in as their line arrives;
// dots travel the true polyline length; the viewBox aspect is no longer stretched.
export const WarChart: React.FC<{width: number; p1: number; p2: number}> = ({width, p1, p2}) => {
  const h = width * (380 / 840);
  const P: Array<[number, number]> = [[20, 300], [180, 268], [340, 224], [500, 168], [660, 108], [820, 58]];
  const K: Array<[number, number]> = [[20, 70], [180, 96], [340, 138], [500, 186], [660, 238], [820, 292]];
  const toPath = (pts: Array<[number, number]>) => pts.map((q, i) => `${i === 0 ? 'M' : 'L'}${q[0]} ${q[1]}`).join(' ');
  const along = (pts: Array<[number, number]>, p: number): [number, number] => {
    const segs = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]));
    const total = segs.reduce((a, b) => a + b, 0);
    let d = Math.min(1, Math.max(0, p)) * total;
    for (let i = 0; i < segs.length; i++) {
      if (d <= segs[i]) {
        const f = segs[i] === 0 ? 0 : d / segs[i];
        return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f];
      }
      d -= segs[i];
    }
    return pts[pts.length - 1];
  };
  const [px, py] = along(P, p1);
  const [kx, ky] = along(K, p2);
  const dash = (p: number) => ({strokeDasharray: 1000, strokeDashoffset: 1000 * (1 - p)});
  return (
    <svg width={width} height={h} viewBox="0 0 840 380">
      {[70, 150, 230, 310].map((y) => (
        <line key={y} x1="20" y1={y} x2="820" y2={y} stroke={C.line} strokeWidth="2" strokeDasharray="4 10" />
      ))}
      <path d={toPath(P)} fill="none" stroke={C.blue} strokeWidth="9" strokeLinecap="round" {...dash(p1)} />
      <path d={toPath(K)} fill="none" stroke={C.redBright} strokeWidth="9" strokeLinecap="round" {...dash(p2)} />
      {p1 > 0.03 && <circle cx={px} cy={py} r="13" fill={C.blue} />}
      {p2 > 0.03 && <circle cx={kx} cy={ky} r="13" fill={C.redBright} />}
      <text x="812" y="38" textAnchor="end" fontFamily="Inter, sans-serif" fontWeight={800} fontSize="34" fill={C.blue} opacity={p1 > 0.8 ? 1 : 0}>PEPSI</text>
      <text x="812" y="342" textAnchor="end" fontFamily="Inter, sans-serif" fontWeight={800} fontSize="34" fill={C.redBright} opacity={p2 > 0.8 ? 1 : 0}>COKE</text>
    </svg>
  );
};

// Dotted globe (own drawing) for the "today" scene.
export const DotGlobe: React.FC<{size: number; p: number}> = ({size, p}) => {
  const dots: React.ReactNode[] = [];
  const R = size / 2 - 8;
  const rows = 13;
  for (let r = 0; r < rows; r++) {
    const y = -R + (2 * R * r) / (rows - 1);
    const half = Math.sqrt(Math.max(0, R * R - y * y));
    const n = Math.max(1, Math.floor(half / 26));
    for (let i = 0; i <= n; i++) {
      const x = n === 0 ? 0 : -half + (2 * half * i) / n;
      const idx = r * 20 + i;
      const on = (idx * 37) % 100 < p * 100;
      dots.push(<circle key={idx} cx={size / 2 + x} cy={size / 2 + y} r={on ? 7 : 4}
        fill={on ? '#FF4B55' : '#4A232A'} opacity={on ? 0.95 : 0.6} />);
    }
  }
  return <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>{dots}</svg>;
};
