import React from 'react';
import {Easing, useCurrentFrame, useVideoConfig} from 'remotion';
import {EASE, lerp} from '../../../components/lib';

// The long-form chapter card (1920x1080), ported from the Netflix film's part
// compositions: gradient plate, giant ghost number, red kicker, kinetic title,
// red rule, era line, and a light streak — with the film's three entrance
// variants (wipe | zoom | slide) and matching exits. Local timings are the
// film's: variant in 0-0.5s, content 0.2-1.55s, variant out at 1.55-2.05s,
// card gone by 2.15s. Title words rise with a blur settle (expo.out).

export type ChapterCardProps = {
  number: string; // '01'
  kick: string; // 'CHAPTER 01 · THE HOOK'
  title: Array<{text: string; accent?: boolean}>;
  era: string; // '2000 · DALLAS'
  variant?: 'wipe' | 'zoom' | 'slide';
  accent?: string; // amber
  style?: React.CSSProperties;
};

export const ChapterCard: React.FC<ChapterCardProps> = ({
  number,
  kick,
  title,
  era,
  variant = 'wipe',
  accent = '#3D7BFF',
  style,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  // variant transforms on the whole card / plate
  let cardTransform = '';
  let cardOpacity = 1;
  let cardFilter = 'none';
  let plateClip: string | undefined;
  if (variant === 'wipe') {
    const inP = lerp(frame, [0, 0.5 * fps], [0, 1], EASE.cubicInOut);
    const outP = lerp(frame, [1.55 * fps, 2.05 * fps], [0, 1], EASE.cubicInOut);
    plateClip =
      outP > 0
        ? `inset(0 0 0 ${outP * 100}%)`
        : `inset(0 ${(1 - inP) * 100}% 0 0)`;
  } else if (variant === 'zoom') {
    const inP = lerp(frame, [0, 0.5 * fps], [0, 1], Easing.out(Easing.cubic));
    const outP = lerp(frame, [1.6 * fps, 2.05 * fps], [0, 1], EASE.power2In);
    const s = t < 1.6 ? 1.28 - 0.28 * inP : 1 - 0.1 * outP;
    cardTransform = `scale(${s})`;
    cardOpacity = t < 1.6 ? inP : 1 - outP;
    const blur = t < 1.6 ? 16 * (1 - inP) : 10 * outP;
    cardFilter = `blur(${blur}px)`;
  } else {
    const inP = lerp(frame, [0, 0.5 * fps], [0, 1], Easing.out(Easing.cubic));
    const outP = lerp(frame, [1.55 * fps, 2.05 * fps], [0, 1], EASE.power2In);
    const y = t < 1.55 ? -1120 * (1 - inP) : 1120 * outP;
    cardTransform = `translateY(${y}px)`;
  }
  const gone = t >= 2.15;

  // content beats
  const ghostP = lerp(frame, [0.2 * fps, 1.0 * fps], [0, 1], EASE.power2Out);
  const kickP = lerp(frame, [0.3 * fps, 0.7 * fps], [0, 1], EASE.expoOut);
  const ruleP = lerp(frame, [0.85 * fps, 1.4 * fps], [0, 1], EASE.expoOut);
  const eraP = lerp(frame, [1.0 * fps, 1.4 * fps], [0, 1], EASE.expoOut);
  const streakX = lerp(frame, [0.55 * fps, 1.45 * fps], [-420, 2100], EASE.power2InOut);
  const wordP = (i: number) => {
    const start = (0.42 + i * 0.07) * fps;
    return lerp(frame, [start, start + 0.5 * fps], [0, 1], EASE.expoOut);
  };

  if (gone) return null;
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 30,
        overflow: 'hidden',
        transform: cardTransform,
        opacity: cardOpacity,
        filter: cardFilter,
        fontFamily: 'Inter, sans-serif',
        ...style,
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(115deg, #0D1322 55%, #131E36)',
          clipPath: plateClip,
        }}
      />
      <div
        style={{
          position: 'absolute',
          right: 30,
          top: 40,
          fontSize: 560,
          fontWeight: 900,
          lineHeight: 0.8,
          color: 'transparent',
          WebkitTextStroke: '3px rgba(245,239,224,.13)',
          opacity: ghostP,
          transform: `translateX(${120 * (1 - ghostP)}px)`,
        }}
      >
        {number}
      </div>
      <div
        style={{
          position: 'absolute',
          left: 150,
          top: 300,
          fontSize: 34,
          fontWeight: 800,
          letterSpacing: '0.42em',
          color: '#3D7BFF',
          opacity: kickP,
          transform: `translateX(${-40 * (1 - kickP)}px)`,
        }}
      >
        {kick}
      </div>
      <div
        style={{
          position: 'absolute',
          left: 146,
          top: 356,
          width: 1560,
          fontSize: 108,
          fontWeight: 900,
          lineHeight: 1.04,
          letterSpacing: '-0.01em',
          color: '#F5EFE0',
        }}
      >
        {title.map((w, i) => {
          const p = wordP(i);
          return (
            <React.Fragment key={i}>
              <span
                style={{
                  display: 'inline-block',
                  opacity: p,
                  transform: `translateY(${90 * (1 - p)}px)`,
                  filter: `blur(${10 * (1 - p)}px)`,
                  color: w.accent ? accent : undefined,
                }}
              >
                {w.text}
              </span>
              {i < title.length - 1 ? ' ' : ''}
            </React.Fragment>
          );
        })}
      </div>
      <div
        style={{
          position: 'absolute',
          left: 150,
          top: 640,
          width: 560,
          height: 8,
          borderRadius: 4,
          background: '#3D7BFF',
          boxShadow: '0 0 24px rgba(61,123,255,.6)',
          transformOrigin: 'left',
          transform: `scaleX(${ruleP})`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 150,
          top: 678,
          fontSize: 40,
          fontWeight: 800,
          letterSpacing: '0.3em',
          color: '#9AA3B5',
          opacity: eraP,
          transform: `translateY(${22 * (1 - eraP)}px)`,
        }}
      >
        {era}
      </div>
      <div
        style={{
          position: 'absolute',
          top: 0,
          width: 340,
          height: '100%',
          pointerEvents: 'none',
          background:
            'linear-gradient(100deg, transparent, rgba(245,239,224,.13), transparent)',
          transform: `translateX(${streakX}px)`,
        }}
      />
    </div>
  );
};
