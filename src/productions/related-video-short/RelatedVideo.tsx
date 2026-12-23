import React from 'react';
import {AbsoluteFill,useCurrentFrame,useVideoConfig} from 'remotion';
import {WORDS,SENT_START,SENT_DUR,type Word} from './words';
import '../../fonts';
const FF='Inter, sans-serif';const FB='"Bebas Neue", sans-serif';const SAFE=56;const W=1080-SAFE*2;
const cl=(v:number)=>Math.max(0,Math.min(1,v));const ease=(v:number)=>1-Math.pow(1-cl(v),3);
const pop=(v:number)=>{const p=cl(v);return Math.max(.01,1+2.2*Math.pow(p-1,3)+1.2*Math.pow(p-1,2));};
const KEY=new Set(['short','description','link','viewer','long','related','video','youtube','studio','select','save','clickable','feature','advanced','access','comment']);
const Caption:React.FC=()=>{const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const s=WORDS.reduce<number>((a,w)=>t>=w.start-.1&&t<=w.end+.4?w.sent:a,0);if(!s)return null;
 const ws=WORDS.filter(w=>w.sent===s);let cur=ws.findIndex(w=>t>=w.start&&t<w.end);if(cur<0)cur=Math.max(0,ws.filter(w=>t>=w.end).length-1);
 const chunk=Math.floor(cur/3)*3;const show=ws.slice(chunk,chunk+3);
 return <div style={{position:'absolute',left:SAFE,width:W,bottom:52,display:'flex',justifyContent:'center',zIndex:90}}><div style={{background:'rgba(8,8,14,.95)',borderRadius:999,padding:'15px 30px',fontSize:45,fontWeight:600,fontFamily:FF,color:'#fff',whiteSpace:'nowrap',boxShadow:'0 16px 40px rgba(0,0,0,.4)'}}>{show.map((w:Word,i:number)=>{const gi=chunk+i;const is=gi===cur;const sp=t>=w.start;const k=KEY.has(w.w.toLowerCase().replace(/[?,.]/g,''));return <span key={i} style={is?{background:'#fff',color:'#0B0F19',fontWeight:800,borderRadius:10,padding:'3px 10px',margin:'0 3px'}:{color:k&&sp?'#FFD60A':sp?'#fff':'rgba(255,255,255,.42)',fontWeight:k&&sp?800:600,margin:'0 3px'}}>{w.w}</span>;})}</div></div>;};
const BG=['linear-gradient(170deg,#1A0505,#7F1D1D 55%,#111827)','linear-gradient(170deg,#0B1026,#7C2D12 55%,#B45309)','linear-gradient(170deg,#111827,#1E3A8A 60%,#0B1026)','linear-gradient(170deg,#052E16,#065F46 55%,#0B1026)','linear-gradient(170deg,#2A1A05,#92400E 55%,#111827)','linear-gradient(170deg,#1A0505,#581C87 60%,#0B1026)'];
const HEAD=[['DESCRIPTION LINK','VIEWER NAHI JATA 🚫'],['ASLI TAREEQA','RELATED VIDEO 🚪'],['YOUTUBE STUDIO','3 STEPS BAS 👆'],['SHORT KE NEECHE','CLICKABLE LINK 🔗'],['EK SHART HAI','ADVANCED ACCESS 🔑'],['TUM KIS PAR HO?','COMMENT KARO 💬']];
const Theatre:React.FC<{lt:number;dim?:boolean}>=({lt,dim})=>(
 <div style={{position:'absolute',left:110,top:560,width:860,height:500,background:'#0F172A',borderRadius:36,padding:18,boxSizing:'border-box',transform:`scale(${pop(lt*1.8)})`,boxShadow:'0 36px 80px rgba(0,0,0,.55)',opacity:dim?.55:1}}>
  <div style={{height:'100%',borderRadius:24,background:dim?'linear-gradient(140deg,#334155,#1E293B)':'linear-gradient(140deg,#DC2626,#F59E0B)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:10}}>
   <div style={{width:150,height:150,borderRadius:75,background:'rgba(255,255,255,.95)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:76,color:'#DC2626',paddingLeft:12,boxSizing:'border-box'}}>▶</div>
   <div style={{fontFamily:FB,fontSize:84,color:'#fff',letterSpacing:2}}>LONG VIDEO</div>
   <div style={{fontWeight:800,fontSize:34,color:'rgba(255,255,255,.9)'}}>🎬 theatre screen</div>
  </div></div>);
const Door:React.FC<{lt:number;open:number;label:string;color:string}>=({lt,open,label,color})=>(
 <div style={{position:'absolute',left:370,top:1170,width:340,height:470,transform:`translateY(${(1-ease(lt*2))*90}px)`,opacity:ease(lt*2.5)}}>
  <div style={{position:'absolute',inset:0,background:'#FFD60A',borderRadius:'28px 28px 12px 12px',boxShadow:'0 0 70px rgba(255,214,10,.65)'}}/>
  <div style={{position:'absolute',inset:0,background:color,borderRadius:'28px 28px 12px 12px',transformOrigin:'left center',transform:`perspective(900px) rotateY(${-72*ease(open)}deg)`,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:14,border:'8px solid rgba(255,255,255,.85)',boxSizing:'border-box'}}>
   <div style={{fontSize:96}}>📱</div><div style={{fontFamily:FB,fontSize:66,color:'#fff',textAlign:'center',lineHeight:.95}}>{label}</div>
   <div style={{position:'absolute',right:26,top:'52%',width:30,height:30,borderRadius:15,background:'#FFD60A'}}/>
  </div></div>);
const Sign:React.FC<{lt:number;delay:number;text:string;color:string}>=({lt,delay,text,color})=>(
 <div style={{background:'#fff',borderRadius:32,padding:'30px 38px',fontFamily:FB,fontSize:64,color:'#111827',textAlign:'center',transform:`translateY(${(1-ease(lt*2.2-delay))*120}px) scale(${pop(lt*2-delay)})`,opacity:ease(lt*2.5-delay),boxShadow:'0 24px 50px rgba(0,0,0,.38)',borderBottom:`12px solid ${color}`}}>{text}</div>);
export const RelatedVideo:React.FC=()=>{const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 let scene=0;SENT_START.forEach((s,i)=>{if(t>=s-.05)scene=i;});
 const lt=t-SENT_START[scene];
 const cursorP=ease((lt-2.6)/0.56);
 const cx=820+(540-820)*cursorP, cy=1480+(1235-1480)*cursorP;
 return <AbsoluteFill style={{background:BG[scene],overflow:'hidden',fontFamily:FF}}>
  {Array.from({length:12}).map((_,i)=><div key={i} style={{position:'absolute',left:66+i*84,top:26,width:22,height:22,borderRadius:11,background:(Math.floor(f/18)+i)%2?'#FFD60A':'#FFF7CC',boxShadow:'0 0 24px rgba(255,214,10,.9)'}}/>)}
  <div style={{position:'absolute',top:72,left:SAFE,width:W,textAlign:'center',zIndex:5}}>
   <div style={{display:'inline-block',background:'#DC2626',color:'#fff',borderRadius:999,padding:'8px 30px',fontWeight:900,fontSize:30,letterSpacing:2,transform:`scale(${pop(lt*2.2)})`}}>🎬 SHORT → LONG VIDEO</div>
   <div style={{marginTop:22,fontFamily:FB,fontSize:104,lineHeight:.95,color:'#fff',textShadow:'0 10px 30px rgba(0,0,0,.45)',transform:`translateY(${(1-ease(lt*2))*50}px)`,opacity:ease(lt*2.5)}}>{HEAD[scene][0]}</div>
   <div style={{fontFamily:FB,fontSize:88,lineHeight:.95,color:'#FFD60A',textShadow:'0 10px 30px rgba(0,0,0,.45)',transform:`translateY(${(1-ease(lt*2-.25))*50}px)`,opacity:ease(lt*2.5-.3)}}>{HEAD[scene][1]}</div>
  </div>
  {scene===0&&<><Theatre lt={lt} dim/>
   <Door lt={lt} open={0} label="SHORT" color="#334155"/>
   <div style={{position:'absolute',left:150,top:1090,width:780,textAlign:'center',background:'#fff',borderRadius:999,padding:'20px 0',fontWeight:900,fontSize:40,color:'#1D4ED8',transform:`translateX(${(1-ease(lt*2-1))*700}px)`,opacity:ease(lt*2.2-1),boxShadow:'0 22px 45px rgba(0,0,0,.4)',zIndex:6}}>🔗 description link</div>
   <div style={{position:'absolute',left:150,top:1390,fontSize:100,transform:`translateX(${ease(lt-2.4)*150-Math.max(0,lt-3.1)*110}px) rotate(${lt>3.1?-18:0}deg)`,opacity:cl((lt-2.2)*3)}}>👀➡️</div>
   <div style={{position:'absolute',left:390,top:1240,width:300,textAlign:'center',fontSize:170,transform:`scale(${pop((lt-3.9)*2.6)}) rotate(-8deg)`,opacity:cl((lt-3.9)*3),zIndex:7}}>❌</div></>}
  {scene===1&&<><Theatre lt={lt}/>
   {Array.from({length:6}).map((_,i)=><div key={i} style={{position:'absolute',left:812,top:1100+i*58,width:48,height:26,borderRadius:13,background:'#FFD60A',opacity:cl((lt-1.02-i*.12)*4)*(0.55+0.45*Math.sin(f/8-i)),boxShadow:'0 0 30px rgba(255,214,10,.95)'}}/>)}
   <Door lt={lt} open={(lt-.1)*1.4} label="SHORT" color="#DC2626"/>
   <div style={{position:'absolute',left:770,top:1420,fontSize:96,transform:`translateY(${-ease(lt-1.82)*170}px)`,opacity:cl((lt-1.6)*3)}}>👀⬆️</div></>}
  {scene===2&&<><div style={{position:'absolute',left:96,width:888,top:570,display:'flex',flexDirection:'column',gap:30}}>
    <Sign lt={lt} delay={.1} text="1️⃣ SHORT KHOLO 📱" color="#DC2626"/>
    <Sign lt={lt} delay={1.56} text="2️⃣ LONG VIDEO SELECT 🎬" color="#F59E0B"/>
    <Sign lt={lt} delay={2.3} text="3️⃣ SAVE KARO ✅" color="#1D4ED8"/>
   </div>
   <div style={{position:'absolute',left:390,top:1180,width:300,height:110,background:'#1D4ED8',borderRadius:28,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:FB,fontSize:72,color:'#fff',letterSpacing:3,transform:`scale(${pop((lt-2.3)*2.4)*(lt>3.16&&lt<3.45?.9:1)})`,opacity:cl((lt-2.3)*3),boxShadow:'0 26px 55px rgba(0,0,0,.45)'}}>SAVE</div>
   <div style={{position:'absolute',left:cx,top:cy,zIndex:20,opacity:cl((lt-2.5)*4),filter:'drop-shadow(0 8px 14px rgba(0,0,0,.5))'}}>
    <svg width="86" height="110" viewBox="0 0 86 110"><path d="M4 4 L4 84 L28 62 L44 102 L62 94 L46 56 L78 56 Z" fill="#fff" stroke="#111" strokeWidth="6" strokeLinejoin="round"/></svg>
   </div>
   <div style={{position:'absolute',left:0,right:0,top:1360,textAlign:'center',fontSize:120,transform:`scale(${pop((lt-3.96)*2.6)})`,opacity:cl((lt-3.96)*3)}}>✅</div></>}
  {scene===3&&<><div style={{position:'absolute',left:290,top:560,width:500,height:980,background:'#0F172A',borderRadius:58,padding:20,boxSizing:'border-box',transform:`translateX(${(1-ease(lt*2))*-500}px)`,boxShadow:'0 38px 85px rgba(0,0,0,.55)'}}>
    <div style={{height:'100%',borderRadius:42,background:'linear-gradient(165deg,#DC2626,#7C2D12)',padding:'44px 34px',boxSizing:'border-box',display:'flex',flexDirection:'column',alignItems:'center'}}>
     <div style={{fontSize:150,marginTop:60}}>📱</div>
     <div style={{fontFamily:FB,fontSize:82,color:'#fff'}}>SHORT</div>
     <div style={{marginTop:'auto',alignSelf:'flex-start',fontWeight:900,fontSize:36,color:'#fff'}}>@channel</div>
     <div style={{alignSelf:'stretch',marginTop:18,background:'#fff',borderRadius:999,padding:'20px 10px',textAlign:'center',fontWeight:900,fontSize:36,color:'#065F46',transform:`scale(${pop((lt-1.28)*2.4)*(1+Math.sin(f/9)*0.03)})`,opacity:cl((lt-1.28)*3),boxShadow:'0 0 44px rgba(255,214,10,.9)'}}>🔗 LONG VIDEO ▶</div>
    </div></div>
   <div style={{position:'absolute',left:760,top:1330,fontSize:120,transform:`translate(${-ease(lt-1.7)*120}px,${ease(lt-1.7)*60}px) scale(${lt>2.18&&lt<2.45?.82:1})`,opacity:cl((lt-1.5)*3)}}>👆</div></>}
  {scene===4&&<><div style={{position:'absolute',left:190,top:600,width:700,height:760,background:'rgba(255,255,255,.96)',borderRadius:44,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:18,transform:`scale(${pop(lt*1.8)})`,boxShadow:'0 36px 80px rgba(0,0,0,.5)'}}>
    <div style={{fontSize:210,transform:`rotate(${Math.sin(f/10)*8}deg) scale(${pop((lt-1.04)*2.2)})`,opacity:cl((lt-.8)*3)}}>🔑</div>
    <div style={{fontFamily:FB,fontSize:92,color:'#92400E',lineHeight:.95,textAlign:'center'}}>ADVANCED<br/>ACCESS</div>
    <div style={{fontWeight:900,fontSize:40,color:'#555',transform:`scale(${pop((lt-1.94)*2.4)})`,opacity:cl((lt-1.94)*3)}}>✨ feature unlock ✨</div>
   </div>
   <div style={{position:'absolute',left:0,right:0,top:1440,textAlign:'center',fontFamily:FB,fontSize:72,color:'#FFD60A',opacity:cl((lt-1.94)*3)}}>BINA ACCESS, NO LINK</div></>}
  {scene===5&&<><div style={{position:'absolute',left:SAFE,width:W,top:630,display:'flex',gap:36}}>
    {[['🚪','RELATED','VIDEO ✅','#16A34A'],['🔗','DESCRIPTION','LINK ❌','#64748B']].map((c,i)=><div key={i} style={{flex:1,background:'#fff',borderRadius:36,padding:'72px 14px',textAlign:'center',transform:`translateY(${(1-ease(lt*2-i*.3))*160}px) scale(${pop(lt*1.8-i*.3)})`,boxShadow:'0 30px 65px rgba(0,0,0,.42)',opacity:i===1?1-cl((lt-1.42)*2)*.35:1}}><div style={{fontSize:140}}>{c[0]}</div><div style={{fontFamily:FB,fontSize:72,color:c[3],lineHeight:.95}}>{c[1]}<br/>{c[2]}</div></div>)}
   </div>
   <div style={{position:'absolute',left:0,right:0,top:1330,textAlign:'center',color:'#fff',fontFamily:FB,fontSize:92,transform:`translateY(${Math.sin(f/7)*16}px) scale(${pop((lt-2.72)*2.4)})`,opacity:cl((lt-2.72)*3)}}>💬 COMMENT KARO</div></>}
  <Caption/>
 </AbsoluteFill>;};
