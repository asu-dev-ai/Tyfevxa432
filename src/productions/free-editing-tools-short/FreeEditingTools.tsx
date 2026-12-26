import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {WORDS, SENT_START, SENT_DUR, type Word} from './words';
import '../../fonts';
const FF='Inter, sans-serif'; const FB='"Bebas Neue", sans-serif';
const SAFE=56; const W=1080-SAFE*2;
const cl=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>1-Math.pow(1-cl(v),3);
const pop=(v:number)=>{const p=cl(v);return Math.max(.01,1+2.2*Math.pow(p-1,3)+1.2*Math.pow(p-1,2));};
const KEY=new Set(['expensive','software','3','free','tools','paise','davinci','resolve!','professional','color','grading','audio','basic','version','descript!','text','transcript','words','delete','automatically','capcut!','auto','captions,','transitions','features','social','media','favourite','comment','subscribe']);
const Caption:React.FC=()=>{const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const s=WORDS.reduce<number>((a,w)=>t>=w.start-.1&&t<=w.end+.4?w.sent:a,0);if(!s)return null;
 const ws=WORDS.filter(w=>w.sent===s);let cur=ws.findIndex(w=>t>=w.start&&t<w.end);if(cur<0)cur=Math.max(0,ws.filter(w=>t>=w.end).length-1);
 const chunk=Math.floor(cur/3)*3;const show=ws.slice(chunk,chunk+3);
 return <div style={{position:'absolute',left:SAFE,width:W,bottom:52,display:'flex',justifyContent:'center',zIndex:90}}><div style={{background:'rgba(8,8,14,.95)',borderRadius:999,padding:'15px 30px',fontSize:45,fontWeight:600,fontFamily:FF,color:'#fff',whiteSpace:'nowrap',boxShadow:'0 16px 40px rgba(0,0,0,.4)'}}>{show.map((w:Word,i:number)=>{const gi=chunk+i;const is=gi===cur;const sp=t>=w.start;const k=KEY.has(w.w.toLowerCase());return <span key={i} style={is?{background:'#fff',color:'#0B0F19',fontWeight:800,borderRadius:10,padding:'3px 10px',margin:'0 3px'}:{color:k&&sp?'#FFD60A':sp?'#fff':'rgba(255,255,255,.42)',fontWeight:k&&sp?800:600,margin:'0 3px'}}>{w.w}</span>;})}</div></div>;};
// scene index 0..4 by sentence
const sceneOf=(sent:number)=>sent<=2?0:sent<=5?1:sent<=8?2:sent<=10?3:4;
const BG=['linear-gradient(170deg,#2A0505,#991B1B 55%,#111827)','linear-gradient(170deg,#020617,#1E3A8A 60%,#0B1026)','linear-gradient(170deg,#2E1065,#7C3AED 60%,#1E1B4B)','linear-gradient(170deg,#052E16,#15803D 60%,#052E16)','linear-gradient(170deg,#1E1B4B,#581C87 60%,#111827)'];
const PILL=['💸 EDITING SOFTWARE','1️⃣ DAVINCI RESOLVE','2️⃣ DESCRIPT','3️⃣ CAPCUT','🎬 CREATOR TIPS'];
const HEAD=[['EXPENSIVE','EDITING SOFTWARE?'],['DAVINCI','RESOLVE'],['EDIT VIDEO','LIKE TEXT!'],['CAPCUT','SUPER EASY!'],['WHICH ONE IS','YOUR FAVOURITE?']];
const Icon:React.FC<{src:string;size:number;lt:number;delay?:number;radius?:number}>=({src,size,lt,delay=0,radius=36})=>(
 <Img src={staticFile(src)} style={{width:size,height:size,objectFit:'cover',borderRadius:radius,transform:`scale(${pop(lt*2.2-delay)})`,opacity:cl((lt-delay)*3),boxShadow:'0 24px 55px rgba(0,0,0,.45)',background:'#fff'}}/>);
const Label:React.FC<{lt:number;delay:number;text:string;color:string}>=({lt,delay,text,color})=>(
 <div style={{background:'#fff',borderRadius:999,padding:'16px 34px',fontFamily:FB,fontSize:56,color:'#111827',letterSpacing:1,transform:`translateY(${(1-ease(lt*2.2-delay))*70}px) scale(${pop(lt*2-delay)})`,opacity:ease(lt*2.5-delay),boxShadow:'0 20px 45px rgba(0,0,0,.35)',borderBottom:`10px solid ${color}`,whiteSpace:'nowrap'}}>{text}</div>);
// Animated editing timeline: multiple tracks, clips, moving playhead
const Timeline:React.FC<{lt:number;dur:number;width:number;tracks?:string[][];compact?:boolean;deleteAt?:number}>=({lt,dur,width,tracks,compact,deleteAt})=>{
 const prog=cl(lt/Math.max(dur,.1));
 const rows=tracks||[['#3B82F6','#60A5FA','#2563EB'],['#22C55E','#4ADE80'],['#F59E0B','#FBBF24','#D97706']];
 const rh=compact?34:46;
 return <div style={{position:'relative',width,background:'#0F172A',borderRadius:20,padding:compact?14:20,boxSizing:'border-box',boxShadow:'inset 0 0 0 2px rgba(255,255,255,.12)'}}>
  {rows.map((row,r)=><div key={r} style={{display:'flex',gap:8,marginBottom:r<rows.length-1?8:0,height:rh}}>
   {row.map((c,i)=>{
     const gone=deleteAt!==undefined&&r===0&&i===1;
     const shrink=gone?1-ease((lt-deleteAt)*2.5):1;
     return <div key={i} style={{flex:(i===1?1.4:1)*Math.max(shrink,.001),background:c,borderRadius:10,opacity:gone?Math.max(shrink,.15):1,display:'flex',alignItems:'center',justifyContent:'center',color:'rgba(255,255,255,.9)',fontSize:compact?20:26,fontWeight:800,overflow:'hidden'}}>{r===0?'🎬':r===1?'🎵':'✨'}</div>;})}
  </div>)}
  <div style={{position:'absolute',top:6,bottom:6,left:14+prog*(width-36),width:5,background:'#EF4444',borderRadius:3,boxShadow:'0 0 16px rgba(239,68,68,.9)'}}>
   <div style={{position:'absolute',top:-4,left:-9,width:0,height:0,borderLeft:'11px solid transparent',borderRight:'11px solid transparent',borderTop:'16px solid #EF4444'}}/>
  </div>
 </div>;};
const Cursor:React.FC<{x:number;y:number;op:number;click?:boolean}>=({x,y,op,click})=>(
 <div style={{position:'absolute',left:x,top:y,zIndex:30,opacity:op,transform:`scale(${click?.82:1})`,filter:'drop-shadow(0 8px 14px rgba(0,0,0,.5))'}}>
  <svg width="76" height="98" viewBox="0 0 86 110"><path d="M4 4 L4 84 L28 62 L44 102 L62 94 L46 56 L78 56 Z" fill="#fff" stroke="#111" strokeWidth="6" strokeLinejoin="round"/></svg>
 </div>);
export const FreeEditingTools:React.FC=()=>{const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 let sent=1;SENT_START.forEach((s,i)=>{if(t>=s-.05)sent=i+1;});
 const scene=sceneOf(sent); const lt=t-SENT_START[sent-1];
 const sceneStart=SENT_START[[0,2,5,8,10][scene]]; const slt=t-sceneStart;
 const fadeOut=scene===4?1-cl((t-(SENT_START[11]+SENT_DUR[11]-.1))/.8):1;
 return <AbsoluteFill style={{background:BG[scene],overflow:'hidden',fontFamily:FF,opacity:fadeOut}}>
  {Array.from({length:10}).map((_,i)=><div key={i} style={{position:'absolute',left:70+i*104,top:30,width:18,height:18,borderRadius:9,background:(Math.floor(f/20)+i)%2?'rgba(255,214,10,.95)':'rgba(255,255,255,.55)',boxShadow:'0 0 20px rgba(255,214,10,.8)'}}/>)}
  <div style={{position:'absolute',top:76,left:SAFE,width:W,textAlign:'center',zIndex:5}}>
   <div style={{display:'inline-block',background:'#DC2626',color:'#fff',borderRadius:999,padding:'8px 32px',fontWeight:900,fontSize:32,letterSpacing:2,transform:`scale(${pop(slt*2.2)})`}}>{PILL[scene]}</div>
   <div style={{marginTop:20,fontFamily:FB,fontSize:108,lineHeight:.95,color:'#fff',textShadow:'0 10px 30px rgba(0,0,0,.45)',transform:`translateY(${(1-ease(slt*2))*50}px)`,opacity:ease(slt*2.5)}}>{HEAD[scene][0]}</div>
   <div style={{fontFamily:FB,fontSize:92,lineHeight:.95,color:'#FFD60A',textShadow:'0 10px 30px rgba(0,0,0,.45)',transform:`translateY(${(1-ease(slt*2-.25))*50}px)`,opacity:ease(slt*2.5-.3)}}>{HEAD[scene][1]}</div>
  </div>

  {scene===0&&sent===1&&<>
   <div style={{position:'absolute',left:0,right:0,top:520,textAlign:'center',fontSize:170,transform:`scale(${pop(lt*2)}) rotate(${Math.sin(f/6)*6}deg)`}}>💸</div>
   <div style={{position:'absolute',left:SAFE,width:W,top:780,display:'flex',gap:28,justifyContent:'center'}}>
    {['$20/mo','$30/mo','$50/mo'].map((p,i)=><div key={i} style={{background:'#fff',borderRadius:30,padding:'44px 10px',flex:1,textAlign:'center',transform:`translateY(${(1-ease(lt*2.2-.3-i*.25))*140}px) rotate(${i===1?0:i===0?-4:4}deg)`,opacity:ease(lt*2.5-.3-i*.25),boxShadow:'0 28px 60px rgba(0,0,0,.4)'}}><div style={{fontSize:64}}>💳</div><div style={{fontFamily:FB,fontSize:72,color:'#991B1B'}}>{p}</div><div style={{fontWeight:800,fontSize:30,color:'#666'}}>subscription</div></div>)}
   </div>
   <div style={{position:'absolute',left:190,top:1060,width:700,textAlign:'center',fontSize:300,transform:`scale(${pop((lt-1.7)*2.6)}) rotate(-8deg)`,opacity:cl((lt-1.7)*3),zIndex:6}}>❌</div>
   <div style={{position:'absolute',left:0,right:0,top:1460,textAlign:'center',fontFamily:FB,fontSize:84,color:'#fff',opacity:cl((lt-2.1)*3),transform:`scale(${pop((lt-2.1)*2.4)})`}}>BAND KARO! 🛑</div>
  </>}
  {scene===0&&sent===2&&<>
   <div style={{position:'absolute',left:SAFE,width:W,top:600,display:'flex',gap:30,justifyContent:'center'}}>
    {[['free-editing-tools/davinci.png','DaVinci'],['free-editing-tools/descript.png','Descript'],['free-editing-tools/capcut.png','CapCut']].map((c,i)=>
     <div key={i} style={{background:'#fff',borderRadius:36,padding:'34px 8px',flex:1,textAlign:'center',transform:`translateY(${(1-ease(lt*2.4-i*.3))*180}px) scale(${pop(lt*2-i*.3)})`,opacity:ease(lt*2.6-i*.3),boxShadow:'0 30px 65px rgba(0,0,0,.42)'}}>
      <Icon src={c[0]} size={210} lt={lt} delay={i*.3}/>
      <div style={{fontFamily:FB,fontSize:58,color:'#111827',marginTop:16}}>{c[1]}</div>
      <div style={{fontWeight:900,fontSize:34,color:'#16A34A'}}>FREE ✅</div>
     </div>)}
   </div>
   <div style={{position:'absolute',left:90,width:900,top:1240,textAlign:'center',background:'#FFD60A',borderRadius:36,padding:'36px 0',fontFamily:FB,fontSize:104,color:'#111827',transform:`scale(${pop((lt-1.1)*2.4)}) rotate(-2deg)`,opacity:cl((lt-1.1)*3),boxShadow:'0 30px 65px rgba(0,0,0,.45)'}}>3 FREE ALTERNATIVES!</div>
   <div style={{position:'absolute',left:0,right:0,top:1490,textAlign:'center',fontSize:90,opacity:cl((lt-2.2)*3)}}>💰⬇️ 😍</div>
  </>}

  {scene===1&&<>
   <div style={{position:'absolute',left:0,right:0,top:500,display:'flex',justifyContent:'center',alignItems:'center',gap:30}}>
    <Icon src="free-editing-tools/davinci.png" size={sent===3?300:190} lt={slt}/>
    {sent===3&&<div style={{fontFamily:FB,fontSize:96,color:'#fff',lineHeight:.95}}>DAVINCI<br/><span style={{color:'#7DD3FC'}}>RESOLVE</span></div>}
   </div>
   {sent===3&&<div style={{position:'absolute',left:140,width:800,top:1050}}><Timeline lt={lt} dur={SENT_DUR[2]} width={800}/></div>}
   {sent>=4&&<div style={{position:'absolute',left:76,width:928,top:730,background:'rgba(255,255,255,.97)',borderRadius:36,padding:26,boxSizing:'border-box',transform:`translateY(${(1-ease(lt*2))*120}px)`,opacity:ease(lt*2.4),boxShadow:'0 34px 75px rgba(0,0,0,.5)'}}>
     <div style={{display:'flex',gap:10,marginBottom:18}}>{['#EF4444','#F59E0B','#22C55E'].map((c,i)=><div key={i} style={{width:26,height:26,borderRadius:13,background:c}}/>) }<div style={{marginLeft:14,fontWeight:900,fontSize:32,color:'#334155'}}>DaVinci Resolve — Edit Page</div></div>
     <div style={{height:230,borderRadius:22,background:'linear-gradient(140deg,#0EA5E9,#1E3A8A 60%,#F59E0B)',display:'flex',alignItems:'center',justifyContent:'center',gap:26}}>
      <div style={{fontSize:110}}>🎬</div>
      <div style={{display:'flex',gap:18}}>{['#EF4444','#22C55E','#3B82F6'].map((c,i)=><div key={i} style={{width:104,height:104,borderRadius:52,background:`conic-gradient(${c},#111827,${c})`,border:'8px solid #fff',boxSizing:'border-box',transform:`scale(${pop(lt*2.2-.5-i*.45)}) rotate(${lt*40+i*60}deg)`,opacity:cl((lt-.5-i*.45)*3)}}/>)}</div>
     </div>
     <div style={{marginTop:20}}><Timeline lt={lt} dur={SENT_DUR[sent-1]} width={876}/></div>
    </div>}
   {sent===4&&<div style={{position:'absolute',left:SAFE,width:W,top:1430,display:'flex',flexDirection:'column',alignItems:'center',gap:20}}>
     <Label lt={lt} delay={.2} text="✅ PRO VIDEO EDITING" color="#3B82F6"/>
     <Label lt={lt} delay={1.7} text="✅ ADVANCED COLOR GRADING" color="#F59E0B"/>
   </div>}
   {sent===5&&<>
    <div style={{position:'absolute',left:96,width:888,top:1370,display:'flex',gap:26}}>
     {[['BEFORE','linear-gradient(140deg,#64748B,#334155)'],['AFTER ✨','linear-gradient(140deg,#F59E0B,#DC2626)']].map((c,i)=>
      <div key={i} style={{flex:1,height:190,borderRadius:28,background:c[1],display:'flex',alignItems:'center',justifyContent:'center',fontFamily:FB,fontSize:64,color:'#fff',transform:`translateX(${(1-ease(lt*2.4))*(i?420:-420)}px)`,opacity:ease(lt*2.6),boxShadow:'0 26px 55px rgba(0,0,0,.4)'}}>{c[0]}</div>)}
    </div>
    <div style={{position:'absolute',left:0,right:0,top:1610,display:'flex',justifyContent:'center'}}><Label lt={lt} delay={.9} text="✅ BASIC VERSION FREE" color="#22C55E"/></div>
   </>}
  </>}

  {scene===2&&<>
   <div style={{position:'absolute',left:0,right:0,top:500,display:'flex',justifyContent:'center',alignItems:'center',gap:30}}>
    <Icon src="free-editing-tools/descript.png" size={sent===6?300:190} lt={slt}/>
    {sent===6&&<div style={{fontFamily:FB,fontSize:110,color:'#fff',transform:`translateY(${Math.sin(f/8)*14}px)`}}>DESCRIPT</div>}
   </div>
   {sent===6&&<><div style={{position:'absolute',left:0,right:0,top:980,textAlign:'center',fontSize:120,transform:`translateY(${Math.sin(f/7)*22}px)`}}>📝 ➡️ 🎬</div><div style={{position:'absolute',left:140,width:800,top:1250}}><Timeline lt={lt} dur={SENT_DUR[5]} width={800} tracks={[['#A78BFA','#F472B6','#8B5CF6'],['#22C55E','#4ADE80'],['#FACC15','#FDE047']]}/></div></>}
   {sent>=7&&<div style={{position:'absolute',left:76,width:928,top:730,display:'flex',gap:26}}>
     <div style={{flex:1,background:'#111827',borderRadius:32,padding:22,boxSizing:'border-box',transform:`translateX(${(1-ease(lt*2.2))*-420}px)`,opacity:ease(lt*2.5),boxShadow:'0 30px 65px rgba(0,0,0,.45)'}}>
      <div style={{height:300,borderRadius:22,background:'linear-gradient(150deg,#7C3AED,#DB2777)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:8}}>
       <div style={{fontSize:120}}>🧑‍💻</div><div style={{fontSize:64,color:'#fff'}}>▶️</div>
      </div>
      <div style={{marginTop:18}}><Timeline lt={lt} dur={SENT_DUR[sent-1]} width={392} compact deleteAt={sent===8?1.6:undefined} tracks={[['#A78BFA','#F472B6','#8B5CF6'],['#22C55E','#4ADE80']]}/></div>
     </div>
     <div style={{flex:1.15,background:'#fff',borderRadius:32,padding:'30px 32px',boxSizing:'border-box',transform:`translateX(${(1-ease(lt*2.2))*420}px)`,opacity:ease(lt*2.5),boxShadow:'0 30px 65px rgba(0,0,0,.45)'}}>
      <div style={{fontFamily:FB,fontSize:52,color:'#581C87',marginBottom:16}}>📝 TRANSCRIPT</div>
      {['Welcome creators!','Ye hissa delete karo.','Ab video ready hai.'].map((line,i)=>{
        const typed=cl((lt-.3-i*.7)*2.2); const chars=Math.floor(line.length*typed);
        const sel=sent===8&&i===1&&lt>1.0; const gone=sent===8&&i===1&&lt>1.9;
        return <div key={i} style={{fontSize:40,fontWeight:700,color:gone?'#CBD5E1':'#1F2937',background:sel&&!gone?'#FDE68A':'transparent',borderRadius:12,padding:'10px 14px',marginBottom:12,textDecoration:gone?'line-through':'none',opacity:gone?.45:1,minHeight:64}}>{line.slice(0,Math.max(chars,0))}{typed<1&&typed>0?'▌':''}</div>;})}
     </div>
    </div>}
   {sent===8&&<Cursor x={640-ease((lt-.6)/.8)*60} y={980+ease((lt-.6)/.8)*40} op={cl((lt-.5)*3)} click={lt>1.55&&lt<1.9}/>}
   {sent===7&&<div style={{position:'absolute',left:0,right:0,top:1470,display:'flex',justifyContent:'center'}}><Label lt={lt} delay={.4} text="✏️ EDIT VIDEO LIKE TEXT!" color="#DB2777"/></div>}
   {sent===8&&<div style={{position:'absolute',left:SAFE,width:W,top:1430,display:'flex',flexDirection:'column',alignItems:'center',gap:20}}>
     <Label lt={lt} delay={1.7} text="🗑️ DELETE WORDS" color="#EF4444"/>
     <Label lt={lt} delay={2.7} text="⚡ EDIT VIDEOS FASTER" color="#22C55E"/>
   </div>}
  </>}

  {scene===3&&<>
   <div style={{position:'absolute',left:0,right:0,top:500,display:'flex',justifyContent:'center',alignItems:'center',gap:30}}>
    <Icon src="free-editing-tools/capcut.png" size={sent===9?300:190} lt={slt}/>
    {sent===9&&<div style={{fontFamily:FB,fontSize:120,color:'#fff'}}>CAPCUT</div>}
   </div>
   {sent===10&&<>
    <div style={{position:'absolute',left:265,top:720,width:550,height:900,background:'#0F172A',borderRadius:64,padding:22,boxSizing:'border-box',transform:`translateY(${(1-ease(lt*2))*160}px) scale(${.96+ease(lt)*.04})`,opacity:ease(lt*2.4),boxShadow:'0 38px 85px rgba(0,0,0,.55)'}}>
     <div style={{height:'100%',borderRadius:48,background:'linear-gradient(165deg,#14532D,#0F766E)',padding:'30px 28px',boxSizing:'border-box',display:'flex',flexDirection:'column',alignItems:'center'}}>
      <div style={{fontSize:150,marginTop:10}}>🗣️</div>
      <div style={{marginTop:16,background:'rgba(0,0,0,.85)',borderRadius:18,padding:'14px 26px',fontWeight:900,fontSize:42,color:'#FFD60A',transform:`scale(${pop((lt-.8)*2.6)})`,opacity:cl((lt-.8)*3)}}>AUTO CAPTIONS ✨</div>
      <div style={{marginTop:18,width:'100%'}}><Timeline lt={lt} dur={SENT_DUR[9]} width={450} compact tracks={[['#22C55E','#4ADE80','#16A34A'],['#FACC15','#FDE047'],['#38BDF8','#818CF8']]}/></div>
      <div style={{display:'flex',gap:22,marginTop:26,fontSize:64}}>
       {['✂️','🎵','✨','🔤'].map((e,i)=><div key={i} style={{background:'#fff',borderRadius:22,width:96,height:96,display:'flex',alignItems:'center',justifyContent:'center',transform:`translateY(${(1-ease(lt*2.4-1.6-i*.35))*110}px)`,opacity:ease(lt*2.6-1.6-i*.35)}}>{e}</div>)}
      </div>
     </div>
    </div>
    <div style={{position:'absolute',left:SAFE,width:W,top:1645,display:'flex',justifyContent:'center'}}>
     {lt<4.4?<Label lt={lt} delay={2.6} text="EASY TRANSITIONS" color="#14B8A6"/>:<Label lt={lt} delay={4.4} text="PERFECT FOR CREATORS" color="#F59E0B"/>}
    </div>
   </>}
   {sent===9&&<><div style={{position:'absolute',left:0,right:0,top:980,textAlign:'center',fontSize:150,transform:`scale(${pop(lt*2)}) translateY(${Math.sin(f/7)*18}px)`}}>📱✨</div><div style={{position:'absolute',left:140,width:800,top:1250}}><Timeline lt={lt} dur={SENT_DUR[8]} width={800} tracks={[['#22C55E','#4ADE80','#16A34A'],['#FACC15','#FDE047'],['#38BDF8','#818CF8']]}/></div></>}
  </>}

  {scene===4&&<>
   <div style={{position:'absolute',left:SAFE,width:W,top:600,display:'flex',gap:30,justifyContent:'center'}}>
    {[['free-editing-tools/davinci.png','DaVinci','#3B82F6'],['free-editing-tools/descript.png','Descript','#DB2777'],['free-editing-tools/capcut.png','CapCut','#22C55E']].map((c,i)=>
     <div key={i} style={{background:'#fff',borderRadius:36,padding:'32px 8px',flex:1,textAlign:'center',transform:`translateY(${(1-ease(slt*2.4-i*.3))*180}px) scale(${pop(slt*2-i*.3)})`,opacity:ease(slt*2.6-i*.3),boxShadow:'0 30px 65px rgba(0,0,0,.42)',borderBottom:`14px solid ${c[2]}`}}>
      <Icon src={c[0]} size={200} lt={slt} delay={i*.3}/>
      <div style={{fontFamily:FB,fontSize:56,color:'#111827',marginTop:14}}>{c[1]}</div>
     </div>)}
   </div>
   {sent===11&&<div style={{position:'absolute',left:0,right:0,top:1160,textAlign:'center'}}>
     <div style={{fontSize:130,transform:`translateY(${Math.sin(f/7)*18}px)`}}>💬</div>
     <div style={{fontFamily:FB,fontSize:88,color:'#FFD60A',transform:`scale(${pop((lt-1.2)*2.4)})`,opacity:cl((lt-1.2)*3)}}>COMMENT BELOW 👇</div>
   </div>}
   {sent===12&&<>
    <div style={{position:'absolute',left:0,right:0,top:1120,textAlign:'center',fontFamily:FB,fontSize:92,color:'#fff',opacity:cl(lt*3)}}>💬 COMMENT KARO</div>
    <div style={{position:'absolute',left:290,top:1330,width:500,height:130,background:'#DC2626',borderRadius:999,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:FB,fontSize:76,color:'#fff',letterSpacing:2,transform:`scale(${pop((lt-1.4)*2.4)*(lt>2.5&&lt<2.85?.9:1)})`,opacity:cl((lt-1.4)*3),boxShadow:'0 28px 60px rgba(0,0,0,.45)'}}>▶ SUBSCRIBE</div>
    <Cursor x={760-ease((lt-1.9)/.7)*130} y={1480-ease((lt-1.9)/.7)*70} op={cl((lt-1.8)*3)} click={lt>2.5&&lt<2.85}/>
   </>}
  </>}
  <Caption/>
 </AbsoluteFill>;};
