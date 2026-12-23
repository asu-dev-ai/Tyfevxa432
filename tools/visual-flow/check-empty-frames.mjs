#!/usr/bin/env node
// check-empty-frames.mjs — find the spans of a rendered video that LOOK empty.
//
// Samples frames with ffmpeg (raw RGB, no image library needed), and for each frame measures, in
// the content area only (the bottom 22% is excluded — that is where captions and the progress
// timeline legitimately live in this format):
//   emptyPct    — share of pixels within a small tolerance of the frame's background colour
//                 (estimated from the four corners). A text-top/text-bottom scene with a bare
//                 middle is mostly background, so it scores high.
//   edgeDensity — share of pixels with a strong horizontal luminance step (a proxy for "stuff").
// Frames at or above --threshold emptyPct are merged into timestamped spans and reported. This is
// a heuristic audit for the visual-flow rule (references/visual-flow.md: no empty frames): it
// flags candidates for a human/agent frame check, it does not prove a frame is bad — a deliberate
// quiet beat can flag too, and a glow orb in a corner can skew the background estimate.
//
// Usage:
//   node tools/visual-flow/check-empty-frames.mjs <video.mp4> [--interval 2] [--threshold 0.80] [--json]
// Needs ffmpeg + ffprobe on PATH. Zero npm dependencies.

import { spawn, spawnSync } from 'node:child_process';

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith('--'));
const opt = (name, fb) => { const i = args.indexOf(name); return i >= 0 ? parseFloat(args[i + 1]) : fb; };
const interval = opt('--interval', 2), threshold = opt('--threshold', 0.80), jsonOut = args.includes('--json');
if (!file) { console.error('usage: node tools/visual-flow/check-empty-frames.mjs <video.mp4> [--interval 2] [--threshold 0.80] [--json]'); process.exit(2); }

const probe = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], { encoding: 'utf8' });
const duration = parseFloat(probe.stdout);
if (!Number.isFinite(duration)) { console.error('ffprobe could not read ' + file); process.exit(1); }

const W = 320, H = 180, FRAME = W * H * 3, ROWS = Math.floor(H * 0.78), TOL = 16;
const ff = spawn('ffmpeg', ['-v', 'error', '-i', file, '-vf', `fps=1/${interval},scale=${W}:${H}`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']);
const frames = [];
let buf = Buffer.alloc(0), idx = 0;
ff.stdout.on('data', (chunk) => {
  buf = Buffer.concat([buf, chunk]);
  while (buf.length >= FRAME) {
    const f = buf.subarray(0, FRAME); buf = buf.subarray(FRAME);
    frames.push(analyze(f, idx * interval)); idx++;
  }
});
ff.on('close', () => {
  const spans = [];
  for (const fr of frames) {
    if (!fr.empty) continue;
    const last = spans[spans.length - 1];
    if (last && fr.t - last.end <= interval * 1.5) { last.end = fr.t + interval; last.worst = Math.max(last.worst, fr.emptyPct); }
    else spans.push({ start: fr.t, end: fr.t + interval, worst: fr.emptyPct });
  }
  const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  if (jsonOut) {
    console.log(JSON.stringify({ file, duration, interval, threshold, frames: frames.length, spans, perFrame: frames }, null, 2));
  } else {
    console.log(`${file} — ${mmss(duration)} · ${frames.length} frames sampled every ${interval}s · threshold ${Math.round(threshold * 100)}% background`);
    if (!spans.length) console.log('No empty spans found.');
    for (const s of spans) console.log(`EMPTY ${mmss(s.start)}–${mmss(s.end)}  (${(s.end - s.start).toFixed(0)}s, worst frame ${Math.round(s.worst * 100)}% background)`);
    const emptySecs = spans.reduce((a, s) => a + (s.end - s.start), 0);
    console.log(`${spans.length} empty spans · ~${emptySecs.toFixed(0)}s of ${duration.toFixed(0)}s (${Math.round(100 * emptySecs / duration)}%)`);
  }
});

function analyze(f, t) {
  // background colour: average of 6x6 patches at the four corners of the content area
  let br = 0, bg = 0, bb = 0, n = 0;
  for (const [cx, cy] of [[0, 0], [W - 6, 0], [0, ROWS - 6], [W - 6, ROWS - 6]]) {
    for (let y = cy; y < cy + 6; y++) for (let x = cx; x < cx + 6; x++) {
      const o = (y * W + x) * 3; br += f[o]; bg += f[o + 1]; bb += f[o + 2]; n++;
    }
  }
  br /= n; bg /= n; bb /= n;
  let empty = 0, edges = 0, total = 0;
  for (let y = 0; y < ROWS; y += 2) {
    for (let x = 0; x < W - 1; x += 2) {
      const o = (y * W + x) * 3;
      if (Math.abs(f[o] - br) <= TOL && Math.abs(f[o + 1] - bg) <= TOL && Math.abs(f[o + 2] - bb) <= TOL) empty++;
      const lum = f[o] * 0.3 + f[o + 1] * 0.6 + f[o + 2] * 0.1, o2 = o + 3;
      const lum2 = f[o2] * 0.3 + f[o2 + 1] * 0.6 + f[o2 + 2] * 0.1;
      if (Math.abs(lum2 - lum) > 26) edges++;
      total++;
    }
  }
  const emptyPct = empty / total;
  return { t, emptyPct: Math.round(emptyPct * 1000) / 1000, edgeDensity: Math.round(1000 * edges / total) / 1000, empty: emptyPct >= threshold };
}
