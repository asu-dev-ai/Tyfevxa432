import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {EASE, lerp} from './lib';

// Sentence caption plate — bottom strip only, the whole unit (plate + words) fading as
// ONE value (the stacked-plates lesson). Timing follows the givemotion V3/V4 fix: the
// plate fades IN starting 0.22s BEFORE its sentence (0.34s, sine.out, rising 16px) and
// OUT across the join (0.30s, sine.in, from visibleEnd-0.02), so consecutive captions
// crossfade and no caption-free gap ever appears at a scene join. Captions live in the
// film-level overlay, OUTSIDE the scene sequences (sequences gate their children).
//
// Usage: render one <Caption> per sentence at film level with absolute seconds.
//   <Caption startSec={5.83} endSec={12.24}>…</Caption>
// `endSec` is when the sentence's visible window ends (start + duration).

export type CaptionProps = {
  startSec: number;
  endSec: number;
  children: React.ReactNode;
  bottom?: number;
  fontSize?: number;
  style?: React.CSSProperties;
};

export const Caption: React.FC<CaptionProps> = ({
  startSec,
  endSec,
  children,
  bottom = 120,
  fontSize = 42,
  style,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const inStart = Math.max(0, startSec - 0.22) * fps;
  const inEnd = inStart + 0.34 * fps;
  const outStart = (endSec - 0.02) * fps;
  const outEnd = outStart + 0.3 * fps;

  const fadeIn = lerp(frame, [inStart, inEnd], [0, 1], EASE.sineOut);
  const fadeOut = lerp(frame, [outStart, outEnd], [1, 0], EASE.sineIn);
  const opacity = Math.min(fadeIn, fadeOut);
  const yIn = lerp(frame, [inStart, inEnd], [16, 0], EASE.sineOut);
  const yOut = lerp(frame, [outStart, outEnd], [0, -10], EASE.sineIn);
  const y = frame < outStart ? yIn : yOut;

  if (opacity <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: 44,
        right: 44,
        bottom,
        background: 'rgba(5,8,15,0.78)',
        borderRadius: 18,
        padding: '22px 28px',
        fontSize,
        lineHeight: 1.28,
        fontWeight: 600,
        textAlign: 'center',
        textWrap: 'balance',
        fontFamily: 'Inter, sans-serif',
        color: '#F5EFE0',
        opacity,
        transform: `translateY(${y}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Gold emphasis inside a caption (givemotion's <b>). */
export const B: React.FC<{children: React.ReactNode}> = ({children}) => (
  <b style={{color: '#F5C518', fontWeight: 800}}>{children}</b>
);
/** Red emphasis inside a caption (givemotion's .r). */
export const R: React.FC<{children: React.ReactNode}> = ({children}) => (
  <span style={{color: '#ff5b63', fontWeight: 800}}>{children}</span>
);
