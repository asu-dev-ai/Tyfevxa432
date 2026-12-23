import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {EASE, easeOutCubic, fmtInt, lerp, prog} from './lib';

// The standing counter. The count is a pure function of the frame with the givemotion
// formula (cubic ease-out: value = to * (1-(1-p)^3)) — mid-animation values reproduce the
// reference films digit-for-digit, which is the verification standard (see
// doctrine/production-lessons.md: endpoint-only counter checks are not enough).
//
// Default styling/placement = the Netflix Short S1 hero counter (Bebas 150px, top 806,
// gold prefix). With `bare`, renders just the number text inline (for plates/HUDs whose
// parent owns layout and entrance). A counter is never visible before its entrance —
// the "$0.0B placeholder" defect is designed out: opacity is gated to the entrance.

export type CounterProps = {
  to: number;
  from?: number;
  /** local seconds at which the count starts */
  startSec?: number;
  /** seconds the count takes */
  durSec?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  format?: (v: number) => string;
  fontSize?: number;
  color?: string;
  prefixColor?: string;
  top?: number;
  /** spring entrance (scale .6 -> 1 + fade) at this local second; null = no entrance */
  entranceAtSec?: number | null;
  /** slow breathe scale after the entrance: [startSec, durSec, targetScale] */
  breathe?: {startSec: number; durSec: number; to: number} | null;
  bare?: boolean;
  style?: React.CSSProperties;
};

export const Counter: React.FC<CounterProps> = ({
  to,
  from = 0,
  startSec = 0.6,
  durSec = 2.8,
  prefix = '',
  suffix = '',
  decimals = 0,
  format,
  fontSize = 150,
  color = '#fff',
  prefixColor = '#F5C518',
  top = 806,
  entranceAtSec = 0.55,
  breathe = {startSec: 0.6, durSec: 4.0, to: 1.045},
  bare = false,
  style,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const p = prog(t, startSec, durSec);
  const value = from + (to - from) * easeOutCubic(p);
  const text = format
    ? format(value)
    : decimals > 0
      ? value.toFixed(decimals)
      : fmtInt(value);

  if (bare) {
    return (
      <span style={{fontVariantNumeric: 'tabular-nums', ...style}}>
        {prefix}
        {text}
        {suffix}
      </span>
    );
  }

  let scale = 1;
  let opacity = 1;
  if (entranceAtSec !== null) {
    const ent = spring({
      frame: frame - Math.round(entranceAtSec * fps),
      fps,
      config: {damping: 15, stiffness: 200, mass: 1},
    });
    scale = interpolate(ent, [0, 1], [0.6, 1]);
    opacity = lerp(
      frame,
      [entranceAtSec * fps, entranceAtSec * fps + 7],
      [0, 1],
    );
  }
  if (breathe) {
    scale *= lerp(
      frame,
      [breathe.startSec * fps, (breathe.startSec + breathe.durSec) * fps],
      [1, breathe.to],
      EASE.sineInOut,
    );
  }

  return (
    <div
      style={{
        position: 'absolute',
        top,
        width: '100%',
        textAlign: 'center',
        fontSize,
        color,
        textShadow: '0 10px 0 rgba(0,0,0,0.55)',
        fontFamily: '"Bebas Neue", sans-serif',
        fontVariantNumeric: 'tabular-nums',
        zIndex: 5,
        opacity,
        transform: `scale(${scale})`,
        ...style,
      }}
    >
      {prefix ? <span style={{color: prefixColor}}>{prefix}</span> : null}
      {text}
      {suffix}
    </div>
  );
};
