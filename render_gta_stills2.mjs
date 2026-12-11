// Render STILL2 approval stills for the USER OVERRIDE asset swap (official
// character artwork in the cards + Ch20 postcards) in ONE bundle session.
// Usage: cd ~/workspace/remotion_system && TMPDIR=~/workspace/.tmp node render_gta_stills2.mjs
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';

const OUT = '/home/hatch/workspace/gta6_story/full/complete/stills';
const STILLS = [
  ['GTACh21', 970, 'STILL2_ch21_jason.png'],
  ['GTACh21', 1490, 'STILL2_ch21_lucia.png'],
  ['GTACh21', 2030, 'STILL2_ch21_jason_lucia_duo.png'],
  ['GTACh22', 318, 'STILL2_ch22_cal_brian.png'],
  ['GTACh22', 1752, 'STILL2_ch22_dimez_raul.png'],
  ['GTACh20', 540, 'STILL2_ch20_vice_city.png'],
  ['GTACh06', 790, 'STILL2_ch06_tommy.png'],
  ['GTACh19', 1133, 'STILL2_ch19_lucia.png'],
];
const serveUrl = await bundle({
  entryPoint: path.resolve('/home/hatch/workspace/remotion_system/src/index.ts'),
  onProgress: () => {},
});
for (const [id, frame, name] of STILLS) {
  const comp = await selectComposition({serveUrl, id, inputProps: {}});
  await renderStill({composition: comp, serveUrl, frame, output: path.join(OUT, name)});
  console.log('still ok', name);
}
console.log('ALL STILL2 DONE');
