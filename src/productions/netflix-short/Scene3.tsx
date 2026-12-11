import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {Storefront} from '../../components/Storefront';
import {TvChart} from '../../components/TvChart';
import {Dots, Leak, Motes, lerp, EASE} from '../../components/lib';

// S3 — EMPIRE vs IDEA (12.34–17.10s): storefront + 9,000 counter, whip to the TV,
// chart draws up, cursor clicks play. Light-flash into the scene (peak 0.30,
// capped per the smear lesson); slow push-in 1 -> 1.03 across the whole scene.
// The whip: store panel accelerates out (power2.in, motion-stretch scaleX 1.07),
// TV panel decelerates in (power2.out) with a 0.14s overlap.

const MOTES = [
  {size: 8, top: 180, left: 140},
  {size: 6, top: 560, left: 920},
  {size: 7, top: 1020, left: 180},
  {size: 5, top: 1380, left: 860},
  {size: 6, top: 1620, left: 420},
];

export const Scene3: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const camScale = lerp(frame, [0, 143], [1, 1.03], EASE.sineInOut);

  // store panel whip-out: x 0 -> -1120 (2.28-2.70, power2.in), stretch to 1.07 first
  const storeX =
    t < 2.28
      ? 0
      : lerp(frame, [2.28 * fps, 2.7 * fps], [0, -1120], EASE.power2In);
  const storeStretch =
    t < 2.28
      ? 1
      : lerp(frame, [2.28 * fps, 2.48 * fps], [1, 1.07], EASE.power2In);

  // TV panel whip-in: x 1120 -> 0 + opacity (2.42-2.84, power2.out), stretch settles
  const tvX =
    t < 2.42
      ? 1120
      : lerp(frame, [2.42 * fps, 2.84 * fps], [1120, 0], EASE.power2Out);
  const tvO =
    t < 2.42
      ? 0
      : lerp(frame, [2.42 * fps, 2.84 * fps], [0, 1], EASE.power2Out);
  const tvStretch =
    t < 2.44
      ? 1.07
      : lerp(frame, [2.44 * fps, 2.74 * fps], [1.07, 1], EASE.power2Out);

  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', backgroundColor: '#0B0F19'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${camScale})`}}>
        <Dots />
        <Motes motes={MOTES} dx={30} dy={-150} durSec={2.4} />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transform: `translateX(${storeX}px) scaleX(${storeStretch})`,
          }}
        >
          <Storefront />
        </div>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: tvO,
            transform: `translateX(${tvX}px) scaleX(${tvStretch})`,
          }}
        >
          <TvChart />
        </div>
      </div>
      <Leak peak={0.3} durSec={0.32} kind="flash" zIndex={8} />
    </div>
  );
};
