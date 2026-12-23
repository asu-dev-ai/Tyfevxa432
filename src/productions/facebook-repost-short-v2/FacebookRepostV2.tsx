import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {WORDS, SENT_START, type Word} from './words';
import '../../fonts';
const FF='Inter, sans-serif'; const FB='"Bebas Neue", sans-serif';
const SAFE=54; const W=1080-SAFE*2;
const clamp01=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>1-Math.pow(1-clamp01(v),3);
const KEY=new Set(['facebook','repost','reach','subtitle','border','watermark','original','distribution','monetization','band','voice','commentary','angle','nahi','kam']);
const BLUE='#1877F2', INK='#14181F', GREY='#65676B', RED='#E41E3F', GREEN='#0E9F5A', YEL='#F5C518';

const CaptionBar:React.FC=()=>{
 const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const sent=WORDS.reduce<{n:number}|null>((a,w)=>(t>=w.start-0.1&&t<=w.end+0.3?{n:w.sent}:a),null);
 if(!sent)return null;
 const ws=WORDS.filter(w=>w.sent===sent.n);
 let cur=ws.findIndex(w=>t>=w.start&&t<w.end);
 if(cur<0){const sp=ws.map((w,i)=>t>=w.end?i:-1).filter(i=>i>=0);cur=sp.length?sp[sp.length-1]:0;}
 const chunk=Math.floor(cur/3)*3;const show=ws.slice(chunk,chunk+3);
 return <div style={{position:'absolute',left:SAFE,width:W,bottom:56,display:'flex',justifyContent:'center',zIndex:40}}>
  <div style={{background:'#FFFFFF',border:`4px solid ${BLUE}`,borderRadius:999,padding:'13px 28px',fontSize:43,fontWeight:700,fontFamily:FF,color:INK,maxWidth:W,boxSizing:'border-box',textAlign:'center',whiteSpace:'nowrap',boxShadow:'0 14px 36px rgba(20,40,90,0.25)'}}>
   {show.map((w:Word,i:number)=>{const gi=chunk+i;const isCur=gi===cur;const spoken=t>=w.start;const key=KEY.has(w.w.toLowerCase().replace(/[?,.]/g,''));
    return <span key={i} style={isCur?{background:BLUE,color:'#FFF',fontWeight:900,borderRadius:10,padding:'3px 10px',margin:'0 3px'}:{color:key&&spoken?'#B8860B':spoken?INK:'rgba(20,24,31,0.38)',fontWeight:key&&spoken?900:700,margin:'0 3px'}}>{w.w}</span>;})}
  </div></div>;
};

export const FacebookRepostV2:React.FC=()=>{
 const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const sentIdx=SENT_START.reduce((a,s,i)=>t>=s?i:a,0);
 // endless feed scroll offset (deterministic)
 const scroll=(t*130)%560;
 const skeleton=(i:number)=>{
  const y=-560+((i*560+scroll)%(560*5));
  return <div key={i} style={{position:'absolute',left:SAFE,top:y,width:W,height:470,background:'rgba(255,255,255,0.55)',borderRadius:26,boxSizing:'border-box',padding:30,opacity:0.42}}>
   <div style={{display:'flex',gap:18,alignItems:'center'}}><div style={{width:72,height:72,borderRadius:99,background:'#C9D4E6'}}/>
    <div><div style={{width:300,height:26,borderRadius:99,background:'#C9D4E6'}}/><div style={{width:180,height:20,borderRadius:99,background:'#D8E1EF',marginTop:12}}/></div></div>
   <div style={{height:250,borderRadius:18,background:'linear-gradient(135deg,#D8E4F5,#BFD2EE)',marginTop:26}}/>
   <div style={{display:'flex',gap:60,marginTop:24}}>{[120,170,110].map((w,i)=><div key={i} style={{width:w,height:22,borderRadius:99,background:'#C9D4E6'}}/>)}</div>
  </div>;};
 const avatar=(size:number)=><div style={{width:size,height:size,borderRadius:99,overflow:'hidden',flexShrink:0,background:'#FFF',border:'3px solid #D8E1EF',boxSizing:'border-box'}}>
   <Img src={staticFile('facebook-repost/facebook_official.png')} style={{width:'100%',height:'100%',objectFit:'cover'}}/></div>;
 const postHead=(name:string,sub:string)=><div style={{display:'flex',gap:18,alignItems:'center'}}>
   {avatar(84)}<div><div style={{fontWeight:900,fontSize:36,color:INK,whiteSpace:'nowrap'}}>{name}</div>
   <div style={{fontWeight:600,fontSize:27,color:GREY,whiteSpace:'nowrap'}}>{sub}</div></div>
   <div style={{marginLeft:'auto',fontWeight:900,fontSize:40,color:GREY}}>···</div></div>;
 const actionRow=(grey=false)=><div style={{display:'flex',justifyContent:'space-around',borderTop:'2px solid #E4E6EB',paddingTop:20,marginTop:22}}>
   {['👍 Like','💬 Comment','↗ Share'].map(s=><div key={s} style={{fontWeight:800,fontSize:31,color:grey?'#9AA0A6':GREY,whiteSpace:'nowrap'}}>{s}</div>)}</div>;
 const card=(children:React.ReactNode,extra:React.CSSProperties={})=><div style={{width:W,background:'#FFF',borderRadius:28,boxShadow:'0 22px 55px rgba(20,40,90,0.20)',padding:'30px 34px',boxSizing:'border-box',...extra}}>{children}</div>;
 const badge=(txt:string,at:number,bg:string,fg='#FFF')=>{const p=ease((t-at)/0.32);if(p<=0)return null;
  return <div style={{display:'inline-block',background:bg,color:fg,fontWeight:900,fontSize:32,letterSpacing:1,padding:'10px 24px',borderRadius:999,opacity:p,transform:`scale(${0.7+0.3*p})`,whiteSpace:'nowrap'}}>{txt}</div>;};
 const stamp=(txt:string,at:number,color:string)=>{const p=ease((t-at)/0.3);if(p<=0)return null;
  return <div style={{display:'inline-block',border:`7px solid ${color}`,color,fontWeight:900,fontSize:48,letterSpacing:1,padding:'8px 30px',borderRadius:18,opacity:p,transform:`rotate(-4deg) scale(${1.6-0.6*p})`,background:'rgba(255,255,255,0.94)',whiteSpace:'nowrap'}}>{txt}</div>;};
 const reachMeter=(from:number,to:number,at:number,dur:number,label:string)=>{
  const p=ease((t-at)/dur);const val=Math.round(from+(to-from)*p);const down=to<from;
  return <div style={{width:W,background:'#FFF',borderRadius:24,boxShadow:'0 16px 40px rgba(20,40,90,0.16)',padding:'24px 32px',boxSizing:'border-box'}}>
   <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
    <div style={{fontWeight:900,fontSize:36,color:INK,whiteSpace:'nowrap'}}>{label}</div>
    <div style={{fontFamily:FB,fontSize:72,lineHeight:1,color:down?RED:GREEN}}>{val}% {down?'↓':'↑'}</div></div>
   <div style={{height:30,borderRadius:99,background:'#E4E6EB',overflow:'hidden',marginTop:14}}>
    <div style={{height:'100%',width:`${val}%`,background:down?`linear-gradient(90deg,#FF8A5C,${RED})`:`linear-gradient(90deg,#3ED97E,${GREEN})`,borderRadius:99}}/></div>
  </div>;};
 const sceneIn=ease((t-SENT_START[sentIdx])/0.45);
 const wrap=(children:React.ReactNode)=><div style={{position:'absolute',left:SAFE,top:238,width:W,display:'flex',flexDirection:'column',alignItems:'center',gap:30,opacity:sceneIn,transform:`translateY(${(1-sceneIn)*70}px)`,zIndex:10}}>{children}</div>;

 return <AbsoluteFill style={{background:'linear-gradient(180deg,#DCE7F7,#EEF2F8 45%,#DCE7F7)',overflow:'hidden',fontFamily:FF}}>
  {[0,1,2,3,4].map(skeleton)}
  {/* feed top bar — part of the feed world, not a title header */}
  <div style={{position:'absolute',left:0,top:0,width:1080,height:150,background:'#FFF',boxShadow:'0 6px 24px rgba(20,40,90,0.12)',display:'flex',alignItems:'center',gap:22,padding:`0 ${SAFE}px`,boxSizing:'border-box',zIndex:20}}>
   {avatar(88)}
   <div style={{flex:1,height:74,borderRadius:999,background:'#F0F2F5',display:'flex',alignItems:'center',padding:'0 30px',fontWeight:700,fontSize:32,color:GREY,whiteSpace:'nowrap'}}>🔍 Search Facebook</div>
   <div style={{width:78,height:78,borderRadius:99,background:'#F0F2F5',display:'flex',alignItems:'center',justifyContent:'center',fontSize:38}}>🔔</div>
  </div>

  {sentIdx===0?wrap(<>
   <div style={{position:'relative',width:W}}>
    {[2,1].map(i=>{const p=ease((t-(1.55+i*0.45))/0.5);return p>0?<div key={i} style={{position:'absolute',left:i*26,top:i*26,width:W-52,height:640,background:'#FFF',borderRadius:28,opacity:0.38*p,boxShadow:'0 18px 44px rgba(20,40,90,0.18)'}}/>:null;})}
    <div style={{position:'relative'}}>{card(<>
     {postHead('Facebook Video','Doosri video · Repost')}
     <div style={{height:380,borderRadius:20,marginTop:24,background:'linear-gradient(135deg,#1877F2,#0B3D91)',position:'relative',overflow:'hidden',display:'flex',alignItems:'center',justifyContent:'center',flexDirection:'column',gap:18}}>
      <div style={{width:130,height:130,borderRadius:99,background:'rgba(255,255,255,0.95)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:56,color:BLUE,transform:`scale(${1+0.05*Math.sin(t*5)})`}}>▶</div>
      <div style={{fontFamily:FB,fontSize:76,lineHeight:0.95,color:'#FFF',whiteSpace:'nowrap'}}>DOOSRI VIDEO</div>
      <div style={{position:'absolute',top:22,right:22}}>{badge('🔁 REPOST',1.8,RED)}</div>
     </div>
     {actionRow()}
    </>)}</div>
   </div>
   {reachMeter(100,35,2.9,1.3,'👁 REACH')}
  </>):null}

  {sentIdx===1?wrap(<>
   {card(<>
    {postHead('Facebook Video','Sirf ye lagaya to?')}
    <div style={{height:520,borderRadius:20,marginTop:24,background:'linear-gradient(135deg,#5B6B82,#2E3A4C)',position:'relative',overflow:'hidden',display:'flex',alignItems:'center',justifyContent:'center'}}>
     <div style={{width:120,height:120,borderRadius:99,background:'rgba(255,255,255,0.9)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:52,color:'#2E3A4C'}}>▶</div>
     {t>=5.63?<div style={{position:'absolute',inset:18,border:`12px solid ${YEL}`,borderRadius:16,opacity:ease((t-5.63)/0.35)}}/>:null}
     {t>=6.36?<div style={{position:'absolute',transform:'rotate(-18deg)',fontWeight:900,fontSize:64,letterSpacing:6,color:'rgba(255,255,255,0.55)',whiteSpace:'nowrap',opacity:ease((t-6.36)/0.4)}}>WATERMARK</div>:null}
     {t>=4.9?<div style={{position:'absolute',left:60,right:60,bottom:34,background:'rgba(0,0,0,0.85)',borderRadius:14,padding:'14px 10px',textAlign:'center',fontWeight:800,fontSize:36,color:'#FFF',whiteSpace:'nowrap',opacity:ease((t-4.9)/0.35),transform:`translateY(${(1-ease((t-4.9)/0.35))*30}px)`}}>Subtitle yahan lag gaya</div>:null}
     <div style={{position:'absolute',top:24,left:24,display:'flex',gap:12}}>{badge('SUBTITLE',4.9,'#14181F')}{badge('BORDER',5.63,'#B8860B')}</div>
    </div>
    {actionRow(true)}
   </>)}
   {stamp('✕ ORIGINAL NAHI BANTA',7.59,RED)}
  </>):null}

  {sentIdx===2?wrap(<>
   <div style={{display:'flex',flexDirection:'column',gap:20,width:W}}>
    {[0,1,2].map(i=>{const at=9.45+i*0.75;const p=ease((t-at)/0.45);const fade=1-0.45*ease((t-11.04)/1.6);
     return <div key={i} style={{opacity:p*fade,transform:`translateY(${(1-p)*60}px)`,filter:`grayscale(${0.75*ease((t-11.04)/1.6)})`}}>
      {card(<div style={{display:'flex',alignItems:'center',gap:20}}>{avatar(76)}
       <div><div style={{fontWeight:900,fontSize:34,color:INK,whiteSpace:'nowrap'}}>Wohi Repost Video #{i+1}</div>
       <div style={{fontWeight:700,fontSize:28,color:GREY,whiteSpace:'nowrap'}}>Baar baar · duplicate</div></div>
       <div style={{marginLeft:'auto'}}>{badge('🔁 REPOST',at,RED)}</div></div>,{padding:'24px 30px'})}
     </div>;})}
   </div>
   {reachMeter(35,12,11.04,1.6,'👁 DISTRIBUTION')}
   {t>=12.57?<div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:16}}>
     {stamp('🔒 MONETIZATION BAND?',12.57,'#B8860B')}
     <div style={{fontWeight:900,fontSize:34,color:INK,background:'#FFF',borderRadius:999,padding:'12px 30px',whiteSpace:'nowrap',boxShadow:'0 12px 30px rgba(20,40,90,0.15)',opacity:ease((t-13.5)/0.4)}}>Kuch waqt ke liye band ho sakti hai</div>
    </div>:null}
  </>):null}

  {sentIdx===3?wrap(<>
   {card(<>
    {postHead('Apni Original Video','Naya angle · apni awaz')}
    <div style={{height:460,borderRadius:20,marginTop:24,background:'linear-gradient(135deg,#0E9F5A,#1877F2)',position:'relative',overflow:'hidden',display:'flex',alignItems:'center',justifyContent:'center',gap:34}}>
     {[{icon:'🎙️',label:'VOICE',at:16.63},{icon:'💬',label:'COMMENTARY',at:17.1},{icon:'💡',label:'ANGLE',at:18.36}].map(x=>{const p=ease((t-x.at)/0.4);return p>0?
      <div key={x.label} style={{display:'flex',flexDirection:'column',alignItems:'center',gap:14,opacity:p,transform:`translateY(${(1-p)*50}px) scale(${0.8+0.2*p})`}}>
       <div style={{width:150,height:150,borderRadius:99,background:'#FFF',display:'flex',alignItems:'center',justifyContent:'center',fontSize:72,boxShadow:'0 16px 36px rgba(0,0,0,0.25)'}}>{x.icon}</div>
       <div style={{fontWeight:900,fontSize:30,color:'#FFF',whiteSpace:'nowrap'}}>{x.label}</div></div>:null;})}
    </div>
    {actionRow()}
   </>)}
   {stamp('✓ ORIGINAL',18.76,GREEN)}
   {reachMeter(12,88,18.76,0.7,'👁 REACH')}
  </>):null}

  {sentIdx===4?wrap(<>
   <div style={{display:'flex',gap:26,width:W}}>
    <div style={{flex:1,opacity:0.62,filter:'grayscale(0.85)'}}>{card(<div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:18}}>
     <div style={{fontSize:84}}>🔁</div><div style={{fontFamily:FB,fontSize:64,lineHeight:0.95,color:GREY}}>REPOST</div>
     {badge('REACH DOWN ↓',19.83,RED)}</div>,{padding:'36px 20px',width:'100%'})}</div>
    <div style={{flex:1,transform:`scale(${1+0.03*Math.sin(t*4)})`}}>{card(<div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:18}}>
     <div style={{fontSize:84}}>✓</div><div style={{fontFamily:FB,fontSize:64,lineHeight:0.95,color:GREEN}}>ORIGINAL</div>
     {badge('ORIGINAL BANAO!',21.23,GREEN)}</div>,{padding:'36px 20px',width:'100%',border:`5px solid ${GREEN}`})}</div>
   </div>
   <div style={{width:W,background:'#FFF',borderRadius:28,boxShadow:'0 22px 55px rgba(20,40,90,0.20)',padding:'34px 30px',boxSizing:'border-box',textAlign:'center'}}>
    <div style={{fontFamily:FB,fontSize:92,lineHeight:0.98,color:INK}}>TUM REPOST KARTE HO<br/>YA <span style={{color:GREEN}}>ORIGINAL</span> BANATE HO?</div>
    <div style={{marginTop:24,display:'flex',justifyContent:'center'}}>{badge('💬 COMMENT KARO',20.6,BLUE)}</div>
   </div>
   <div style={{display:'flex',alignItems:'center',gap:18}}>{avatar(92)}
    <div style={{fontWeight:900,fontSize:36,color:INK,whiteSpace:'nowrap'}}>Facebook par original banao</div></div>
  </>):null}

  <CaptionBar/>
 </AbsoluteFill>;
};
