import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
const OUT='/home/hatch/workspace/jensen_huang_short/build/stills_bg';
const serveUrl=await bundle({entryPoint:path.resolve('/home/hatch/workspace/remotion_project/src/productions/jensen-short/index.tsx'),onProgress:()=>{}});
const composition=await selectComposition({serveUrl,id:'JensenShort',inputProps:{}});
await renderStill({composition,serveUrl,frame:4380,imageFormat:'jpeg',jpegQuality:90,inputProps:{},output:path.join(OUT,'f4380_73s_verdict_v3.jpg')});
console.log('done v3');
