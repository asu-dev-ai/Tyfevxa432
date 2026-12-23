import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {wordsEn} from './wordsEn';
const BGS=['linear-gradient(160deg,#0b1026,#1b2a6b 55%,#0ea5e9)','linear-gradient(160deg,#1a0b2e,#4c1d95 55%,#db2777)','linear-gradient(160deg,#022c22,#065f46 55%,#84cc16)','linear-gradient(160deg,#2e1065,#7c3aed 55%,#f59e0b)'];
const CARDS:Record<number,string[]>={1:['1 PHOTO','NO SHOOT'],2:['NO CAMERA','NO STUDIO'],3:['MOTION GRAPHICS','CAPTIONS','SOUND'],4:['EVERY WORD','ON SCREEN']};
export const PresenterTest:React.FC<{talkingSrc:string;label:string;fullFrame?:boolean}>=({talkingSrc,label,fullFrame})=>{
 const frame=useCurrentFrame();const{fps}=useVideoConfig();const t=frame/fps;
 const words=wordsEn.filter(w=>w.start<12);
 const cur=words.find(w=>t>=w.start&&t<w.end)||words[words.length-1];
 const sentWords=words.filter(w=>w.sent===cur.sent);
 const idx=Math.max(0,sentWords.indexOf(cur));const chunk=sentWords.slice(Math.floor(idx/3)*3,Math.floor(idx/3)*3+3);
 const sentStart=sentWords[0].start;
 const enter=spring({frame,fps,config:{damping:16}});
 return(<AbsoluteFill style={{background:BGS[(cur.sent-1)%4],fontFamily:'Inter, Arial, sans-serif',overflow:'hidden'}}>
  {Array.from({length:60}).map((_,i)=>(<div key={i} style={{position:'absolute',left:(i*137)%1080,top:((i*211)+frame*(1+(i%3)))%1920,width:6,height:6,borderRadius:3,background:'rgba(255,255,255,0.35)'}}/>))}
  <div style={{position:'absolute',top:64,left:0,right:0,textAlign:'center',color:'#fff',fontWeight:900,fontSize:42,letterSpacing:4}}>ON TOP DOCUMENTARY</div>
  <div style={{position:'absolute',top:140,left:50,right:50,display:'flex',gap:16,flexWrap:'wrap',justifyContent:'center'}}>
   {(CARDS[cur.sent]||[]).map((c,i)=>{const s=spring({frame:frame-Math.round((sentStart+i*0.35)*fps),fps,config:{damping:12}});
    return <div key={c} style={{transform:`scale(${s}) rotate(${i%2?2:-2}deg)`,background:i%2?'#facc15':'#fff',color:'#111827',fontWeight:900,fontSize:48,padding:'18px 28px',borderRadius:22,boxShadow:'0 18px 40px rgba(0,0,0,.35)'}}>{c}</div>;})}
  </div>
  <div style={{position:'absolute',bottom:0,left:20,transform:`translateY(${(1-enter)*220}px)`}}>
   <Img src={staticFile('presenter/cutout.png')} style={{height:1280,filter:'drop-shadow(0 30px 50px rgba(0,0,0,.5))'}}/>
  </div>
  <div style={{position:'absolute',left:105,top:620,width:450,height:520,overflow:'hidden',
    WebkitMaskImage:'radial-gradient(ellipse 47% 45% at 50% 50%, black 40%, transparent 60%)',
    maskImage:'radial-gradient(ellipse 47% 45% at 50% 50%, black 40%, transparent 60%)'}}>
   <OffthreadVideo src={staticFile(talkingSrc)} muted style={fullFrame?{position:'absolute',width:1225,left:-430,top:-470}:{width:'100%',height:'100%',objectFit:'cover'}}/>
  </div>
  <div style={{position:'absolute',top:430,right:44,background:'#facc15',color:'#111827',fontWeight:900,fontSize:34,padding:'12px 22px',borderRadius:16,transform:'rotate(2deg)'}}>{label}</div>
  <div style={{position:'absolute',bottom:76,left:40,right:40,textAlign:'center'}}>
   {chunk.map(w=>(<span key={w.start} style={{display:'inline-block',margin:'0 7px',padding:'10px 18px',borderRadius:16,fontSize:60,fontWeight:900,background:w===cur?'#fff':'rgba(0,0,0,.55)',color:w===cur?'#111827':'#fff'}}>{w.w}</span>))}
  </div>
 </AbsoluteFill>);
};
