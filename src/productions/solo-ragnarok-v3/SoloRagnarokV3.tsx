import React from 'react';
import {AbsoluteFill,Img,interpolate,spring,staticFile,useCurrentFrame,useVideoConfig} from 'remotion';
import {SCENES,TOTAL_FRAMES,type SoloScene} from './scenes-data';
export {TOTAL_FRAMES};
const clamp={extrapolateLeft:'clamp' as const,extrapolateRight:'clamp' as const};
const ARCS=['HOOK','RECAP','AWAKENING','D-RANK','GWANAK','SEOUL STATION','PYRAMID','PAJU','LABYRINTH','CLIFFHANGER'];
const arcIdx=(a:string)=>{const i=ARCS.findIndex(x=>a.startsWith(x));return i<0?0:i;};

const Captions:React.FC<{scene:SoloScene}> =({scene})=>{
  const f=useCurrentFrame(); const local=f-scene.startFrame; const dur=Math.max(1,scene.endFrame-scene.startFrame);
  const words=scene.line.split(/\s+/).filter(Boolean);
  const p=Math.max(0,Math.min(0.999,local/dur));
  const wi=Math.min(words.length-1,Math.floor(p*words.length));
  const groupStart=Math.floor(wi/3)*3;
  const group=words.slice(groupStart,groupStart+3);
  return (<div style={{position:'absolute',left:0,right:0,bottom:44,display:'flex',justifyContent:'center',zIndex:30}}>
    <div style={{display:'flex',gap:14,background:'rgba(4,2,14,0.82)',padding:'16px 30px',borderRadius:20,border:`2px solid ${scene.color}`}}>
      {group.map((w,i)=>{const gi=groupStart+i;const active=gi===wi;const kw=scene.keywords.some(k=>w.toLowerCase().includes(k.toLowerCase()));
        return <span key={i} style={{fontFamily:'Arial Black, Arial, sans-serif',fontSize:46,fontWeight:900,letterSpacing:0.5,
          color:active?'#111':kw?'#ffd34d':'#fff',background:active?'#fff':'transparent',padding:'2px 14px',borderRadius:12,
          transform:active?'scale(1.08)':'scale(1)'}}>{w}</span>;})}
    </div></div>);
};

const SceneView:React.FC<{scene:SoloScene;index:number}> =({scene,index})=>{
  const f=useCurrentFrame(); const {fps}=useVideoConfig();
  const local=f-scene.startFrame; const dur=Math.max(1,scene.endFrame-scene.startFrame);
  const p=Math.max(0,Math.min(1,local/dur));
  const fade=interpolate(local,[-5,10],[0,1],clamp);
  const slide=spring({frame:local-6,fps,config:{damping:16,stiffness:140}});
  const rail=spring({frame:local-10,fps,config:{damping:15,stiffness:120}});
  const zoom=1.02+p*0.09;
  const panY=(p-0.5)*(index%2===0?-36:36);
  const shake=scene.motion==='shake'?interpolate(local,[0,6,30],[0,12,0],clamp)*Math.sin(local*2.4):0;
  const flash=scene.motion==='flash'?interpolate(local,[0,3,16],[0.65,0.3,0],clamp):0;
  const ai=arcIdx(scene.arc);
  const hue=[265,250,220,190,150,200,35,0,280,320][ai];
  const counterTo=scene.counterTo??42;
  const counterVal=Math.round(interpolate(local,[24,Math.min(dur-30,120)],[1,counterTo],clamp));
  return (<AbsoluteFill style={{opacity:fade,overflow:'hidden',background:`linear-gradient(135deg,hsl(${hue},72%,10%) 0%,hsl(${(hue+50)%360},78%,5%) 55%,#030208 100%)`,fontFamily:'Arial, sans-serif'}}>
    {/* code background: dot grid + diagonal shards, colour per arc */}
    <div style={{position:'absolute',inset:0,backgroundImage:'radial-gradient(rgba(255,255,255,0.14) 2px, transparent 2px)',backgroundSize:'44px 44px',opacity:0.5}}/>
    {[0,1,2,3].map(k=>(<div key={k} style={{position:'absolute',left:1180+k*190,top:-260,width:90,height:1500,background:scene.color,opacity:0.07+k*0.02,transform:`rotate(24deg) translateY(${Math.sin((f+k*30)/40)*26}px)`}}/>))}
    {/* particles baseline */}
    {Array.from({length:scene.motion==='particles'?38:16},(_,k)=>{
      const x=((k*173+index*97)%1920)+Math.sin((f+k*40)/36)*30;
      const y=1080-(((k*211+index*61)+f*(1.5+(k%5)*0.35))%1180);
      const r=2+(k%4);
      return <div key={k} style={{position:'absolute',left:x,top:y,width:r*2,height:r*2,borderRadius:'50%',background:scene.color,opacity:0.35+0.55*Math.abs(Math.sin((f+k*23)/24)),boxShadow:`0 0 ${r*7}px ${scene.color}`}}/>;
    })}
    {scene.motion==='speedlines'&&(<svg width={1920} height={1080} style={{position:'absolute',inset:0,opacity:interpolate(local,[0,16,160],[0,0.85,0.45],clamp)}}>
      {Array.from({length:42},(_,k)=>{const ang=(k/42)*Math.PI*2+((k*37+index*13)%10)/40;const r0=520+((k*131+f*26)%280);const len=140+((k*71)%200);
        return <line key={k} x1={1240+Math.cos(ang)*r0} y1={500+Math.sin(ang)*r0*0.6} x2={1240+Math.cos(ang)*(r0+len)} y2={500+Math.sin(ang)*(r0+len)*0.6} stroke={scene.color} strokeWidth={k%5===0?5:2.5} opacity={0.15+0.4*Math.abs(Math.sin((f+k*17)/8))}/>;})}
    </svg>)}
    {/* LEFT RAIL */}
    <div style={{position:'absolute',left:64,top:56,width:560,bottom:170,transform:`translateX(${(1-rail)*-70}px)`,opacity:rail,zIndex:20,display:'flex',flexDirection:'column'}}>
      <div style={{color:scene.color,fontSize:30,fontWeight:900,letterSpacing:4}}>SOLO LEVELING RAGNAROK</div>
      <div style={{marginTop:14,alignSelf:'flex-start',background:scene.color,color:'#0a0618',fontSize:30,fontWeight:900,padding:'8px 20px',borderRadius:10,letterSpacing:1}}>{scene.arc}</div>
      <div style={{marginTop:30,color:'#fff',fontSize:64,fontWeight:900,lineHeight:1.08,textShadow:'0 4px 24px rgba(0,0,0,0.7)'}}>{scene.label}</div>
      <div style={{marginTop:26,width:150,height:8,background:scene.color,borderRadius:4,transform:`scaleX(${interpolate(local,[12,42],[0,1],clamp)})`,transformOrigin:'left'}}/>
      <div style={{marginTop:26,color:'#e8e4ff',fontSize:32,fontWeight:700,lineHeight:1.3}}>{scene.subject}</div>
      <div style={{marginTop:'auto'}}>
        <div style={{display:'flex',gap:7}}>{ARCS.map((a,k)=>(<div key={a} style={{flex:1,height:12,borderRadius:6,background:k<=ai?scene.color:'rgba(255,255,255,0.18)'}}/>))}</div>
        <div style={{marginTop:12,color:'rgba(255,255,255,0.75)',fontSize:24,fontWeight:700,letterSpacing:2}}>SCENE {index+1} / {SCENES.length} · SEASON 1</div>
      </div>
    </div>
    {/* RIGHT PANEL CARD — sharp, contained, never cropped */}
    <div style={{position:'absolute',left:690,top:48,width:1166,height:846,transform:`translate(${(1-slide)*90+shake}px,${shake*0.5}px)`,opacity:slide,zIndex:10}}>
      <div style={{position:'absolute',inset:0,borderRadius:28,border:`4px solid ${scene.color}`,boxShadow:`0 0 70px ${scene.color}66, 0 30px 80px rgba(0,0,0,0.65)`,overflow:'hidden',background:'#0a0618'}}>
        <Img src={staticFile(`solo-ragnarok-v3/${scene.image}`)} style={{width:'100%',height:'100%',objectFit:'contain',transform:`scale(${zoom}) translateY(${panY}px)`}}/>
      </div>
      <div style={{position:'absolute',left:26,bottom:24,background:'rgba(4,2,14,0.88)',border:`2px solid ${scene.color}`,color:'#fff',fontSize:30,fontWeight:900,padding:'10px 22px',borderRadius:12,letterSpacing:1}}>{scene.label}</div>
    </div>
    {scene.motion==='system'&&(<div style={{position:'absolute',left:120,top:640,width:470,zIndex:25,background:'rgba(6,18,48,0.94)',border:'3px solid #57b6ff',borderRadius:16,padding:'20px 26px',opacity:interpolate(local,[16,30],[0,1],clamp),transform:`translateY(${interpolate(local,[16,34],[36,0],clamp)}px)`,boxShadow:'0 0 44px rgba(87,182,255,0.55)'}}>
      <div style={{color:'#57b6ff',fontSize:26,fontWeight:900,letterSpacing:4}}>SYSTEM</div>
      <div style={{color:'#fff',fontSize:36,fontWeight:900,marginTop:8,lineHeight:1.15}}>{scene.label}</div></div>)}
    {scene.motion==='counter'&&(<div style={{position:'absolute',left:150,top:620,zIndex:25,textAlign:'center',opacity:interpolate(local,[18,32],[0,1],clamp)}}>
      <div style={{color:scene.color,fontSize:30,fontWeight:900,letterSpacing:5}}>LEVEL</div>
      <div style={{color:'#fff',fontSize:130,fontWeight:900,lineHeight:1,textShadow:`0 0 44px ${scene.color}`}}>{counterVal}</div></div>)}
    {scene.motion==='stamp'&&(<div style={{position:'absolute',right:130,top:110,zIndex:25,border:`6px solid ${scene.color}`,color:scene.color,fontSize:44,fontWeight:900,padding:'10px 28px',borderRadius:14,letterSpacing:2,background:'rgba(4,2,14,0.75)',opacity:interpolate(local,[26,36],[0,1],clamp),transform:`rotate(-8deg) scale(${interpolate(local,[26,38],[1.7,1],clamp)})`}}>{scene.label.split('—')[0].trim()}</div>)}
    {flash>0&&<AbsoluteFill style={{background:'#fff7e0',opacity:flash,zIndex:28}}/>}
    <Captions scene={scene}/>
  </AbsoluteFill>);
};

export const SoloRagnarokV3:React.FC=()=>{
  const f=useCurrentFrame();
  let idx=0; for(let i=0;i<SCENES.length;i++){if(f>=SCENES[i].startFrame)idx=i;}
  const cur=SCENES[idx]; const prev=idx>0?SCENES[idx-1]:null;
  const showPrev=prev&&f<cur.startFrame+10;
  return (<AbsoluteFill style={{background:'#030208'}}>
    {showPrev&&<SceneView scene={prev} index={idx-1}/>}
    {cur&&<SceneView scene={cur} index={idx}/>}
  </AbsoluteFill>);
};
