import React from 'react';
import {AbsoluteFill,Img,interpolate,spring,staticFile,useCurrentFrame,useVideoConfig} from 'remotion';
import {SCENES,TOTAL_FRAMES,type V3Scene,type MotionKind} from './scenes-data';
export {TOTAL_FRAMES};
// v3 template (distinct from v1 rings/rail and Solo): cinematic DOSSIER split-panel.
// Framed subject panel + info column (segment, big subject label, scene counter,
// vertical progress), code background with diagonal shards + halftone dots.
// Captions 2-3 words, yellow keywords, white badge. Safe margins, no dead space.
const clamp={extrapolateLeft:'clamp' as const,extrapolateRight:'clamp' as const};
const KEY=new Set(['doom','doomsday','avengers','multiverse','timeline','tony','stark','steve','rogers','loki','thor','kang','tva','incursion','galactus','franklin','battleworld','latveria','earth-616','earth-828','earth-10005','sentry','wolverine','deadpool','magneto','reed','sue','johnny','victor','secret','wars','yggdrasil','sacred','variant','variants','plasma','cannon','sentinel','void','anchor','world','heart']);
const has=(s:V3Scene,k:MotionKind)=>s.motion.includes(k);
const idxAt=(f:number)=>{let i=0;for(let j=0;j<SCENES.length;j++)if(f>=SCENES[j].startFrame)i=j;return i;};

const Bg:React.FC<{scene:V3Scene;index:number}>=({scene,index})=>{
 const f=useCurrentFrame();
 return <AbsoluteFill style={{background:`linear-gradient(${120+(index%5)*18}deg,#04120c 0%,#0a1f16 45%,#12081a 100%)`,overflow:'hidden'}}>
  {Array.from({length:9},(_,k)=><div key={k} style={{position:'absolute',left:-300+k*280+Math.sin((f+k*40)/70)*26,top:-260,width:150,height:1700,transform:`rotate(${24+(index%3)*6}deg)`,background:k%3===0?`${scene.color}22`:'rgba(255,255,255,0.045)'}}/>)}
  {Array.from({length:70},(_,k)=><div key={'d'+k} style={{position:'absolute',left:(k*173+index*61)%1920,top:(k*127)%1080,width:5,height:5,borderRadius:'50%',background:scene.color,opacity:0.16+0.2*Math.abs(Math.sin((f+k*23)/30))}}/>)}
  <div style={{position:'absolute',right:36,bottom:120,fontFamily:'Arial Black,Arial',fontSize:300,fontWeight:900,color:'rgba(255,255,255,0.05)',lineHeight:1}}>{String(index+1).padStart(3,'0')}</div>
 </AbsoluteFill>;
};

const Panel:React.FC<{scene:V3Scene;index:number}>=({scene,index})=>{
 const f=useCurrentFrame();const {fps}=useVideoConfig();
 const local=f-scene.startFrame;const dur=Math.max(1,scene.endFrame-scene.startFrame);const p=Math.max(0,Math.min(1,local/dur));
 const enter=spring({frame:local,fps,config:{damping:15,stiffness:120}});
 const center=scene.layout==='panel-center';const right=scene.layout==='panel-right';
 const W=center?760:1160,H=812,X=center?580:right?688:72,Y=54;
 const zoom=index%2===0?1.04+p*0.11:1.15-p*0.11;
 const shake=has(scene,'shake')?interpolate(local,[0,7,34],[0,12,0],clamp):0;
 const flash=has(scene,'flash')?interpolate(local,[0,3,14],[0.65,0.3,0],clamp):0;
 return <div style={{position:'absolute',left:X,top:Y,width:W,height:H,borderRadius:26,overflow:'hidden',border:`4px solid ${scene.color}`,boxShadow:`0 30px 80px rgba(0,0,0,.75),0 0 60px ${scene.color}55`,opacity:enter,transform:`translateY(${(1-enter)*44}px) rotate(${(1-enter)*(right?1.4:-1.4)}deg)`}}>
  <Img src={staticFile(`avengers-doomsday-v3/${scene.image}`)} style={{width:'100%',height:'100%',objectFit:'cover',objectPosition:scene.pos,transform:`scale(${zoom}) translate(${Math.sin(local*2.3)*shake}px,${Math.cos(local*3)*shake*0.7}px)`}}/>
  <div style={{position:'absolute',inset:0,background:'linear-gradient(180deg,rgba(0,0,0,.28),transparent 30%,transparent 62%,rgba(0,0,0,.72))'}}/>
  <div style={{position:'absolute',left:26,bottom:22,background:'rgba(0,0,0,.78)',border:`2px solid ${scene.color}`,borderRadius:999,padding:'8px 22px',fontFamily:'Arial',fontWeight:800,letterSpacing:3,fontSize:23,color:'#fff'}}>{scene.segment} · {index+1}/{SCENES.length}</div>
  {has(scene,'portal')&&<div style={{position:'absolute',inset:18,border:`8px dashed ${scene.color}`,borderRadius:22,opacity:0.75,transform:`rotate(${Math.sin(local/18)*0.7}deg)`}}/>}
  {has(scene,'rings')&&[0,1,2].map(k=>{const t=((local+k*34)%102)/102;return <div key={k} style={{position:'absolute',left:'50%',top:'46%',width:180+t*760,height:180+t*760,marginLeft:-(90+t*380),marginTop:-(90+t*380),border:`4px solid ${scene.color}`,borderRadius:'50%',opacity:(1-t)*0.7}}/>;})}
  {flash>0&&<AbsoluteFill style={{background:'#eafff2',opacity:flash}}/>}
 </div>;
};

const Info:React.FC<{scene:V3Scene;index:number}>=({scene,index})=>{
 const f=useCurrentFrame();const {fps}=useVideoConfig();const local=f-scene.startFrame;
 const s=spring({frame:local-8,fps,config:{damping:14,stiffness:150}});
 const right=scene.layout==='panel-right';const center=scene.layout==='panel-center';
 if(center)return <>
  <div style={{position:'absolute',left:72,top:120,width:440,opacity:s,transform:`translateX(${(1-s)*-50}px)`}}>
   <div style={{fontFamily:'Arial',fontWeight:900,letterSpacing:5,fontSize:27,color:scene.color}}>{scene.segment}</div>
   <div style={{fontFamily:'Arial Black,Arial',fontWeight:900,fontSize:58,lineHeight:1.08,color:'#fff',marginTop:16,textShadow:'0 6px 24px rgba(0,0,0,.8)'}}>{scene.label}</div>
  </div>
  <div style={{position:'absolute',right:72,top:120,width:400,textAlign:'right',opacity:s}}>
   <div style={{fontFamily:'Arial Black,Arial',fontSize:84,color:'#fff'}}>{index+1}<span style={{fontSize:34,color:scene.color}}>/{SCENES.length}</span></div>
   <div style={{height:14,background:'rgba(255,255,255,.16)',borderRadius:7,marginTop:18,overflow:'hidden'}}><div style={{height:'100%',width:`${((index+1)/SCENES.length)*100}%`,background:`linear-gradient(90deg,${scene.color},#ffd34d)`}}/></div>
   <div style={{fontFamily:'Arial',fontWeight:800,letterSpacing:3,fontSize:22,color:'#fff',marginTop:16}}>AVENGERS DOOMSDAY</div>
  </div></>;
 const X=right?72:1292;
 return <div style={{position:'absolute',left:X,top:74,width:556,height:772,opacity:s,transform:`translateX(${(1-s)*(right?-56:56)}px)`,display:'flex',flexDirection:'column'}}>
  <div style={{alignSelf:'flex-start',background:scene.color,color:'#04120c',fontFamily:'Arial',fontWeight:900,letterSpacing:4,fontSize:25,padding:'10px 22px',borderRadius:10}}>{scene.segment}</div>
  <div style={{fontFamily:'Arial Black,Arial',fontWeight:900,fontSize:scene.label.length>22?54:66,lineHeight:1.08,color:'#fff',marginTop:30,textShadow:'0 6px 24px rgba(0,0,0,.85)'}}>{scene.label}</div>
  <div style={{width:150,height:9,background:'#ffd34d',borderRadius:5,marginTop:28,transform:`scaleX(${s})`,transformOrigin:'left'}}/>
  <div style={{marginTop:'auto'}}>
   <div style={{display:'flex',alignItems:'baseline',gap:14}}><span style={{fontFamily:'Arial Black,Arial',fontSize:92,color:'#fff'}}>{index+1}</span><span style={{fontFamily:'Arial',fontWeight:900,fontSize:30,color:scene.color}}>/ {SCENES.length} SCENES</span></div>
   <div style={{height:15,background:'rgba(255,255,255,.16)',borderRadius:8,overflow:'hidden',marginTop:10}}><div style={{height:'100%',width:`${((index+1)/SCENES.length)*100}%`,background:`linear-gradient(90deg,${scene.color},#ffd34d)`}}/></div>
   <div style={{display:'flex',gap:7,marginTop:24}}>{Array.from({length:24},(_,k)=><div key={k} style={{flex:1,height:26,borderRadius:5,background:k<Math.round(((index+1)/SCENES.length)*24)?scene.color:'rgba(255,255,255,.14)',opacity:k===Math.round(((index+1)/SCENES.length)*24)-1?0.55+0.45*Math.abs(Math.sin(f/8)):1}}/>)}</div>
   <div style={{fontFamily:'Arial',fontWeight:800,letterSpacing:3,fontSize:22,color:'rgba(255,255,255,.85)',marginTop:22}}>AVENGERS DOOMSDAY · HINDI EXPLANATION</div>
  </div>
 </div>;
};

const Overlay:React.FC<{scene:V3Scene;index:number}>=({scene,index})=>{
 const f=useCurrentFrame();const {fps}=useVideoConfig();const local=f-scene.startFrame;const dur=scene.endFrame-scene.startFrame;
 if(has(scene,'counter')){
  const s=spring({frame:local-18,fps,config:{damping:12,stiffness:170}});const out=interpolate(local,[dur-26,dur-4],[1,0],clamp);
  const to=scene.counterTo??3;const val=Math.round(interpolate(local,[24,90],[0,to],clamp));
  return <div style={{position:'absolute',left:scene.layout==='panel-right'?1510:scene.layout==='panel-center'?1030:900,top:470,width:288,height:288,borderRadius:'50%',border:`6px solid ${scene.color}`,background:'rgba(3,12,8,.9)',textAlign:'center',opacity:s*out,transform:`scale(${0.7+s*0.3})`,boxSizing:'border-box',paddingTop:44}}>
   <div style={{fontFamily:'Arial',fontWeight:900,letterSpacing:4,fontSize:24,color:scene.color}}>{scene.counterLabel??'EARTHS'}</div>
   <div style={{fontFamily:'Arial Black,Arial',fontSize:104,color:'#fff',lineHeight:1.05}}>{val}</div></div>;
 }
 if(has(scene,'seal')){
  const s=spring({frame:local-30,fps,config:{damping:11,stiffness:140}});const out=interpolate(local,[dur-22,dur-2],[1,0],clamp);
  const text=scene.stampText??scene.label;
  return <div style={{position:'absolute',left:scene.layout==='panel-right'?1510:scene.layout==='panel-center'?1030:900,top:430,width:300,height:300,borderRadius:'50%',border:'7px solid #e8f5ec',outline:`4px solid ${scene.color}`,outlineOffset:-22,background:`${scene.color}e6`,display:'flex',alignItems:'center',justifyContent:'center',textAlign:'center',padding:40,boxSizing:'border-box',opacity:s*out,transform:`scale(${1.5-s*0.5}) rotate(${-8+s*8}deg)`,boxShadow:'0 18px 50px rgba(0,0,0,.7)'}}>
   <span style={{fontFamily:'Arial Black,Arial',fontWeight:900,fontSize:text.length>14?34:44,lineHeight:1.12,color:'#fff'}}>{text}</span></div>;
 }
 if(has(scene,'alert')){
  const s=spring({frame:local-18,fps,config:{damping:12,stiffness:170}});const out=interpolate(local,[dur-26,dur-4],[1,0],clamp);
  return <div style={{position:'absolute',left:scene.layout==='panel-right'?1250:scene.layout==='panel-center'?790:680,top:430,width:520,background:'rgba(8,14,10,.92)',border:`3px solid ${scene.color}`,borderTop:`14px solid ${scene.color}`,borderRadius:12,padding:'18px 30px 22px',opacity:s*out,transform:`rotate(-1.2deg) scale(${0.7+s*0.3})`,boxSizing:'border-box'}}>
   <div style={{fontFamily:'Courier New,monospace',fontSize:23,letterSpacing:4,color:scene.color,fontWeight:700}}>FILE — {scene.segment}</div>
   <div style={{fontFamily:'Arial Black,Arial',fontSize:42,color:'#fff',marginTop:6,lineHeight:1.12}}>{scene.label}</div></div>;
 }
 return null;
};

const Captions:React.FC<{scene:V3Scene;index:number}>=({scene,index})=>{
 const f=useCurrentFrame();const words=scene.line.split(/\s+/).filter(Boolean);if(!words.length)return null;
 const start=scene.startFrame+9;const dur=Math.max(60,scene.endFrame-start-14);const per=dur/words.length;
 const idx=Math.min(words.length-1,Math.max(0,Math.floor((f-start)/per)));
 const gs=Math.floor(idx/3)*3;const group=words.slice(gs,gs+3);
 const pop=interpolate(f,[start+gs*per,start+gs*per+6],[0.86,1],clamp);
 const chars=group.join(' ').length;const fontSize=chars>26?46:chars>20?54:62;
 return <AbsoluteFill style={{justifyContent:'flex-end',alignItems:'center',paddingBottom:46,paddingLeft:72,paddingRight:72,boxSizing:'border-box'}}>
  <div style={{display:'flex',gap:14,flexWrap:'wrap',justifyContent:'center',transform:`scale(${pop})`}}>
   {group.map((w,j)=>{const active=gs+j===idx;const clean=w.replace(/[,.?!:;"]/g,'').toLowerCase();const key=KEY.has(clean);
    return <span key={j} style={{fontFamily:'Arial Black,Arial',fontWeight:900,fontSize,lineHeight:1.15,padding:'7px 24px',borderRadius:17,color:active?(key?'#b97a00':'#111'):key?'#ffd34d':'#fff',background:active?'rgba(255,255,255,.97)':'rgba(0,0,0,.72)',textShadow:active?'none':'0 3px 14px rgba(0,0,0,.9)'}}>{w}</span>;})}
  </div></AbsoluteFill>;
};

export const AvengersDoomsdayV3:React.FC=()=>{
 const f=useCurrentFrame();if(!SCENES.length)return <AbsoluteFill style={{background:'#000'}}/>;
 const current=idxAt(f);const scene=SCENES[current];
 const prev=current>0?SCENES[current-1]:null;
 return <AbsoluteFill style={{background:'#04120c'}}>
  <Bg scene={scene} index={current}/>
  {prev&&f<scene.startFrame+10&&<div style={{opacity:interpolate(f,[scene.startFrame,scene.startFrame+10],[0.55,0],clamp)}}><Panel scene={prev} index={current-1}/></div>}
  <Panel scene={scene} index={current}/>
  <Info scene={scene} index={current}/>
  <Overlay scene={scene} index={current}/>
  <Captions scene={scene} index={current}/>
 </AbsoluteFill>;
};
