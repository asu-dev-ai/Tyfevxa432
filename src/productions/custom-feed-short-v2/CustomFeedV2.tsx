import React from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {WORDS, SENT_START, type Word} from './words';
import '../../fonts';
const FF='Inter, sans-serif'; const FB='"Bebas Neue", sans-serif';
const SAFE=56; const W=1080-SAFE*2;
const clamp01=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>1-Math.pow(1-clamp01(v),3);
const pop=(v:number)=>{const p=clamp01(v);return Math.max(0.01,1+2.2*Math.pow(p-1,3)+1.2*Math.pow(p-1,2));};
const KEY=new Set(['video','ideas','youtube','left','+','custom','feed','pin','prompt','copy','paste','your','topic','search','subscribers','5','10','views','viral','comment','follow']);
const CaptionBar:React.FC=()=>{
 const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const sent=WORDS.reduce<{n:number}|null>((a,w)=>(t>=w.start-0.1&&t<=w.end+0.4?{n:w.sent}:a),null);
 if(!sent)return null;
 const ws=WORDS.filter(w=>w.sent===sent.n);
 let cur=ws.findIndex(w=>t>=w.start&&t<w.end);
 if(cur<0){const sp=ws.map((w,i)=>t>=w.end?i:-1).filter(i=>i>=0);cur=sp.length?sp[sp.length-1]:0;}
 const chunk=Math.floor(cur/3)*3;const show=ws.slice(chunk,chunk+3);
 return <div style={{position:'absolute',left:SAFE,width:W,bottom:52,display:'flex',justifyContent:'center',zIndex:80}}>
  <div style={{background:'rgba(10,10,14,0.95)',borderRadius:999,padding:'15px 30px',fontSize:45,fontWeight:600,fontFamily:FF,color:'#FFF',maxWidth:W,boxSizing:'border-box',textAlign:'center',whiteSpace:'nowrap',boxShadow:'0 16px 40px rgba(0,0,0,0.35)'}}>
   {show.map((w:Word,i:number)=>{const gi=chunk+i;const isCur=gi===cur;const spoken=t>=w.start;const key=KEY.has(w.w.toLowerCase().replace(/[?,.]/g,''));
    return <span key={i} style={isCur?{background:'#FFF',color:'#0B0F19',fontWeight:800,borderRadius:10,padding:'3px 10px',margin:'0 3px'}:{color:key&&spoken?'#FFD60A':spoken?'#FFF':'rgba(255,255,255,0.42)',fontWeight:key&&spoken?800:600,margin:'0 3px'}}>{w.w}</span>;})}
  </div></div>;
};
// source segments matched to each VO line: [startSec, playbackRate]
const SEG:[number,number][]=[[0.2,0.3],[0.4,0.34],[1.55,0.4],[2.6,0.45],[6.4,0.6],[9.8,0.7],[11.4,0.6]];
const BGS=['linear-gradient(180deg,#FFF7F7,#FFE1E1)','linear-gradient(180deg,#F7FAFF,#DCEAFF)','linear-gradient(180deg,#FFFFFF,#ECECF1)','linear-gradient(180deg,#FFFBEF,#FFEFC0)','linear-gradient(180deg,#F2FFF6,#D2F5DF)','linear-gradient(180deg,#FAF5FF,#E6D8FF)','linear-gradient(180deg,#FFF7F7,#FFE1E1)'];
const Chip:React.FC<{children:React.ReactNode;at:number;lt:number;until?:number;bg?:string;color?:string;bottom?:number;fontSize?:number}>=({children,at,lt,until=999,bg='#111',color='#FFF',bottom=230,fontSize=54})=>{
 const p=pop((lt-at)/0.4); if(lt<at||lt>=until)return null;
 return <div style={{position:'absolute',left:0,right:0,bottom,display:'flex',justifyContent:'center',zIndex:70}}>
  <div style={{background:bg,color,borderRadius:999,padding:'20px 42px',fontSize,fontWeight:800,fontFamily:FF,transform:`scale(${p})`,boxShadow:'0 22px 50px rgba(0,0,0,0.28)',whiteSpace:'nowrap'}}>{children}</div></div>;
};
const Scene:React.FC<{si:number}>=({si})=>{
 const f=useCurrentFrame();const{fps}=useVideoConfig();const lt=f/fps;const t=SENT_START[si]+lt;
 const sceneDur=(si<6?SENT_START[si+1]:t+1)-SENT_START[si];
 const prog=clamp01(lt/Math.max(sceneDur,0.1));
 const [src,rate]=SEG[si];
 // gentle push-in on the phone clip every scene (no freeze, no screen fill)
 const zoom=1+0.045*ease(prog);
 const bob=Math.sin(t*1.7)*6;
 // scene 2: push toward top-left + icon
 const clipTransform=`scale(${zoom}) translateY(${bob*0.4}px)`;
 const dim=si===6?0.45:1;
 let overlay:React.ReactNode=null;
 if(si===0){
  overlay=<>
   <div style={{position:'absolute',right:230,top:170,fontFamily:FB,fontSize:200,color:'#FF0000',zIndex:70,transform:`scale(${pop((lt-0.25)/0.4)}) rotate(8deg)`,textShadow:'0 18px 40px rgba(255,0,0,0.3)'}}>?</div>
   <Chip at={2.15} lt={lt} bg="#16A34A" fontSize={50}>FREE VIRAL VIDEO IDEAS 💡</Chip>
  </>;
 } else if(si===1){
  const ring=ease((lt-1.7)/0.35); const tap=ease((lt-3.15)/0.3);
  overlay=<>
   {ring>0?<div style={{position:'absolute',left:174-78,top:212-78,width:156,height:156,borderRadius:999,border:'10px solid #FF0000',zIndex:70,transform:`scale(${(0.6+0.4*ring)*(1-0.14*Math.sin(tap*Math.PI))})`,opacity:ring,boxShadow:'0 0 0 12px rgba(255,0,0,0.18)'}}/>:null}
   {tap>0?<div style={{position:'absolute',left:174-16,top:212-16,width:32,height:32,borderRadius:999,background:'#FF0000',zIndex:71,transform:`scale(${1+2.4*tap})`,opacity:1-tap}}/>:null}
   <Chip at={1.75} lt={lt}>Upar left  +</Chip>
  </>;
 } else if(si===2){
  overlay=<>
   <Chip at={0.25} until={1.85} lt={lt} bg="#111">Custom Feed</Chip>
   <Chip at={1.85} until={3.0} lt={lt} bg="#FF0000">📌 Pinned prompt</Chip>
   <Chip at={3.0} lt={lt} bg="#16A34A">Copy karo</Chip>
  </>;
 } else if(si===3){
  overlay=<>
   <Chip at={0.2} until={1.55} lt={lt}>Prompt paste</Chip>
   <Chip at={1.55} until={3.55} lt={lt} bg="#B45309">Your Topic → apna topic</Chip>
   <Chip at={3.55} lt={lt} bg="#FF0000">Search →</Chip>
  </>;
 } else if(si===4){
  const grow=ease((lt-2.6)/1.5);
  overlay=<>
   <div style={{position:'absolute',left:0,right:0,bottom:300,display:'flex',justifyContent:'center',alignItems:'flex-end',gap:70,zIndex:70}}>
    <div style={{textAlign:'center'}}><div style={{width:120,height:70,borderRadius:'18px 18px 0 0',background:'#6B7280',margin:'0 auto',transform:`scaleY(${pop((lt-1.9)/0.4)})`,transformOrigin:'bottom',boxShadow:'0 16px 36px rgba(0,0,0,0.25)'}}/><div style={{fontSize:36,fontWeight:800,color:'#FFF',marginTop:14,background:'rgba(0,0,0,0.65)',borderRadius:999,padding:'6px 18px'}}>subscribers</div></div>
    <div style={{textAlign:'center'}}><div style={{width:120,height:70+230*grow,borderRadius:'18px 18px 0 0',background:'linear-gradient(180deg,#FF4D4D,#D90000)',margin:'0 auto',boxShadow:'0 20px 44px rgba(217,0,0,0.4)'}}/><div style={{fontSize:36,fontWeight:800,color:'#FFF',marginTop:14,background:'rgba(0,0,0,0.65)',borderRadius:999,padding:'6px 18px'}}>views</div></div>
   </div>
   <Chip at={2.55} lt={lt} bg="#D90000" bottom={720} fontSize={72}>5–10x VIEWS</Chip>
  </>;
 } else if(si===5){
  overlay=<Chip at={1.35} lt={lt} bg="#7C3AED" fontSize={60}>Agla viral video 🚀</Chip>;
 } else {
  const follow=ease((lt-2.9)/0.4);
  overlay=<div style={{position:'absolute',left:SAFE,width:W,top:560,display:'flex',flexDirection:'column',alignItems:'center',gap:44,zIndex:70}}>
   <div style={{background:'#FFF',borderRadius:40,padding:'48px 64px',textAlign:'center',transform:`scale(${pop(lt/0.45)})`,boxShadow:'0 30px 70px rgba(0,0,0,0.3)'}}>
    <div style={{fontSize:46,fontWeight:700,color:'#555'}}>Comment mein likho</div>
    <div style={{fontFamily:FB,fontSize:170,lineHeight:1.05,color:'#FF0000'}}>PROMPT</div>
   </div>
   <div style={{background:'#111',color:'#FFF',borderRadius:999,padding:'24px 64px',fontSize:58,fontWeight:800,opacity:follow,transform:`scale(${pop((lt-2.9)/0.4)})`,boxShadow:'0 22px 50px rgba(0,0,0,0.35)'}}>Follow kar lo</div>
  </div>;
 }
 return <AbsoluteFill style={{background:BGS[si],overflow:'hidden',fontFamily:FF}}>
  <div style={{position:'absolute',left:130,top:24,width:820,height:1848,borderRadius:44,overflow:'hidden',boxShadow:'0 36px 90px rgba(0,0,0,0.28)',background:'#000'}}>
   <div style={{width:'100%',height:'100%',transform:clipTransform,opacity:dim}}>
    <OffthreadVideo src={staticFile('custom-feed-v2/user.mp4')} startFrom={Math.round(src*60)} playbackRate={rate} muted style={{width:'100%',height:'100%',objectFit:'cover'}}/>
   </div>
  </div>
  {overlay}
 </AbsoluteFill>;
};
export const CustomFeedV2:React.FC=()=>{
 const {fps,durationInFrames}=useVideoConfig();
 return <AbsoluteFill>
  {SENT_START.map((s,i)=>{
   const from=Math.round(s*fps);
   const to=i<6?Math.round(SENT_START[i+1]*fps):durationInFrames;
   return <Sequence key={i} from={from} durationInFrames={to-from}><Scene si={i}/></Sequence>;
  })}
  <CaptionBar/>
 </AbsoluteFill>;
};
