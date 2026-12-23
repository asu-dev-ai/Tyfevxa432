// Bundle once, render inspection stills for FtxShortHi.
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
import {mkdirSync} from 'node:fs';

const OUT = '/home/hatch/workspace/ftx_story/short/hi/stills';
mkdirSync(OUT, {recursive: true});
const FRAMES = process.argv.slice(2).map(Number);
console.log('bundling...');
const serveUrl = await bundle({
  entryPoint: path.resolve('/home/hatch/workspace/remotion_system/src/productions/ftx-short-hi/index.tsx'),
  onProgress: () => {},
});
const comp = await selectComposition({serveUrl, id: 'FtxShortHi', inputProps: {}});
console.log('composition ok:', comp.id, comp.durationInFrames, comp.width, 'x', comp.height);
for (const f of FRAMES) {
  await renderStill({composition: comp, serveUrl, frame: f,
    output: path.join(OUT, `f${String(f).padStart(4, '0')}.png`), inputProps: {}, onBrowserLog: () => {}});
  console.log('still', f);
}
console.log('done');
