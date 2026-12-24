import React from 'react';
import {AbsoluteFill,useCurrentFrame,useVideoConfig} from 'remotion';
import {WORDS,SENT_START,type Word} from './words';
import '../../fonts';
const FF='Inter, sans-serif';const FB='"Bebas Neue", sans-serif';const SAFE=56;const W=1080-SAFE*2;
const cl=(v:number)=>Math.max(0,Math.min(1,v));const ease=(v:number)=>1-Math.pow(1-cl(v),3);
const pop=(v:number)=>{const p=cl(v);return Math.max(.01,1+2.2*Math.pow(p-1,3)+1.2*Math.pow(p-1,2));};
const KEY=new Set(['shorts','teen','minute','vertical','square','video','ek','lambi','copyright','claim','block','play','recommend','paisa','resolve','chhoti','rule','music','clip','haq','comment']);
const Caption:React.FC=()=>{const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const s=WORDS.reduce<number>((a,w)=>t>=w.start-.1&&t<=w.end+.4?w.sent:a,0);if(!s)return null;
 const ws=WORDS.filter(w=>w.sent===s);let cur=ws.findIndex(w=>t>=w.start&&t<w.end);if(cur<0)cur=Math.max(0,ws.filter(w=>t>=w.end).length-1);
 const chunk=Math.floor(cur/3)*3;const show=ws.slice(chunk,chunk+3);
 return <div style={{position:'absolute',left:SAFE,width:W,bottom:52,display:'flex',justifyContent:'center',zIndex:90}}><div style={{background:'rgba(4,20,18,.96)',borderRadius:999,padding:'15px 30px',fontSize:45,fontWeight:600,fontFamily:FF,color:'#fff',whiteSpace:'nowrap',boxShadow:'0 16px 40px rgba(0,0,0,.45)'}}>{show.map((w:Word,i:number)=>{const gi=chunk+i;const is=gi===cur;const sp=t>=w.start;const k=KEY.has(w.w.toLowerCase().replace(/[?,.]/g,''));return <span key={i} style={is?{background:'#fff',color:'#04211D',fontWeight:800,borderRadius:10,padding:'3px 10px',margin:'0 3px'}:{color:k&&sp?'#D9F99D':sp?'#fff':'rgba(255,255,255,.42)',fontWeight:k&&sp?800:600,margin:'0 3px'}}>{w.w}</span>;})}</div></div>;};
// teal/lime workshop world — alag Copyright(building)/Related(door-theatre)/BestUpload se
const BG=['linear-gradient(165deg,#04211D,#0F766E 58%,#052E2B)','linear-gradient(165deg,#052E16,#15803D 55%,#04211D)','linear-gradient(165deg,#1C0A0A,#991B1B 55%,#04211D)','linear-gradient(165deg,#111827,#7F1D1D 60%,#04211D)','linear-gradient(165deg,#04211D,#166534 58%,#0B2E1F)','linear-gradient(165deg,#0B2E1F,#0E7490 58%,#04211D)','linear-gradient(165deg,#04211D,#65A30D 60%,#1A2E05)'];
const HEAD=[['SHORTS 3 MINUTE','KA HO SAKTA HAI? ⏱️'],['VERTICAL + SQUARE','3 MINUTE TAK ✅'],['1 MINUTE SE LAMBI','CLAIM = BLOCK 🚫'],['TEEN CHEEZEIN BAND','JAB TAK RESOLVE NA HO 🔒'],['1 MINUTE SE CHHOTI','KOI CHANGE NAHI 🛡️'],['LAMBI SHORT BANAO','HAQ PEHLE CHECK KARO ✔️'],['TUM BANAOGE?','COMMENT KARO 💬']];
const Ruler:React.FC<{p:number;top:number}>=({p,top})=>{ // p 0..1 = 60s..180s stretch
 const wdt=430+480*ease(p);
 return <div style={{position:'absolute',left:(1080-wdt)/2,top,width:wdt,height:104,background:'#FDE68A',borderRadius:18,boxShadow:'0 24px 50px rgba(0,0,0,.42)',overflow:'hidden'}}>
  {Array.from({length:19}).map((_,i)=><div key={i} style={{position:'absolute',left:18+i*((wdt-36)/18),top:0,width:5,height:i%6===0?46:26,background:'#92400E'}}/>)}
  <div style={{position:'absolute',left:16,bottom:10,fontFamily:FB,fontSize:42,color:'#78350F'}}>0</div>
  <div style={{position:'absolute',left:16+(wdt-36)/3-34,bottom:10,fontFamily:FB,fontSize:42,color:'#B91C1C'}}>60s</div>
  <div style={{position:'absolute',right:16,bottom:10,fontFamily:FB,fontSize:42,color:'#166534',opacity:cl(p*3)}}>180s</div>
 </div>;};
const Stopwatch:React.FC<{label:string;lt:number;color:string;size?:number}>=({label,lt,color,size=520})=>(
 <div style={{width:size,height:size,borderRadius:size/2,background:'#fff',border:`26px solid ${color}`,boxSizing:'border-box',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',boxShadow:'0 36px 80px rgba(0,0,0,.5)',transform:`scale(${pop(lt*1.7)})`,position:'relative'}}>
  <div style={{position:'absolute',top:-64,width:110,height:44,background:color,borderRadius:16}}/>
  <div style={{fontFamily:FB,fontSize:size*.34,color:'#0F172A',lineHeight:1}}>{label}</div>
  <div style={{fontWeight:900,fontSize:36,color}}>⏱️ SHORTS TIME</div>
 </div>);
const Phone:React.FC<{h:number;label:string;color:string;emoji:string;lt:number}>=({h,label,color,emoji,lt})=>(
 <div style={{width:330,height:h,background:'#0F172A',borderRadius:44,padding:16,boxSizing:'border-box',boxShadow:'0 32px 70px rgba(0,0,0,.5)',transform:`translateY(${(1-ease(lt*2))*110}px)`,opacity:ease(lt*2.5)}}>
  <div style={{height:'100%',borderRadius:32,background:color,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:8}}>
   <div style={{fontSize:104}}>{emoji}</div><div style={{fontFamily:FB,fontSize:62,color:'#fff',lineHeight:.95,textAlign:'center'}}>{label}</div>
  </div></div>);
export const ThreeMinuteShorts:React.FC=()=>{const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 let scene=0;SENT_START.forEach((s,i)=>{if(t>=s-.05)scene=i;});
 const lt=t-SENT_START[scene];
 const secs=Math.round(60+120*ease((lt-0.4)/2.2));
 const mm=Math.floor(secs/60),ss=String(secs%60).padStart(2,'0');
 return <AbsoluteFill style={{background:BG[scene],overflow:'hidden',fontFamily:FF}}>
  {Array.from({length:9}).map((_,i)=><div key={i} style={{position:'absolute',left:-80+i*140,top:0,width:54,height:1920,background:'rgba(255,255,255,.045)',transform:'rotate(9deg)'}}/>)}
  <div style={{position:'absolute',top:64,left:SAFE,width:W,textAlign:'center',zIndex:5}}>
   <div style={{display:'inline-block',background:'#A3E635',color:'#1A2E05',borderRadius:999,padding:'8px 30px',fontWeight:900,fontSize:30,letterSpacing:2,transform:`scale(${pop(lt*2.2)})`}}>📏 60 SECOND KHATAM?</div>
   <div style={{marginTop:20,fontFamily:FB,fontSize:100,lineHeight:.95,color:'#fff',textShadow:'0 10px 30px rgba(0,0,0,.45)',transform:`translateY(${(1-ease(lt*2))*50}px)`,opacity:ease(lt*2.5)}}>{HEAD[scene][0]}</div>
   <div style={{fontFamily:FB,fontSize:82,lineHeight:.95,color:'#D9F99D',textShadow:'0 10px 30px rgba(0,0,0,.45)',transform:`translateY(${(1-ease(lt*2-.25))*50}px)`,opacity:ease(lt*2.5-.3)}}>{HEAD[scene][1]}</div>
  </div>
  {scene===0&&<><div style={{position:'absolute',left:280,top:560}}><Stopwatch label="0:60" lt={lt} color="#0F766E"/></div>
   <Ruler p={(lt-1.6)/2} top={1210}/>
   <div style={{position:'absolute',left:0,right:0,top:1390,textAlign:'center',fontFamily:FB,fontSize:130,color:'#A3E635',transform:`scale(${pop((lt-2.6)*2.4)}) rotate(-4deg)`,opacity:cl((lt-2.6)*3),textShadow:'0 12px 34px rgba(0,0,0,.5)'}}>HAAN! ✅</div></>}
  {scene===1&&<><div style={{position:'absolute',left:96,width:888,top:540,display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
    <Phone h={760} label="VERTICAL" color="linear-gradient(165deg,#0F766E,#65A30D)" emoji="📱" lt={lt}/>
    <Phone h={430} label="SQUARE" color="linear-gradient(165deg,#0E7490,#0F766E)" emoji="⬛" lt={lt-.35}/>
   </div>
   <Ruler p={(lt-.3)/2.4} top={1370}/>
   <div style={{position:'absolute',left:0,right:0,top:1510,textAlign:'center',fontFamily:FB,fontSize:104,color:'#fff',opacity:cl((lt-.6)*3)}}>{mm}:{ss} <span style={{color:'#A3E635'}}>= SHORTS</span></div></>}
  {scene===2&&<><div style={{position:'absolute',left:150,top:560,width:780,height:880,background:'rgba(255,255,255,.96)',borderRadius:40,padding:'36px 40px',boxSizing:'border-box',boxShadow:'0 34px 75px rgba(0,0,0,.5)',transform:`scale(${pop(lt*1.7)})`}}>
    <div style={{position:'relative',height:560,background:'linear-gradient(180deg,#FEE2E2 0 55%,#DCFCE7 55% 100%)',borderRadius:26,overflow:'hidden'}}>
     <div style={{position:'absolute',left:0,right:0,top:'55%',height:8,background:'#DC2626'}}/>
     <div style={{position:'absolute',right:22,top:'47%',background:'#DC2626',color:'#fff',fontFamily:FB,fontSize:44,padding:'4px 20px',borderRadius:999}}>1:00 LINE</div>
     <div style={{position:'absolute',left:250,top:560-300*ease((lt-.5)/1.8)-190,width:280,height:380,background:'#0F172A',borderRadius:34,display:'flex',alignItems:'center',justifyContent:'center',fontSize:120}}>📱</div>
    </div>
    <div style={{marginTop:26,textAlign:'center',fontFamily:FB,fontSize:70,color:'#991B1B',transform:`scale(${pop((lt-2.2)*2.4)})`,opacity:cl((lt-2.2)*3)}}>🏷️ COPYRIGHT CLAIM</div>
   </div>
   <div style={{position:'absolute',left:0,right:0,top:1490,textAlign:'center',fontSize:118,transform:`scale(${pop((lt-3.4)*2.4)})`,opacity:cl((lt-3.4)*3)}}>🌍🚫</div></>}
  {scene===3&&<><div style={{position:'absolute',left:96,width:888,top:560,display:'flex',flexDirection:'column',gap:44}}>
    {[['▶️','PLAY NAHI'],['📈','RECOMMEND NAHI'],['💸','PAISA NAHI']].map((c,i)=><div key={i} style={{background:'#fff',borderRadius:34,padding:'52px 44px',display:'flex',alignItems:'center',gap:28,transform:`translateX(${(1-ease(lt*2-i*.55))*(i%2?760:-760)}px)`,opacity:ease(lt*2.5-i*.55),boxShadow:'0 26px 55px rgba(0,0,0,.42)'}}>
      <div style={{fontSize:110}}>{c[0]}</div><div style={{fontFamily:FB,fontSize:88,color:'#991B1B'}}>{c[1]}</div>
      <div style={{marginLeft:'auto',fontSize:84,transform:`scale(${pop((lt-1.1-i*.55)*2.6)})`,opacity:cl((lt-1.1-i*.55)*3)}}>🔒</div></div>)}
   </div>
   <div style={{position:'absolute',left:0,right:0,top:1520,textAlign:'center',fontFamily:FB,fontSize:92,color:'#FCA5A5',opacity:cl((lt-2.8)*3)}}>CLAIM RESOLVE = UNLOCK 🔓</div></>}
  {scene===4&&<><div style={{position:'absolute',left:96,width:888,top:580,display:'flex',justifyContent:'space-between',alignItems:'center'}}>
    <Phone h={640} label="0:45 SHORT" color="linear-gradient(165deg,#166534,#65A30D)" emoji="📱" lt={lt}/>
    <div style={{width:430,textAlign:'center',transform:`scale(${pop((lt-.9)*2)})`,opacity:cl((lt-.9)*3)}}>
     <div style={{fontSize:220}}>🛡️</div>
     <div style={{fontFamily:FB,fontSize:76,color:'#BBF7D0',lineHeight:.95}}>SAFE ZONE</div>
     <div style={{fontWeight:900,fontSize:38,color:'#fff',marginTop:10}}>ye rule nahi lagta</div>
    </div></div>
   <Ruler p={0} top={1400}/>
   <div style={{position:'absolute',left:0,right:0,top:1540,textAlign:'center',fontFamily:FB,fontSize:80,color:'#fff',opacity:cl((lt-1.9)*3)}}>60s SE NEECHE = <span style={{color:'#A3E635'}}>NO CHANGE</span></div></>}
  {scene===5&&<><div style={{position:'absolute',left:110,top:560,width:860,background:'rgba(255,255,255,.97)',borderRadius:40,padding:'56px 52px',boxSizing:'border-box',boxShadow:'0 34px 75px rgba(0,0,0,.5)',transform:`translateY(${(1-ease(lt*2))*130}px)`,opacity:ease(lt*2.5)}}>
    <div style={{fontFamily:FB,fontSize:72,color:'#0F766E',textAlign:'center',marginBottom:26}}>PEHLE CHECK ✔️</div>
    {[['🎵','MUSIC KA HAQ'],['🎬','CLIP KA HAQ']].map((c,i)=><div key={i} style={{display:'flex',alignItems:'center',gap:26,background:'#F0FDF4',borderRadius:28,padding:'48px 38px',marginBottom:34,transform:`scale(${pop((lt-.8-i*.8)*2.2)})`,opacity:cl((lt-.8-i*.8)*3)}}>
      <div style={{fontSize:88}}>{c[0]}</div><div style={{fontFamily:FB,fontSize:72,color:'#14532D'}}>{c[1]}</div>
      <div style={{marginLeft:'auto',fontSize:80}}>✅</div></div>)}
   </div>
   <div style={{position:'absolute',left:0,right:0,top:1500,textAlign:'center',fontFamily:FB,fontSize:104,color:'#D9F99D',transform:`translateY(${Math.sin(f/8)*12}px)`,opacity:cl((lt-2.4)*3)}}>PHIR LAMBI SHORT 🚀</div></>}
  {scene===6&&<><div style={{position:'absolute',left:280,top:560}}><Stopwatch label="3:00" lt={lt} color="#65A30D"/></div>
   <Ruler p={1} top={1210}/>
   <div style={{position:'absolute',left:0,right:0,top:1390,textAlign:'center',fontFamily:FB,fontSize:104,color:'#fff',transform:`translateY(${Math.sin(f/7)*14}px) scale(${pop((lt-1.4)*2.4)})`,opacity:cl((lt-1.4)*3)}}>💬 COMMENT KARO</div></>}
  <Caption/>
 </AbsoluteFill>;};
