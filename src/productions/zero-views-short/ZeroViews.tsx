import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {WORDS, SENT_START, SENT_DUR, type Word} from './words';
import '../../fonts';
const FF='Inter, sans-serif'; const FB='"Bebas Neue", sans-serif';
const SAFE=56; const W=1080-SAFE*2;
const cl=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>1-Math.pow(1-cl(v),3);
const pop=(v:number)=>{const p=cl(v);return Math.max(.01,1+2.2*Math.pow(p-1,3)+1.2*Math.pow(p-1,2));};
const KEY=new Set(['short','views','zero','ruko','delete','mat','karo','december','youtube','khud','mana','masla','nayi','shorts','dikhi','achanak','gir','gaye','kehta','fix','counts','wapas','aayenge','studio','public','notices','check','faisla','tumhari','ruki','thi','comment','batao']);
const Caption:React.FC=()=>{const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const s=WORDS.reduce<number>((a,w)=>t>=w.start-.1&&t<=w.end+.4?w.sent:a,0);if(!s)return null;
 const ws=WORDS.filter(w=>w.sent===s);let cur=ws.findIndex(w=>t>=w.start&&t<w.end);if(cur<0)cur=Math.max(0,ws.filter(w=>t>=w.end).length-1);
 const chunk=Math.floor(cur/3)*3;const show=ws.slice(chunk,chunk+3);
 return <div style={{position:'absolute',left:SAFE,width:W,bottom:52,display:'flex',justifyContent:'center',zIndex:90}}><div style={{background:'rgba(8,8,14,.95)',borderRadius:999,padding:'15px 30px',fontSize:45,fontWeight:600,fontFamily:FF,color:'#fff',whiteSpace:'nowrap',boxShadow:'0 16px 40px rgba(0,0,0,.4)'}}>{show.map((w:Word,i:number)=>{const gi=chunk+i;const is=gi===cur;const sp=t>=w.start;const k=KEY.has(w.w.toLowerCase().replace(/[:!?.,]/g,''));return <span key={i} style={is?{background:'#fff',color:'#0B0F19',fontWeight:800,borderRadius:10,padding:'3px 10px',margin:'0 3px'}:{color:k&&sp?'#FFD60A':sp?'#fff':'rgba(255,255,255,.42)',fontWeight:k&&sp?800:600,margin:'0 3px'}}>{w.w}</span>;})}</div></div>;};
const BG=[
 'radial-gradient(900px 900px at 50% 8%,#7F1D1D 0%,#450A0A 55%,#120202 100%)',
 'linear-gradient(200deg,#111827,#374151 55%,#030712)',
 'linear-gradient(200deg,#3B0764,#6D28D9 55%,#16032E)',
 'radial-gradient(900px 900px at 20% 10%,#14532D 0%,#052E16 55%,#02120A 100%)',
 'linear-gradient(200deg,#082F49,#0369A1 55%,#02131F)',
 'radial-gradient(900px 900px at 80% 10%,#713F12 0%,#422006 55%,#170B01 100%)'];
const HEAD=[['VIEWS ZERO?','DELETE MAT KARO!'],['YOUTUBE NE','KHUD MANA!'],['ZERO DIKHA','VIEWS GIRE!'],['MASLA FIX','COUNTS WAPAS!'],['STUDIO MEIN','PEHLE CHECK!'],['TUMHARI SHORT','BHI RUKI THI?']];
const ACC=['#FCA5A5','#FDE68A','#D8B4FE','#86EFAC','#7DD3FC','#FCD34D'];
const Card:React.FC<{lt:number;delay:number;children:React.ReactNode;style?:React.CSSProperties}>=({lt,delay,children,style})=>(
 <div style={{background:'#fff',borderRadius:40,padding:'34px 38px',boxSizing:'border-box',transform:`translateY(${(1-ease((lt-delay)*2.4))*90}px) scale(${pop((lt-delay)*2.2)})`,opacity:cl((lt-delay)*3),boxShadow:'0 30px 65px rgba(0,0,0,.45)',...style}}>{children}</div>);
const Stamp:React.FC<{lt:number;delay:number;text:string;color:string;top:number}>=({lt,delay,text,color,top})=>(
 <div style={{position:'absolute',left:90,width:900,top,background:color,borderRadius:36,padding:'26px 0',textAlign:'center',fontFamily:FB,fontSize:74,color:'#fff',transform:`scale(${pop((lt-delay)*2.4)}) rotate(-2deg)`,opacity:cl((lt-delay)*3),boxShadow:'0 30px 65px rgba(0,0,0,.45)',zIndex:20}}>{text}</div>);
const Cursor:React.FC<{x:number;y:number;op:number;click?:boolean}>=({x,y,op,click})=>(
 <div style={{position:'absolute',left:x,top:y,zIndex:30,opacity:op,transform:`scale(${click?.82:1})`,filter:'drop-shadow(0 8px 14px rgba(0,0,0,.5))'}}>
  <svg width="76" height="98" viewBox="0 0 86 110"><path d="M4 4 L4 84 L28 62 L44 102 L62 94 L46 56 L78 56 Z" fill="#fff" stroke="#111" strokeWidth="6" strokeLinejoin="round"/></svg>
 </div>);

export const ZeroViews:React.FC=()=>{const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 let sent=1;SENT_START.forEach((s,i)=>{if(t>=s-.05)sent=i+1;});
 const scene=sent-1; const lt=t-SENT_START[sent-1];
 const fadeOut=scene===5?1-cl((t-(SENT_START[5]+SENT_DUR[5]+.15))/.65):1;
 const drop=ease((lt-.5)/1.6);
 return <AbsoluteFill style={{background:BG[scene],overflow:'hidden',fontFamily:FF,opacity:fadeOut}}>
  {Array.from({length:16}).map((_,i)=><div key={i} style={{position:'absolute',left:40+(i%4)*260,top:110+Math.floor(i/4)*430,fontFamily:FB,fontSize:110,opacity:.06,color:'#fff',transform:`rotate(${(i%3-1)*14}deg)`}}>0</div>)}
  <div style={{position:'absolute',top:60,left:SAFE,width:W,textAlign:'center',zIndex:5}}>
   <div style={{display:'inline-flex',alignItems:'center',gap:16,background:'rgba(0,0,0,.45)',borderRadius:999,padding:'12px 30px',transform:`scale(${pop(lt*2.4)})`}}>
    <Img src={staticFile('title-hiding/youtube_official.svg')} style={{width:60,height:42}}/>
    <span style={{color:'#fff',fontWeight:900,fontSize:30,letterSpacing:2}}>SHORTS NEWS</span>
   </div>
   <div style={{marginTop:22,fontFamily:FB,fontSize:112,lineHeight:.95,color:'#fff',textShadow:'0 10px 30px rgba(0,0,0,.45)',transform:`translateY(${(1-ease(lt*2.2))*50}px)`,opacity:ease(lt*2.6)}}>{HEAD[scene][0]}</div>
   <div style={{fontFamily:FB,fontSize:96,lineHeight:.95,color:ACC[scene],textShadow:'0 10px 30px rgba(0,0,0,.45)',transform:`translateY(${(1-ease(lt*2.2-.25))*50}px)`,opacity:ease(lt*2.6-.3)}}>{HEAD[scene][1]}</div>
  </div>

  {scene===0&&<>
   <div style={{position:'absolute',left:SAFE,width:W,top:590,zIndex:10}}>
    <Card lt={lt} delay={0}>
     <div style={{display:'flex',alignItems:'center',gap:24}}>
      <div style={{width:120,height:190,borderRadius:24,background:'#DC2626',display:'flex',alignItems:'center',justifyContent:'center',fontSize:64,color:'#fff'}}>▶</div>
      <div><div style={{fontWeight:900,fontSize:46,color:'#111827'}}>Meri nayi Short</div><div style={{fontWeight:700,fontSize:38,color:'#6B7280'}}>abhi upload hui</div></div>
     </div>
     <div style={{marginTop:26,textAlign:'center'}}><span style={{fontFamily:FB,fontSize:210,color:'#DC2626',lineHeight:1}}>0</span><div style={{fontWeight:900,fontSize:44,color:'#374151',letterSpacing:3}}>VIEWS</div></div>
    </Card>
   </div>
   <Stamp lt={lt} delay={2.2} text="RUKO! DELETE MAT KARO 🛑" color="#DC2626" top={1500}/>
  </>}

  {scene===1&&<>
   <div style={{position:'absolute',left:SAFE,width:W,top:610,zIndex:10,display:'flex',flexDirection:'column',gap:28}}>
    <Card lt={lt} delay={0}>
     <div style={{display:'flex',gap:20,alignItems:'center'}}><Img src={staticFile('title-hiding/youtube_official.svg')} style={{width:110,height:78}}/><div style={{fontWeight:900,fontSize:48,color:'#111827'}}>YouTube</div><span style={{background:'#FDE68A',borderRadius:999,padding:'6px 22px',fontWeight:900,fontSize:32,color:'#92400E'}}>DECEMBER</span></div>
     <div style={{marginTop:24,fontWeight:700,fontSize:44,color:'#374151',lineHeight:1.35}}>“Views ginne mein masla hai, hum fix kar rahe hain.”</div>
    </Card>
    <div style={{textAlign:'center',fontSize:120,transform:`scale(${pop((lt-1.4)*2.6)})`,opacity:cl((lt-1.4)*3)}}>⚠️</div>
   </div>
   <Stamp lt={lt} delay={2.3} text="KHUD MANA THA! 📢" color="#B45309" top={1420}/>
  </>}

  {scene===2&&<>
   <div style={{position:'absolute',left:SAFE,width:W,top:600,zIndex:10}}>
    <Card lt={lt} delay={0}>
     <div style={{fontWeight:900,fontSize:42,color:'#111827'}}>Views graph</div>
     <svg width="880" height="430" viewBox="0 0 880 430">
      <line x1="40" y1="380" x2="840" y2="380" stroke="#E5E7EB" strokeWidth="6"/>
      <polyline points={`60,120 260,90 460,140 ${460+340*drop},${140+230*drop}`} fill="none" stroke="#7C3AED" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx={460+340*drop} cy={140+230*drop} r="24" fill="#DC2626" stroke="#fff" strokeWidth="7"/>
     </svg>
     <div style={{display:'flex',justifyContent:'space-between',fontWeight:900,fontSize:40}}><span style={{color:'#374151'}}>nayi Shorts: 0</span><span style={{color:'#DC2626'}}>views gire ↓</span></div>
    </Card>
   </div>
   <Stamp lt={lt} delay={2.3} text="ACHANAK GIR GAYE! 📉" color="#6D28D9" top={1460}/>
  </>}

  {scene===3&&(()=>{
   const gp=ease((lt-.45)/1.9);
   const pts:[number,number][]=[[70,392],[250,392],[390,360],[520,300],[650,205],[800,78]];
   const seg=pts.slice(1).map((p,i)=>Math.hypot(p[0]-pts[i][0],p[1]-pts[i][1]));
   const total=seg.reduce((a,b)=>a+b,0); let remain=total*gp; const drawn:[number,number][]=[pts[0]];
   for(let i=0;i<seg.length;i++){if(remain>=seg[i]){drawn.push(pts[i+1]);remain-=seg[i];}else{const r=seg[i]?remain/seg[i]:0;drawn.push([pts[i][0]+(pts[i+1][0]-pts[i][0])*r,pts[i][1]+(pts[i+1][1]-pts[i][1])*r]);break;}}
   const tip=drawn[drawn.length-1];
   const views=Math.round(12480*gp);
   return <>
   <div style={{position:'absolute',left:SAFE,width:W,top:575,zIndex:10}}>
    <Card lt={lt} delay={0}>
     <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',gap:20}}>
      <div>
       <div style={{display:'inline-block',background:'#DC2626',color:'#fff',borderRadius:999,padding:'10px 28px',fontWeight:900,fontSize:38,letterSpacing:2}}>ZERO VIEWS</div>
       <div style={{marginTop:14,fontWeight:800,fontSize:36,color:'#6B7280'}}>pehle: 0 par ruka tha</div>
      </div>
      <div style={{textAlign:'right'}}>
       <div style={{fontFamily:FB,fontSize:118,lineHeight:.95,color:'#16A34A'}}>{views.toLocaleString('en-US')}</div>
       <div style={{fontWeight:900,fontSize:38,color:'#374151',letterSpacing:3}}>VIEWS ↑</div>
      </div>
     </div>
     <svg width="880" height="470" viewBox="0 0 880 470" style={{marginTop:18,display:'block'}}>
      {[392,300,205,110].map(y=><line key={y} x1="50" y1={y} x2="830" y2={y} stroke="#E5E7EB" strokeWidth="4"/>)}
      <line x1="50" y1="30" x2="50" y2="420" stroke="#D1D5DB" strokeWidth="6"/>
      <line x1="50" y1="420" x2="830" y2="420" stroke="#D1D5DB" strokeWidth="6"/>
      <polygon points={`${drawn.map(p=>p.join(',')).join(' ')} ${tip[0]},420 70,420`} fill="rgba(22,163,74,.16)"/>
      <polyline points={drawn.map(p=>p.join(',')).join(' ')} fill="none" stroke="#16A34A" strokeWidth="17" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx="70" cy="392" r="17" fill="#DC2626" stroke="#fff" strokeWidth="6"/>
      <circle cx={tip[0]} cy={tip[1]} r="25" fill="#16A34A" stroke="#fff" strokeWidth="7"/>
      <text x="52" y="462" fontFamily={FF} fontWeight="900" fontSize="34" fill="#DC2626">0</text>
      <text x="828" y="462" textAnchor="end" fontFamily={FF} fontWeight="900" fontSize="34" fill="#16A34A">counts wapas</text>
     </svg>
     <div style={{display:'flex',alignItems:'center',gap:18,marginTop:6}}>
      <div style={{fontSize:64,transform:`scale(${pop((lt-.4)*2.6)})`}}>✅</div>
      <div style={{fontFamily:FB,fontSize:76,color:'#14532D'}}>MASLA FIX HO GAYA</div>
     </div>
    </Card>
   </div>
   <Stamp lt={lt} delay={2.35} text="COUNTS WAPAS AAYENGE ✅" color="#15803D" top={1500}/>
  </>;})()}

  {scene===4&&<>
   <div style={{position:'absolute',left:SAFE,width:W,top:600,zIndex:10,display:'flex',flexDirection:'column',gap:26}}>
    {[['1','Studio kholo','📊'],['2','Visibility: Public hai?','🌍'],['3','Notices mein kuch hai?','🔔']].map((r,i)=>(
     <Card key={i} lt={lt} delay={i*.55} style={{display:'flex',alignItems:'center',gap:24,padding:'28px 34px'}}>
      <div style={{width:84,height:84,borderRadius:42,background:'#0369A1',color:'#fff',display:'flex',alignItems:'center',justifyContent:'center',fontFamily:FB,fontSize:56}}>{r[0]}</div>
      <div style={{flex:1,fontWeight:900,fontSize:44,color:'#111827'}}>{r[1]}</div><div style={{fontSize:60}}>{r[2]}</div>
     </Card>))}
   </div>
   <Stamp lt={lt} delay={2.5} text="PHIR FAISLA KARO ✔️" color="#0369A1" top={1490}/>
  </>}

  {scene===5&&<>
   <div style={{position:'absolute',left:SAFE,width:W,top:600,zIndex:10,display:'flex',flexDirection:'column',gap:28}}>
    <Card lt={lt} delay={0} style={{textAlign:'center'}}>
     <div style={{fontFamily:FB,fontSize:190,color:'#B45309',lineHeight:1}}>0 ?</div>
     <div style={{fontWeight:900,fontSize:48,color:'#111827'}}>Tumhari Short bhi zero par ruki thi?</div>
    </Card>
    <div style={{textAlign:'center',fontFamily:FB,fontSize:84,color:'#fff',opacity:cl((lt-1.1)*3),transform:`scale(${pop((lt-1.1)*2.4)})`,textShadow:'0 10px 30px rgba(0,0,0,.45)'}}>COMMENT MEIN BATAO 👇</div>
   </div>
   <div style={{position:'absolute',left:290,top:1330,width:500,height:120,background:'#DC2626',borderRadius:999,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:FB,fontSize:72,color:'#fff',letterSpacing:2,transform:`scale(${pop((lt-1.7)*2.4)*(lt>2.45&&lt<2.8?.9:1)})`,opacity:cl((lt-1.7)*3),boxShadow:'0 28px 60px rgba(0,0,0,.45)',zIndex:20}}>▶ SUBSCRIBE</div>
   <Cursor x={810-ease((lt-2)/.5)*130} y={1470-ease((lt-2)/.5)*60} op={cl((lt-1.9)*3)} click={lt>2.45&&lt<2.8}/>
  </>}
  <Caption/>
 </AbsoluteFill>;};
