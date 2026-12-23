// Stills check for TemuScene2 at key beats.
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {mkdirSync} from 'node:fs';
import path from 'node:path';

const OUT = '/home/hatch/workspace/temu_story/scene2_stills';
mkdirSync(OUT, {recursive: true});
const FRAMES = [45, 240, 405, 480, 560, 630, 800, 885];

console.log('bundling...');
const serveUrl = await bundle({
  entryPoint: path.resolve('/home/hatch/workspace/remotion_system/src/productions/temu-scene2/index.tsx'),
  onProgress: () => {},
});
const composition = await selectComposition({serveUrl, id: 'TemuScene2', inputProps: {}});
console.log('composition ok:', composition.id, composition.durationInFrames);
for (const f of FRAMES) {
  await renderStill({
    composition,
    serveUrl,
    frame: f,
    output: path.join(OUT, `s${String(f).padStart(4, '0')}.png`),
    inputProps: {},
  });
  console.log('still', f, 'done');
}
console.log('ALL STILLS DONE');
