import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';
const starts=[2.5,29.84,52.96,80.76,105.12,127.71,151.92,181.79,206.79,231.68,254.06,278.25];
const T=[[1.8,'title']];
starts.forEach((s,i)=>{ T.push([s+6,`S${i+1}a`]); T.push([s+15,`S${i+1}b`]); });
const OUT='/home/hatch/workspace/jungle_movie/stills';
fs.mkdirSync(OUT,{recursive:true});
const serveUrl=await bundle({entryPoint:path.resolve('/home/hatch/workspace/remotion_project/src/productions/jungle-movie/index.tsx'),onProgress:()=>{}});
const comp=await selectComposition({serveUrl,id:'JungleMovie',inputProps:{}});
console.log('composition ok:',comp.id,comp.durationInFrames,comp.width+'x'+comp.height,'fps',comp.fps);
const t0=Date.now();
for(const [sec,label] of T){
  const f=Math.round(sec*60);
  const out=`${OUT}/${label}_${sec.toFixed(1)}s.png`;
  await renderStill({composition:comp,serveUrl,frame:f,scale:0.5,output:out,onBrowserLog:(l)=>{if(l.type==='error')console.log('BROWSER ERROR:',l.text);}});
  console.log('still ok',label,sec);
}
console.log('ALL STILLS DONE',T.length,'in',((Date.now()-t0)/1000).toFixed(1),'s');
