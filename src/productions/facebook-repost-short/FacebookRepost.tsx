import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {WORDS, SENT_START, type Word} from './words';
import '../../fonts';
const FF='Inter, sans-serif'; const FB='"Bebas Neue", sans-serif';
const SAFE=64; const W=1080-SAFE*2;
const clamp01=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>1-Math.pow(1-clamp01(v),3);
const KEY=new Set(['facebook','repost','reach','subtitle','border','watermark','original','distribution','monetization','band','voice','commentary','angle','nahi','kam']);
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
export const FacebookRepost:React.FC=()=>{
 const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const bgs=['linear-gradient(180deg,#06245E,#020A22)','linear-gradient(180deg,#2A0A4A,#0E0320)','linear-gradient(180deg,#3A0510,#160208)','linear-gradient(180deg,#063A24,#02170E)','linear-gradient(180deg,#3A2802,#171002)'];
 const sentIdx=SENT_START.reduce((a,s,i)=>t>=s?i:a,0);
 const hookP=ease(t/0.4);
 const chip=(txt:string,at:number,color:string)=>{const p=ease((t-at)/0.35);if(p<=0)return null;
  return <div style={{background:'rgba(5,8,15,0.92)',border:`3px solid ${color}`,borderRadius:999,padding:'13px 24px',fontWeight:900,fontSize:31,color:'#FFF',opacity:p,transform:`scale(${0.86+0.14*p})`,whiteSpace:'nowrap',maxWidth:W,boxSizing:'border-box'}}>{txt}</div>;};
 const logo=(at:number,size:number)=>{const p=ease((t-at)/0.45);if(p<=0)return null;
  return <div style={{width:size,height:size,borderRadius:44,overflow:'hidden',border:'4px solid rgba(255,255,255,0.9)',opacity:p,transform:`translateY(${(1-p)*46}px) scale(${0.94+0.06*p})`,boxShadow:'0 24px 60px rgba(0,0,0,0.55)',boxSizing:'border-box',background:'#FFF'}}>
   <Img src={staticFile('facebook-repost/facebook_official.png')} style={{width:'100%',height:'100%',objectFit:'cover'}}/></div>;};
 const stamp=(txt:string,at:number,color:string)=>{const p=ease((t-at)/0.3);if(p<=0)return null;
  return <div style={{border:`6px solid ${color}`,color,fontWeight:900,fontSize:46,letterSpacing:1,padding:'6px 28px',borderRadius:18,opacity:p,transform:`rotate(-5deg) scale(${1.5-0.5*p})`,background:'rgba(10,5,5,0.88)',whiteSpace:'nowrap',maxWidth:W,boxSizing:'border-box'}}>{txt}</div>;};
 const bars=(at:number,down:boolean,color:string)=>(
  <div style={{display:'flex',alignItems:'flex-end',gap:10,height:150}}>
   {Array.from({length:22}).map((_,i)=>{const p=ease((t-at-i*0.04)/0.3);const base=down?140-i*5:30+i*5;const h=Math.max(18,base+Math.sin(t*4+i)*10)*p;
    return <div key={i} style={{width:24,height:h,borderRadius:99,background:i%4===0?'#F5C518':color}}/>;})}
  </div>);
 const distP=ease((t-SENT_START[2]-1.8)/1.4);
 return <AbsoluteFill style={{background:bgs[sentIdx],overflow:'hidden',fontFamily:FF}}>
  <div style={{position:'absolute',width:560,height:560,borderRadius:999,background:'radial-gradient(circle,rgba(24,119,242,0.28),transparent 65%)',left:260+Math.sin(t*0.9)*90,top:500+Math.cos(t*0.7)*140}}/>
  <div style={{position:'absolute',width:440,height:440,borderRadius:999,background:'radial-gradient(circle,rgba(245,197,24,0.15),transparent 65%)',left:430+Math.cos(t*0.8)*70,top:1120+Math.sin(t*0.6)*110}}/>
  {Array.from({length:60}).map((_,i)=><div key={i} style={{position:'absolute',left:SAFE+((i*137)%W),top:320+(((i*211)+t*(18+(i%5)*7))%1180),width:5,height:5,borderRadius:99,background:'rgba(255,255,255,0.16)'}}/>)}
  <div style={{position:'absolute',left:SAFE,top:52,width:W,textAlign:'center',opacity:hookP,transform:`scale(${0.92+0.08*hookP})`}}>
   <div style={{fontFamily:FB,fontSize:106,lineHeight:0.95,color:'#FFF',whiteSpace:'nowrap'}}>REPOST = <span style={{color:'#FF3B30'}}>REACH DOWN?</span></div>
   <div style={{fontWeight:900,fontSize:34,letterSpacing:2,color:'#F5C518',marginTop:10,whiteSpace:'nowrap'}}>FACEBOOK PAR ORIGINAL BANAO!</div>
  </div>
  <div style={{position:'absolute',left:SAFE,top:340,width:W,display:'flex',flexDirection:'column',alignItems:'center',gap:30}}>
   {sentIdx===0?<>{logo(0.3,430)}{bars(1.5,true,'#1877F2')}
    <div style={{display:'flex',gap:14}}>{chip('🔁 DOOSRI VIDEO REPOST?',1.2,'#4DA3FF')}{chip('📉 REACH GIRTI HAI?',2.9,'#FF3B30')}</div></>:null}
   {sentIdx===1?<>
    <div style={{width:W,borderRadius:32,background:'rgba(18,6,36,0.97)',border:'4px solid #B07CFF',padding:'34px 40px',boxSizing:'border-box',display:'flex',flexDirection:'column',alignItems:'center',gap:24}}>
     <div style={{fontFamily:FB,fontSize:84,lineHeight:0.95,color:'#FFF',textAlign:'center'}}>SIRF YE LAGAYA TO?</div>
     <div style={{display:'flex',gap:14,flexWrap:'wrap',justifyContent:'center'}}>
      {chip('❌ SUBTITLE',SENT_START[1]+0.4,'#FF5C5C')}{chip('❌ BORDER',SENT_START[1]+1.1,'#F5C518')}{chip('❌ WATERMARK',SENT_START[1]+1.8,'#4DA3FF')}
     </div>
     {stamp('❌ ORIGINAL NAHI BANTA',SENT_START[1]+3.0,'#FF5C5C')}
    </div>
    <div style={{display:'flex',gap:14}}>{chip('⚠️ LOW-EFFORT = UNORIGINAL',SENT_START[1]+0.7,'#B07CFF')}</div>
    {bars(SENT_START[1]+2.4,true,'#B07CFF')}</>:null}
   {sentIdx===2?<>
    <div style={{width:W,borderRadius:32,background:'rgba(32,6,12,0.97)',border:'4px solid #FF3B30',padding:'34px 44px',boxSizing:'border-box'}}>
     <div style={{fontFamily:FB,fontSize:92,lineHeight:0.95,color:'#FFF',textAlign:'center'}}>BAAR BAAR KIYA TO?</div>
     <div style={{marginTop:34}}>
      <div style={{display:'flex',justifyContent:'space-between',fontWeight:900,fontSize:36,color:'#FFF'}}><span>📉 DISTRIBUTION</span><span style={{color:'#FF5C5C'}}>KAM ↓</span></div>
      <div style={{height:34,borderRadius:99,background:'rgba(255,255,255,0.15)',overflow:'hidden',marginTop:12}}>
       <div style={{height:'100%',width:`${100-72*distP}%`,background:'#FF3B30',borderRadius:99}}/></div>
     </div>
     <div style={{display:'flex',justifyContent:'center',marginTop:40}}>{stamp('💰 MONETIZATION BAND?',SENT_START[2]+3.3,'#F5C518')}</div>
     <div style={{fontWeight:900,fontSize:32,color:'rgba(255,255,255,0.85)',textAlign:'center',marginTop:28,whiteSpace:'nowrap'}}>KUCH WAQT KE LIYE BAND HO SAKTI HAI</div>
    </div>
    <div style={{display:'flex',gap:14}}>{chip('⚠️ REPEAT REPOST = RISK',SENT_START[2]+0.5,'#FF3B30')}</div></>:null}
   {sentIdx===3?<>
    <div style={{width:W,borderRadius:32,background:'rgba(6,32,20,0.97)',border:'4px solid #3ED97E',padding:'34px 40px',boxSizing:'border-box',display:'flex',flexDirection:'column',alignItems:'center',gap:26}}>
     <div style={{fontFamily:FB,fontSize:92,lineHeight:0.95,color:'#FFF',textAlign:'center'}}>YE ADD KARO ✓</div>
     <div style={{display:'flex',gap:14,flexWrap:'wrap',justifyContent:'center'}}>
      {chip('🎙️ APNI VOICE',SENT_START[3]+0.3,'#3ED97E')}{chip('💬 COMMENTARY',SENT_START[3]+0.9,'#F5C518')}{chip('💡 NAYA ANGLE',SENT_START[3]+1.5,'#4DA3FF')}
     </div>
     {stamp('✅ ORIGINAL BANAO!',SENT_START[3]+2.2,'#3ED97E')}
    </div>
    {bars(SENT_START[3]+0.8,false,'#3ED97E')}</>:null}
   {sentIdx===4?<>{logo(SENT_START[4]+0.1,340)}
    <div style={{display:'flex',gap:18,width:W}}>
     <div style={{flex:1,borderRadius:28,background:'rgba(40,8,8,0.95)',border:'4px solid #FF3B30',padding:'26px 10px',textAlign:'center',boxSizing:'border-box'}}>
      <div style={{fontFamily:FB,fontSize:64,color:'#FFF',lineHeight:1}}>🔁 REPOST?</div></div>
     <div style={{flex:1,borderRadius:28,background:'rgba(8,40,20,0.95)',border:'4px solid #3ED97E',padding:'26px 10px',textAlign:'center',boxSizing:'border-box'}}>
      <div style={{fontFamily:FB,fontSize:64,color:'#FFF',lineHeight:1}}>✅ ORIGINAL?</div></div>
    </div>
    <div style={{display:'flex',gap:14}}>{chip('💬 COMMENT KARO 👇',SENT_START[4]+0.7,'#F5C518')}</div></>:null}
  </div>
  <div style={{position:'absolute',left:SAFE,top:1260,width:W,height:190,borderRadius:28,background:'rgba(10,15,28,0.9)',border:'2px solid rgba(255,255,255,0.22)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:16,boxSizing:'border-box',overflow:'hidden'}}>
   <div style={{display:'flex',alignItems:'center',gap:16}}>
    <div style={{width:64,height:64,borderRadius:16,overflow:'hidden',flexShrink:0}}><Img src={staticFile('facebook-repost/facebook_official.png')} style={{width:'100%',height:'100%',objectFit:'cover'}}/></div>
    <div style={{fontWeight:900,fontSize:36,color:'#FFF',whiteSpace:'nowrap'}}>Repost ❌ &nbsp;·&nbsp; Apna angle <span style={{color:'#3ED97E'}}>✓</span></div>
   </div>
   <div style={{display:'flex',alignItems:'center',gap:9,height:56}}>
    {Array.from({length:30}).map((_,i)=><div key={i} style={{width:18,height:16+Math.abs(Math.sin(t*4.5+i*0.85))*40,borderRadius:99,background:i%5===0?'#F5C518':'#1877F2'}}/>)}
   </div>
  </div>
  <div style={{position:'absolute',left:SAFE,top:1584,width:W,height:132,display:'flex',gap:18}}>
   {['REPOST','ORIGINAL NAHI','RISK','ANGLE ADD','COMMENT'].map((x,i)=><div key={x} style={{flex:1,borderRadius:22,background:'rgba(10,15,28,0.95)',border:`2px solid ${sentIdx===i?'#F5C518':'rgba(255,255,255,0.25)'}`,opacity:sentIdx>=i?1:0.45,display:'flex',alignItems:'center',justifyContent:'center',overflow:'hidden',padding:'0 6px',boxSizing:'border-box'}}>
    <div style={{color:'#FFF',fontWeight:800,fontSize:20,textAlign:'center'}}>{x}</div></div>)}
  </div>
  <CaptionBar/>
 </AbsoluteFill>;
};
