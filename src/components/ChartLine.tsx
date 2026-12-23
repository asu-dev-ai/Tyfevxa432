import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {EASE, pathPointAt, prog} from './lib';

// Draw-on line chart: the stroke reveals with an eased progress (sine.inOut, the
// givemotion chart recipe), a head dot rides the line's head, and an optional area
// fill is CLIPPED to the drawn region — it is revealed by the draw, never shown
// ahead of it (the draw-on fill lesson: a fill that shows from frame 0 spoils the
// reveal). Before the start frame nothing is rendered. After completion the dot
// can pulse (the TV chart's alive hold).

export type ChartLineProps = {
  d: string;
  width: number;
  height: number;
  drawStartSec: number;
  drawDurSec: number;
  stroke?: string;
  strokeWidth?: number;
  dotColor?: string;
  dotRadius?: number;
  /** pulse the head dot after the draw completes */
  dotPulse?: boolean;
  /** linear draw progress (constant px/frame) instead of sine-in-out — for
   * long slow draws that must stay visibly alive the whole time */
  linear?: boolean;
  /** area-fill path (same outline, closed to the baseline) + its max opacity */
  fillD?: string;
  fillColor?: string;
  fillMaxOpacity?: number;
  style?: React.CSSProperties;
};

export const ChartLine: React.FC<ChartLineProps> = ({
  d,
  width,
  height,
  drawStartSec,
  drawDurSec,
  stroke = '#E50914',
  strokeWidth = 11,
  dotColor = '#F5C518',
  dotRadius = 15,
  dotPulse = false,
  linear = false,
  fillD,
  fillColor,
  fillMaxOpacity = 0.25,
  style,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const clipId = React.useId();

  const raw = prog(t, drawStartSec, drawDurSec);
  if (raw <= 0) return null;
  // sine.inOut easing on the progress (unless linear: constant px/frame,
  // so a slow draw never goes near-static at its ends)
  const p = linear ? raw : EASE.sineInOut(raw);
  const pt = pathPointAt(d, p);
  const r =
    dotPulse && raw >= 1
      ? dotRadius + 3 * Math.sin((t - (drawStartSec + drawDurSec)) * 5)
      : dotRadius;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={style}
    >
      {fillD ? (
        <>
          {/* the fill is REVEALED with the draw: clipped to the region left of
              the head dot, so undrawn area never shows (gallery-caught defect:
              opacity-only fill showed the full wedge from frame 0) */}
          <clipPath id={clipId}>
            <rect x={0} y={0} width={pt.x} height={height} />
          </clipPath>
          <path
            d={fillD}
            fill={fillColor ?? stroke}
            fillOpacity={fillMaxOpacity}
            stroke="none"
            clipPath={`url(#${clipId})`}
          />
        </>
      ) : null}
      <path
        d={d}
        fill="none"
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - p}
      />
      <circle cx={pt.x} cy={pt.y} r={r} fill={dotColor} />
    </svg>
  );
};
