import React from 'react';
import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

const SCENE=150; //2.5s
const PANELS=['manhwa-demo/panel1.jpg','manhwa-demo/panel2.jpg','manhwa-demo/panel3.jpg','manhwa-demo/panel4.jpg'];
const clamp={extrapolateLeft:'clamp' as const,extrapolateRight:'clamp' as const};

// caption groups: [startFrame,endFrame, words[{t,key}]]
const CAPS:[number,number,{t:string,k?:boolean}[]][]=[
 [2,42,[{t:'Sab'},{t:'ne'},{t:'kaha,'}]],
 [42,84,[{t:'ye'},{t:'sabse'}]],
 [84,132,[{t:'kamzor',k:true},{t:'hai.'}]],
 [152,216,[{t:'Lekin'},{t:'usi'},{t:'raat,'}]],
 [216,288,[{t:'system',k:true},{t:'jaag'},{t:'gaya!'}]],
 [302,360,[{t:'Uski'},{t:'aankhon'},{t:'mein'}]],
 [360,432,[{t:'power',k:true},{t:'jal'},{t:'uthi!'}]],
 [452,516,[{t:'Aur'},{t:'pehla'},{t:'boss,',k:true}]],
 [516,592,[{t:'saamne'},{t:'khada'},{t:'tha!'}]],
];

const SpeedLines:React.FC<{intensity:number,color:string}>=({intensity,color})=>{
 const f=useCurrentFrame();
 const lines=Array.from({length:42},(_,i)=>{
  const ang=(i/42)*Math.PI*2+((i*37)%10)/40;
  const r0=520+((i*131+f*22)%260);
  const len=140+((i*71)%190);
  const cx=960,cy=500;
  const x1=cx+Math.cos(ang)*r0, y1=cy+Math.sin(ang)*r0*0.62;
  const x2=cx+Math.cos(ang)*(r0+len), y2=cy+Math.sin(ang)*(r0+len)*0.62;
  return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={i%5===0?5:2.5} opacity={0.14+0.4*Math.abs(Math.sin((f+i*17)/9))}/>;
 });
 return <svg width={1920} height={1080} style={{position:'absolute',inset:0,opacity:intensity}}>{lines}</svg>;
};

const Particles:React.FC<{seed:number,color:string,n?:number}>=({seed,color,n=30})=>{
 const f=useCurrentFrame();
 const dots=Array.from({length:n},(_,i)=>{
  const x=((i*173+seed*97)%1920)+Math.sin((f+i*40)/40)*30;
  const y=1080-(((i*211+seed*61)+f*(1.1+(i%5)*0.3))%1180);
  const r=2+(i%4); const o=0.3+0.6*Math.abs(Math.sin((f+i*23)/26));
  return <div key={i} style={{position:'absolute',left:x,top:y,width:r*2,height:r*2,borderRadius:'50%',background:color,opacity:o,boxShadow:`0 0 ${r*6}px ${color}`}}/>;
 });
 return <AbsoluteFill>{dots}</AbsoluteFill>;
};

const Panel:React.FC<{i:number}>=({i})=>{
 const f=useCurrentFrame(); const {fps}=useVideoConfig();
 const local=f-i*SCENE; if(local<-40||local>SCENE+40) return null;
 const p=Math.max(0,Math.min(1,local/SCENE));
 // transitions: flash-cut in for 2,3 ; fade for 1,4
 const fadeIn=i===0?interpolate(local,[0,18],[0,1],clamp):interpolate(local,[-6,10],[0,1],clamp);
 const fadeOut=i===3?interpolate(local,[SCENE-14,SCENE],[1,0.25],clamp):1;
 const zoom=[1.06+p*0.16,1.14-p*0.05,1.05+p*0.2,1.16-p*0.07][i];
 const panX=[(p-0.5)*-60,(p-0.5)*44,0,(p-0.5)*-36][i];
 const panY=[(p-0.5)*24,(p-0.5)*-30,(p-0.5)*-18,0][i];
 // shake on awakening (scene3 start) and boss reveal (scene4)
 const shakeAmp=i===2?interpolate(local,[0,8,34],[0,14,0],clamp):i===3?interpolate(local,[0,10,40],[0,9,0],clamp):0;
 const shX=Math.sin(local*2.4)*shakeAmp, shY=Math.cos(local*3.1)*shakeAmp*0.7;
 const flash=(i===1||i===2)?interpolate(local,[0,4,16],[0.85,0.5,0],clamp):0;
 const glow=i===1?0.35+0.25*Math.sin(local/7):i===2?0.3+0.3*p:0;
 return <AbsoluteFill style={{opacity:fadeIn*fadeOut,overflow:'hidden',background:'#000'}}>
  <Img src={staticFile(PANELS[i])} style={{width:'100%',height:'100%',objectFit:'cover',transform:`scale(${zoom}) translate(${panX+shX}px,${panY+shY}px)`}}/>
  <AbsoluteFill style={{background:'linear-gradient(180deg,rgba(0,0,0,0.35),transparent 30%,transparent 58%,rgba(0,0,0,0.72))'}}/>
  {glow>0&&<AbsoluteFill style={{background:`radial-gradient(circle at 50% 46%, rgba(255,196,40,${glow*0.55}), transparent 58%)`}}/>}
  {(i===2||i===3)&&<SpeedLines intensity={i===2?interpolate(local,[0,20,SCENE],[0,1,0.55],clamp):interpolate(local,[0,24],[0,0.7],clamp)} color={i===2?'#ffd34d':'#ffffff'}/>}
  <Particles seed={i+3} color={i===0?'#9fc6ff':'#ffd34d'} n={i===2?44:26}/>
  {flash>0&&<AbsoluteFill style={{background:'#fff3cf',opacity:flash}}/>}
 </AbsoluteFill>;
};

const Bubble:React.FC=()=>{
 const f=useCurrentFrame(); const {fps}=useVideoConfig();
 const s=spring({frame:f-84,fps,config:{damping:11,stiffness:170}});
 const out=interpolate(f,[132,146],[1,0],clamp);
 if(f<80||f>148) return null;
 return <div style={{position:'absolute',left:1080,top:150,opacity:s*out,transform:`scale(${0.6+s*0.4}) rotate(-3deg)`,transformOrigin:'bottom left'}}>
  <div style={{background:'#fff',color:'#111',fontFamily:'Arial Black,Arial,sans-serif',fontWeight:900,fontSize:58,padding:'26px 44px',borderRadius:44,border:'6px solid #111',boxShadow:'0 14px 40px rgba(0,0,0,0.55)'}}>Kamzor...?</div>
  <div style={{width:0,height:0,borderLeft:'26px solid transparent',borderRight:'10px solid transparent',borderTop:'44px solid #fff',marginLeft:70,filter:'drop-shadow(0 6px 0 #111)'}}/>
 </div>;
};

const SystemWindow:React.FC=()=>{
 const f=useCurrentFrame(); const {fps}=useVideoConfig();
 const s=spring({frame:f-216,fps,config:{damping:13,stiffness:150}});
 const out=interpolate(f,[286,300],[1,0],clamp);
 if(f<212||f>302) return null;
 const pulse=1+Math.sin(f/6)*0.012;
 return <div style={{position:'absolute',right:130,top:120,opacity:s*out,transform:`scale(${(0.7+s*0.3)*pulse})`,transformOrigin:'center'}}>
  <div style={{width:520,background:'rgba(20,14,2,0.82)',border:'4px solid #ffc428',borderRadius:22,padding:'30px 38px',boxShadow:'0 0 60px rgba(255,196,40,0.75), inset 0 0 40px rgba(255,196,40,0.25)'}}>
   <div style={{fontFamily:'Arial,sans-serif',fontSize:30,letterSpacing:6,color:'#ffd34d',fontWeight:700}}>SYSTEM</div>
   <div style={{fontFamily:'Arial Black,Arial,sans-serif',fontSize:56,color:'#fff',fontWeight:900,marginTop:8}}>AWAKENED!</div>
   <div style={{height:14,background:'rgba(255,255,255,0.18)',borderRadius:7,marginTop:22,overflow:'hidden'}}>
    <div style={{height:'100%',width:`${interpolate(f,[224,278],[4,100],clamp)}%`,background:'linear-gradient(90deg,#ff9d00,#ffd34d)',borderRadius:7}}/>
   </div>
  </div>
 </div>;
};

const Captions:React.FC=()=>{
 const f=useCurrentFrame();
 const cap=CAPS.find(([a,b])=>f>=a&&f<b); if(!cap) return null;
 const [a,b,words]=cap;
 const per=(b-a)/words.length;
 const pop=interpolate(f,[a,a+7],[0.86,1],clamp);
 return <AbsoluteFill style={{justifyContent:'flex-end',alignItems:'center',paddingBottom:64}}>
  <div style={{display:'flex',gap:16,transform:`scale(${pop})`}}>
   {words.map((w,i)=>{
    const active=f>=a+per*i&&f<a+per*(i+1);
    return <span key={i} style={{fontFamily:'Arial Black,Arial,sans-serif',fontWeight:900,fontSize:66,padding:'8px 26px',borderRadius:18,
     color:w.k?'#ffd34d':'#fff',
     background:active?'rgba(255,255,255,0.96)':'rgba(0,0,0,0.62)',
     ...(active?{color:w.k?'#b97a00':'#111'}:{}),
     textShadow:active?'none':'0 3px 14px rgba(0,0,0,0.9)',
     boxShadow:active?'0 8px 30px rgba(0,0,0,0.5)':'none'}}>{w.t}</span>;
   })}
  </div>
 </AbsoluteFill>;
};

export const ManhwaDemo:React.FC=()=>{
 const f=useCurrentFrame(); const {fps}=useVideoConfig();
 const chipIn=spring({frame:f-10,fps,config:{damping:14,stiffness:120}});
 const chipOut=interpolate(f,[128,146],[1,0],clamp);
 const cliffIn=spring({frame:f-548,fps,config:{damping:12,stiffness:130}});
 return <AbsoluteFill style={{background:'#000'}}>
  {[0,1,2,3].map(i=><Panel key={i} i={i}/>)}
  <div style={{position:'absolute',left:80,top:64,opacity:chipIn*chipOut,transform:`translateX(${(1-chipIn)*-60}px)`,
   background:'rgba(0,0,0,0.66)',border:'3px solid #ffd34d',borderRadius:16,padding:'16px 30px'}}>
   <span style={{fontFamily:'Arial,sans-serif',fontSize:34,letterSpacing:5,color:'#ffd34d',fontWeight:700}}>CHAPTER 1</span>
   <span style={{fontFamily:'Arial,sans-serif',fontSize:34,color:'#fff',marginLeft:18}}>Sabse Kamzor Hero</span>
  </div>
  <Bubble/>
  <SystemWindow/>
  {f>=544&&<div style={{position:'absolute',right:90,top:76,opacity:cliffIn,transform:`scale(${0.7+cliffIn*0.3}) rotate(2deg)`,
   background:'#c8102e',color:'#fff',fontFamily:'Arial Black,Arial,sans-serif',fontWeight:900,fontSize:46,padding:'18px 36px',borderRadius:18,
   border:'5px solid #fff',boxShadow:'0 14px 44px rgba(0,0,0,0.6)'}}>Aage kya hoga?!</div>}
  <Captions/>
 </AbsoluteFill>;
};
