import React from 'react';
import {AbsoluteFill,useCurrentFrame,useVideoConfig} from 'remotion';
import {WORDS,SENT_START,SENT_DUR,type Word} from './words';
import '../../fonts';
const FF='Inter, sans-serif';const FB='"Bebas Neue", sans-serif';const SAFE=56;const W=1080-SAFE*2;
const cl=(v:number)=>Math.max(0,Math.min(1,v));const ease=(v:number)=>1-Math.pow(1-cl(v),3);
const pop=(v:number)=>{const p=cl(v);return Math.max(.01,1+2.2*Math.pow(p-1,3)+1.2*Math.pow(p-1,2));};
const KEY=new Set(['gemini','helium','free','catch','auto','select','decide','guarantee','choose','plus','creator','paisa','comment']);
const Caption:React.FC=()=>{const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const s=WORDS.reduce<number>((a,w)=>t>=w.start-.1&&t<=w.end+.4?w.sent:a,0);if(!s)return null;
 const ws=WORDS.filter(w=>w.sent===s);let cur=ws.findIndex(w=>t>=w.start&&t<w.end);if(cur<0)cur=Math.max(0,ws.filter(w=>t>=w.end).length-1);
 const chunk=Math.floor(cur/3)*3;const show=ws.slice(chunk,chunk+3);
 return <div style={{position:'absolute',left:SAFE,width:W,bottom:52,display:'flex',justifyContent:'center',zIndex:90}}><div style={{background:'rgba(8,8,14,.95)',borderRadius:999,padding:'15px 30px',fontSize:45,fontWeight:600,fontFamily:FF,color:'#fff',whiteSpace:'nowrap',boxShadow:'0 16px 40px rgba(0,0,0,.4)'}}>{show.map((w:Word,i:number)=>{const gi=chunk+i;const is=gi===cur;const sp=t>=w.start;const k=KEY.has(w.w.toLowerCase().replace(/[?,.]/g,''));return <span key={i} style={is?{background:'#fff',color:'#0B0F19',fontWeight:800,borderRadius:10,padding:'3px 10px',margin:'0 3px'}:{color:k&&sp?'#FFD60A':sp?'#fff':'rgba(255,255,255,.42)',fontWeight:k&&sp?800:600,margin:'0 3px'}}>{w.w}</span>;})}</div></div>;};
const BG=['linear-gradient(165deg,#0B1026,#1D4ED8 60%,#7C3AED)','linear-gradient(165deg,#111827,#334155 60%,#7F1D1D)','linear-gradient(165deg,#082F49,#0E7490 60%,#1D4ED8)','linear-gradient(165deg,#3B0764,#7C3AED 60%,#111827)','linear-gradient(165deg,#052E16,#15803D 60%,#0B1026)','linear-gradient(165deg,#082F49,#0369A1 60%,#14532D)','linear-gradient(165deg,#0B1026,#7C3AED 65%,#1D4ED8)'];
const HEAD=[['GEMINI HELIUM','FREE HAI? 🎈'],['KHUD SELECT','NAHI KAR SAKTE 🔒'],['AUTO MODE','DECIDE KAREGA 🤖'],['HAR PROMPT','GUARANTEE NAHI ❓'],['GOOGLE AI PLUS','$4.99 / MAHINA 💳'],['CREATOR KE LIYE','FREE AUTO KAAFI ✅'],['AUTO YA PLUS?','COMMENT KARO 💬']];
const Phone:React.FC<{lt:number;children:React.ReactNode}>=({lt,children})=>(
 <div style={{position:'absolute',left:240,top:560,width:600,height:860,background:'#0F172A',borderRadius:64,padding:22,boxSizing:'border-box',transform:`translateY(${(1-ease(lt*2))*120}px) scale(${pop(lt*1.7)})`,boxShadow:'0 40px 90px rgba(0,0,0,.55)'}}>
  <div style={{background:'#fff',borderRadius:46,height:'100%',padding:'36px 34px',boxSizing:'border-box',fontFamily:FF,overflow:'hidden'}}>
   <div style={{display:'flex',alignItems:'center',gap:16}}><div style={{fontSize:64}}>✦</div><div><div style={{fontWeight:900,fontSize:38,color:'#111'}}>Gemini</div><div style={{fontSize:24,color:'#666'}}>Helium model 🎈</div></div><span style={{marginLeft:'auto',fontSize:44}}>⚙️</span></div>
   {children}
  </div></div>);
const Chip:React.FC<{label:string;color:string;delay:number;lt:number}>=({label,color,delay,lt})=>(
 <div style={{marginTop:26,background:color,color:'#fff',borderRadius:999,padding:'22px 28px',fontWeight:900,fontSize:38,textAlign:'center',transform:`translateX(${(1-ease(lt*2.2-delay))*420}px)`,opacity:ease(lt*2.2-delay)}}>{label}</div>);
export const GeminiHelium:React.FC=()=>{const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 let scene=0;SENT_START.forEach((s,i)=>{if(t>=s-.05)scene=i;});
 const lt=t-SENT_START[scene];const dur=SENT_DUR[scene];const p=cl(lt/dur);
 const flip=Math.floor(lt*2)%2===0;
 return <AbsoluteFill style={{background:BG[scene],overflow:'hidden',fontFamily:FF}}>
  {Array.from({length:30}).map((_,i)=><div key={i} style={{position:'absolute',left:(i*173)%1080,top:((i*241+f*2)%1920),width:9,height:9,borderRadius:5,background:'rgba(255,255,255,.4)',opacity:.3+.35*Math.sin(f/16+i)}}/>)}
  <div style={{position:'absolute',top:58,left:SAFE,width:W,textAlign:'center',zIndex:5}}>
   <div style={{display:'inline-block',background:'#fff',color:'#1D4ED8',borderRadius:999,padding:'8px 28px',fontWeight:900,fontSize:30,letterSpacing:2,transform:`scale(${pop(lt*2.2)})`}}>✦ GEMINI UPDATE</div>
   <div style={{marginTop:24,fontFamily:FB,fontSize:102,lineHeight:.95,color:'#fff',textShadow:'0 10px 30px rgba(0,0,0,.45)',transform:`translateY(${(1-ease(lt*2))*50}px)`,opacity:ease(lt*2.5)}}>{HEAD[scene][0]}</div>
   <div style={{fontFamily:FB,fontSize:88,lineHeight:.95,color:'#FFD60A',textShadow:'0 10px 30px rgba(0,0,0,.45)',transform:`translateY(${(1-ease(lt*2-.25))*50}px)`,opacity:ease(lt*2.5-.3)}}>{HEAD[scene][1]}</div>
  </div>
  {scene===0&&<><Phone lt={lt}><div style={{textAlign:'center',marginTop:36}}><div style={{fontSize:190,transform:`translateY(${Math.sin(f/9)*14}px)`}}>🎈</div><div style={{fontFamily:FB,fontSize:92,color:'#1D4ED8'}}>HELIUM</div><Chip lt={lt} delay={.5} label="FREE ✅" color="#16A34A"/></div></Phone>
   <div style={{position:'absolute',left:230,top:1260,width:620,textAlign:'center',transform:`rotate(-6deg) scale(${pop((lt-1.9)*2.6)})`,opacity:cl((lt-1.9)*3),border:'10px solid #EF4444',color:'#EF4444',background:'rgba(255,255,255,.95)',borderRadius:24,padding:'16px 0',fontFamily:FB,fontSize:84}}>LEKIN CATCH! 😱</div></>}
  {scene===1&&<Phone lt={lt}><Chip lt={lt} delay={0} label="AUTO 🤖" color="#1D4ED8"/><Chip lt={lt} delay={.45} label="HELIUM 🔒" color="#9CA3AF"/><div style={{textAlign:'center',marginTop:44,fontSize:120}}>🚫👆</div><div style={{textAlign:'center',fontWeight:900,fontSize:42,color:'#EF4444',marginTop:16}}>FREE = NO CHOICE</div></Phone>}
  {scene===2&&<Phone lt={lt}><div style={{marginTop:34,background:'#EFF6FF',borderRadius:34,padding:'30px 24px',textAlign:'center'}}><div style={{fontWeight:900,fontSize:40,color:'#1D4ED8'}}>AUTO MODE 🤖</div><div style={{margin:'26px auto 0',width:260,height:110,borderRadius:55,background:'#22C55E',position:'relative'}}><div style={{position:'absolute',top:12,left:138,width:86,height:86,borderRadius:43,background:'#fff',boxShadow:'0 8px 20px rgba(0,0,0,.3)'}}/></div></div>
   <div style={{marginTop:36,textAlign:'center',fontFamily:FB,fontSize:84,color:flip?'#7C3AED':'#64748B',transform:`scale(${pop((lt%0.5)*3)})`}}>{flip?'🎈 HELIUM':'🪶 HALKA MODEL'}</div>
   <div style={{textAlign:'center',fontSize:64,marginTop:14}}>🎲❓</div></Phone>}
  {scene===3&&<><div style={{position:'absolute',left:SAFE,width:W,top:590,display:'flex',flexDirection:'column',gap:28}}>
   {[['💬 Prompt 1','HELIUM? 🎈','#7C3AED'],['💬 Prompt 2','HALKA? 🪶','#64748B'],['💬 Prompt 3','❓❓❓','#EF4444']].map((c,i)=><div key={i} style={{background:'#fff',borderRadius:34,padding:'34px 40px',display:'flex',justifyContent:'space-between',alignItems:'center',transform:`translateX(${(1-ease(lt*2.2-i*.45))*(i%2?520:-520)}px)`,boxShadow:'0 26px 55px rgba(0,0,0,.38)'}}><span style={{fontWeight:900,fontSize:46,color:'#111'}}>{c[0]}</span><span style={{fontFamily:FB,fontSize:62,color:c[2]}}>{c[1]}</span></div>)}
   </div><div style={{position:'absolute',left:0,right:0,top:1260,textAlign:'center',fontSize:110,transform:`scale(${pop((lt-2.4)*2.4)})`,opacity:cl((lt-2.4)*3)}}>🚫🎯</div></>}
  {scene===4&&<><div style={{position:'absolute',left:150,top:600,width:780,background:'#fff',borderRadius:44,padding:'52px 44px',boxSizing:'border-box',textAlign:'center',transform:`scale(${pop(lt*1.8)})`,boxShadow:'0 34px 80px rgba(0,0,0,.5)'}}>
    <div style={{fontSize:120}}>💳</div><div style={{fontFamily:FB,fontSize:82,color:'#14532D'}}>GOOGLE AI PLUS</div>
    <div style={{fontFamily:FB,fontSize:150,color:'#16A34A',lineHeight:1,transform:`scale(${pop((lt-1.4)*2.2)})`,opacity:cl((lt-1.4)*3)}}>$4.99</div>
    <div style={{fontWeight:800,fontSize:40,color:'#555'}}>har mahina · khud select karo 👆</div>
    <Chip lt={lt} delay={1.2} label="HELIUM UNLOCK 🔓🎈" color="#16A34A"/></div></>}
  {scene===5&&<div style={{position:'absolute',left:SAFE,width:W,top:600,display:'flex',flexDirection:'column',gap:30}}>
   {[['🎥','CREATOR'],['🤖','FREE AUTO KAAFI'],['💸','PAISA TAB, JAB HAR BAAR CHAHIYE']].map((c,i)=><div key={i} style={{background:'#fff',borderRadius:999,padding:'30px 42px',display:'flex',alignItems:'center',gap:26,transform:`translateX(${(1-ease(lt*2.2-i*.45))*(i%2?520:-520)}px)`,boxShadow:'0 24px 50px rgba(0,0,0,.35)'}}><span style={{fontSize:72}}>{c[0]}</span><span style={{fontFamily:FB,fontSize:i===2?54:68,color:'#0B1026'}}>{c[1]}</span><span style={{marginLeft:'auto',fontSize:54}}>✅</span></div>)}</div>}
  {scene===6&&<><div style={{position:'absolute',left:SAFE,width:W,top:600,display:'flex',gap:36}}>
   {[['🤖','AUTO','#1D4ED8','FREE'],['💳','PLUS','#16A34A','$4.99']].map((c,i)=><div key={i} style={{flex:1,background:'#fff',borderRadius:36,padding:'52px 18px',textAlign:'center',transform:`translateY(${(1-ease(lt*2-i*.3))*160}px) scale(${pop(lt*1.8-i*.3)})`,boxShadow:'0 30px 65px rgba(0,0,0,.42)'}}><div style={{fontSize:140}}>{c[0]}</div><div style={{fontFamily:FB,fontSize:84,color:c[2]}}>{c[1]}</div><div style={{fontWeight:900,fontSize:42,color:'#555'}}>{c[3]}</div></div>)}
   </div><div style={{position:'absolute',left:0,right:0,top:1220,textAlign:'center',color:'#fff',fontFamily:FB,fontSize:84,transform:`translateY(${Math.sin(f/7)*16}px) scale(${pop((lt-1.8)*2.4)*(1+Math.sin(f/9)*0.04)})`,opacity:cl((lt-1.8)*3)}}>💬 COMMENT KARO</div></>}
  <Caption/>
 </AbsoluteFill>;};
