import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {WORDS, SENT_START, type Word} from './words';
import '../../fonts';
const FF='Inter, sans-serif'; const FB='"Bebas Neue", sans-serif';
const SAFE=64; const W=1080-SAFE*2;
const clamp01=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>1-Math.pow(1-clamp01(v),3);
const pop=(v:number)=>{const p=clamp01(v);return Math.max(0.01,1+2.2*Math.pow(p-1,3)+1.2*Math.pow(p-1,2));};
const KEY=new Set(['viral','youtube','plus','custom','feed','prompt','find','outlier','niche','50k','5','10','views','6','topic','angle','copy','comment']);
const CaptionBar:React.FC=()=>{
 const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const sent=WORDS.reduce<{n:number}|null>((a,w)=>(t>=w.start-0.1&&t<=w.end+0.35?{n:w.sent}:a),null);
 if(!sent)return null;
 const ws=WORDS.filter(w=>w.sent===sent.n);
 let cur=ws.findIndex(w=>t>=w.start&&t<w.end);
 if(cur<0){const sp=ws.map((w,i)=>t>=w.end?i:-1).filter(i=>i>=0);cur=sp.length?sp[sp.length-1]:0;}
 const chunk=Math.floor(cur/3)*3;const show=ws.slice(chunk,chunk+3);
 return <div style={{position:'absolute',left:SAFE,width:W,bottom:56,display:'flex',justifyContent:'center',zIndex:60}}>
  <div style={{background:'rgba(10,10,14,0.94)',borderRadius:999,padding:'15px 30px',fontSize:46,fontWeight:600,fontFamily:FF,color:'#FFF',maxWidth:W,boxSizing:'border-box',textAlign:'center',whiteSpace:'nowrap'}}>
   {show.map((w:Word,i:number)=>{const gi=chunk+i;const isCur=gi===cur;const spoken=t>=w.start;const key=KEY.has(w.w.toLowerCase().replace(/[?,.]/g,''));
    return <span key={i} style={isCur?{background:'#FFF',color:'#0B0F19',fontWeight:800,borderRadius:10,padding:'3px 10px',margin:'0 3px'}:{color:key&&spoken?'#FFD60A':spoken?'#FFF':'rgba(255,255,255,0.42)',fontWeight:key&&spoken?800:600,margin:'0 3px'}}>{w.w}</span>;})}
  </div></div>;
};
const Play:React.FC<{s:number}>=({s})=>(
 <div style={{width:s,height:s*0.72,borderRadius:s*0.22,background:'#FF0000',display:'flex',alignItems:'center',justifyContent:'center',boxShadow:'0 24px 60px rgba(255,0,0,0.28)',flexShrink:0}}>
  <div style={{width:0,height:0,borderTop:`${s*0.18}px solid transparent`,borderBottom:`${s*0.18}px solid transparent`,borderLeft:`${s*0.3}px solid #FFF`,marginLeft:s*0.07}}/>
 </div>);
const Center:React.FC<{children:React.ReactNode}>=({children})=>(
 <div style={{position:'absolute',left:SAFE,width:W,top:0,height:1720,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center'}}>{children}</div>);
const BGS=['linear-gradient(180deg,#FFF7F7,#FFE9E9)','linear-gradient(180deg,#F7FAFF,#E3EEFF)','linear-gradient(180deg,#FFFFFF,#F1F1F4)','linear-gradient(180deg,#FFFBEF,#FFF0C2)','linear-gradient(180deg,#F2FFF6,#D9F7E3)','linear-gradient(180deg,#FAF5FF,#EADFFF)','linear-gradient(180deg,#FFF7F7,#FFE9E9)'];
export const CustomFeed:React.FC=()=>{
 const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const si=SENT_START.reduce((a,s,i)=>t>=s?i:a,0);
 const lt=t-SENT_START[si];
 const bob=Math.sin(t*1.6)*8;
 let scene:React.ReactNode=null;
 if(si===0){
  const cross=ease((lt-1.15)/0.35);
  scene=<Center>
   <div style={{transform:`scale(${pop(lt/0.5)}) translateY(${bob}px)`,position:'relative'}}>
    <Play s={430}/>
    <div style={{position:'absolute',right:-70,top:-110,fontFamily:FB,fontSize:220,color:'#111',transform:`scale(${pop((lt-0.45)/0.4)}) rotate(8deg)`}}>?</div>
    {cross>0?<div style={{position:'absolute',left:-40,right:-40,top:'46%',height:26,borderRadius:13,background:'#111',transform:`rotate(-14deg) scaleX(${cross})`,transformOrigin:'left center'}}/>:null}
   </div>
  </Center>;
 } else if(si===1){
  const tap=ease((lt-1.0)/0.3); const card=ease((lt-1.9)/0.5);
  scene=<Center>
   <div style={{width:300,height:300,borderRadius:999,background:'#111',color:'#FFF',display:'flex',alignItems:'center',justifyContent:'center',fontSize:230,fontWeight:300,lineHeight:1,transform:`scale(${pop(lt/0.5)*(1-0.12*Math.sin(tap*Math.PI))})`,boxShadow:'0 30px 70px rgba(0,0,0,0.22)'}}>+</div>
   <div style={{marginTop:64,background:'#FFF',border:'3px solid #E5E7EB',borderRadius:28,padding:'26px 44px',fontSize:54,fontWeight:800,color:'#111',opacity:card,transform:`translateY(${(1-card)*50}px)`,boxShadow:'0 18px 44px rgba(0,0,0,0.08)'}}>Add a custom feed</div>
  </Center>;
 } else if(si===2){
  const full='Find outlier [Your Niche] videos';
  const n=Math.floor(clamp01((lt-1.15)/2.2)*full.length);
  scene=<Center>
   <div style={{width:W-40,background:'#FFF',border:'4px solid #111',borderRadius:36,padding:'52px 48px',boxSizing:'border-box',transform:`scale(${pop(lt/0.45)})`,boxShadow:'0 26px 60px rgba(0,0,0,0.10)'}}>
    <div style={{fontSize:74,fontWeight:700,color:'#111',lineHeight:1.35,minHeight:250}}>{full.slice(0,n)}<span style={{color:'#FF0000'}}>{Math.floor(t*2)%2===0?'|':' '}</span></div>
    <div style={{display:'flex',justifyContent:'flex-end'}}><div style={{width:84,height:84,borderRadius:999,background:'#FF0000',color:'#FFF',display:'flex',alignItems:'center',justifyContent:'center',fontSize:48,transform:`scale(${pop((lt-3.5)/0.35)})`}}>→</div></div>
   </div>
  </Center>;
 } else if(si===3){
  const items=[{big:'< 50K',small:'channel'},{big:'5–10x',small:'views'},{big:'6 months',small:'last'}];
  const idx=lt<1.7?0:lt<3.3?1:2; const it=items[idx];
  const at=[0,1.7,3.3][idx];
  scene=<Center>
   <div key={idx} style={{textAlign:'center',transform:`scale(${pop((lt-at)/0.45)*(1+0.025*Math.sin(t*2.2))}) translateY(${bob}px)`}}>
    <div style={{fontFamily:FB,fontSize:300,lineHeight:0.95,color:'#111'}}>{it.big}</div>
    <div style={{fontSize:64,fontWeight:800,color:'#B45309',marginTop:10}}>{it.small}</div>
   </div>
  </Center>;
 } else if(si===4){
  const grow=ease((lt-1.2)/1.4);
  scene=<Center>
   <div style={{display:'flex',alignItems:'flex-end',gap:110,height:760,transform:`translateY(${bob*0.6}px)`}}>
    <div style={{textAlign:'center'}}>
     <div style={{width:210,height:170,borderRadius:'26px 26px 0 0',background:'#C7CDD6',margin:'0 auto',transform:`scaleY(${pop(lt/0.5)})`,transformOrigin:'bottom'}}/>
     <div style={{fontSize:46,fontWeight:800,color:'#555',marginTop:24}}>channel</div>
    </div>
    <div style={{textAlign:'center'}}>
     <div style={{width:210,height:170+520*grow,borderRadius:'26px 26px 0 0',background:'linear-gradient(180deg,#FF4D4D,#D90000)',margin:'0 auto',boxShadow:'0 24px 50px rgba(217,0,0,0.25)'}}/>
     <div style={{fontSize:46,fontWeight:800,color:'#D90000',marginTop:24}}>views</div>
    </div>
   </div>
  </Center>;
 } else if(si===5){
  const arrow=ease((lt-1.2)/0.6); const no=ease((lt-2.35)/0.35);
  scene=<Center>
   <div style={{display:'flex',alignItems:'center',gap:36}}>
    <div style={{background:'#FFF',border:'4px solid #DDD6FE',borderRadius:30,padding:'44px 40px',fontSize:58,fontWeight:800,color:'#111',transform:`scale(${pop(lt/0.45)})`}}>Topic</div>
    <div style={{fontSize:96,color:'#7C3AED',opacity:arrow,transform:`translateX(${(1-arrow)*-30}px)`}}>→</div>
    <div style={{background:'#7C3AED',borderRadius:30,padding:'44px 40px',fontSize:58,fontWeight:800,color:'#FFF',transform:`scale(${pop((lt-1.7)/0.45)})`,boxShadow:'0 24px 50px rgba(124,58,237,0.3)'}}>Your angle</div>
   </div>
   <div style={{marginTop:70,fontSize:56,fontWeight:800,color:'#D90000',opacity:no,transform:`scale(${pop((lt-2.35)/0.35)})`}}>Copy ❌</div>
  </Center>;
 } else {
  scene=<Center>
   <div style={{background:'#FFF',border:'4px solid #E5E7EB',borderRadius:44,padding:'56px 60px',transform:`scale(${pop(lt/0.5)}) translateY(${bob}px)`,boxShadow:'0 26px 60px rgba(0,0,0,0.10)',textAlign:'center'}}>
    <div style={{fontFamily:FB,fontSize:190,lineHeight:1,color:'#FF0000'}}>?</div>
    <div style={{fontSize:58,fontWeight:800,color:'#111',marginTop:8}}>Your niche?</div>
   </div>
  </Center>;
 }
 return <AbsoluteFill style={{background:BGS[si],overflow:'hidden',fontFamily:FF}}>
  {scene}
  <CaptionBar/>
 </AbsoluteFill>;
};
