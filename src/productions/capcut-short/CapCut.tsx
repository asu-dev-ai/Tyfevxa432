import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {WORDS, SENT_START, type Word} from './words';
import '../../fonts';
const FF='Inter, sans-serif'; const FB='"Bebas Neue", sans-serif';
const SAFE=64; const W=1080-SAFE*2;
const clamp01=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>1-Math.pow(1-clamp01(v),3);
const KEY=new Set(['capcut','export','free','pro','editor','watermark','ai','credits','zero','gb','template','feature','1999','dollar','monthly']);
const CaptionBar:React.FC=()=>{
 const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const sent=WORDS.reduce<{n:number}|null>((a,w)=>(t>=w.start-0.1&&t<=w.end+0.3?{n:w.sent}:a),null);
 if(!sent)return null;
 const ws=WORDS.filter(w=>w.sent===sent.n);
 let cur=ws.findIndex(w=>t>=w.start&&t<w.end);
 if(cur<0){const sp=ws.map((w,i)=>t>=w.end?i:-1).filter(i=>i>=0);cur=sp.length?sp[sp.length-1]:0;}
 const chunk=Math.floor(cur/3)*3;const show=ws.slice(chunk,chunk+3);
 return <div style={{position:'absolute',left:SAFE,width:W,bottom:52,display:'flex',justifyContent:'center',zIndex:30}}>
  <div style={{background:'rgba(4,10,16,0.94)',borderRadius:999,padding:'14px 26px',fontSize:42,fontWeight:600,fontFamily:FF,color:'#F4F1E8',maxWidth:W,boxSizing:'border-box',textAlign:'center',whiteSpace:'nowrap',overflow:'hidden'}}>
   {show.map((w:Word,i:number)=>{const gi=chunk+i;const isCur=gi===cur;const spoken=t>=w.start;const key=KEY.has(w.w.toLowerCase().replace(/[.,?]/g,''));
    return <span key={i} style={isCur?{background:'#FFF',color:'#06121C',fontWeight:800,borderRadius:10,padding:'3px 10px',margin:'0 3px'}:{color:key&&spoken?'#F5C518':spoken?'#F4F1E8':'rgba(244,241,232,0.4)',fontWeight:key&&spoken?800:600,margin:'0 3px'}}>{w.w}</span>;})}
  </div></div>;
};
export const CapCut:React.FC=()=>{
 const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const bgs=[
  'radial-gradient(circle at 85% 12%,rgba(0,229,255,0.35),transparent 42%),linear-gradient(180deg,#062A3A,#030B12)',
  'repeating-linear-gradient(45deg,rgba(255,255,255,0.05) 0 14px,transparent 14px 42px),linear-gradient(180deg,#07301F,#03120B)',
  'radial-gradient(circle at 15% 85%,rgba(255,92,92,0.28),transparent 45%),linear-gradient(180deg,#2A0A12,#10030A)',
  'repeating-linear-gradient(0deg,rgba(255,255,255,0.06) 0 2px,transparent 2px 54px),repeating-linear-gradient(90deg,rgba(255,255,255,0.06) 0 2px,transparent 2px 54px),linear-gradient(180deg,#1D1038,#0A0518)',
  'radial-gradient(circle at 50% 30%,rgba(245,197,24,0.30),transparent 48%),linear-gradient(180deg,#2B2004,#120C02)',
  'conic-gradient(from 210deg at 50% 38%,rgba(0,229,255,0.16),transparent 18%,rgba(245,197,24,0.14) 32%,transparent 50%,rgba(0,229,255,0.16) 68%,transparent 86%),linear-gradient(180deg,#0A1836,#040A18)'];
 const sentIdx=SENT_START.reduce((a,s,i)=>t>=s?i:a,0);
 const hookP=ease(t/0.4);
 const chip=(txt:string,at:number,color:string)=>{const p=ease((t-at)/0.35);if(p<=0)return null;
  return <div style={{background:'rgba(4,10,16,0.94)',border:`3px solid ${color}`,borderRadius:999,padding:'13px 28px',fontWeight:900,fontSize:33,color:'#FFF',opacity:p,transform:`scale(${0.86+0.14*p})`,whiteSpace:'nowrap',maxWidth:W,boxSizing:'border-box'}}>{txt}</div>;};
 const cover=(file:string,at:number,h:number,wdt:number=W)=>{const p=ease((t-at)/0.45);if(p<=0)return null;
  return <div style={{width:wdt,height:h,borderRadius:32,overflow:'hidden',border:'4px solid rgba(255,255,255,0.9)',opacity:p,transform:`translateY(${(1-p)*46}px) scale(${0.94+0.06*p})`,boxShadow:'0 24px 60px rgba(0,0,0,0.55)',boxSizing:'border-box',background:'#FFF'}}>
   <Img src={staticFile(file)} style={{width:'100%',height:'100%',objectFit:'cover',objectPosition:'center 22%'}}/></div>;};
 const stamp=(txt:string,at:number,color:string)=>{const p=ease((t-at)/0.3);if(p<=0)return null;
  return <div style={{border:`6px solid ${color}`,color,fontWeight:900,fontSize:46,letterSpacing:1,padding:'8px 26px',borderRadius:18,opacity:p,transform:`rotate(-6deg) scale(${1.5-0.5*p})`,background:'rgba(8,8,12,0.88)',whiteSpace:'nowrap'}}>{txt}</div>;};
 const price=(19.99*ease((t-SENT_START[4]-0.82)/1.5)).toFixed(2);
 const cursorP=ease((t-1.9)/0.7);
 return <AbsoluteFill style={{background:bgs[sentIdx],overflow:'hidden',fontFamily:FF}}>
  <div style={{position:'absolute',width:520,height:520,borderRadius:999,border:'3px solid rgba(255,255,255,0.14)',left:500+Math.sin(t*0.8)*70,top:430+Math.cos(t*0.65)*110}}/>
  <div style={{position:'absolute',width:340,height:340,borderRadius:999,background:'radial-gradient(circle,rgba(0,229,255,0.20),transparent 65%)',left:80+Math.cos(t*0.7)*60,top:1080+Math.sin(t*0.55)*90}}/>
  {Array.from({length:54}).map((_,i)=><div key={i} style={{position:'absolute',left:SAFE+((i*149)%W),top:320+(((i*197)+t*(16+(i%5)*7))%1180),width:5,height:5,borderRadius:99,background:'rgba(255,255,255,0.16)'}}/>)}
  <div style={{position:'absolute',left:SAFE,top:56,width:W,textAlign:'center',opacity:hookP,transform:`scale(${0.92+0.08*hookP})`}}>
   <div style={{fontFamily:FB,fontSize:112,lineHeight:0.95,color:'#FFF',whiteSpace:'nowrap'}}>EXPORT FREE? <span style={{color:'#F5C518'}}>PRO KYUN?</span></div>
   <div style={{fontFamily:FF,fontWeight:900,fontSize:36,letterSpacing:2,color:'#00E5FF',marginTop:10,whiteSpace:'nowrap'}}>CAPCUT KA SACH</div>
  </div>
  <div style={{position:'absolute',left:SAFE,top:340,width:W,display:'flex',flexDirection:'column',alignItems:'center',gap:32}}>
   {sentIdx===0?<>{cover('capcut/capcut_official.png',0.3,580)}
    <div style={{position:'relative',width:W,height:250,borderRadius:28,background:'rgba(4,14,22,0.95)',border:'3px solid rgba(255,255,255,0.35)',boxSizing:'border-box',padding:'26px 34px'}}>
     <div style={{display:'flex',gap:14,alignItems:'center'}}>
      {['VIDEO','TEXT','AUDIO','EFFECT'].map((x,i)=><div key={x} style={{flex:1,height:64,borderRadius:14,background:['#00B8D9','#7C4DFF','#00C853','#FF9100'][i],color:'#FFF',fontWeight:900,fontSize:24,display:'flex',alignItems:'center',justifyContent:'center',transform:`scaleX(${0.4+0.6*ease((t-0.8-i*0.18)/0.4)})`}}>{x}</div>)}
     </div>
     <div style={{position:'absolute',right:34,bottom:24,background:'#F5C518',color:'#111',fontWeight:900,fontSize:34,borderRadius:999,padding:'12px 34px',transform:`scale(${t>2.6&&t<2.85?0.92:1})`}}>PRO 👑</div>
     <div style={{position:'absolute',left:120+cursorP*560,top:118-cursorP*38,fontSize:64,color:'#FFF',textShadow:'0 4px 14px #000',transform:'rotate(-18deg)',opacity:cursorP}}>➤</div>
    </div>
    <div style={{display:'flex',gap:18}}>{chip('EXPORT FREE HAI ✓',1.4,'#00E5FF')}{chip('⚠ EK CLICK = PRO?',3.3,'#FF5C5C')}</div></>:null}
   {sentIdx===1?<>
    <div style={{display:'flex',gap:28,alignItems:'center',width:W,justifyContent:'center'}}>
     {cover('capcut/capcut_editor.png',SENT_START[1]+0.1,860,500)}
     <div style={{display:'flex',flexDirection:'column',gap:30,alignItems:'center',width:470}}>
      <div style={{fontFamily:FB,fontSize:104,lineHeight:0.95,color:'#FFF',textAlign:'center'}}>EDITOR<br/><span style={{color:'#3ED97E'}}>FREE HAI</span></div>
      {stamp('✓ FREE',SENT_START[1]+0.95,'#3ED97E')}
      {chip('WATERMARK AKSAR NAHI',SENT_START[1]+1.95,'#F5C518')}
     </div>
    </div></>:null}
   {sentIdx===2?<>
    {[{n:'0',label:'MONTHLY AI CREDITS',sub:'FREE PLAN MEIN NAHI',at:SENT_START[2]+0.1,c:'#FF5C5C'},
      {n:'0 GB',label:'CLOUD STORAGE',sub:'NAYE SPACE KE LIYE',at:SENT_START[2]+2.4,c:'#F5C518'}].map(x=>{const p=ease((t-x.at)/0.4);
     return <div key={x.label} style={{width:W,borderRadius:32,background:'rgba(16,6,10,0.97)',border:`4px solid ${x.c}`,padding:'34px 30px',boxSizing:'border-box',textAlign:'center',opacity:p,transform:`translateY(${(1-p)*40}px)`}}>
      <div style={{fontWeight:900,fontSize:30,letterSpacing:3,color:'rgba(255,255,255,0.85)'}}>{x.label}</div>
      <div style={{fontFamily:FB,fontSize:215,lineHeight:0.95,color:x.c}}>{x.n}</div>
      <div style={{height:24,borderRadius:99,background:'rgba(255,255,255,0.14)',overflow:'hidden',margin:'8px 30px'}}>
       <div style={{height:'100%',width:`${6+4*Math.sin(t*3)}%`,background:x.c,borderRadius:99}}/></div>
      <div style={{fontWeight:900,fontSize:32,color:'#FFF'}}>{x.sub}</div>
     </div>;})}
    <div style={{display:'flex',gap:18}}>{chip('FREE PLAN = EDITOR ONLY',SENT_START[2]+1.6,'#00E5FF')}</div>
   </>:null}
   {sentIdx===3?<>
    <div style={{display:'flex',gap:24,width:W,justifyContent:'center'}}>
     {cover('capcut/capcut_templates.png',SENT_START[3]+0.1,740,455)}
     {cover('capcut/capcut_ai.png',SENT_START[3]+1.35,740,455)}
    </div>
    <div style={{display:'flex',gap:18}}>{chip('PRO TEMPLATE',SENT_START[3]+0.55,'#B388FF')}{chip('AI FEATURE ✦',SENT_START[3]+1.35,'#00E5FF')}</div>
    {stamp('⛔ EXPORT RUK SAKTA HAI',SENT_START[3]+2.35,'#FF5C5C')}
   </>:null}
   {sentIdx===4?<>
    <div style={{width:W,borderRadius:36,background:'rgba(24,18,5,0.97)',border:'4px solid #F5C518',padding:'48px 30px',boxSizing:'border-box',textAlign:'center',opacity:ease((t-SENT_START[4]-0.1)/0.4)}}>
     <div style={{display:'flex',justifyContent:'center',alignItems:'center',gap:22}}>
      <div style={{width:110,height:110,borderRadius:28,overflow:'hidden',background:'#FFF'}}><Img src={staticFile('capcut/capcut_icon.png')} style={{width:'100%',height:'100%',objectFit:'cover'}}/></div>
      <div style={{fontFamily:FB,fontSize:96,color:'#FFF',whiteSpace:'nowrap'}}>CAPCUT PRO</div>
     </div>
     <div style={{fontFamily:FB,fontSize:285,lineHeight:0.95,color:'#F5C518'}}>${price}</div>
     <div style={{fontWeight:900,fontSize:38,color:'#FFF',letterSpacing:2}}>AMERICA MEIN · HAR MAHINA</div>
     <div style={{height:26,borderRadius:99,background:'rgba(255,255,255,0.15)',overflow:'hidden',margin:'24px 30px 6px'}}>
      <div style={{height:'100%',width:`${(parseFloat(price)/19.99)*100}%`,background:'#3ED97E',borderRadius:99}}/></div>
    </div>
    <div style={{display:'flex',gap:18}}>{chip('19.99 DOLLAR MONTHLY',SENT_START[4]+2.4,'#3ED97E')}</div>
    {cover('capcut/capcut_templates.png',SENT_START[4]+1.9,270)}
   </>:null}
   {sentIdx===5?<>{cover('capcut/capcut_captions.png',SENT_START[5]+0.1,620,430)}
    <div style={{fontFamily:FB,fontSize:100,lineHeight:1.0,color:'#FFF',textAlign:'center',width:W}}>TUM <span style={{color:'#3ED97E'}}>FREE</span> HO<br/>YA <span style={{color:'#F5C518'}}>PRO?</span></div>
    <div style={{display:'flex',gap:22}}>
     <div style={{background:'#3ED97E',color:'#04120A',fontWeight:900,fontSize:40,borderRadius:999,padding:'16px 52px',transform:`scale(${0.8+0.2*ease((t-SENT_START[5]-0.95)/0.35)})`,opacity:ease((t-SENT_START[5]-0.95)/0.35)}}>FREE ✓</div>
     <div style={{background:'#F5C518',color:'#111',fontWeight:900,fontSize:40,borderRadius:999,padding:'16px 52px',transform:`scale(${0.8+0.2*ease((t-SENT_START[5]-1.55)/0.35)})`,opacity:ease((t-SENT_START[5]-1.55)/0.35)}}>PRO 👑</div>
    </div>
    <div style={{display:'flex',gap:18}}>{chip('COMMENT KARO ↓',SENT_START[5]+2.15,'#00E5FF')}</div></>:null}
  </div>
  <div style={{position:'absolute',left:SAFE,top:1408,width:W,height:150,borderRadius:28,background:'rgba(4,12,20,0.92)',border:'2px solid rgba(255,255,255,0.22)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:14,boxSizing:'border-box',overflow:'hidden'}}>
   <div style={{display:'flex',alignItems:'center',gap:10,height:70}}>
    {Array.from({length:34}).map((_,i)=><div key={i} style={{width:16,height:18+Math.abs(Math.sin(t*4.2+i*0.8))*50,borderRadius:99,background:i%5===0?'#F5C518':'#00E5FF'}}/>)}
   </div>
   <div style={{fontWeight:900,fontSize:30,letterSpacing:2,color:'#FFF'}}>capcut.com</div>
  </div>
  <div style={{position:'absolute',left:SAFE,top:1592,width:W,height:124,display:'flex',gap:14}}>
   {['EXPORT?','EDITOR FREE','0 CREDITS','PRO BLOCK','19.99$','FREE YA PRO'].map((x,i)=><div key={x} style={{flex:1,borderRadius:22,background:'rgba(4,12,20,0.95)',border:`2px solid ${sentIdx===i?'#F5C518':'rgba(255,255,255,0.25)'}`,opacity:sentIdx>=i?1:0.45,display:'flex',alignItems:'center',justifyContent:'center',overflow:'hidden',padding:'0 4px',boxSizing:'border-box'}}>
    <div style={{color:'#FFF',fontWeight:800,fontSize:19,textAlign:'center'}}>{x}</div></div>)}
  </div>
  <CaptionBar/>
 </AbsoluteFill>;
};
