import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useFrame, useThree} from '@react-three/fiber';
import '../../fonts';
const FF='Inter, sans-serif';
const clamp01=(v:number)=>Math.max(0,Math.min(1,v));
const ramp=(t:number,a:number,b:number)=>clamp01((t-a)/(b-a));
const smooth=(x:number)=>x*x*(3-2*x);
const lerp=(a:number,b:number,p:number)=>a+(b-a)*p;
export const STARTS=[0.25,6.255,12.485,19.103,25.139,30.434,37.246,43.734,49.577,55.517];
const DURS=[4.855,5.08,5.468,4.887,4.145,5.661,5.339,4.693,4.79,7.661];
const LINES=[
'In my town, every shadow points north. Every single one. Except mine. Hus, hus, hus.',
'This morning, my shadow pointed at the old blue door. And nobody had lived there for ten years.',
'I walked closer, and my shadow walked faster, like it already knew the way home. Hus, hus, hus.',
'Then a red car stopped beside me. Nobody was driving. And its shadow pointed straight at me.',
'I ran past the bakery, jumped over the fence, and my shadow jumped before I did.',
'At the blue door, three knocks came from inside. Knock. Knock. Knock. Hus, hus, hus.',
'The door opened slowly. And a smaller me stood there, smiling with my exact face.',
'He whispered, you left me here last summer. And tonight, I walk home instead of you.',
'I grabbed his hand. The street lights flickered. And suddenly, both our shadows pointed north.',
'So tell me, if your shadow waved at you tomorrow, would you wave back? Hus, hus, hus. Subscribe for more stories with On Top Documentary.'];
type W={w:string;start:number;end:number;sent:number;hus?:boolean};
const WORDS:W[]=[];
LINES.forEach((line,si)=>{const ws=line.split(' ');ws.forEach((w,i)=>WORDS.push({w,sent:si,start:STARTS[si]+DURS[si]*i/ws.length,end:STARTS[si]+DURS[si]*(i+1)/ws.length,hus:/hus/i.test(w)}));});
const Captions:React.FC=()=>{const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const cur=WORDS.findIndex(w=>t>=w.start&&t<w.end);const idx=cur>=0?cur:WORDS.filter(w=>t>=w.end).length-1;
 if(idx<0||t>64.2)return null;const sent=WORDS[idx].sent;const ws=WORDS.filter(w=>w.sent===sent);const local=ws.indexOf(WORDS[idx]);
 const chunk=Math.floor(local/3)*3;const show=ws.slice(chunk,chunk+3);
 return <div style={{position:'absolute',left:0,right:0,bottom:80,display:'flex',justifyContent:'center',zIndex:40,padding:'0 36px'}}>
  <div style={{fontFamily:FF,fontWeight:900,fontSize:76,lineHeight:1.12,textAlign:'center',textTransform:'uppercase',textShadow:'0 6px 0 rgba(0,0,0,.85),0 14px 44px rgba(0,0,0,.7)'}}>
  {show.map((w,i)=>{const isCur=chunk+i===local;return <span key={i} style={{color:w.hus?'#FF3B30':isCur?'#FFE600':'#fff',margin:'0 18px',display:'inline-block',transform:isCur?'scale(1.05) rotate(-2deg)':'scale(1)'}}>{w.w}</span>;})}
  </div></div>;};
const Pop:React.FC<{text:string;at:number;color?:string;size?:number;top?:number}>=({text,at,color='#FFE600',size=104,top=200})=>{
 const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;const p=clamp01((t-at)/.28);
 if(p<=0||t>at+1.7)return null;const s=p<.7?.5+(1-Math.pow(1-p/.7,3))*.68:1.18-.18*((p-.7)/.3);
 return <div style={{position:'absolute',top,left:0,right:0,textAlign:'center',zIndex:35,transform:`scale(${s}) rotate(-3deg)`,opacity:p}}>
 <span style={{fontFamily:FF,fontWeight:900,fontSize:size,color,letterSpacing:2,textTransform:'uppercase',textShadow:'0 7px 0 rgba(0,0,0,.9)',WebkitTextStroke:'3px rgba(0,0,0,.85)'}}>{text}</span></div>;};
const Hus:React.FC=()=>{const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const cur=WORDS.filter(w=>w.hus&&t>=w.start&&t<w.start+1.1);
 if(!cur.length)return null;const n=cur.length;
 return <div style={{position:'absolute',bottom:470,left:0,right:0,textAlign:'center',zIndex:36,fontFamily:FF,fontWeight:900,fontSize:92,letterSpacing:10,color:'#fff',textShadow:'0 6px 0 rgba(0,0,0,.9)'}}>{Array.from({length:n},()=>'HUS').join(' ')}</div>;};

const Box:React.FC<{p:[number,number,number];s:[number,number,number];c:string;r?:[number,number,number];rough?:number;op?:number}>=({p,s,c,r,rough=.85,op})=>(
 <mesh position={p} rotation={r} castShadow receiveShadow><boxGeometry args={s}/><meshStandardMaterial color={c} roughness={rough} transparent={op!==undefined} opacity={op??1}/></mesh>);
const Cyl:React.FC<{p:[number,number,number];rad:number;h:number;c:string;r?:[number,number,number]}>=({p,rad,h,c,r})=>(
 <mesh position={p} rotation={r} castShadow receiveShadow><cylinderGeometry args={[rad,rad,h,14]}/><meshStandardMaterial color={c} roughness={.9}/></mesh>);

/* kid with expressions: mood 0 normal 1 scared(wide eyes O mouth) 2 smile 3 whisper */
const Kid:React.FC<{t:number;amp:number;phase:number;armUp:number;wave:number;headDown:number;mood:number;scale?:number;shirt?:string;hold?:number}>=({t,amp,phase,armUp,wave,headDown,mood,scale=1,shirt='#12b5a5',hold=0})=>{
 const swing=Math.sin(phase)*.8*amp;const bob=Math.abs(Math.cos(phase))*.08*amp;
 const waveRot=wave>0?-2.95+Math.sin(t*14)*.45*wave:0;
 const eyeH=mood===1?.22:.14;const mouthW=mood===1?.1:mood===2?.3:.2;const mouthH=mood===1?.16:mood===3?.06:.05;
 return <group scale={scale} position={[0,bob,0]}>
  {[-1,1].map(side=><group key={side} position={[side*.17,.78,0]} rotation={[side*swing,0,0]}>
   <Box p={[0,-.32,0]} s={[.26,.64,.3]} c="#2b3a67"/><Box p={[0,-.72,.07]} s={[.28,.14,.44]} c="#e63946"/></group>)}
  <Box p={[0,1.18,0]} s={[.72,.82,.42]} c={shirt}/><Box p={[0,1.18,.22]} s={[.4,.5,.03]} c="#0e9488"/>
  <Box p={[0,1.52,.22]} s={[.72,.1,.03]} c="#ffd23f"/>
  <group position={[-.47,1.5,0]} rotation={[swing-armUp*2.4-hold*1.2,0,.12+armUp*.5+hold*.7]}>
   <Box p={[0,-.3,0]} s={[.24,.62,.28]} c={shirt}/><Box p={[0,-.68,0]} s={[.24,.18,.26]} c="#f2c094"/></group>
  <group position={[.47,1.5,0]} rotation={wave>0?[0,0,waveRot]:[-swing-armUp*2.4,0,-.12-armUp*.5]}>
   <Box p={[0,-.3,0]} s={[.24,.62,.28]} c={shirt}/><Box p={[0,-.68,0]} s={[.24,.18,.26]} c="#f2c094"/></group>
  <group position={[0,1.62,0]} rotation={[headDown*.55,Math.sin(t*.9)*.08,0]}>
   <Box p={[0,.34,0]} s={[.66,.62,.6]} c="#f2c094"/>
   <Box p={[0,.68,-.03]} s={[.72,.2,.66]} c="#5b3a1e"/><Box p={[0,.52,.28]} s={[.72,.16,.08]} c="#5b3a1e"/>
   <Box p={[-.34,.42,-.05]} s={[.06,.24,.3]} c="#5b3a1e"/><Box p={[.34,.42,-.05]} s={[.06,.24,.3]} c="#5b3a1e"/>
   <Box p={[-.16,.36,.31]} s={[.1,eyeH,.03]} c="#fff"/><Box p={[.16,.36,.31]} s={[.1,eyeH,.03]} c="#fff"/>
   <Box p={[-.16,.34,.33]} s={[.055,.09,.02]} c="#1a1a1a"/><Box p={[.16,.34,.33]} s={[.055,.09,.02]} c="#1a1a1a"/>
   <Box p={[-.16,.5,.32]} s={[.14,.035,.02]} c="#5b3a1e" r={[0,0,mood===1?.35:.1]}/>
   <Box p={[.16,.5,.32]} s={[.14,.035,.02]} c="#5b3a1e" r={[0,0,mood===1?-.35:-.1]}/>
   <Box p={[0,.24,.32]} s={[.07,.09,.03]} c="#e0a878"/>
   <Box p={[0,.12,.31]} s={[mouthW,mouthH,.03]} c="#8a4b2a"/>
   <Box p={[-.26,.2,.31]} s={[.11,.08,.02]} c="#f4a6a0"/><Box p={[.26,.2,.31]} s={[.11,.08,.02]} c="#f4a6a0"/>
   <Box p={[-.36,.34,0]} s={[.07,.16,.14]} c="#f2c094"/><Box p={[.36,.34,0]} s={[.07,.16,.14]} c="#f2c094"/>
  </group></group>;};

const House:React.FC<{x:number;z:number;wall:string;roof:string;door?:string;s?:number;doorOpen?:number;glow?:number}>=({x,z,wall,roof,door='#7a4a21',s=1,doorOpen=0,glow=0})=>(
 <group position={[x,0,z]} scale={s}>
  <Box p={[0,1.1,0]} s={[2.4,2.2,2]} c={wall}/>
  <mesh position={[0,2.75,0]} rotation={[0,Math.PI/4,0]} castShadow><coneGeometry args={[2.05,1.15,4]}/><meshStandardMaterial color={roof} roughness={.9} flatShading/></mesh>
  <Box p={[.75,2.9,-.4]} s={[.34,.7,.34]} c="#b08968"/>
  {glow>0&&<Box p={[0,.7,.9]} s={[.7,1.4,.1]} c="#ffe98a" op={glow}/>}
  <group position={[-.31,.65,1.02]} rotation={[0,-doorOpen*1.9,0]}>
   <Box p={[.31,0,0]} s={[.62,1.3,.08]} c={door}/><Box p={[.5,0,.06]} s={[.09,.09,.06]} c="#ffd23f"/>
   <Box p={[.31,.38,.05]} s={[.4,.34,.03]} c="#38b6ff" rough={.25}/></group>
  <Box p={[0,.06,1.25]} s={[1,.12,.5]} c="#cbbfa5"/>
  {[-.72,.72].map((wx,i)=><group key={i}><Box p={[wx,1.45,1.02]} s={[.58,.58,.06]} c="#fff"/>
   <Box p={[wx,1.45,1.05]} s={[.48,.48,.04]} c={glow>0?'#ffe98a':'#bfe8ff'} rough={.2}/>
   <Box p={[wx,1.45,1.08]} s={[.05,.48,.02]} c="#fff"/><Box p={[wx,1.45,1.08]} s={[.48,.05,.02]} c="#fff"/>
   <Box p={[wx,1.1,1.12]} s={[.66,.1,.16]} c="#e63946"/></group>)}
 </group>);
const Tree:React.FC<{x:number;z:number;s?:number;c?:string}>=({x,z,s=1,c='#2e9e4f'})=>(
 <group position={[x,0,z]} scale={s}><Cyl p={[0,.55,0]} rad={.15} h={1.1} c="#7a4a21"/>
 <Box p={[0,1.55,0]} s={[1.05,1.05,1.05]} c={c}/><Box p={[.3,2.15,.15]} s={[.7,.7,.7]} c="#37b85c"/>
 <Box p={[-.35,1.9,-.2]} s={[.55,.55,.55]} c="#278a43"/>
 {[[-.3,1.4,.55],[.25,1.75,.5],[0,1.2,.55]].map((p,i)=><mesh key={i} position={p as [number,number,number]}><sphereGeometry args={[.09,10,8]}/><meshStandardMaterial color="#e63946"/></mesh>)}
 </group>);
const Lamp:React.FC<{x:number;z:number;on:number}>=({x,z,on})=>(
 <group position={[x,0,z]}><Cyl p={[0,1.3,0]} rad={.06} h={2.6} c="#2f3542"/>
 <Box p={[0,2.72,0]} s={[.34,.42,.34]} c="#2f3542"/>
 <mesh position={[0,2.72,0]}><sphereGeometry args={[.15,14,10]}/><meshBasicMaterial color={on>.5?'#ffe98a':'#9db4c0'}/></mesh>
 {on>.5&&<pointLight position={[0,2.7,.4]} intensity={6} distance={5} color="#ffd98a"/>}</group>);
const Fence:React.FC<{x:number;z:number;n:number}>=({x,z,n})=>(
 <group position={[x,0,z]}>{Array.from({length:n},(_,i)=><Box key={i} p={[i*.42,.42,0]} s={[.16,.84,.07]} c="#fff7e6"/>)}
 <Box p={[(n-1)*.21,.62,-.05]} s={[n*.42,.1,.05]} c="#f1e3c8"/><Box p={[(n-1)*.21,.28,-.05]} s={[n*.42,.1,.05]} c="#f1e3c8"/></group>);
const Car:React.FC<{x:number;z:number;dir:number;t:number;c:string;speed?:number}>=({x,z,dir,t,c,speed=9})=>{
 const wr=-dir*t*speed;
 return <group position={[x,0,z]} rotation={[0,dir>0?0:Math.PI,0]}>
  <Box p={[0,.52,0]} s={[2.3,.55,1.05]} c={c} rough={.35}/><Box p={[-.1,.98,0]} s={[1.25,.5,.95]} c={c} rough={.35}/>
  <Box p={[-.1,1,.49]} s={[1.1,.38,.04]} c="#bfe8ff" rough={.15}/><Box p={[-.1,1,-.49]} s={[1.1,.38,.04]} c="#bfe8ff" rough={.15}/>
  <Box p={[1.16,.55,.32]} s={[.06,.18,.24]} c="#ffe98a"/><Box p={[1.16,.55,-.32]} s={[.06,.18,.24]} c="#ffe98a"/>
  <Box p={[-1.16,.55,.32]} s={[.06,.16,.22]} c="#ff2222"/><Box p={[-1.16,.55,-.32]} s={[.06,.16,.22]} c="#ff2222"/>
  {[[.78,.55],[.78,-.55],[-.78,.55],[-.78,-.55]].map(([wx,wz],i)=>(
   <group key={i} position={[wx,.3,wz]} rotation={[0,0,wr]}>
    <mesh rotation={[Math.PI/2,0,0]} castShadow><cylinderGeometry args={[.3,.3,.22,20]}/><meshStandardMaterial color="#1c1c22" roughness={.9}/></mesh>
    <Box p={[0,0,wz>0?.12:-.12]} s={[.42,.1,.03]} c="#cfd6dd"/><Box p={[0,0,wz>0?.12:-.12]} s={[.1,.42,.03]} c="#cfd6dd"/></group>))}
 </group>;};
const ShadowFig:React.FC<{x:number;z:number;dir:number;len:number;wave:number;t:number;op?:number}>=({x,z,dir,len,wave,t,op=.55})=>{
 const rot=dir>0?0:Math.PI;
 return <group position={[x,.02,z]} rotation={[0,rot,0]}>
  <mesh rotation={[-Math.PI/2,0,0]} position={[len*.5,0,0]} scale={[len,.62,1]}>
   <circleGeometry args={[.55,28]}/><meshBasicMaterial color="#14301f" transparent opacity={op}/></mesh>
  <group position={[len*.95,.01,0]} rotation={[0,wave>0?Math.sin(t*10)*.55*wave:0,0]}>
   <mesh rotation={[-Math.PI/2,0,0]} position={[.42,0,0]}><planeGeometry args={[.85,.17]}/>
   <meshBasicMaterial color="#14301f" transparent opacity={op}/></mesh></group></group>;};

const sceneOf=(t:number)=>{let s=0;STARTS.forEach((st,i)=>{if(t>=st)s=i;});return s;};
const CameraRig:React.FC<{t:number;kidX:number;scene:number}>=({t,kidX,scene})=>{
 const camera=useThree(s=>s.camera);
 useFrame(()=>{const zoom=[8.0,7.4,7.6,6.8,7.8,7.2,6.6,6.5,7.4,7.6][scene];
  const px=kidX+Math.sin(t*.35)*.7;const py=1.55+Math.sin(t*.5)*.18;
  camera.position.lerp({x:px,y:py,z:zoom} as never,.06);
  camera.lookAt(kidX+.3,1.25,0);});
 return null;};

const Scene:React.FC<{t:number}>=({t})=>{
 const scene=sceneOf(t);const lt=t-STARTS[scene];
 // kid x per scene (continuous-ish path)
 const X=[-3.2,-1.2,.6,1.6,3.0,4.35,4.35,4.35,4.1,3.6];
 const prevX=scene===0?-4.4:X[scene-1];
 const moveP=smooth(ramp(lt,0,[5,5.5,5.5,2,4.2,2.5,1,1,2,3][scene]));
 const kidX=lerp(prevX,X[scene],moveP);
 const moving=[1,1,1,.4,1,.3,0,0,.3,.3][scene]*(lt<4.5?1:.3);
 const jump=scene===4?Math.sin(clamp01((lt-1.6)/1.2)*Math.PI)*.85:0;
 const phase=t*(scene===4?11:7);
 const armUp=(scene===0&&lt>3.4)||(scene===5&&lt>2)?smooth(ramp(lt,scene===0?3.4:2,scene===0?3.8:2.4)):0;
 const wave=scene===9&&lt>2.2?smooth(ramp(lt,2.2,2.6)):0;
 const headDown=scene===0||scene===1?.7:scene===6?.3:0;
 const mood=scene===3||scene===6||scene===7?1:scene===8||scene===9?2:0;
 const hold=scene===8?smooth(ramp(lt,.8,1.4)):0;
 const doorOpen=scene>=6?smooth(ramp(t,STARTS[6]+.4,STARTS[6]+2.2)):0;
 const glow=scene>=6?.85:0;
 const miniOut=scene>=6?smooth(ramp(t,STARTS[6]+1.2,STARTS[6]+3)):0;
 const miniX=lerp(4.6,3.35,miniOut)+(scene===8?-.25:0);
 const carX=scene===3?lerp(9,kidX+2.6,smooth(ramp(lt,0,1.6))):scene>3?lerp(4.2,-11,ramp(t,STARTS[4],STARTS[4]+3)):lerp(10,-10,ramp(t,1,5));
 const lampOn=scene===8?(Math.sin(t*22)>0?1:0):scene>=6?1:0;
 const dusk=smooth(ramp(t,STARTS[5],STARTS[7]));
 const sky=dusk>.5?'#5b6fb8':'#8fd3f4';
 return <>
  <color attach="background" args={[sky]}/><fog attach="fog" args={[sky,18,40]}/>
  <hemisphereLight args={['#ffffff','#7fae6a',1.05-dusk*.3]}/>
  <directionalLight position={[6,10,5]} intensity={2.3-dusk*.9} color="#fff3df" castShadow
   shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-12} shadow-camera-right={12}
   shadow-camera-top={12} shadow-camera-bottom={-12} shadow-bias={-0.0004}/>
  <directionalLight position={[-6,4,-4]} intensity={.7} color="#cfe4ff"/>
  <CameraRig t={t} kidX={kidX} scene={scene}/>
  {/* distant parallax hills + houses */}
  {[-11,-6,0,6,11].map((hx,i)=><mesh key={i} position={[hx,1.2,-13]}><coneGeometry args={[4.5,3.4,7]}/><meshStandardMaterial color={i%2?'#6fae7d':'#5d9c6e'} flatShading roughness={1}/></mesh>)}
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.02,0]} receiveShadow><planeGeometry args={[52,32]}/><meshStandardMaterial color="#58b368" roughness={1}/></mesh>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,0,2.6]} receiveShadow><planeGeometry args={[52,2.6]}/><meshStandardMaterial color="#3c4048" roughness={1}/></mesh>
  {Array.from({length:20},(_,i)=><mesh key={i} rotation={[-Math.PI/2,0,0]} position={[-19+i*2,.012,2.6]} receiveShadow><planeGeometry args={[1.1,.14]}/><meshStandardMaterial color="#ffd23f"/></mesh>)}
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,.005,.95]} receiveShadow><planeGeometry args={[52,.85]}/><meshStandardMaterial color="#d8d3c3"/></mesh>
  {/* houses row */}
  <House x={-7.4} z={-3.6} wall="#ffe3b3" roof="#c94f4f"/>
  <House x={-4.6} z={-3.9} wall="#cde7ff" roof="#4f6dc9" s={.92}/>
  <House x={-1.8} z={-3.6} wall="#ffd6e0" roof="#8a4f9e" s={1.05}/>
  {/* bakery */}
  <group position={[1.1,0,-3.7]}><House x={0} z={0} wall="#fff1d6" roof="#e07b39" s={1.02}/>
   <Box p={[0,2.05,1.1]} s={[1.9,.42,.12]} c="#e63946"/><Box p={[0,2.05,1.17]} s={[1.5,.2,.03]} c="#fff"/>
   <Box p={[-.7,.75,1.15]} s={[.5,.5,.08]} c="#f4a259"/><Box p={[.7,.75,1.15]} s={[.5,.5,.08]} c="#bc6c25"/></group>
  <House x={4.6} z={-3.3} wall="#fff6e5" roof="#3f7d5a" door="#1450c8" s={1.2} doorOpen={doorOpen} glow={glow}/>
  <House x={7.6} z={-3.8} wall="#e6ffd6" roof="#c97b4f" s={.95}/>
  <House x={10.2} z={-3.6} wall="#e0e7ff" roof="#5b5bd6"/>
  <Tree x={-6} z={-1.7}/><Tree x={-3.1} z={-1.9} s={.85}/><Tree x={-.4} z={-1.7} s={1.1}/><Tree x={2.6} z={-1.8}/><Tree x={6.4} z={-1.7} s={1.05}/><Tree x={9} z={-1.9} s={.9}/>
  <Fence x={-5.6} z={-.9} n={7}/><Fence x={.2} z={-.9} n={6}/><Fence x={5.9} z={-.9} n={7}/>
  <Lamp x={-4.2} z={1.55} on={lampOn}/><Lamp x={.4} z={1.55} on={lampOn}/><Lamp x={5.2} z={1.55} on={lampOn}/>
  {/* mailbox, bins, flowers, bushes */}
  <group position={[3.55,0,-1.2]}><Cyl p={[0,.4,0]} rad={.05} h={.8} c="#555"/><Box p={[0,.95,0]} s={[.55,.4,.45]} c="#1450c8"/><Box p={[.3,1.1,0]} s={[.06,.3,.06]} c="#e63946"/></group>
  <Cyl p={[-2.2,.35,1.4]} rad={.28} h={.7} c="#3f7d5a"/><Cyl p={[6.9,.35,1.4]} rad={.28} h={.7} c="#6c757d"/>
  {Array.from({length:26},(_,i)=><mesh key={i} position={[-9+i*.75,.12,-.35+((i*37)%10)/22]}><sphereGeometry args={[.09,8,6]}/><meshStandardMaterial color={['#ff6b9d','#ffd23f','#ff8c42','#c77dff'][i%4]}/></mesh>)}
  {[-5,-.9,3.1,6.1].map((bx,i)=><Box key={i} p={[bx,.32,-2.1]} s={[.85,.64,.7]} c="#2e8b57"/>)}
  {/* clouds sun moon */}
  {[[-7,6.6,-9],[-1,7.4,-10],[5.5,6.8,-9],[10,7.3,-10]].map(([cx,cy,cz],i)=>(
   <group key={i} position={[cx+Math.sin(t*.22+i)*.6,cy,cz]}><Box p={[0,0,0]} s={[2.3,.7,1]} c="#fff" rough={1}/><Box p={[.7,.4,0]} s={[1.3,.7,.9]} c="#fff" rough={1}/><Box p={[-.7,.32,0]} s={[1.1,.6,.9]} c="#f4f9ff" rough={1}/></group>))}
  <mesh position={[-9,7.8,-10]}><sphereGeometry args={[.85,24,18]}/><meshBasicMaterial color={dusk>.5?'#f4f1de':'#ffd23f'}/></mesh>
  {/* birds */}
  {[0,1,2].map(i=><group key={i} position={[-8+((t*.7+i*2.4)%17),5.6+i*.45,-7]} rotation={[0,Math.PI/2,0]}>
   <Box p={[-.22,Math.sin(t*9+i)*.09,0]} s={[.45,.05,.16]} c="#33415c" r={[0,0,.45]}/>
   <Box p={[.22,Math.sin(t*9+i)*.09,0]} s={[.45,.05,.16]} c="#33415c" r={[0,0,-.45]}/></group>)}
  <Car x={carX} z={3.25} dir={scene===3?-1:scene>3?-1:-1} t={t} c="#e63946" speed={scene===3&&lt>1.6?0:9}/>
  <Car x={lerp(-11,11,ramp(t,STARTS[2],STARTS[2]+4))} z={1.95} dir={1} t={t} c="#ffb703"/>
  {/* shadows: normal ones point north (-z, drawn as short), kid's points to door */}
  <ShadowFig x={kidX} z={.35} dir={scene>=8?-1:1} len={scene>=8?1.5:2.1} wave={scene===9?1:scene===0?.6:0} t={t}/>
  {scene>=6&&<ShadowFig x={miniX} z={.1} dir={scene>=8?-1:1} len={1.3} wave={0} t={t} op={.35}/>}
  {scene===3&&<ShadowFig x={carX-1.2} z={2.2} dir={-1} len={2.4} wave={0} t={t} op={.3}/>}
  <group position={[kidX,jump,.35]} rotation={[0,scene>=6?.25:Math.PI/2-.35,0]}>
   <Kid t={t} amp={moving} phase={phase} armUp={armUp} wave={wave} headDown={headDown} mood={mood} hold={hold}/></group>
  {scene>=6&&<group position={[miniX,0,.05]} rotation={[0,-.25,0]}>
   <Kid t={t+2} amp={miniOut<1?.7:0} phase={t*7} armUp={0} wave={scene===9?.8:0} headDown={0} mood={2} scale={.72} shirt="#ff8c42" hold={hold}/></group>}
 </>;};

export const BlockyStory:React.FC=()=>{const frame=useCurrentFrame();const{width,height,fps}=useVideoConfig();const t=frame/fps;
 return <AbsoluteFill style={{background:'#8fd3f4'}}>
  <ThreeCanvas width={width} height={height} shadows camera={{position:[-4.6,3,9.4],fov:46,near:.1,far:100}} gl={{antialias:true}}>
   <Scene t={t}/></ThreeCanvas>
  <Pop text="Every shadow" at={.8} size={94}/><Pop text="points NORTH" at={2.1} size={102} top={340} color="#7CFC00"/>
  <Pop text="EXCEPT MINE!" at={3.5} size={126} color="#FF3B30"/>
  <Pop text="the BLUE DOOR" at={STARTS[1]+2.2} size={100} color="#38B6FF"/>
  <Pop text="10 YEARS EMPTY" at={STARTS[1]+4} size={92} top={340} color="#FFD23F"/>
  <Pop text="NOBODY DRIVING!" at={STARTS[3]+2} size={96} color="#FF3B30"/>
  <Pop text="it JUMPED first!" at={STARTS[4]+2.6} size={96} color="#7CFC00"/>
  <Pop text="KNOCK KNOCK KNOCK" at={STARTS[5]+2.4} size={64}/>
  <Pop text="a SMALLER ME?!" at={STARTS[6]+3} size={104} color="#FF3B30"/>
  <Pop text="TONIGHT, I WALK HOME" at={STARTS[7]+2.4} size={62} color="#C77DFF"/>
  <Pop text="BOTH POINT NORTH" at={STARTS[8]+3.2} size={88} color="#7CFC00"/>
  <Pop text="WOULD YOU WAVE BACK?" at={STARTS[9]+3.4} size={64}/>
  <Hus/><Captions/></AbsoluteFill>;};
