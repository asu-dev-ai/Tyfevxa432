import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {WORDS, SENT_START, type Word} from './words';
import '../../fonts';
const FF='Inter, sans-serif'; const FB='"Bebas Neue", sans-serif';
const SAFE=64; const W=1080-SAFE*2;
const clamp01=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>1-Math.pow(1-clamp01(v),3);
const KEY=new Set(['ai','video','setting','channel','risk','real','yes','lazmi','youtube','remove','partner','program','views','earning','nahi','on']);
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
   {show.map((w:Word,i:number)=>{const gi=chunk+i;const isCur=gi===cur;const spoken=t>=w.start;const key=KEY.has(w.w.toLowerCase().replace(/[?,.]/g,''));
    return <span key={i} style={isCur?{background:'#FFF',color:'#0B0F19',fontWeight:800,borderRadius:10,padding:'3px 10px',margin:'0 3px'}:{color:key&&spoken?'#F5C518':spoken?'#F4F1E8':'rgba(244,241,232,0.4)',fontWeight:key&&spoken?800:600,margin:'0 3px'}}>{w.w}</span>;})}
  </div></div>;
};
export const YoutubeAiSetting:React.FC=()=>{
 const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const bgs=['linear-gradient(180deg,#1A0505,#070202)','linear-gradient(180deg,#0A1836,#040A18)','linear-gradient(180deg,#2A0510,#0F0208)','linear-gradient(180deg,#0A2A1A,#04120A)','linear-gradient(180deg,#241A05,#120C02)'];
 const sentIdx=SENT_START.reduce((a,s,i)=>t>=s?i:a,0);
 const hookP=ease(t/0.4);
 const chip=(txt:string,at:number,color:string)=>{const p=ease((t-at)/0.35);if(p<=0)return null;
  return <div style={{background:'rgba(5,8,15,0.92)',border:`3px solid ${color}`,borderRadius:999,padding:'13px 26px',fontWeight:900,fontSize:32,color:'#FFF',opacity:p,transform:`scale(${0.86+0.14*p})`,whiteSpace:'nowrap',maxWidth:W,boxSizing:'border-box'}}>{txt}</div>;};
 const cover=(at:number,h:number)=>{const p=ease((t-at)/0.45);if(p<=0)return null;
  return <div style={{width:W,height:h,borderRadius:32,overflow:'hidden',border:'4px solid rgba(255,255,255,0.85)',opacity:p,transform:`translateY(${(1-p)*46}px) scale(${0.94+0.06*p})`,boxShadow:'0 24px 60px rgba(0,0,0,0.55)',boxSizing:'border-box',background:'#FFF',padding:14}}>
   <Img src={staticFile('youtube-ai-setting/youtube_ai_use_official.png')} style={{width:'100%',height:'100%',objectFit:'contain'}}/></div>;};
 const stamp=(txt:string,at:number,color:string)=>{const p=ease((t-at)/0.3);if(p<=0)return null;
  return <div style={{border:`6px solid ${color}`,color,fontWeight:900,fontSize:47,letterSpacing:1,padding:'6px 30px',borderRadius:18,opacity:p,transform:`rotate(-6deg) scale(${1.5-0.5*p})`,background:'rgba(10,5,5,0.85)',whiteSpace:'nowrap'}}>{txt}</div>;};
 const yesAt=SENT_START[1]+3.4; const yesP=ease((t-yesAt)/0.35);
 const cursorP=ease((t-yesAt+0.55)/0.55);
 const barP=ease((t-SENT_START[3]-0.8)/1.4);
 return <AbsoluteFill style={{background:bgs[sentIdx],overflow:'hidden',fontFamily:FF}}>
  <div style={{position:'absolute',width:560,height:560,borderRadius:999,background:'radial-gradient(circle,rgba(255,60,60,0.16),transparent 65%)',left:260+Math.sin(t*0.9)*90,top:520+Math.cos(t*0.7)*140}}/>
  <div style={{position:'absolute',width:440,height:440,borderRadius:999,background:'radial-gradient(circle,rgba(245,197,24,0.15),transparent 65%)',left:430+Math.cos(t*0.8)*70,top:1120+Math.sin(t*0.6)*110}}/>
  {Array.from({length:60}).map((_,i)=><div key={i} style={{position:'absolute',left:SAFE+((i*137)%W),top:320+(((i*211)+t*(18+(i%5)*7))%1180),width:5,height:5,borderRadius:99,background:'rgba(255,255,255,0.16)'}}/>)}
  <div style={{position:'absolute',left:SAFE,top:52,width:W,textAlign:'center',opacity:hookP,transform:`scale(${0.92+0.08*hookP})`}}>
   <div style={{fontFamily:FB,fontSize:108,lineHeight:0.95,color:'#FFF',whiteSpace:'nowrap'}}>AI VIDEO UPLOAD? <span style={{color:'#FF3B30'}}>RISK!</span></div>
   <div style={{fontFamily:FF,fontWeight:900,fontSize:35,letterSpacing:2,color:'#F5C518',marginTop:10,whiteSpace:'nowrap'}}>EK SETTING MISS = CHANNEL RISK</div>
  </div>
  <div style={{position:'absolute',left:SAFE,top:340,width:W,display:'flex',flexDirection:'column',alignItems:'center',gap:32}}>
   {sentIdx===0?<>{cover(0.3,620)}
    <div style={{display:'flex',alignItems:'flex-end',gap:10,height:120}}>
     {Array.from({length:24}).map((_,i)=>{const p=ease((t-1.4-i*0.04)/0.3);const h=(30+Math.abs(Math.sin(t*4+i*0.9))*86)*p;
      return <div key={i} style={{width:22,height:h,borderRadius:99,background:i%4===0?'#F5C518':'#FF3B30'}}/>;})}
    </div>
    <div style={{display:'flex',gap:16}}>{chip('⬆️ UPLOAD KAR RAHE HO?',1.2,'#3ED97E')}{chip('⚠️ CHANNEL RISK!',3.2,'#FF3B30')}</div></>:null}
   {sentIdx===1?<>{cover(SENT_START[1]+0.1,400)}
    <div style={{width:W,borderRadius:32,background:'rgba(6,12,28,0.97)',border:'4px solid #4DA3FF',padding:'26px 44px',boxSizing:'border-box',position:'relative'}}>
     <div style={{fontWeight:900,fontSize:30,letterSpacing:3,color:'rgba(255,255,255,0.8)',textAlign:'center'}}>UPLOAD PAR · AI USE</div>
     <div style={{display:'flex',gap:22,marginTop:24,justifyContent:'center'}}>
      <div style={{flex:1,borderRadius:24,border:`5px solid ${yesP>0.5?'#3ED97E':'rgba(255,255,255,0.35)'}`,background:yesP>0.5?'rgba(20,80,45,0.9)':'rgba(255,255,255,0.06)',padding:'20px 0',textAlign:'center',position:'relative'}}>
       <div style={{fontFamily:FB,fontSize:84,lineHeight:1,color:'#FFF'}}>{yesP>0.5?'● YES':'○ YES'}</div>
       {cursorP>0?<div style={{position:'absolute',right:26,bottom:8,fontSize:52,opacity:cursorP,transform:`translate(${(1-cursorP)*120}px,${(1-cursorP)*70}px)`}}>👆</div>:null}
      </div>
      <div style={{flex:1,borderRadius:24,border:'5px solid rgba(255,255,255,0.2)',background:'rgba(255,255,255,0.04)',padding:'20px 0',textAlign:'center',opacity:0.55}}>
       <div style={{fontFamily:FB,fontSize:84,lineHeight:1,color:'#FFF'}}>○ NO</div>
      </div>
     </div>
     <div style={{fontWeight:900,fontSize:34,color:'#F5C518',textAlign:'center',marginTop:22,whiteSpace:'nowrap'}}>REAL LAGTA HAI? YES LAZMI HAI</div>
    </div>
    <div style={{display:'flex',gap:16}}>{chip('🎬 AI SCENE = BILKUL REAL?',SENT_START[1]+0.7,'#F5C518')}</div></>:null}
   {sentIdx===2?<>
    <div style={{width:W,height:620,borderRadius:32,background:'rgba(28,8,12,0.97)',border:'4px solid #FF3B30',boxSizing:'border-box',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:30,overflow:'hidden',padding:'0 30px'}}>
     <div style={{fontFamily:FB,fontSize:96,lineHeight:0.95,color:'#FFF',textAlign:'center'}}>BAAR BAAR<br/>CHHUPAYA TO?</div>
     {stamp('❌ VIDEO REMOVE',SENT_START[2]+1.6,'#FF5C5C')}
     {stamp('❌ PARTNER PROGRAM SE BAHAR',SENT_START[2]+3.4,'#F5C518')}
    </div>
    <div style={{display:'flex',gap:16}}>{chip('⚠️ YOUTUBE ACTION LE SAKTA HAI',SENT_START[2]+0.5,'#FF3B30')}</div></>:null}
   {sentIdx===3?<>
    <div style={{width:W,borderRadius:32,background:'rgba(8,24,16,0.97)',border:'4px solid #3ED97E',padding:'32px 44px',boxSizing:'border-box'}}>
     <div style={{fontFamily:FB,fontSize:104,lineHeight:0.95,color:'#FFF',textAlign:'center',whiteSpace:'nowrap'}}>YES = <span style={{color:'#3ED97E'}}>SAFE ✓</span></div>
     {[['👀 VIEWS',barP],['💰 EARNING',ease((t-SENT_START[3]-1.5)/1.4)]].map(([label,p]:any,i:number)=>
      <div key={i} style={{marginTop:36}}>
       <div style={{display:'flex',justifyContent:'space-between',fontWeight:900,fontSize:38,color:'#FFF'}}><span>{label}</span><span style={{color:'#3ED97E'}}>NAHI RUKTI ✓</span></div>
       <div style={{height:34,borderRadius:99,background:'rgba(255,255,255,0.15)',overflow:'hidden',marginTop:12}}>
        <div style={{height:'100%',width:`${18+82*p}%`,background:i===0?'#3ED97E':'#F5C518',borderRadius:99}}/></div>
      </div>)}
    </div>
    <div style={{display:'flex',gap:16}}>{chip('✅ YES KARO, BEFIKAR RAHO',SENT_START[3]+0.4,'#3ED97E')}</div>
    <div style={{display:'flex',alignItems:'flex-end',gap:10,height:150}}>
     {Array.from({length:24}).map((_,i)=>{const p=ease((t-SENT_START[3]-0.6-i*0.04)/0.3);const h=(34+Math.abs(Math.sin(t*4+i*0.9))*112)*p;
      return <div key={i} style={{width:22,height:h,borderRadius:99,background:i%4===0?'#F5C518':'#3ED97E'}}/>;})}
    </div></>:null}
   {sentIdx===4?<>{cover(SENT_START[4]+0.1,560)}
    <div style={{fontFamily:FB,fontSize:92,lineHeight:1.0,color:'#FFF',textAlign:'center',width:W}}>TUM YE SETTING<br/><span style={{color:'#F5C518'}}>ON KARTE HO?</span></div>
    <div style={{display:'flex',gap:16}}>{chip('💬 COMMENT KARO 👇',SENT_START[4]+0.6,'#3ED97E')}</div></>:null}
  </div>
  <div style={{position:'absolute',left:SAFE,top:1260,width:W,height:190,borderRadius:28,background:'rgba(10,15,28,0.9)',border:'2px solid rgba(255,255,255,0.22)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:16,boxSizing:'border-box',overflow:'hidden'}}>
   <div style={{display:'flex',alignItems:'center',gap:14}}>
    <div style={{width:92,height:64,borderRadius:18,background:'#FF0000',display:'flex',alignItems:'center',justifyContent:'center'}}>
     <div style={{width:0,height:0,borderTop:'16px solid transparent',borderBottom:'16px solid transparent',borderLeft:'26px solid #FFF',marginLeft:6}}/></div>
    <div style={{fontWeight:900,fontSize:36,color:'#FFF',whiteSpace:'nowrap'}}>Studio › Attributes › AI use › <span style={{color:'#3ED97E'}}>Yes</span></div>
   </div>
   <div style={{display:'flex',alignItems:'center',gap:9,height:56}}>
    {Array.from({length:30}).map((_,i)=><div key={i} style={{width:18,height:16+Math.abs(Math.sin(t*4.5+i*0.85))*40,borderRadius:99,background:i%5===0?'#F5C518':'#FF3B30'}}/>)}
   </div>
  </div>
  <div style={{position:'absolute',left:SAFE,top:1584,width:W,height:132,display:'flex',gap:18}}>
   {['UPLOAD','AI USE = YES','RISK','SAFE ✓','COMMENT'].map((x,i)=><div key={x} style={{flex:1,borderRadius:22,background:'rgba(10,15,28,0.95)',border:`2px solid ${sentIdx===i?'#F5C518':'rgba(255,255,255,0.25)'}`,opacity:sentIdx>=i?1:0.45,display:'flex',alignItems:'center',justifyContent:'center',overflow:'hidden',padding:'0 6px',boxSizing:'border-box'}}>
    <div style={{color:'#FFF',fontWeight:800,fontSize:20,textAlign:'center'}}>{x}</div></div>)}
  </div>
  <CaptionBar/>
 </AbsoluteFill>;
};
