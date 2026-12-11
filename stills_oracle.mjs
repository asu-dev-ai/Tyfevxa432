// Oracle Long — pre-render layout QC stills. Bundles ONCE, renders frames at 0.5 scale.
// Usage: cd ~/workspace/remotion_project && TMPDIR=~/workspace/.tmp node ~/workspace/oracle_long/build/stills_oracle.mjs
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';

const FRAMES = [
  { f: 480, label: 'c0-faceoff' }, { f: 552, label: 'c0-stamp' },
  { f: 1080, label: 'c0-crash' }, { f: 1620, label: 'c0-title' },
  { f: 2400, label: 'c1-founding' }, { f: 3180, label: 'c1-king' },
  { f: 3660, label: 'c1-giants' }, { f: 4200, label: 'c1-acquisitions' },
  { f: 5040, label: 'c1-machines' }, { f: 5400, label: 'c2-contract' },
  { f: 6120, label: 'c2-gigawatts' }, { f: 7380, label: 'c2-backlog' },
  { f: 8100, label: 'c2-paysfirst' }, { f: 8430, label: 'c2-borrowed' },
  { f: 9480, label: 'c3-debt' }, { f: 10320, label: 'c3-fcf' },
  { f: 10920, label: 'c3-oci' }, { f: 12180, label: 'c3-bonds' },
  { f: 14280, label: 'c4-wsj' }, { f: 14880, label: 'c4-crash' },
  { f: 15660, label: 'c4-cds-bbb' }, { f: 16680, label: 'c4-lawsuit' },
  { f: 17520, label: 'c5-funding' }, { f: 18060, label: 'c5-targets' },
  { f: 19080, label: 'c5-split' }, { f: 20160, label: 'c5-dec14' },
  { f: 21000, label: 'c6-concentration' }, { f: 21420, label: 'c6-trio' },
  { f: 22140, label: 'c6-question' }, { f: 22440, label: 'c6-subscribe' },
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
