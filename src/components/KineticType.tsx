import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';

// Kinetic type: a line laid out in full from the start; each word springs into its
// final place (rise + fade), so the layout never shifts mid-line. Optional `float`
// adds the finale's gentle yoyo drift after all words have landed (givemotion's
// end-line float). Word colour is per-word (accent words carry the story colour).

export type KineticWord = {text: string; color?: string};

export type KineticTypeProps = {
  words: KineticWord[];
  /** local second the first word starts */
  startSec?: number;
  staggerSec?: number;
  risePx?: number;
  fontSize?: number;
  letterSpacing?: number;
  lineHeight?: number;
  /** yoyo float after landing: starts at this local second */
  float?: {startSec: number; ampPx?: number; durSec?: number; staggerSec?: number} | null;
  style?: React.CSSProperties;
  wordStyle?: React.CSSProperties;
};

const Word: React.FC<{
  startFrame: number;
  risePx: number;
  color?: string;
  float: KineticTypeProps['float'];
  floatDelay: number;
  children: React.ReactNode;
}> = ({startFrame, risePx, color, float, floatDelay, children}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({
    frame: frame - startFrame,
    fps,
    config: {damping: 200},
  });
  let y = (1 - p) * risePx;
  if (float && frame >= float.startSec * fps) {
    const local = frame - float.startSec * fps - floatDelay * fps;
    const dur = (float.durSec ?? 1.6) * fps;
    const phase = local < 0 ? 0 : (local / dur) % 2;
    const tri = phase < 1 ? phase : 2 - phase;
    const e = 0.5 - 0.5 * Math.cos(tri * Math.PI);
    y += -(float.ampPx ?? 7) * e;
  }
  return (
    <span
      style={{
        display: 'inline-block',
        opacity: p,
        transform: `translateY(${y}px)`,
        color,
      }}
    >
      {children}
    </span>
  );
};

export const KineticType: React.FC<KineticTypeProps> = ({
  words,
  startSec = 0,
  staggerSec = 0.13,
  risePx = 60,
  fontSize = 88,
  letterSpacing = 3,
  lineHeight = 1.25,
  float = null,
  style,
  wordStyle,
}) => {
  const {fps} = useVideoConfig();
  return (
    <div
      style={{
        fontFamily: '"Bebas Neue", sans-serif',
        fontSize,
        letterSpacing,
        lineHeight,
        color: '#F5EFE0',
        ...style,
      }}
    >
      {words.map((w, i) => (
        <React.Fragment key={i}>
          <Word
            startFrame={Math.round((startSec + i * staggerSec) * fps)}
            risePx={risePx}
            color={w.color}
            float={float}
            floatDelay={i * (float?.staggerSec ?? 0.1)}
          >
            <span style={wordStyle}>{w.text}</span>
          </Word>
          {i < words.length - 1 ? ' ' : ''}
        </React.Fragment>
      ))}
    </div>
  );
};
