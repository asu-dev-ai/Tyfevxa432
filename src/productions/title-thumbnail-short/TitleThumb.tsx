import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {WORDS, SENT_START, SENT_DUR, type Word} from './words';
import '../../fonts';
const FF='Inter, sans-serif'; const FB='"Bebas Neue", sans-serif';
const SAFE=56; const W=1080-SAFE*2;
const cl=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>1-Math.pow(1-cl(v),3);
const pop=(v:number)=>{const p=cl(v);return Math.max(.01,1+2.2*Math.pow(p-1,3)+1.2*Math.pow(p-1,2));};
const KEY=new Set(['title','thumbnail','galat','order','views','rok','pehle','viewer','dekhta','teen','chaar','words','bada','sawaal','jawab','repeat','dono','match','click','badhega','badhenge','comment','batao']);
const Caption:React.FC=()=>{const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const s=WORDS.reduce<number>((a,w)=>t>=w.start-.1&&t<=w.end+.4?w.sent:a,0);if(!s)return null;
 const ws=WORDS.filter(w=>w.sent===s);let cur=ws.findIndex(w=>t>=w.start&&t<w.end);if(cur<0)cur=Math.max(0,ws.filter(w=>t>=w.end).length-1);
 const chunk=Math.floor(cur/3)*3;const show=ws.slice(chunk,chunk+3);
 return <div style={{position:'absolute',left:SAFE,width:W,bottom:52,display:'flex',justifyContent:'center',zIndex:90}}><div style={{background:'rgba(8,8,14,.95)',borderRadius:999,padding:'15px 30px',fontSize:45,fontWeight:600,fontFamily:FF,color:'#fff',whiteSpace:'nowrap',boxShadow:'0 16px 40px rgba(0,0,0,.4)'}}>{show.map((w:Word,i:number)=>{const gi=chunk+i;const is=gi===cur;const sp=t>=w.start;const k=KEY.has(w.w.toLowerCase().replace(/[:!?.,]/g,''));return <span key={i} style={is?{background:'#fff',color:'#0B0F19',fontWeight:800,borderRadius:10,padding:'3px 10px',margin:'0 3px'}:{color:k&&sp?'#FFD60A':sp?'#fff':'rgba(255,255,255,.42)',fontWeight:k&&sp?800:600,margin:'0 3px'}}>{w.w}</span>;})}</div></div>;};
// Har scene background topic ke hisab se: title bars / thumbnail frames / word blocks / jawab lines / analytics grid / comment bubbles
const BG=[
 'linear-gradient(160deg,#3B0764,#7E22CE 55%,#16032B)',
 'radial-gradient(900px 900px at 50% 42%,#9A3412 0%,#431407 55%,#170701 100%)',
 'linear-gradient(200deg,#082F49,#0369A1 55%,#02131F)',
 'linear-gradient(180deg,#500724,#9D174D 55%,#1C0210)',
 'linear-gradient(180deg,#052E16,#166534 55%,#02120A)',
 'radial-gradient(900px 900px at 50% 20%,#713F12 0%,#422006 55%,#170B01 100%)'];
const HEAD=[['TITLE PEHLE YA','THUMBNAIL?'],['PEHLE THUMBNAIL','SOCHO!'],['SIRF 3-4 WORDS','BADA SAWAAL'],['TITLE JAWAB DE','REPEAT NA KARE'],['DONO MATCH TO','CLICK BADHEGA'],['TUM PEHLE KYA','BANATE HO?']];
const ACC=['#E9D5FF','#FDBA74','#7DD3FC','#F9A8D4','#86EFAC','#FDE68A'];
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
 if(scene===0)return <>{[0,1,2,3,4].map(i=><div key={i} style={{position:'absolute',left:i%2?560:60,top:460+i*300,width:460,height:64,borderRadius:32,background:'rgba(255,255,255,.10)'}}/>)}</>;
 if(scene===1)return <>{[0,1,2,3].map(i=><div key={i} style={{position:'absolute',left:70+(i%2)*500,top:520+Math.floor(i/2)*720,width:440,height:300,border:'14px solid rgba(253,186,116,.30)',borderRadius:36,transform:`rotate(${i%2?4:-4}deg)`}}/>)}</>;
 if(scene===2)return <>{['3','4','?','!','A','B'].map((c,i)=><div key={i} style={{position:'absolute',left:80+(i%3)*340,top:520+Math.floor(i/3)*760,fontFamily:FB,fontSize:190,color:'rgba(125,211,252,.18)'}}>{c}</div>)}</>;
 if(scene===3)return <>{[0,1,2,3,4,5].map(i=><div key={i} style={{position:'absolute',left:70,top:440+i*230,width:600+(i%3)*130,height:36,borderRadius:18,background:'rgba(249,168,212,.16)'}}/>)}</>;
 if(scene===4)return <>{[0,1,2,3,4,5,6].map(i=><div key={i} style={{position:'absolute',left:0,top:340+i*210,width:1080,height:3,background:'rgba(134,239,172,.16)'}}/>)}{[0,1,2,3].map(i=><div key={'v'+i} style={{position:'absolute',left:150+i*260,top:0,width:3,height:1920,background:'rgba(134,239,172,.10)'}}/>)}</>;
 return <>{[0,1,2,3,4,5].map(i=><div key={i} style={{position:'absolute',left:60+(i%3)*340,top:480+Math.floor(i/3)*760,width:250,height:150,borderRadius:70,background:'rgba(253,230,138,.14)'}}/>)}</>;
};
export const TitleThumb:React.FC=()=>{const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 let sent=1;SENT_START.forEach((s,i)=>{if(t>=s-.05)sent=i+1;});
 const scene=sent-1; const lt=t-SENT_START[sent-1];
 const fadeOut=scene===5?1-cl((t-(SENT_START[5]+SENT_DUR[5]+.15))/.65):1;
 return <AbsoluteFill style={{background:BG[scene],overflow:'hidden',fontFamily:FF,opacity:fadeOut}}>
  <BgArt scene={scene} t={t}/>
  <div style={{position:'absolute',top:60,left:SAFE,width:W,textAlign:'center',zIndex:5}}>
   <div style={{display:'inline-flex',alignItems:'center',gap:16,background:'rgba(0,0,0,.45)',borderRadius:999,padding:'12px 30px',transform:`scale(${pop(lt*2.4)})`}}>
    <YT size={60}/><span style={{color:'#fff',fontWeight:900,fontSize:30,letterSpacing:2}}>TITLE vs THUMBNAIL</span>
   </div>
   <div style={{marginTop:22,fontFamily:FB,fontSize:112,lineHeight:.95,color:'#fff',textShadow:'0 10px 30px rgba(0,0,0,.45)',transform:`translateY(${(1-ease(lt*2.2))*50}px)`,opacity:ease(lt*2.6)}}>{HEAD[scene][0]}</div>
   <div style={{fontFamily:FB,fontSize:96,lineHeight:.95,color:ACC[scene],textShadow:'0 10px 30px rgba(0,0,0,.45)',transform:`translateY(${(1-ease(lt*2.2-.25))*50}px)`,opacity:ease(lt*2.6-.3)}}>{HEAD[scene][1]}</div>
  </div>

  {scene===0&&<>
   <div style={{position:'absolute',left:SAFE,width:W,top:500,zIndex:10,transform:`translateY(${(1-ease(lt*2.4))*70}px) scale(${pop(lt*2.2)})`,opacity:cl(lt*3)}}>
    <div style={{background:'#fff',borderRadius:40,padding:'26px 30px 30px',boxShadow:'0 30px 65px rgba(0,0,0,.5)',boxSizing:'border-box'}}>
     <div style={{display:'flex',alignItems:'center',gap:16,marginBottom:16}}>
      <YT size={64}/>
      <span style={{fontWeight:900,fontSize:38,color:'#111827',letterSpacing:2}}>VIEWER KA COMMENT 👇</span>
     </div>
     <Img src={staticFile('title-thumbnail/comment.png')} style={{width:'100%',borderRadius:24,display:'block'}}/>
     <div style={{marginTop:20,background:'#FFD60A',borderRadius:24,padding:'18px 10px',textAlign:'center',fontWeight:900,fontSize:56,color:'#111827'}}>“Title pehle ya thumbail?”</div>
    </div>
   </div>
   <div style={{position:'absolute',left:SAFE,width:W,top:1230,zIndex:10,display:'flex',gap:26,alignItems:'stretch'}}>
    <div style={{flex:1,transform:`translateX(${(1-ease((lt-1.5)*2.2))*-120}px)`,opacity:cl((lt-1.5)*3)}}>
     <div style={{background:'#fff',borderRadius:36,padding:'28px 24px',textAlign:'center',boxShadow:'0 30px 65px rgba(0,0,0,.45)',height:300,boxSizing:'border-box'}}>
      <div style={{fontSize:72}}>📝</div>
      <div style={{fontFamily:FB,fontSize:80,color:'#6D28D9',lineHeight:1}}>TITLE</div>
     </div>
    </div>
    <div style={{alignSelf:'center',fontFamily:FB,fontSize:84,color:'#FFD60A',transform:`scale(${pop((lt-1.9)*2.6)})`,opacity:cl((lt-1.9)*3),textShadow:'0 10px 30px rgba(0,0,0,.5)'}}>VS</div>
    <div style={{flex:1,transform:`translateX(${(1-ease((lt-1.7)*2.2))*120}px)`,opacity:cl((lt-1.7)*3)}}>
     <div style={{background:'#111827',borderRadius:36,padding:20,boxShadow:'0 30px 65px rgba(0,0,0,.45)',height:300,boxSizing:'border-box'}}>
      <div style={{background:'#DC2626',borderRadius:28,height:'100%',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:10}}>
       <YT size={110}/>
       <div style={{fontFamily:FB,fontSize:64,color:'#fff',lineHeight:.95,textAlign:'center'}}>THUMBNAIL</div>
      </div>
     </div>
    </div>
   </div>
   <Stamp lt={lt} delay={2.55} text="GALAT ORDER = VIEWS RUKTE! 🛑" color="#6D28D9" top={1600}/>
  </>}

  {scene===1&&<>
   <div style={{position:'absolute',left:150,width:780,top:590,zIndex:10,transform:`scale(${pop(lt*2.0)})`,opacity:cl(lt*3)}}>
    <div style={{background:'#111827',borderRadius:52,padding:28,boxShadow:'0 34px 70px rgba(0,0,0,.55)'}}>
     <div style={{background:'linear-gradient(160deg,#F97316,#DC2626)',borderRadius:40,height:700,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:24}}>
      <YT size={190}/>
      <div style={{fontFamily:FB,fontSize:130,color:'#fff',lineHeight:.95,textAlign:'center'}}>PEHLE<br/>YE!</div>
     </div>
    </div>
   </div>
   <div style={{position:'absolute',left:0,width:1080,top:1400,textAlign:'center',fontSize:110,opacity:cl((lt-1.4)*3),transform:`scale(${pop((lt-1.4)*2.6)})`}}>👀</div>
   <Stamp lt={lt} delay={2.15} text="VIEWER PEHLE YE DEKHTA HAI 👀" color="#C2410C" top={1540}/>
  </>}

  {scene===2&&<>
   <div style={{position:'absolute',left:SAFE,width:W,top:640,zIndex:10}}>
    <Card lt={lt} delay={0} style={{textAlign:'center',padding:'64px 38px'}}>
     <div style={{display:'flex',justifyContent:'center',gap:22,flexWrap:'wrap'}}>
      {['VIEWS','RUK','GAYE?'].map((w,i)=><div key={w} style={{background:i===2?'#DC2626':'#0369A1',color:'#fff',borderRadius:28,padding:'26px 38px',fontFamily:FB,fontSize:96,transform:`scale(${pop((lt-.25-i*.45)*2.6)})`,opacity:cl((lt-.25-i*.45)*3)}}>{w}</div>)}
     </div>
     <div style={{marginTop:44,display:'flex',justifyContent:'center'}}><YT size={150}/></div>
     <div style={{marginTop:20,fontWeight:900,fontSize:48,color:'#111827'}}>bada sawaal, kam words</div>
    </Card>
   </div>
   <Stamp lt={lt} delay={2.15} text="3-4 WORDS BAS! ✔️" color="#0369A1" top={1460}/>
  </>}

  {scene===3&&<>
   <div style={{position:'absolute',left:SAFE,width:W,top:600,zIndex:10,display:'flex',flexDirection:'column',gap:28}}>
    <Card lt={lt} delay={0}>
     <div style={{fontWeight:900,fontSize:36,color:'#DB2777',letterSpacing:2}}>THUMBNAIL SAWAAL</div>
     <div style={{marginTop:12,fontWeight:900,fontSize:60,color:'#111827'}}>“VIEWS RUK GAYE?”</div>
    </Card>
    <div style={{textAlign:'center',fontSize:96,color:'#F9A8D4',transform:`scale(${pop((lt-1.0)*2.6)})`,opacity:cl((lt-1.0)*3)}}>↓</div>
    <Card lt={lt} delay={1.35}>
     <div style={{fontWeight:900,fontSize:36,color:'#DB2777',letterSpacing:2}}>TITLE JAWAB</div>
     <div style={{marginTop:12,fontWeight:900,fontSize:56,color:'#111827'}}>“Ye 1 Galti Fix Karo”</div>
     <div style={{marginTop:14,display:'inline-block',background:'#FCE7F3',color:'#9D174D',borderRadius:999,padding:'8px 26px',fontWeight:900,fontSize:36}}>repeat nahi ❌</div>
    </Card>
   </div>
   <Stamp lt={lt} delay={2.15} text="TITLE REPEAT NA KARE ✔️" color="#BE185D" top={1500}/>
  </>}

  {scene===4&&(()=>{
   const gp=ease((lt-.45)/1.9);
   const pts:[number,number][]=[[70,392],[250,392],[390,360],[520,300],[650,205],[800,78]];
   const seg=pts.slice(1).map((p,i)=>Math.hypot(p[0]-pts[i][0],p[1]-pts[i][1]));
   const total=seg.reduce((a,b)=>a+b,0); let remain=total*gp; const drawn:[number,number][]=[pts[0]];
   for(let i=0;i<seg.length;i++){if(remain>=seg[i]){drawn.push(pts[i+1]);remain-=seg[i];}else{const r=seg[i]?remain/seg[i]:0;drawn.push([pts[i][0]+(pts[i+1][0]-pts[i][0])*r,pts[i][1]+(pts[i+1][1]-pts[i][1])*r]);break;}}
   const tip=drawn[drawn.length-1]; const views=Math.round(12480*gp);
   return <>
   <div style={{position:'absolute',left:SAFE,width:W,top:575,zIndex:10}}>
    <Card lt={lt} delay={0}>
     <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',gap:20}}>
      <div>
       <div style={{display:'inline-block',background:'#DC2626',color:'#fff',borderRadius:999,padding:'10px 28px',fontWeight:900,fontSize:38,letterSpacing:2}}>ZERO VIEWS</div>
       <div style={{marginTop:14,fontWeight:800,fontSize:36,color:'#6B7280'}}>match se pehle</div>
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
      <text x="828" y="462" textAnchor="end" fontFamily={FF} fontWeight="900" fontSize="34" fill="#16A34A">click ↑</text>
     </svg>
    </Card>
   </div>
   <Stamp lt={lt} delay={2.05} text="VIEWS BADHENGE 📈" color="#15803D" top={1500}/>
  </>;})()}

  {scene===5&&<>
   <div style={{position:'absolute',left:SAFE,width:W,top:600,zIndex:10,display:'flex',flexDirection:'column',gap:28}}>
    <Card lt={lt} delay={0} style={{textAlign:'center'}}>
     <div style={{display:'flex',justifyContent:'center',gap:26,alignItems:'center'}}>
      <div style={{fontFamily:FB,fontSize:84,color:'#6D28D9'}}>TITLE</div>
      <div style={{fontFamily:FB,fontSize:72,color:'#B45309'}}>YA</div>
      <YT size={140}/>
     </div>
     <div style={{marginTop:20,fontFamily:FB,fontSize:150,color:'#B45309',lineHeight:1}}>?</div>
     <div style={{fontWeight:900,fontSize:48,color:'#111827'}}>Tum pehle kya banate ho?</div>
    </Card>
    <div style={{textAlign:'center',fontFamily:FB,fontSize:84,color:'#fff',opacity:cl((lt-.9)*3),transform:`scale(${pop((lt-.9)*2.4)})`,textShadow:'0 10px 30px rgba(0,0,0,.45)'}}>COMMENT MEIN BATAO 👇</div>
   </div>
   <div style={{position:'absolute',left:290,top:1400,width:500,height:120,background:'#DC2626',borderRadius:999,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:FB,fontSize:72,color:'#fff',letterSpacing:2,transform:`scale(${pop((lt-1.35)*2.4)*(lt>1.95&&lt<2.3?.9:1)})`,opacity:cl((lt-1.35)*3),boxShadow:'0 28px 60px rgba(0,0,0,.45)',zIndex:20}}>▶ SUBSCRIBE</div>
   <Cursor x={810-ease((lt-1.6)/.5)*130} y={1540-ease((lt-1.6)/.5)*60} op={cl((lt-1.55)*3)} click={lt>1.95&&lt<2.3}/>
  </>}
  <Caption/>
 </AbsoluteFill>;};
