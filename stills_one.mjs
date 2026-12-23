// One-off stills: node stills_one.mjs <frame> [<frame> ...]  -> build/stills/one_fXXXX.png (0.5 scale)
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';
const frames = process.argv.slice(2).map(Number);
const OUT = '/home/hatch/workspace/kodak_short/build/stills';
fs.mkdirSync(OUT, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve('/home/hatch/workspace/remotion_project/src/productions/kodak-short/index.tsx'), onProgress: () => {} });
const comp = await selectComposition({ serveUrl, id: 'KodakShort', inputProps: {} });
console.log('composition ok:', comp.id, comp.durationInFrames);
for (const f of frames) {
  const out = `${OUT}/one_f${String(f).padStart(4, '0')}.png`;
  await renderStill({ composition: comp, serveUrl, frame: f, scale: 0.5, output: out });
  console.log('still ok', f);
}
console.log('DONE');
