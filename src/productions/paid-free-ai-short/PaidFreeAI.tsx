import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {WORDS, type Word} from './words';
import '../../fonts';

const FF='Inter, sans-serif'; const FB='"Bebas Neue", sans-serif';
const clamp01=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>1-Math.pow(1-clamp01(v),3);
const SENT_START=[0,4.29,7.22,9.14,10.93,13.34,15.08,17.83];
type Tool={name:string;domain:string;color:string;logo:string;sub:string};
const PAID:Tool[]=[
 {name:'ChatGPT Plus',domain:'chatgpt.com',color:'#10A37F',logo:'chatgpt.png',sub:'PAID'},
 {name:'Claude Pro',domain:'claude.ai',color:'#D97757',logo:'claude.png',sub:'PAID'},
 {name:'SuperGrok',domain:'grok.com',color:'#E8E8E8',logo:'grok.png',sub:'PAID'},
 {name:'Midjourney',domain:'midjourney.com',color:'#7C8CFF',logo:'midjourney.png',sub:'PAID'},
 {name:'Runway',domain:'runwayml.com',color:'#B8FF3C',logo:'runway.png',sub:'PAID'},
];
const FREE:Tool[]=[
 {name:'DeepSeek',domain:'deepseek.com',color:'#4D6BFE',logo:'deepseek.png',sub:'FREE'},
 {name:'Gemini',domain:'gemini.google.com',color:'#8AB4F8',logo:'gemini.png',sub:'FREE'},
 {name:'Qwen',domain:'chat.qwen.ai',color:'#A855F7',logo:'qwen.png',sub:'FREE'},
 {name:'Ideogram',domain:'ideogram.ai',color:'#FF5C8A',logo:'ideogram.svg',sub:'FREE'},
 {name:'Pika',domain:'pika.art',color:'#FFD23C',logo:'pika.png',sub:'FREE'},
];
const KEY=new Set(['paid','free','alternatives','chatgpt','deepseek','claude','gemini','grok','qwen','midjourney','ideogram','runway','pika','website','comment','subscribe']);
const CaptionBar:React.FC=()=>{
 const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const sent=WORDS.reduce<{n:number}|null>((a,w)=>(t>=w.start-0.1&&t<=w.end+0.3?{n:w.sent}:a),null);
 if(!sent)return null;
 const ws=WORDS.filter(w=>w.sent===sent.n);
 let cur=ws.findIndex(w=>t>=w.start&&t<w.end);
 if(cur<0){const sp=ws.map((w,i)=>t>=w.end?i:-1).filter(i=>i>=0);cur=sp.length?sp[sp.length-1]:0;}
 const chunk=Math.floor(cur/3)*3;const show=ws.slice(chunk,chunk+3);
 return <div style={{position:'absolute',left:0,right:0,bottom:56,display:'flex',justifyContent:'center',zIndex:30}}>
  <div style={{background:'rgba(5,8,15,0.88)',borderRadius:999,padding:'16px 30px',fontSize:46,fontWeight:600,fontFamily:FF,color:'#F4F1E8',maxWidth:980,textAlign:'center'}}>
   {show.map((w:Word,i:number)=>{const gi=chunk+i;const isCur=gi===cur;const spoken=t>=w.start;const key=KEY.has(w.w.toLowerCase().replace(/[.,:;?]/g,''));
    return <span key={i} style={isCur?{background:'#FFF',color:'#0B0F19',fontWeight:800,borderRadius:10,padding:'4px 12px',margin:'0 4px'}:{color:key&&spoken?'#F5C518':spoken?'#F4F1E8':'rgba(244,241,232,0.4)',fontWeight:key&&spoken?800:600,margin:'0 4px'}}>{w.w}</span>;})}
  </div></div>;
};
const Card:React.FC<{tool:Tool;side:'paid'|'free';at:number;active:boolean;done:boolean}> =({tool,side,at,active,done})=>{
 const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const p=ease((t-at)/0.38); if(p<=0)return null;
 const popS=p<0.7?0.7+0.44*ease(p/0.7):1.14-0.14*((p-0.7)/0.3);
 const slide=(side==='paid'?-1:1)*(1-p)*90;
 const glow=active?`0 0 44px ${tool.color}66`:'0 18px 44px rgba(0,0,0,0.55)';
 return <div style={{width:452,height:176,background:active?'rgba(16,24,44,0.97)':'rgba(10,15,28,0.92)',border:`3px solid ${active?tool.color:side==='paid'?'rgba(255,92,92,0.55)':'rgba(62,217,126,0.55)'}`,borderRadius:24,boxShadow:glow,opacity:p,transform:`translateX(${slide}px) translateY(${Math.sin(t*2.2+at*3)*5}px) scale(${active?popS:1+Math.sin(t*2.2+at*3)*0.008})`,padding:'20px 24px',boxSizing:'border-box',display:'flex',gap:18,alignItems:'center'}}>
  <div style={{width:92,height:92,flex:'0 0 92px',borderRadius:22,background:'#FFF',overflow:'hidden',boxShadow:`inset 0 0 0 3px ${tool.color}55`}}><Img src={staticFile(`paid-free-ai/${tool.logo}`)} style={{width:'100%',height:'100%',objectFit:'contain'}}/></div>
  <div style={{minWidth:0}}>
   <div style={{fontFamily:FF,fontWeight:900,fontSize:tool.name.length>11?36:42,color:'#FFF',whiteSpace:'nowrap',lineHeight:1.05}}>{tool.name}</div>
   <div style={{fontFamily:FF,fontWeight:700,fontSize:27,color:side==='paid'?'#FF9A9A':'#3ED97E',marginTop:6,whiteSpace:'nowrap'}}>{tool.domain}</div>
   <div style={{fontFamily:FF,fontWeight:900,fontSize:22,letterSpacing:3,color:side==='paid'?'#FF5C5C':'#3ED97E',marginTop:4}}>{done&&side==='free'?'✓ ':''}{tool.sub}</div>
  </div></div>;
};
export const PaidFreeAI:React.FC=()=>{
 const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const activeRow=SENT_START.findIndex((s,i)=>i>=1&&i<=5&&t>=s&&t<SENT_START[i+1]);
 const hue=activeRow>=0?activeRow:0;
 const bgs=['linear-gradient(180deg,#160B2E,#07030F)','linear-gradient(180deg,#04252B,#030D18)','linear-gradient(180deg,#2A1605,#120A02)','linear-gradient(180deg,#1E0A33,#08030F)','linear-gradient(180deg,#2A0518,#0F030A)','linear-gradient(180deg,#0A2A1A,#04120A)'];
 const hookP=ease(t/0.4); const lineP=ease((t-0.5)/0.8);
 const endP=ease((t-SENT_START[7])/0.4);
 return <AbsoluteFill style={{background:bgs[hue],overflow:'hidden',fontFamily:FF}}>
  <div style={{position:'absolute',width:640,height:640,borderRadius:999,background:'radial-gradient(circle,rgba(245,197,24,0.20),transparent 65%)',left:220+Math.sin(t*0.9)*160,top:520+Math.cos(t*0.7)*260}}/><div style={{position:'absolute',width:520,height:520,borderRadius:999,background:'radial-gradient(circle,rgba(62,217,126,0.16),transparent 65%)',right:-120+Math.cos(t*0.8)*90,top:1100+Math.sin(t*0.6)*220}}/> {Array.from({length:70}).map((_,i)=><div key={i} style={{position:'absolute',left:(i*137)%1080,top:((i*211)+t*(18+(i%5)*7))%1920,width:5,height:5,borderRadius:99,background:'rgba(255,255,255,0.16)'}}/>)}
  <div style={{position:'absolute',top:86,width:'100%',textAlign:'center',opacity:hookP,transform:`scale(${0.85+0.15*hookP})`}}>
   <div style={{fontFamily:FB,fontSize:118,lineHeight:0.95,color:'#FFF'}}><span style={{color:'#FF5C5C'}}>PAID</span> vs <span style={{color:'#3ED97E'}}>FREE</span></div>
   <div style={{fontFamily:FF,fontWeight:900,fontSize:40,letterSpacing:4,color:'#F5C518',marginTop:10}}>5 AI TOOLS — FREE ALTERNATIVES</div>
  </div>
  <div style={{position:'absolute',top:330,left:56,width:452,textAlign:'center',fontWeight:900,fontSize:34,letterSpacing:4,color:'#FF5C5C',opacity:ease((t-0.4)/0.4)}}>💸 PAID</div>
  <div style={{position:'absolute',top:330,right:56,width:452,textAlign:'center',fontWeight:900,fontSize:34,letterSpacing:4,color:'#3ED97E',opacity:ease((t-0.4)/0.4)}}>FREE ✓</div>
  <div style={{position:'absolute',left:537,top:400,width:6,height:1080*lineP,background:'linear-gradient(180deg,#FF5C5C,#F5C518,#3ED97E)',borderRadius:99,boxShadow:'0 0 24px rgba(245,197,24,0.7)'}}/>
  {PAID.map((tool,i)=><div key={tool.name} style={{position:'absolute',left:56,top:400+i*216}}><Card tool={tool} side="paid" at={0.7+i*0.55} active={activeRow===i} done={t>=SENT_START[i+2]}/></div>)}
  {FREE.map((tool,i)=><div key={tool.name} style={{position:'absolute',right:56,top:400+i*216}}><Card tool={tool} side="free" at={SENT_START[i+1]+0.15} active={activeRow===i} done={t>=SENT_START[i+2]}/></div>)}
  {PAID.map((_,i)=>{const at=SENT_START[i+1]+0.15;const p=ease((t-at)/0.35);if(p<=0)return null;
   return <div key={i} style={{position:'absolute',left:512,top:400+i*216+62,width:56,height:56,borderRadius:99,background:'#F5C518',color:'#0B0F19',fontWeight:900,fontSize:34,display:'flex',alignItems:'center',justifyContent:'center',opacity:p,transform:`scale(${0.6+0.4*p})`,zIndex:5}}>→</div>;})}
  {t>=SENT_START[6]&&t<SENT_START[7]?<div style={{position:'absolute',top:1510,width:'100%',display:'flex',justifyContent:'center',opacity:ease((t-SENT_START[6])/0.4)}}><div style={{background:'rgba(5,8,15,0.9)',border:'3px solid #F5C518',borderRadius:999,padding:'14px 34px',fontWeight:900,fontSize:34,letterSpacing:2,color:'#F5C518'}}>NAAM + WEBSITE — SCREEN PAR ✓</div></div>:null}
  {t>=SENT_START[7]?<div style={{position:'absolute',top:1500,width:'100%',display:'flex',justifyContent:'center',opacity:endP,transform:`scale(${0.85+0.15*endP})`}}><div style={{background:'#F5C518',borderRadius:999,padding:'16px 40px',fontWeight:900,fontSize:38,color:'#0B0F19'}}>KAUNSA TRY KAROGE? 👇 COMMENT</div></div>:null}
  <CaptionBar/>
 </AbsoluteFill>;
};
