import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path'; import fs from 'node:fs';
const serveUrl = await bundle({entryPoint: path.resolve('/home/hatch/workspace/remotion_project/src/productions/fable5-short/index.tsx'), onProgress: () => {}});
for (const [id, times] of [['Fable5ShortEN',[3,6,11,15,20,23,27,30,34,37,41,44,48,51,55,60,63,67,71,75,78]],['Fable5ShortHI',[4,14,24,34,44,54,64,74]]]) {
  const comp = await selectComposition({serveUrl, id, inputProps: {}});
  console.log(id, comp.durationInFrames, comp.width+'x'+comp.height);
  const OUT = `/home/hatch/workspace/fable5_short/build/stills_${id.slice(-2).toLowerCase()}`;
  fs.mkdirSync(OUT, {recursive: true});
  for (const sec of times) {
    const f = Math.round(sec*60);
    await renderStill({composition: comp, serveUrl, frame: f, scale: 0.5, output: `${OUT}/f${String(f).padStart(4,'0')}_${sec}s.png`, onBrowserLog: (l)=>{if(l.type==='error')console.log('ERR',l.text)}});
    console.log('still', id, sec);
  }
}
console.log('ALL STILLS DONE');
