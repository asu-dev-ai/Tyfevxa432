import React from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {WORDS, SENT_START, type Word} from './words';
import '../../fonts';
const FF='Inter, sans-serif'; const FB='"Bebas Neue", sans-serif';
const SAFE=56; const W=1080-SAFE*2;
const clamp01=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>1-Math.pow(1-clamp01(v),3);
const pop=(v:number)=>{const p=clamp01(v);return Math.max(0.01,1+2.2*Math.pow(p-1,3)+1.2*Math.pow(p-1,2));};
const KEY=new Set(['video','ideas','youtube','free','viral','left','+','custom','feed','pin','prompt','copy','paste','your','topic','search','subscribers','views','next','comment']);
const CaptionBar:React.FC=()=>{
 const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const sent=WORDS.reduce<{n:number}|null>((a,w)=>(t>=w.start-0.1&&t<=w.end+0.4?{n:w.sent}:a),null);
 if(!sent)return null;
 const ws=WORDS.filter(w=>w.sent===sent.n);
 let cur=ws.findIndex(w=>t>=w.start&&t<w.end);
 if(cur<0){const sp=ws.map((w,i)=>t>=w.end?i:-1).filter(i=>i>=0);cur=sp.length?sp[sp.length-1]:0;}
 const chunk=Math.floor(cur/3)*3;const show=ws.slice(chunk,chunk+3);
 return <div style={{position:'absolute',left:SAFE,width:W,bottom:52,display:'flex',justifyContent:'center',zIndex:90}}>
  <div style={{background:'rgba(10,10,14,0.95)',borderRadius:999,padding:'15px 30px',fontSize:45,fontWeight:600,fontFamily:FF,color:'#FFF',maxWidth:W,boxSizing:'border-box',textAlign:'center',whiteSpace:'nowrap',boxShadow:'0 16px 40px rgba(0,0,0,0.35)'}}>
   {show.map((w:Word,i:number)=>{const gi=chunk+i;const isCur=gi===cur;const spoken=t>=w.start;const key=KEY.has(w.w.toLowerCase().replace(/[?,.]/g,''));
    return <span key={i} style={isCur?{background:'#FFF',color:'#0B0F19',fontWeight:800,borderRadius:10,padding:'3px 10px',margin:'0 3px'}:{color:key&&spoken?'#FFD60A':spoken?'#FFF':'rgba(255,255,255,0.42)',fontWeight:key&&spoken?800:600,margin:'0 3px'}}>{w.w}</span>;})}
  </div></div>;
};
const Chip:React.FC<{children:React.ReactNode;at:number;lt:number;until?:number;bg?:string;bottom?:number;fontSize?:number}>=({children,at,lt,until=999,bg='#111',bottom=230,fontSize=54})=>{
 if(lt<at||lt>=until)return null;
 return <div style={{position:'absolute',left:0,right:0,bottom,display:'flex',justifyContent:'center',zIndex:80}}>
  <div style={{background:bg,color:'#FFF',borderRadius:999,padding:'20px 42px',fontSize,fontWeight:800,fontFamily:FF,transform:`scale(${pop((lt-at)/0.4)})`,boxShadow:'0 22px 50px rgba(0,0,0,0.28)',whiteSpace:'nowrap'}}>{children}</div></div>;
};
// user clip ONLY where its concept matches the VO line
const PhoneClip:React.FC<{src:number;rate:number;lt:number;dur:number;dim?:number}>=({src,rate,lt,dur,dim=1})=>{
 const zoom=1+0.04*ease(lt/Math.max(dur,0.1));
 return <div style={{position:'absolute',left:150,top:24,width:780,height:1755,borderRadius:44,overflow:'hidden',boxShadow:'0 36px 90px rgba(0,0,0,0.28)',background:'#000'}}>
  <div style={{width:'100%',height:'100%',transform:`scale(${zoom})`,opacity:dim}}>
   <OffthreadVideo src={staticFile('custom-feed-v3/user.mp4')} startFrom={Math.round(src*60)} playbackRate={rate} muted style={{width:'100%',height:'100%',objectFit:'cover'}}/>
  </div></div>;
};
const Dots:React.FC<{color:string}>=({color})=><div style={{position:'absolute',inset:0,backgroundImage:`radial-gradient(${color} 3px, transparent 3px)`,backgroundSize:'64px 64px',opacity:0.5}}/>;
const Scene:React.FC<{si:number}>=({si})=>{
 const f=useCurrentFrame();const{fps}=useVideoConfig();const lt=f/fps;
 const dur=(si<6?SENT_START[si+1]:lt+1)-SENT_START[si];
 if(si===0){ // REMOTION concept: empty idea board -> bulb -> FREE VIRAL VIDEO IDEAS + trend
  const bulb=pop((lt-3.4)/0.5); const glow=0.5+0.5*Math.sin(lt*4);
  const cards=['?','?','?'];
  return <AbsoluteFill style={{background:'linear-gradient(180deg,#0B1026,#1B1040)',overflow:'hidden',fontFamily:FF}}>
   <Dots color="rgba(255,255,255,0.14)"/>
   <div style={{position:'absolute',top:150,left:0,right:0,textAlign:'center',fontFamily:FB,fontSize:118,color:'#FFF',lineHeight:1.02,transform:`scale(${pop(lt/0.45)})`}}>VIDEO IDEAS<br/><span style={{color:'#FF4D4D'}}>NAHI MIL RAHE?</span></div>
   <div style={{position:'absolute',top:500,left:0,right:0,display:'flex',justifyContent:'center',gap:36}}>
    {cards.map((c,i)=><div key={i} style={{width:230,height:300,borderRadius:32,background:'rgba(255,255,255,0.08)',border:'4px dashed rgba(255,255,255,0.35)',display:'flex',alignItems:'center',justifyContent:'center',fontFamily:FB,fontSize:150,color:'rgba(255,255,255,0.5)',transform:`translateY(${Math.sin(lt*2+i)*14}px) rotate(${(i-1)*4}deg) scale(${pop((lt-0.5-i*0.25)/0.4)})`}}>{c}</div>)}
   </div>
   {lt>3.3?<div style={{position:'absolute',top:880,left:0,right:0,textAlign:'center',fontSize:190,transform:`scale(${bulb})`,filter:`drop-shadow(0 0 ${40+50*glow}px rgba(255,213,0,0.9))`}}>💡</div>:null}
   <Chip at={4.3} lt={lt} bg="#16A34A" bottom={560} fontSize={52}>FREE VIRAL VIDEO IDEAS</Chip>
   <svg style={{position:'absolute',left:90,bottom:300,width:900,height:220,zIndex:60}} viewBox="0 0 900 220">
    <polyline points="20,190 300,120 520,150 860,30" fill="none" stroke="#00E68C" strokeWidth="22" strokeLinecap="round" strokeDasharray="1100" strokeDashoffset={1100*(1-ease((lt-5.2)/1.4))}/>
    <polygon points="860,30 790,34 842,96" fill="#00E68C" opacity={ease((lt-6.3)/0.3)}/>
   </svg>
  </AbsoluteFill>;
 }
 if(si===1){ // user clip: YouTube home, + top-left
  const ring=ease((lt-1.6)/0.35); const tap=ease((lt-3.0)/0.3);
  return <AbsoluteFill style={{background:'linear-gradient(180deg,#F7FAFF,#DCEAFF)',overflow:'hidden',fontFamily:FF}}>
   <PhoneClip src={0.1} rate={0.32} lt={lt} dur={dur}/>
   {ring>0?<div style={{position:'absolute',left:172-58,top:166-58,width:116,height:116,borderRadius:999,border:'10px solid #FF0000',zIndex:80,transform:`scale(${(0.6+0.4*ring)*(1-0.14*Math.sin(tap*Math.PI))})`,opacity:ring,boxShadow:'0 0 0 12px rgba(255,0,0,0.18)'}}/>:null}
   {tap>0?<div style={{position:'absolute',left:172-16,top:166-16,width:32,height:32,borderRadius:999,background:'#FF0000',zIndex:81,transform:`scale(${1+2.4*tap})`,opacity:1-tap}}/>:null}
   <Chip at={1.65} lt={lt}>Upar left  +</Chip>
  </AbsoluteFill>;
 }
 if(si===2){ // user clip custom-feed sheet + REMOTION pinned-comment card (not in user video)
  const copy=ease((lt-3.0)/0.4);
  return <AbsoluteFill style={{background:'linear-gradient(180deg,#FFFFFF,#ECECF1)',overflow:'hidden',fontFamily:FF}}>
   <PhoneClip src={1.2} rate={0.38} lt={lt} dur={dur} dim={lt>1.4?0.55:1}/>
   {lt>1.4?<div style={{position:'absolute',left:110,right:110,top:620,background:'#FFF',borderRadius:40,padding:'44px 48px',zIndex:80,transform:`translateY(${(1-ease((lt-1.4)/0.45))*120}px) scale(${pop((lt-1.4)/0.45)})`,boxShadow:'0 34px 80px rgba(0,0,0,0.32)'}}>
    <div style={{fontSize:42,fontWeight:800,color:'#FF0000'}}>📌 PINNED COMMENT</div>
    <div style={{fontSize:46,fontWeight:600,color:'#222',marginTop:18,lineHeight:1.35}}>Find outlier videos in <b>[Your Topic]</b>…</div>
    <div style={{marginTop:30,display:'inline-block',background:copy>0.5?'#16A34A':'#111',color:'#FFF',borderRadius:999,padding:'18px 44px',fontSize:48,fontWeight:800,transform:`scale(${1+0.12*Math.sin(copy*Math.PI)})`}}>{copy>0.5?'✓ Copied':'Copy'}</div>
   </div>:null}
   <Chip at={0.2} until={1.4} lt={lt}>Custom Feed</Chip>
  </AbsoluteFill>;
 }
 if(si===3){ // user clip: typing prompt / topic / search
  return <AbsoluteFill style={{background:'linear-gradient(180deg,#FFFBEF,#FFEFC0)',overflow:'hidden',fontFamily:FF}}>
   <PhoneClip src={2.8} rate={0.72} lt={lt} dur={dur}/>
   <Chip at={0.2} until={1.5} lt={lt}>Prompt paste</Chip>
   <Chip at={1.5} until={3.5} lt={lt} bg="#B45309">Your Topic → apna topic</Chip>
   <Chip at={3.5} lt={lt} bg="#FF0000">Search →</Chip>
  </AbsoluteFill>;
 }
 if(si===4){ // user clip results + REMOTION subs-vs-views bars
  const grow=ease((lt-2.4)/1.6);
  return <AbsoluteFill style={{background:'linear-gradient(180deg,#F2FFF6,#D2F5DF)',overflow:'hidden',fontFamily:FF}}>
   <PhoneClip src={8.6} rate={0.85} lt={lt} dur={dur} dim={0.6}/>
   <div style={{position:'absolute',left:0,right:0,bottom:330,display:'flex',justifyContent:'center',alignItems:'flex-end',gap:80,zIndex:80}}>
    <div style={{textAlign:'center'}}><div style={{width:130,height:80,borderRadius:'18px 18px 0 0',background:'#6B7280',margin:'0 auto',transform:`scaleY(${pop((lt-1.6)/0.4)})`,transformOrigin:'bottom',boxShadow:'0 16px 36px rgba(0,0,0,0.3)'}}/><div style={{fontSize:38,fontWeight:800,color:'#FFF',marginTop:14,background:'rgba(0,0,0,0.7)',borderRadius:999,padding:'6px 20px'}}>subscribers kam</div></div>
    <div style={{textAlign:'center'}}><div style={{width:130,height:80+320*grow,borderRadius:'18px 18px 0 0',background:'linear-gradient(180deg,#FF4D4D,#D90000)',margin:'0 auto',boxShadow:'0 20px 44px rgba(217,0,0,0.45)'}}/><div style={{fontSize:38,fontWeight:800,color:'#FFF',marginTop:14,background:'rgba(0,0,0,0.7)',borderRadius:999,padding:'6px 20px'}}>views zyada</div></div>
   </div>
   <Chip at={2.4} lt={lt} bg="#D90000" bottom={880} fontSize={64}>VIEWS &gt;&gt; SUBSCRIBERS</Chip>
  </AbsoluteFill>;
 }
 if(si===5){ // REMOTION concept: winning topic card -> your own video -> viral
  const rocket=ease((lt-4.6)/1.8);
  return <AbsoluteFill style={{background:'linear-gradient(180deg,#160B2E,#3B1163)',overflow:'hidden',fontFamily:FF}}>
   <Dots color="rgba(255,255,255,0.12)"/>
   <div style={{position:'absolute',top:170,left:110,right:110,background:'#FFF',borderRadius:44,padding:'46px 50px',textAlign:'center',zIndex:70,transform:`scale(${pop(lt/0.45)}) rotate(-2deg)`,boxShadow:'0 34px 80px rgba(0,0,0,0.4)'}}>
    <div style={{fontSize:110}}>🏆</div>
    <div style={{fontFamily:FB,fontSize:92,color:'#111',lineHeight:1.05}}>SAB SE ZYADA<br/>VIEWS WALA TOPIC</div>
   </div>
   <div style={{position:'absolute',top:830,left:0,right:0,textAlign:'center',fontSize:90,color:'#FFD60A',fontWeight:900,opacity:ease((lt-2.2)/0.4),transform:`translateY(${(1-ease((lt-2.2)/0.4))*-40}px)`}}>↓</div>
   <div style={{position:'absolute',top:970,left:170,right:170,background:'linear-gradient(135deg,#FF0000,#B3001B)',borderRadius:44,padding:'48px 40px',textAlign:'center',zIndex:70,transform:`scale(${pop((lt-2.6)/0.45)})`,boxShadow:'0 34px 80px rgba(255,0,0,0.4)'}}>
    <div style={{fontSize:120,color:'#FFF'}}>▶</div>
    <div style={{fontFamily:FB,fontSize:88,color:'#FFF'}}>APNA KHUD KA VIDEO</div>
   </div>
   {lt>4.6?<div style={{position:'absolute',right:120+rocket*160,bottom:340+rocket*620,fontSize:150,zIndex:80,transform:`rotate(18deg) scale(${pop((lt-4.6)/0.4)})`}}>🚀</div>:null}
   <Chip at={5.4} lt={lt} bg="#7C3AED" bottom={300} fontSize={58}>Next viral video?</Chip>
  </AbsoluteFill>;
 }
 // REMOTION CTA
 return <AbsoluteFill style={{background:'linear-gradient(180deg,#FFF7F7,#FFE1E1)',overflow:'hidden',fontFamily:FF}}>
  <Dots color="rgba(255,0,0,0.10)"/>
  <div style={{position:'absolute',top:420,left:100,right:100,background:'#FFF',borderRadius:48,padding:'60px 56px',textAlign:'center',zIndex:70,transform:`scale(${pop(lt/0.45)})`,boxShadow:'0 34px 80px rgba(0,0,0,0.25)'}}>
   <div style={{fontSize:130}}>💬</div>
   <div style={{fontFamily:FB,fontSize:104,color:'#111',lineHeight:1.08,marginTop:20}}>TUM IDEA KAHAN SE<br/>LE RAHE HO?</div>
  </div>
  <Chip at={1.5} lt={lt} bg="#FF0000" bottom={520} fontSize={60}>Comment mein batao 👇</Chip>
 </AbsoluteFill>;
};
export const CustomFeedV3:React.FC=()=>{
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
