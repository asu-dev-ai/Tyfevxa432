// Beat stills for TemuScene14 — same pattern as render_temu_s12_stills.mjs.
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {mkdirSync} from 'node:fs';
import path from 'node:path';

const OUT = '/home/hatch/workspace/temu_story/scene14_stills';
mkdirSync(OUT, {recursive: true});
const FRAMES = process.argv.slice(2).map(Number);

console.log('bundling...');
const serveUrl = await bundle({
  entryPoint: path.resolve('/home/hatch/workspace/remotion_system/src/productions/temu-scene14/index.tsx'),
  onProgress: () => {},
});
const composition = await selectComposition({serveUrl, id: 'TemuScene14', inputProps: {}});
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
