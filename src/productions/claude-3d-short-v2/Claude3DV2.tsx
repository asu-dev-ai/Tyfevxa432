import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {WORDS, SENT_START, SENT_DUR, type Word} from './words';
import '../../fonts';
const FF='Inter, sans-serif'; const FB='"Bebas Neue", sans-serif';
const SAFE=56; const W=1080-SAFE*2;
const cl=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>1-Math.pow(1-cl(v),3);
const pop=(v:number)=>{const p=cl(v);return Math.max(.01,1+2.2*Math.pow(p-1,3)+1.2*Math.pow(p-1,2));};
const KEY=new Set(['claude','asal','3d','model','anthropic','builds','beta','description','photo','sketch','editable','ghooma','simulation','stress','test','bend','break','stl','3mf','export','print','step','cad','free','nahi','pro','max','ultra','paid','plans','pehle','banayenge','comment']);
const Caption:React.FC=()=>{const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const s=WORDS.reduce<number>((a,w)=>t>=w.start-.1&&t<=w.end+.4?w.sent:a,0);if(!s)return null;
 const ws=WORDS.filter(w=>w.sent===s);let cur=ws.findIndex(w=>t>=w.start&&t<w.end);if(cur<0)cur=Math.max(0,ws.filter(w=>t>=w.end).length-1);
 const chunk=Math.floor(cur/3)*3;const show=ws.slice(chunk,chunk+3);
 return <div style={{position:'absolute',left:SAFE,width:W,bottom:52,display:'flex',justifyContent:'center',zIndex:90}}><div style={{background:'rgba(8,8,14,.95)',borderRadius:999,padding:'15px 30px',fontSize:45,fontWeight:600,fontFamily:FF,color:'#fff',whiteSpace:'nowrap',boxShadow:'0 16px 40px rgba(0,0,0,.4)'}}>{show.map((w:Word,i:number)=>{const gi=chunk+i;const is=gi===cur;const sp=t>=w.start;const k=KEY.has(w.w.toLowerCase().replace(/[:!?.,—]/g,''));return <span key={i} style={is?{background:'#fff',color:'#0B0F19',fontWeight:800,borderRadius:10,padding:'3px 10px',margin:'0 3px'}:{color:k&&sp?'#FFD60A':sp?'#fff':'rgba(255,255,255,.42)',fontWeight:k&&sp?800:600,margin:'0 3px'}}>{w.w}</span>;})}</div></div>;};
const BG=[
 'radial-gradient(950px 950px at 85% 0%,#7C2D12 0%,#431407 52%,#140702 100%)',
 'linear-gradient(200deg,#1C1917,#7C2D12 58%,#140702)',
 'radial-gradient(950px 950px at 10% 0%,#134E4A 0%,#042F2E 55%,#02120F 100%)',
 'linear-gradient(200deg,#172554,#1E3A8A 58%,#050B24)',
 'radial-gradient(950px 950px at 50% 0%,#581C87 0%,#2E1065 55%,#0B0218 100%)',
 'linear-gradient(200deg,#450A0A,#991B1B 58%,#1A0202)',
 'linear-gradient(200deg,#052E16,#166534 58%,#02120A)'];
const HEAD=[['SIRF LIKHO','ASAL 3D MODEL!'],['CLAUDE 3D','BUILDS BETA'],['PHOTO SE','3D MODEL!'],['STRESS TEST','BHI HOGA!'],['EXPORT KARO','3D PRINT KARO!'],['LEKIN FREE','NAHI HAI!'],['AAP KYA','BANAYENGE?']];
const ACC=['#FDBA74','#FDBA74','#5EEAD4','#93C5FD','#D8B4FE','#FCA5A5','#86EFAC'];
// actual 3D model image on a turntable: perspective rotateY sway + scale + pan, never a box
const Model:React.FC<{lt:number;src:string;h?:number;delay?:number}>=({lt,src,h=900,delay=0})=>{
 const p=ease((lt-delay)*1.8); const sway=Math.sin(Math.max(0,lt-delay)*1.15)*13;
 return <div style={{perspective:1400,display:'flex',justifyContent:'center'}}>
  <div style={{width:880,height:h,borderRadius:44,overflow:'hidden',boxShadow:'0 36px 80px rgba(0,0,0,.55)',border:'4px solid rgba(255,255,255,.25)',
   transform:`rotateY(${sway}deg) scale(${.86+.14*p}) translateY(${(1-p)*90+Math.sin(lt*1.7)*8}px)`,opacity:cl((lt-delay)*3)}}>
   <Img src={staticFile(src)} style={{width:'100%',height:'100%',objectFit:'cover',transform:`scale(${1.12+Math.sin(lt*.8)*.04}) translateX(${Math.sin(lt*.9)*22}px)`}}/>
  </div></div>;};
const Chips:React.FC<{lt:number;delay:number;items:string[];color:string}>=({lt,delay,items,color})=>(
 <div style={{display:'flex',gap:18,justifyContent:'center',flexWrap:'wrap'}}>
  {items.map((c,i)=><div key={i} style={{background:color,color:'#fff',borderRadius:999,padding:'15px 30px',fontWeight:900,fontSize:37,transform:`scale(${pop((lt-delay-i*.55)*2.6)})`,opacity:cl((lt-delay-i*.55)*3),boxShadow:'0 18px 40px rgba(0,0,0,.4)'}}>{c}</div>)}
 </div>);
const PromptBar:React.FC<{lt:number;text:string}>=({lt,text})=>(
 <div style={{background:'#fff',borderRadius:36,padding:'24px 32px',boxShadow:'0 26px 60px rgba(0,0,0,.45)',transform:`translateY(${(1-ease(lt*2.4))*80}px)`,opacity:cl(lt*3)}}>
  <div style={{display:'flex',alignItems:'center',gap:20}}>
   <Img src={staticFile('claude-3d-v2/claude.png')} style={{width:80,height:80,borderRadius:20}}/>
   <div style={{fontWeight:800,fontSize:42,color:'#111827'}}>{text}</div>
   <div style={{marginLeft:'auto',fontSize:54}}>⬆️</div>
  </div></div>);
const Stamp:React.FC<{lt:number;delay:number;text:string;color:string;top:number}>=({lt,delay,text,color,top})=>(
 <div style={{position:'absolute',left:90,width:900,top,background:color,borderRadius:36,padding:'24px 0',textAlign:'center',fontFamily:FB,fontSize:68,color:'#fff',transform:`scale(${pop((lt-delay)*2.4)}) rotate(-2deg)`,opacity:cl((lt-delay)*3),boxShadow:'0 30px 65px rgba(0,0,0,.45)',zIndex:20}}>{text}</div>);

export const Claude3DV2:React.FC=()=>{const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 let sent=1;SENT_START.forEach((s,i)=>{if(t>=s-.05)sent=i+1;});
 const scene=sent-1; const lt=t-SENT_START[sent-1];
 const fadeOut=scene===6?1-cl((t-(SENT_START[6]+SENT_DUR[6]+.15))/.65):1;
 const stress=Math.round(cl((lt-1.2)/2.2)*87);
 return <AbsoluteFill style={{background:BG[scene],overflow:'hidden',fontFamily:FF,opacity:fadeOut}}>
  {Array.from({length:14}).map((_,i)=><div key={i} style={{position:'absolute',left:50+(i%4)*270,top:110+Math.floor(i/4)*480,width:22,height:22,background:'rgba(255,255,255,.10)',borderRadius:6,transform:`rotate(45deg) translateY(${Math.sin(lt*1.6+i)*14}px)`}}/>)}
  <div style={{position:'absolute',top:52,left:SAFE,width:W,textAlign:'center',zIndex:5}}>
   <div style={{display:'inline-flex',alignItems:'center',gap:16,background:'rgba(0,0,0,.45)',borderRadius:999,padding:'10px 32px',transform:`scale(${pop(lt*2.4)})`}}>
    <Img src={staticFile('claude-3d-v2/claude.png')} style={{width:52,height:52,borderRadius:12}}/>
    <span style={{color:'#fff',fontWeight:900,fontSize:30,letterSpacing:2}}>CLAUDE 3D BUILDS</span>
   </div>
   <div style={{marginTop:16,fontFamily:FB,fontSize:104,lineHeight:.95,color:'#fff',textShadow:'0 10px 30px rgba(0,0,0,.45)',transform:`translateY(${(1-ease(lt*2.2))*50}px)`,opacity:ease(lt*2.6)}}>{HEAD[scene][0]}</div>
   <div style={{fontFamily:FB,fontSize:96,lineHeight:.95,color:ACC[scene],textShadow:'0 10px 30px rgba(0,0,0,.45)',transform:`translateY(${(1-ease(lt*2.2-.25))*50}px)`,opacity:ease(lt*2.6-.3)}}>{HEAD[scene][1]}</div>
  </div>

  {scene===0&&<div style={{position:'absolute',left:SAFE,width:W,top:470,zIndex:10,display:'flex',flexDirection:'column',gap:26}}>
    <PromptBar lt={lt} text="ek desk lamp banao…"/>
    <Model lt={lt} src="claude-3d-v2/lamp.jpg" h={820} delay={.7}/>
   </div>}
  {scene===1&&<div style={{position:'absolute',left:SAFE,width:W,top:480,zIndex:10,display:'flex',flexDirection:'column',gap:26,alignItems:'center'}}>
    <Model lt={lt} src="claude-3d-v2/official.jpg" h={640}/>
    <Chips lt={lt} delay={1.2} items={['ANTHROPIC ✓','BETA ✓']} color="#C2410C"/>
   </div>}
  {scene===2&&<div style={{position:'absolute',left:SAFE,width:W,top:470,zIndex:10,display:'flex',flexDirection:'column',gap:24}}>
    <Model lt={lt} src="claude-3d-v2/robot.jpg" h={830}/>
    <Chips lt={lt} delay={1.6} items={['DESCRIPTION','PHOTO','SKETCH']} color="#0F766E"/>
   </div>}
  {scene===3&&<div style={{position:'absolute',left:SAFE,width:W,top:470,zIndex:10,display:'flex',flexDirection:'column',gap:24}}>
    <div style={{position:'relative'}}>
     <Model lt={lt} src="claude-3d-v2/lamp.jpg" h={800}/>
     <div style={{position:'absolute',left:110,top:120,width:760,height:560,borderRadius:40,background:`linear-gradient(200deg,rgba(239,68,68,${.12+cl((lt-1.2)/2.2)*.3}),rgba(234,179,8,.18),transparent)`,opacity:cl((lt-1)*2),pointerEvents:'none'}}/>
    </div>
    <div style={{background:'rgba(0,0,0,.55)',borderRadius:32,padding:'22px 34px',opacity:cl((lt-1.1)*3)}}>
     <div style={{display:'flex',justifyContent:'space-between',color:'#fff',fontWeight:900,fontSize:38}}><span>STRESS</span><span style={{color:'#FCA5A5'}}>{stress}%</span></div>
     <div style={{height:30,background:'rgba(255,255,255,.2)',borderRadius:999,marginTop:12,overflow:'hidden'}}><div style={{height:'100%',width:`${stress}%`,background:'linear-gradient(90deg,#22C55E,#EAB308,#EF4444)',borderRadius:999}}/></div>
    </div>
   </div>}
  {scene===4&&<div style={{position:'absolute',left:SAFE,width:W,top:470,zIndex:10,display:'flex',flexDirection:'column',gap:24}}>
    <Model lt={lt} src="claude-3d-v2/printer.jpg" h={830}/>
    <Chips lt={lt} delay={1.4} items={['STL','3MF','STEP']} color="#7C3AED"/>
   </div>}
  {scene===5&&<>
   <div style={{position:'absolute',left:SAFE,width:W,top:540,zIndex:10,display:'flex',gap:24}}>
    {[['PRO','$20'],['MAX','$100'],['ULTRA','$200']].map(([n,p],i)=>(
     <div key={n} style={{flex:1,background:'#fff',borderRadius:38,padding:'44px 10px',textAlign:'center',boxShadow:'0 30px 65px rgba(0,0,0,.45)',transform:`translateY(${(1-ease((lt-.3-i*.5)*2.4))*110}px) scale(${pop((lt-.3-i*.5)*2.2)})`,opacity:cl((lt-.3-i*.5)*3)}}>
      <Img src={staticFile('claude-3d-v2/claude.png')} style={{width:120,height:120,borderRadius:28}}/>
      <div style={{fontFamily:FB,fontSize:76,color:'#111827',lineHeight:1,marginTop:14}}>{n}</div>
      <div style={{fontWeight:900,fontSize:46,color:'#C2410C'}}>{p}<span style={{fontSize:30,color:'#6B7280'}}>/month</span></div>
      <div style={{fontWeight:800,fontSize:34,color:'#16A34A',marginTop:10}}>3D BUILDS ✓</div>
     </div>))}
   </div>
   <Stamp lt={lt} delay={2.2} text="FREE PLAN PAR NAHI ❌" color="#991B1B" top={1180}/>
  </>}
  {scene===6&&<div style={{position:'absolute',left:SAFE,width:W,top:470,zIndex:10,display:'flex',flexDirection:'column',gap:24,alignItems:'center'}}>
    <Model lt={lt} src="claude-3d-v2/room.jpg" h={800}/>
    <div style={{textAlign:'center',fontFamily:FB,fontSize:80,color:'#fff',opacity:cl((lt-1.8)*3),transform:`scale(${pop((lt-1.8)*2.4)})`,textShadow:'0 10px 30px rgba(0,0,0,.45)'}}>SABSE PEHLE KYA BANAYENGE? 👇</div>
   </div>}
  <Caption/>
 </AbsoluteFill>;};
