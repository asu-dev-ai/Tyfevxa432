import React from 'react';
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

// The film-wide progress timeline, in the system's two standing forms:
//
// variant 'short' (portrait 1080x1920) — the Netflix Short's bar: fills 0->100%
//   across the film between startSec and endSec (LINEAR — the bar is time itself,
//   the one sanctioned linear motion), gold->red gradient, year labels along it.
//
// variant 'long' (landscape 1920x1080) — the Netflix film's bottom timeline:
//   track with chapter marks that light up as the head passes them, a glowing
//   head dot, and the current year riding the head. `progress` is supplied by the
//   parent (0..1 across the whole film); marks are {at: 0..1, label}.
//
// V4 FIX 1 (user QC, 2026-12-06): the riding year used to be a LINEAR
//   interpolation yearFrom->yearTo across the whole film, so it counted
//   through garbage years (1874, 1917, 1942, 1971...) that are not story
//   years. It now takes `yearSteps` — a step table of REAL story years —
//   and snaps discretely from one to the next exactly at each step point.
//   The label also rides higher (top -42) so it can never collide with the
//   mark labels as the head passes them.

export type ProgressTimelineProps =
  | {
      variant: 'short';
      startSec?: number;
      endSec?: number;
      years?: Array<{
        label: string;
        left?: number | string;
        right?: number;
        center?: boolean;
      }>;
    }
  | {
      variant: 'long';
      progress: number;
      marks?: Array<{at: number; label: string}>;
      yearSteps?: Array<{at: number; year: string}>;
      width?: number;
    };

const ShortTimeline: React.FC<Extract<ProgressTimelineProps, {variant: 'short'}>> = ({
  startSec = 0.2,
  endSec = 30.8,
  years = [
    {label: '1997', left: 56},
    {label: '2007', left: '37%', center: true},
    {label: '2016', left: '66%', center: true},
    {label: '2025', right: 56},
  ],
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const pct = interpolate(t, [startSec, endSec], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: 56,
          right: 56,
          bottom: 56,
          height: 10,
          background: 'rgba(245,239,224,0.14)',
          borderRadius: 6,
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${pct}%`,
            background: 'linear-gradient(90deg,#3D7BFF,#F5C518)',
            borderRadius: 6,
          }}
        />
      </div>
      {years.map((y, i) => (
        <span
          key={i}
          style={{
            position: 'absolute',
            bottom: 74,
            left: y.left,
            right: y.right,
            transform: y.center ? 'translateX(-50%)' : undefined,
            fontSize: 25,
            letterSpacing: 2,
            color: '#9db4d8',
            fontWeight: 700,
            fontFamily: 'Inter, sans-serif',
          }}
        >
          {y.label}
        </span>
      ))}
    </>
  );
};

const LongTimeline: React.FC<Extract<ProgressTimelineProps, {variant: 'long'}>> = ({
  progress,
  marks = [],
  yearSteps = [],
  width = 1920,
}) => {
  const trackLeft = 140;
  const trackWidth = width - 280;
  const headX = trackLeft + progress * trackWidth;
  // stepped story year: the last step whose point the head has reached
  let year: string | null = null;
  for (const s of yearSteps) {
    if (progress >= s.at - 1e-9) year = s.year;
  }
  if (year === null && yearSteps.length > 0) year = yearSteps[0].year;
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        height: 64,
        zIndex: 40,
        pointerEvents: 'none',
        fontFamily: 'Inter, sans-serif',
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: trackLeft,
          top: 40,
          width: trackWidth,
          height: 4,
          borderRadius: 3,
          background: 'rgba(245,239,224,.14)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            height: '100%',
            width: '100%',
            borderRadius: 3,
            transformOrigin: 'left',
            transform: `scaleX(${progress})`,
            background: 'linear-gradient(90deg, #3D7BFF, #FFC46B)',
            boxShadow: '0 0 14px rgba(255,196,107,.5)',
          }}
        />
      </div>
      {marks.map((m, i) => {
        const lit = progress >= m.at;
        return (
          <React.Fragment key={i}>
            <div
              style={{
                position: 'absolute',
                left: trackLeft + m.at * trackWidth,
                top: 35,
                width: 13,
                height: 13,
                marginLeft: -6,
                borderRadius: '50%',
                background: lit ? '#FFC46B' : '#2A3852',
                border: `2px solid ${lit ? '#FFC46B' : 'rgba(245,239,224,.35)'}`,
                boxShadow: lit ? '0 0 12px rgba(255,196,107,.8)' : undefined,
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: trackLeft + m.at * trackWidth,
                top: 2,
                fontSize: 21,
                fontWeight: 800,
                letterSpacing: '0.14em',
                color: '#9AA3B5',
                transform: 'translateX(-50%)',
              }}
            >
              {m.label}
            </div>
          </React.Fragment>
        );
      })}
      {year !== null ? (
        <div
          style={{
            position: 'absolute',
            left: headX,
            top: -42,
            fontSize: 30,
            fontWeight: 900,
            color: '#FFC46B',
            transform: 'translateX(-50%)',
            textShadow: '0 0 18px rgba(255,196,107,.55)',
            fontVariantNumeric: 'tabular-nums',
            whiteSpace: 'nowrap',
          }}
        >
          {year}
        </div>
      ) : null}
      <div
        style={{
          position: 'absolute',
          left: headX,
          top: 33,
          width: 19,
          height: 19,
          marginLeft: -9,
          borderRadius: '50%',
          background: '#FFC46B',
          boxShadow: '0 0 22px 6px rgba(255,196,107,.55)',
        }}
      />
    </div>
  );
};

export const ProgressTimeline: React.FC<ProgressTimelineProps> = (props) =>
  props.variant === 'short' ? (
    <ShortTimeline {...props} />
  ) : (
    <LongTimeline {...props} />
  );
