import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {WORDS, SENT_START, type Word} from './words';
import '../../fonts';
const FF='Inter, sans-serif'; const FB='"Bebas Neue", sans-serif';
const clamp01=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>1-Math.pow(1-clamp01(v),3);
type Tool={name:string;domain:string;color:string;logo:string;credits:number;unit:string;note:string};
const TOOLS:Tool[]=[
 {name:'Krea',domain:'krea.ai',color:'#3ED97E',logo:'krea.png',credits:100,unit:'UNITS / ROZ',note:'Photo → Video'},
 {name:'Google Flow',domain:'labs.google/flow',color:'#8AB4F8',logo:'flow.svg',credits:50,unit:'CREDITS / ROZ',note:'Takreeban 5 clips'},
 {name:'PixVerse',domain:'pixverse.ai',color:'#FF7AC8',logo:'pixverse.png',credits:30,unit:'CREDITS / ROZ',note:'Photo → Video'},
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
 return <div style={{position:'absolute',left:0,right:0,bottom:56,display:'flex',justifyContent:'center',zIndex:30}}>
  <div style={{background:'rgba(5,8,15,0.9)',borderRadius:999,padding:'16px 30px',fontSize:46,fontWeight:600,fontFamily:FF,color:'#F4F1E8',maxWidth:980,textAlign:'center'}}>
   {show.map((w:Word,i:number)=>{const gi=chunk+i;const isCur=gi===cur;const spoken=t>=w.start;const key=KEY.has(w.w.toLowerCase().replace(/[.,:;?]/g,''));
    return <span key={i} style={isCur?{background:'#FFF',color:'#0B0F19',fontWeight:800,borderRadius:10,padding:'4px 12px',margin:'0 4px'}:{color:key&&spoken?'#F5C518':spoken?'#F4F1E8':'rgba(244,241,232,0.4)',fontWeight:key&&spoken?800:600,margin:'0 4px'}}>{w.w}</span>;})}
  </div></div>;
};
const Card:React.FC<{tool:Tool;i:number}> =({tool,i})=>{
 const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const at=SENT_START[i+2]+0.1; const p=ease((t-at)/0.4); if(p<=0)return null;
 const active=t>=at&&t<SENT_START[i+3];
 const pop=p<0.7?0.75+0.39*ease(p/0.7):1.14-0.14*((p-0.7)/0.3);
 const countP=ease((t-at-0.25)/0.85);
 const count=Math.round(tool.credits*countP);
 return <div style={{position:'absolute',left:70,top:390+i*305,width:940,height:268,background:active?'rgba(16,24,44,0.98)':'rgba(10,15,28,0.94)',border:`4px solid ${active?tool.color:'rgba(255,255,255,0.22)'}`,borderRadius:32,boxShadow:active?`0 0 52px ${tool.color}66`:'0 18px 44px rgba(0,0,0,0.55)',opacity:p,transform:`translateX(${(1-p)*(i%2?120:-120)}px) translateY(${Math.sin(t*2+i*2)*4}px) scale(${active?pop:1})`,padding:'28px 34px',boxSizing:'border-box',display:'flex',gap:30,alignItems:'center'}}>
  <div style={{width:196,height:196,flex:'0 0 196px',borderRadius:30,background:tool.logo.endsWith('.svg')?'#111827':'#FFF',overflow:'hidden',display:'flex',alignItems:'center',justifyContent:'center',padding:tool.logo.endsWith('.svg')?14:0,boxSizing:'border-box'}}><Img src={staticFile(`photo-video-tools/${tool.logo}`)} style={{width:'100%',height:'100%',objectFit:'contain'}}/></div>
  <div style={{flex:1,minWidth:0}}>
   <div style={{display:'flex',alignItems:'center',gap:16}}><div style={{width:52,height:52,borderRadius:99,background:tool.color,color:'#0B0F19',fontWeight:900,fontSize:32,display:'flex',alignItems:'center',justifyContent:'center'}}>{i+1}</div>
   <div style={{fontFamily:FF,fontWeight:900,fontSize:58,color:'#FFF',whiteSpace:'nowrap'}}>{tool.name}</div></div>
   <div style={{fontFamily:FF,fontWeight:800,fontSize:34,color:tool.color,marginTop:10,whiteSpace:'nowrap'}}>{tool.domain}</div>
   <div style={{fontFamily:FF,fontWeight:700,fontSize:29,color:'rgba(255,255,255,0.75)',marginTop:6}}>{tool.note}</div>
  </div>
  <div style={{textAlign:'center',flex:'0 0 190px'}}>
   <div style={{fontFamily:FB,fontSize:104,lineHeight:0.95,color:'#F5C518'}}>{count}</div>
   <div style={{fontFamily:FF,fontWeight:900,fontSize:23,letterSpacing:2,color:'#3ED97E'}}>{tool.unit}</div>
   <div style={{fontFamily:FF,fontWeight:900,fontSize:24,letterSpacing:3,color:'#FFF',marginTop:8,background:'rgba(62,217,126,0.22)',borderRadius:999,padding:'5px 0'}}>FREE ✓</div>
  </div>
 </div>;
};
export const PhotoVideoTools:React.FC=()=>{
 const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const activeIdx=t<SENT_START[2]?0:t<SENT_START[3]?0:t<SENT_START[4]?1:t<SENT_START[5]?2:2;
 const bgs=['linear-gradient(180deg,#160B2E,#07030F)','linear-gradient(180deg,#04252B,#030D18)','linear-gradient(180deg,#0A2A1A,#04120A)','linear-gradient(180deg,#0A1836,#040A18)','linear-gradient(180deg,#2A0518,#0F030A)','linear-gradient(180deg,#241A05,#120C02)','linear-gradient(180deg,#1E0A33,#08030F)','linear-gradient(180deg,#0A2A1A,#04120A)'];
 const sentIdx=SENT_START.reduce((a,s,i)=>t>=s?i:a,0);
 const hookP=ease(t/0.4);
 const photoP=ease((t-0.35)/0.5); const playP=ease((t-1.15)/0.5);
 const chip=(txt:string,at:number,color:string)=>{const p=ease((t-at)/0.35);if(p<=0)return null;
  return <div style={{background:'rgba(5,8,15,0.92)',border:`3px solid ${color}`,borderRadius:999,padding:'15px 36px',fontWeight:900,fontSize:37,color:'#FFF',opacity:p,transform:`scale(${0.8+0.2*p})`,whiteSpace:'nowrap'}}>{txt}</div>;};
 return <AbsoluteFill style={{background:bgs[sentIdx],overflow:'hidden',fontFamily:FF}}>
  <div style={{position:'absolute',width:680,height:680,borderRadius:999,background:'radial-gradient(circle,rgba(245,197,24,0.20),transparent 65%)',left:200+Math.sin(t*0.9)*150,top:480+Math.cos(t*0.7)*240}}/>
  <div style={{position:'absolute',width:540,height:540,borderRadius:999,background:'radial-gradient(circle,rgba(62,217,126,0.16),transparent 65%)',right:-120+Math.cos(t*0.8)*90,top:1080+Math.sin(t*0.6)*200}}/>
  {Array.from({length:70}).map((_,i)=><div key={i} style={{position:'absolute',left:(i*137)%1080,top:((i*211)+t*(20+(i%5)*8))%1920,width:5,height:5,borderRadius:99,background:'rgba(255,255,255,0.16)'}}/>)}
  {Array.from({length:9}).map((_,i)=>{const yy=340+((i*173+t*55)%1180);return <div key={i} style={{position:'absolute',left:60+(i*113)%940,top:yy,width:44,height:44,borderRadius:99,background:'radial-gradient(circle at 35% 35%,#FFE98A,#F5C518)',color:'#7A5A00',fontWeight:900,fontSize:24,display:'flex',alignItems:'center',justifyContent:'center',opacity:0.5,transform:`rotate(${t*70+i*40}deg)`}}>¢</div>;})}
  <div style={{position:'absolute',top:64,width:'100%',textAlign:'center',opacity:hookP,transform:`scale(${0.85+0.15*hookP})`}}>
   <div style={{fontFamily:FB,fontSize:124,lineHeight:0.95,color:'#FFF'}}>PHOTO <span style={{color:'#F5C518'}}>→</span> <span style={{color:'#3ED97E'}}>VIDEO</span></div>
   <div style={{fontFamily:FF,fontWeight:900,fontSize:40,letterSpacing:3,color:'#F5C518',marginTop:8}}>3 FREE AI TOOLS — ROZ CREDITS</div>
  </div>
  {t<SENT_START[2]?<div style={{position:'absolute',top:390,left:0,width:'100%',display:'flex',flexDirection:'column',alignItems:'center',gap:34}}>
   <div style={{display:'flex',alignItems:'center',gap:36}}>
    <div style={{width:330,height:420,borderRadius:28,background:'linear-gradient(160deg,#FFD23C,#FF7AC8 55%,#4D6BFE)',opacity:photoP,transform:`translateX(${(1-photoP)*-120}px) rotate(-4deg) scale(${0.85+0.15*photoP})`,boxShadow:'0 24px 60px rgba(0,0,0,0.55)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:14}}>
     <div style={{fontSize:120}}>🖼️</div><div style={{fontWeight:900,fontSize:38,letterSpacing:3,color:'#FFF'}}>PHOTO</div></div>
    <div style={{fontSize:84,color:'#F5C518',opacity:playP,transform:`scale(${0.6+0.4*playP})`}}>➜</div>
    <div style={{width:330,height:420,borderRadius:28,background:'linear-gradient(160deg,#0B2A4A,#123B2A)',border:'4px solid #3ED97E',opacity:playP,transform:`translateX(${(1-playP)*120}px) rotate(4deg) scale(${0.85+0.15*playP})`,boxShadow:'0 24px 60px rgba(0,0,0,0.55)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:14}}>
     <div style={{width:150,height:150,borderRadius:99,background:'#3ED97E',display:'flex',alignItems:'center',justifyContent:'center',fontSize:72,color:'#06240F',transform:`scale(${1+Math.sin(t*4)*0.05})`}}>▶</div>
     <div style={{fontWeight:900,fontSize:38,letterSpacing:3,color:'#FFF'}}>VIDEO</div></div>
   </div>
   <div style={{display:'flex',gap:22}}>{chip('💸 PAISE NAHI',0.9,'#FF5C5C')}{chip('🎁 ROZ FREE CREDITS',SENT_START[1]+0.2,'#3ED97E')}</div>
   <div style={{display:'flex',gap:26,marginTop:6}}>{TOOLS.map((tool,i)=>{const p=ease((t-SENT_START[1]-0.5-i*0.35)/0.35);if(p<=0)return null;
    return <div key={tool.name} style={{width:250,height:250,borderRadius:30,background:'rgba(10,15,28,0.95)',border:`3px solid ${tool.color}`,opacity:p,transform:`translateY(${(1-p)*70}px) scale(${0.8+0.2*p})`,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:12,padding:18,boxSizing:'border-box'}}>
     <div style={{width:118,height:118,borderRadius:24,background:tool.logo.endsWith('.svg')?'#111827':'#FFF',overflow:'hidden',display:'flex',alignItems:'center',justifyContent:'center',padding:tool.logo.endsWith('.svg')?8:0,boxSizing:'border-box'}}><Img src={staticFile(`photo-video-tools/${tool.logo}`)} style={{width:'100%',height:'100%',objectFit:'contain'}}/></div>
     <div style={{fontWeight:900,fontSize:31,color:'#FFF',whiteSpace:'nowrap'}}>{tool.name}</div></div>;})}</div>
  </div>:null}
  {TOOLS.map((tool,i)=><Card key={tool.name} tool={tool} i={i}/>)}
  <div style={{position:'absolute',top:1352,width:'100%',display:'flex',justifyContent:'center',gap:20}}>
   {t>=SENT_START[5]&&t<SENT_START[6]?<>{chip('📤 UPLOAD',SENT_START[5]+0.1,'#8AB4F8')}{chip('✍️ MOTION LIKHO',SENT_START[5]+0.85,'#F5C518')}{chip('🎬 VIDEO TAYYAR',SENT_START[5]+1.7,'#3ED97E')}</>:null}
   {t>=SENT_START[6]&&t<SENT_START[7]?chip('📌 LINKS COMMENTS MEIN PIN HAIN',SENT_START[6]+0.1,'#F5C518'):null}
   {t>=SENT_START[7]?chip('KAUNSA TRY KAROGE? 👇 COMMENT',SENT_START[7]+0.1,'#3ED97E'):null}
  </div>
  <div style={{position:'absolute',top:1500,width:'100%',display:'flex',justifyContent:'center',gap:18}}>
   {TOOLS.map((tool,i)=><div key={tool.name} style={{width:t>=SENT_START[i+2]?64:22,height:14,borderRadius:99,background:t>=SENT_START[i+2]?tool.color:'rgba(255,255,255,0.25)'}}/>)}
  </div>
  <CaptionBar/>
 </AbsoluteFill>;
};
