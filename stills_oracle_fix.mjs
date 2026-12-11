// Oracle Long — pre-render layout QC stills. Bundles ONCE, renders frames at 0.5 scale.
// Usage: cd ~/workspace/remotion_project && TMPDIR=~/workspace/.tmp node ~/workspace/oracle_long/build/stills_oracle.mjs
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';

const FRAMES = [
  { f: 552, label: 'c0-stamp' }, { f: 2400, label: 'c1-founding' },
  { f: 5040, label: 'c1-machines' }, { f: 6120, label: 'c2-gigawatts' },
  { f: 9480, label: 'c3-debt' }, { f: 10320, label: 'c3-fcf' },
  { f: 16680, label: 'c4-lawsuit' }, { f: 19080, label: 'c5-split' },
  { f: 20160, label: 'c5-dec14' },
];
const OUT = '/home/hatch/workspace/oracle_long/build/stills';
fs.mkdirSync(OUT, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve('/home/hatch/workspace/remotion_project/src/productions/oracle-long/index.tsx'), onProgress: () => {} });
const comp = await selectComposition({ serveUrl, id: 'OracleLong', inputProps: {} });
console.log('composition ok:', comp.id, comp.durationInFrames, comp.width + 'x' + comp.height, 'fps', comp.fps);
for (const { f, label } of FRAMES) {
  const out = `${OUT}/f${String(f).padStart(5, '0')}_${label}.png`;
  await renderStill({ composition: comp, serveUrl, frame: f, scale: 0.5, output: out, onBrowserLog: (l) => { if (l.type === 'error') console.log('BROWSER ERROR:', l.text); } });
  console.log('still ok', f, label);
}
console.log('ALL STILLS DONE', FRAMES.length);
