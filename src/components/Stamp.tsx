import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {EASE, lerp} from './lib';

// The rubber-stamp verdict (REJECTED / BANKRUPT / APPROVED). Timing contract: SFX maps
// are keyed to the IMPACT frame, so the landing must be exact — the approach is an
// interpolate with Easing.in(Easing.exp) (landing frame exact by construction) and a
// spring runs only the settle (squash -> overshoot -> rest). A pure spring's landing
// frame is emergent and cannot promise the frame the audio demands (see
// doctrine/production-lessons.md). Defaults = the Netflix Short S1 stamp: falls frames
// 142..150 (4.72s..5.00s), lands frame 150, ring from 149, glow pulse after 5.12s.

export type StampProps = {
  text: string;
  fallStartFrame?: number;
  landFrame?: number;
  top?: number;
  width?: number;
  fontSize?: number;
  color?: string;
  restRotation?: number;
  ring?: boolean;
  glow?: boolean;
  zIndex?: number;
};

export const Stamp: React.FC<StampProps> = ({
  text,
  fallStartFrame = 142,
  landFrame = 150,
  top = 1155,
  width = 600,
  fontSize = 104,
  color = '#ff3b47',
  restRotation = -11,
  ring = true,
  glow = true,
  zIndex = 6,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  // --- approach (fallStart..land): scale 3.2 -> 1, rotate -30 -> rest, expo.in ---
  const approach = interpolate(frame, [fallStartFrame, landFrame], [0, 1], {
    easing: EASE.expoIn,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const fallScale = interpolate(approach, [0, 1], [3.2, 1]);
  const fallRotate = interpolate(approach, [0, 1], [-30, restRotation]);
  const fallOpacity = lerp(frame, [fallStartFrame, fallStartFrame + 3], [0, 1]);

  // --- settle (spring from the landing frame): squash to .93 and recover ---
  const settle = spring({
    frame: frame - landFrame,
    fps,
    config: {damping: 11, stiffness: 300, mass: 0.8},
  });
  const landed = frame >= landFrame;
  const scale = landed ? 1 - (1 - settle) * 0.07 : fallScale;
  const rotate = landed ? restRotation + (1 - settle) * 1.5 : fallRotate;
  const opacity = landed ? 1 : fallOpacity;

  // --- impact ring (from land-1, 0.55s expo.out, gated before it exists) ---
  const ringStart = landFrame - 1;
  const ringP = interpolate(frame, [ringStart, ringStart + 17], [0, 1], {
    easing: EASE.expoOut,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const ringScale = interpolate(ringP, [0, 1], [0.35, 1.25]);
  const ringOpacity = frame < ringStart ? 0 : interpolate(ringP, [0, 1], [0.9, 0]);

  // --- glow pulse behind the landed stamp (yoyo sine, from land+4 frames) ---
  const glowOpacity =
    !glow || frame < landFrame + 4
      ? 0
      : 0.75 * (0.5 - 0.5 * Math.cos((2 * Math.PI * (frame - landFrame - 4)) / 33));

  return (
    <>
      {glow ? (
        <div
          style={{
            position: 'absolute',
            top: top - 75,
            left: '50%',
            marginLeft: -(width + 160) / 2,
            width: width + 160,
            height: 340,
            borderRadius: '50%',
            background:
              'radial-gradient(ellipse at center,rgba(229,9,20,.4),transparent 65%)',
            opacity: glowOpacity,
            pointerEvents: 'none',
          }}
        />
      ) : null}
      {ring ? (
        <div
          style={{
            position: 'absolute',
            top: top + 85,
            left: '50%',
            margin: `-${(width + 60) / 2}px 0 0 -${(width + 60) / 2}px`,
            width: width + 60,
            height: width + 60,
            borderRadius: '50%',
            border: `10px solid ${color}`,
            opacity: ringOpacity * 0.85,
            transform: `scale(${ringScale})`,
            zIndex: zIndex - 2,
            pointerEvents: 'none',
          }}
        />
      ) : null}
      <div
        style={{
          position: 'absolute',
          top,
          left: '50%',
          marginLeft: -width / 2,
          width,
          textAlign: 'center',
          color,
          border: `10px solid ${color}`,
          borderRadius: 14,
          fontSize,
          letterSpacing: 6,
          padding: '6px 0',
          background: 'rgba(20,4,6,0.45)',
          fontFamily: '"Bebas Neue", sans-serif',
          zIndex,
          opacity,
          transform: `scale(${scale}) rotate(${rotate}deg)`,
        }}
      >
        {text}
      </div>
    </>
  );
};
