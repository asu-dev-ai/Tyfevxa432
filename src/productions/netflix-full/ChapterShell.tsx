import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Caption, B} from '../../components/Caption';
import {ChapterCard} from '../../components/ChapterCard';
import {ProgressTimeline} from '../../components/ProgressTimeline';
import {Dots, Motes, Orb} from '../../components/lib';
import {EASE, lerp} from '../../components/lib';
import {CAPTIONS} from './data/captions';
import {CARDS} from './data/cards';
import {C} from './theme';

// Chapter shell for the V6 long-form rebuild: ambience (continuous micro-motion),
// the chapter-exit wrap motion, the chapter card, the sentence captions and the
// film progress timeline. Chapter scene components render ONLY their scenes as
// children — card/captions/timeline live here so they can never drift.
//
// Film layout constants: 14 chapters, VO total 477.96s + 8.0s question tail.
export const CHAPTERS: Array<{key: string; start: number; dur: number}> = [
  {key: 'ch01', start: 0.0, dur: 32.68},
  {key: 'ch02', start: 32.68, dur: 32.96},
  {key: 'ch03', start: 65.64, dur: 32.68},
  {key: 'ch04', start: 98.32, dur: 36.24},
  {key: 'ch05', start: 134.56, dur: 30.76},
  {key: 'ch06', start: 165.32, dur: 33.76},
  {key: 'ch07', start: 199.08, dur: 30.2},
  {key: 'ch08', start: 229.28, dur: 38.04},
  {key: 'ch09', start: 267.32, dur: 32.56},
  {key: 'ch10', start: 299.88, dur: 29.24},
  {key: 'ch11', start: 329.12, dur: 29.28},
  {key: 'ch12', start: 358.4, dur: 33.16},
  {key: 'ch13', start: 391.56, dur: 38.8},
  {key: 'ch14', start: 430.36, dur: 55.6}, // 47.60 VO + 8.0 question tail
];
export const FILM_TOTAL = 485.96;

const MARKS = [
  // no 2000 mark: the head's own year label sits on that spot for the first
  // three chapters and the two labels collide (caught in Ch1/Ch3 stills)
  {at: 165.32 / FILM_TOTAL, label: '2007'},
  {at: 199.08 / FILM_TOTAL, label: '2010'},
  {at: 267.32 / FILM_TOTAL, label: '2013'},
  {at: 299.88 / FILM_TOTAL, label: '2016'},
  {at: 329.12 / FILM_TOTAL, label: '2020'},
  {at: 358.4 / FILM_TOTAL, label: '2022'},
  {at: 430.36 / FILM_TOTAL, label: '2025'},
];

const MOTES = [
  {size: 5, top: 140, left: 220},
  {size: 4, top: 300, left: 1620},
  {size: 6, top: 820, left: 340},
  {size: 4, top: 700, left: 1500},
  {size: 5, top: 480, left: 900},
  {size: 3, top: 200, left: 1150},
];

export const ChapterShell: React.FC<{
  chKey: string;
  children: React.ReactNode;
}> = ({chKey, children}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const meta = CHAPTERS.find((c) => c.key === chKey)!;
  const card = CARDS[chKey];

  // camera drift: the camera is never fully still (cinematic-motion rule) — a
  // slow push-in + lateral drift across the whole chapter, composed UNDER the
  // chapter-exit motion. This is also the dead-span killer: a held composition
  // still breathes at frame level.
  const driftP = lerp(frame, [0, meta.dur * fps], [0, 1], EASE.sineInOut);
  const drift = `translate(${(-10 + 20 * driftP).toFixed(2)}px, ${(6 - 12 * driftP).toFixed(2)}px) scale(${(1 + 0.032 * driftP).toFixed(4)})`;

  // chapter-exit wrap motion (givemotion chapterExit, where the film has one)
  let wrapTransform: string | undefined = drift;
  let wrapOpacity = 1;
  let wrapFilter: string | undefined;
  if (card.exit) {
    const {kind, at} = card.exit;
    const dur = kind === 'whip' ? 0.5 : 0.65;
    const p = lerp(frame, [at * fps, (at + dur) * fps], [0, 1],
      kind === 'whip' ? EASE.cubicIn : EASE.power2In);
    if (kind === 'push') {
      wrapTransform = `${drift} translateY(${-140 * p}px)`;
      wrapOpacity = 1 - p;
    } else if (kind === 'whip') {
      wrapTransform = `${drift} translateX(${-420 * p}px)`;
      wrapOpacity = 1 - p;
      wrapFilter = `blur(${8 * p}px)`;
    } else {
      wrapTransform = `${drift} scale(${1 - 0.1 * p})`;
      wrapOpacity = 1 - p;
      wrapFilter = `blur(${6 * p}px)`;
    }
  }

  return (
    <AbsoluteFill style={{backgroundColor: C.bg, overflow: 'hidden'}}>
      <Dots />
      <Orb size={900} color="rgba(229,9,20,0.5)" drift={{x: 60, y: 30, durSec: 26}}
        style={{top: -320, left: -260}} opacity={0.16} />
      <Orb size={760} color="rgba(38,84,180,0.55)" drift={{x: -50, y: -36, durSec: 31}}
        style={{bottom: -300, right: -220}} opacity={0.15} />
      <Motes motes={MOTES} durSec={3.4} />
      {/* cinematic light pass: a soft sheen band crosses the frame once per
          chapter — keeps designed holds alive at frame level (dead-span fix) */}
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none'}}>
        <div style={{position: 'absolute', top: '-20%', height: '140%', width: 560,
          left: `${-30 + 145 * lerp(frame, [0, meta.dur * fps], [0, 1], EASE.sineInOut)}%`,
          transform: 'rotate(14deg)',
          background: 'linear-gradient(90deg, rgba(255,240,214,0) 0%, rgba(255,240,214,0.055) 50%, rgba(255,240,214,0) 100%)'}} />
      </div>
      <div style={{position: 'absolute', inset: 0, transform: wrapTransform, opacity: wrapOpacity, filter: wrapFilter}}>
        {children}
      </div>
      <ChapterCard
        number={card.number}
        kick={card.kick}
        title={card.title}
        era={card.era}
        variant={card.variant}
      />
      <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 60}}>
        {CAPTIONS[chKey].map((cap, i) => (
          <Caption key={i} startSec={cap.start} endSec={cap.end}>
            {cap.segs.map((s, j) =>
              s.acc ? <B key={j}>{s.t}</B> : <React.Fragment key={j}>{s.t}</React.Fragment>,
            )}
          </Caption>
        ))}
        <ProgressTimeline
          variant="long"
          progress={(meta.start + Math.min(t, meta.dur)) / FILM_TOTAL}
          marks={MARKS}
          yearFrom={1997}
          yearTo={2025}
        />
      </div>
    </AbsoluteFill>
  );
};
