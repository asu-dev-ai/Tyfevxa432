import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Dots, Motes, Orb, EASE, lerp} from '../../components/lib';
import {Caption} from '../nokia-full/components/Caption';
import {ChapterCard} from '../nokia-full/components/ChapterCard';
import {ProgressTimeline} from '../nokia-full/components/ProgressTimeline';
import {PALETTES} from './theme';
import {CHAPTER_SPECS} from './shots';
import {CHAPTER_TIMING, FILM_TOTAL} from './timing';
import {ShotScene, ShotWindow} from './Scenes';

// GTA VI Complete — per-chapter compositions (GTACh01..GTACh30), Nokia house
// shell: ambience + micro-motion, camera drift, chapter card, clean-cut
// sentence captions, film progress timeline with a REAL story-year step table.
// Shot windows resolve from the measured VO sentence windows (timing.ts);
// shots sharing one sentence range split that window evenly, in order.

const MOTES = [
  {size: 5, top: 150, left: 240}, {size: 4, top: 320, left: 1600},
  {size: 6, top: 800, left: 360}, {size: 4, top: 690, left: 1480},
  {size: 5, top: 470, left: 920}, {size: 3, top: 210, left: 1160},
];

export const resolveWindows = (idx: number): ShotWindow[] => {
  const spec = CHAPTER_SPECS[idx];
  const timing = CHAPTER_TIMING[idx];
  const raw = spec.shots.map((sh) => ({
    start: timing.sentences[sh.s[0]].start,
    end: timing.sentences[sh.s[1]].end,
  }));
  // split identical windows evenly among the shots that share them
  const groups = new Map<string, number[]>();
  raw.forEach((w, i) => {
    const k = `${w.start}|${w.end}`;
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k)!.push(i);
  });
  const out = raw.map((w) => ({...w}));
  groups.forEach((idxs) => {
    if (idxs.length < 2) return;
    const {start, end} = raw[idxs[0]];
    const seg = (end - start) / idxs.length;
    idxs.forEach((shotIdx, k) => {
      out[shotIdx] = {start: start + seg * k, end: start + seg * (k + 1)};
    });
  });
  // small end-overlap so consecutive shots crossfade instead of cutting to empty
  return out.map((w, i) => ({start: w.start, end: i < out.length - 1 ? Math.min(w.end + 0.3, timing.dur) : w.end}));
};

const YEAR_STEPS = CHAPTER_TIMING.map((c, i) => ({
  at: c.start / FILM_TOTAL,
  year: CHAPTER_SPECS[i].year,
}));
const MARKS = [1, 4, 11, 18, 25].map((i) => ({
  at: CHAPTER_TIMING[i].start / FILM_TOTAL,
  label: CHAPTER_SPECS[i].year,
}));

export const GtaChapter: React.FC<{idx: number}> = ({idx}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const spec = CHAPTER_SPECS[idx];
  const timing = CHAPTER_TIMING[idx];
  const pal = PALETTES[spec.palette];
  const windows = resolveWindows(idx);

  const driftP = lerp(frame, [0, timing.dur * fps], [0, 1], EASE.sineInOut);
  const drift = `translate(${(-9 + 18 * driftP).toFixed(2)}px, ${(5 - 10 * driftP).toFixed(2)}px) scale(${(1 + 0.03 * driftP).toFixed(4)})`;

  return (
    <AbsoluteFill style={{backgroundColor: pal.bg, overflow: 'hidden', fontFamily: 'Inter, sans-serif', color: pal.ink}}>
      <Dots />
      <Orb size={880} color={pal.accent} drift={{x: 55, y: 28, durSec: 27}} style={{top: -320, left: -240}} opacity={0.13} />
      <Orb size={720} color={pal.accent2} drift={{x: -48, y: -34, durSec: 32}} style={{bottom: -300, right: -200}} opacity={0.11} />
      <Motes motes={MOTES} durSec={3.4} />
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none'}}>
        <div style={{position: 'absolute', top: '-20%', height: '140%', width: 540,
          left: `${-30 + 145 * lerp(frame, [0, timing.dur * fps], [0, 1], EASE.sineInOut)}%`,
          transform: 'rotate(14deg)',
          background: 'linear-gradient(90deg, rgba(255,240,214,0) 0%, rgba(255,240,214,0.05) 50%, rgba(255,240,214,0) 100%)'}} />
      </div>
      <div style={{position: 'absolute', inset: 0, transform: drift}}>
        {spec.shots.map((shot, i) => {
          // per-shot camera choreography (user condition: no static-card shots):
          // each shot gets its own slow push / pan / pull, direction rotating.
          const w = windows[i];
          const sp = Math.min(1, Math.max(0, (t - w.start) / Math.max(0.1, w.end - w.start)));
          const mode = i % 4;
          const cam = mode === 0 ? `scale(${1.015 + 0.045 * sp})`
            : mode === 1 ? `translateX(${14 - 28 * sp}px) scale(1.045)`
            : mode === 2 ? `translateX(${-14 + 28 * sp}px) scale(1.045)`
            : `scale(${1.06 - 0.045 * sp})`;
          return (
            <div key={i} style={{position: 'absolute', inset: 0, transform: cam}}>
              <ShotScene t={t} w={w} pal={pal} shot={shot} />
            </div>
          );
        })}
      </div>
      <ChapterCard number={spec.card.number} kick={spec.card.kick} title={spec.card.title}
        era={spec.card.era} variant={idx % 3 === 0 ? 'wipe' : idx % 3 === 1 ? 'zoom' : 'slide'}
        accent={pal.accent} />
      <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 60}}>
        {timing.captions.map((cap, i) => (
          <Caption key={i} startSec={cap.start} endSec={cap.end} fontSize={40}>
            {cap.text}
          </Caption>
        ))}
        <ProgressTimeline variant="long"
          progress={(timing.start + Math.min(t, timing.dur)) / FILM_TOTAL}
          marks={MARKS} yearSteps={YEAR_STEPS} />
      </div>
    </AbsoluteFill>
  );
};

export const GTA_CHAPTER_COMPONENTS = CHAPTER_TIMING.map((c) => {
  const idx = c.n - 1;
  const Comp: React.FC = () => <GtaChapter idx={idx} />;
  Comp.displayName = `GTACh${String(c.n).padStart(2, '0')}`;
  return {id: `GTACh${String(c.n).padStart(2, '0')}`, component: Comp, frames: c.frames};
});
