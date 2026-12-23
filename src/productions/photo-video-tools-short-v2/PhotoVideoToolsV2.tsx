import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {WORDS, SENT_START, type Word} from './words';
import '../../fonts';
const FF='Inter, sans-serif'; const FB='"Bebas Neue", sans-serif';
const SAFE=64; const W=1080-SAFE*2;
const clamp01=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>1-Math.pow(1-clamp01(v),3);
type Tool={name:string;domain:string;color:string;img:string;icon:string;credits:number;unit:string;note:string};
const TOOLS:Tool[]=[
 {name:'Krea',domain:'krea.ai',color:'#3ED97E',img:'krea_official.jpg',icon:'krea_icon128.png',credits:100,unit:'UNITS / ROZ',note:'Photo → Video'},
 {name:'Google Flow',domain:'labs.google/flow',color:'#8AB4F8',img:'flow_official.png',icon:'flow_icon512.png',credits:50,unit:'CREDITS / ROZ',note:'Takreeban 5 clips'},
 {name:'PixVerse',domain:'pixverse.ai',color:'#FF7AC8',img:'pixverse_official.jpg',icon:'pixverse_favicon.png',credits:30,unit:'CREDITS / ROZ',note:'Photo → Video'},
];
const KEY=new Set(['photo','video','paise','3','tools','roz','free','credits','krea','100','units','google','flow','50','5','clips','pixverse','30','upload','motion','tayyar','links','comments','pin','comment']);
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
 const at=SENT_START[i+2]+0.1; const p=ease((t-at)/0.4); if(p<=0)return null;
 const active=t>=at&&t<SENT_START[i+3];
 const scale=0.94+0.06*p;
 const count=Math.round(tool.credits*ease((t-at-0.25)/0.85));
 return <div style={{position:'absolute',left:SAFE,top:372+i*326,width:W,height:300,background:active?'rgba(16,24,44,0.98)':'rgba(10,15,28,0.94)',border:`4px solid ${active?tool.color:'rgba(255,255,255,0.22)'}`,borderRadius:30,boxShadow:active?`0 0 44px ${tool.color}55`:'0 16px 40px rgba(0,0,0,0.55)',opacity:p,transform:`translateY(${(1-p)*44+Math.sin(t*2+i*2)*3}px) scale(${scale})`,boxSizing:'border-box',display:'flex',overflow:'hidden'}}>
  <div style={{width:330,height:300,flex:'0 0 330px',position:'relative',overflow:'hidden'}}>
   <Img src={staticFile(`photo-video-tools-v2/${tool.img}`)} style={{width:'100%',height:'100%',objectFit:'cover'}}/>
   <div style={{position:'absolute',left:16,bottom:16,width:72,height:72,borderRadius:18,background:'#FFF',overflow:'hidden',display:'flex',alignItems:'center',justifyContent:'center',padding:6,boxSizing:'border-box'}}><Img src={staticFile(`photo-video-tools-v2/${tool.icon}`)} style={{width:'100%',height:'100%',objectFit:'contain'}}/></div>
  </div>
  <div style={{flex:1,minWidth:0,padding:'20px 24px',boxSizing:'border-box'}}>
   <div style={{display:'flex',alignItems:'center',gap:14}}>
    <div style={{width:48,height:48,flex:'0 0 48px',borderRadius:99,background:tool.color,color:'#0B0F19',fontWeight:900,fontSize:30,display:'flex',alignItems:'center',justifyContent:'center'}}>{i+1}</div>
    <div style={{fontFamily:FF,fontWeight:900,fontSize:48,color:'#FFF',whiteSpace:'nowrap'}}>{tool.name}</div>
   </div>
   <div style={{fontFamily:FF,fontWeight:800,fontSize:31,color:tool.color,marginTop:8,whiteSpace:'nowrap'}}>{tool.domain}</div>
   <div style={{fontFamily:FF,fontWeight:700,fontSize:27,color:'rgba(255,255,255,0.78)',marginTop:5,whiteSpace:'nowrap'}}>{tool.note}</div>
   <div style={{display:'flex',alignItems:'baseline',gap:14,marginTop:10}}>
    <div style={{fontFamily:FB,fontSize:70,lineHeight:0.95,color:'#F5C518'}}>{count}</div>
    <div>
     <div style={{fontFamily:FF,fontWeight:900,fontSize:21,letterSpacing:1.5,color:'#3ED97E',whiteSpace:'nowrap'}}>{tool.unit}</div>
     <div style={{fontFamily:FF,fontWeight:900,fontSize:21,letterSpacing:2,color:'#FFF',marginTop:6,background:'rgba(62,217,126,0.22)',borderRadius:999,padding:'4px 14px',textAlign:'center'}}>FREE ✓</div>
    </div>
   </div>
  </div>
 </div>;
};
export const PhotoVideoToolsV2:React.FC=()=>{
 const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const bgs=['linear-gradient(180deg,#160B2E,#07030F)','linear-gradient(180deg,#04252B,#030D18)','linear-gradient(180deg,#0A2A1A,#04120A)','linear-gradient(180deg,#0A1836,#040A18)','linear-gradient(180deg,#2A0518,#0F030A)','linear-gradient(180deg,#241A05,#120C02)','linear-gradient(180deg,#1E0A33,#08030F)','linear-gradient(180deg,#0A2A1A,#04120A)'];
 const sentIdx=SENT_START.reduce((a,s,i)=>t>=s?i:a,0);
 const hookP=ease(t/0.4);
 const photoP=ease((t-0.1)/0.5); const playP=ease((t-0.75)/0.5);
 const chip=(txt:string,at:number,color:string)=>{const p=ease((t-at)/0.35);if(p<=0)return null;
  return <div style={{background:'rgba(5,8,15,0.92)',border:`3px solid ${color}`,borderRadius:999,padding:'13px 28px',fontWeight:900,fontSize:33,color:'#FFF',opacity:p,transform:`scale(${0.86+0.14*p})`,whiteSpace:'nowrap',maxWidth:W,boxSizing:'border-box'}}>{txt}</div>;};
 return <AbsoluteFill style={{background:bgs[sentIdx],overflow:'hidden',fontFamily:FF}}>
  <div style={{position:'absolute',width:560,height:560,borderRadius:999,background:'radial-gradient(circle,rgba(245,197,24,0.18),transparent 65%)',left:260+Math.sin(t*0.9)*90,top:520+Math.cos(t*0.7)*140}}/>
  <div style={{position:'absolute',width:440,height:440,borderRadius:999,background:'radial-gradient(circle,rgba(62,217,126,0.14),transparent 65%)',left:430+Math.cos(t*0.8)*70,top:1120+Math.sin(t*0.6)*110}}/>
  {Array.from({length:60}).map((_,i)=><div key={i} style={{position:'absolute',left:SAFE+((i*137)%W),top:320+(((i*211)+t*(18+(i%5)*7))%1180),width:5,height:5,borderRadius:99,background:'rgba(255,255,255,0.16)'}}/>)}
  <div style={{position:'absolute',left:SAFE,top:56,width:W,textAlign:'center',opacity:hookP,transform:`scale(${0.92+0.08*hookP})`}}>
   <div style={{fontFamily:FB,fontSize:112,lineHeight:0.95,color:'#FFF',whiteSpace:'nowrap'}}>PHOTO <span style={{color:'#F5C518'}}>→</span> <span style={{color:'#3ED97E'}}>VIDEO</span></div>
   <div style={{fontFamily:FF,fontWeight:900,fontSize:36,letterSpacing:2,color:'#F5C518',marginTop:10,whiteSpace:'nowrap'}}>3 FREE AI TOOLS — ROZ CREDITS</div>
  </div>
  {t<SENT_START[2]?<div style={{position:'absolute',top:372,left:SAFE,width:W,display:'flex',flexDirection:'column',alignItems:'center',gap:30}}>
   <div style={{display:'flex',alignItems:'center',gap:24}}>
    <div style={{width:330,height:410,borderRadius:28,background:'linear-gradient(160deg,#FFD23C,#FF7AC8 55%,#4D6BFE)',opacity:photoP,transform:`translateY(${(1-photoP)*50}px) rotate(-3deg) scale(${0.92+0.08*photoP})`,boxShadow:'0 24px 60px rgba(0,0,0,0.55)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:14}}>
     <div style={{fontSize:110}}>🖼️</div><div style={{fontWeight:900,fontSize:36,letterSpacing:3,color:'#FFF'}}>PHOTO</div></div>
    <div style={{fontSize:64,color:'#F5C518',opacity:playP,transform:`scale(${0.7+0.3*playP})`}}>➜</div>
    <div style={{width:330,height:410,borderRadius:28,background:'linear-gradient(160deg,#0B2A4A,#123B2A)',border:'4px solid #3ED97E',opacity:playP,transform:`translateY(${(1-playP)*50}px) rotate(3deg) scale(${0.92+0.08*playP})`,boxShadow:'0 24px 60px rgba(0,0,0,0.55)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:14,boxSizing:'border-box'}}>
     <div style={{width:140,height:140,borderRadius:99,background:'#3ED97E',display:'flex',alignItems:'center',justifyContent:'center',fontSize:66,color:'#06240F',transform:`scale(${1+Math.sin(t*4)*0.04})`}}>▶</div>
     <div style={{fontWeight:900,fontSize:36,letterSpacing:3,color:'#FFF'}}>VIDEO</div></div>
   </div>
   <div style={{display:'flex',gap:18}}>{chip('💸 PAISE NAHI',0.9,'#FF5C5C')}{chip('🎁 ROZ FREE',SENT_START[1]+0.2,'#3ED97E')}</div>
   <div style={{display:'flex',gap:24}}>{TOOLS.map((tool,i)=>{const p=ease((t-SENT_START[1]-0.5-i*0.35)/0.35);if(p<=0)return null;
    return <div key={tool.name} style={{width:288,height:300,borderRadius:28,background:'rgba(10,15,28,0.95)',border:`3px solid ${tool.color}`,opacity:p,transform:`translateY(${(1-p)*50}px) scale(${0.9+0.1*p})`,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'flex-start',gap:10,padding:14,boxSizing:'border-box',overflow:'hidden'}}>
     <div style={{width:252,height:180,borderRadius:18,overflow:'hidden'}}><Img src={staticFile(`photo-video-tools-v2/${tool.img}`)} style={{width:'100%',height:'100%',objectFit:'cover'}}/></div>
     <div style={{fontWeight:900,fontSize:29,color:'#FFF',whiteSpace:'nowrap'}}>{tool.name}</div>
     <div style={{fontWeight:800,fontSize:21,color:tool.color,whiteSpace:'nowrap'}}>{tool.domain}</div></div>;})}</div>
  </div>:null}
  {TOOLS.map((tool,i)=><Card key={tool.name} tool={tool} i={i}/>)}
  <div style={{position:'absolute',left:SAFE,top:1400,width:W,display:'flex',justifyContent:'center',gap:16}}>
   {t>=SENT_START[5]&&t<SENT_START[6]?<>{chip('📤 UPLOAD',SENT_START[5]+0.1,'#8AB4F8')}{chip('✍️ MOTION',SENT_START[5]+0.8,'#F5C518')}{chip('🎬 TAYYAR',SENT_START[5]+1.6,'#3ED97E')}</>:null}
   {t>=SENT_START[6]&&t<SENT_START[7]?chip('📌 LINKS COMMENTS MEIN PIN HAIN',SENT_START[6]+0.1,'#F5C518'):null}
   {t>=SENT_START[7]?chip('KAUNSA TRY KAROGE? 👇 COMMENT',SENT_START[7]+0.1,'#3ED97E'):null}
  </div>
  <div style={{position:'absolute',left:SAFE,top:1512,width:W,display:'flex',justifyContent:'center',gap:18}}>
   {TOOLS.map((tool,i)=><div key={tool.name} style={{width:t>=SENT_START[i+2]?64:22,height:14,borderRadius:99,background:t>=SENT_START[i+2]?tool.color:'rgba(255,255,255,0.25)'}}/>)}
  </div>
  <div style={{position:'absolute',left:SAFE,top:1584,width:W,height:132,display:'flex',gap:18}}>
   {TOOLS.map((tool,i)=><div key={tool.name} style={{flex:1,borderRadius:22,overflow:'hidden',position:'relative',border:`2px solid ${tool.color}66`,opacity:t>=SENT_START[i+2]?1:0.35}}>
    <Img src={staticFile(`photo-video-tools-v2/${tool.img}`)} style={{width:'100%',height:'100%',objectFit:'cover'}}/>
    <div style={{position:'absolute',left:0,right:0,bottom:0,background:'rgba(5,8,15,0.82)',color:'#FFF',fontWeight:800,fontSize:21,textAlign:'center',padding:'5px 0',whiteSpace:'nowrap'}}>{tool.domain}</div>
   </div>)}
  </div>
  <CaptionBar/>
 </AbsoluteFill>;
};
