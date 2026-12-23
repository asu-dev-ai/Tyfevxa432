import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path'; import fs from 'node:fs';
const TIMES=[45,63,96,114,133,143,217,246,320];
const OUT='/home/hatch/workspace/uncle_nearest_long/build/stills'; fs.mkdirSync(OUT,{recursive:true});
const serveUrl=await bundle({entryPoint:path.resolve('/home/hatch/workspace/remotion_project/src/productions/uncle-nearest-long/index.tsx'),onProgress:()=>{}});
const comp=await selectComposition({serveUrl,id:'UncleNearestLong',inputProps:{}});
console.log('comp',comp.id,comp.durationInFrames);
for(const t of TIMES){const f=Math.round(t*60);await renderStill({composition:comp,serveUrl,frame:f,scale:0.5,output:`${OUT}/t${String(t).padStart(3,'0')}.png`,onBrowserLog:(l)=>{if(l.type==='error')console.log('BROWSER ERROR:',l.text);}});console.log('still',t);}
console.log('ALL STILLS DONE');
