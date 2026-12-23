// Beat stills for TemuScene17 — same pattern as render_temu_s16_stills.mjs.
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {mkdirSync} from 'node:fs';
import path from 'node:path';

const OUT = '/home/hatch/workspace/temu_story/scene17_stills';
mkdirSync(OUT, {recursive: true});
const FRAMES = process.argv.slice(2).map(Number);

console.log('bundling...');
const serveUrl = await bundle({
  entryPoint: path.resolve('/home/hatch/workspace/remotion_system/src/productions/temu-scene17/index.tsx'),
  onProgress: () => {},
});
const composition = await selectComposition({serveUrl, id: 'TemuScene17', inputProps: {}});
for (const f of FRAMES) {
  await renderStill({
    composition,
    serveUrl,
    frame: f,
    output: path.join(OUT, `s${String(f).padStart(4, '0')}.png`),
    inputProps: {},
  });
  console.log('still', f);
}
console.log('STILLS DONE');
