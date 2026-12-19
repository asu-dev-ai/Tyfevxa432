import React from 'react';
import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

const STARTS=[0,436,693,985,1280,1508,1800];
const PANELS=[1,2,3,4,5,6].map(i=>`solo-ragnarok/panel${i}.jpg`);
const clamp={extrapolateLeft:'clamp' as const,extrapolateRight:'clamp' as const};
const WORDS:string[][]=[
 'Shadow Monarch Sung Jin-Woo ne duniya ko bacha liya tha, lekin uska beta Sung Su-Ho ek aam ladke ki zindagi jee raha tha.'.split(' '),
 'Uski asal power band thi, aur usey apne baap ki sachchai bhi yaad nahi thi.'.split(' '),
 'Lekin jab duniya par dobara gates khulne lage, to system ne Su-Ho ko chun liya.'.split(' '),
 'Ek nayi jung shuru ho gayi, jahan har level ke saath uski chhupi hui taakat jaagti gayi.'.split(' '),
 'Dushman pehle se zyada khatarnak the, aur waqt bahut kam tha.'.split(' '),
 'Kya Su-Ho apne baap ki tarah naya Shadow Monarch ban payega?'.split(' '),
];
const KEYS=new Set(['Shadow','Monarch','power','gates','system','level','taakat','khatarnak','Su-Ho','Jin-Woo']);

const SpeedLines:React.FC<{intensity:number,color:string}>=({intensity,color})=>{
 const f=useCurrentFrame();
 const lines=Array.from({length:42},(_,i)=>{
  const ang=(i/42)*Math.PI*2+((i*37)%10)/40;
  const r0=520+((i*131+f*22)%260); const len=140+((i*71)%190);
  const x1=960+Math.cos(ang)*r0, y1=500+Math.sin(ang)*r0*0.62;
  const x2=960+Math.cos(ang)*(r0+len), y2=500+Math.sin(ang)*(r0+len)*0.62;
  return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={i%5===0?5:2.5} opacity={0.14+0.4*Math.abs(Math.sin((f+i*17)/9))}/>;
 });
 return <svg width={1920} height={1080} style={{position:'absolute',inset:0,opacity:intensity}}>{lines}</svg>;
};

const Particles:React.FC<{seed:number,color:string}>=({seed,color})=>{
 const f=useCurrentFrame();
 const dots=Array.from({length:34},(_,i)=>{
  const x=((i*173+seed*97)%1920)+Math.sin((f+i*40)/40)*30;
  const y=1080-(((i*211+seed*61)+f*(1.1+(i%5)*0.3))%1180);
  const r=2+(i%4);
  return <div key={i} style={{position:'absolute',left:x,top:y,width:r*2,height:r*2,borderRadius:'50%',background:color,opacity:0.3+0.6*Math.abs(Math.sin((f+i*23)/26)),boxShadow:`0 0 ${r*6}px ${color}`}}/>;
 });
 return <AbsoluteFill>{dots}</AbsoluteFill>;
};

const Panel:React.FC<{i:number}>=({i})=>{
 const f=useCurrentFrame();
 const start=STARTS[i], end=STARTS[i+1], local=f-start, dur=end-start;
 if(local<-30||local>dur+30) return null;
 const p=Math.max(0,Math.min(1,local/dur));
 const fadeIn=i===0?interpolate(local,[0,18],[0,1],clamp):interpolate(local,[-6,12],[0,1],clamp);
 const fadeOut=i===5?interpolate(local,[dur-20,dur],[1,0.35],clamp):1;
 const zoom=1.04+p*0.14;
 const panX=(p-0.5)*(i%2?52:-52), panY=(p-0.5)*(i%2?-22:22);
 const shakeAmp=(i===2||i===5)?interpolate(local,[0,8,36],[0,12,0],clamp):0;
 const shX=Math.sin(local*2.4)*shakeAmp, shY=Math.cos(local*3.1)*shakeAmp*0.7;
 const flash=i>0?interpolate(local,[0,4,16],[0.7,0.4,0],clamp):0;
 const colors=['#8b5cf6','#ff3355','#ffd34d','#7dd3fc','#fb923c','#60a5fa'];
 return <AbsoluteFill style={{opacity:fadeIn*fadeOut,overflow:'hidden',background:'#050208'}}>
  <Img src={staticFile(PANELS[i])} style={{width:'100%',height:'100%',objectFit:'cover',filter:'blur(38px) brightness(0.55) saturate(1.3)',transform:'scale(1.25)'}}/>
  <div style={{position:'absolute',left:110,right:110,top:70,bottom:190,overflow:'hidden',borderRadius:26,border:`4px solid ${colors[i]}`,boxShadow:`0 24px 80px rgba(0,0,0,0.8), 0 0 55px ${colors[i]}66`}}>
   <Img src={staticFile(PANELS[i])} style={{width:'100%',height:'100%',objectFit:'cover',transform:`scale(${zoom}) translate(${panX+shX}px,${panY+shY}px)`}}/>
   <AbsoluteFill style={{background:'linear-gradient(180deg,rgba(0,0,0,0.28),transparent 32%,transparent 62%,rgba(0,0,0,0.55))'}}/>
  </div>
  {(i===2||i===3||i===5)&&<SpeedLines intensity={interpolate(local,[0,24,dur],[0,0.85,0.45],clamp)} color={colors[i]}/>}
  <Particles seed={i+5} color={colors[i]}/>
  {flash>0&&<AbsoluteFill style={{background:'#fff3cf',opacity:flash}}/>}
 </AbsoluteFill>;
};

const SystemWindow:React.FC=()=>{
 const f=useCurrentFrame(); const {fps}=useVideoConfig();
 const s=spring({frame:f-790,fps,config:{damping:13,stiffness:150}});
 const out=interpolate(f,[955,985],[1,0],clamp);
 if(f<786||f>988) return null;
 return <div style={{position:'absolute',right:150,top:110,opacity:s*out,transform:`scale(${0.7+s*0.3})`}}>
  <div style={{width:500,background:'rgba(16,10,2,0.86)',border:'4px solid #ffc428',borderRadius:22,padding:'26px 36px',boxShadow:'0 0 60px rgba(255,196,40,0.75)'}}>
   <div style={{fontFamily:'Arial,sans-serif',fontSize:28,letterSpacing:6,color:'#ffd34d',fontWeight:700}}>SYSTEM</div>
   <div style={{fontFamily:'Arial Black,Arial,sans-serif',fontSize:50,color:'#fff',fontWeight:900,marginTop:6}}>PLAYER CHOSEN!</div>
   <div style={{height:14,background:'rgba(255,255,255,0.18)',borderRadius:7,marginTop:20,overflow:'hidden'}}>
    <div style={{height:'100%',width:`${interpolate(f,[800,940],[4,100],clamp)}%`,background:'linear-gradient(90deg,#ff9d00,#ffd34d)'}}/>
   </div>
  </div>
 </div>;
};

const Captions:React.FC=()=>{
 const f=useCurrentFrame();
 let scene=0; for(let i=0;i<6;i++) if(f>=STARTS[i]&&f<STARTS[i+1]) scene=i;
 const words=WORDS[scene];
 const start=STARTS[scene], dur=Math.min(STARTS[scene+1]-start, scene===5?250:STARTS[scene+1]-start);
 const per=dur/words.length;
 const idx=Math.min(words.length-1,Math.floor((f-start)/per));
 const groupStart=Math.floor(idx/3)*3;
 const group=words.slice(groupStart,groupStart+3);
 const a=start+groupStart*per;
 const pop=interpolate(f,[a,a+7],[0.86,1],clamp);
 return <AbsoluteFill style={{justifyContent:'flex-end',alignItems:'center',paddingBottom:52}}>
  <div style={{display:'flex',gap:14,transform:`scale(${pop})`}}>
   {group.map((w,j)=>{
    const wi=groupStart+j; const active=wi===idx; const key=KEYS.has(w.replace(/[,.?]/g,''));
    return <span key={j} style={{fontFamily:'Arial Black,Arial,sans-serif',fontWeight:900,fontSize:58,padding:'7px 24px',borderRadius:17,
     color:active?(key?'#b97a00':'#111'):(key?'#ffd34d':'#fff'),
     background:active?'rgba(255,255,255,0.96)':'rgba(0,0,0,0.64)',
     textShadow:active?'none':'0 3px 14px rgba(0,0,0,0.9)'}}>{w}</span>;
   })}
  </div>
 </AbsoluteFill>;
};

export const SoloRagnarok:React.FC=()=>{
 const f=useCurrentFrame(); const {fps}=useVideoConfig();
 const chipIn=spring({frame:f-10,fps,config:{damping:14,stiffness:120}});
 const chipOut=interpolate(f,[400,436],[1,0],clamp);
 const cliffIn=spring({frame:f-1660,fps,config:{damping:12,stiffness:130}});
 return <AbsoluteFill style={{background:'#000'}}>
  {[0,1,2,3,4,5].map(i=><Panel key={i} i={i}/>)}
  <div style={{position:'absolute',left:80,top:36,opacity:chipIn*chipOut,transform:`translateX(${(1-chipIn)*-60}px)`,
   background:'rgba(0,0,0,0.7)',border:'3px solid #8b5cf6',borderRadius:16,padding:'14px 28px'}}>
   <span style={{fontFamily:'Arial,sans-serif',fontSize:32,letterSpacing:4,color:'#c4b5fd',fontWeight:700}}>SOLO LEVELING: RAGNAROK</span>
   <span style={{fontFamily:'Arial,sans-serif',fontSize:32,color:'#fff',marginLeft:16}}>Hindi Explanation</span>
  </div>
  <SystemWindow/>
  {f>=1656&&<div style={{position:'absolute',right:90,top:56,opacity:cliffIn,transform:`scale(${0.7+cliffIn*0.3}) rotate(2deg)`,
   background:'#c8102e',color:'#fff',fontFamily:'Arial Black,Arial,sans-serif',fontWeight:900,fontSize:44,padding:'16px 34px',borderRadius:18,
   border:'5px solid #fff',boxShadow:'0 14px 44px rgba(0,0,0,0.6)'}}>Aage kya hoga?!</div>}
  <Captions/>
 </AbsoluteFill>;
};
