import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {WORDS, SENT_START, type Word} from './words';
import '../../fonts';
const FF='Inter, sans-serif'; const FB='"Bebas Neue", sans-serif';
const SAFE=64; const W=1080-SAFE*2;
const clamp01=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>1-Math.pow(1-clamp01(v),3);
const KEY=new Set(['shorts','views','paisa','play','replay','view','count','watch','time','partner','program','earning','engaged','retention','check']);
const CaptionBar:React.FC=()=>{
 const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const sent=WORDS.reduce<{n:number}|null>((a,w)=>(t>=w.start-0.1&&t<=w.end+0.3?{n:w.sent}:a),null);
 if(!sent)return null;
 const ws=WORDS.filter(w=>w.sent===sent.n);
 let cur=ws.findIndex(w=>t>=w.start&&t<w.end);
 if(cur<0){const sp=ws.map((w,i)=>t>=w.end?i:-1).filter(i=>i>=0);cur=sp.length?sp[sp.length-1]:0;}
 const chunk=Math.floor(cur/3)*3;const show=ws.slice(chunk,chunk+3);
 return <div style={{position:'absolute',left:SAFE,width:W,bottom:52,display:'flex',justifyContent:'center',zIndex:30}}>
  <div style={{background:'rgba(8,5,10,0.93)',borderRadius:999,padding:'14px 26px',fontSize:42,fontWeight:600,fontFamily:FF,color:'#F4F1E8',maxWidth:W,boxSizing:'border-box',textAlign:'center',whiteSpace:'nowrap',overflow:'hidden'}}>
   {show.map((w:Word,i:number)=>{const gi=chunk+i;const isCur=gi===cur;const spoken=t>=w.start;const key=KEY.has(w.w.toLowerCase().replace(/[?,.]/g,''));
    return <span key={i} style={isCur?{background:'#FFF',color:'#14060A',fontWeight:800,borderRadius:10,padding:'3px 10px',margin:'0 3px'}:{color:key&&spoken?'#F5C518':spoken?'#F4F1E8':'rgba(244,241,232,0.4)',fontWeight:key&&spoken?800:600,margin:'0 3px'}}>{w.w}</span>;})}
  </div></div>;
};
export const ShortsViews:React.FC=()=>{
 const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const bgs=[
  'linear-gradient(160deg,#2B0508 0%,#12030A 55%,#07020A 100%)',
  'linear-gradient(200deg,#04202B 0%,#04121F 55%,#02070F 100%)',
  'linear-gradient(160deg,#1D0A33 0%,#0D051F 55%,#06030F 100%)',
  'linear-gradient(200deg,#04240F 0%,#03140B 55%,#020A05 100%)',
  'linear-gradient(160deg,#2B1A03 0%,#170D02 55%,#0B0601 100%)'];
 const accents=['#FF3B30','#22D3EE','#A78BFA','#3ED97E','#F5C518'];
 const sentIdx=SENT_START.reduce((a,s,i)=>t>=s?i:a,0);
 const hookP=ease(t/0.4);
 const chip=(txt:string,at:number,color:string)=>{const p=ease((t-at)/0.35);if(p<=0)return null;
  return <div style={{background:'rgba(8,6,14,0.93)',border:`3px solid ${color}`,borderRadius:999,padding:'13px 26px',fontWeight:900,fontSize:32,color:'#FFF',opacity:p,transform:`scale(${0.86+0.14*p})`,whiteSpace:'nowrap',maxWidth:W,boxSizing:'border-box'}}>{txt}</div>;};
 const logo=(at:number,h:number)=>{const p=ease((t-at)/0.45);if(p<=0)return null;
  return <div style={{opacity:p,transform:`translateX(${(1-p)*-60}px) scale(${0.9+0.1*p}) rotate(${Math.sin(t*1.6)*2}deg)`,filter:'drop-shadow(0 22px 44px rgba(255,0,0,0.35))'}}>
   <Img src={staticFile('shorts-views/shorts_logo.svg')} style={{height:h,width:h,objectFit:'contain'}}/></div>;};
 const stamp=(txt:string,at:number,color:string,rot:number)=>{const p=ease((t-at)/0.3);if(p<=0)return null;
  return <div style={{border:`6px solid ${color}`,color,fontWeight:900,fontSize:46,letterSpacing:1,padding:'6px 30px',borderRadius:18,opacity:p,transform:`rotate(${rot}deg) scale(${1.5-0.5*p})`,background:'rgba(8,5,10,0.88)',whiteSpace:'nowrap'}}>{txt}</div>;};
 const countP=ease((t-0.9)/1.4);
 const viewsVal=Math.round(250000*countP);
 const chartP=ease((t-17.2)/0.9);
 const pts=[[0,150],[140,120],[280,128],[420,78],[560,88],[700,34],[820,20]];
 const seg=chartP*(pts.length-1);const si=Math.min(pts.length-2,Math.floor(seg));const sf=seg-si;
 const dotX=pts[si][0]+(pts[si+1][0]-pts[si][0])*sf;const dotY=pts[si][1]+(pts[si+1][1]-pts[si][1])*sf;
 const headlines=[
  <>VIEWS BADH GAYE? <span style={{color:'#FF3B30'}}>PAISA?</span></>,
  <>HAR PLAY = <span style={{color:'#22D3EE'}}>VIEW</span></>,
  <>ENGAGED <span style={{color:'#A78BFA'}}>VIEWS</span></>,
  <>RETENTION <span style={{color:'#3ED97E'}}>DEKHO</span></>,
  <>CHECK <span style={{color:'#F5C518'}}>KARTE HO?</span></>];
 const subs=['PAISA KYUN NAHI BADHA?','31 MARCH 2025 SE NAYA COUNT','PARTNER PROGRAM + EARNING KE LIYE','SIRF VIEWS NAHI','ENGAGED VIEWS DEKHO'];
 return <AbsoluteFill style={{background:bgs[sentIdx],overflow:'hidden',fontFamily:FF}}>
  {Array.from({length:9}).map((_,i)=><div key={i} style={{position:'absolute',left:-200+i*150,top:-100,width:54,height:2200,background:`${accents[sentIdx]}14`,transform:'rotate(18deg)'}}/>)}
  <div style={{position:'absolute',width:560,height:560,borderRadius:999,background:`radial-gradient(circle,${accents[sentIdx]}30,transparent 65%)`,left:260+Math.sin(t*0.9)*90,top:520+Math.cos(t*0.7)*140}}/>
  {Array.from({length:54}).map((_,i)=><div key={i} style={{position:'absolute',left:SAFE+((i*149)%W),top:320+(((i*197)+t*(16+(i%5)*7))%1180),width:5,height:5,borderRadius:99,background:'rgba(255,255,255,0.16)'}}/>)}
  <div style={{position:'absolute',left:SAFE,top:52,width:W,textAlign:'center',opacity:hookP,transform:`scale(${0.92+0.08*hookP})`}}>
   <div style={{fontFamily:FB,fontSize:104,lineHeight:0.95,color:'#FFF',whiteSpace:'nowrap'}}>{headlines[sentIdx]}</div>
   <div style={{fontFamily:FF,fontWeight:900,fontSize:34,letterSpacing:2,color:'#F5C518',marginTop:10,whiteSpace:'nowrap'}}>{subs[sentIdx]}</div>
  </div>
  <div style={{position:'absolute',left:SAFE,top:330,width:W,display:'flex',flexDirection:'column',alignItems:'center',gap:30}}>
   {sentIdx===0?<>
    <div style={{width:W,borderRadius:36,background:'rgba(14,6,12,0.96)',border:'4px solid #FF3B30',padding:'34px 44px',boxSizing:'border-box',display:'flex',alignItems:'center',gap:36}}>
     {logo(0.3,300)}
     <div style={{flex:1}}>
      <div style={{fontWeight:900,fontSize:32,letterSpacing:3,color:'rgba(255,255,255,0.75)'}}>👀 VIEWS</div>
      <div style={{fontFamily:FB,fontSize:110,lineHeight:1,color:'#FFF',whiteSpace:'nowrap'}}>{viewsVal.toLocaleString('en-US')}</div>
      <div style={{height:30,borderRadius:99,background:'rgba(255,255,255,0.14)',overflow:'hidden',marginTop:10}}>
       <div style={{height:'100%',width:`${8+92*countP}%`,background:'#FF3B30',borderRadius:99}}/></div>
      <div style={{fontWeight:900,fontSize:32,letterSpacing:3,color:'rgba(255,255,255,0.75)',marginTop:26}}>💰 PAISA</div>
      <div style={{display:'flex',alignItems:'center',gap:16,marginTop:8}}>
       <div style={{flex:1,height:10,borderRadius:99,background:'#F5C518'}}/>
       <div style={{fontFamily:FB,fontSize:64,lineHeight:1,color:'#F5C518'}}>— FLAT?</div>
      </div>
     </div>
    </div>
    <div style={{display:'flex',gap:16}}>{chip('📈 VIEWS UPAR',2.5,'#FF3B30')}{chip('❓ PAISA WAHIN?',3.3,'#F5C518')}</div>
    <div style={{display:'flex',alignItems:'flex-end',gap:10,height:130}}>
     {Array.from({length:24}).map((_,i)=>{const p=ease((t-0.9-i*0.04)/0.3);const h=(26+Math.abs(Math.sin(t*4+i*0.9))*96)*p;
      return <div key={i} style={{width:22,height:h,borderRadius:99,background:i%4===0?'#F5C518':'#FF3B30'}}/>;})}
    </div></>:null}
   {sentIdx===1?<>
    <div style={{width:W,borderRadius:36,background:'rgba(4,18,28,0.96)',border:'4px solid #22D3EE',padding:'38px 44px',boxSizing:'border-box',display:'flex',flexDirection:'column',alignItems:'center',gap:28}}>
     <div style={{display:'flex',alignItems:'center',gap:34}}>
      {logo(SENT_START[1]+0.1,230)}
      <div style={{fontFamily:FB,fontSize:96,lineHeight:0.95,color:'#FFF'}}>PLAY YA<br/><span style={{color:'#22D3EE'}}>REPLAY</span></div>
     </div>
     <div style={{display:'flex',gap:16}}>{chip('▶️ PLAY = 1 VIEW',SENT_START[1]+0.6,'#22D3EE')}{chip('🔁 REPLAY = PHIR VIEW',SENT_START[1]+1.2,'#3ED97E')}</div>
     {stamp('✓ VIEW COUNT HOTA HAI',SENT_START[1]+1.9,'#3ED97E',-3)}
    </div>
    {stamp('❌ WATCH TIME KI SHART NAHI',SENT_START[1]+2.9,'#FF5C5C',3)}
    <div style={{display:'flex',gap:16}}>{chip('📅 31 MARCH 2025 SE',SENT_START[1]+3.5,'#F5C518')}</div></>:null}
   {sentIdx===2?<>
    <div style={{width:W,borderRadius:36,background:'rgba(16,8,34,0.96)',border:'4px solid #A78BFA',padding:'36px 44px',boxSizing:'border-box'}}>
     <div style={{display:'flex',gap:22}}>
      <div style={{flex:1,borderRadius:26,border:'4px solid #A78BFA',background:'rgba(80,50,160,0.35)',padding:'26px 10px',textAlign:'center'}}>
       <div style={{fontSize:64}}>🤝</div>
       <div style={{fontFamily:FB,fontSize:58,lineHeight:1,color:'#FFF',marginTop:8}}>PARTNER<br/>PROGRAM</div>
      </div>
      <div style={{flex:1,borderRadius:26,border:'4px solid #F5C518',background:'rgba(120,90,10,0.35)',padding:'26px 10px',textAlign:'center'}}>
       <div style={{fontSize:64}}>💰</div>
       <div style={{fontFamily:FB,fontSize:58,lineHeight:1,color:'#FFF',marginTop:8}}>EARNING<br/>KE LIYE</div>
      </div>
     </div>
     <div style={{textAlign:'center',marginTop:32}}>
      <div style={{fontFamily:FB,fontSize:118,lineHeight:0.95,color:'#F5C518',whiteSpace:'nowrap'}}>ENGAGED VIEWS</div>
      <div style={{fontWeight:900,fontSize:34,color:'#FFF',marginTop:10,whiteSpace:'nowrap'}}>HI COUNT HOTE HAIN ✓</div>
     </div>
    </div>
    <div style={{display:'flex',gap:16}}>{chip('👀 RUK KAR DEKHNE WALE',SENT_START[2]+4.7,'#A78BFA')}</div>
    <div style={{display:'flex',alignItems:'flex-end',gap:10,height:130}}>
     {Array.from({length:24}).map((_,i)=>{const p=ease((t-SENT_START[2]-0.6-i*0.04)/0.3);const h=(26+Math.abs(Math.sin(t*4+i*0.9))*96)*p;
      return <div key={i} style={{width:22,height:h,borderRadius:99,background:i%4===0?'#F5C518':'#A78BFA'}}/>;})}
    </div></>:null}
   {sentIdx===3?<>
    <div style={{width:W,borderRadius:36,background:'rgba(5,22,13,0.96)',border:'4px solid #3ED97E',padding:'36px 44px',boxSizing:'border-box'}}>
     <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
      <div style={{fontFamily:FB,fontSize:76,lineHeight:1,color:'#FFF'}}>SIRF VIEWS <span style={{color:'#FF5C5C'}}>❌</span></div>
      <div style={{fontFamily:FB,fontSize:76,lineHeight:1,color:'#3ED97E'}}>RETENTION ✓</div>
     </div>
     <svg width="820" height="230" viewBox="0 0 820 230" style={{marginTop:28,display:'block'}}>
      {[40,100,160].map(y=><line key={y} x1="0" y1={y} x2="820" y2={y} stroke="rgba(255,255,255,0.14)" strokeWidth="2"/>)}
      <polyline points={pts.map(p=>p.join(',')).join(' ')} fill="none" stroke="#3ED97E" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round"
       strokeDasharray="980" strokeDashoffset={980*(1-chartP)}/>
      {chartP>0?<circle cx={dotX} cy={dotY} r="17" fill="#F5C518" stroke="#FFF" strokeWidth="5"/>:null}
     </svg>
     <div style={{fontWeight:900,fontSize:34,color:'#FFF',textAlign:'center',whiteSpace:'nowrap'}}>LOG RUKTE HAIN? WAHI ASAL SIGNAL HAI</div>
    </div>
    <div style={{display:'flex',gap:16}}>{chip('📊 RETENTION DEKHO',SENT_START[3]+1.7,'#3ED97E')}</div></>:null}
   {sentIdx===4?<>
    <div style={{width:W,borderRadius:36,background:'rgba(24,15,4,0.96)',border:'4px solid #F5C518',padding:'40px 44px',boxSizing:'border-box',display:'flex',flexDirection:'column',alignItems:'center',gap:26}}>
     {logo(SENT_START[4]+0.1,320)}
     <div style={{fontFamily:FB,fontSize:92,lineHeight:1.0,color:'#FFF',textAlign:'center'}}>TUM ENGAGED VIEWS<br/><span style={{color:'#F5C518'}}>CHECK KARTE HO?</span></div>
    </div>
    <div style={{display:'flex',gap:16}}>{chip('💬 COMMENT KARO 👇',SENT_START[4]+1.3,'#3ED97E')}</div></>:null}
  </div>
  <div style={{position:'absolute',left:SAFE,top:1260,width:W,height:190,borderRadius:28,background:'rgba(10,8,18,0.92)',border:`2px solid ${accents[sentIdx]}66`,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:16,boxSizing:'border-box',overflow:'hidden'}}>
   <div style={{display:'flex',alignItems:'center',gap:16}}>
    <Img src={staticFile('shorts-views/shorts_logo.svg')} style={{height:66,width:66,objectFit:'contain'}}/>
    <div style={{fontWeight:900,fontSize:36,color:'#FFF',whiteSpace:'nowrap'}}>Analytics › Content › <span style={{color:'#F5C518'}}>Engaged views</span></div>
   </div>
   <div style={{display:'flex',alignItems:'center',gap:9,height:56}}>
    {Array.from({length:30}).map((_,i)=><div key={i} style={{width:18,height:16+Math.abs(Math.sin(t*4.5+i*0.85))*40,borderRadius:99,background:i%5===0?'#F5C518':accents[sentIdx]}}/>)}
   </div>
  </div>
  <div style={{position:'absolute',left:SAFE,top:1584,width:W,height:132,display:'flex',gap:18}}>
   {['VIEWS ↑','HAR PLAY','ENGAGED','RETENTION','COMMENT'].map((x,i)=><div key={x} style={{flex:1,borderRadius:22,background:'rgba(10,8,18,0.95)',border:`2px solid ${sentIdx===i?'#F5C518':'rgba(255,255,255,0.25)'}`,opacity:sentIdx>=i?1:0.45,display:'flex',alignItems:'center',justifyContent:'center',overflow:'hidden',padding:'0 6px',boxSizing:'border-box'}}>
    <div style={{color:'#FFF',fontWeight:800,fontSize:21,textAlign:'center'}}>{x}</div></div>)}
  </div>
  <CaptionBar/>
 </AbsoluteFill>;
};
export const ShortsViewsThumb:React.FC=()=>{
 return <AbsoluteFill style={{background:'linear-gradient(140deg,#2B0508,#0D0208 70%)',fontFamily:FF,overflow:'hidden'}}>
  {Array.from({length:8}).map((_,i)=><div key={i} style={{position:'absolute',left:-120+i*190,top:-80,width:52,height:1000,background:'rgba(255,59,48,0.10)',transform:'rotate(18deg)'}}/>)}
  <div style={{position:'absolute',left:64,top:0,height:720,width:700,display:'flex',flexDirection:'column',justifyContent:'center'}}>
   <div style={{fontFamily:FB,fontSize:215,lineHeight:0.92,color:'#FFF'}}>SIRF<br/><span style={{color:'#F5C518'}}>PLAY?</span></div>
   <div style={{marginTop:34,width:520}}>
    <div style={{display:'flex',justifyContent:'space-between',fontWeight:900,fontSize:30,color:'#FFF'}}><span>👀 VIEWS</span><span style={{color:'#FF5C5C'}}>↑↑↑</span></div>
    <div style={{height:26,borderRadius:99,background:'rgba(255,255,255,0.15)',overflow:'hidden',marginTop:8}}><div style={{height:'100%',width:'92%',background:'#FF3B30',borderRadius:99}}/></div>
    <div style={{display:'flex',justifyContent:'space-between',fontWeight:900,fontSize:30,color:'#FFF',marginTop:20}}><span>💰 PAISA</span><span style={{color:'#F5C518'}}>—</span></div>
    <div style={{height:26,borderRadius:99,background:'rgba(255,255,255,0.15)',overflow:'hidden',marginTop:8}}><div style={{height:'100%',width:'14%',background:'#F5C518',borderRadius:99}}/></div>
   </div>
  </div>
  <div style={{position:'absolute',right:56,top:96,filter:'drop-shadow(0 26px 50px rgba(255,0,0,0.4))'}}>
   <Img src={staticFile('shorts-views/shorts_logo.svg')} style={{height:530,width:530,objectFit:'contain'}}/>
  </div>
 </AbsoluteFill>;
};
