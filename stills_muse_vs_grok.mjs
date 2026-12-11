// Muse vs Grok — pre-render layout QC stills. Bundle once, 0.5 scale.
// Usage: cd ~/workspace/remotion_project && TMPDIR=~/workspace/.tmp node ~/workspace/muse_vs_grok/build/stills.mjs
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';
const FRAMES = [
  { f: 525, label: 'hook-mid' },
  { f: 2415, label: 'meet-mid' },
  { f: 4768, label: 'r1-mid' },
  { f: 5565, label: 'r1-stamp' },
  { f: 6270, label: 'r2-mid' },
  { f: 6637, label: 'r2-stamp' },
  { f: 7663, label: 'r3-mid' },
  { f: 8508, label: 'r3-stamp' },
  { f: 9229, label: 'r4-mid' },
  { f: 9858, label: 'r4-stamp' },
  { f: 10632, label: 'r5-mid' },
  { f: 11326, label: 'r5-stamp' },
  { f: 12436, label: 'r6-mid' },
  { f: 13344, label: 'r6-stamp' },
  { f: 14391, label: 'r7-mid' },
  { f: 15223, label: 'r7-stamp' },
  { f: 16173, label: 'r8-mid' },
  { f: 17011, label: 'r8-stamp' },
  { f: 17803, label: 'r9-mid' },
  { f: 18502, label: 'r9-stamp' },
  { f: 19717, label: 'r10-mid' },
  { f: 20845, label: 'r10-stamp' },
  { f: 22276, label: 'verdict-mid' },
  { f: 24083, label: 'closing-mid' },
  { f: 24298, label: 'closing-click' },
];
const OUT = '/home/hatch/workspace/muse_vs_grok/build/stills';
fs.mkdirSync(OUT, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve('/home/hatch/workspace/remotion_project/src/productions/muse-vs-grok-long/index.tsx'), onProgress: () => {} });
const comp = await selectComposition({ serveUrl, id: 'MuseVsGrokLong', inputProps: {} });
console.log('composition ok:', comp.id, comp.durationInFrames, comp.width + 'x' + comp.height, 'fps', comp.fps);
for (const { f, label } of FRAMES) {
  const out = `${OUT}/f${String(f).padStart(5, '0')}_${label}.png`;
  await renderStill({ composition: comp, serveUrl, frame: f, scale: 0.5, output: out, onBrowserLog: (l) => { if (l.type === 'error') console.log('BROWSER ERROR:', l.text); } });
  console.log('still ok', f, label);
}
console.log('ALL STILLS DONE', FRAMES.length);
