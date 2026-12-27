import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {WORDS, SENT_START, SENT_DUR, type Word} from './words';
import '../../fonts';
const FF='Inter, sans-serif'; const FB='"Bebas Neue", sans-serif';
const SAFE=56; const W=1080-SAFE*2;
const cl=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>1-Math.pow(1-cl(v),3);
const pop=(v:number)=>{const p=cl(v);return Math.max(.01,1+2.2*Math.pow(p-1,3)+1.2*Math.pow(p-1,2));};
const KEY=new Set(['title','important','cheez','chhupa','phone','pehla','hissa','sawal','faida','aakhir','viewer','dikhega','nahi','zaroori','baat','shuru','rakho','likha','wohi','video','dikhao','saaf','scroll','rukega']);
const Caption:React.FC=()=>{const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const s=WORDS.reduce<number>((a,w)=>t>=w.start-.1&&t<=w.end+.4?w.sent:a,0);if(!s)return null;
 const ws=WORDS.filter(w=>w.sent===s);let cur=ws.findIndex(w=>t>=w.start&&t<w.end);if(cur<0)cur=Math.max(0,ws.filter(w=>t>=w.end).length-1);
 const chunk=Math.floor(cur/3)*3;const show=ws.slice(chunk,chunk+3);
 return <div style={{position:'absolute',left:SAFE,width:W,bottom:52,display:'flex',justifyContent:'center',zIndex:90}}><div style={{background:'rgba(8,8,14,.95)',borderRadius:999,padding:'15px 30px',fontSize:45,fontWeight:600,fontFamily:FF,color:'#fff',whiteSpace:'nowrap',boxShadow:'0 16px 40px rgba(0,0,0,.4)'}}>{show.map((w:Word,i:number)=>{const gi=chunk+i;const is=gi===cur;const sp=t>=w.start;const k=KEY.has(w.w.toLowerCase().replace(/[:!?.,]/g,''));return <span key={i} style={is?{background:'#fff',color:'#0B0F19',fontWeight:800,borderRadius:10,padding:'3px 10px',margin:'0 3px'}:{color:k&&sp?'#FFD60A':sp?'#fff':'rgba(255,255,255,.42)',fontWeight:k&&sp?800:600,margin:'0 3px'}}>{w.w}</span>;})}</div></div>;};
const BG=[
 'radial-gradient(900px 900px at 50% 16%,#312E81 0%,#1E1B4B 55%,#0B0820 100%)',
 'linear-gradient(200deg,#042F2E,#0F766E 55%,#02181A)',
 'linear-gradient(200deg,#4C0519,#9F1239 55%,#1F020A)',
 'linear-gradient(200deg,#052E16,#15803D 55%,#02150A)',
 'linear-gradient(200deg,#431407,#C2410C 55%,#1C0702)',
 'linear-gradient(200deg,#2E1065,#7C3AED 55%,#150733)'];
const HEAD=[['TITLE','CHHUPA RAHA HAI?'],['PHONE PAR','SIRF PEHLA HISSA'],['FAIDA AAKHIR MEIN','DIKHEGA HI NAHI!'],['ZAROORI BAAT','SHURU MEIN RAKHO'],['TITLE = VIDEO','WOHI DIKHAO'],['TITLE SAAF','SCROLL RUKEGA!']];
const ACC=['#FFD60A','#5EEAD4','#FDA4AF','#86EFAC','#FDBA74','#FFD60A'];
const Cursor:React.FC<{x:number;y:number;op:number;click?:boolean}>=({x,y,op,click})=>(
 <div style={{position:'absolute',left:x,top:y,zIndex:30,opacity:op,transform:`scale(${click?.82:1})`,filter:'drop-shadow(0 8px 14px rgba(0,0,0,.5))'}}>
  <svg width="76" height="98" viewBox="0 0 86 110"><path d="M4 4 L4 84 L28 62 L44 102 L62 94 L46 56 L78 56 Z" fill="#fff" stroke="#111" strokeWidth="6" strokeLinejoin="round"/></svg>
 </div>);
const Phone:React.FC<{lt:number;children:React.ReactNode;tilt?:number}>=({lt,children,tilt=0})=>(
 <div style={{position:'absolute',left:190,width:700,top:560,background:'#0B0F19',borderRadius:64,padding:'26px 26px 40px',boxSizing:'border-box',border:'10px solid #334155',transform:`translateY(${(1-ease(lt*2.2))*180}px) rotate(${tilt}deg) scale(${pop(lt*1.8)})`,opacity:ease(lt*2.6),boxShadow:'0 40px 80px rgba(0,0,0,.55)',zIndex:10}}>
  <div style={{width:180,height:26,borderRadius:13,background:'#1E293B',margin:'0 auto 22px'}}/>
  {children}
 </div>);
const Thumb:React.FC<{emoji:string;label:string;bg:string}>=({emoji,label,bg})=>(
 <div style={{height:330,borderRadius:36,background:bg,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:6}}>
  <div style={{fontSize:130}}>{emoji}</div>
  <div style={{fontFamily:FB,fontSize:58,color:'#fff',letterSpacing:1}}>{label}</div>
 </div>);
const TitleBar:React.FC<{children:React.ReactNode}>=({children})=>(
 <div style={{marginTop:24,background:'#fff',borderRadius:24,padding:'22px 26px',fontWeight:800,fontSize:40,color:'#111827',lineHeight:1.25,textAlign:'left'}}>{children}</div>);
const Stamp:React.FC<{lt:number;delay:number;text:string;color:string;top:number}>=({lt,delay,text,color,top})=>(
 <div style={{position:'absolute',left:90,width:900,top,background:color,borderRadius:36,padding:'28px 0',textAlign:'center',fontFamily:FB,fontSize:76,color:'#fff',transform:`scale(${pop((lt-delay)*2.4)}) rotate(-2deg)`,opacity:cl((lt-delay)*3),boxShadow:'0 30px 65px rgba(0,0,0,.45)',zIndex:20}}>{text}</div>);

export const TitleHiding:React.FC=()=>{const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 let sent=1;SENT_START.forEach((s,i)=>{if(t>=s-.05)sent=i+1;});
 const scene=sent-1; const lt=t-SENT_START[sent-1];
 const fadeOut=scene===5?1-cl((t-(SENT_START[5]+SENT_DUR[5]+.15))/.65):1;
 return <AbsoluteFill style={{background:BG[scene],overflow:'hidden',fontFamily:FF,opacity:fadeOut}}>
  {Array.from({length:40}).map((_,i)=><div key={i} style={{position:'absolute',left:90+(i%5)*220,top:120+Math.floor(i/5)*230,width:12,height:12,borderRadius:6,background:'rgba(255,255,255,.09)'}}/>)}
  <div style={{position:'absolute',top:64,left:SAFE,width:W,textAlign:'center',zIndex:5}}>
   <div style={{display:'inline-flex',alignItems:'center',gap:18,background:'rgba(0,0,0,.45)',borderRadius:999,padding:'12px 30px',transform:`scale(${pop(lt*2.4)})`}}>
    <Img src={staticFile('title-hiding/youtube_official.svg')} style={{width:64,height:45}}/>
    <span style={{color:'#fff',fontWeight:900,fontSize:32,letterSpacing:2}}>TITLE TIPS</span>
   </div>
   <div style={{marginTop:20,fontFamily:FB,fontSize:110,lineHeight:.95,color:'#fff',textShadow:'0 10px 30px rgba(0,0,0,.45)',transform:`translateY(${(1-ease(lt*2.2))*50}px)`,opacity:ease(lt*2.6)}}>{HEAD[scene][0]}</div>
   <div style={{fontFamily:FB,fontSize:92,lineHeight:.95,color:ACC[scene],textShadow:'0 10px 30px rgba(0,0,0,.45)',transform:`translateY(${(1-ease(lt*2.2-.25))*50}px)`,opacity:ease(lt*2.6-.3)}}>{HEAD[scene][1]}</div>
  </div>

  {scene===0&&<>
   <Phone lt={lt} tilt={-2}>
    <Thumb emoji="🎬" label="MY NEW VIDEO" bg="linear-gradient(145deg,#1E3A8A,#3B82F6)"/>
    <TitleBar>My new video about everything and the <span style={{background:'#FDE68A',borderRadius:8,padding:'0 8px'}}>secret benefit…</span></TitleBar>
   </Phone>
   <div style={{position:'absolute',right:70,top:520,fontSize:150,zIndex:20,transform:`scale(${pop((lt-.7)*2.4)}) rotate(8deg)`,opacity:cl((lt-.7)*3)}}>❓</div>
   <Stamp lt={lt} delay={1.5} text="IMPORTANT CHEEZ CHHUP GAYI! 🙈" color="#DC2626" top={1470}/>
  </>}

  {scene===1&&<>
   <Phone lt={lt}>
    <Thumb emoji="📱" label="SHORTS FEED" bg="linear-gradient(145deg,#134E4A,#14B8A6)"/>
    <TitleBar><span style={{background:'#FFD60A',borderRadius:10,padding:'2px 10px',boxShadow:`0 0 0 ${cl((lt-.8)*3)*6}px rgba(255,214,10,.45)`}}>My new video</span><span style={{color:'#9CA3AF'}}> about every…</span></TitleBar>
    <div style={{marginTop:20,textAlign:'center',fontWeight:900,fontSize:38,color:'#5EEAD4',opacity:cl((lt-1.4)*3),transform:`translateY(${(1-ease(lt*2.4-1.4))*40}px)`}}>👆 sirf yehi dikhta hai</div>
   </Phone>
  </>}

  {scene===2&&<>
   <Phone lt={lt} tilt={2}>
    <Thumb emoji="👀" label="VIEWER SCROLL" bg="linear-gradient(145deg,#881337,#F43F5E)"/>
    <TitleBar>My new video about everything and the <span style={{color:'#9CA3AF',textDecoration:'line-through',textDecorationColor:'#DC2626',textDecorationThickness:6}}>secret benefit</span></TitleBar>
   </Phone>
   <div style={{position:'absolute',left:60+ ease(lt/2.6)*760,top:430,fontSize:120,zIndex:20,opacity:cl(lt*2)*cl((3.2-lt)*2)}}>👆</div>
   <Stamp lt={lt} delay={2.0} text="VIEWER AAGE NIKAL GAYA! ❌" color="#DC2626" top={1470}/>
  </>}

  {scene===3&&<>
   <Phone lt={lt}>
    <Thumb emoji="✨" label="BENEFIT FIRST" bg="linear-gradient(145deg,#14532D,#22C55E)"/>
    <TitleBar>
     <span style={{display:'inline-block',background:'#22C55E',color:'#fff',borderRadius:12,padding:'4px 16px',transform:`translateX(${(1-ease((lt-.7)/.8))*-260}px) scale(${pop((lt-.7)*2)})`,opacity:cl((lt-.7)*3)}}>Secret benefit:</span>
     <span style={{opacity:cl((lt-1.6)*3)}}> my new video explained</span>
    </TitleBar>
    <div style={{marginTop:20,textAlign:'center',fontSize:90,opacity:cl((lt-1.9)*3),transform:`scale(${pop((lt-1.9)*2.4)})`}}>✅</div>
   </Phone>
  </>}

  {scene===4&&<>
   <div style={{position:'absolute',left:SAFE,width:W,top:580,display:'flex',gap:26,justifyContent:'center',zIndex:10}}>
    <div style={{flex:1,background:'#fff',borderRadius:36,padding:'30px 20px',textAlign:'center',transform:`translateY(${(1-ease(lt*2.4))*150}px)`,opacity:ease(lt*2.6),boxShadow:'0 30px 65px rgba(0,0,0,.42)',borderBottom:'14px solid #C2410C'}}>
     <div style={{fontSize:110}}>📝</div>
     <div style={{fontFamily:FB,fontSize:56,color:'#111827'}}>TITLE</div>
     <div style={{fontWeight:900,fontSize:34,color:'#C2410C'}}>“Secret benefit”</div>
    </div>
    <div style={{alignSelf:'center',fontFamily:FB,fontSize:90,color:'#fff',opacity:cl((lt-.8)*3),transform:`scale(${pop((lt-.8)*2.4)})`}}>=</div>
    <div style={{flex:1,background:'#fff',borderRadius:36,padding:'30px 20px',textAlign:'center',transform:`translateY(${(1-ease(lt*2.4-.3))*150}px)`,opacity:ease(lt*2.6-.3),boxShadow:'0 30px 65px rgba(0,0,0,.42)',borderBottom:'14px solid #C2410C'}}>
     <div style={{fontSize:110}}>🎬</div>
     <div style={{fontFamily:FB,fontSize:56,color:'#111827'}}>VIDEO</div>
     <div style={{fontWeight:900,fontSize:34,color:'#C2410C'}}>wohi benefit ✅</div>
    </div>
   </div>
   <Stamp lt={lt} delay={1.6} text="JO LIKHA, WOHI DIKHAO! 🎯" color="#15803D" top={1250}/>
  </>}

  {scene===5&&<>
   <Phone lt={lt}>
    <Thumb emoji="🛑" label="SCROLL RUKA!" bg="linear-gradient(145deg,#4C1D95,#8B5CF6)"/>
    <TitleBar><span style={{background:'#FFD60A',borderRadius:10,padding:'2px 10px'}}>Secret benefit:</span> my new video</TitleBar>
   </Phone>
   <div style={{position:'absolute',left:290,top:1460,width:500,height:120,background:'#DC2626',borderRadius:999,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:FB,fontSize:72,color:'#fff',letterSpacing:2,transform:`scale(${pop((lt-1.1)*2.4)*(lt>1.9&&lt<2.25?.9:1)})`,opacity:cl((lt-1.1)*3),boxShadow:'0 28px 60px rgba(0,0,0,.45)',zIndex:20}}>▶ SUBSCRIBE</div>
   <Cursor x={800-ease((lt-1.4)/.5)*130} y={1600-ease((lt-1.4)/.5)*60} op={cl((lt-1.3)*3)} click={lt>1.9&&lt<2.25}/>
  </>}
  <Caption/>
 </AbsoluteFill>;};
