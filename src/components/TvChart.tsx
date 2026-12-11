import React from 'react';
import {Easing, useCurrentFrame, useVideoConfig} from 'remotion';
import {ChartLine} from './ChartLine';
import {EASE, lerp, yoyo} from './lib';

// The TV panel (Netflix Short S3, second panel): a TV whose screen holds a poster
// grid and a rising chart — data inside the world (cinematic rule 4). The chart
// draws up, a play button pops, a cursor flies in and clicks it (click ring on the
// press frame — the SFX click sits at local 4.30s). The screen stays alive: glow
// flicker + a scan band sweeping. The whip that carries this panel in is the
// SCENE's job (it transforms a wrapper around this component).

export const TV_CHART_D =
  'M 30 590 C 240 570, 380 520, 520 400 C 660 280, 780 170, 905 60';

const POSTERS: Array<[number, number, string]> = [
  [40, 60, '#26324e'], [250, 60, '#31262b'], [460, 60, '#26324e'], [670, 60, '#2b2135'],
  [40, 340, '#2b2135'], [250, 340, '#26324e'], [460, 340, '#31262b'], [670, 340, '#26324e'],
];

export type TvChartProps = {
  chartStartSec?: number;
  chartDurSec?: number;
  playAtSec?: number;
  cursorAtSec?: number;
  clickAtSec?: number;
  label?: React.ReactNode;
};

export const TvChart: React.FC<TvChartProps> = ({
  chartStartSec = 2.72,
  chartDurSec = 1.15,
  playAtSec = 3.55,
  cursorAtSec = 3.7,
  clickAtSec = 4.3,
  label,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  // play button: back.out(2) pop at playAt, then the click pulse to 1.14 at clickAt
  const popP = lerp(
    frame,
    [playAtSec * fps, (playAtSec + 0.45) * fps],
    [0, 1],
    Easing.out(Easing.back(2)),
  );
  const pulse =
    t < clickAtSec
      ? 1
      : lerp(frame, [clickAtSec * fps, (clickAtSec + 0.16) * fps], [1, 1.14], EASE.sineOut);
  const playScale = popP * pulse;

  // cursor: fly in (power2.inOut), press (scale .82), fade out
  const curX = lerp(frame, [cursorAtSec * fps, (cursorAtSec + 0.55) * fps], [880, 505], EASE.power2InOut);
  const curY = lerp(frame, [cursorAtSec * fps, (cursorAtSec + 0.55) * fps], [1150, 520], EASE.power2InOut);
  const curO =
    t < clickAtSec + 0.15
      ? lerp(frame, [cursorAtSec * fps, (cursorAtSec + 0.55) * fps], [0, 1], EASE.power2InOut)
      : lerp(frame, [(clickAtSec + 0.15) * fps, (clickAtSec + 0.35) * fps], [1, 0]);
  const curScale =
    t < clickAtSec - 0.02
      ? 1
      : lerp(frame, [(clickAtSec - 0.02) * fps, (clickAtSec + 0.08) * fps], [1, 0.82], EASE.sineInOut);

  // click ring on the press frame (gated before it exists)
  const ringP = lerp(frame, [clickAtSec * fps, (clickAtSec + 0.5) * fps], [0, 1], EASE.expoOut);
  const ringO = t < clickAtSec ? 0 : (1 - ringP) * 0.95;
  const ringScale = 0.45 + ringP * 1.05;

  // screen life: glow flicker + scan band, from chart start
  const glowO = 0.55 + 0.45 * yoyo(t, 2.4, 0.85);
  const scanY = 800 * yoyo(t, 2.4, 2.6);

  return (
    <>
      <div
        style={{
          position: 'absolute',
          top: 250,
          left: 70,
          width: 940,
          height: 640,
          background: '#05070c',
          border: '10px solid #232c3f',
          borderRadius: 26,
          overflow: 'hidden',
        }}
      >
        <svg width={940} height={640} viewBox="0 0 940 640" style={{position: 'absolute', inset: 0}}>
          <g opacity={0.55}>
            {POSTERS.map(([x, y, f], i) => (
              <rect key={i} x={x} y={y} width={180} height={250} rx={10} fill={f} />
            ))}
          </g>
        </svg>
        <ChartLine
          d={TV_CHART_D}
          width={940}
          height={640}
          drawStartSec={chartStartSec}
          drawDurSec={chartDurSec}
          dotPulse
          style={{position: 'absolute', inset: 0}}
        />
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: -140,
            width: 940,
            height: 130,
            background:
              'linear-gradient(180deg,transparent,rgba(190,215,255,.13),transparent)',
            transform: `translateY(${scanY}px)`,
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(ellipse at 50% 45%,rgba(160,190,255,.30),transparent 70%)',
            opacity: glowO,
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            margin: '-86px 0 0 -86px',
            width: 172,
            height: 172,
            borderRadius: '50%',
            background: '#E50914',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 90px rgba(229,9,20,.55)',
            transform: `scale(${playScale})`,
          }}
        >
          <div
            style={{
              width: 0,
              height: 0,
              borderLeft: '58px solid #fff',
              borderTop: '36px solid transparent',
              borderBottom: '36px solid transparent',
              marginLeft: 14,
            }}
          />
        </div>
      </div>
      {/* click ring, centred on the play button (scene coords 540,570) */}
      <div
        style={{
          position: 'absolute',
          top: 570,
          left: 540,
          margin: '-70px 0 0 -70px',
          width: 140,
          height: 140,
          borderRadius: '50%',
          border: '8px solid rgba(245,239,224,.9)',
          opacity: ringO,
          transform: `scale(${ringScale})`,
          zIndex: 6,
          pointerEvents: 'none',
        }}
      />
      <svg
        width={52}
        height={52}
        viewBox="0 0 52 52"
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          zIndex: 5,
          opacity: curO,
          transform: `translate(${curX}px, ${curY}px) scale(${curScale})`,
        }}
      >
        <path d="M6 2 L44 26 L27 30 L20 47 Z" fill="#fff" stroke="#0B0F19" strokeWidth={3} />
      </svg>
      <div
        style={{
          position: 'absolute',
          top: 960,
          width: '100%',
          textAlign: 'center',
          fontSize: 64,
          letterSpacing: 4,
          fontFamily: '"Bebas Neue", sans-serif',
          color: '#F5EFE0',
        }}
      >
        {label ?? (
          <>
            THEN CAME <span style={{color: '#E50914'}}>STREAMING</span>
          </>
        )}
      </div>
    </>
  );
};
