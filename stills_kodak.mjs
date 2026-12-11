// Kodak Short — pre-render layout QC stills. Bundles ONCE, renders N frames at 0.5 scale.
// Usage: cd ~/workspace/remotion_project && TMPDIR=~/workspace/.tmp node ~/workspace/kodak_short/build/stills_kodak.mjs
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';

const FRAMES = [
  { f: 175,  label: 'S1-hook-mid' },
  { f: 680,  label: 'S2-dec1975-stamp' },
  { f: 1100, label: 'S3-90pct-counter-end' },
  { f: 1300, label: 'S3-16B-counter-mid' },
  { f: 1600, label: 'S4-spec-pops' },
  { f: 1800, label: 'S4-drawer-shut' },
  { f: 2000, label: 'S5-pie-coins' },
  { f: 2400, label: 'S6-number1-bar' },
  { f: 2950, label: 'S7-chart-mid' },
  { f: 3250, label: 'S8-chapter11-stamp' },
  { f: 3600, label: 'S9-trio-cards' },
  { f: 3900, label: 'S9-agla-kaun' },
  { f: 4050, label: 'S9-subscribe-plate' },
];
const OUT = '/home/hatch/workspace/kodak_short/build/stills';
fs.mkdirSync(OUT, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve('/home/hatch/workspace/remotion_project/src/productions/kodak-short/index.tsx'), onProgress: () => {} });
const comp = await selectComposition({ serveUrl, id: 'KodakShort', inputProps: {} });
console.log('composition ok:', comp.id, comp.durationInFrames, comp.width + 'x' + comp.height, 'fps', comp.fps);
for (const { f, label } of FRAMES) {
  const out = `${OUT}/f${String(f).padStart(4, '0')}_${label}.png`;
  await renderStill({ composition: comp, serveUrl, frame: f, scale: 0.5, output: out, onBrowserLog: (l) => { if (l.type === 'error') console.log('BROWSER ERROR:', l.text); } });
  console.log('still ok', f, label);
}
console.log('ALL STILLS DONE', FRAMES.length);
