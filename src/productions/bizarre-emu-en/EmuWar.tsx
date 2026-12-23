import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import '../../fonts';
const FF='Inter, sans-serif'; const FB='"Bebas Neue", sans-serif';
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>1-Math.pow(1-clamp(v),3);
const pop=(v:number)=>{const p=clamp(v);return Math.max(.01,1+2.4*Math.pow(p-1,3)+1.4*Math.pow(p-1,2));};
const lerp=(a:number,b:number,p:number)=>a+(b-a)*clamp(p);
// HEAD-SAFE GUARD (2026-12-21 user): whole character (head incl.) inside 44px side margins every frame; no left-right dance/sway.
const SAFE=44; const safeX=(x:number,w:number)=>Math.max(SAFE+w/2,Math.min(1080-SAFE-w/2,x));
export type Word={w:string;start:number;end:number;sent:number};
const KEY=new Set(['1932,','army','birds.','emu:','flightless,','fearless,','20,000','wheat','rabbits','machine','guns.','three','lewis','10,000','failed.','split','jammed.','truck','50','986','december','10,','withdrew.','fences.','won:','comments.','charged...','vanished.','scattering.','ruined.']);
const Caption:React.FC<{words:Word[]}> = ({words})=>{
 const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const sent=words.reduce<number|null>((a,w)=>(t>=w.start-.08&&t<=w.end+.35?w.sent:a),null);
 if(!sent)return null;
 const ws=words.filter(w=>w.sent===sent);
 let cur=ws.findIndex(w=>t>=w.start&&t<w.end);
 if(cur<0){const sp=ws.map((w,i)=>t>=w.end?i:-1).filter(i=>i>=0);cur=sp.length?sp[sp.length-1]:0;}
 const chunk=Math.floor(cur/3)*3;const show=ws.slice(chunk,chunk+3);
 return <div style={{position:'absolute',left:44,width:992,bottom:52,display:'flex',justifyContent:'center',zIndex:60}}>
  <div style={{background:'rgba(10,12,16,.93)',borderRadius:26,padding:'18px 34px',fontSize:48,fontWeight:650,fontFamily:FF,color:'#fff',whiteSpace:'nowrap',boxShadow:'0 18px 44px rgba(0,0,0,.45)',borderBottom:'6px solid #FFD60A'}}>
  {show.map((w,i)=>{const gi=chunk+i;const isCur=gi===cur;const spoken=t>=w.start;const key=KEY.has(w.w.toLowerCase());
   return <span key={i} style={isCur?{background:'#fff',color:'#0B0F19',fontWeight:850,borderRadius:11,padding:'3px 11px',margin:'0 5px'}:{color:key&&spoken?'#FFD60A':spoken?'#fff':'rgba(255,255,255,.45)',fontWeight:key&&spoken?850:650,margin:'0 5px'}}>{w.w}</span>;})}
  </div></div>;
};
// Ready-made animated characters from GitHub (see METADATA.md):
// emu 5-frame run cycle + Lewis gun + helmet: AliBehpour3Ds/The_Great_Emu_war_JamGame (MIT)
// soldier poses + rabbit: Kenney CC0 via shorepine/kenney
const Emu:React.FC<{x:number;feet:number;h:number;t:number;speed?:number;flip?:boolean;phase?:number;helmet?:boolean;lean?:number;z?:number}> =
({x,feet,h,t,speed=9,flip,phase=0,helmet,lean=0,z=10})=>{
 const idx=Math.floor(t*speed+phase)%5;
 const bob=Math.abs(Math.sin(t*speed*Math.PI/2.5+phase))*-h*0.018; const cx=safeX(x,h);
 return <div style={{position:'absolute',left:cx-h/2,top:feet-h*0.925+bob,width:h,height:h,transform:`scaleX(${flip?-1:1})`,transformOrigin:'50% 92%',zIndex:z}}>
  <div style={{position:'absolute',left:h*0.14,bottom:h*0.045,width:h*0.72,height:h*0.055,borderRadius:'50%',background:'rgba(60,35,10,.30)'}}/>
  <Img src={staticFile(`bizarre-emu-en/emu${idx}.png`)} style={{width:'100%',height:'100%'}}/>
  {helmet&&<Img src={staticFile(`bizarre-emu-en/helmet${idx}.png`)} style={{position:'absolute',left:0,top:0,width:'100%',height:'100%'}}/>}
 </div>;};
const Soldier:React.FC<{x:number;feet:number;h:number;t:number;pose:string;flip?:boolean;phase?:number;lean?:number}> =
({x,feet,h,t,pose,flip,phase=0,lean=0})=>{
 let name='soldier_'+pose; let bob=0;
 if(pose==='walk'){name=Math.floor(t*6+phase)%2?'soldier_walk2':'soldier_walk1';bob=Math.abs(Math.sin(t*6*Math.PI+phase))*-h*0.02;}
 else if(pose==='run'){name=Math.floor(t*9+phase)%2?'soldier_walk2':'soldier_walk1';bob=Math.abs(Math.sin(t*9*Math.PI+phase))*-h*0.035;}
 else if(pose==='hold'){name=Math.floor(t*7+phase)%2?'soldier_hold2':'soldier_hold1';}
 else if(pose==='cheer'){name='soldier_cheer1';bob=0;}
 else if(pose==='action'){name=Math.floor(t*6+phase)%2?'soldier_action2':'soldier_action1';}
 else bob=Math.sin(t*2.4+phase)*h*0.008;
 const w=h*400/550; const cx=safeX(x,w);
 return <div style={{position:'absolute',left:cx-w/2,top:feet-h+bob,width:w,height:h,transform:`scaleX(${flip?-1:1})`,transformOrigin:'50% 100%',zIndex:12}}>
  <div style={{position:'absolute',left:w*0.16,bottom:-4,width:w*0.68,height:h*0.045,borderRadius:'50%',background:'rgba(60,35,10,.30)'}}/>
  <Img src={staticFile(`bizarre-emu-en/${name}.png`)} style={{width:'100%',height:'100%'}}/>
 </div>;};
const Gun:React.FC<{x:number;y:number;w:number;flip?:boolean;recoil?:number;shake?:number;t:number}> =
({x,y,w,flip,recoil=0,shake=0,t})=>{
 const h=w*380/620; const cx=safeX(x,w); const sx=shake?Math.sin(t*55)*7*shake:0; const sy=shake?Math.cos(t*47)*4*shake:0;
 return <div style={{position:'absolute',left:cx-w/2+sx-(flip?-recoil:recoil),top:y-h/2+sy,width:w,height:h,transform:`scaleX(${flip?-1:1}) rotate(-2deg)`,zIndex:20}}>
  <Img src={staticFile('bizarre-emu-en/gun.png')} style={{width:'100%',height:'100%'}}/>
 </div>;};
const Flash:React.FC<{x:number;y:number;s:number;on:boolean}> = ({x,y,s,on})=> on?
 <svg width={s*2} height={s*2} viewBox="-100 -100 200 200" style={{position:'absolute',left:x-s,top:y-s,zIndex:30}}>
  <path d="M0-95 L18-28 L88-52 L34-6 L95 22 L28 24 L52 88 L4 34 L-38 90 L-24 22 L-92 34 L-34-4 L-86-56 L-20-28Z" fill="#FFD60A" stroke="#F97316" strokeWidth="7"/>
 </svg>:null;
const Dust:React.FC<{x:number;y:number;t:number;phase?:number;big?:number}> = ({x,y,t,phase=0,big=1})=>{
 const cyc=((t*1.6+phase)%1+1)%1;
 return <div style={{position:'absolute',left:x-70*big*cyc-30,top:y-46*big*cyc,width:(60+110*cyc)*big,height:(34+52*cyc)*big,borderRadius:'50%',background:'rgba(222,184,135,.55)',opacity:.75*(1-cyc),filter:'blur(3px)'}}/>;
};
const SpeedLines:React.FC<{t:number;y:number;dir?:number}> = ({t,y,dir=1})=>(
 <>{[0,1,2,3].map(i=>{const p=((t*1.15+i*0.27)%1+1)%1;const x=dir>0?lerp(980,60,p):lerp(60,980,p);
  return <div key={i} style={{position:'absolute',left:x,top:y+i*86,width:190,height:13,borderRadius:8,background:'rgba(255,255,255,.75)',opacity:.85*(1-p)}}/>;})}</>);
const WheatRow:React.FC<{t:number;y:number;fall?:number;xs:number[]}> = ({t,y,fall=0,xs})=>(
 <svg width="1080" height="520" viewBox="0 0 1080 520" style={{position:'absolute',left:0,top:y-520,zIndex:5}}>
  {xs.map((x,i)=>{const sway=Math.sin(t*2+i*1.3)*4;const f=fall&&i%2===0?fall*46:0;
   return <g key={i} transform={`translate(${x} 520) rotate(${sway+f})`} stroke="#E8B93C" strokeWidth="10" strokeLinecap="round">
    <path d="M0 0 L0 -300" fill="none"/>
    {[-278,-238,-198,-158].map((yy,j)=><g key={j}><path d={`M0 ${yy} q-48-18-56-64`} fill="none"/><path d={`M0 ${yy} q48-18 56-64`} fill="none"/></g>)}
   </g>;})}
 </svg>);
const Fence:React.FC<{y:number;broken?:number;build?:number;t:number}> = ({y,broken=0,build=1,t})=>{
 const posts=[90,270,450,630,810,960];
 return <svg width="1080" height="420" viewBox="0 0 1080 420" style={{position:'absolute',left:0,top:y-420,zIndex:6}}>
  {posts.map((x,i)=>{const bp=build>=1?1:clamp(build*6-i);const br=broken&&i===2?broken*38:broken&&i===3?-broken*22:0;
   return <g key={i} transform={`translate(${x} 420) rotate(${br}) scale(1 ${Math.max(.01,pop(bp))})`}>
    <rect x="-17" y="-300" width="34" height="300" rx="9" fill="#7A5230"/>
    <rect x="-17" y="-300" width="34" height="26" rx="9" fill="#96683C"/>
   </g>;})}
  {[0,1].map(r=>{const yy=r===0?-238:-118;
   return <g key={r}>
    <rect x="40" y={420+yy} width="1000" height="26" rx="11" fill="#96683C" opacity={build>=1?1:clamp(build*2)}/>
    {broken>0&&<rect x="430" y={420+yy} width="220" height="26" rx="11" fill="#7A5230" transform={`rotate(${broken*16} 540 ${420+yy})`}/>}
   </g>;})}
 </svg>;};
const Rabbit:React.FC<{x:number;feet:number;h:number;t:number;phase?:number;flip?:boolean}> =
({x,feet,h,t,phase=0,flip})=>{
 const hop=Math.abs(Math.sin(t*4.6+phase)); const w=h*411/552; const cx=safeX(x,w);
 return <div style={{position:'absolute',left:cx-w/2,top:feet-h-hop*105,width:w,height:h,transform:`scaleX(${flip?-1:1}) scaleY(${1-hop*0.07})`,transformOrigin:'50% 100%',zIndex:11}}>
  <div style={{position:'absolute',left:w*0.18,bottom:-6+hop*105,width:w*0.64,height:20,borderRadius:'50%',background:'rgba(60,35,10,.28)'}}/>
  <Img src={staticFile('bizarre-emu-en/rabbit.png')} style={{width:'100%',height:'100%'}}/>
 </div>;};
const Truck:React.FC<{x:number;feet:number;t:number}> = ({x,feet,t})=>{
 const bounce=Math.abs(Math.sin(t*11))*7; const rot=(t*420)%360;
 const wheel=(cx:number)=>(<g transform={`translate(${cx} 0)`}>
   <circle r="62" fill="#22262B"/><circle r="34" fill="#9AA3AD"/>
   <g transform={`rotate(${rot})`} stroke="#4B5563" strokeWidth="13" strokeLinecap="round">
    <path d="M-30 0 H30 M0 -30 V30 M-21-21 L21 21 M21-21 L-21 21"/></g>
   <circle r="11" fill="#374151"/></g>);
 return <svg width="820" height="430" viewBox="0 0 820 430" style={{position:'absolute',left:safeX(x,820)-410,top:feet-368-bounce,zIndex:8}}>
  <rect x="30" y="118" width="470" height="150" rx="16" fill="#5A6248"/>
  <rect x="30" y="88" width="470" height="42" rx="12" fill="#48513B"/>
  {[90,190,290,390].map(xx=><rect key={xx} x={xx} y="118" width="20" height="150" fill="#48513B"/>)}
  <path d="M500 268 L500 128 Q500 96 538 92 L640 84 Q690 82 716 128 L764 208 Q786 246 752 268Z" fill="#6B7355"/>
  <path d="M540 118 L628 112 Q662 112 682 146 L700 182 L540 182Z" fill="#BAE6FD"/>
  <rect x="500" y="238" width="272" height="30" rx="12" fill="#48513B"/>
  <circle cx="752" cy="222" r="17" fill="#FFE9A8"/>
  <g transform="translate(0 330)">{wheel(170)}{wheel(620)}</g>
 </svg>;};
const Chip:React.FC<{value:number;unit?:string;lt:number}> = ({value,unit,lt})=>{
 const n=Math.round(value*ease((lt-0.55)/1.4));
 return <div style={{position:'absolute',left:0,right:0,top:104,display:'flex',justifyContent:'center',zIndex:40,transform:`scale(${pop((lt-0.45)/0.45)})`}}>
  <div style={{background:'rgba(10,12,16,.92)',borderRadius:30,padding:'10px 44px 2px',fontFamily:FB,fontSize:104,letterSpacing:3,color:'#FFD60A',boxShadow:'0 22px 50px rgba(0,0,0,.4)',border:'4px solid rgba(255,255,255,.35)'}}>
   {n.toLocaleString('en-US')}{unit?<span style={{fontSize:52,color:'#fff'}}> {unit}</span>:null}
  </div></div>;};
// sky top, sky bottom, hill, ground, sun x, sun y, ground scroll speed
const PAL:[string,string,string,string,number,number,number][]=[
 ['#7C2D12','#FDBA74','#9A3412','#B45309',820,300,260],
 ['#0EA5E9','#BAE6FD','#38BDF8','#D97706',240,260,420],
 ['#F59E0B','#FDE68A','#D97706','#B45309',860,240,520],
 ['#B45309','#FCD34D','#92400E','#A16207',200,300,380],
 ['#16A34A','#BBF7D0','#15803D','#A16207',840,260,300],
 ['#64748B','#E2E8F0','#475569','#B45309',260,280,180],
 ['#2563EB','#BFDBFE','#1D4ED8','#B45309',820,250,340],
 ['#991B1B','#FCA5A5','#7F1D1D','#92400E',540,230,620],
 ['#0F766E','#99F6E4','#115E59','#A16207',230,260,460],
 ['#92400E','#FED7AA','#78350F','#92400E',850,270,700],
 ['#0284C7','#E0F2FE','#0369A1','#D97706',880,240,900],
 ['#475569','#CBD5E1','#334155','#78716C',250,280,160],
 ['#7C2D12','#FB923C','#9A3412','#92400E',540,420,240],
 ['#15803D','#DCFCE7','#166534','#A16207',840,250,200],
 ['#9A3412','#FDE68A','#C2410C','#B45309',540,300,320]];
const GROUND=1210;
export const EmuWar:React.FC<{words:Word[];starts:number[];scenes:string[]}> = ({words,starts,scenes})=>{
 const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 let idx=0;starts.forEach((s,i)=>{if(t>=s-.05)idx=i;});
 const lt=t-starts[idx];const scene=scenes[idx];
 const pal=PAL[idx%PAL.length];
 const enter=ease(lt/0.55);
 const fire=(Math.sin(t*16)>0.55);
 const recoil=fire?16:0;
 const scroll=(t*pal[6])%180;
 return <AbsoluteFill style={{background:`linear-gradient(180deg, ${pal[0]} 0%, ${pal[1]} 58%, ${pal[1]} 100%)`,fontFamily:FF,overflow:'hidden'}}>
  {/* sun + clouds */}
  <div style={{position:'absolute',left:pal[4]-105,top:pal[5]-105,width:210,height:210,borderRadius:'50%',background:'radial-gradient(circle,#FFF7CC 0%,#FFD60A 62%,rgba(255,214,10,0) 72%)',opacity:.95}}/>
  {[0,1,2].map(i=>{const cx=((i*430+t*(14+i*7))%1050)-40;
   return <div key={i} style={{position:'absolute',left:cx,top:190+i*150,width:250,height:64,borderRadius:999,background:'rgba(255,255,255,.72)',filter:'blur(2px)'}}/>;})}
  {/* hills */}
  <svg width="1080" height="760" viewBox="0 0 1080 620" style={{position:'absolute',left:0,top:GROUND-700}}>
   <path d={`M0 620 L0 330 Q ${270+Math.sin(t*.25)*24} 150 540 300 Q 820 440 1080 260 L1080 620Z`} fill={pal[2]} opacity=".55"/>
   <path d={`M0 620 L0 470 Q 300 330 600 450 Q 880 550 1080 430 L1080 620Z`} fill={pal[2]} opacity=".8"/>
  </svg>
  {/* ground */}
  <div style={{position:'absolute',left:0,right:0,top:GROUND,height:1920-GROUND,background:`linear-gradient(180deg, ${pal[3]} 0%, #78350F 130%)`}}/>
  <div style={{position:'absolute',left:0,right:0,top:GROUND,height:16,background:'rgba(255,255,255,.35)'}}/>
  {Array.from({length:8}).map((_,i)=><div key={i} style={{position:'absolute',left:i*180-scroll,top:GROUND+120+(i%3)*95,width:104,height:15,borderRadius:8,background:'rgba(255,237,213,.5)'}}/>)}
  {Array.from({length:10}).map((_,i)=><div key={'g'+i} style={{position:'absolute',left:((i*137-scroll*1.4)%1180+1180)%1180-50,top:GROUND+44+(i%4)*70,width:9,height:42,borderRadius:6,background:'rgba(120,72,20,.65)',transform:`rotate(${Math.sin(t*3+i)*9}deg)`}}/>)}
  <div style={{position:'absolute',inset:0,opacity:enter}}>
  {scene==='hook'&&<>
    <Dust x={300} y={GROUND-8} t={t}/><Dust x={790} y={GROUND-8} t={t} phase={.5}/>
    <Soldier x={lerp(255,320,ease(lt/1.25))} feet={GROUND+34} h={560} t={t} pose={lt<1.3?'walk':'action'}/>
    <Emu x={lerp(700,675,ease(lt/1.25))} feet={GROUND+44} h={680} t={t} flip speed={lt<1.3?9:3.2}/>
    {lt>1.45&&<Flash x={540} y={GROUND-430} s={78*pop((lt-1.45)/.4)} on={lt<2.6}/>}
  </>}
  {scene==='emu'&&<>
    <SpeedLines t={t} y={560}/>
    <Dust x={430} y={GROUND-6} t={t} big={1.3}/>
    <Emu x={510} feet={GROUND+50} h={880} t={t} speed={10}/>
    <Soldier x={855} feet={GROUND+34} h={470} t={t} pose="hurt" flip/>
  </>}
  {scene==='flock'&&<>
    <Chip value={20000} lt={lt}/>
    <WheatRow t={t} y={GROUND+150} xs={[80,240,840,1000]}/>
    <Emu x={260} feet={GROUND-122} h={430} t={t} speed={9} phase={1}/>
    <Emu x={795} feet={GROUND-122} h={400} t={t} speed={9.6} phase={3}/>
    <Dust x={520} y={GROUND-4} t={t} big={1.4}/>
    <Emu x={545} feet={GROUND+62} h={780} t={t} speed={9.3} phase={2}/>
  </>}
  {scene==='wheat'&&<>
    <Fence y={GROUND+96} broken={ease((lt-1.7)/0.8)} t={t}/>
    <WheatRow t={t} y={GROUND+170} fall={ease((lt-1.1)/1.2)} xs={[90,230,370,720,860,990]}/>
    <Dust x={540} y={GROUND-4} t={t} big={1.25}/>
    <Emu x={lerp(395,685,ease(lt/3.4))} feet={GROUND+44} h={700} t={t} speed={8.6}/>
  </>}
  {scene==='rabbits'&&<>
    <Fence y={GROUND+80} broken={1} t={t}/>
    <Rabbit x={lerp(180,430,ease(lt/2.8))} feet={GROUND+72} h={360} t={t}/>
    <Rabbit x={lerp(330,640,ease((lt-.5)/2.8))} feet={GROUND+104} h={320} t={t} phase={2}/>
    <Rabbit x={lerp(520,850,ease((lt-1)/2.8))} feet={GROUND+66} h={340} t={t} phase={4}/>
    <Emu x={815} feet={GROUND-58} h={430} t={t} speed={5} flip/>
  </>}
  {scene==='farmer'&&<>
    <WheatRow t={t} y={GROUND+150} xs={[80,200,880,1000]}/>
    <Soldier x={400} feet={GROUND+40} h={560} t={t} pose="talk"/>
    {lt>1.5&&<div style={{transform:`scale(${pop((lt-1.5)/.45)})`,transformOrigin:'705px 825px'}}>
      <Gun x={705} y={825} w={430} t={t}/></div>}
    <Emu x={805} feet={GROUND-24} h={460} t={t} speed={4.4} flip/>
  </>}
  {scene==='soldiers'&&<>
    <Chip value={10000} lt={lt}/>
    <Soldier x={lerp(215,270,ease(lt/1.5))} feet={GROUND+22} h={470} t={t} pose="walk" phase={1}/>
    <Soldier x={lerp(380,540,ease(lt/1.5))} feet={GROUND+58} h={540} t={t} pose="walk"/>
    <Soldier x={lerp(560,800,ease(lt/1.5))} feet={GROUND+22} h={470} t={t} pose="walk" phase={2}/>
    {lt>2.1&&<><Gun x={695} y={GROUND-185} w={300} t={t}/><Gun x={900} y={GROUND-170} w={270} t={t}/></>}
  </>}
  {scene==='scatter'&&<>
    <Soldier x={250} feet={GROUND+36} h={500} t={t} pose="hold"/>
    <Gun x={420} y={GROUND-245} w={390} t={t} recoil={recoil}/>
    <Flash x={625} y={GROUND-258} s={62} on={fire&&lt>0.7&&lt<3.6}/>
    <Emu x={lerp(620,750,ease(lt/2.6))} feet={GROUND+30} h={560} t={t} speed={11}/>
    <Emu x={lerp(640,430,ease((lt-.4)/2.6))} feet={GROUND-70} h={420} t={t} speed={11} flip phase={2}/>
    <Emu x={lerp(760,600,ease((lt-.8)/2.6))} feet={GROUND+92} h={470} t={t} speed={11.6} phase={4}/>
    <Dust x={700} y={GROUND-4} t={t} big={1.3}/>
  </>}
  {scene==='jam'&&<>
    <div style={{position:'absolute',left:120,top:GROUND-58,width:840,height:190,borderRadius:'50%',background:'radial-gradient(ellipse at 50% 40%, #7DD3FC 0%, #0284C7 72%)',opacity:.95}}/>
    {[0,1].map(i=>{const p=((t*.55+i*.5)%1+1)%1;
     return <div key={i} style={{position:'absolute',left:540-(140+p*300),top:GROUND+6-p*34,width:(140+p*300)*2,height:54+p*62,borderRadius:'50%',border:'7px solid rgba(255,255,255,.65)',opacity:.8*(1-p)}}/>;})}
    <Soldier x={255} feet={GROUND+118} h={490} t={t} pose={lt>2.6?'hurt':'hold'}/>
    <Gun x={425} y={GROUND-128} w={390} t={t} recoil={lt<2.6?recoil:0} shake={lt>2.6?1:0}/>
    <Flash x={630} y={GROUND-141} s={58} on={fire&&lt>0.8&&lt<2.6}/>
    <Emu x={lerp(760,690,ease(lt/3.2))} feet={GROUND-24} h={540} t={t} speed={10} flip/>
    <Emu x={lerp(760,520,ease((lt-.6)/3.2))} feet={GROUND-96} h={430} t={t} speed={10.6} flip phase={3}/>
    {lt>2.7&&<svg width="190" height="190" viewBox="-100 -100 200 200" style={{position:'absolute',left:500,top:GROUND-540,transform:`scale(${pop((lt-2.7)/.4)}) rotate(-8deg)`,zIndex:35}}>
      <circle r="88" fill="#DC2626" stroke="#fff" strokeWidth="10"/>
      <path d="M-46-46 L46 46 M46-46 L-46 46" stroke="#fff" strokeWidth="26" strokeLinecap="round"/></svg>}
  </>}
  {scene==='truck'&&<>
    <SpeedLines t={t} y={500}/>
    <Dust x={330} y={GROUND+58} t={t} big={1.5}/>
    <Truck x={455} feet={GROUND+74} t={t}/>
    <Soldier x={330} feet={GROUND-168} h={390} t={t} pose="hold"/>
    <Gun x={500} y={GROUND-330} w={350} t={t} recoil={recoil}/>
    <Flash x={688} y={GROUND-343} s={54} on={fire&&lt>1}/>
    <Emu x={785} feet={GROUND+40} h={500} t={t} speed={11.5}/>
  </>}
  {scene==='fast'&&<>
    <Chip value={50} unit="KM/H" lt={lt}/>
    <SpeedLines t={t} y={520}/>
    <Dust x={480} y={GROUND-2} t={t} big={1.6}/>
    <Emu x={540} feet={GROUND+56} h={880} t={t} speed={12} />
    <Soldier x={215} feet={GROUND+30} h={460} t={t} pose="skid"/>
  </>}
  {scene==='report'&&<>
    <Chip value={986} lt={lt}/>
    <WheatRow t={t} y={GROUND+160} fall={1} xs={[70,960]}/>
    <Soldier x={330} feet={GROUND+40} h={540} t={t} pose="hurt"/>
    <Gun x={330} y={GROUND+78} w={360} t={t}/>
    <Emu x={715} feet={GROUND+36} h={640} t={t} speed={4.6}/>
  </>}
  {scene==='withdraw'&&<>
    <Soldier x={lerp(560,250,ease(lt/3.4))} feet={GROUND+30} h={490} t={t} pose="walk" flip/>
    <Soldier x={lerp(760,470,ease(lt/3.4))} feet={GROUND+58} h={530} t={t} pose="walk" flip phase={1.5}/>
    <Emu x={745} feet={GROUND+34} h={580} t={t} speed={3.4} flip/>
  </>}
  {scene==='fence'&&<>
    <Emu x={lerp(320,740,ease(lt/3.8))} feet={GROUND-92} h={520} t={t} speed={8} z={4}/>
    <Fence y={GROUND+118} build={ease(lt/2.6)} t={t}/>
    <Soldier x={210} feet={GROUND+150} h={440} t={t} pose={lt>2.8?'cheer':'action'}/>
  </>}
  {scene==='cta'&&<>
    <Soldier x={260} feet={GROUND+40} h={520} t={t} pose="cheer"/>
    <Dust x={760} y={GROUND-4} t={t}/>
    <Emu x={685} feet={GROUND+48} h={700} t={t} speed={7.5} flip helmet/>
    {lt>1.6&&<svg width="300" height="230" viewBox="0 0 300 230" style={{position:'absolute',left:392,top:300,transform:`scale(${pop((lt-1.6)/.45)}) rotate(-4deg)`,zIndex:35}}>
      <path d="M28 18 H272 Q292 18 292 44 V140 Q292 166 272 166 H120 L58 216 L66 166 H28 Q8 166 8 140 V44 Q8 18 28 18Z" fill="#fff" stroke="#0B0F19" strokeWidth="9"/>
      {[82,150,218].map((cx,i)=><circle key={i} cx={cx} cy={92+Math.sin(t*6+i*1.2)*9} r="21" fill="#0B0F19"/>)}
     </svg>}
  </>}
  </div>
  <Caption words={words}/>
 </AbsoluteFill>;
};
