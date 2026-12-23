// Stills check for the animation-system demo at the action beats.
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {mkdirSync} from 'node:fs';
import path from 'node:path';

const OUT = '/home/hatch/workspace/remotion_system/demo_stills';
mkdirSync(OUT, {recursive: true});
const FRAMES = [70, 150, 260, 385, 445, 505];

console.log('bundling...');
const serveUrl = await bundle({
  entryPoint: path.resolve('/home/hatch/workspace/remotion_system/src/productions/anim-demo/index.tsx'),
  onProgress: () => {},
});
const composition = await selectComposition({serveUrl, id: 'AnimDemo', inputProps: {}});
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
