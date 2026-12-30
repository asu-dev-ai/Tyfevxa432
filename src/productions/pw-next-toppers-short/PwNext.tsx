import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {WORDS, SENT_START, SENT_DUR, type Word} from './words';
import '../../fonts';
const FF='Inter, sans-serif'; const FB='"Bebas Neue", sans-serif';
const SAFE=56; const W=1080-SAFE*2;
const cl=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>1-Math.pow(1-cl(v),3);
const pop=(v:number)=>{const p=cl(v);return Math.max(.01,1+2.2*Math.pow(p-1,3)+1.2*Math.pow(p-1,2));};
const KEY=new Set(['353','90','offline','centers','employees','dar','physics','wallah','listed','3900','5000','crore','revenue','cash','next','toppers','funding','nahi','online','asli','khel','paise','student','wapas','aata','bhaari','cost','founders','free','marketing','expansion','zaroori','kharch','comment','batayen']);
const Caption:React.FC=()=>{const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const s=WORDS.reduce<number>((a,w)=>t>=w.start-.1&&t<=w.end+.4?w.sent:a,0);if(!s)return null;
 const ws=WORDS.filter(w=>w.sent===s);let cur=ws.findIndex(w=>t>=w.start&&t<w.end);if(cur<0)cur=Math.max(0,ws.filter(w=>t>=w.end).length-1);
 const chunk=Math.floor(cur/3)*3;const show=ws.slice(chunk,chunk+3);
 return <div style={{position:'absolute',left:SAFE,width:W,bottom:52,display:'flex',justifyContent:'center',zIndex:90}}><div style={{background:'rgba(8,8,14,.95)',borderRadius:999,padding:'15px 30px',fontSize:45,fontWeight:600,fontFamily:FF,color:'#fff',whiteSpace:'nowrap',boxShadow:'0 16px 40px rgba(0,0,0,.4)'}}>{show.map((w:Word,i:number)=>{const gi=chunk+i;const is=gi===cur;const sp=t>=w.start;const k=KEY.has(w.w.toLowerCase().replace(/[:!?.,]/g,''));return <span key={i} style={is?{background:'#fff',color:'#0B0F19',fontWeight:800,borderRadius:10,padding:'3px 10px',margin:'0 3px'}:{color:k&&sp?'#FFD60A':sp?'#fff':'rgba(255,255,255,.42)',fontWeight:k&&sp?800:600,margin:'0 3px'}}>{w.w}</span>;})}</div></div>;};
// Har scene background topic ke hisab se: location pins / paisa counters / online laptop / black interrupt / student flow / cost vs marketing / comment
const BG=[
 'linear-gradient(160deg,#042F2E,#0F766E 55%,#021A19)',
 'linear-gradient(180deg,#172554,#1D4ED8 55%,#050B24)',
 'linear-gradient(200deg,#3B0764,#7E22CE 55%,#16032B)',
 'linear-gradient(180deg,#09090B,#18181B 55%,#000000)',
 'linear-gradient(180deg,#500724,#9D174D 55%,#1C0210)',
 'linear-gradient(160deg,#431407,#C2410C 55%,#1C0701)',
 'radial-gradient(900px 900px at 50% 20%,#713F12 0%,#422006 55%,#170B01 100%)'];
const HEAD=[['353 CENTERS vs','90 EMPLOYEES?'],['PHYSICS WALLAH','LISTED COMPANY'],['NEXT TOPPERS','SIRF ONLINE'],['ASLI KHEL','PAISE KA NAHI!'],['10TH MEIN GAYA','WAPAS NAHI AATA'],['BHAARI COST vs','FREE MARKETING'],['OFFLINE EXPANSION','ZAROORI YA KHARCH?']];
const ACC=['#5EEAD4','#93C5FD','#E9D5FF','#FDE68A','#F9A8D4','#FDBA74','#FDE68A'];
const Card:React.FC<{lt:number;delay:number;children:React.ReactNode;style?:React.CSSProperties}>=({lt,delay,children,style})=>(
 <div style={{background:'#fff',borderRadius:40,padding:'34px 38px',boxSizing:'border-box',transform:`translateY(${(1-ease((lt-delay)*2.4))*90}px) scale(${pop((lt-delay)*2.2)})`,opacity:cl((lt-delay)*3),boxShadow:'0 30px 65px rgba(0,0,0,.45)',...style}}>{children}</div>);
const Stamp:React.FC<{lt:number;delay:number;text:string;color:string;top:number}>=({lt,delay,text,color,top})=>(
 <div style={{position:'absolute',left:90,width:900,top,background:color,borderRadius:36,padding:'26px 0',textAlign:'center',fontFamily:FB,fontSize:74,color:'#fff',transform:`scale(${pop((lt-delay)*2.4)}) rotate(-2deg)`,opacity:cl((lt-delay)*3),boxShadow:'0 30px 65px rgba(0,0,0,.45)',zIndex:20}}>{text}</div>);
const PW:React.FC<{size?:number}>=({size=110})=><Img src={staticFile('pw-next/pw.png')} style={{width:size,height:size,borderRadius:size*.22}}/>;
const NT:React.FC<{size?:number}>=({size=110})=><Img src={staticFile('pw-next/nt.png')} style={{width:size,height:size,borderRadius:size*.22}}/>;
const BgArt:React.FC<{scene:number}>=({scene})=>{
 if(scene===0)return <>{[0,1,2,3,4,5,6,7].map(i=><div key={i} style={{position:'absolute',left:70+(i%4)*250,top:520+Math.floor(i/4)*760,fontSize:110,color:'rgba(94,234,212,.35)'}}>📍</div>)}</>;
 if(scene===1)return <>{['₹','₹','₹','₹','₹','₹'].map((c,i)=><div key={i} style={{position:'absolute',left:80+(i%3)*340,top:520+Math.floor(i/3)*760,fontFamily:FB,fontSize:200,color:'rgba(147,197,253,.18)'}}>{c}</div>)}</>;
 if(scene===2)return <>{[0,1,2,3].map(i=><div key={i} style={{position:'absolute',left:70+(i%2)*500,top:520+Math.floor(i/2)*720,width:440,height:300,border:'14px solid rgba(233,213,255,.28)',borderRadius:36,transform:`rotate(${i%2?4:-4}deg)`}}/>)}</>;
 if(scene===3)return <>{[0,1,2].map(i=><div key={i} style={{position:'absolute',left:0,top:600+i*420,width:1080,height:4,background:'rgba(253,230,138,.25)'}}/>)}</>;
 if(scene===4)return <>{[0,1,2,3,4,5].map(i=><div key={i} style={{position:'absolute',left:70,top:440+i*230,width:600+(i%3)*130,height:36,borderRadius:18,background:'rgba(249,168,212,.16)'}}/>)}</>;
 if(scene===5)return <>{['₹','🔥','₹','📣','₹','🔥'].map((c,i)=><div key={i} style={{position:'absolute',left:80+(i%3)*340,top:520+Math.floor(i/3)*760,fontSize:130,opacity:.28}}>{c}</div>)}</>;
 return <>{[0,1,2,3,4,5].map(i=><div key={i} style={{position:'absolute',left:60+(i%3)*340,top:480+Math.floor(i/3)*760,width:250,height:150,borderRadius:70,background:'rgba(253,230,138,.14)'}}/>)}</>;
};
export const PwNext:React.FC=()=>{const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 let sent=1;SENT_START.forEach((s,i)=>{if(t>=s-.05)sent=i+1;});
 const scene=sent-1; const lt=t-SENT_START[sent-1];
 const fadeOut=scene===6?1-cl((t-(SENT_START[6]+SENT_DUR[6]+.15))/.65):1;
 return <AbsoluteFill style={{background:BG[scene],overflow:'hidden',fontFamily:FF,opacity:fadeOut}}>
  <BgArt scene={scene}/>
  <div style={{position:'absolute',top:60,left:SAFE,width:W,textAlign:'center',zIndex:5}}>
   <div style={{display:'inline-flex',alignItems:'center',gap:16,background:'rgba(0,0,0,.45)',borderRadius:999,padding:'12px 30px',transform:`scale(${pop(lt*2.4)})`}}>
    <PW size={56}/><span style={{color:'#fff',fontWeight:900,fontSize:30,letterSpacing:2}}>PW vs NEXT TOPPERS</span><NT size={56}/>
   </div>
   <div style={{marginTop:22,fontFamily:FB,fontSize:104,lineHeight:.95,color:'#fff',textShadow:'0 10px 30px rgba(0,0,0,.45)',transform:`translateY(${(1-ease(lt*2.2))*50}px)`,opacity:ease(lt*2.6)}}>{HEAD[scene][0]}</div>
   <div style={{fontFamily:FB,fontSize:92,lineHeight:.95,color:ACC[scene],textShadow:'0 10px 30px rgba(0,0,0,.45)',transform:`translateY(${(1-ease(lt*2.2-.25))*50}px)`,opacity:ease(lt*2.6-.3)}}>{HEAD[scene][1]}</div>
  </div>

  {scene===0&&<>
   <div style={{position:'absolute',left:SAFE,width:W,top:560,zIndex:10,display:'flex',gap:26,alignItems:'stretch'}}>
    <div style={{flex:1,transform:`translateX(${(1-ease(lt*2.2))*-120}px)`,opacity:cl(lt*3)}}>
     <div style={{background:'#fff',borderRadius:36,padding:'34px 24px',textAlign:'center',boxShadow:'0 30px 65px rgba(0,0,0,.45)',height:560,boxSizing:'border-box'}}>
      <PW size={150}/>
      <div style={{fontFamily:FB,fontSize:170,color:'#0F766E',lineHeight:1}}>{Math.round(353*ease(lt/1.4))}</div>
      <div style={{fontWeight:900,fontSize:44,color:'#111827'}}>OFFLINE CENTERS 📍</div>
     </div>
    </div>
    <div style={{alignSelf:'center',fontFamily:FB,fontSize:84,color:'#FFD60A',transform:`scale(${pop((lt-.8)*2.6)})`,opacity:cl((lt-.8)*3),textShadow:'0 10px 30px rgba(0,0,0,.5)'}}>VS</div>
    <div style={{flex:1,transform:`translateX(${(1-ease((lt-.4)*2.2))*120}px)`,opacity:cl((lt-.4)*3)}}>
     <div style={{background:'#111827',borderRadius:36,padding:'34px 24px',textAlign:'center',boxShadow:'0 30px 65px rgba(0,0,0,.45)',height:560,boxSizing:'border-box'}}>
      <NT size={150}/>
      <div style={{fontFamily:FB,fontSize:170,color:'#FFD60A',lineHeight:1}}>{Math.round(90*ease((lt-.4)/1.4))}</div>
      <div style={{fontWeight:900,fontSize:44,color:'#fff'}}>EMPLOYEES 👥</div>
     </div>
    </div>
   </div>
   <div style={{position:'absolute',left:0,width:1080,top:1210,textAlign:'center',fontSize:150,opacity:cl((lt-2.2)*3),transform:`scale(${pop((lt-2.2)*2.6)})`}}>😨</div>
   <Stamp lt={lt} delay={3.0} text="BADI COMPANY KYUN DAR RAHI HAI?" color="#0F766E" top={1430}/>
  </>}

  {scene===1&&(()=>{
   const gp=ease((lt-.5)/2.0);
   const pts:[number,number][]=[[70,392],[250,392],[390,350],[520,285],[650,195],[800,72]];
   const seg=pts.slice(1).map((p,i)=>Math.hypot(p[0]-pts[i][0],p[1]-pts[i][1]));
   const total=seg.reduce((a,b)=>a+b,0); let remain=total*gp; const drawn:[number,number][]=[pts[0]];
   for(let i=0;i<seg.length;i++){if(remain>=seg[i]){drawn.push(pts[i+1]);remain-=seg[i];}else{const r=seg[i]?remain/seg[i]:0;drawn.push([pts[i][0]+(pts[i+1][0]-pts[i][0])*r,pts[i][1]+(pts[i+1][1]-pts[i][1])*r]);break;}}
   const tip=drawn[drawn.length-1];
   return <>
   <div style={{position:'absolute',left:SAFE,width:W,top:555,zIndex:10}}>
    <Card lt={lt} delay={0}>
     <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',gap:20}}>
      <div>
       <div style={{display:'flex',alignItems:'center',gap:14}}><PW size={84}/><div style={{display:'inline-block',background:'#DC2626',color:'#fff',borderRadius:999,padding:'10px 26px',fontWeight:900,fontSize:36,letterSpacing:2}}>ZERO</div></div>
       <div style={{marginTop:14,fontWeight:800,fontSize:34,color:'#6B7280'}}>revenue / cash</div>
      </div>
      <div style={{textAlign:'right'}}>
       <div style={{fontFamily:FB,fontSize:104,lineHeight:.95,color:'#1D4ED8'}}>₹{Math.round(3900*gp).toLocaleString('en-IN')} Cr</div>
       <div style={{fontWeight:900,fontSize:36,color:'#374151',letterSpacing:2}}>REVENUE ↑</div>
       <div style={{fontFamily:FB,fontSize:84,lineHeight:1,color:'#16A34A',marginTop:8}}>₹{Math.round(5000*gp).toLocaleString('en-IN')} Cr CASH</div>
      </div>
     </div>
     <svg width="880" height="450" viewBox="0 0 880 450" style={{marginTop:14,display:'block'}}>
      {[392,300,205,110].map(y=><line key={y} x1="50" y1={y} x2="830" y2={y} stroke="#E5E7EB" strokeWidth="4"/>)}
      <line x1="50" y1="30" x2="50" y2="420" stroke="#D1D5DB" strokeWidth="6"/>
      <line x1="50" y1="420" x2="830" y2="420" stroke="#D1D5DB" strokeWidth="6"/>
      <polygon points={`${drawn.map(p=>p.join(',')).join(' ')} ${tip[0]},420 70,420`} fill="rgba(29,78,216,.16)"/>
      <polyline points={drawn.map(p=>p.join(',')).join(' ')} fill="none" stroke="#1D4ED8" strokeWidth="17" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx="70" cy="392" r="17" fill="#DC2626" stroke="#fff" strokeWidth="6"/>
      <circle cx={tip[0]} cy={tip[1]} r="25" fill="#1D4ED8" stroke="#fff" strokeWidth="7"/>
      <text x="52" y="448" fontFamily={FF} fontWeight="900" fontSize="32" fill="#DC2626">0</text>
      <text x="828" y="448" textAnchor="end" fontFamily={FF} fontWeight="900" fontSize="32" fill="#1D4ED8">paisa ↑</text>
     </svg>
    </Card>
   </div>
   <Stamp lt={lt} delay={2.7} text="LISTED COMPANY 📈" color="#1E40AF" top={1500}/>
  </>;})()}

  {scene===2&&<>
   <div style={{position:'absolute',left:SAFE,width:W,top:560,zIndex:10}}>
    <Card lt={lt} delay={0} style={{textAlign:'center'}}>
     <div style={{display:'flex',justifyContent:'center',alignItems:'center',gap:24}}><NT size={150}/><div style={{textAlign:'left'}}><div style={{fontFamily:FB,fontSize:92,color:'#6D28D9',lineHeight:.95}}>NEXT<br/>TOPPERS</div></div></div>
     <div style={{marginTop:30,display:'flex',justifyContent:'center',gap:22}}>
      <div style={{background:'#DC2626',color:'#fff',borderRadius:28,padding:'22px 34px',fontFamily:FB,fontSize:84,transform:`scale(${pop((lt-.7)*2.6)}) rotate(-3deg)`,opacity:cl((lt-.7)*3)}}>₹0 FUNDING ❌</div>
     </div>
     <div style={{marginTop:34,fontFamily:FB,fontSize:110,color:'#111827',lineHeight:1}}>90 EMPLOYEES</div>
     <div style={{marginTop:16,fontWeight:900,fontSize:52,color:'#6D28D9'}}>₹50–100 Cr revenue</div>
     <div style={{marginTop:28,fontSize:120}}>💻</div>
     <div style={{fontWeight:900,fontSize:48,color:'#111827'}}>building nahi, sirf online ✔️</div>
    </Card>
   </div>
   <Stamp lt={lt} delay={3.4} text="BINA FUNDING, SIRF ONLINE 💻" color="#6D28D9" top={1520}/>
  </>}

  {scene===3&&<>
   <div style={{position:'absolute',left:SAFE,width:W,top:640,zIndex:10,textAlign:'center',transform:`scale(${pop(lt*2.0)})`,opacity:cl(lt*3)}}>
    <div style={{fontSize:190}}>⚠️</div>
    <div style={{fontFamily:FB,fontSize:150,color:'#fff',lineHeight:.95,textShadow:'0 12px 36px rgba(0,0,0,.6)'}}>LEKIN ASLI<br/>KHEL</div>
    <div style={{fontFamily:FB,fontSize:130,color:'#FFD60A',lineHeight:.95}}>PAISE KA<br/>NAHI HAI!</div>
   </div>
   <Stamp lt={lt} delay={1.2} text="ASLI BAAT AAGE HAI 👇" color="#B45309" top={1520}/>
  </>}

  {scene===4&&<>
   <div style={{position:'absolute',left:SAFE,width:W,top:580,zIndex:10,display:'flex',flexDirection:'column',gap:26}}>
    <Card lt={lt} delay={0} style={{textAlign:'center'}}>
     <div style={{display:'flex',justifyContent:'center',alignItems:'center',gap:18,flexWrap:'wrap'}}>
      {['9th','→','10th','→'].map((c,i)=><div key={i} style={{fontFamily:FB,fontSize:i%2?80:110,color:i%2?'#9D174D':'#111827',background:i%2?'transparent':'#FCE7F3',borderRadius:28,padding:i%2?'0':'14px 36px',transform:`scale(${pop((lt-.2-i*.4)*2.6)})`,opacity:cl((lt-.2-i*.4)*3)}}>{c}</div>)}
      <div style={{fontSize:100,transform:`scale(${pop((lt-1.9)*2.6)})`,opacity:cl((lt-1.9)*3)}}>💥</div>
     </div>
     <div style={{marginTop:26,fontWeight:900,fontSize:50,color:'#111827'}}>student doosre ke paas gaya 🎒</div>
    </Card>
    <Card lt={lt} delay={2.5} style={{textAlign:'center',background:'#E5E7EB'}}>
     <div style={{display:'flex',justifyContent:'center',gap:22}}>
      {['11th','12th'].map(c=><div key={c} style={{fontFamily:FB,fontSize:100,color:'#6B7280',background:'#fff',borderRadius:28,padding:'14px 36px',textDecoration:'line-through'}}>{c}</div>)}
     </div>
     <div style={{marginTop:20,fontWeight:900,fontSize:48,color:'#374151'}}>JEE · NEET batch</div>
     <div style={{marginTop:14,display:'inline-block',background:'#DC2626',color:'#fff',borderRadius:999,padding:'12px 34px',fontWeight:900,fontSize:50}}>WAPAS NAHI AATA ❌</div>
    </Card>
   </div>
   <Stamp lt={lt} delay={4.6} text="9th-10th HI ASLI MOAT HAI 🎒" color="#BE185D" top={1520}/>
  </>}

  {scene===5&&<>
   <div style={{position:'absolute',left:SAFE,width:W,top:560,zIndex:10,display:'flex',gap:26,alignItems:'stretch'}}>
    <div style={{flex:1,transform:`translateX(${(1-ease(lt*2.2))*-120}px)`,opacity:cl(lt*3)}}>
     <div style={{background:'#fff',borderRadius:36,padding:'32px 22px',textAlign:'center',boxShadow:'0 30px 65px rgba(0,0,0,.45)',height:700,boxSizing:'border-box'}}>
      <PW size={140}/>
      <div style={{fontFamily:FB,fontSize:120,color:'#C2410C',lineHeight:1}}>353</div>
      <div style={{fontWeight:900,fontSize:42,color:'#111827'}}>CENTERS</div>
      <div style={{fontSize:110,marginTop:16}}>🔥</div>
      <div style={{fontWeight:900,fontSize:44,color:'#DC2626'}}>BHAARI COST ₹</div>
     </div>
    </div>
    <div style={{flex:1,transform:`translateX(${(1-ease((lt-.6)*2.2))*120}px)`,opacity:cl((lt-.6)*3)}}>
     <div style={{background:'#111827',borderRadius:36,padding:'32px 22px',textAlign:'center',boxShadow:'0 30px 65px rgba(0,0,0,.45)',height:700,boxSizing:'border-box'}}>
      <NT size={140}/>
      <div style={{fontFamily:FB,fontSize:100,color:'#FFD60A',lineHeight:1}}>FOUNDERS</div>
      <div style={{fontSize:110,marginTop:20}}>📣</div>
      <div style={{fontWeight:900,fontSize:44,color:'#fff'}}>FREE MARKETING</div>
      <div style={{fontWeight:900,fontSize:40,color:'#86EFAC',marginTop:10}}>₹0 kharch ✔️</div>
     </div>
    </div>
   </div>
   <Stamp lt={lt} delay={3.6} text="COST vs FREE MARKETING 📣" color="#9A3412" top={1430}/>
  </>}

  {scene===6&&<>
   <div style={{position:'absolute',left:SAFE,width:W,top:600,zIndex:10,display:'flex',flexDirection:'column',gap:28}}>
    <Card lt={lt} delay={0} style={{textAlign:'center'}}>
     <div style={{display:'flex',justifyContent:'center',gap:26,alignItems:'center'}}>
      <PW size={130}/><div style={{fontFamily:FB,fontSize:80,color:'#B45309'}}>YA</div><NT size={130}/>
     </div>
     <div style={{marginTop:20,fontFamily:FB,fontSize:140,color:'#B45309',lineHeight:1}}>?</div>
     <div style={{fontWeight:900,fontSize:50,color:'#111827'}}>Offline expansion zaroori hai<br/>ya sirf kharch?</div>
    </Card>
    <div style={{textAlign:'center',fontFamily:FB,fontSize:84,color:'#fff',opacity:cl((lt-1.6)*3),transform:`scale(${pop((lt-1.6)*2.4)})`,textShadow:'0 10px 30px rgba(0,0,0,.45)'}}>COMMENT MEIN BATAYEN 👇</div>
   </div>
   <div style={{position:'absolute',left:290,top:1420,width:500,height:120,background:'#DC2626',borderRadius:999,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:FB,fontSize:72,color:'#fff',letterSpacing:2,transform:`scale(${pop((lt-2.2)*2.4)})`,opacity:cl((lt-2.2)*3),boxShadow:'0 28px 60px rgba(0,0,0,.45)',zIndex:20}}>▶ SUBSCRIBE</div>
  </>}
  <Caption/>
 </AbsoluteFill>;};
