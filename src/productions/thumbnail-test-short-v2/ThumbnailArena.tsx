import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {WORDS, SENT_START, type Word} from './words';
import '../../fonts';
const FF='Inter, sans-serif'; const FB='"Bebas Neue", sans-serif';
const SAFE=64; const W=1080-SAFE*2;
const clamp01=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>1-Math.pow(1-clamp01(v),3);
const pop=(v:number)=>{const p=clamp01(v);return 1+2.2*Math.pow(p-1,3)+1.2*Math.pow(p-1,2);};
const KEY=new Set(['thumbnail','guess','youtube','test','studio','a/b','testing','teen','title','compare','hafton','watch','time','winner','feature','computer','shorts','nahi']);
const CaptionBar:React.FC=()=>{
 const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const sent=WORDS.reduce<{n:number}|null>((a,w)=>(t>=w.start-0.1&&t<=w.end+0.3?{n:w.sent}:a),null);
 if(!sent)return null;
 const ws=WORDS.filter(w=>w.sent===sent.n);
 let cur=ws.findIndex(w=>t>=w.start&&t<w.end);
 if(cur<0){const sp=ws.map((w,i)=>t>=w.end?i:-1).filter(i=>i>=0);cur=sp.length?sp[sp.length-1]:0;}
 const chunk=Math.floor(cur/3)*3;const show=ws.slice(chunk,chunk+3);
 return <div style={{position:'absolute',left:SAFE,width:W,bottom:44,display:'flex',justifyContent:'center',zIndex:60}}>
  <div style={{background:'rgba(4,4,10,0.94)',border:'2px solid rgba(245,197,24,0.65)',borderRadius:999,padding:'13px 26px',fontSize:42,fontWeight:600,fontFamily:FF,color:'#F4F1E8',maxWidth:W,boxSizing:'border-box',textAlign:'center',whiteSpace:'nowrap',overflow:'hidden'}}>
   {show.map((w:Word,i:number)=>{const gi=chunk+i;const isCur=gi===cur;const spoken=t>=w.start;const key=KEY.has(w.w.toLowerCase().replace(/[?,.]/g,''));
    return <span key={i} style={isCur?{background:'#FFF',color:'#0B0F19',fontWeight:800,borderRadius:10,padding:'3px 10px',margin:'0 3px'}:{color:key&&spoken?'#F5C518':spoken?'#F4F1E8':'rgba(244,241,232,0.4)',fontWeight:key&&spoken?800:600,margin:'0 3px'}}>{w.w}</span>;})}
  </div></div>;
};
const PlayBadge:React.FC<{s:number}>=({s})=>(
 <div style={{width:s,height:s*0.72,borderRadius:s*0.22,background:'#FF0000',display:'flex',alignItems:'center',justifyContent:'center',boxShadow:'0 10px 30px rgba(0,0,0,0.5)',flexShrink:0}}>
  <div style={{width:0,height:0,borderTop:`${s*0.18}px solid transparent`,borderBottom:`${s*0.18}px solid transparent`,borderLeft:`${s*0.3}px solid #FFF`,marginLeft:s*0.07}}/>
 </div>);
export const ThumbnailArena:React.FC=()=>{
 const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const sentIdx=SENT_START.reduce((a,s,i)=>t>=s?i:a,0);
 const sweep=Math.sin(t*0.85)*16;
 const cone=(x:number,rot:number,color:string,op:number)=>(
  <div style={{position:'absolute',left:x,top:0,width:340,height:1420,background:`linear-gradient(180deg,${color},transparent 78%)`,clipPath:'polygon(42% 0,58% 0,100% 100%,0 100%)',transform:`rotate(${rot}deg)`,transformOrigin:'50% 0',opacity:op,pointerEvents:'none'}}/>);
 const contestant=(opts:{x:number,y:number,w:number,h:number,letter:string,label:string,grad:string,at:number,dim?:number,rise?:number,official?:boolean,badge?:string,badgeColor?:string,tilt?:number})=>{
  const p=ease((t-opts.at)/0.5); if(p<=0)return null;
  const dim=opts.dim??0;
  return <div style={{position:'absolute',left:opts.x,top:opts.y-(opts.rise??0),width:opts.w,opacity:p,transform:`translateY(${(1-p)*90}px) rotate(${opts.tilt??0}deg)`,zIndex:10}}>
   <div style={{width:opts.w,height:opts.h,borderRadius:30,overflow:'hidden',border:`5px solid ${dim>0.4?'rgba(255,255,255,0.35)':'#F5C518'}`,background:opts.grad,boxSizing:'border-box',position:'relative',filter:`brightness(${1-dim*0.55}) saturate(${1-dim*0.7})`,boxShadow:'0 30px 70px rgba(0,0,0,0.65)'}}>
    {opts.official?<div style={{position:'absolute',left:14,right:14,top:14,height:opts.h*0.52,borderRadius:18,overflow:'hidden',background:'#FFF'}}>
      <Img src={staticFile('thumbnail-test/youtube_ab_test_official.png')} style={{width:'100%',height:'100%',objectFit:'cover',objectPosition:'50% 18%'}}/></div>
     :<div style={{position:'absolute',left:0,right:0,top:26,display:'flex',justifyContent:'center'}}><PlayBadge s={opts.w*0.42}/></div>}
    <div style={{position:'absolute',left:0,right:0,bottom:16,textAlign:'center',fontFamily:FB,fontSize:opts.w*0.34,lineHeight:0.9,color:'#FFF',textShadow:'0 5px 22px rgba(0,0,0,0.6)'}}>{opts.letter}</div>
    {opts.badge?<div style={{position:'absolute',right:12,top:12,background:opts.badgeColor??'#3ED97E',color:'#06130B',fontWeight:900,fontSize:30,borderRadius:999,padding:'6px 16px',whiteSpace:'nowrap'}}>{opts.badge}</div>:null}
   </div>
   <div style={{marginTop:14,textAlign:'center',fontWeight:900,fontSize:34,letterSpacing:2,color:dim>0.4?'rgba(255,255,255,0.55)':'#FFF',whiteSpace:'nowrap'}}>{opts.label}</div>
  </div>;};
 const podium=(x:number,w:number,h:number,at:number,num:string,color:string,riseExtra=0)=>{
  const p=ease((t-at)/0.55); if(p<=0)return null;
  const hh=(h+riseExtra)*p;
  return <div style={{position:'absolute',left:x,bottom:1920-1520,width:w,height:hh,zIndex:5}}>
   <div style={{position:'absolute',left:-12,right:-12,top:0,height:26,borderRadius:10,background:color,boxShadow:'0 8px 24px rgba(0,0,0,0.5)'}}/>
   <div style={{position:'absolute',left:0,right:0,top:20,bottom:0,background:'linear-gradient(180deg,#2B2F45,#12141F)',border:'3px solid rgba(255,255,255,0.25)',borderTop:'none',borderRadius:'0 0 18px 18px',display:'flex',alignItems:'center',justifyContent:'center',boxSizing:'border-box'}}>
    <div style={{fontFamily:FB,fontSize:92,color:'rgba(255,255,255,0.9)'}}>{num}</div></div>
  </div>;};
 const ribbon=(txt:string,at:number,color:string,y:number,size=44)=>{
  const p=pop((t-at)/0.4); if(t<at)return null;
  return <div style={{position:'absolute',left:SAFE,width:W,top:y,display:'flex',justifyContent:'center',zIndex:25}}>
   <div style={{background:'rgba(5,5,12,0.92)',border:`4px solid ${color}`,borderRadius:999,padding:'12px 34px',fontFamily:FB,fontSize:size,letterSpacing:2,color:'#FFF',whiteSpace:'nowrap',transform:`scale(${Math.max(0.01,p)})`,boxSizing:'border-box',maxWidth:W}}>{txt}</div></div>;};
 const vsBadge=(at:number,x:number,y:number,s=150)=>{
  const p=pop((t-at)/0.38); if(t<at)return null;
  return <div style={{position:'absolute',left:x-s/2,top:y-s/2,width:s,height:s,borderRadius:999,background:'radial-gradient(circle at 35% 30%,#FFE27A,#F5C518 55%,#B8860B)',border:'6px solid #FFF',display:'flex',alignItems:'center',justifyContent:'center',fontFamily:FB,fontSize:s*0.52,color:'#1A1200',transform:`scale(${Math.max(0.01,p)}) rotate(-6deg)`,zIndex:30,boxShadow:'0 18px 44px rgba(0,0,0,0.6)'}}>VS</div>;};
 const trophy=(at:number,x:number,y:number,s=190)=>{
  const p=pop((t-at)/0.45); if(t<at)return null;
  const bob=Math.sin(t*3.2)*8;
  return <div style={{position:'absolute',left:x-s/2,top:y+bob,width:s,height:s,display:'flex',alignItems:'center',justifyContent:'center',fontSize:s*0.92,transform:`scale(${Math.max(0.01,p)})`,zIndex:35,filter:'drop-shadow(0 16px 30px rgba(245,197,24,0.45))'}}>🏆</div>;};
 const confetti=(at:number)=>{
  if(t<at)return null; const cols=['#F5C518','#FF3B30','#3ED97E','#4DA3FF','#C77DFF'];
  return <>{Array.from({length:70}).map((_,i)=>{
   const lt=(t-at)* (140+(i%7)*36); const yy=240+((i*97+lt)%980); const xx=SAFE+((i*149)%W)+Math.sin(t*3+i)*22;
   return <div key={i} style={{position:'absolute',left:xx,top:yy,width:14,height:22,borderRadius:4,background:cols[i%5],transform:`rotate(${(t*160+i*47)%360}deg)`,opacity:0.92,zIndex:28}}/>;})}</>;};
 return <AbsoluteFill style={{background:'radial-gradient(ellipse 90% 55% at 50% 62%,#232946 0%,#0B0D1E 52%,#04040A 100%)',overflow:'hidden',fontFamily:FF}}>
  {/* arena truss lights */}
  <div style={{position:'absolute',left:SAFE,right:SAFE,top:44,height:14,borderRadius:99,background:'rgba(255,255,255,0.22)'}}/>
  {Array.from({length:9}).map((_,i)=><div key={i} style={{position:'absolute',left:110+i*108,top:66,width:34,height:34,borderRadius:999,background:i%2?'#F5C518':'#FFF',opacity:0.55+0.45*Math.abs(Math.sin(t*2.4+i*1.3)),boxShadow:'0 0 34px rgba(245,197,24,0.8)'}}/>)}
  {cone(60,-13+sweep*0.35,'rgba(77,163,255,0.30)',0.75)}
  {cone(680,13-sweep*0.35,'rgba(255,59,48,0.26)',0.75)}
  {cone(370,sweep*0.55,'rgba(245,197,24,0.30)',sentIdx===2||sentIdx===4?0.95:0.6)}
  {/* arena floor */}
  <div style={{position:'absolute',left:40,right:40,top:1400,height:250,borderRadius:'50%',background:'radial-gradient(ellipse at 50% 40%,rgba(245,197,24,0.20),rgba(20,22,40,0.9) 68%)',border:'3px solid rgba(245,197,24,0.35)'}}/>
  {/* crowd silhouettes */}
  {Array.from({length:26}).map((_,i)=><div key={i} style={{position:'absolute',left:36+i*40,top:1636+((i*37)%46)+Math.sin(t*2.6+i*0.9)*5,width:34,height:34,borderRadius:999,background:'rgba(8,8,16,0.95)',border:'2px solid rgba(255,255,255,0.10)',zIndex:8}}/>)}
  {sentIdx===0?<>
   {ribbon('EK THUMBNAIL · DO RAASTE',0.15,'#F5C518',150,46)}
   {podium(84,400,210,0.25,'?','#5A5F7A')}
   {podium(596,400,210,0.25,'✓','#FF3B30',ease((t-3.19)/0.5)*70)}
   {contestant({x:84,y:640,w:400,h:520,letter:'?',label:'GUESS',grad:'linear-gradient(160deg,#4A4F66,#23263A)',at:0.35,dim:ease((t-2.43)/0.6),tilt:-2-ease((t-2.43)/0.6)*4})}
   {contestant({x:596,y:640,w:400,h:520,letter:'TEST',label:'YOUTUBE TEST',grad:'linear-gradient(160deg,#FF3B30,#8F0F0F)',at:0.75,official:true,rise:ease((t-3.19)/0.5)*70})}
   {vsBadge(1.25,540,880,168)}
   {t>=2.43?<div style={{position:'absolute',left:596,top:560,width:400,display:'flex',justifyContent:'center',zIndex:26,opacity:ease((t-2.43)/0.35),transform:`translateY(${(1-ease((t-2.43)/0.35))*-30}px)`}}><PlayBadge s={150}/></div>:null}
   {ribbon('GUESS NAHI — TEST KARWAO!',3.25,'#3ED97E',300,50)}
  </>:null}
  {sentIdx===1?<>
   <div style={{position:'absolute',left:190,top:132,width:700,height:330,borderRadius:30,overflow:'hidden',border:'5px solid rgba(255,255,255,0.85)',background:'#FFF',opacity:ease((t-SENT_START[1])/0.45),transform:`translateY(${(1-ease((t-SENT_START[1])/0.45))*-50}px)`,zIndex:12,boxShadow:'0 26px 60px rgba(0,0,0,0.6)'}}>
    <Img src={staticFile('thumbnail-test/youtube_ab_test_official.png')} style={{width:'100%',height:'100%',objectFit:'cover',objectPosition:'50% 16%'}}/>
   </div>
   {ribbon('STUDIO · A/B TESTING',SENT_START[1]+0.45,'#4DA3FF',486,50)}
   {podium(64,300,230,SENT_START[1]+0.8,'1','#4DA3FF')}
   {podium(390,300,320,SENT_START[1]+1.7,'2','#FFB020')}
   {podium(716,300,230,SENT_START[1]+2.6,'3','#3ED97E')}
   {contestant({x:64,y:812,w:300,h:400,letter:'A',label:'THUMBNAIL A',grad:'linear-gradient(160deg,#2563EB,#172554)',at:SENT_START[1]+0.95})}
   {contestant({x:390,y:722,w:300,h:400,letter:'B',label:'THUMBNAIL B',grad:'linear-gradient(160deg,#FFB020,#9A3412)',at:SENT_START[1]+1.85,official:true})}
   {contestant({x:716,y:812,w:300,h:400,letter:'C',label:'THUMBNAIL C',grad:'linear-gradient(160deg,#14B8A6,#134E4A)',at:SENT_START[1]+2.75})}
   {vsBadge(SENT_START[1]+2.15,377,950,104)}
   {vsBadge(SENT_START[1]+3.05,703,950,104)}
   {ribbon('TEEN TITLE YA THUMBNAIL — COMPARE!',SENT_START[1]+3.35,'#F5C518',590,42)}
  </>:null}
  {sentIdx===2?<>
   {ribbon('📅 DO HAFTON KE ANDAR',SENT_START[2]+0.15,'#F5C518',150,50)}
   {podium(64,300,230,SENT_START[2]+0.3,'1','#4DA3FF',-ease((t-SENT_START[2]-2.75)/0.6)*40)}
   {podium(390,300,320,SENT_START[2]+0.3,'2','#F5C518',ease((t-SENT_START[2]-2.75)/0.6)*130)}
   {podium(716,300,230,SENT_START[2]+0.3,'3','#3ED97E',-ease((t-SENT_START[2]-2.75)/0.6)*40)}
   {contestant({x:64,y:812,w:300,h:400,letter:'A',label:'WATCH TIME KAM',grad:'linear-gradient(160deg,#2563EB,#172554)',at:SENT_START[2]+0.35,dim:ease((t-SENT_START[2]-2.75)/0.6),badge:'40%',badgeColor:'#BFE0FF',rise:-ease((t-SENT_START[2]-2.75)/0.6)*40})}
   {contestant({x:390,y:722,w:300,h:400,letter:'B',label:'WINNER!',grad:'linear-gradient(160deg,#FFB020,#9A3412)',at:SENT_START[2]+0.35,official:true,badge:'50%',badgeColor:'#3ED97E',rise:ease((t-SENT_START[2]-2.75)/0.6)*130})}
   {contestant({x:716,y:812,w:300,h:400,letter:'C',label:'WATCH TIME KAM',grad:'linear-gradient(160deg,#14B8A6,#134E4A)',at:SENT_START[2]+0.35,dim:ease((t-SENT_START[2]-2.75)/0.6),badge:'10%',badgeColor:'#FFD9A8',rise:-ease((t-SENT_START[2]-2.75)/0.6)*40})}
   {ribbon('ZYADA WATCH TIME = WINNER',SENT_START[2]+1.65,'#3ED97E',268,48)}
   {trophy(SENT_START[2]+2.85,540,356,200)}
   {confetti(SENT_START[2]+3.25)}
  </>:null}
  {sentIdx===3?<>
   {ribbon('ARENA GATE — KAUN ANDAR?',SENT_START[3]+0.15,'#F5C518',150,48)}
   <div style={{position:'absolute',left:64,top:500,width:520,opacity:ease((t-SENT_START[3]-0.35)/0.5),transform:`translateY(${(1-ease((t-SENT_START[3]-0.35)/0.5))*80}px)`,zIndex:12}}>
    <div style={{width:520,height:430,borderRadius:28,border:'8px solid #2B2F45',background:'#FFF',overflow:'hidden',boxSizing:'border-box',boxShadow:'0 30px 70px rgba(0,0,0,0.65)'}}>
     <Img src={staticFile('thumbnail-test/youtube_ab_test_official.png')} style={{width:'100%',height:'100%',objectFit:'cover',objectPosition:'50% 16%'}}/>
    </div>
    <div style={{width:180,height:26,background:'#2B2F45',margin:'0 auto'}}/>
    <div style={{width:320,height:22,borderRadius:99,background:'#2B2F45',margin:'0 auto'}}/>
    <div style={{marginTop:26,textAlign:'center',fontFamily:FB,fontSize:88,lineHeight:0.95,color:'#FFF'}}>COMPUTER <span style={{color:'#3ED97E'}}>✓</span></div>
    <div style={{textAlign:'center',fontWeight:900,fontSize:34,color:'#3ED97E',letterSpacing:2}}>STUDIO PAR HAI</div>
   </div>
   <div style={{position:'absolute',left:680,top:500,width:336,opacity:ease((t-SENT_START[3]-1.55)/0.5),transform:`translateY(${(1-ease((t-SENT_START[3]-1.55)/0.5))*80}px)`,zIndex:12}}>
    <div style={{width:336,height:600,borderRadius:52,border:'8px solid #2B2F45',background:'linear-gradient(170deg,#3A1020,#160610)',boxSizing:'border-box',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:18,filter:`brightness(${1-ease((t-SENT_START[3]-2.45)/0.5)*0.35})`}}>
     <div style={{fontSize:120}}>▶️</div>
     <div style={{fontFamily:FB,fontSize:92,color:'#FFF',lineHeight:0.95}}>SHORTS</div>
     <div style={{fontWeight:900,fontSize:32,color:'#FF5C5C',letterSpacing:2}}>TEST NAHI</div>
    </div>
    <div style={{marginTop:26,textAlign:'center',fontFamily:FB,fontSize:88,lineHeight:0.95,color:'#FFF'}}>SHORTS <span style={{color:'#FF3B30'}}>✕</span></div>
   </div>
   {t>=SENT_START[3]+2.45?<div style={{position:'absolute',left:640,top:830,width:416,textAlign:'center',zIndex:32,opacity:ease((t-SENT_START[3]-2.45)/0.3),transform:`rotate(-7deg) scale(${1.5-0.5*ease((t-SENT_START[3]-2.45)/0.3)})`}}>
     <span style={{border:'7px solid #FF3B30',color:'#FF5C5C',fontWeight:900,fontSize:52,padding:'8px 30px',borderRadius:20,background:'rgba(16,4,8,0.92)',whiteSpace:'nowrap'}}>❌ PAR NAHI</span></div>:null}
   {ribbon('SIRF DESKTOP STUDIO PAR',SENT_START[3]+0.95,'#3ED97E',272,48)}
  </>:null}
  {sentIdx===4?<>
   {confetti(SENT_START[4]+0.2)}
   {podium(390,300,320,SENT_START[4]+0.15,'★','#F5C518',60)}
   {contestant({x:390,y:640,w:300,h:400,letter:'B',label:'WINNER',grad:'linear-gradient(160deg,#FFB020,#9A3412)',at:SENT_START[4]+0.25,official:true,rise:60})}
   {trophy(SENT_START[4]+0.55,540,330,220)}
   {ribbon('TUM TEST KARTE HO YA GUESS?',SENT_START[4]+0.9,'#F5C518',180,52)}
   <div style={{position:'absolute',left:64,top:1120,width:430,zIndex:14,opacity:ease((t-SENT_START[4]-1.35)/0.45),transform:`translateY(${(1-ease((t-SENT_START[4]-1.35)/0.45))*60}px)`}}>
    <div style={{height:300,borderRadius:'160px 160px 24px 24px',background:'linear-gradient(180deg,rgba(62,217,126,0.95),rgba(10,60,32,0.95))',border:'5px solid #3ED97E',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:8,boxSizing:'border-box'}}>
     <div style={{fontFamily:FB,fontSize:104,color:'#FFF',lineHeight:0.9}}>TEST ✓</div>
     <div style={{fontWeight:900,fontSize:30,color:'#D9FFE7'}}>WINNER CHUNO</div></div>
   </div>
   <div style={{position:'absolute',left:586,top:1120,width:430,zIndex:14,opacity:ease((t-SENT_START[4]-1.85)/0.45),transform:`translateY(${(1-ease((t-SENT_START[4]-1.85)/0.45))*60}px)`}}>
    <div style={{height:300,borderRadius:'160px 160px 24px 24px',background:'linear-gradient(180deg,rgba(90,95,122,0.9),rgba(24,26,40,0.95))',border:'5px solid rgba(255,255,255,0.35)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:8,boxSizing:'border-box'}}>
     <div style={{fontFamily:FB,fontSize:104,color:'rgba(255,255,255,0.75)',lineHeight:0.9}}>GUESS ?</div>
     <div style={{fontWeight:900,fontSize:30,color:'rgba(255,255,255,0.6)'}}>ANDHA TUKKA</div></div>
   </div>
   {vsBadge(SENT_START[4]+2.3,540,1270,128)}
   {ribbon('💬 COMMENT KARO 👇',SENT_START[4]+2.65,'#3ED97E',1490,48)}
  </>:null}
  <CaptionBar/>
 </AbsoluteFill>;
};
