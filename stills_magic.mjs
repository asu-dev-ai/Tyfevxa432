import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path'; import fs from 'node:fs';
const serveUrl = await bundle({entryPoint: path.resolve('/home/hatch/workspace/remotion_project/src/productions/magic-short/index.tsx'), onProgress: () => {}});
for (const [id, times] of [['MagicShortEN',[2,5,8,11,14,17,21,24,27,30,34,37,40,43,47,50,54,57,61,64,67,70]],['MagicShortHI',[3,13,23,33,43,53,63,69]]]) {
  const comp = await selectComposition({serveUrl, id, inputProps: {}});
  console.log(id, comp.durationInFrames, comp.width+'x'+comp.height);
  const OUT = `/home/hatch/workspace/magic_short/build/stills_${id.slice(-2).toLowerCase()}`;
  fs.mkdirSync(OUT, {recursive: true});
  for (const sec of times) {
    const f = Math.round(sec*60);
    await renderStill({composition: comp, serveUrl, frame: f, scale: 0.5, output: `${OUT}/f${String(f).padStart(4,'0')}_${sec}s.png`, onBrowserLog: (l)=>{if(l.type==='error')console.log('ERR',l.text)}});
    console.log('still', id, sec);
  }
}
console.log('ALL STILLS DONE');
