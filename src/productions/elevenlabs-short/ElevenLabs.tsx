import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {WORDS, SENT_START, type Word} from './words';
import '../../fonts';
const FF='Inter, sans-serif'; const FB='"Bebas Neue", sans-serif';
const SAFE=64; const W=1080-SAFE*2;
const clamp01=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>1-Math.pow(1-clamp01(v),3);
const KEY=new Set(['free','ai','voice','channel','ruko.','elevenlabs','10,000','credits','10','minute','commercial','license','nahi','personal','check','kahan']);
const CaptionBar:React.FC=()=>{
 const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const sent=WORDS.reduce<{n:number}|null>((a,w)=>(t>=w.start-0.1&&t<=w.end+0.3?{n:w.sent}:a),null);
 if(!sent)return null;
 const ws=WORDS.filter(w=>w.sent===sent.n);
 let cur=ws.findIndex(w=>t>=w.start&&t<w.end);
 if(cur<0){const sp=ws.map((w,i)=>t>=w.end?i:-1).filter(i=>i>=0);cur=sp.length?sp[sp.length-1]:0;}
 const chunk=Math.floor(cur/3)*3;const show=ws.slice(chunk,chunk+3);
 return <div style={{position:'absolute',left:SAFE,width:W,bottom:52,display:'flex',justifyContent:'center',zIndex:30}}>
  <div style={{background:'rgba(5,8,15,0.92)',borderRadius:999,padding:'14px 26px',fontSize:42,fontWeight:600,fontFamily:FF,color:'#F4F1E8',maxWidth:W,boxSizing:'border-box',textAlign:'center',whiteSpace:'nowrap',overflow:'hidden'}}>
   {show.map((w:Word,i:number)=>{const gi=chunk+i;const isCur=gi===cur;const spoken=t>=w.start;const key=KEY.has(w.w.toLowerCase());
    return <span key={i} style={isCur?{background:'#FFF',color:'#0B0F19',fontWeight:800,borderRadius:10,padding:'3px 10px',margin:'0 3px'}:{color:key&&spoken?'#F5C518':spoken?'#F4F1E8':'rgba(244,241,232,0.4)',fontWeight:key&&spoken?800:600,margin:'0 3px'}}>{w.w}</span>;})}
  </div></div>;
};
export const ElevenLabs:React.FC=()=>{
 const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const bgs=['linear-gradient(180deg,#101828,#05070D)','linear-gradient(180deg,#0A2A1A,#04120A)','linear-gradient(180deg,#2A0510,#0F0208)','linear-gradient(180deg,#241A05,#120C02)','linear-gradient(180deg,#0A1836,#040A18)'];
 const sentIdx=SENT_START.reduce((a,s,i)=>t>=s?i:a,0);
 const hookP=ease(t/0.4);
 const chip=(txt:string,at:number,color:string)=>{const p=ease((t-at)/0.35);if(p<=0)return null;
  return <div style={{background:'rgba(5,8,15,0.92)',border:`3px solid ${color}`,borderRadius:999,padding:'13px 28px',fontWeight:900,fontSize:33,color:'#FFF',opacity:p,transform:`scale(${0.86+0.14*p})`,whiteSpace:'nowrap',maxWidth:W,boxSizing:'border-box'}}>{txt}</div>;};
 const cover=(at:number,h:number)=>{const p=ease((t-at)/0.45);if(p<=0)return null;
  return <div style={{width:W,height:h,borderRadius:32,overflow:'hidden',border:'4px solid rgba(255,255,255,0.85)',opacity:p,transform:`translateY(${(1-p)*46}px) scale(${0.94+0.06*p})`,boxShadow:'0 24px 60px rgba(0,0,0,0.55)',boxSizing:'border-box',background:'#FFF'}}>
   <Img src={staticFile('elevenlabs/elevenlabs_official.png')} style={{width:'100%',height:'100%',objectFit:'cover'}}/></div>;};
 const counter=Math.round(10000*ease((t-SENT_START[1]-1.0)/1.6));
 const stampP=ease((t-SENT_START[2]-1.2)/0.3);
 return <AbsoluteFill style={{background:bgs[sentIdx],overflow:'hidden',fontFamily:FF}}>
  <div style={{position:'absolute',width:560,height:560,borderRadius:999,background:'radial-gradient(circle,rgba(255,255,255,0.14),transparent 65%)',left:260+Math.sin(t*0.9)*90,top:520+Math.cos(t*0.7)*140}}/>
  <div style={{position:'absolute',width:440,height:440,borderRadius:999,background:'radial-gradient(circle,rgba(245,197,24,0.15),transparent 65%)',left:430+Math.cos(t*0.8)*70,top:1120+Math.sin(t*0.6)*110}}/>
  {Array.from({length:60}).map((_,i)=><div key={i} style={{position:'absolute',left:SAFE+((i*137)%W),top:320+(((i*211)+t*(18+(i%5)*7))%1180),width:5,height:5,borderRadius:99,background:'rgba(255,255,255,0.16)'}}/>)}
  <div style={{position:'absolute',left:SAFE,top:56,width:W,textAlign:'center',opacity:hookP,transform:`scale(${0.92+0.08*hookP})`}}>
   <div style={{fontFamily:FB,fontSize:112,lineHeight:0.95,color:'#FFF',whiteSpace:'nowrap'}}>FREE AI VOICE? <span style={{color:'#FF5C5C'}}>RUKO!</span></div>
   <div style={{fontFamily:FF,fontWeight:900,fontSize:36,letterSpacing:2,color:'#F5C518',marginTop:10,whiteSpace:'nowrap'}}>ELEVENLABS KA SACH</div>
  </div>
  <div style={{position:'absolute',left:SAFE,top:360,width:W,display:'flex',flexDirection:'column',alignItems:'center',gap:34}}>
   {sentIdx===0?<>{cover(0.3,500)}
    <div style={{display:'flex',alignItems:'flex-end',gap:10,height:150}}>
     {Array.from({length:24}).map((_,i)=>{const p=ease((t-1.2-i*0.04)/0.3);const h=(34+Math.abs(Math.sin(t*4+i*0.9))*104)*p;
      return <div key={i} style={{width:22,height:h,borderRadius:99,background:i%4===0?'#F5C518':'#3ED97E'}}/>;})}
    </div>
    <div style={{display:'flex',gap:18}}>{chip('🎙️ CHANNEL PAR?',1.2,'#3ED97E')}{chip('✋ PEHLE RUKO',3.4,'#FF5C5C')}</div></>:null}
   {sentIdx===1?<>{cover(SENT_START[1]+0.1,430)}
    <div style={{width:W,borderRadius:32,background:'rgba(8,20,14,0.96)',border:'4px solid #3ED97E',padding:'28px 20px',boxSizing:'border-box',textAlign:'center'}}>
     <div style={{fontWeight:900,fontSize:30,letterSpacing:3,color:'rgba(255,255,255,0.8)'}}>HAR MAHINE FREE CREDITS</div>
     <div style={{fontFamily:FB,fontSize:190,lineHeight:0.95,color:'#3ED97E'}}>{counter.toLocaleString('en-US')}</div>
     <div style={{height:26,borderRadius:99,background:'rgba(255,255,255,0.15)',overflow:'hidden',margin:'10px 30px'}}>
      <div style={{height:'100%',width:`${counter/100}%`,background:'#F5C518',borderRadius:99}}/></div>
    </div>
    <div style={{display:'flex',gap:18}}>{chip('⏱️ TAKREEBAN 10 MINUTE VOICE',SENT_START[1]+3.2,'#F5C518')}</div></>:null}
   {sentIdx===2?<>
    <div style={{width:W,height:560,borderRadius:32,background:'rgba(28,8,12,0.97)',border:'4px solid #FF5C5C',boxSizing:'border-box',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:22,position:'relative',overflow:'hidden'}}>
     <div style={{width:150,height:150,borderRadius:36,background:'#FFF',display:'flex',alignItems:'center',justifyContent:'center',padding:18,boxSizing:'border-box'}}>
      <Img src={staticFile('elevenlabs/elevenlabs_icon.png')} style={{width:'100%',height:'100%',objectFit:'contain'}}/></div>
     <div style={{fontFamily:FB,fontSize:104,lineHeight:0.95,color:'#FFF',whiteSpace:'nowrap'}}>COMMERCIAL LICENSE</div>
     {stampP>0?<div style={{border:'6px solid #FF5C5C',color:'#FF5C5C',fontWeight:900,fontSize:64,letterSpacing:2,padding:'8px 34px',borderRadius:18,opacity:stampP,transform:`rotate(-7deg) scale(${1.5-0.5*stampP})`,background:'rgba(20,5,5,0.8)',whiteSpace:'nowrap'}}>❌ NAHI HAI</div>:null}
    </div>
    <div style={{display:'flex',gap:18}}>{chip('👤 SIRF PERSONAL USE',SENT_START[2]+2.6,'#F5C518')}</div></>:null}
   {sentIdx===3?<>
    <div style={{width:W,borderRadius:32,background:'rgba(24,18,5,0.97)',border:'4px solid #F5C518',padding:'34px 44px',boxSizing:'border-box'}}>
     <div style={{fontFamily:FB,fontSize:92,lineHeight:0.95,color:'#FFF',textAlign:'center',whiteSpace:'nowrap'}}>PEHLE CHECK KARO</div>
     {['PLAN CHECK','LICENSE CHECK','PHIR VOICE LO'].map((x,i)=>{const p=ease((t-SENT_START[3]-1.0-i*1.0)/0.35);
      return <div key={x} style={{display:'flex',alignItems:'center',gap:22,marginTop:34,opacity:0.25+0.75*p,transform:`translateX(${(1-p)*40}px)`}}>
       <div style={{width:76,height:76,flex:'0 0 76px',borderRadius:22,background:p>0.5?'#3ED97E':'rgba(255,255,255,0.15)',color:'#04120A',fontWeight:900,fontSize:44,display:'flex',alignItems:'center',justifyContent:'center'}}>{p>0.5?'✓':i+1}</div>
       <div style={{fontWeight:900,fontSize:46,color:'#FFF',whiteSpace:'nowrap'}}>{x}</div></div>;})}
    </div>
    <div style={{display:'flex',gap:18}}>{chip('🎙️ CHANNEL KE LIYE',SENT_START[3]+0.4,'#3ED97E')}</div></>:null}
   {sentIdx===4?<>{cover(SENT_START[4]+0.1,500)}
    <div style={{fontFamily:FB,fontSize:96,lineHeight:1.0,color:'#FFF',textAlign:'center',width:W}}>TUM VOICE<br/><span style={{color:'#F5C518'}}>KAHAN SE LETE HO?</span></div>
    <div style={{display:'flex',gap:18}}>{chip('💬 COMMENT KARO 👇',SENT_START[4]+0.6,'#3ED97E')}</div></>:null}
  </div>
  <div style={{position:'absolute',left:SAFE,top:1260,width:W,height:190,borderRadius:28,background:'rgba(10,15,28,0.9)',border:'2px solid rgba(255,255,255,0.22)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:16,boxSizing:'border-box',overflow:'hidden'}}>
   <div style={{display:'flex',alignItems:'center',gap:9,height:92}}>
    {Array.from({length:30}).map((_,i)=><div key={i} style={{width:18,height:22+Math.abs(Math.sin(t*4.5+i*0.85))*68,borderRadius:99,background:i%5===0?'#F5C518':'#3ED97E'}}/>)}
   </div>
   <div style={{fontWeight:900,fontSize:30,letterSpacing:2,color:'#FFF'}}>elevenlabs.io</div>
  </div>
  <div style={{position:'absolute',left:SAFE,top:1584,width:W,height:132,display:'flex',gap:18}}>
   {['FREE PLAN','10,000 CREDITS','LICENSE?','CHECK','COMMENT'].map((x,i)=><div key={x} style={{flex:1,borderRadius:22,background:'rgba(10,15,28,0.95)',border:`2px solid ${sentIdx===i?'#F5C518':'rgba(255,255,255,0.25)'}`,opacity:sentIdx>=i?1:0.45,display:'flex',alignItems:'center',justifyContent:'center',overflow:'hidden',padding:'0 6px',boxSizing:'border-box'}}>
    <div style={{color:'#FFF',fontWeight:800,fontSize:20,textAlign:'center'}}>{x}</div></div>)}
  </div>
  <CaptionBar/>
 </AbsoluteFill>;
};
