import {bundle} from '@remotion/bundler';
import {selectComposition, renderStill} from '@remotion/renderer';
import path from 'node:path';
const serveUrl = await bundle({entryPoint: path.resolve('/home/hatch/workspace/remotion_project/src/productions/capcut-short/index.tsx'), onProgress: () => {}});
const c = await selectComposition({serveUrl, id: 'CapCutHI', inputProps: {}});
console.log('composition ok:', c.id, c.durationInFrames, c.width+'x'+c.height, 'fps', c.fps);
for (const sec of [2.0,6.0,10.5,15.9,19.3,22.6]) {
  await renderStill({composition:c, serveUrl, output:`/home/hatch/workspace/capcut_short/qc_stills/still_${sec}.png`, frame:Math.floor(sec*60), imageFormat:'png', scale:0.5});
  console.log('still',sec);
}
