import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {WORDS, SENT_START, type Word} from './words';
import '../../fonts';
const FF='Inter, sans-serif'; const FB='"Bebas Neue", sans-serif';
const SAFE=64; const W=1080-SAFE*2;
const clamp01=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>1-Math.pow(1-clamp01(v),3);
const KEY=new Set(['thumbnail','guess','youtube','test','studio','a/b','testing','teen','title','compare','hafton','watch','time','winner','feature','computer','shorts','nahi']);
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
   {show.map((w:Word,i:number)=>{const gi=chunk+i;const isCur=gi===cur;const spoken=t>=w.start;const key=KEY.has(w.w.toLowerCase().replace(/[?,.]/g,''));
    return <span key={i} style={isCur?{background:'#FFF',color:'#0B0F19',fontWeight:800,borderRadius:10,padding:'3px 10px',margin:'0 3px'}:{color:key&&spoken?'#F5C518':spoken?'#F4F1E8':'rgba(244,241,232,0.4)',fontWeight:key&&spoken?800:600,margin:'0 3px'}}>{w.w}</span>;})}
  </div></div>;
};
export const ThumbnailTest:React.FC=()=>{
 const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const bgs=[
  'linear-gradient(180deg,#2A0505 0%,#120202 55%,#070101 100%)',
  'linear-gradient(180deg,#061A3A 0%,#04102A 55%,#020814 100%)',
  'linear-gradient(180deg,#0A2A16 0%,#061A0E 55%,#030D07 100%)',
  'linear-gradient(180deg,#2A1405 0%,#180C02 55%,#0D0601 100%)',
  'linear-gradient(180deg,#1E0A36 0%,#120626 55%,#080312 100%)'];
 const sentIdx=SENT_START.reduce((a,s,i)=>t>=s?i:a,0);
 const hookP=ease(t/0.4);
 const chip=(txt:string,at:number,color:string)=>{const p=ease((t-at)/0.35);if(p<=0)return null;
  return <div style={{background:'rgba(5,8,15,0.92)',border:`3px solid ${color}`,borderRadius:999,padding:'13px 24px',fontWeight:900,fontSize:31,color:'#FFF',opacity:p,transform:`scale(${0.86+0.14*p})`,whiteSpace:'nowrap',maxWidth:W,boxSizing:'border-box'}}>{txt}</div>;};
 const cover=(at:number,h:number)=>{const p=ease((t-at)/0.45);if(p<=0)return null;
  return <div style={{width:W,height:h,borderRadius:32,overflow:'hidden',border:'4px solid rgba(255,255,255,0.85)',opacity:p,transform:`translateY(${(1-p)*46}px) scale(${0.94+0.06*p})`,boxShadow:'0 24px 60px rgba(0,0,0,0.55)',boxSizing:'border-box',background:'#FFF',padding:12}}>
   <Img src={staticFile('thumbnail-test/youtube_ab_test_official.png')} style={{width:'100%',height:'100%',objectFit:'contain'}}/></div>;};
 const stamp=(txt:string,at:number,color:string)=>{const p=ease((t-at)/0.3);if(p<=0)return null;
  return <div style={{border:`6px solid ${color}`,color,fontWeight:900,fontSize:46,letterSpacing:1,padding:'6px 28px',borderRadius:18,opacity:p,transform:`rotate(-5deg) scale(${1.5-0.5*p})`,background:'rgba(10,5,5,0.88)',whiteSpace:'nowrap'}}>{txt}</div>;};
 const wave=(at:number,color:string)=>(
  <div style={{display:'flex',alignItems:'flex-end',gap:10,height:110}}>
   {Array.from({length:24}).map((_,i)=>{const p=ease((t-at-i*0.04)/0.3);const h=(28+Math.abs(Math.sin(t*4+i*0.9))*80)*p;
    return <div key={i} style={{width:22,height:h,borderRadius:99,background:i%4===0?'#F5C518':color}}/>;})}
  </div>);
 const optCard=(label:string,grad:string,at:number,win:boolean)=>{const p=ease((t-at)/0.4);if(p<=0)return null;
  return <div style={{flex:1,borderRadius:26,overflow:'hidden',border:`4px solid ${win?'#3ED97E':'rgba(255,255,255,0.4)'}`,opacity:p,transform:`translateY(${(1-p)*60}px) scale(${0.9+0.1*p})`,background:'rgba(6,12,28,0.97)',boxSizing:'border-box'}}>
   <div style={{height:215,background:grad,display:'flex',alignItems:'center',justifyContent:'center'}}>
    <div style={{fontFamily:FB,fontSize:92,color:'#FFF',textShadow:'0 4px 18px rgba(0,0,0,0.5)'}}>{label}</div></div>
   <div style={{padding:'16px 0',textAlign:'center',fontWeight:900,fontSize:30,color:win?'#3ED97E':'#FFF'}}>{win?'WINNER ✓':'THUMBNAIL '+label}</div>
  </div>;};
 const bar=(label:string,pct:number,at:number,color:string)=>{const p=ease((t-at)/1.1);
  return <div style={{width:'100%',marginTop:16}}>
   <div style={{display:'flex',justifyContent:'space-between',fontWeight:900,fontSize:36,color:'#FFF'}}><span>{label}</span><span style={{color}}>{Math.round(pct*p)}%</span></div>
   <div style={{height:32,borderRadius:99,background:'rgba(255,255,255,0.15)',overflow:'hidden',marginTop:10}}>
    <div style={{height:'100%',width:`${pct*p*1.7}%`,maxWidth:'100%',background:color,borderRadius:99}}/></div></div>;};
 return <AbsoluteFill style={{background:bgs[sentIdx],overflow:'hidden',fontFamily:FF}}>
  <div style={{position:'absolute',width:560,height:560,borderRadius:999,background:'radial-gradient(circle,rgba(255,60,60,0.17),transparent 65%)',left:260+Math.sin(t*0.9)*90,top:500+Math.cos(t*0.7)*140}}/>
  <div style={{position:'absolute',width:440,height:440,borderRadius:999,background:'radial-gradient(circle,rgba(245,197,24,0.15),transparent 65%)',left:430+Math.cos(t*0.8)*70,top:1120+Math.sin(t*0.6)*110}}/>
  {Array.from({length:60}).map((_,i)=><div key={i} style={{position:'absolute',left:SAFE+((i*137)%W),top:320+(((i*211)+t*(18+(i%5)*7))%1180),width:5,height:5,borderRadius:99,background:'rgba(255,255,255,0.16)'}}/>)}
  <div style={{position:'absolute',left:SAFE,top:52,width:W,textAlign:'center',opacity:hookP,transform:`scale(${0.92+0.08*hookP})`}}>
   <div style={{fontFamily:FB,fontSize:106,lineHeight:0.95,color:'#FFF',whiteSpace:'nowrap'}}>GUESS NAHI, <span style={{color:'#FF3B30'}}>TEST!</span></div>
   <div style={{fontWeight:900,fontSize:34,letterSpacing:2,color:'#F5C518',marginTop:10,whiteSpace:'nowrap'}}>3 THUMBNAIL · EK WINNER</div>
  </div>
  <div style={{position:'absolute',left:SAFE,top:330,width:W,display:'flex',flexDirection:'column',alignItems:'center',gap:30}}>
   {sentIdx===0?<>{cover(0.3,600)}
    <div style={{display:'flex',gap:16}}>{chip('❌ GUESS',1.1,'#FF3B30')}{chip('✅ YOUTUBE SE TEST',2.6,'#3ED97E')}</div>
    {wave(1.5,'#FF3B30')}</>:null}
   {sentIdx===1?<>
    <div style={{width:W,borderRadius:32,background:'rgba(6,12,28,0.97)',border:'4px solid #4DA3FF',padding:'28px 36px',boxSizing:'border-box'}}>
     <div style={{fontWeight:900,fontSize:30,letterSpacing:3,color:'rgba(255,255,255,0.85)',textAlign:'center'}}>STUDIO · A/B TESTING</div>
     <div style={{display:'flex',gap:20,marginTop:28}}>
      {optCard('A','linear-gradient(135deg,#C77DFF,#2563EB)',SENT_START[1]+0.5,false)}
      {optCard('B','linear-gradient(135deg,#FFB020,#FF5C5C)',SENT_START[1]+1.3,false)}
      {optCard('C','linear-gradient(135deg,#F5C518,#2DD4BF)',SENT_START[1]+2.1,true)}
     </div>
     <div style={{fontWeight:900,fontSize:34,color:'#F5C518',textAlign:'center',marginTop:26,whiteSpace:'nowrap'}}>TEEN TITLE YA THUMBNAIL COMPARE</div>
    </div>
    <div style={{display:'flex',gap:16}}>{chip('🧪 3 OPTIONS TEST KARO',SENT_START[1]+2.9,'#4DA3FF')}</div>
    {wave(SENT_START[1]+3.3,'#4DA3FF')}</>:null}
   {sentIdx===2?<>{cover(SENT_START[2]+0.1,300)}
    <div style={{width:W,borderRadius:32,background:'rgba(8,24,16,0.97)',border:'4px solid #3ED97E',padding:'20px 40px 24px',boxSizing:'border-box'}}>
     <div style={{fontFamily:FB,fontSize:78,lineHeight:1,color:'#FFF',textAlign:'center',whiteSpace:'nowrap'}}>WATCH TIME = <span style={{color:'#3ED97E'}}>WINNER</span></div>
     {bar('Thumbnail 1',40,SENT_START[2]+1.2,'#4DA3FF')}
     {bar('Thumbnail 2',10,SENT_START[2]+1.9,'#FFB020')}
     {bar('Thumbnail 3 ✓',50,SENT_START[2]+2.6,'#3ED97E')}
    </div>
    <div style={{display:'flex',gap:16}}>{chip('📅 DO HAFTON KE ANDAR',SENT_START[2]+0.5,'#F5C518')}{chip('🏆 SAB KO DIKHEGA',SENT_START[2]+3.4,'#3ED97E')}</div></>:null}
   {sentIdx===3?<>
    <div style={{display:'flex',gap:22,width:W}}>
     <div style={{flex:1.25,borderRadius:32,background:'rgba(8,24,16,0.97)',border:'4px solid #3ED97E',padding:'30px 20px',boxSizing:'border-box',textAlign:'center',opacity:ease((t-SENT_START[3]-0.3)/0.4),transform:`translateY(${(1-ease((t-SENT_START[3]-0.3)/0.4))*50}px)`}}>
      <div style={{fontSize:145}}>💻</div>
      <div style={{fontFamily:FB,fontSize:76,color:'#FFF',lineHeight:1}}>COMPUTER</div>
      <div style={{fontWeight:900,fontSize:34,color:'#3ED97E',marginTop:8}}>STUDIO PAR ✓</div>
     </div>
     <div style={{flex:1,borderRadius:32,background:'rgba(28,8,12,0.97)',border:'4px solid #FF3B30',padding:'30px 20px',boxSizing:'border-box',textAlign:'center',opacity:ease((t-SENT_START[3]-1.6)/0.4),transform:`translateY(${(1-ease((t-SENT_START[3]-1.6)/0.4))*50}px)`,position:'relative'}}>
      <div style={{fontSize:145}}>📱</div>
      <div style={{fontFamily:FB,fontSize:76,color:'#FFF',lineHeight:1}}>SHORTS</div>
      <div style={{fontWeight:900,fontSize:34,color:'#FF5C5C',marginTop:8}}>PAR NAHI</div>
     </div>
    </div>
    {stamp('❌ SHORTS PAR NAHI',SENT_START[3]+2.4,'#FF5C5C')}
    <div style={{display:'flex',gap:16}}>{chip('⚠️ SIRF DESKTOP STUDIO',SENT_START[3]+0.8,'#F5C518')}</div>
    {wave(SENT_START[3]+2.7,'#FFB020')}</>:null}
   {sentIdx===4?<>{cover(SENT_START[4]+0.1,540)}
    <div style={{fontFamily:FB,fontSize:90,lineHeight:1.0,color:'#FFF',textAlign:'center',width:W}}>TUM TEST KARTE HO<br/><span style={{color:'#F5C518'}}>YA GUESS?</span></div>
    <div style={{display:'flex',gap:16}}>{chip('💬 COMMENT KARO 👇',SENT_START[4]+1.2,'#3ED97E')}</div></>:null}
  </div>
  <div style={{position:'absolute',left:SAFE,top:1260,width:W,height:190,borderRadius:28,background:'rgba(10,15,28,0.9)',border:'2px solid rgba(255,255,255,0.22)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:16,boxSizing:'border-box',overflow:'hidden'}}>
   <div style={{display:'flex',alignItems:'center',gap:14}}>
    <div style={{width:92,height:64,borderRadius:18,background:'#FF0000',display:'flex',alignItems:'center',justifyContent:'center'}}>
     <div style={{width:0,height:0,borderTop:'16px solid transparent',borderBottom:'16px solid transparent',borderLeft:'26px solid #FFF',marginLeft:6}}/></div>
    <div style={{fontWeight:900,fontSize:35,color:'#FFF',whiteSpace:'nowrap'}}>Studio › Thumbnail › <span style={{color:'#3ED97E'}}>A/B Testing</span></div>
   </div>
   <div style={{display:'flex',alignItems:'center',gap:9,height:56}}>
    {Array.from({length:30}).map((_,i)=><div key={i} style={{width:18,height:16+Math.abs(Math.sin(t*4.5+i*0.85))*40,borderRadius:99,background:i%5===0?'#F5C518':'#FF3B30'}}/>)}
   </div>
  </div>
  <div style={{position:'absolute',left:SAFE,top:1584,width:W,height:132,display:'flex',gap:18}}>
   {['GUESS ❌','3 OPTIONS','WINNER 🏆','DESKTOP','COMMENT'].map((x,i)=><div key={x} style={{flex:1,borderRadius:22,background:'rgba(10,15,28,0.95)',border:`2px solid ${sentIdx===i?'#F5C518':'rgba(255,255,255,0.25)'}`,opacity:sentIdx>=i?1:0.45,display:'flex',alignItems:'center',justifyContent:'center',overflow:'hidden',padding:'0 6px',boxSizing:'border-box'}}>
    <div style={{color:'#FFF',fontWeight:800,fontSize:20,textAlign:'center'}}>{x}</div></div>)}
  </div>
  <CaptionBar/>
 </AbsoluteFill>;
};
