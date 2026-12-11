// One-off stills for the per-scene background redesign: one frame per scene.
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {mkdirSync} from 'node:fs';
import path from 'node:path';

const OUT = '/home/hatch/workspace/jensen_huang_short/build/stills_bg';
mkdirSync(OUT, {recursive: true});
const FRAMES = [
  [120, 'f0120_02s_diner_hook'],
  [1080, 'f1080_18s_diner_c6'],
  [1770, 'f1770_29p5s_booth_reveal'],
  [1890, 'f1890_31p5s_booth_minis'],
  [2160, 'f2160_36s_booth_strip'],
  [2760, 'f2760_46s_chiplab_blue'],
  [3060, 'f3060_51s_chiplab_green'],
  [3420, 'f3420_57s_tower_ladder'],
  [4020, 'f4020_67s_tower_race'],
  [4380, 'f4380_73s_verdict'],
  [4770, 'f4770_79p5s_endcard'],
];
console.log('bundling...');
const serveUrl = await bundle({
  entryPoint: path.resolve('/home/hatch/workspace/remotion_project/src/productions/jensen-short/index.tsx'),
  onProgress: () => {},
});
const composition = await selectComposition({serveUrl, id: 'JensenShort', inputProps: {}});
console.log('composition ok:', composition.id, composition.durationInFrames);
for (const [frame, name] of FRAMES) {
  await renderStill({
    composition, serveUrl, frame,
    imageFormat: 'jpeg', jpegQuality: 90, inputProps: {},
    output: path.join(OUT, `${name}.jpg`),
  });
  console.log('still done', name);
}
console.log('ALL STILLS DONE');
