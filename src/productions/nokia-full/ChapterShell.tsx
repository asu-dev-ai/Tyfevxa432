import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Caption, B} from './components/Caption';
import {ChapterCard} from './components/ChapterCard';
import {ProgressTimeline} from './components/ProgressTimeline';
import {Dots, Motes, Orb} from '../../components/lib';
import {EASE, lerp} from '../../components/lib';
import {CAPTIONS} from './data/captions';
import {CARDS} from './data/cards';
import {C, INTER} from './theme';

// Chapter shell for the Nokia V3 long-form rebuild (mirror of the Netflix V6
// shell): ambience with continuous micro-motion, camera drift, light sheen,
// the chapter card, the sentence captions and the film progress timeline.
// Chapter scene components render ONLY their scenes as children.
//
// Film layout: 12 chapters, VO total 397.56s + 8.0s question tail in Ch12.
export const CHAPTERS: Array<{key: string; start: number; dur: number}> = [
  {key: 'ch01', start: 0.0, dur: 30.88},
  {key: 'ch02', start: 30.88, dur: 30.24},
  {key: 'ch03', start: 61.12, dur: 34.4},
  {key: 'ch04', start: 95.52, dur: 32.32},
  {key: 'ch05', start: 127.84, dur: 35.56},
  {key: 'ch06', start: 163.4, dur: 33.52},
  {key: 'ch07', start: 196.92, dur: 34.4},
  {key: 'ch08', start: 231.32, dur: 30.52},
  {key: 'ch09', start: 261.84, dur: 31.16},
  {key: 'ch10', start: 293.0, dur: 35.48},
  {key: 'ch11', start: 328.48, dur: 31.52},
  {key: 'ch12', start: 360.0, dur: 45.56}, // 37.56 VO + 8.0 question tail
];
export const FILM_TOTAL = 405.56;

const MARKS = [
  {at: 61.12 / FILM_TOTAL, label: '1991'},
  {at: 95.52 / FILM_TOTAL, label: '1998'},
  {at: 163.4 / FILM_TOTAL, label: '2007'},
  {at: 231.32 / FILM_TOTAL, label: '2011'},
  {at: 293.0 / FILM_TOTAL, label: '2013'},
  {at: 360.0 / FILM_TOTAL, label: '2016'},
];

// V4 FIX 1: the riding year label is a STEP TABLE of real story years
// (film seconds -> year), anchored to chapter starts and the big dated
// beats inside chapters. It replaces the old linear 1865->2026 count,
// which displayed non-story years (1874/1917/1942/1971...) mid-chapter.
const YEAR_STEPS: Array<{at: number; year: string}> = [
  {at: 0.0, year: '2007'}, // Ch1 hook: the peak year
  {at: 17.28, year: '2012'}, // Ch1 collapse beat: "five years later"
  {at: 30.88, year: '1865'}, // Ch2: born beside a river
  {at: 48.16, year: '1982'}, // Ch2: Mobira Senator beat (30.88 + 17.28)
  {at: 61.12, year: '1991'}, // Ch3: first GSM call
  {at: 95.52, year: '1998'}, // Ch4: world #1
  {at: 111.68, year: '2000'}, // Ch4: "at its peak in the year 2000" (95.52 + 16.16)
  {at: 141.44, year: '2007'}, // Ch5: the record year (127.84 + 13.60)
  {at: 196.92, year: '2008'}, // Ch7: the slide begins
  {at: 213.21, year: '2010'}, // Ch7: share-fall beat (196.92 + 16.29)
  {at: 231.32, year: '2011'}, // Ch8: burning platform
  {at: 261.84, year: '2012'}, // Ch9: the crown is taken
  {at: 293.0, year: '2013'}, // Ch10: the sale
  {at: 313.34, year: '2014'}, // Ch10: deal closed April 2014 (293.00 + 20.34)
  {at: 333.67, year: '2015'}, // Ch11: the July 2015 write-down (328.48 + 5.19)
  {at: 360.0, year: '2016'}, // Ch12: the second life
].map((s) => ({at: s.at / FILM_TOTAL, year: s.year}));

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

  // camera drift: the camera is never fully still (cinematic-motion rule)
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
    <AbsoluteFill style={{backgroundColor: C.bg, overflow: 'hidden', fontFamily: INTER, color: C.ink}}>
      <Dots />
      <Orb size={900} color="rgba(61,123,255,0.55)" drift={{x: 60, y: 30, durSec: 26}}
        style={{top: -320, left: -260}} opacity={0.16} />
      <Orb size={760} color="rgba(245,197,24,0.4)" drift={{x: -50, y: -36, durSec: 31}}
        style={{bottom: -300, right: -220}} opacity={0.13} />
      <Motes motes={MOTES} durSec={3.4} />
      {/* cinematic light pass: a soft sheen band crosses the frame once per chapter */}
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
          yearSteps={YEAR_STEPS}
        />
      </div>
    </AbsoluteFill>
  );
};
