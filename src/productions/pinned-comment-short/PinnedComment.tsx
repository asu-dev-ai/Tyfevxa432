import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {WORDS, SENT_START, SENT_DUR, type Word} from './words';
import '../../fonts';
const FF='Inter, sans-serif'; const FB='"Bebas Neue", sans-serif';
const SAFE=56; const W=1080-SAFE*2;
const cl=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>1-Math.pow(1-cl(v),3);
const pop=(v:number)=>{const p=cl(v);return Math.max(.01,1+2.2*Math.pow(p-1,3)+1.2*Math.pow(p-1,2));};
const KEY=new Set(['video','pinned','comment','khali','saaf','sawal','rakho','jawab','asaan','log','baat','cheet','shuru','match','kare','mat','likho','ek','yehi','kaam']);
const Caption:React.FC=()=>{const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const s=WORDS.reduce<number>((a,w)=>t>=w.start-.1&&t<=w.end+.4?w.sent:a,0);if(!s)return null;
 const ws=WORDS.filter(w=>w.sent===s);let cur=ws.findIndex(w=>t>=w.start&&t<w.end);if(cur<0)cur=Math.max(0,ws.filter(w=>t>=w.end).length-1);
 const chunk=Math.floor(cur/3)*3;const show=ws.slice(chunk,chunk+3);
 return <div style={{position:'absolute',left:SAFE,width:W,bottom:52,display:'flex',justifyContent:'center',zIndex:90}}><div style={{background:'rgba(8,8,14,.95)',borderRadius:999,padding:'15px 30px',fontSize:45,fontWeight:600,fontFamily:FF,color:'#fff',whiteSpace:'nowrap',boxShadow:'0 16px 40px rgba(0,0,0,.4)'}}>{show.map((w:Word,i:number)=>{const gi=chunk+i;const is=gi===cur;const sp=t>=w.start;const k=KEY.has(w.w.toLowerCase().replace(/[:!?.,]/g,''));return <span key={i} style={is?{background:'#fff',color:'#0B0F19',fontWeight:800,borderRadius:10,padding:'3px 10px',margin:'0 3px'}:{color:k&&sp?'#FFD60A':sp?'#fff':'rgba(255,255,255,.42)',fontWeight:k&&sp?800:600,margin:'0 3px'}}>{w.w}</span>;})}</div></div>;};
const BG=[
 'linear-gradient(200deg,#0F172A,#334155 55%,#020617)',
 'radial-gradient(900px 900px at 15% 10%,#155E75 0%,#083344 55%,#02141B 100%)',
 'linear-gradient(200deg,#3B0764,#7E22CE 55%,#1E0533)',
 'linear-gradient(200deg,#450A0A,#991B1B 55%,#1F0303)',
 'radial-gradient(900px 900px at 50% 15%,#14532D 0%,#052E16 55%,#02120A 100%)'];
const HEAD=[['PINNED COMMENT','KHALI HAI?'],['EK SAAF SAWAL','WAHAN RAKHO'],['JAWAB AAYENGE','BAAT SHURU!'],['SAWAL VIDEO SE','MATCH KARE'],['EK SAWAL','SAAF SAWAL!']];
const ACC=['#FCA5A5','#67E8F9','#D8B4FE','#FCA5A5','#86EFAC'];
const Avatar:React.FC<{emoji:string;bg:string}>=({emoji,bg})=>(
 <div style={{width:96,height:96,borderRadius:48,background:bg,display:'flex',alignItems:'center',justifyContent:'center',fontSize:54,flexShrink:0}}>{emoji}</div>);
const Bubble:React.FC<{lt:number;delay:number;emoji:string;bg:string;name:string;text:string;pin?:boolean}>=({lt,delay,emoji,bg,name,text,pin})=>(
 <div style={{display:'flex',gap:22,alignItems:'flex-start',background:'#fff',borderRadius:36,padding:'26px 30px',boxSizing:'border-box',transform:`translateX(${(1-ease((lt-delay)*2.4))*-140}px)`,opacity:cl((lt-delay)*3),boxShadow:'0 26px 55px rgba(0,0,0,.4)',border:pin?'6px solid #FFD60A':'6px solid transparent'}}>
  <Avatar emoji={emoji} bg={bg}/>
  <div style={{flex:1}}>
   <div style={{display:'flex',gap:14,alignItems:'center'}}>
    <span style={{fontWeight:900,fontSize:36,color:'#111827'}}>{name}</span>
    {pin&&<span style={{background:'#FFD60A',color:'#111827',borderRadius:999,padding:'4px 20px',fontWeight:900,fontSize:30}}>📌 PINNED</span>}
   </div>
   <div style={{fontWeight:700,fontSize:42,color:'#374151',lineHeight:1.3,marginTop:6}}>{text}</div>
  </div>
 </div>);
const Stamp:React.FC<{lt:number;delay:number;text:string;color:string;top:number}>=({lt,delay,text,color,top})=>(
 <div style={{position:'absolute',left:90,width:900,top,background:color,borderRadius:36,padding:'26px 0',textAlign:'center',fontFamily:FB,fontSize:74,color:'#fff',transform:`scale(${pop((lt-delay)*2.4)}) rotate(2deg)`,opacity:cl((lt-delay)*3),boxShadow:'0 30px 65px rgba(0,0,0,.45)',zIndex:20}}>{text}</div>);
const Cursor:React.FC<{x:number;y:number;op:number;click?:boolean}>=({x,y,op,click})=>(
 <div style={{position:'absolute',left:x,top:y,zIndex:30,opacity:op,transform:`scale(${click?.82:1})`,filter:'drop-shadow(0 8px 14px rgba(0,0,0,.5))'}}>
  <svg width="76" height="98" viewBox="0 0 86 110"><path d="M4 4 L4 84 L28 62 L44 102 L62 94 L46 56 L78 56 Z" fill="#fff" stroke="#111" strokeWidth="6" strokeLinejoin="round"/></svg>
 </div>);

export const PinnedComment:React.FC=()=>{const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 let sent=1;SENT_START.forEach((s,i)=>{if(t>=s-.05)sent=i+1;});
 const scene=sent-1; const lt=t-SENT_START[sent-1];
 const fadeOut=scene===4?1-cl((t-(SENT_START[4]+SENT_DUR[4]+.15))/.65):1;
 const q='Tum pehle title likhte ho ya thumbnail banate ho?';
 const typed=q.slice(0,Math.floor(ease((lt-.6)/1.8)*q.length));
 return <AbsoluteFill style={{background:BG[scene],overflow:'hidden',fontFamily:FF,opacity:fadeOut}}>
  {Array.from({length:18}).map((_,i)=><div key={i} style={{position:'absolute',right:40+(i%3)*150,top:120+Math.floor(i/3)*310,fontSize:84,opacity:.07,transform:`rotate(${(i%3-1)*18}deg)`}}>💬</div>)}
  <div style={{position:'absolute',top:60,left:SAFE,width:W,textAlign:'center',zIndex:5}}>
   <div style={{display:'inline-flex',alignItems:'center',gap:16,background:'rgba(0,0,0,.45)',borderRadius:999,padding:'12px 30px',transform:`scale(${pop(lt*2.4)})`}}>
    <Img src={staticFile('title-hiding/youtube_official.svg')} style={{width:60,height:42}}/>
    <span style={{color:'#fff',fontWeight:900,fontSize:30,letterSpacing:2}}>COMMENT TIPS</span>
   </div>
   <div style={{marginTop:22,fontFamily:FB,fontSize:112,lineHeight:.95,color:'#fff',textShadow:'0 10px 30px rgba(0,0,0,.45)',transform:`translateY(${(1-ease(lt*2.2))*50}px)`,opacity:ease(lt*2.6)}}>{HEAD[scene][0]}</div>
   <div style={{fontFamily:FB,fontSize:96,lineHeight:.95,color:ACC[scene],textShadow:'0 10px 30px rgba(0,0,0,.45)',transform:`translateY(${(1-ease(lt*2.2-.25))*50}px)`,opacity:ease(lt*2.6-.3)}}>{HEAD[scene][1]}</div>
  </div>

  {scene===0&&<>
   <div style={{position:'absolute',left:SAFE,width:W,top:600,zIndex:10,display:'flex',flexDirection:'column',gap:28}}>
    <Bubble lt={lt} delay={0} emoji="🎬" bg="#DBEAFE" name="@YourChannel" text="Video lag gayi ✅"/>
    <div style={{border:'7px dashed rgba(255,255,255,.65)',borderRadius:36,padding:'44px 30px',textAlign:'center',background:'rgba(255,255,255,.06)',transform:`scale(${pop((lt-.7)*2.2)})`,opacity:cl((lt-.7)*3)}}>
     <div style={{fontSize:110}}>📌</div>
     <div style={{fontFamily:FB,fontSize:72,color:'#fff'}}>PINNED COMMENT: KHALI</div>
     <div style={{fontSize:90,transform:`scale(${pop((lt-1.3)*2.6)})`,opacity:cl((lt-1.3)*3)}}>❓</div>
    </div>
   </div>
   <Stamp lt={lt} delay={1.7} text="MAUQA KHO DIYA! 😑" color="#DC2626" top={1480}/>
  </>}

  {scene===1&&<>
   <div style={{position:'absolute',left:SAFE,width:W,top:620,zIndex:10,display:'flex',flexDirection:'column',gap:28}}>
    <Bubble lt={lt} delay={0} emoji="🎬" bg="#DBEAFE" name="@YourChannel" text={typed+(lt<2.6?'▌':'')} pin/>
    <div style={{textAlign:'center',fontWeight:900,fontSize:42,color:'#67E8F9',opacity:cl((lt-2.5)*3),transform:`translateY(${(1-ease(lt*2.4-2.5))*36}px)`}}>👆 jawab dena asaan hai</div>
   </div>
   <Stamp lt={lt} delay={2.7} text="SAAF SAWAL, ASAAN JAWAB ✅" color="#0E7490" top={1250}/>
  </>}

  {scene===2&&<>
   <div style={{position:'absolute',left:SAFE,width:W,top:560,zIndex:10,display:'flex',flexDirection:'column',gap:24}}>
    <Bubble lt={lt} delay={0} emoji="🎬" bg="#DBEAFE" name="@YourChannel" text="Title pehle ya thumbnail?" pin/>
    <Bubble lt={lt} delay={.55} emoji="🧑" bg="#FDE68A" name="@viewer1" text="Main pehle title likhta hoon!"/>
    <Bubble lt={lt} delay={1.05} emoji="👩" bg="#FBCFE8" name="@viewer2" text="Thumbnail pehle, phir title 😄"/>
    <Bubble lt={lt} delay={1.55} emoji="🧔" bg="#BBF7D0" name="@viewer3" text="Dono saath saath!"/>
   </div>
   <Stamp lt={lt} delay={1.85} text="BAAT CHEET SHURU! 💬" color="#7E22CE" top={1560}/>
  </>}

  {scene===3&&<>
   <div style={{position:'absolute',left:SAFE,width:W,top:570,zIndex:10,display:'flex',flexDirection:'column',gap:30}}>
    <div style={{position:'relative',opacity:cl(lt*3),transform:`translateX(${(1-ease(lt*2.4))*-140}px)`}}>
     <Bubble lt={lt} delay={0} emoji="🎬" bg="#FECACA" name="Video: Shorts tips" text="“Tumhara pasandeeda khana kya hai?”" pin/>
     <div style={{position:'absolute',right:26,top:-44,fontSize:120,transform:`scale(${pop((lt-.9)*2.6)})`,opacity:cl((lt-.9)*3)}}>❌</div>
    </div>
    <div style={{position:'relative',opacity:cl((lt-1.3)*3),transform:`translateX(${(1-ease((lt-1.3)*2.4))*140}px)`}}>
     <Bubble lt={lt} delay={1.3} emoji="🎬" bg="#BBF7D0" name="Video: Shorts tips" text="“Title pehle ya thumbnail?”" pin/>
     <div style={{position:'absolute',right:26,top:-44,fontSize:110,transform:`scale(${pop((lt-2.2)*2.6)})`,opacity:cl((lt-2.2)*3)}}>✅</div>
    </div>
   </div>
   <Stamp lt={lt} delay={2.6} text="MATCH WALA SAWAL HI RAKHO" color="#991B1B" top={1400}/>
  </>}

  {scene===4&&<>
   <div style={{position:'absolute',left:SAFE,width:W,top:590,zIndex:10,display:'flex',flexDirection:'column',gap:28}}>
    <Bubble lt={lt} delay={0} emoji="🎬" bg="#DBEAFE" name="@YourChannel" text="Title pehle ya thumbnail? 👇" pin/>
    <div style={{textAlign:'center',fontFamily:FB,fontSize:84,color:'#fff',opacity:cl((lt-.9)*3),transform:`scale(${pop((lt-.9)*2.4)})`,textShadow:'0 10px 30px rgba(0,0,0,.45)'}}>YEHI PINNED COMMENT KA KAAM HAI 📌</div>
   </div>
   <div style={{position:'absolute',left:290,top:1300,width:500,height:120,background:'#DC2626',borderRadius:999,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:FB,fontSize:72,color:'#fff',letterSpacing:2,transform:`scale(${pop((lt-1.6)*2.4)*(lt>2.4&&lt<2.75?.9:1)})`,opacity:cl((lt-1.6)*3),boxShadow:'0 28px 60px rgba(0,0,0,.45)',zIndex:20}}>▶ SUBSCRIBE</div>
   <Cursor x={810-ease((lt-1.9)/.5)*130} y={1440-ease((lt-1.9)/.5)*60} op={cl((lt-1.8)*3)} click={lt>2.4&&lt<2.75}/>
  </>}
  <Caption/>
 </AbsoluteFill>;};
