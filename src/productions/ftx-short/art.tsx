import React from 'react';
import {useCurrentFrame} from 'remotion';
import {FX} from './theme';

// Deterministic pseudo-random from an index (stable across frames/renders).
export const rnd = (i: number, salt = 0) => {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** One stylised banknote (our own drawing — green bill, oval portrait seal, $ mark). */
export const Bill: React.FC<{w?: number; opacity?: number}> = ({w = 150, opacity = 1}) => (
  <svg width={w} height={w * 0.46} viewBox="0 0 200 92" style={{opacity, display: 'block'}}>
    <rect x={3} y={3} width={194} height={86} rx={8} fill="#1E7A46" stroke="#3ED97E" strokeWidth={3} />
    <rect x={12} y={12} width={176} height={68} rx={6} fill="none" stroke="rgba(62,217,126,0.5)" strokeWidth={2} />
    <ellipse cx={100} cy={46} rx={26} ry={30} fill="#14532D" stroke="#3ED97E" strokeWidth={2.5} />
    <text x={100} y={60} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={900} fontSize={34} fill="#B9F4D2">$</text>
    <text x={22} y={34} fontFamily="Inter, sans-serif" fontWeight={800} fontSize={17} fill="#B9F4D2">$</text>
    <text x={166} y={34} fontFamily="Inter, sans-serif" fontWeight={800} fontSize={17} fill="#B9F4D2">$</text>
    <text x={22} y={74} fontFamily="Inter, sans-serif" fontWeight={800} fontSize={17} fill="#B9F4D2">$</text>
    <text x={166} y={74} fontFamily="Inter, sans-serif" fontWeight={800} fontSize={17} fill="#B9F4D2">$</text>
  </svg>
);

/**
 * Falling-money field for the hook. Bills rain from above the frame, swaying and
 * tumbling; from `sinkAt` (local seconds) they accelerate, fade and drop out of the
 * frame — the money is gone. Each bill loops on its own cycle so the field never
 * sits still.
 */
export const FallingMoney: React.FC<{count?: number; sinkAt?: number; height?: number}> = ({
  count = 15,
  sinkAt = 3.9,
  height = 1920,
}) => {
  const f = useCurrentFrame();
  const t = f / 30;
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none'}}>
      {Array.from({length: count}, (_, i) => {
        const left = 20 + rnd(i, 1) * 940;
        const w = 105 + rnd(i, 2) * 95;
        const speed = 300 + rnd(i, 3) * 260; // px per second
        const cycle = (height + 320) / speed;
        const ph = rnd(i, 4) * cycle;
        let y = ((t + ph) % cycle) * speed - 220;
        let op = 0.5 + rnd(i, 5) * 0.45;
        if (t > sinkAt) {
          const k = Math.min(1, (t - sinkAt) / 1.5);
          y += k * k * 1500;
          op *= 1 - k;
        }
        const sway = Math.sin(t * (1.1 + rnd(i, 6)) + i * 1.7) * 34;
        const rot = Math.sin(t * (0.9 + rnd(i, 7) * 0.7) + i * 2.3) * 38;
        const flip = Math.cos(t * (1.4 + rnd(i, 8)) + i);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left,
              top: y,
              transform: `translateX(${sway}px) rotate(${rot}deg) scaleX(${0.35 + 0.65 * Math.abs(flip)})`,
              opacity: Math.max(0, op),
            }}
          >
            <Bill w={w} />
          </div>
        );
      })}
    </div>
  );
};

/** A small gold coin dot (for money-flow beats). */
export const CoinDot: React.FC<{size?: number}> = ({size = 34}) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size / 2,
      background: `radial-gradient(circle at 35% 30%, #FFE98A, ${FX.gold} 55%, #B8860B)`,
      border: '2px solid #8A6508',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: 'Inter, sans-serif',
      fontWeight: 900,
      fontSize: size * 0.52,
      color: '#5C4303',
      boxShadow: '0 4px 14px rgba(245,197,24,0.35)',
    }}
  >
    $
  </div>
);

/** Two dice (risky-bets beat). */
export const Dice: React.FC<{size?: number}> = ({size = 54}) => {
  const die = (dots: number[], rot: number) => (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.18,
        background: '#F4F1E8',
        transform: `rotate(${rot}deg)`,
        position: 'relative',
        boxShadow: '0 6px 16px rgba(0,0,0,0.45)',
      }}
    >
      {dots.map((d, i) => {
        const pos = [
          [0.26, 0.26], [0.74, 0.26], [0.5, 0.5], [0.26, 0.74], [0.74, 0.74],
        ][d];
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: `${pos[0] * 100}%`,
              top: `${pos[1] * 100}%`,
              width: size * 0.17,
              height: size * 0.17,
              borderRadius: '50%',
              background: FX.red,
              transform: 'translate(-50%,-50%)',
            }}
          />
        );
      })}
    </div>
  );
  return (
    <div style={{display: 'flex', gap: 12}}>
      {die([0, 2, 4], -9)}
      {die([1, 3], 11)}
    </div>
  );
};

/** Prison bars panel — bars slam down with progress p (0..1), then sway gently. */
export const PrisonBars: React.FC<{w: number; h: number; p: number; sway: number}> = ({w, h, p, sway}) => (
  <div
    style={{
      width: w,
      height: h,
      transform: `translateY(${-(1 - p) * (h + 60)}px) translateX(${sway}px)`,
      display: 'flex',
      justifyContent: 'space-between',
      padding: '0 14px',
      boxSizing: 'border-box',
    }}
  >
    {Array.from({length: 7}, (_, i) => (
      <div
        key={i}
        style={{
          width: 17,
          height: '100%',
          borderRadius: 8,
          background: 'linear-gradient(90deg, #3A4356, #8E9BB5 45%, #2A3242)',
          boxShadow: '0 0 0 1px rgba(0,0,0,0.5)',
        }}
      />
    ))}
  </div>
);

/** Simple person glyph for crowd/run beats. */
export const PersonDot: React.FC<{size?: number; color?: string}> = ({size = 44, color = FX.dim}) => (
  <svg width={size} height={size * 1.25} viewBox="0 0 40 50">
    <circle cx={20} cy={10} r={8.5} fill={color} />
    <path d="M6 48 C6 30 12 24 20 24 C28 24 34 30 34 48 Z" fill={color} />
  </svg>
);
