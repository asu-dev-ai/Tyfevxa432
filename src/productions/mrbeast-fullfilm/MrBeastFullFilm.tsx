import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {MrBeastPart1} from '../mrbeast-part1/MrBeastPart1';
import {MrBeastChapters2to5, MRBEAST_CH2_START} from './MrBeastChapters2to5';

// MRBEAST FULL FILM — "How MrBeast Became #1 YouTuber in The World"
// Landscape 1920x1080, 60 fps. Hook + Chapters 1–5, ~10 min.
//   0 – 126.16 s : MrBeastPart1 (Hook + Chapter 1, FIXED by the demo-fix agent —
//                   includes the portrait-card fix: Jimmy's face fully visible
//                   by counter completion, no dead/empty frames).
//   126.16 s – end: MrBeastChapters2to5 (Chapters 2–5).
// The cut sits exactly at the Ch2 passage-1 offset in vo_full.wav (126.16 s):
// Part 1's closing plate ("CHAPTER 2 — THE LOOP · COMING NEXT") plays over
// S37 ("Everything after this starts here", ends ~125.85 s) and the film cuts
// to Chapter 2 just before S38 starts (126.28 s). Hook + Chapter 1 VO is clean
// and is never re-recorded, so 126.16 s is stable across the VO regen.
// VO: audio/vo_full.wav (ronan). VO + SFX only, no music.
// DURATION: set by MRBEAST_FULL_FRAMES below — updated after the VO
// re-concatenation 2026-12-10 (vo_full.wav 495.76 s; final word ends 495.61 s;
// total 496.96 s = VO + 1.2 s tail). The render script reads durationInFrames from the
// selected composition, so only this constant needs the update.

export const MRBEAST_FULL_FPS = 60;
export const MRBEAST_FULL_FRAMES = 29818; // 496.96 s — updated after VO regen (was 30552 provisional).

export const MrBeastFullFilm: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  if (t < MRBEAST_CH2_START) {
    return <MrBeastPart1 />;
  }
  return <MrBeastChapters2to5 />;
};

/** The merge renders Part 1 as-is for the first 126.16 s, so the full film's
 *  AbsoluteFill is whatever MrBeastPart1 renders (its own background +
 *  captions). MrBeastChapters2to5 brings its own AbsoluteFill, background
 *  and caption bar for the rest. No double captions: the two branches are
 *  exclusive by time. */
export const MrBeastFullFilmRoot: React.FC = () => (
  <AbsoluteFill>
    <MrBeastFullFilm />
  </AbsoluteFill>
);
