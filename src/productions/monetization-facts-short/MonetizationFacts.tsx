import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {WORDS, SENT_START, SENT_DUR, type Word} from './words';
import '../../fonts';
const FF='Inter, sans-serif'; const FB='"Bebas Neue", sans-serif';
const SAFE=56; const W=1080-SAFE*2;
const cl=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>1-Math.pow(1-cl(v),3);
const pop=(v:number)=>{const p=cl(v);return Math.max(.01,1+2.2*Math.pow(p-1,3)+1.2*Math.pow(p-1,2));};
const KEY=new Set(['5','youtube','monetization','facts','small','creator','galat','information','1:','earning','1,000','subscribers','eligible','countries','500','fan','funding','ad','revenue','higher','requirements','2:','shorts','long','same','system','alag','pooled','sharing','3:','low','views','delete','channel','grow','qualifying','public','watch','hours','lose','4:','ai','monetize','original','value','repetitive','mass-produced','content','risk','5:','lifetime','guaranteed','policy','violations','6','months','inactivity','new','comment','subscribe']);
const Caption:React.FC=()=>{const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const s=WORDS.reduce<number>((a,w)=>t>=w.start-.1&&t<=w.end+.4?w.sent:a,0);if(!s)return null;
 const ws=WORDS.filter(w=>w.sent===s);let cur=ws.findIndex(w=>t>=w.start&&t<w.end);if(cur<0)cur=Math.max(0,ws.filter(w=>t>=w.end).length-1);
 const chunk=Math.floor(cur/3)*3;const show=ws.slice(chunk,chunk+3);
 return <div style={{position:'absolute',left:SAFE,width:W,bottom:52,display:'flex',justifyContent:'center',zIndex:90}}><div style={{background:'rgba(8,8,14,.95)',borderRadius:999,padding:'15px 30px',fontSize:45,fontWeight:600,fontFamily:FF,color:'#fff',whiteSpace:'nowrap',boxShadow:'0 16px 40px rgba(0,0,0,.4)'}}>{show.map((w:Word,i:number)=>{const gi=chunk+i;const is=gi===cur;const sp=t>=w.start;const k=KEY.has(w.w.toLowerCase());return <span key={i} style={is?{background:'#fff',color:'#0B0F19',fontWeight:800,borderRadius:10,padding:'3px 10px',margin:'0 3px'}:{color:k&&sp?'#FFD60A':sp?'#fff':'rgba(255,255,255,.42)',fontWeight:k&&sp?800:600,margin:'0 3px'}}>{w.w}</span>;})}</div></div>;};
const sceneOf=(sent:number)=>sent<=2?0:sent<=5?1:sent<=8?2:sent<=10?3:sent<=13?4:sent<=15?5:6;
const BG=[
 'linear-gradient(165deg,#170B33,#4C1D95 58%,#120826)',
 'linear-gradient(165deg,#031B3A,#1D4ED8 58%,#081A36)',
 'linear-gradient(165deg,#3A1502,#EA580C 58%,#2A0E02)',
 'linear-gradient(165deg,#2B0618,#9D174D 55%,#3B0764)',
 'linear-gradient(165deg,#150B38,#4338CA 55%,#581C87)',
 'linear-gradient(165deg,#2A0308,#991B1B 58%,#170408)',
 'linear-gradient(165deg,#170B33,#6D28D9 58%,#120826)'];
const HEAD=[['5 YOUTUBE','MONETIZATION FACTS!'],['NUMBER 1','1,000 SUBSCRIBERS?'],['NUMBER 2','SAME VIEWS?'],['NUMBER 3','DELETE LOW-VIEW VIDEOS?'],['NUMBER 4','CAN AI VIDEOS BE MONETIZED?'],['NUMBER 5','MONETIZATION IS NOT FOREVER!'],['WHICH ONE WAS','NEW FOR YOU?']];
const ACC=['#FFD60A','#38BDF8','#FFD60A','#F472B6','#A5B4FC','#FCA5A5','#FFD60A'];
const Card:React.FC<{lt:number;delay:number;children:React.ReactNode;style?:React.CSSProperties}>=({lt,delay,children,style})=>(
 <div style={{background:'#fff',borderRadius:36,padding:'34px 30px',boxSizing:'border-box',textAlign:'center',transform:`translateY(${(1-ease(lt*2.3-delay))*150}px) scale(${pop(lt*2-delay)})`,opacity:ease(lt*2.6-delay),boxShadow:'0 30px 65px rgba(0,0,0,.42)',...style}}>{children}</div>);
const Label:React.FC<{lt:number;delay:number;text:string;color:string}>=({lt,delay,text,color})=>(
 <div style={{background:'#fff',borderRadius:999,padding:'16px 34px',fontFamily:FB,fontSize:56,color:'#111827',letterSpacing:1,transform:`translateY(${(1-ease(lt*2.2-delay))*70}px) scale(${pop(lt*2-delay)})`,opacity:ease(lt*2.5-delay),boxShadow:'0 20px 45px rgba(0,0,0,.35)',borderBottom:`10px solid ${color}`,whiteSpace:'nowrap'}}>{text}</div>);
const Cursor:React.FC<{x:number;y:number;op:number;click?:boolean}>=({x,y,op,click})=>(
 <div style={{position:'absolute',left:x,top:y,zIndex:30,opacity:op,transform:`scale(${click?.82:1})`,filter:'drop-shadow(0 8px 14px rgba(0,0,0,.5))'}}>
  <svg width="76" height="98" viewBox="0 0 86 110"><path d="M4 4 L4 84 L28 62 L44 102 L62 94 L46 56 L78 56 Z" fill="#fff" stroke="#111" strokeWidth="6" strokeLinejoin="round"/></svg>
 </div>);
const Counter:React.FC<{lt:number;delay:number;from:number;to:number;dur:number;color:string;size?:number}>=({lt,delay,from,to,dur,color,size=110})=>{
 const p=ease((lt-delay)/dur); const v=Math.round(from+(to-from)*p);
 return <div style={{fontFamily:FB,fontSize:size,color,lineHeight:1}}>{v.toLocaleString('en-US')}</div>;};

export const MonetizationFacts:React.FC=()=>{const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 let sent=1;SENT_START.forEach((s,i)=>{if(t>=s-.05)sent=i+1;});
 const scene=sceneOf(sent); const lt=t-SENT_START[sent-1];
 const sceneStart=SENT_START[[0,2,5,8,10,13,15][scene]]; const slt=t-sceneStart;
 const fadeOut=scene===6?1-cl((t-(SENT_START[16]+SENT_DUR[16]-.1))/.8):1;
 const zoomIn=scene===0?0.94+ease(slt*1.4)*0.06:1;
 return <AbsoluteFill style={{background:BG[scene],overflow:'hidden',fontFamily:FF,opacity:fadeOut}}>
  {/* diagonal stripe pattern, different from editing-tools dots */}
  {Array.from({length:7}).map((_,i)=><div key={i} style={{position:'absolute',left:-220+i*210,top:-160,width:64,height:2300,background:'rgba(255,255,255,.055)',transform:'rotate(24deg)'}}/>)}
  <div style={{position:'absolute',inset:0,transform:`scale(${zoomIn})`}}>
  <div style={{position:'absolute',top:70,left:SAFE,width:W,textAlign:'center',zIndex:5}}>
   <div style={{display:'inline-flex',alignItems:'center',gap:18,background:'rgba(0,0,0,.45)',borderRadius:999,padding:'12px 30px',transform:`scale(${pop(slt*2.2)})`}}>
    <Img src={staticFile('monetization-facts/youtube_official.svg')} style={{width:64,height:45}}/>
    <span style={{color:'#fff',fontWeight:900,fontSize:32,letterSpacing:2}}>{scene===0?'SMALL CREATORS':scene===6?'CREATOR TIPS':'MONETIZATION FACTS'}</span>
   </div>
   <div style={{marginTop:22,fontFamily:FB,fontSize:scene===4?84:104,lineHeight:.95,color:'#fff',textShadow:'0 10px 30px rgba(0,0,0,.45)',transform:`translateY(${(1-ease(slt*2))*50}px)`,opacity:ease(slt*2.5)}}>{HEAD[scene][0]}</div>
   <div style={{fontFamily:FB,fontSize:scene===3||scene===4||scene===5?76:92,lineHeight:.95,color:ACC[scene],textShadow:'0 10px 30px rgba(0,0,0,.45)',transform:`translateY(${(1-ease(slt*2-.25))*50}px)`,opacity:ease(slt*2.5-.3)}}>{HEAD[scene][1]}</div>
  </div>

  {scene===0&&<>
   <div style={{position:'absolute',left:0,right:0,top:560,textAlign:'center'}}>
    <div style={{fontSize:230,transform:`scale(${pop(lt*2)}) rotate(${Math.sin(f/8)*4}deg)`}}>🤔</div>
    <div style={{display:'flex',justifyContent:'center',gap:26,marginTop:6}}>
     {[1,2,3,4,5].map((n,i)=><div key={i} style={{width:118,height:118,borderRadius:59,background:i%2?'#FFD60A':'#fff',display:'flex',alignItems:'center',justifyContent:'center',fontFamily:FB,fontSize:76,color:'#4C1D95',transform:`translateY(${Math.sin(f/9+i*1.3)*16}px) scale(${pop(lt*2.2-i*.22)})`,opacity:cl((lt-i*.22)*3),boxShadow:'0 22px 45px rgba(0,0,0,.4)'}}>?</div>)}
    </div>
   </div>
   {sent===1&&<div style={{position:'absolute',left:0,right:0,top:1240,textAlign:'center'}}>
     <Img src={staticFile('monetization-facts/youtube_official.svg')} style={{width:420,height:294,transform:`scale(${pop((lt-1.4)*2.2)})`,opacity:cl((lt-1.4)*3),filter:'drop-shadow(0 30px 50px rgba(0,0,0,.5))'}}/>
   </div>}
   {sent===2&&<>
    <div style={{position:'absolute',left:110,width:860,top:1220,background:'#DC2626',borderRadius:36,padding:'34px 0',textAlign:'center',fontFamily:FB,fontSize:88,color:'#fff',transform:`scale(${pop(lt*2.4)}) rotate(-2deg)`,opacity:cl(lt*3),boxShadow:'0 30px 65px rgba(0,0,0,.45)'}}>⚠️ GALAT INFORMATION!</div>
    <div style={{position:'absolute',left:0,right:0,top:1480,textAlign:'center',fontSize:100,opacity:cl((lt-1.1)*3),transform:`scale(${pop((lt-1.1)*2.4)})`}}>🚫📉</div>
   </>}
  </>}

  {scene===1&&<>
   {sent===3&&<div style={{position:'absolute',left:SAFE,width:W,top:640}}>
     <Card lt={lt} delay={.2}>
      <div style={{fontSize:84}}>👥</div>
      <Counter lt={lt} delay={.5} from={0} to={1000} dur={1.6} color="#1D4ED8" size={170}/>
      <div style={{fontFamily:FB,fontSize:64,color:'#111827'}}>SUBSCRIBERS</div>
      <div style={{fontWeight:800,fontSize:36,color:'#64748B'}}>earning ke liye zaroori?</div>
     </Card>
   </div>}
   {sent>=4&&<div style={{position:'absolute',left:SAFE,width:W,top:620,display:'flex',gap:28}}>
     <Card lt={slt} delay={sent===4?0:0} style={{flex:1,borderBottom:'14px solid #22C55E'}}>
      <div style={{fontFamily:FB,fontSize:110,color:'#16A34A',lineHeight:1}}>500</div>
      <div style={{fontFamily:FB,fontSize:52,color:'#111827'}}>SUBS</div>
      <div style={{fontWeight:900,fontSize:34,color:'#334155',marginTop:10}}>EARLY ACCESS*</div>
      <div style={{fontSize:64,marginTop:8}}>✅</div>
      <div style={{fontWeight:800,fontSize:30,color:'#64748B'}}>fan funding</div>
     </Card>
     <Card lt={slt} delay={sent===5?0:.9} style={{flex:1,borderBottom:'14px solid #1D4ED8',opacity:sent===4?.55:1}}>
      <div style={{fontFamily:FB,fontSize:110,color:'#1D4ED8',lineHeight:1}}>1,000</div>
      <div style={{fontFamily:FB,fontSize:52,color:'#111827'}}>SUBS</div>
      <div style={{fontWeight:900,fontSize:34,color:'#334155',marginTop:10}}>AD REVENUE ELIGIBILITY*</div>
      <div style={{fontSize:64,marginTop:8}}>{sent===5?'✅':'💰'}</div>
      <div style={{fontWeight:800,fontSize:30,color:'#64748B'}}>higher requirements</div>
     </Card>
   </div>}
   {sent===4&&<div style={{position:'absolute',left:0,right:0,top:1250,textAlign:'center'}}>
     <div style={{display:'inline-block',background:'#FFD60A',borderRadius:999,padding:'18px 40px',fontWeight:900,fontSize:42,color:'#111827',transform:`scale(${pop((lt-.8)*2.4)})`,opacity:cl((lt-.8)*3),boxShadow:'0 24px 50px rgba(0,0,0,.4)'}}>*SIRF ELIGIBLE COUNTRIES MEIN</div>
     <div style={{fontSize:96,marginTop:36,opacity:cl((lt-1.8)*3)}}>🌍✅</div>
   </div>}
   {sent===5&&<div style={{position:'absolute',left:SAFE,width:W,top:1270,display:'flex',justifyContent:'center',gap:26,fontSize:88}}>
     {['👥','⏱️','▶️'].map((e,i)=><div key={i} style={{background:'#fff',borderRadius:28,width:150,height:150,display:'flex',alignItems:'center',justifyContent:'center',transform:`translateY(${(1-ease(lt*2.4-i*.35))*120}px)`,opacity:ease(lt*2.6-i*.35),boxShadow:'0 24px 50px rgba(0,0,0,.4)'}}>{e}</div>)}
   </div>}
  </>}

  {scene===2&&<>
   <div style={{position:'absolute',left:SAFE,width:W,top:620,display:'flex',gap:28}}>
    <Card lt={slt} delay={0} style={{flex:1,borderBottom:'14px solid #EA580C'}}>
     <div style={{height:240,borderRadius:24,background:'linear-gradient(145deg,#7C2D12,#EA580C)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:110}}>🎬</div>
     <div style={{fontFamily:FB,fontSize:62,color:'#111827',marginTop:16}}>LONG VIDEOS</div>
     <div style={{fontSize:70,marginTop:6,transform:`translateY(${Math.sin(f/7)*10}px)`}}>🪙🪙🪙</div>
     <div style={{fontWeight:900,fontSize:36,color:'#EA580C'}}>ad revenue ➡️</div>
    </Card>
    <Card lt={slt} delay={.35} style={{flex:1,borderBottom:'14px solid #DC2626'}}>
     <div style={{height:240,borderRadius:24,background:'linear-gradient(145deg,#450A0A,#DC2626)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:110}}>📱</div>
     <div style={{fontFamily:FB,fontSize:62,color:'#111827',marginTop:16}}>SHORTS</div>
     <div style={{fontSize:70,marginTop:6,transform:`translateY(${Math.cos(f/7)*10}px)`}}>🪙</div>
     <div style={{fontWeight:900,fontSize:36,color:'#DC2626'}}>pooled sharing</div>
    </Card>
   </div>
   {sent===6&&<div style={{position:'absolute',left:0,right:0,top:1340,display:'flex',justifyContent:'center'}}><Label lt={lt} delay={1.2} text="❌ SAME NAHI HOTI!" color="#DC2626"/></div>}
   {sent===7&&<div style={{position:'absolute',left:0,right:0,top:1340,display:'flex',justifyContent:'center'}}><Label lt={lt} delay={.3} text="DIFFERENT REVENUE SYSTEM!" color="#EA580C"/></div>}
   {sent===8&&<>
    <div style={{position:'absolute',left:190,width:700,top:1300,background:'rgba(0,0,0,.5)',borderRadius:36,padding:'28px 0',textAlign:'center',transform:`scale(${pop(lt*2.2)})`,opacity:cl(lt*3)}}>
     <div style={{fontSize:84}}>🏊🪙🪙🪙</div>
     <div style={{fontFamily:FB,fontSize:64,color:'#FFD60A'}}>SHORTS REVENUE POOL</div>
     <div style={{fontWeight:800,fontSize:34,color:'#fff'}}>sab creators mein share</div>
    </div>
   </>}
  </>}

  {scene===3&&<>
   <div style={{position:'absolute',left:190,width:700,top:620}}>
    <Card lt={slt} delay={0} style={{borderBottom:'14px solid #9D174D'}}>
     <div style={{height:260,borderRadius:24,background:'linear-gradient(145deg,#500724,#9D174D)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:6}}>
      <div style={{fontSize:110}}>🎬</div>
      <div style={{fontFamily:FB,fontSize:64,color:'#fff'}}>LOW VIEWS 📉</div>
     </div>
     <div style={{display:'flex',justifyContent:'center',alignItems:'center',gap:24,marginTop:22}}>
      <span style={{fontSize:110,transform:`rotate(${sent===9?Math.sin(f/6)*7:0}deg) scale(${pop((lt-1.2)*2.4)})`,opacity:cl((lt-1.2)*3)}}>🗑️</span>
      <span style={{fontFamily:FB,fontSize:72,color:'#DC2626',opacity:cl((lt-1.8)*3)}}>DELETE?</span>
     </div>
    </Card>
   </div>
   {sent===9&&<div style={{position:'absolute',left:0,right:0,top:1390,display:'flex',justifyContent:'center'}}><Label lt={lt} delay={2.4} text="NO GUARANTEED GROWTH!" color="#DC2626"/></div>}
   {sent===10&&<>
    <div style={{position:'absolute',left:SAFE,width:W,top:1330}}>
     <Card lt={lt} delay={.2} style={{padding:'26px 30px'}}>
      <div style={{fontWeight:900,fontSize:38,color:'#64748B'}}>⏱️ QUALIFIED WATCH HOURS</div>
      <Counter lt={lt} delay={.6} from={4000} to={3200} dur={1.7} color="#DC2626" size={120}/>
     </Card>
    </div>
    <div style={{position:'absolute',left:0,right:0,top:1620,display:'flex',justifyContent:'center'}}><Label lt={lt} delay={1.9} text="🛡️ PROTECT QUALIFIED WATCH HOURS!" color="#22C55E"/></div>
   </>}
  </>}

  {scene===4&&<>
   {sent===11&&<div style={{position:'absolute',left:0,right:0,top:640,textAlign:'center'}}>
     <div style={{fontSize:240,transform:`scale(${pop(lt*2)}) translateY(${Math.sin(f/9)*14}px)`}}>🤖</div>
     <div style={{fontSize:110,marginTop:10,opacity:cl((lt-1)*3),transform:`scale(${pop((lt-1)*2.4)})`}}>🎬✨</div>
     <div style={{marginTop:30,display:'flex',justifyContent:'center'}}><Label lt={lt} delay={1.9} text="✅ HAN, HO SAKTI HAIN!" color="#22C55E"/></div>
   </div>}
   {sent>=12&&<div style={{position:'absolute',left:SAFE,width:W,top:660,display:'flex',gap:28}}>
     <Card lt={slt} delay={sent===12?0:0} style={{flex:1,borderBottom:'14px solid #22C55E'}}>
      <div style={{fontSize:110}}>💡</div>
      <div style={{fontFamily:FB,fontSize:58,color:'#111827',lineHeight:1.05}}>ORIGINAL<br/>+ VALUABLE</div>
      <div style={{fontSize:76,marginTop:12}}>✅</div>
      <div style={{fontWeight:800,fontSize:32,color:'#16A34A'}}>original value zaroori</div>
     </Card>
     <Card lt={slt} delay={sent===13?0:1.2} style={{flex:1,borderBottom:'14px solid #DC2626',opacity:sent===12?.5:1}}>
      <div style={{fontSize:110}}>🏭</div>
      <div style={{fontFamily:FB,fontSize:58,color:'#111827',lineHeight:1.05}}>REPETITIVE<br/>+ MASS-PRODUCED</div>
      <div style={{fontSize:76,marginTop:12}}>{sent===13?'⚠️':'🔁'}</div>
      <div style={{fontWeight:800,fontSize:32,color:'#DC2626'}}>monetization risk</div>
     </Card>
   </div>}
   {sent===13&&<div style={{position:'absolute',left:0,right:0,top:1400,textAlign:'center'}}>
     <div style={{display:'inline-block',background:'#FFD60A',borderRadius:999,padding:'18px 42px',fontWeight:900,fontSize:42,color:'#111827',transform:`scale(${pop((lt-1.6)*2.4)})`,opacity:cl((lt-1.6)*3),boxShadow:'0 24px 50px rgba(0,0,0,.4)'}}>🏷️ AI DISCLOSURE BHI KARO</div>
   </div>}
  </>}

  {scene===5&&<>
   {sent===14&&<div style={{position:'absolute',left:0,right:0,top:620,textAlign:'center'}}>
     <div style={{fontSize:210,transform:`scale(${pop(lt*2)})`}}>🏅</div>
     <div style={{fontSize:150,marginTop:16,transform:`translateY(${Math.abs(Math.sin(f/8))*-26}px) scale(${pop((lt-.9)*2.2)})`,opacity:cl((lt-.9)*3)}}>🥳</div>
     <div style={{marginTop:26,display:'flex',justifyContent:'center'}}><Label lt={lt} delay={2.0} text="❌ LIFETIME GUARANTEED NAHI!" color="#DC2626"/></div>
   </div>}
   {sent===15&&<>
    <div style={{position:'absolute',left:SAFE,width:W,top:610,display:'flex',gap:28}}>
     <Card lt={lt} delay={.1} style={{flex:1,borderBottom:'14px solid #DC2626'}}>
      <div style={{fontSize:104}}>🚨</div>
      <div style={{fontFamily:FB,fontSize:60,color:'#111827',lineHeight:1.05}}>POLICY<br/>VIOLATIONS</div>
      <div style={{fontSize:70,marginTop:10}}>⚠️</div>
     </Card>
     <Card lt={lt} delay={1.7} style={{flex:1,borderBottom:'14px solid #F59E0B'}}>
      <div style={{fontSize:104}}>📅</div>
      <div style={{fontFamily:FB,fontSize:60,color:'#111827',lineHeight:1.05}}>6+ MONTHS<br/>INACTIVITY</div>
      <div style={{fontFamily:FB,fontSize:56,color:'#F59E0B',marginTop:10}}>{['JAN','FEB','MAR','APR','MAY','JUN'][Math.min(5,Math.floor(Math.max(0,lt-1.9)*2.2))]}</div>
     </Card>
    </div>
    <div style={{position:'absolute',left:90,width:900,top:1330,background:'#DC2626',borderRadius:36,padding:'32px 0',textAlign:'center',fontFamily:FB,fontSize:84,color:'#fff',transform:`scale(${pop((lt-3.2)*2.4)}) rotate(-2deg)`,opacity:cl((lt-3.2)*3),boxShadow:'0 30px 65px rgba(0,0,0,.45)'}}>MONETIZATION JA SAKTI HAI! 📉</div>
   </>}
  </>}

  {scene===6&&<>
   <div style={{position:'absolute',left:SAFE,width:W,top:620,display:'flex',gap:22,justifyContent:'center'}}>
    {[1,2,3,4,5].map((n,i)=><div key={n} style={{flex:1,background:'#fff',borderRadius:32,padding:'36px 0',textAlign:'center',transform:`translateY(${(1-ease(slt*2.4-i*.28))*170}px) scale(${pop(slt*2-i*.28)})`,opacity:ease(slt*2.6-i*.28),boxShadow:'0 28px 60px rgba(0,0,0,.42)',borderBottom:`14px solid ${['#38BDF8','#EA580C','#9D174D','#4338CA','#991B1B'][i]}`}}>
      <div style={{fontFamily:FB,fontSize:110,color:'#4C1D95',lineHeight:1}}>{n}</div>
      <div style={{fontSize:56}}>{['👥','🪙','🗑️','🤖','📅'][i]}</div>
    </div>)}
   </div>
   {sent===16&&<div style={{position:'absolute',left:0,right:0,top:1080,textAlign:'center'}}>
     <div style={{fontSize:140,transform:`translateY(${Math.sin(f/7)*18}px) scale(${pop((lt-.6)*2.2)})`,opacity:cl((lt-.6)*3)}}>💬</div>
     <div style={{fontFamily:FB,fontSize:92,color:'#FFD60A',transform:`scale(${pop((lt-1.5)*2.4)})`,opacity:cl((lt-1.5)*3)}}>COMMENT BELOW 👇</div>
   </div>}
   {sent===17&&<>
    <div style={{position:'absolute',left:0,right:0,top:1040,textAlign:'center',fontFamily:FB,fontSize:92,color:'#fff',opacity:cl(lt*3)}}>💬 COMMENT KARO</div>
    <div style={{position:'absolute',left:290,top:1240,width:500,height:130,background:'#DC2626',borderRadius:999,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:FB,fontSize:76,color:'#fff',letterSpacing:2,transform:`scale(${pop((lt-1.3)*2.4)*(lt>2.3&&lt<2.65?.9:1)})`,opacity:cl((lt-1.3)*3),boxShadow:'0 28px 60px rgba(0,0,0,.45)'}}>▶ SUBSCRIBE</div>
    <Cursor x={760-ease((lt-1.7)/.7)*130} y={1390-ease((lt-1.7)/.7)*70} op={cl((lt-1.6)*3)} click={lt>2.3&&lt<2.65}/>
   </>}
  </>}
  </div>
  <Caption/>
 </AbsoluteFill>;};
