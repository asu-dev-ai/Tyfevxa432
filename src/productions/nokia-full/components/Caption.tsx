import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {lerp} from '../../../components/lib';

// Sentence caption plate — bottom strip only, the whole unit (plate + words) fading as
// ONE value (the stacked-plates lesson). V4 FIX 3 (user QC, 2026-12-06): the old
// timing crossfaded captions (fade-in began 0.22s BEFORE the sentence, fade-out ran
// 0.30s AFTER it), so at every join two sentences were stacked on top of each other
// mid-change — the user screenshotted exactly that. Captions are contiguous in the
// data (each end = the next start), so V4 uses CLEAN CUTS: a 3-frame fade-in
// starting AT the sentence start and a 3-frame fade-out COMPLETING at its end.
// At no frame are two captions visible at once, and no caption-free gap appears.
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

  // clean cuts: 3-frame fades, fully inside the sentence's own window
  const FADE = 3; // frames
  const inStart = startSec * fps;
  const inEnd = inStart + FADE;
  const outEnd = endSec * fps;
  const outStart = outEnd - FADE;

  const fadeIn = lerp(frame, [inStart, inEnd], [0, 1]);
  const fadeOut = lerp(frame, [outStart, outEnd], [1, 0]);
  const opacity = Math.min(fadeIn, fadeOut);
  const y = 6 * (1 - fadeIn);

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
