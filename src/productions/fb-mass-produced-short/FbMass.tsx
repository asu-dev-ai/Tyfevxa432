import React from 'react';
import {AbsoluteFill,useCurrentFrame,useVideoConfig} from 'remotion';
import {WORDS,SENT_START,SENT_DUR,type Word} from './words';
import '../../fonts';
const FF='Inter, sans-serif';const FB='"Bebas Neue", sans-serif';const SAFE=56;const W=1080-SAFE*2;
const cl=(v:number)=>Math.max(0,Math.min(1,v));const ease=(v:number)=>1-Math.pow(1-cl(v),3);
const pop=(v:number)=>{const p=cl(v);return Math.max(.01,1+2.2*Math.pow(p-1,3)+1.2*Math.pow(p-1,2));};
const KEY=new Set(['facebook','mass-produced','paisa','band','template','formula','ai','rule','high','volume','monetization','eligibility','daily','angle','mehnat','badlo','awaaz','tajurba','comment']);
const Caption:React.FC=()=>{const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const s=WORDS.reduce<number>((a,w)=>t>=w.start-.1&&t<=w.end+.4?w.sent:a,0);if(!s)return null;
 const ws=WORDS.filter(w=>w.sent===s);let cur=ws.findIndex(w=>t>=w.start&&t<w.end);if(cur<0)cur=Math.max(0,ws.filter(w=>t>=w.end).length-1);
 const chunk=Math.floor(cur/3)*3;const show=ws.slice(chunk,chunk+3);
 return <div style={{position:'absolute',left:SAFE,width:W,bottom:52,display:'flex',justifyContent:'center',zIndex:90}}><div style={{background:'rgba(8,8,14,.95)',borderRadius:999,padding:'15px 30px',fontSize:45,fontWeight:600,fontFamily:FF,color:'#fff',whiteSpace:'nowrap',boxShadow:'0 16px 40px rgba(0,0,0,.4)'}}>{show.map((w:Word,i:number)=>{const gi=chunk+i;const is=gi===cur;const sp=t>=w.start;const k=KEY.has(w.w.toLowerCase().replace(/[?,.]/g,''));return <span key={i} style={is?{background:'#fff',color:'#0B0F19',fontWeight:800,borderRadius:10,padding:'3px 10px',margin:'0 3px'}:{color:k&&sp?'#FFD60A':sp?'#fff':'rgba(255,255,255,.42)',fontWeight:k&&sp?800:600,margin:'0 3px'}}>{w.w}</span>;})}</div></div>;};
const BG=['linear-gradient(165deg,#0B1E4B,#1877F2 65%,#7F1D1D)','linear-gradient(165deg,#111827,#374151 60%,#111827)','linear-gradient(165deg,#1E1B4B,#6D28D9)','linear-gradient(165deg,#450A0A,#991B1B 60%,#111827)','linear-gradient(165deg,#052E16,#15803D 65%,#0B1E4B)','linear-gradient(165deg,#082F49,#0E7490 60%,#14532D)','linear-gradient(165deg,#0B1E4B,#1877F2 70%,#052E16)'];
const HEAD=[['FACEBOOK','NAYA RULE 😱'],['EK HI TEMPLATE','EK HI FORMULA 🏭'],['AI YA KHUD','RULE SAB PAR 🤖'],['HIGH VOLUME','PAISA KHATRE MEIN 💸'],['DAILY POST','MANA NAHI ✅'],['APNA ANGLE','APNI MEHNAT 🎙️'],['MASS-PRODUCED','KYA HOTA HAI? 💬']];
const PostCard:React.FC<{x:number;y:number;scale?:number;rot?:number;label:string;color:string;emoji:string}>=({x,y,scale=1,rot=0,label,color,emoji})=>(
 <div style={{position:'absolute',left:x,top:y,width:300,height:380,background:'#fff',borderRadius:28,transform:`scale(${scale}) rotate(${rot}deg)`,boxShadow:'0 28px 60px rgba(0,0,0,.45)',padding:24,boxSizing:'border-box',fontFamily:FF}}>
  <div style={{display:'flex',alignItems:'center',gap:14}}><div style={{width:56,height:56,borderRadius:28,background:color,color:'#fff',display:'flex',alignItems:'center',justifyContent:'center',fontSize:34,fontWeight:900}}>f</div><div><div style={{fontWeight:800,fontSize:24,color:'#111'}}>Creator Page</div><div style={{fontSize:19,color:'#666'}}>Just now · 🌐</div></div></div>
  <div style={{marginTop:22,height:170,borderRadius:18,background:`linear-gradient(140deg,${color},#111827)`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:88}}>{emoji}</div>
  <div style={{marginTop:18,fontWeight:900,fontSize:27,color:'#111',textAlign:'center'}}>{label}</div>
  <div style={{marginTop:10,display:'flex',justifyContent:'space-around',fontSize:25}}><span>👍</span><span>💬</span><span>↗️</span></div>
 </div>);
export const FbMass:React.FC=()=>{const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 let scene=0;SENT_START.forEach((s,i)=>{if(t>=s-.05)scene=i;});
 const lt=t-SENT_START[scene];const dur=SENT_DUR[scene];const p=cl(lt/dur);
 const beltX=-((f*4)%240);
 return <AbsoluteFill style={{background:BG[scene],overflow:'hidden',fontFamily:FF}}>
  {Array.from({length:26}).map((_,i)=><div key={i} style={{position:'absolute',left:(i*173)%1080,top:(i*241)%1920,width:8,height:8,borderRadius:4,background:'rgba(255,255,255,.35)',opacity:.35+.3*Math.sin(f/18+i)}}/>)}
  <div style={{position:'absolute',top:64,left:SAFE,width:W,textAlign:'center',zIndex:5}}>
   <div style={{display:'inline-block',background:'#fff',color:'#1877F2',borderRadius:999,padding:'8px 26px',fontWeight:900,fontSize:30,letterSpacing:2,transform:`scale(${pop(lt*2.2)})`}}>f FACEBOOK UPDATE</div>
   <div style={{marginTop:26,fontFamily:FB,fontSize:104,lineHeight:.95,color:'#fff',textShadow:'0 10px 30px rgba(0,0,0,.45)',transform:`translateY(${(1-ease(lt*2))*50}px)`,opacity:ease(lt*2.5)}}>{HEAD[scene][0]}</div>
   <div style={{fontFamily:FB,fontSize:92,lineHeight:.95,color:'#FFD60A',textShadow:'0 10px 30px rgba(0,0,0,.45)',transform:`translateY(${(1-ease(lt*2-.25))*50}px)`,opacity:ease(lt*2.5-.3)}}>{HEAD[scene][1]}</div>
  </div>
  {scene===0&&<><PostCard x={390} y={560} scale={pop(lt*1.8)} label="SAME POST" color="#1877F2" emoji="📄"/>
   <div style={{position:'absolute',left:190,top:1080,width:700,textAlign:'center',transform:`rotate(-7deg) scale(${pop((lt-2.6)*2.4)})`,opacity:cl((lt-2.6)*3),border:'10px solid #EF4444',color:'#EF4444',background:'rgba(255,255,255,.92)',borderRadius:24,padding:'18px 0',fontFamily:FB,fontSize:86}}>PAISA BAND? 💸</div>
   <div style={{position:'absolute',left:0,right:0,top:1320,textAlign:'center',fontSize:110,transform:`translateY(${Math.sin(f/9)*10}px)`}}>😱💰🚫</div></>}
  {scene===1&&<><div style={{position:'absolute',left:0,right:0,top:1120,height:90,background:'#1F2937',borderTop:'10px solid #F59E0B',borderBottom:'10px solid #F59E0B'}}>{Array.from({length:8}).map((_,i)=><div key={i} style={{position:'absolute',left:beltX+i*240,top:22,width:120,height:42,borderRadius:21,background:'#4B5563'}}/>)}</div>
   {[0,1,2].map(i=><PostCard key={i} x={70+i*340-((f*2)%40)} y={620+Math.sin(f/10+i)*8} scale={.92} label="COPY PASTE" color="#6B7280" emoji="🏭"/>)}
   <div style={{position:'absolute',left:0,right:0,top:1300,textAlign:'center',color:'#fff',fontWeight:900,fontSize:52}}>📄 📄 📄 📄 📄</div></>}
  {scene===2&&<div style={{position:'absolute',left:SAFE,width:W,top:600,display:'flex',gap:36}}>
   {[['🤖','AI SE','#6D28D9'],['🙋','KHUD SE','#1877F2']].map((c,i)=><div key={i} style={{flex:1,background:'#fff',borderRadius:34,padding:'54px 20px',textAlign:'center',transform:`translateY(${(1-ease(lt*2-i*.3))*160}px) scale(${pop(lt*1.8-i*.3)})`,boxShadow:'0 30px 60px rgba(0,0,0,.4)'}}><div style={{fontSize:150}}>{c[0]}</div><div style={{fontFamily:FB,fontSize:72,color:c[2]}}>{c[1]}</div><div style={{fontSize:64}}>⚖️</div></div>)}
   <div style={{position:'absolute',left:190,top:560,width:588,textAlign:'center',background:'#EF4444',color:'#fff',borderRadius:999,padding:'20px 0',fontWeight:900,fontSize:52,transform:`scale(${pop((lt-2.2)*2.4)})`,opacity:cl((lt-2.2)*3)}}>RULE SAB PAR ⚠️</div></div>}
  {scene===3&&<><div style={{position:'absolute',left:140,top:600,width:800,background:'rgba(255,255,255,.96)',borderRadius:36,padding:'44px 48px',boxSizing:'border-box',transform:`scale(${pop(lt*1.8)})`,boxShadow:'0 30px 70px rgba(0,0,0,.45)'}}>
    <div style={{fontWeight:900,fontSize:44,color:'#111'}}>Monetization 💰</div>
    <div style={{marginTop:30,height:54,borderRadius:27,background:'#E5E7EB',overflow:'hidden'}}><div style={{height:'100%',width:`${Math.max(6,100-p*94)}%`,background:p>.55?'#EF4444':'#22C55E',borderRadius:27}}/></div>
    <div style={{marginTop:24,display:'flex',justifyContent:'space-between',fontWeight:900,fontSize:48}}><span style={{color:'#16A34A'}}>ON ✅</span><span style={{color:'#EF4444',opacity:cl((p-.45)*3)}}>OFF ❌</span></div>
    <div style={{marginTop:18,textAlign:'center',fontSize:92}}>{p>.55?'💸📉😨':'💰📈'}</div></div>
   <div style={{position:'absolute',left:0,right:0,top:1240,textAlign:'center',color:'#fff',fontWeight:900,fontSize:54}}>HIGH VOLUME = HIGH RISK ⚠️</div></>}
  {scene===4&&<><PostCard x={120} y={600} scale={pop(lt*1.8)} rot={-4} label="APNA ANGLE" color="#16A34A" emoji="💡"/>
   <PostCard x={540} y={660} scale={pop(lt*1.8-.3)} rot={4} label="APNI MEHNAT" color="#0E7490" emoji="✍️"/>
   <div style={{position:'absolute',left:0,right:0,top:1220,textAlign:'center',fontSize:104,transform:`scale(${pop((lt-1.8)*2.2)})`,opacity:cl((lt-1.8)*3)}}>✅📅🎥</div></>}
  {scene===5&&<div style={{position:'absolute',left:SAFE,width:W,top:590,display:'flex',flexDirection:'column',gap:30}}>
   {[['🔀','TEMPLATE BADLO'],['🎯','TOPIC BADLO'],['🎙️','APNI AWAAZ + TAJURBA']].map((c,i)=><div key={i} style={{background:'#fff',borderRadius:999,padding:'30px 44px',display:'flex',alignItems:'center',gap:28,transform:`translateX(${(1-ease(lt*2.2-i*.45))*(i%2?500:-500)}px)`,boxShadow:'0 24px 50px rgba(0,0,0,.35)'}}><span style={{fontSize:76}}>{c[0]}</span><span style={{fontFamily:FB,fontSize:68,color:'#0B1E4B'}}>{c[1]}</span><span style={{marginLeft:'auto',fontSize:56}}>✅</span></div>)}</div>}
  {scene===6&&<><div style={{position:'absolute',left:140,top:620,width:800,background:'#fff',borderRadius:40,padding:'56px 40px',boxSizing:'border-box',textAlign:'center',transform:`scale(${pop(lt*1.8)})`,boxShadow:'0 30px 70px rgba(0,0,0,.45)'}}>
    <div style={{fontSize:150}}>💬</div><div style={{fontFamily:FB,fontSize:84,color:'#0B1E4B',lineHeight:1}}>COMMENT MEIN<br/>BATAO</div>
    <div style={{marginTop:26,display:'flex',justifyContent:'center',gap:18}}>{['1️⃣','2️⃣','4️⃣','🔟'].map((e,i)=><span key={i} style={{fontSize:72,transform:`translateY(${Math.sin(f/8+i)*10}px)`}}>{e}</span>)}</div></div></>}
  <Caption/>
 </AbsoluteFill>;};
