import React from 'react';
import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

// Scene starts = VO line starts (fast pace, frames change with VO)
const STARTS=[0,197,382,554,709,874,1038,1197,1352,1534,1800];
const LINES=[
 'Shadow Monarch Jin-Woo ne duniya bacha li thi.',
 'Lekin beta Su-Ho aam zindagi jee raha tha.',
 'Uski power band thi, sach yaad nahi tha.',
 'Phir gates dobara khul gaye.',
 'Tab system ne Su-Ho ko chun liya.',
 'Shadow soldiers phir se jaag uthe.',
 'Monarchs jung ke liye wapas aa gaye.',
 'Har level par taakat badhti gayi.',
 'Dushman pehle se zyada khatarnak tha.',
 'Kya Su-Ho naya Shadow Monarch banega?',
];
const LABELS=['SUNG JIN-WOO — SHADOW MONARCH','SUNG SU-HO — AAM ZINDAGI','POWER BAND — SACH CHHUPA','GATES DOBARA KHULE','SYSTEM — PLAYER CHOSEN','SHADOW SOLDIERS — ARISE','MONARCHS — JUNG WAPAS','LEVEL UP — TAAKAT BADHI','DUSHMAN — KHATARNAK','NAYA SHADOW MONARCH?'];
const COLORS=['#a78bfa','#7dd3fc','#fbbf24','#38bdf8','#ffd34d','#818cf8','#fb7185','#34d399','#f97316','#c084fc'];
const POS=['50% 45%','50% 30%','50% 40%','50% 45%','35% 40%','50% 45%','50% 50%','50% 35%','50% 30%','50% 40%'];
const KEYS=new Set(['Shadow','Monarch','Jin-Woo','Su-Ho','power','gates','system','soldiers','Monarchs','jung','level','taakat','khatarnak']);
const clamp={extrapolateLeft:'clamp' as const,extrapolateRight:'clamp' as const};

const SpeedLines:React.FC<{i:number}>=({i})=>{
 const f=useCurrentFrame(); const local=f-STARTS[i];
 const lines=Array.from({length:46},(_,k)=>{
  const ang=(k/46)*Math.PI*2+((k*37)%10)/40;
  const r0=480+((k*131+f*26)%300); const len=150+((k*71)%210);
  return <line key={k} x1={960+Math.cos(ang)*r0} y1={500+Math.sin(ang)*r0*0.6} x2={960+Math.cos(ang)*(r0+len)} y2={500+Math.sin(ang)*(r0+len)*0.6} stroke={COLORS[i]} strokeWidth={k%5===0?5:2.5} opacity={0.12+0.42*Math.abs(Math.sin((f+k*17)/8))}/>;
 });
 return <svg width={1920} height={1080} style={{position:'absolute',inset:0,opacity:interpolate(local,[0,18,150],[0,0.9,0.5],clamp)}}>{lines}</svg>;
};

const Particles:React.FC<{i:number}>=({i})=>{
 const f=useCurrentFrame();
 return <AbsoluteFill>{Array.from({length:36},(_,k)=>{
  const x=((k*173+i*97)%1920)+Math.sin((f+k*40)/36)*34;
  const y=1080-(((k*211+i*61)+f*(1.4+(k%5)*0.35))%1180);
  const r=2+(k%4);
  return <div key={k} style={{position:'absolute',left:x,top:y,width:r*2,height:r*2,borderRadius:'50%',background:COLORS[i],opacity:0.3+0.6*Math.abs(Math.sin((f+k*23)/24)),boxShadow:`0 0 ${r*7}px ${COLORS[i]}`}}/>;
 })}</AbsoluteFill>;
};

const Scene:React.FC<{i:number}>=({i})=>{
 const f=useCurrentFrame(); const {fps}=useVideoConfig();
 const start=STARTS[i], end=STARTS[i+1], local=f-start, dur=end-start;
 if(local<-24||local>dur+24) return null;
 const p=Math.max(0,Math.min(1,local/dur));
 const fadeIn=i===0?interpolate(local,[0,14],[0,1],clamp):interpolate(local,[-5,10],[0,1],clamp);
 const zoom=1.06+p*0.16;
 const panX=(p-0.5)*(i%2?64:-64), panY=(p-0.5)*(i%2?-26:26);
 const shake=(i===3||i===6||i===8)?interpolate(local,[0,7,34],[0,13,0],clamp):0;
 const flash=i>0?interpolate(local,[0,3,14],[0.75,0.4,0],clamp):0;
 const chip=spring({frame:local-8,fps,config:{damping:13,stiffness:160}});
 return <AbsoluteFill style={{opacity:fadeIn,overflow:'hidden',background:'#050208'}}>
  <Img src={staticFile(`solo-ragnarok-v2/p${i+1}.jpg`)} style={{width:'100%',height:'100%',objectFit:'cover',objectPosition:POS[i],transform:`scale(${zoom}) translate(${panX+Math.sin(local*2.4)*shake}px,${panY+Math.cos(local*3.1)*shake*0.7}px)`}}/>
  <AbsoluteFill style={{background:'linear-gradient(180deg,rgba(0,0,0,0.42),transparent 30%,transparent 58%,rgba(0,0,0,0.72))'}}/>
  <div style={{position:'absolute',inset:0,boxShadow:`inset 0 0 180px ${COLORS[i]}55`}}/>
  {(i===0||i===3||i===5||i===6||i===8)&&<SpeedLines i={i}/>}
  <Particles i={i}/>
  <div style={{position:'absolute',left:70,top:52,opacity:chip,transform:`translateX(${(1-chip)*-70}px)`,background:'rgba(0,0,0,0.72)',border:`3px solid ${COLORS[i]}`,borderRadius:16,padding:'13px 28px',boxShadow:`0 0 34px ${COLORS[i]}66`}}>
   <span style={{fontFamily:'Arial,sans-serif',fontSize:31,letterSpacing:3,color:'#fff',fontWeight:800}}>{LABELS[i]}</span>
  </div>
  {flash>0&&<AbsoluteFill style={{background:'#fff3cf',opacity:flash}}/>}
 </AbsoluteFill>;
};

const SystemWindow:React.FC=()=>{
 const f=useCurrentFrame(); const {fps}=useVideoConfig();
 if(f<700||f>880) return null;
 const s=spring({frame:f-722,fps,config:{damping:12,stiffness:170}});
 const out=interpolate(f,[848,874],[1,0],clamp);
 return <div style={{position:'absolute',right:130,top:120,opacity:s*out,transform:`scale(${0.65+s*0.35})`}}>
  <div style={{width:520,background:'rgba(16,10,2,0.88)',border:'4px solid #ffc428',borderRadius:22,padding:'24px 36px',boxShadow:'0 0 64px rgba(255,196,40,0.8)'}}>
   <div style={{fontFamily:'Arial,sans-serif',fontSize:27,letterSpacing:6,color:'#ffd34d',fontWeight:700}}>SYSTEM</div>
   <div style={{fontFamily:'Arial Black,Arial,sans-serif',fontSize:52,color:'#fff',fontWeight:900,marginTop:4}}>PLAYER CHOSEN!</div>
   <div style={{height:14,background:'rgba(255,255,255,0.18)',borderRadius:7,marginTop:18,overflow:'hidden'}}>
    <div style={{height:'100%',width:`${interpolate(f,[735,845],[4,100],clamp)}%`,background:'linear-gradient(90deg,#ff9d00,#ffd34d)'}}/>
   </div>
  </div>
 </div>;
};

const LevelCounter:React.FC=()=>{
 const f=useCurrentFrame(); const {fps}=useVideoConfig();
 if(f<1190||f>1360) return null;
 const s=spring({frame:f-1205,fps,config:{damping:12,stiffness:170}});
 const lvl=Math.round(interpolate(f,[1210,1330],[1,25],clamp));
 return <div style={{position:'absolute',right:130,top:120,opacity:s,transform:`scale(${0.65+s*0.35})`,background:'rgba(2,20,14,0.88)',border:'4px solid #34d399',borderRadius:22,padding:'20px 40px',boxShadow:'0 0 54px rgba(52,211,153,0.7)',textAlign:'center'}}>
  <div style={{fontFamily:'Arial,sans-serif',fontSize:26,letterSpacing:6,color:'#6ee7b7',fontWeight:700}}>LEVEL</div>
  <div style={{fontFamily:'Arial Black,Arial,sans-serif',fontSize:84,color:'#fff',fontWeight:900,lineHeight:1}}>{lvl}</div>
 </div>;
};

const Captions:React.FC=()=>{
 const f=useCurrentFrame();
 let scene=0; for(let i=0;i<10;i++) if(f>=STARTS[i]&&f<STARTS[i+1]) scene=i;
 const words=LINES[scene].split(' ');
 const start=STARTS[scene]+9, dur=Math.max(60,STARTS[scene+1]-start-14);
 const per=dur/words.length;
 const idx=Math.min(words.length-1,Math.max(0,Math.floor((f-start)/per)));
 const gs=Math.floor(idx/3)*3; const group=words.slice(gs,gs+3);
 const a=start+gs*per; const pop=interpolate(f,[a,a+6],[0.85,1],clamp);
 return <AbsoluteFill style={{justifyContent:'flex-end',alignItems:'center',paddingBottom:48}}>
  <div style={{display:'flex',gap:14,transform:`scale(${pop})`}}>
   {group.map((w,j)=>{
    const active=gs+j===idx; const key=KEYS.has(w.replace(/[,.?]/g,''));
    return <span key={j} style={{fontFamily:'Arial Black,Arial,sans-serif',fontWeight:900,fontSize:60,padding:'7px 24px',borderRadius:17,color:active?(key?'#b97a00':'#111'):(key?'#ffd34d':'#fff'),background:active?'rgba(255,255,255,0.97)':'rgba(0,0,0,0.66)',textShadow:active?'none':'0 3px 14px rgba(0,0,0,0.9)'}}>{w}</span>;
   })}
  </div>
 </AbsoluteFill>;
};

export const SoloRagnarokV2:React.FC=()=>{
 const f=useCurrentFrame(); const {fps}=useVideoConfig();
 const cliff=spring({frame:f-1690,fps,config:{damping:11,stiffness:140}});
 return <AbsoluteFill style={{background:'#000'}}>
  {[0,1,2,3,4,5,6,7,8,9].map(i=><Scene key={i} i={i}/>)}
  <SystemWindow/><LevelCounter/>
  {f>=1686&&<div style={{position:'absolute',right:90,top:56,opacity:cliff,transform:`scale(${0.65+cliff*0.35}) rotate(2deg)`,background:'#c8102e',color:'#fff',fontFamily:'Arial Black,Arial,sans-serif',fontWeight:900,fontSize:46,padding:'16px 36px',borderRadius:18,border:'5px solid #fff',boxShadow:'0 14px 44px rgba(0,0,0,0.65)'}}>Aage kya hoga?!</div>}
  <Captions/>
 </AbsoluteFill>;
};
