// Render named approval stills for GTA Complete in ONE bundle/Chrome session.
// Usage: cd ~/workspace/remotion_system && TMPDIR=~/workspace/.tmp node render_gta_stills.mjs
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';

const OUT = '/home/hatch/workspace/gta6_story/full/complete/stills';
const STILLS = [
  ['GTACh21', 970, 'STILL_ch21_jason.png'],
  ['GTACh21', 1490, 'STILL_ch21_lucia.png'],
  ['GTACh21', 2030, 'STILL_ch21_jason_lucia_duo.png'],
  ['GTACh22', 318, 'STILL_ch22_cal_brian.png'],
  ['GTACh22', 1019, 'STILL_ch22_boobie_drequan.png'],
  ['GTACh22', 1752, 'STILL_ch22_dimez_raul.png'],
  ['GTACh20', 235, 'STILL_ch20_leonida_map.png'],
  ['GTACh20', 547, 'STILL_ch20_vice_city.png'],
  ['GTACh20', 795, 'STILL_ch20_leonida_keys.png'],
  ['GTACh06', 790, 'STILL_ch06_tommy_vice_city.png'],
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
console.log('ALL STILLS DONE');
