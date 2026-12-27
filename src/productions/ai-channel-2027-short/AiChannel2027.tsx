import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {WORDS, SENT_START, SENT_DUR, type Word} from './words';
import '../../fonts';
const FF='Inter, sans-serif'; const FB='"Bebas Neue", sans-serif';
const SAFE=56; const W=1080-SAFE*2;
const cl=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>1-Math.pow(1-cl(v),3);
const pop=(v:number)=>{const p=cl(v);return Math.max(.01,1+2.2*Math.pow(p-1,3)+1.2*Math.pow(p-1,2));};
const KEY=new Set(['ai','3','galtiyan','2027','monetize','nahi','pehli','realistic','label','chhupana','paisa','partner','program','suspension','doosri','template','naam','same','kahani','youtube','mass-produced','teesri','terms','accept','31','january','studio','earning','soch','naya']);
const Caption:React.FC=()=>{const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const s=WORDS.reduce<number>((a,w)=>t>=w.start-.1&&t<=w.end+.4?w.sent:a,0);if(!s)return null;
 const ws=WORDS.filter(w=>w.sent===s);let cur=ws.findIndex(w=>t>=w.start&&t<w.end);if(cur<0)cur=Math.max(0,ws.filter(w=>t>=w.end).length-1);
 const chunk=Math.floor(cur/3)*3;const show=ws.slice(chunk,chunk+3);
 return <div style={{position:'absolute',left:SAFE,width:W,bottom:52,display:'flex',justifyContent:'center',zIndex:90}}><div style={{background:'rgba(8,8,14,.95)',borderRadius:999,padding:'15px 30px',fontSize:45,fontWeight:600,fontFamily:FF,color:'#fff',whiteSpace:'nowrap',boxShadow:'0 16px 40px rgba(0,0,0,.4)'}}>{show.map((w:Word,i:number)=>{const gi=chunk+i;const is=gi===cur;const sp=t>=w.start;const k=KEY.has(w.w.toLowerCase().replace(/[:!?.,]/g,''));return <span key={i} style={is?{background:'#fff',color:'#0B0F19',fontWeight:800,borderRadius:10,padding:'3px 10px',margin:'0 3px'}:{color:k&&sp?'#FFD60A':sp?'#fff':'rgba(255,255,255,.42)',fontWeight:k&&sp?800:600,margin:'0 3px'}}>{w.w}</span>;})}</div></div>;};
const sceneOf=(sent:number)=>sent===1?0:sent<=3?1:sent<=5?2:sent<=7?3:4;
const BG=[
 'radial-gradient(900px 900px at 50% 18%,#7F1D1D 0%,#450A0A 55%,#1A0306 100%)',
 'linear-gradient(200deg,#082F49,#0369A1 55%,#0C1A2E)',
 'linear-gradient(200deg,#3B0764,#7C3AED 52%,#431407)',
 'linear-gradient(200deg,#022C22,#047857 55%,#052E16)',
 'linear-gradient(200deg,#1E1B4B,#6D28D9 55%,#170B33)'];
const HEAD=[['AI CHANNEL','2027 MEIN MONETIZE?'],['GALTI 1','LABEL CHHUPANA'],['GALTI 2','EK HI TEMPLATE'],['GALTI 3','TERMS ACCEPT NA KARNA'],['AI USE KARO','APNI SOCH LAZMI']];
const ACC=['#FFD60A','#7DD3FC','#FDBA74','#6EE7B7','#FFD60A'];
const Card:React.FC<{lt:number;delay:number;children:React.ReactNode;style?:React.CSSProperties}>=({lt,delay,children,style})=>(
 <div style={{background:'#fff',borderRadius:36,padding:'34px 30px',boxSizing:'border-box',textAlign:'center',transform:`translateY(${(1-ease(lt*2.3-delay))*150}px) scale(${pop(lt*2-delay)})`,opacity:ease(lt*2.6-delay),boxShadow:'0 30px 65px rgba(0,0,0,.42)',...style}}>{children}</div>);
const Label:React.FC<{lt:number;delay:number;text:string;color:string}>=({lt,delay,text,color})=>(
 <div style={{background:'#fff',borderRadius:999,padding:'16px 34px',fontFamily:FB,fontSize:56,color:'#111827',letterSpacing:1,transform:`translateY(${(1-ease(lt*2.2-delay))*70}px) scale(${pop(lt*2-delay)})`,opacity:ease(lt*2.5-delay),boxShadow:'0 20px 45px rgba(0,0,0,.35)',borderBottom:`10px solid ${color}`,whiteSpace:'nowrap'}}>{text}</div>);
const Cursor:React.FC<{x:number;y:number;op:number;click?:boolean}>=({x,y,op,click})=>(
 <div style={{position:'absolute',left:x,top:y,zIndex:30,opacity:op,transform:`scale(${click?.82:1})`,filter:'drop-shadow(0 8px 14px rgba(0,0,0,.5))'}}>
  <svg width="76" height="98" viewBox="0 0 86 110"><path d="M4 4 L4 84 L28 62 L44 102 L62 94 L46 56 L78 56 Z" fill="#fff" stroke="#111" strokeWidth="6" strokeLinejoin="round"/></svg>
 </div>);

export const AiChannel2027:React.FC=()=>{const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 let sent=1;SENT_START.forEach((s,i)=>{if(t>=s-.05)sent=i+1;});
 const scene=sceneOf(sent); const lt=t-SENT_START[sent-1];
 const sceneStart=SENT_START[[0,1,3,5,7][scene]]; const slt=t-sceneStart;
 const fadeOut=scene===4?1-cl((t-(SENT_START[7]+SENT_DUR[7]-.1))/.8):1;
 return <AbsoluteFill style={{background:BG[scene],overflow:'hidden',fontFamily:FF,opacity:fadeOut}}>
  {Array.from({length:48}).map((_,i)=><div key={i} style={{position:'absolute',left:60+(i%6)*180,top:80+Math.floor(i/6)*230,width:14,height:14,borderRadius:7,background:'rgba(255,255,255,.10)'}}/>)}
  <div style={{position:'absolute',top:70,left:SAFE,width:W,textAlign:'center',zIndex:5}}>
   <div style={{display:'inline-flex',alignItems:'center',gap:18,background:'rgba(0,0,0,.45)',borderRadius:999,padding:'12px 30px',transform:`scale(${pop(slt*2.2)})`}}>
    <Img src={staticFile('ai-channel-2027/youtube_official.svg')} style={{width:64,height:45}}/>
    <span style={{color:'#fff',fontWeight:900,fontSize:32,letterSpacing:2}}>{scene===0?'AI CREATORS':scene===4?'CREATOR TIPS':'3 DEADLY MISTAKES'}</span>
   </div>
   <div style={{marginTop:22,fontFamily:FB,fontSize:104,lineHeight:.95,color:'#fff',textShadow:'0 10px 30px rgba(0,0,0,.45)',transform:`translateY(${(1-ease(slt*2))*50}px)`,opacity:ease(slt*2.5)}}>{HEAD[scene][0]}</div>
   <div style={{fontFamily:FB,fontSize:scene===3?76:92,lineHeight:.95,color:ACC[scene],textShadow:'0 10px 30px rgba(0,0,0,.45)',transform:`translateY(${(1-ease(slt*2-.25))*50}px)`,opacity:ease(slt*2.5-.3)}}>{HEAD[scene][1]}</div>
  </div>

  {scene===0&&<>
   <div style={{position:'absolute',left:0,right:0,top:580,textAlign:'center'}}>
    <div style={{fontSize:250,transform:`scale(${pop(lt*2)}) translateY(${Math.sin(f/9)*14}px)`}}>🤖</div>
    <div style={{display:'flex',justifyContent:'center',gap:28,marginTop:20}}>
     {[1,2,3].map((n,i)=><div key={n} style={{width:150,height:150,borderRadius:75,background:'#DC2626',display:'flex',alignItems:'center',justifyContent:'center',fontFamily:FB,fontSize:96,color:'#fff',transform:`translateY(${Math.sin(f/8+i*1.4)*16}px) scale(${pop(lt*2.2-1-i*.35)})`,opacity:cl((lt-1-i*.35)*3),boxShadow:'0 24px 50px rgba(0,0,0,.45)',border:'8px solid #fff'}}>{n}</div>)}
    </div>
   </div>
   <div style={{position:'absolute',left:110,width:860,top:1280,background:'#DC2626',borderRadius:36,padding:'34px 0',textAlign:'center',fontFamily:FB,fontSize:84,color:'#fff',transform:`scale(${pop((lt-3.2)*2.4)}) rotate(-2deg)`,opacity:cl((lt-3.2)*3),boxShadow:'0 30px 65px rgba(0,0,0,.45)'}}>MONETIZE NAHI HOGA! ❌</div>
  </>}

  {scene===1&&<>
   <div style={{position:'absolute',left:SAFE,width:W,top:620}}>
    <Card lt={slt} delay={.1} style={{borderBottom:'14px solid #0369A1'}}>
     <div style={{height:280,borderRadius:24,background:'linear-gradient(145deg,#0C4A6E,#0284C7)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:8}}>
      <div style={{fontSize:120}}>🎬🤖</div>
      <div style={{fontFamily:FB,fontSize:60,color:'#fff'}}>REALISTIC AI VIDEO</div>
     </div>
     <div style={{display:'flex',justifyContent:'center',alignItems:'center',gap:22,marginTop:24}}>
      <span style={{background:'#111827',color:'#fff',borderRadius:999,padding:'14px 34px',fontWeight:900,fontSize:40,opacity:cl((slt-1.2)*3),transform:`scale(${pop((slt-1.2)*2.4)})`}}>🏷️ AI LABEL</span>
      <span style={{fontSize:90,opacity:cl((slt-1.9)*3),transform:`scale(${pop((slt-1.9)*2.4)})`}}>🙈</span>
     </div>
    </Card>
   </div>
   {sent===3&&<>
    <div style={{position:'absolute',left:0,right:0,top:1300,display:'flex',justifyContent:'center'}}><Label lt={lt} delay={.4} text="✅ LABEL SE PAISA NAHI RUKTA" color="#22C55E"/></div>
    <div style={{position:'absolute',left:90,width:900,top:1450,background:'#DC2626',borderRadius:36,padding:'30px 0',textAlign:'center',fontFamily:FB,fontSize:72,color:'#fff',transform:`scale(${pop((lt-2.2)*2.4)}) rotate(-2deg)`,opacity:cl((lt-2.2)*3),boxShadow:'0 30px 65px rgba(0,0,0,.45)'}}>⚠️ SUSPENSION HO SAKTA HAI!</div>
   </>}
  </>}

  {scene===2&&<>
   <div style={{position:'absolute',left:SAFE,width:W,top:620,display:'flex',gap:24,justifyContent:'center'}}>
    {['VIDEO A','VIDEO B','VIDEO C'].map((v,i)=><div key={v} style={{flex:1,background:'#fff',borderRadius:32,padding:'30px 0',textAlign:'center',transform:`translateY(${(1-ease(slt*2.4-i*.3))*160}px) scale(${pop(slt*2-i*.3)})`,opacity:ease(slt*2.6-i*.3),boxShadow:'0 28px 60px rgba(0,0,0,.42)',borderBottom:'14px solid #7C3AED'}}>
      <div style={{fontSize:100}}>🤖</div>
      <div style={{fontFamily:FB,fontSize:54,color:'#111827'}}>{v}</div>
      <div style={{fontWeight:900,fontSize:32,color:'#7C3AED'}}>same kahani 🔁</div>
    </div>)}
   </div>
   {sent===5&&<>
    <div style={{position:'absolute',left:0,right:0,top:1180,display:'flex',justifyContent:'center'}}><Label lt={lt} delay={.6} text="SIRF NAAM BADLA!" color="#F59E0B"/></div>
    <div style={{position:'absolute',left:70,width:940,top:1360,background:'#DC2626',borderRadius:36,padding:'32px 0',textAlign:'center',fontFamily:FB,fontSize:76,color:'#fff',transform:`scale(${pop((lt-2.8)*2.4)}) rotate(-2deg)`,opacity:cl((lt-2.8)*3),boxShadow:'0 30px 65px rgba(0,0,0,.45)'}}>🏭 MASS-PRODUCED = RISK!</div>
   </>}
  </>}

  {scene===3&&<>
   <div style={{position:'absolute',left:140,width:800,top:620}}>
    <Card lt={slt} delay={.1} style={{borderBottom:'14px solid #047857'}}>
     <div style={{fontSize:130}}>📅</div>
     <div style={{fontFamily:FB,fontSize:120,color:'#047857',lineHeight:1}}>31 JAN 2027</div>
     <div style={{fontWeight:900,fontSize:38,color:'#334155',marginTop:8}}>YouTube Studio mein terms accept karo</div>
     <div style={{marginTop:24,display:'inline-block',background:sent===7&&lt>2.4?'#22C55E':'#111827',color:'#fff',borderRadius:999,padding:'18px 52px',fontFamily:FB,fontSize:64,letterSpacing:2,transform:`scale(${sent===7&&lt>2.4&&lt<2.8?.9:1})`}}>{sent===7&&lt>2.4?'✅ ACCEPTED':'ACCEPT'}</div>
    </Card>
   </div>
   {sent===7&&<>
    <Cursor x={820-ease((lt-1.4)/.7)*170} y={1260-ease((lt-1.4)/.7)*120} op={cl((lt-1.3)*3)} click={lt>2.4&&lt<2.8}/>
    <div style={{position:'absolute',left:90,width:900,top:1400,background:'#DC2626',borderRadius:36,padding:'30px 0',textAlign:'center',fontFamily:FB,fontSize:72,color:'#fff',transform:`scale(${pop((lt-3.4)*2.4)}) rotate(-2deg)`,opacity:cl((lt-3.4)*3),boxShadow:'0 30px 65px rgba(0,0,0,.45)'}}>💸 EARNING RUK SAKTI HAI!</div>
   </>}
  </>}

  {scene===4&&<>
   <div style={{position:'absolute',left:0,right:0,top:600,textAlign:'center'}}>
    <div style={{fontSize:230,transform:`scale(${pop(lt*2)}) translateY(${Math.sin(f/9)*14}px)`}}>💡</div>
    <div style={{display:'flex',justifyContent:'center',gap:24,marginTop:16}}>
     {['🤖 AI','🧠 SOCH','✨ NAYA'].map((v,i)=><div key={v} style={{background:'#fff',borderRadius:999,padding:'16px 36px',fontWeight:900,fontSize:42,color:'#4C1D95',transform:`translateY(${(1-ease(lt*2.4-1-i*.4))*90}px) scale(${pop(lt*2-1-i*.4)})`,opacity:ease(lt*2.6-1-i*.4),boxShadow:'0 22px 45px rgba(0,0,0,.4)'}}>{v}</div>)}
    </div>
   </div>
   <div style={{position:'absolute',left:290,top:1260,width:500,height:130,background:'#DC2626',borderRadius:999,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:FB,fontSize:76,color:'#fff',letterSpacing:2,transform:`scale(${pop((lt-2.4)*2.4)*(lt>3.2&&lt<3.55?.9:1)})`,opacity:cl((lt-2.4)*3),boxShadow:'0 28px 60px rgba(0,0,0,.45)'}}>▶ SUBSCRIBE</div>
   <Cursor x={800-ease((lt-2.7)/.6)*130} y={1410-ease((lt-2.7)/.6)*70} op={cl((lt-2.6)*3)} click={lt>3.2&&lt<3.55}/>
  </>}
  <Caption/>
 </AbsoluteFill>;};
