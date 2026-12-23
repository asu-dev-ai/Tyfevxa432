import React from 'react';
import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

const SCENES=[
 {img:'nature-test/scene1.jpg',label:'Mountain Sunrise',sub:'Golden light on still water',dir:1},
 {img:'nature-test/scene2.jpg',label:'Hidden Waterfall',sub:'Deep in the green forest',dir:-1},
 {img:'nature-test/scene3.jpg',label:'Lavender Sunset',sub:'Purple fields, evening sky',dir:1},
 {img:'nature-test/scene4.jpg',label:'Turquoise Shore',sub:'Crystal clear ocean waves',dir:-1},
 {img:'nature-test/scene5.jpg',label:'Starry Night',sub:'Milky way over the peaks',dir:1},
];
const SCENE=300; // 5s @60fps
const Particles:React.FC<{seed:number;color:string}>=({seed,color})=>{
 const f=useCurrentFrame();
 const dots=Array.from({length:36},(_,i)=>{
  const x=((i*173+seed*97)%1920)+Math.sin((f+i*40)/55)*26;
  const y=1080-(((i*211+seed*61)+f*(0.55+(i%5)*0.16))%1180);
  const r=2+(i%4); const o=0.25+0.55*Math.abs(Math.sin((f+i*23)/38));
  return <div key={i} style={{position:'absolute',left:x,top:y,width:r*2,height:r*2,borderRadius:'50%',background:color,opacity:o,boxShadow:`0 0 ${r*5}px ${color}`}}/>;
 });
 return <AbsoluteFill>{dots}</AbsoluteFill>;
};
const Scene:React.FC<{i:number}>=({i})=>{
 const f=useCurrentFrame(); const {fps}=useVideoConfig();
 const local=f-i*SCENE; if(local<-70||local>SCENE+70) return null;
 const s=SCENES[i];
 const fadeIn=i===0?1:interpolate(local,[0,60],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
 const fadeOut=i===4?interpolate(local,[SCENE-50,SCENE],[1,0],{extrapolateLeft:'clamp',extrapolateRight:'clamp'}):1;
 const p=Math.max(0,Math.min(1,local/SCENE));
 const scale=1.08+p*0.14;
 const x=s.dir*(p-0.5)*70; const y=(p-0.5)*-26;
 const labelIn=spring({frame:local-35,fps,config:{damping:16,stiffness:90}});
 const labelOut=interpolate(local,[SCENE-45,SCENE-5],[1,0],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
 return <AbsoluteFill style={{opacity:fadeIn*fadeOut,overflow:'hidden',background:'#000'}}>
  <Img src={staticFile(s.img)} style={{width:'100%',height:'100%',objectFit:'cover',transform:`scale(${scale}) translate(${x}px,${y}px)`}}/>
  <AbsoluteFill style={{background:'linear-gradient(180deg,rgba(0,0,0,0.28),transparent 32%,transparent 62%,rgba(0,0,0,0.55))'}}/>
  <AbsoluteFill style={{background:`radial-gradient(circle at ${30+p*40}% 22%, rgba(255,235,180,0.20), transparent 45%)`}}/>
  <Particles seed={i+1} color={i===4?'#cfe4ff':'#ffe9a8'}/>
  <div style={{position:'absolute',left:110,bottom:105,opacity:labelIn*labelOut,transform:`translateY(${(1-labelIn)*46}px)`}}>
   <div style={{width:74,height:6,background:'#ffd34d',borderRadius:3,marginBottom:20}}/>
   <div style={{fontFamily:'Georgia,serif',fontSize:76,fontWeight:700,color:'#fff',textShadow:'0 4px 28px rgba(0,0,0,0.65)',letterSpacing:1}}>{s.label}</div>
   <div style={{fontFamily:'Arial,sans-serif',fontSize:33,color:'rgba(255,255,255,0.92)',marginTop:10,textShadow:'0 2px 14px rgba(0,0,0,0.7)'}}>{s.sub}</div>
  </div>
  <div style={{position:'absolute',right:100,top:64,display:'flex',gap:10}}>
   {SCENES.map((_,j)=><div key={j} style={{width:j===i?42:14,height:6,borderRadius:3,background:j===i?'#ffd34d':'rgba(255,255,255,0.45)'}}/>)}
  </div>
 </AbsoluteFill>;
};
export const NatureTest:React.FC=()=>{
 const f=useCurrentFrame(); const {fps}=useVideoConfig();
 const titleIn=spring({frame:f-12,fps,config:{damping:15,stiffness:80}});
 const titleOut=interpolate(f,[205,255],[1,0],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
 const endIn=interpolate(f,[4*SCENE+150,4*SCENE+205],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
 return <AbsoluteFill style={{background:'#000'}}>
  {SCENES.map((_,i)=><Scene key={i} i={i}/>)}
  <AbsoluteFill style={{justifyContent:'center',alignItems:'center',opacity:titleIn*titleOut}}>
   <div style={{textAlign:'center',transform:`scale(${0.92+titleIn*0.08})`}}>
    <div style={{fontFamily:'Arial,sans-serif',fontSize:30,letterSpacing:14,color:'#ffe9a8',textShadow:'0 2px 16px rgba(0,0,0,0.8)'}}>A MOMENT IN</div>
    <div style={{fontFamily:'Georgia,serif',fontSize:150,fontWeight:700,color:'#fff',textShadow:'0 8px 44px rgba(0,0,0,0.75)',lineHeight:1.05}}>Nature</div>
    <div style={{fontFamily:'Arial,sans-serif',fontSize:28,letterSpacing:8,color:'rgba(255,255,255,0.95)',textShadow:'0 2px 16px rgba(0,0,0,0.8)'}}>TEST VIDEO</div>
   </div>
  </AbsoluteFill>
  <AbsoluteFill style={{justifyContent:'center',alignItems:'center',opacity:endIn}}>
   <div style={{fontFamily:'Georgia,serif',fontSize:64,color:'#fff',textShadow:'0 4px 30px rgba(0,0,0,0.8)'}}>Nature, in every frame.</div>
  </AbsoluteFill>
 </AbsoluteFill>;
};
