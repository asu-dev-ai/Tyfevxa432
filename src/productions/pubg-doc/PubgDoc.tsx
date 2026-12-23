import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {WORDS, SCENES, type Word} from './data';
import '../../fonts';
const FF='Inter, sans-serif'; const FB='"Bebas Neue", sans-serif';
const cl=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>1-Math.pow(1-cl(v),3);
const KEY=new Set(['pubg','ban','brendan','greene','record','guinness','mobile','india','pakistan','bgmi','krafton','fortnite','chicken','dinner','downloads','esports','erangel','free','2020','2021','2022','2017','2018']);
const Caption:React.FC=()=>{
 const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const s=WORDS.reduce<number>((a,w)=>(t>=w.start-0.1&&t<=w.end+0.45?w.sent:a),0);
 if(!s)return null;
 const ws=WORDS.filter(w=>w.sent===s);
 let cur=ws.findIndex(w=>t>=w.start&&t<w.end);
 if(cur<0)cur=Math.max(0,ws.filter(w=>t>=w.end).length-1);
 const chunk=Math.floor(cur/3)*3; const show=ws.slice(chunk,chunk+3);
 return <div style={{position:'absolute',left:0,width:1920,bottom:44,display:'flex',justifyContent:'center',zIndex:90}}>
  <div style={{background:'rgba(0,0,0,.88)',border:'2px solid rgba(255,60,60,.55)',borderRadius:18,padding:'14px 34px',fontSize:46,fontWeight:700,fontFamily:FF,color:'#fff',whiteSpace:'nowrap',boxShadow:'0 18px 50px rgba(0,0,0,.7)'}}>
  {show.map((w:Word,i:number)=>{const gi=chunk+i,is=gi===cur,sp=t>=w.start,k=KEY.has(w.w.toLowerCase().replace(/[?,.!]/g,''));
   return <span key={i} style={is?{background:'#fff',color:'#111',fontWeight:900,borderRadius:9,padding:'2px 10px',margin:'0 3px'}:{color:k&&sp?'#FFD60A':sp?'#fff':'rgba(255,255,255,.4)',fontWeight:k&&sp?900:700,margin:'0 3px'}}>{w.w}</span>;})}
  </div></div>;
};
const CLIPS:Record<number,{file:string,filter:string,rot:number,label:string}>={10:{file:'chicken_dinner_5s.mp4',filter:'contrast(1.25) saturate(1.35) hue-rotate(-8deg)',rot:-1.2,label:'CHICKEN DINNER'},18:{file:'fight_5s.mp4',filter:'contrast(1.3) saturate(.75) sepia(.35)',rot:1.1,label:'SQUAD FIGHT'},36:{file:'erangel_drop_5s.mp4',filter:'contrast(1.18) saturate(1.2) brightness(1.05)',rot:-0.8,label:'ERANGEL DROP'}};
const BIG:Record<number,{w:string,c:string}>={1:{w:'BAN!',c:'#FF2222'},12:{w:'RECORD!',c:'#FFD60A'},19:{w:'1 BILLION',c:'#FFD60A'},27:{w:'BANNED',c:'#FF2222'},33:{w:'WAPSI!',c:'#22DD66'},40:{w:'TAJ?',c:'#FFFFFF'}};
const CHAPTERS:[number,string][]=[[0,'CHAPTER 1 — THE BAN'],[3,'CHAPTER 2 — EK MOD'],[8,'CHAPTER 3 — 2017 KA DHAMAKA'],[15,'CHAPTER 4 — MOBILE JUNOON'],[22,'CHAPTER 5 — BAN AUR GIRNA'],[32,'CHAPTER 6 — WAPSI']];
export const PubgDoc:React.FC=()=>{
 const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 let idx=SCENES.findIndex(s=>t>=s.start&&t<s.end); if(idx<0)idx=t<SCENES[0].start?0:SCENES.length-1;
 const sc=SCENES[idx]; const lt=t-sc.start; const dur=sc.end-sc.start; const p=cl(lt/dur);
 const isDoc=sc.img.includes('_doc_')||sc.img.startsWith('doc_');
 const zoom=isDoc?1.02+0.10*p:1.08+0.14*p;
 const panX=(idx%2===0?-1:1)*26*p;
 const chap=CHAPTERS.find(c=>c[0]===idx);
 const headIn=ease(lt*2.2);
 return <AbsoluteFill style={{background:'#050505',overflow:'hidden'}}>
  {/* blurred bg fill */}
  <Img src={staticFile(`pubg-doc/${sc.img}`)} style={{position:'absolute',inset:0,width:'100%',height:'100%',objectFit:'cover',filter:'blur(38px) brightness(.32) saturate(1.2)',transform:'scale(1.25)'}}/>
  {/* main image */}
  <div style={{position:'absolute',left:isDoc?360:110,top:isDoc?86:64,width:isDoc?1200:1700,height:isDoc?790:850,overflow:'hidden',borderRadius:isDoc?10:22,border:isDoc?'6px solid #f5f2eb':'4px solid rgba(255,60,60,.65)',boxShadow:'0 40px 110px rgba(0,0,0,.85)',transform:`rotate(${isDoc?(idx%2?0.7:-0.7):0}deg) translateY(${(1-ease(lt*2.4))*46}px)`,opacity:ease(lt*3)}}>
   <Img src={staticFile(`pubg-doc/${sc.img}`)} style={{width:'100%',height:'100%',objectFit:isDoc?'contain':'cover',background:isDoc?'#f5f2eb':'#000',transform:`scale(${zoom}) translateX(${panX}px)`}}/>
   <div style={{position:'absolute',inset:0,background:'linear-gradient(180deg,rgba(0,0,0,.06),transparent 38%,rgba(0,0,0,.55))'}}/>
  </div>

  {/* gameplay clip: center small screen, muted, filtered, framed */}
  {CLIPS[idx]&&<div style={{position:'absolute',left:480,top:150,width:960,height:560,zIndex:35,borderRadius:18,overflow:'hidden',border:'8px solid #111',outline:'3px solid rgba(255,60,60,.8)',boxShadow:'0 36px 100px rgba(0,0,0,.9)',transform:`rotate(${CLIPS[idx].rot}deg) translateY(${Math.sin(t*2)*8}px)`}}>
    <OffthreadVideo src={staticFile(`pubg-doc/${CLIPS[idx].file}`)} muted style={{width:'100%',height:'100%',objectFit:'cover',filter:CLIPS[idx].filter}}/>
    <div style={{position:'absolute',left:0,right:0,top:0,height:34,background:'rgba(0,0,0,.85)',color:'#fff',fontFamily:FB,fontSize:24,letterSpacing:3,padding:'4px 16px'}}>● GAMEPLAY — {CLIPS[idx].label}</div>
    <div style={{position:'absolute',left:0,right:0,bottom:0,height:30,background:'rgba(200,16,16,.92)'}}/>
  </div>}
  {/* red smoke glow */}
  <div style={{position:'absolute',left:-220,bottom:-260,width:900,height:620,borderRadius:'50%',background:'radial-gradient(circle,rgba(220,20,20,.42),transparent 68%)',filter:'blur(30px)',transform:`translateX(${Math.sin(t*0.7)*60}px)`}}/>
  <div style={{position:'absolute',right:-240,top:-240,width:820,height:560,borderRadius:'50%',background:'radial-gradient(circle,rgba(180,10,10,.34),transparent 68%)',filter:'blur(30px)',transform:`translateY(${Math.cos(t*0.6)*50}px)`}}/>
  {/* vignette + scanline */}
  <div style={{position:'absolute',inset:0,background:'radial-gradient(ellipse at center,transparent 52%,rgba(0,0,0,.78) 100%)',zIndex:20}}/>
  <div style={{position:'absolute',left:0,right:0,top:((t*90)%1180)-60,height:3,background:'rgba(255,70,70,.20)',zIndex:21}}/>
  {/* chapter card */}
  {chap&&lt<2.1&&<div style={{position:'absolute',inset:0,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',zIndex:60,background:`rgba(0,0,0,${0.72*cl(1-Math.max(0,lt-1.55)*2.2)})`}}>
    <div style={{fontFamily:FB,fontSize:118,letterSpacing:6,color:'#fff',textShadow:'0 0 44px rgba(255,0,0,.75)',transform:`scale(${0.92+0.08*ease(lt*2.6)})`,opacity:ease(lt*3)}}>{chap[1]}</div>
    <div style={{width:520*ease(lt*2.2),height:7,background:'#E11',marginTop:22,boxShadow:'0 0 26px rgba(255,0,0,.8)'}}/>
  </div>}
  {/* headline */}
  <div style={{position:'absolute',left:110,top:928,zIndex:40,transform:`translateY(${(1-headIn)*36}px)`,opacity:headIn}}>
   <div style={{display:'inline-block',background:'#C81010',color:'#fff',fontFamily:FB,fontSize:34,letterSpacing:4,padding:'4px 20px'}}>● REC&nbsp;&nbsp;PUBG FILE</div>
   <div style={{fontFamily:FB,fontSize:86,letterSpacing:3,color:'#fff',lineHeight:1.02,textShadow:'0 6px 34px rgba(0,0,0,.9),0 0 30px rgba(255,0,0,.45)',marginTop:8}}>{sc.head}</div>
  </div>
  {/* corner frame */}
  {[[36,36],[1860,36],[36,1020],[1860,1020]].map(([x,y],i)=><div key={i} style={{position:'absolute',left:x,top:y,width:26,height:26,borderTop:i<2?'5px solid rgba(255,255,255,.75)':'none',borderBottom:i>=2?'5px solid rgba(255,255,255,.75)':'none',borderLeft:i%2===0?'5px solid rgba(255,255,255,.75)':'none',borderRight:i%2===1?'5px solid rgba(255,255,255,.75)':'none',zIndex:30}}/>)}


  {/* big word slam */}
  {BIG[idx]&&lt<1.6&&<div style={{position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center',zIndex:55,pointerEvents:'none'}}>
    <div style={{fontFamily:FB,fontSize:340,letterSpacing:10,color:BIG[idx].c,opacity:cl(1.6-lt),transform:`scale(${1.35-0.35*ease(lt*3)}) rotate(-4deg)`,textShadow:'0 0 70px rgba(255,0,0,.85),0 14px 60px rgba(0,0,0,.9)',WebkitTextStroke:'4px rgba(0,0,0,.65)'}}>{BIG[idx].w}</div>
  </div>}
  {/* flags + clock */}
  <div style={{position:'absolute',right:64,top:56,zIndex:40,display:'flex',gap:16,alignItems:'center'}}>
    <div style={{fontSize:54}}>PK</div><div style={{fontSize:54}}>IN</div><div style={{fontSize:54}}>KR</div>
    <div style={{width:92,height:92,borderRadius:46,background:'rgba(0,0,0,.75)',border:'4px solid #fff',position:'relative'}}>
      <div style={{position:'absolute',left:42,top:12,width:6,height:36,background:'#E11',borderRadius:3,transform:`rotate(${t/181*360}deg)`,transformOrigin:'50% 100%'}}/>
      <div style={{position:'absolute',left:20,top:58,color:'#fff',fontFamily:FB,fontSize:22}}>{2017+Math.floor(t/181*9)}</div>
    </div>
  </div>
  {/* timeline 2017-2026 */}
  <div style={{position:'absolute',left:110,right:110,bottom:150,height:6,background:'rgba(255,255,255,.22)',zIndex:25,borderRadius:3}}>
    <div style={{width:`${Math.min(100,t/181*100)}%`,height:'100%',background:'#E11',borderRadius:3,boxShadow:'0 0 16px rgba(255,0,0,.8)'}}/>
    {[2017,2018,2020,2021,2022,2026].map((y,i)=><div key={y} style={{position:'absolute',left:`${i*20}%`,top:-34,color:'rgba(255,255,255,.85)',fontFamily:FB,fontSize:26,letterSpacing:2,transform:'translateX(-50%)'}}>{y}</div>)}
  </div>
  <Caption/>
 </AbsoluteFill>;
};
