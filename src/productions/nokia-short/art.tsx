import React from 'react';
import {C} from './theme';

// Original stylized recreations for the Nokia Ch1 Short — drawn in code in the
// film's palette. No logos as images, no copied assets: a candybar phone, a
// Finland silhouette, a crown, coins.

/** Candybar phone glyph (our own drawing). `lit` 0..1 = screen/body glow. */
export const PhoneGlyph: React.FC<{
  width: number;
  lit?: number;
  body?: string;
  screen?: string;
  style?: React.CSSProperties;
}> = ({width, lit = 0, body = C.tileOff, screen, style}) => {
  const h = width * 1.92;
  const scr = screen ?? (lit > 0.05 ? C.blueBright : '#24334F');
  return (
    <svg width={width} height={h} viewBox="0 0 100 192" style={style}>
      <rect x="6" y="4" width="88" height="184" rx="15" fill={body} />
      <rect x="6" y="4" width="88" height="184" rx="15" fill="none" stroke={lit > 0.05 ? C.blue : C.line} strokeWidth="2.5" />
      <rect x="40" y="13" width="20" height="4" rx="2" fill="#31435F" />
      <rect x="20" y="24" width="60" height="52" rx="6" fill={scr} opacity={0.35 + 0.65 * lit} />
      {[0, 1, 2, 3].map((r) =>
        [0, 1, 2].map((c) => (
          <circle key={`${r}-${c}`} cx={32 + c * 18} cy={94 + r * 19} r="5.4"
            fill={lit > 0.05 ? '#33507C' : '#27364F'} />
        )),
      )}
      <circle cx="50" cy="178" r="3.4" fill="#31435F" />
    </svg>
  );
};

/** Simplified Finland silhouette (stylized polygon, drawn for this film). */
export const FinlandMap: React.FC<{
  width: number;
  fill?: string;
  stroke?: string;
  style?: React.CSSProperties;
}> = ({width, fill = C.deepBlue, stroke = C.blue, style}) => (
  <svg width={width} height={width * 1.28} viewBox="0 0 500 640" style={style}>
    <polygon
      fill={fill}
      stroke={stroke}
      strokeWidth="5"
      strokeLinejoin="round"
      points="150,600 205,616 268,606 330,596 362,584 384,540 372,486 398,436 388,368 414,300 402,232 366,158 336,96 302,44 262,30 224,52 196,86 128,118 148,162 168,226 150,296 166,378 142,448 158,516"
    />
  </svg>
);

export const CROWN_PATH =
  'M40 248 L18 84 L128 168 L220 44 L312 168 L422 84 L400 248 Z';

/** Crown outline/fill. drawP 0..1 strokes the outline on; fillP 0..1 fills it. */
export const Crown: React.FC<{
  width: number;
  drawP?: number;
  fillP?: number;
  stroke?: string;
  fill?: string;
  style?: React.CSSProperties;
}> = ({width, drawP = 1, fillP = 0, stroke = C.gold, fill = C.gold, style}) => (
  <svg width={width} height={width * (300 / 440)} viewBox="0 0 440 300" style={style}>
    <path d={CROWN_PATH} fill={fill} fillOpacity={fillP * 0.9} stroke="none" />
    <path
      d={CROWN_PATH}
      fill="none"
      stroke={stroke}
      strokeWidth="10"
      strokeLinejoin="round"
      pathLength={1}
      strokeDasharray={1}
      strokeDashoffset={1 - drawP}
    />
    {[18, 220, 422].map((cx, i) => (
      <circle key={i} cx={cx} cy={i === 1 ? 34 : 74} r="13" fill={fill} fillOpacity={fillP} stroke={stroke} strokeWidth="6" />
    ))}
    <line x1="52" y1="272" x2="388" y2="272" stroke={stroke} strokeWidth="10" strokeLinecap="round" opacity={drawP} />
  </svg>
);

/** A falling coin with a € face. */
export const Coin: React.FC<{size: number; style?: React.CSSProperties}> = ({size, style}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={style}>
    <circle cx="50" cy="50" r="44" fill="#8A6D1F" stroke={C.amber} strokeWidth="5" />
    <circle cx="50" cy="50" r="34" fill="none" stroke={C.amber} strokeWidth="2.5" opacity="0.7" />
    <text x="50" y="66" textAnchor="middle" fontSize="46" fontWeight="700" fill={C.amber} fontFamily="Inter, sans-serif">€</text>
  </svg>
);

/** Crack lines across the frame (the film's fracture motif, redrawn). */
export const Cracks: React.FC<{p: number; style?: React.CSSProperties}> = ({p, style}) => (
  <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, ...style}}>
    {[
      'M-20 700 L360 760 L620 700 L1100 780',
      'M300 640 L420 900 L380 1180',
      'M640 720 L760 980 L720 1300 L820 1560',
      'M420 900 L180 1080 L60 1420',
      'M760 980 L980 1120',
    ].map((d, i) => (
      <path key={i} d={d} fill="none" stroke="rgba(245,239,224,0.85)" strokeWidth="4"
        pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.min(1, Math.max(0, p * 1.6 - i * 0.12))} />
    ))}
  </svg>
);
