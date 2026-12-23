import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
const OUT='/home/hatch/workspace/jensen_huang_short/build/stills_bg';
const serveUrl=await bundle({entryPoint:path.resolve('/home/hatch/workspace/remotion_project/src/productions/jensen-short/index.tsx'),onProgress:()=>{}});
const composition=await selectComposition({serveUrl,id:'JensenShort',inputProps:{}});
for (const [frame,name] of [[3420,'f3420_57s_tower_ladder_v2'],[4380,'f4380_73s_verdict_v2']]) {
  await renderStill({composition,serveUrl,frame,imageFormat:'jpeg',jpegQuality:90,inputProps:{},output:path.join(OUT,`${name}.jpg`)});
  console.log('done',name);
}
console.log('OK');
