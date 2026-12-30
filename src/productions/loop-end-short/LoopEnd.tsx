import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {WORDS, SENT_START, SENT_DUR, type Word} from './words';
import '../../fonts';
const FF='Inter, sans-serif'; const FB='"Bebas Neue", sans-serif';
const SAFE=56; const W=1080-SAFE*2;
const cl=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>1-Math.pow(1-cl(v),3);
const pop=(v:number)=>{const p=cl(v);return Math.max(.01,1+2.2*Math.pow(p-1,3)+1.2*Math.pow(p-1,2));};
const KEY=new Set(['short','end','achanak','khatam','viewer','swipe','start','jod','loop','aakhri','adhoori','pehli','poora','doosri','watch','time','views','badhenge','zabardasti','natural','comment','batao']);
const Caption:React.FC=()=>{const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const s=WORDS.reduce<number>((a,w)=>t>=w.start-.1&&t<=w.end+.4?w.sent:a,0);if(!s)return null;
 const ws=WORDS.filter(w=>w.sent===s);let cur=ws.findIndex(w=>t>=w.start&&t<w.end);if(cur<0)cur=Math.max(0,ws.filter(w=>t>=w.end).length-1);
 const chunk=Math.floor(cur/3)*3;const show=ws.slice(chunk,chunk+3);
 return <div style={{position:'absolute',left:SAFE,width:W,bottom:52,display:'flex',justifyContent:'center',zIndex:90}}><div style={{background:'rgba(8,8,14,.95)',borderRadius:999,padding:'15px 30px',fontSize:45,fontWeight:600,fontFamily:FF,color:'#fff',whiteSpace:'nowrap',boxShadow:'0 16px 40px rgba(0,0,0,.4)'}}>{show.map((w:Word,i:number)=>{const gi=chunk+i;const is=gi===cur;const sp=t>=w.start;const k=KEY.has(w.w.toLowerCase().replace(/[:!?.,]/g,''));return <span key={i} style={is?{background:'#fff',color:'#0B0F19',fontWeight:800,borderRadius:10,padding:'3px 10px',margin:'0 3px'}:{color:k&&sp?'#FFD60A':sp?'#fff':'rgba(255,255,255,.42)',fontWeight:k&&sp?800:600,margin:'0 3px'}}>{w.w}</span>;})}</div></div>;};
// Har scene ka background topic ke hisab se: swipe feed / loop circle / script lines / analytics grid / natural wave / comment bubbles
const BG=[
 'linear-gradient(180deg,#450A0A,#7F1D1D 55%,#120202)',
 'radial-gradient(900px 900px at 50% 45%,#134E4A 0%,#042F2E 55%,#02120F 100%)',
 'linear-gradient(200deg,#2E1065,#5B21B6 55%,#15032E)',
 'linear-gradient(180deg,#052E16,#14532D 55%,#02120A)',
 'radial-gradient(900px 900px at 50% 20%,#78350F 0%,#451A03 55%,#170B01 100%)',
 'linear-gradient(200deg,#082F49,#075985 55%,#02131F)'];
const HEAD=[['END ACHANAK','KHATAM?'],['END KO START','SE JOD DO!'],['AAKHRI LINE','ADHOORI RAKHO'],['DOOSRI BAAR','DEKHEGA!'],['LOOP NATURAL','LAGNA CHAHIYE'],['TUM LOOP','KARTE HO?']];
const ACC=['#FCA5A5','#5EEAD4','#D8B4FE','#86EFAC','#FCD34D','#7DD3FC'];
const Card:React.FC<{lt:number;delay:number;children:React.ReactNode;style?:React.CSSProperties}>=({lt,delay,children,style})=>(
 <div style={{background:'#fff',borderRadius:40,padding:'34px 38px',boxSizing:'border-box',transform:`translateY(${(1-ease((lt-delay)*2.4))*90}px) scale(${pop((lt-delay)*2.2)})`,opacity:cl((lt-delay)*3),boxShadow:'0 30px 65px rgba(0,0,0,.45)',...style}}>{children}</div>);
const Stamp:React.FC<{lt:number;delay:number;text:string;color:string;top:number}>=({lt,delay,text,color,top})=>(
 <div style={{position:'absolute',left:90,width:900,top,background:color,borderRadius:36,padding:'26px 0',textAlign:'center',fontFamily:FB,fontSize:74,color:'#fff',transform:`scale(${pop((lt-delay)*2.4)}) rotate(-2deg)`,opacity:cl((lt-delay)*3),boxShadow:'0 30px 65px rgba(0,0,0,.45)',zIndex:20}}>{text}</div>);
const Cursor:React.FC<{x:number;y:number;op:number;click?:boolean}>=({x,y,op,click})=>(
 <div style={{position:'absolute',left:x,top:y,zIndex:30,opacity:op,transform:`scale(${click?.82:1})`,filter:'drop-shadow(0 8px 14px rgba(0,0,0,.5))'}}>
  <svg width="76" height="98" viewBox="0 0 86 110"><path d="M4 4 L4 84 L28 62 L44 102 L62 94 L46 56 L78 56 Z" fill="#fff" stroke="#111" strokeWidth="6" strokeLinejoin="round"/></svg>
 </div>);
const YT:React.FC<{size?:number}>=({size=110})=><Img src={staticFile('title-hiding/youtube_official.svg')} style={{width:size,height:size*.71}}/>;
const BgArt:React.FC<{scene:number;t:number}>=({scene,t})=>{
 if(scene===0)return <>{[0,1,2,3].map(i=><div key={i} style={{position:'absolute',left:90+i*250,top:300+((t*260+i*420)%1500),fontSize:120,color:'#fff',opacity:.10}}>↑</div>)}</>;
 if(scene===1)return <div style={{position:'absolute',left:140,top:520,width:800,height:800,border:'34px dashed rgba(94,234,212,.28)',borderRadius:'50%',transform:`rotate(${t*55}deg)`}}/>;
 if(scene===2)return <>{[0,1,2,3,4,5].map(i=><div key={i} style={{position:'absolute',left:70,top:420+i*230,width:520+(i%3)*150,height:34,borderRadius:17,background:'rgba(255,255,255,.09)'}}/>)}</>;
 if(scene===3)return <>{[0,1,2,3,4,5,6].map(i=><div key={i} style={{position:'absolute',left:0,top:340+i*210,width:1080,height:3,background:'rgba(134,239,172,.16)'}}/>)}{[0,1,2,3].map(i=><div key={'v'+i} style={{position:'absolute',left:150+i*260,top:0,width:3,height:1920,background:'rgba(134,239,172,.10)'}}/>)}</>;
 if(scene===4)return <svg style={{position:'absolute',left:0,top:760}} width="1080" height="700" viewBox="0 0 1080 700">{[0,1,2].map(i=><path key={i} d={`M0 ${180+i*170} Q 270 ${60+i*170} 540 ${180+i*170} T 1080 ${180+i*170}`} fill="none" stroke="rgba(252,211,77,.20)" strokeWidth="16"/>)}</svg>;
 return <>{[0,1,2,3,4,5].map(i=><div key={i} style={{position:'absolute',left:60+(i%3)*340,top:480+Math.floor(i/3)*760,width:250,height:150,borderRadius:70,background:'rgba(125,211,252,.13)'}}/>)}</>;
};
export const LoopEnd:React.FC=()=>{const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 let sent=1;SENT_START.forEach((s,i)=>{if(t>=s-.05)sent=i+1;});
 const scene=sent-1; const lt=t-SENT_START[sent-1];
 const fadeOut=scene===5?1-cl((t-(SENT_START[5]+SENT_DUR[5]+.15))/.65):1;
 const swipe=ease((lt-1.7)/1.1);
 return <AbsoluteFill style={{background:BG[scene],overflow:'hidden',fontFamily:FF,opacity:fadeOut}}>
  <BgArt scene={scene} t={t}/>
  <div style={{position:'absolute',top:60,left:SAFE,width:W,textAlign:'center',zIndex:5}}>
   <div style={{display:'inline-flex',alignItems:'center',gap:16,background:'rgba(0,0,0,.45)',borderRadius:999,padding:'12px 30px',transform:`scale(${pop(lt*2.4)})`}}>
    <YT size={60}/><span style={{color:'#fff',fontWeight:900,fontSize:30,letterSpacing:2}}>SHORTS LOOP</span>
   </div>
   <div style={{marginTop:22,fontFamily:FB,fontSize:112,lineHeight:.95,color:'#fff',textShadow:'0 10px 30px rgba(0,0,0,.45)',transform:`translateY(${(1-ease(lt*2.2))*50}px)`,opacity:ease(lt*2.6)}}>{HEAD[scene][0]}</div>
   <div style={{fontFamily:FB,fontSize:96,lineHeight:.95,color:ACC[scene],textShadow:'0 10px 30px rgba(0,0,0,.45)',transform:`translateY(${(1-ease(lt*2.2-.25))*50}px)`,opacity:ease(lt*2.6-.3)}}>{HEAD[scene][1]}</div>
  </div>

  {scene===0&&<>
   <div style={{position:'absolute',left:240,width:600,top:560-swipe*420,zIndex:10,opacity:1-swipe*.25,transform:`rotate(${-swipe*7}deg)`}}>
    <div style={{background:'#111827',borderRadius:52,padding:26,boxShadow:'0 34px 70px rgba(0,0,0,.55)'}}>
     <div style={{background:'#DC2626',borderRadius:38,height:780,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:22}}>
      <YT size={170}/><div style={{fontFamily:FB,fontSize:120,color:'#fff',lineHeight:.95,textAlign:'center'}}>THE<br/>END</div>
     </div>
    </div>
   </div>
   <div style={{position:'absolute',left:0,width:1080,top:1370,textAlign:'center',fontFamily:FB,fontSize:92,color:'#FCA5A5',opacity:cl((lt-1.8)*3),transform:`translateY(${-swipe*60}px)`}}>↑ VIEWER SWIPE ↑</div>
   <Stamp lt={lt} delay={2.55} text="SWIPE KAR DETA HAI! 👆" color="#DC2626" top={1500}/>
  </>}

  {scene===1&&<>
   <div style={{position:'absolute',left:SAFE,width:W,top:720,zIndex:10}}>
    <Card lt={lt} delay={0} style={{textAlign:'center',padding:'60px 38px'}}>
     <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:26}}>
      <div style={{background:'#0F766E',color:'#fff',borderRadius:30,padding:'24px 40px',fontFamily:FB,fontSize:86}}>END</div>
      <div style={{fontSize:92,color:'#0F766E',transform:`rotate(${ease((lt-.5)/1.2)*360}deg)`}}>⟳</div>
      <div style={{background:'#134E4A',color:'#fff',borderRadius:30,padding:'24px 40px',fontFamily:FB,fontSize:86}}>START</div>
     </div>
     <div style={{marginTop:30,display:'flex',justifyContent:'center'}}><YT size={150}/></div>
     <div style={{marginTop:18,fontWeight:900,fontSize:48,color:'#111827'}}>video khud loop hogi</div>
    </Card>
   </div>
   <Stamp lt={lt} delay={1.75} text="LOOP KHUD CHALEGA ⟳" color="#0F766E" top={1460}/>
  </>}

  {scene===2&&<>
   <div style={{position:'absolute',left:SAFE,width:W,top:600,zIndex:10,display:'flex',flexDirection:'column',gap:28}}>
    <Card lt={lt} delay={0}>
     <div style={{fontWeight:900,fontSize:36,color:'#7C3AED',letterSpacing:2}}>AAKHRI LINE</div>
     <div style={{marginTop:12,fontWeight:900,fontSize:56,color:'#111827'}}>“...is liye main kehta hoon”</div>
    </Card>
    <div style={{textAlign:'center',fontSize:96,color:'#D8B4FE',transform:`scale(${pop((lt-1.2)*2.6)})`,opacity:cl((lt-1.2)*3)}}>↓</div>
    <Card lt={lt} delay={1.55}>
     <div style={{fontWeight:900,fontSize:36,color:'#7C3AED',letterSpacing:2}}>PEHLI LINE</div>
     <div style={{marginTop:12,fontWeight:900,fontSize:56,color:'#111827'}}>“loop aise banta hai!”</div>
    </Card>
   </div>
   <Stamp lt={lt} delay={2.65} text="BAAT POORI LOOP SE ✔️" color="#6D28D9" top={1500}/>
  </>}

  {scene===3&&(()=>{
   const gp=ease((lt-.45)/2.0);
   const pts:[number,number][]=[[70,392],[250,392],[390,360],[520,300],[650,205],[800,78]];
   const seg=pts.slice(1).map((p,i)=>Math.hypot(p[0]-pts[i][0],p[1]-pts[i][1]));
   const total=seg.reduce((a,b)=>a+b,0); let remain=total*gp; const drawn:[number,number][]=[pts[0]];
   for(let i=0;i<seg.length;i++){if(remain>=seg[i]){drawn.push(pts[i+1]);remain-=seg[i];}else{const r=seg[i]?remain/seg[i]:0;drawn.push([pts[i][0]+(pts[i+1][0]-pts[i][0])*r,pts[i][1]+(pts[i+1][1]-pts[i][1])*r]);break;}}
   const tip=drawn[drawn.length-1]; const views=Math.round(8640*gp);
   return <>
   <div style={{position:'absolute',left:SAFE,width:W,top:575,zIndex:10}}>
    <Card lt={lt} delay={0}>
     <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',gap:20}}>
      <div>
       <div style={{display:'inline-block',background:'#DC2626',color:'#fff',borderRadius:999,padding:'10px 28px',fontWeight:900,fontSize:38,letterSpacing:2}}>ZERO VIEWS</div>
       <div style={{marginTop:14,fontWeight:800,fontSize:36,color:'#6B7280'}}>loop se pehle</div>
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
      <text x="828" y="462" textAnchor="end" fontFamily={FF} fontWeight="900" fontSize="34" fill="#16A34A">watch time ↑</text>
     </svg>
    </Card>
   </div>
   <Stamp lt={lt} delay={2.45} text="VIEWS BADHENGE 📈" color="#15803D" top={1500}/>
  </>;})()}

  {scene===4&&<>
   <div style={{position:'absolute',left:SAFE,width:W,top:700,zIndex:10,display:'flex',flexDirection:'column',gap:36}}>
    <Card lt={lt} delay={0} style={{display:'flex',alignItems:'center',gap:26,padding:'54px 38px'}}>
     <div style={{fontSize:92}}>❌</div><div><div style={{fontWeight:900,fontSize:52,color:'#111827'}}>Zabardasti loop</div><div style={{fontWeight:700,fontSize:40,color:'#6B7280'}}>viewer ko pata chal jata hai</div></div>
    </Card>
    <Card lt={lt} delay={1.15} style={{display:'flex',alignItems:'center',gap:26,padding:'54px 38px'}}>
     <div style={{fontSize:92}}>✅</div><div><div style={{fontWeight:900,fontSize:52,color:'#111827'}}>Natural baat</div><div style={{fontWeight:700,fontSize:40,color:'#6B7280'}}>end start se khud jud jaye</div></div>
    </Card>
   </div>
   <Stamp lt={lt} delay={2.0} text="NATURAL LAGE ✔️" color="#B45309" top={1460}/>
  </>}

  {scene===5&&<>
   <div style={{position:'absolute',left:SAFE,width:W,top:600,zIndex:10,display:'flex',flexDirection:'column',gap:28}}>
    <Card lt={lt} delay={0} style={{textAlign:'center'}}>
     <div style={{display:'flex',justifyContent:'center'}}><YT size={150}/></div>
     <div style={{marginTop:16,fontFamily:FB,fontSize:150,color:'#075985',lineHeight:1}}>⟳ ?</div>
     <div style={{fontWeight:900,fontSize:48,color:'#111827'}}>Tum apni Short loop karte ho?</div>
    </Card>
    <div style={{textAlign:'center',fontFamily:FB,fontSize:84,color:'#fff',opacity:cl((lt-.9)*3),transform:`scale(${pop((lt-.9)*2.4)})`,textShadow:'0 10px 30px rgba(0,0,0,.45)'}}>COMMENT MEIN BATAO 👇</div>
   </div>
   <div style={{position:'absolute',left:290,top:1400,width:500,height:120,background:'#DC2626',borderRadius:999,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:FB,fontSize:72,color:'#fff',letterSpacing:2,transform:`scale(${pop((lt-1.45)*2.4)*(lt>2.1&&lt<2.45?.9:1)})`,opacity:cl((lt-1.45)*3),boxShadow:'0 28px 60px rgba(0,0,0,.45)',zIndex:20}}>▶ SUBSCRIBE</div>
   <Cursor x={810-ease((lt-1.7)/.5)*130} y={1540-ease((lt-1.7)/.5)*60} op={cl((lt-1.65)*3)} click={lt>2.1&&lt<2.45}/>
  </>}
  <Caption/>
 </AbsoluteFill>;};
