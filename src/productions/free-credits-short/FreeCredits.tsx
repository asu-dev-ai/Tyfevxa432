import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {WORDS, SENT_START, type Word} from './words';
import '../../fonts';
const FF='Inter, sans-serif'; const FB='"Bebas Neue", sans-serif';
const SAFE=64; const W=1080-SAFE*2;
const clamp01=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>1-Math.pow(1-clamp01(v),3);
type Tool={name:string;domain:string;color:string;icon:string;img?:string;big:string;unit:string;note:string;badge:string};
const TOOLS:Tool[]=[
 {name:'Pika',domain:'pika.art',color:'#FFD23C',icon:'pika_icon.png',big:'0',unit:'MONTHLY CREDITS',note:'Free plan, credit packs only',badge:'ZERO ✕'},
 {name:'Kling',domain:'klingai.com',color:'#8AB4F8',icon:'kling_icon.png',big:'DAILY',unit:'SIRF SUBSCRIBERS',note:'Daily free credits paid walon ko',badge:'PAID ONLY'},
 {name:'Hailuo',domain:'hailuoai.video',color:'#FF7AC8',icon:'hailuo_icon.png',img:'hailuo_official.jpg',big:'3 DIN',unit:'MEIN EXPIRE',note:'Welcome credits jaldi khatam',badge:'EXPIRE ⏳'},
];
const KEY=new Set(['free','video','credits','zero','pika','monthly','kling','daily','subscribers','hailuo','welcome','teen','expire','time','waste','check','tool','phasay']);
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
   {show.map((w:Word,i:number)=>{const gi=chunk+i;const isCur=gi===cur;const spoken=t>=w.start;const key=KEY.has(w.w.toLowerCase().replace(/[.,:;?]/g,''));
    return <span key={i} style={isCur?{background:'#FFF',color:'#0B0F19',fontWeight:800,borderRadius:10,padding:'3px 10px',margin:'0 3px'}:{color:key&&spoken?'#F5C518':spoken?'#F4F1E8':'rgba(244,241,232,0.4)',fontWeight:key&&spoken?800:600,margin:'0 3px'}}>{w.w}</span>;})}
  </div></div>;
};
const Card:React.FC<{tool:Tool;i:number}> =({tool,i})=>{
 const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const at=SENT_START[i+1]+0.1; const p=ease((t-at)/0.4); if(p<=0)return null;
 const active=t>=at&&t<(SENT_START[i+2]??99);
 const stamp=ease((t-at-0.9)/0.3);
 return <div style={{position:'absolute',left:SAFE,top:372+i*326,width:W,height:300,background:active?'rgba(28,16,16,0.98)':'rgba(12,12,22,0.94)',border:`4px solid ${active?'#FF5C5C':'rgba(255,255,255,0.22)'}`,borderRadius:30,boxShadow:active?'0 0 44px rgba(255,92,92,0.35)':'0 16px 40px rgba(0,0,0,0.55)',opacity:p,transform:`translateY(${(1-p)*44+Math.sin(t*2+i*2)*3}px) scale(${0.94+0.06*p})`,boxSizing:'border-box',display:'flex',overflow:'hidden'}}>
  <div style={{width:330,height:300,flex:'0 0 330px',position:'relative',overflow:'hidden',background:`linear-gradient(150deg,${tool.color}33,#0B0F19)`,display:'flex',alignItems:'center',justifyContent:'center'}}>
   {tool.img?<Img src={staticFile(`free-credits/${tool.img}`)} style={{width:'100%',height:'100%',objectFit:'cover'}}/>:
   <div style={{width:190,height:190,borderRadius:44,background:'#FFF',display:'flex',alignItems:'center',justifyContent:'center',padding:22,boxSizing:'border-box',transform:`rotate(${Math.sin(t*1.6+i)*3}deg)`}}><Img src={staticFile(`free-credits/${tool.icon}`)} style={{width:'100%',height:'100%',objectFit:'contain'}}/></div>}
   <div style={{position:'absolute',left:16,bottom:16,width:72,height:72,borderRadius:18,background:'#FFF',overflow:'hidden',display:'flex',alignItems:'center',justifyContent:'center',padding:6,boxSizing:'border-box'}}><Img src={staticFile(`free-credits/${tool.icon}`)} style={{width:'100%',height:'100%',objectFit:'contain'}}/></div>
  </div>
  <div style={{flex:1,minWidth:0,padding:'20px 24px',boxSizing:'border-box',position:'relative'}}>
   <div style={{display:'flex',alignItems:'center',gap:14}}>
    <div style={{width:48,height:48,flex:'0 0 48px',borderRadius:99,background:'#FF5C5C',color:'#FFF',fontWeight:900,fontSize:30,display:'flex',alignItems:'center',justifyContent:'center'}}>{i+1}</div>
    <div style={{fontFamily:FF,fontWeight:900,fontSize:48,color:'#FFF',whiteSpace:'nowrap'}}>{tool.name}</div>
   </div>
   <div style={{fontFamily:FF,fontWeight:800,fontSize:31,color:tool.color,marginTop:8,whiteSpace:'nowrap'}}>{tool.domain}</div>
   <div style={{fontFamily:FF,fontWeight:700,fontSize:26,color:'rgba(255,255,255,0.8)',marginTop:5,whiteSpace:'nowrap'}}>{tool.note}</div>
   <div style={{display:'flex',alignItems:'baseline',gap:14,marginTop:10}}>
    <div style={{fontFamily:FB,fontSize:72,lineHeight:0.95,color:'#FF5C5C'}}>{tool.big}</div>
    <div style={{fontFamily:FF,fontWeight:900,fontSize:21,letterSpacing:1.2,color:'#F5C518',whiteSpace:'nowrap'}}>{tool.unit}</div>
   </div>
   {stamp>0?<div style={{position:'absolute',right:18,bottom:16,border:'4px solid #FF5C5C',color:'#FF5C5C',fontWeight:900,fontSize:24,letterSpacing:1,padding:'5px 16px',borderRadius:12,opacity:stamp,transform:`rotate(-8deg) scale(${1.5-0.5*stamp})`,background:'rgba(20,5,5,0.75)',whiteSpace:'nowrap'}}>{tool.badge}</div>:null}
  </div>
 </div>;
};
export const FreeCredits:React.FC=()=>{
 const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const bgs=['linear-gradient(180deg,#2A0510,#0F0208)','linear-gradient(180deg,#241A05,#120C02)','linear-gradient(180deg,#0A1836,#040A18)','linear-gradient(180deg,#2A0518,#0F030A)','linear-gradient(180deg,#2A0A05,#120402)','linear-gradient(180deg,#0A2A1A,#04120A)'];
 const sentIdx=SENT_START.reduce((a,s,i)=>t>=s?i:a,0);
 const hookP=ease(t/0.4);
 const zeroP=ease((t-0.3)/0.5);
 const chip=(txt:string,at:number,color:string)=>{const p=ease((t-at)/0.35);if(p<=0)return null;
  return <div style={{background:'rgba(5,8,15,0.92)',border:`3px solid ${color}`,borderRadius:999,padding:'13px 28px',fontWeight:900,fontSize:33,color:'#FFF',opacity:p,transform:`scale(${0.86+0.14*p})`,whiteSpace:'nowrap',maxWidth:W,boxSizing:'border-box'}}>{txt}</div>;};
 return <AbsoluteFill style={{background:bgs[sentIdx],overflow:'hidden',fontFamily:FF}}>
  <div style={{position:'absolute',width:560,height:560,borderRadius:999,background:'radial-gradient(circle,rgba(255,92,92,0.2),transparent 65%)',left:260+Math.sin(t*0.9)*90,top:520+Math.cos(t*0.7)*140}}/>
  <div style={{position:'absolute',width:440,height:440,borderRadius:999,background:'radial-gradient(circle,rgba(245,197,24,0.15),transparent 65%)',left:430+Math.cos(t*0.8)*70,top:1120+Math.sin(t*0.6)*110}}/>
  {Array.from({length:60}).map((_,i)=><div key={i} style={{position:'absolute',left:SAFE+((i*137)%W),top:320+(((i*211)+t*(18+(i%5)*7))%1180),width:5,height:5,borderRadius:99,background:'rgba(255,255,255,0.16)'}}/>)}
  <div style={{position:'absolute',left:SAFE,top:56,width:W,textAlign:'center',opacity:hookP,transform:`scale(${0.92+0.08*hookP})`}}>
   <div style={{fontFamily:FB,fontSize:118,lineHeight:0.95,color:'#FFF',whiteSpace:'nowrap'}}>FREE? <span style={{color:'#FF5C5C'}}>0 CREDITS!</span></div>
   <div style={{fontFamily:FF,fontWeight:900,fontSize:36,letterSpacing:2,color:'#F5C518',marginTop:10,whiteSpace:'nowrap'}}>AI VIDEO TOOLS KA SACH</div>
  </div>
  {t<SENT_START[1]?<div style={{position:'absolute',top:372,left:SAFE,width:W,display:'flex',flexDirection:'column',alignItems:'center',gap:30}}>
   <div style={{width:640,height:430,borderRadius:32,background:'rgba(10,15,28,0.96)',border:'4px solid #FF5C5C',opacity:zeroP,transform:`translateY(${(1-zeroP)*50}px) scale(${0.92+0.08*zeroP})`,boxShadow:'0 24px 60px rgba(0,0,0,0.55)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:6,boxSizing:'border-box'}}>
    <div style={{fontWeight:900,fontSize:30,letterSpacing:3,color:'rgba(255,255,255,0.75)'}}>CREDITS BALANCE</div>
    <div style={{fontFamily:FB,fontSize:230,lineHeight:0.95,color:'#FF5C5C',transform:`scale(${1+Math.sin(t*5)*0.03})`}}>0</div>
    <div style={{fontWeight:900,fontSize:32,color:'#F5C518'}}>⚠️ VIDEO NAHI BANEGI</div>
   </div>
   <div style={{display:'flex',gap:18}}>{chip('🎁 FREE LIKHA THA',0.9,'#3ED97E')}{chip('✕ CREDITS ZERO',1.9,'#FF5C5C')}</div>
   <div style={{display:'flex',gap:24}}>{TOOLS.map((tool,i)=>{const p=ease((t-2.3-i*0.35)/0.35);if(p<=0)return null;
    return <div key={tool.name} style={{width:288,height:300,borderRadius:28,background:'rgba(10,15,28,0.95)',border:`3px solid ${tool.color}`,opacity:p,transform:`translateY(${(1-p)*50}px) scale(${0.9+0.1*p})`,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:12,padding:14,boxSizing:'border-box',overflow:'hidden'}}>
     <div style={{width:130,height:130,borderRadius:30,background:'#FFF',display:'flex',alignItems:'center',justifyContent:'center',padding:14,boxSizing:'border-box'}}><Img src={staticFile(`free-credits/${tool.icon}`)} style={{width:'100%',height:'100%',objectFit:'contain'}}/></div>
     <div style={{fontWeight:900,fontSize:32,color:'#FFF',whiteSpace:'nowrap'}}>{tool.name}</div>
     <div style={{fontWeight:800,fontSize:21,color:tool.color,whiteSpace:'nowrap'}}>{tool.domain}</div></div>;})}</div>
  </div>:null}
  {TOOLS.map((tool,i)=><Card key={tool.name} tool={tool} i={i}/>)}
  <div style={{position:'absolute',left:SAFE,top:1400,width:W,display:'flex',justifyContent:'center',gap:16}}>
   {t>=SENT_START[4]&&t<SENT_START[5]?<>{chip('⚠️ PEHLE CHECK KARO',SENT_START[4]+0.1,'#FF5C5C')}{chip('⏰ TIME BACHAO',SENT_START[4]+1.4,'#F5C518')}</>:null}
   {t>=SENT_START[5]?chip('TUM KIS TOOL PAR PHASAY? 👇',SENT_START[5]+0.1,'#3ED97E'):null}
  </div>
  <div style={{position:'absolute',left:SAFE,top:1512,width:W,display:'flex',justifyContent:'center',gap:18}}>
   {TOOLS.map((tool,i)=><div key={tool.name} style={{width:t>=SENT_START[i+1]?64:22,height:14,borderRadius:99,background:t>=SENT_START[i+1]?'#FF5C5C':'rgba(255,255,255,0.25)'}}/>)}
  </div>
  <div style={{position:'absolute',left:SAFE,top:1584,width:W,height:132,display:'flex',gap:18}}>
   {TOOLS.map((tool,i)=><div key={tool.name} style={{flex:1,borderRadius:22,background:'rgba(10,15,28,0.95)',border:`2px solid ${tool.color}66`,opacity:t>=SENT_START[i+1]?1:0.4,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:6,overflow:'hidden'}}>
    <div style={{width:58,height:58,borderRadius:14,background:'#FFF',display:'flex',alignItems:'center',justifyContent:'center',padding:6,boxSizing:'border-box'}}><Img src={staticFile(`free-credits/${tool.icon}`)} style={{width:'100%',height:'100%',objectFit:'contain'}}/></div>
    <div style={{color:'#FFF',fontWeight:800,fontSize:21,whiteSpace:'nowrap'}}>{tool.domain}</div>
   </div>)}
  </div>
  <CaptionBar/>
 </AbsoluteFill>;
};
