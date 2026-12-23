import React from 'react';
import {AbsoluteFill,useCurrentFrame,useVideoConfig} from 'remotion';
import {WORDS,SENT_START,TOTAL,type Word} from './words';
import '../../fonts';
const FF='Inter, sans-serif',FB='"Bebas Neue", sans-serif',SAFE=56,W=1080-SAFE*2;
const cl=(v:number)=>Math.max(0,Math.min(1,v)),ease=(v:number)=>1-Math.pow(1-cl(v),3);
const pop=(v:number)=>{const p=cl(v);return Math.max(.01,1+2.2*Math.pow(p-1,3)+1.2*Math.pow(p-1,2));};
const KEY=new Set(['youtube','27','lakh','channels','delete','terminated','spam','scams','deceptive','84.5','percent','mass','uploading','low-quality','auto-generated','misleading','original','research','storytelling','repetitive','low-value','appeal','ai','value','effort','official','data','risk']);
const Caption:React.FC=()=>{const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const s=WORDS.reduce<number>((a,w)=>(t>=w.start-.1&&t<=w.end+.45?w.sent:a),0);if(!s)return null;
 const ws=WORDS.filter(w=>w.sent===s);let cur=ws.findIndex(w=>t>=w.start&&t<w.end);
 if(cur<0)cur=Math.max(0,ws.filter(w=>t>=w.end).length-1);
 const chunk=Math.floor(cur/3)*3,show=ws.slice(chunk,chunk+3);
 return <div style={{position:'absolute',left:SAFE,width:W,bottom:52,display:'flex',justifyContent:'center',zIndex:90}}>
 <div style={{background:'rgba(8,8,14,.95)',borderRadius:999,padding:'15px 30px',fontSize:45,fontWeight:600,fontFamily:FF,color:'#fff',whiteSpace:'nowrap',boxShadow:'0 16px 40px rgba(0,0,0,.4)'}}>
 {show.map((w:Word,i:number)=>{const gi=chunk+i,is=gi===cur,sp=t>=w.start,k=KEY.has(w.w.toLowerCase().replace(/[?,.!:]/g,''));
 return <span key={i} style={is?{background:'#fff',color:'#0B0F19',fontWeight:800,borderRadius:10,padding:'3px 10px',margin:'0 3px'}:{color:k&&sp?'#FFD60A':sp?'#fff':'rgba(255,255,255,.42)',fontWeight:k&&sp?800:600,margin:'0 3px'}}>{w.w}</span>;})}
 </div></div>;};
const SS=[0,SENT_START[1],SENT_START[3],SENT_START[5],SENT_START[7],SENT_START[8],SENT_START[9],SENT_START[10],SENT_START[11],SENT_START[12],SENT_START[13],SENT_START[15],SENT_START[18]];
const BG=['radial-gradient(900px 700px at 50% 28%,#7F1D1D,#0B0510 72%)','linear-gradient(165deg,#111827,#450A0A 60%,#030712)','linear-gradient(170deg,#082F49,#0C4A6E 55%,#111827)','radial-gradient(800px 800px at 50% 42%,#431407,#12060A 75%)','linear-gradient(170deg,#1F2937,#7C2D12 60%,#111827)','linear-gradient(170deg,#170B33,#4C1D95 60%,#111827)','linear-gradient(170deg,#450A0A,#991B1B 55%,#1F2937)','linear-gradient(170deg,#042F2E,#065F46 55%,#0B3B5C)','linear-gradient(170deg,#78350F,#92400E 45%,#1C1917)','linear-gradient(170deg,#0B1026,#14532D 60%,#1E3A8A)','linear-gradient(170deg,#111827,#1E3A8A 60%,#0F172A)','linear-gradient(170deg,#2E1065,#6D28D9 55%,#111827)','radial-gradient(900px 700px at 50% 30%,#14532D,#050B14 72%)'];
const HEAD:[string,string][]=[['2.7 MILLION+','CHANNELS GONE!'],['YOUR ACCOUNT','IS TERMINATED!'],['APRIL – JUNE 2026','OFFICIAL DATA'],['84.5%','SPAM + SCAMS'],['MASS','UPLOADING'],['LOW-VALUE','+ REPETITIVE'],['MISLEADING','VIEWERS'],['CHANNEL','KAISE BACHAYEN?'],['ORIGINAL','RESEARCH'],['REAL VALUE.','ORIGINAL STORY.'],['REVIEW →','APPEAL'],['AI IS A TOOL.','VALUE MATTERS.'],['IS YOUR','CHANNEL SAFE?']];
const Chip:React.FC<{label:string;color:string;left:number;top:number;lt:number;delay:number;rot?:number;size?:number}>=({label,color,left,top,lt,delay,rot=0,size=58})=>
 <div style={{position:'absolute',left,top,zIndex:30,background:color,color:'#fff',fontFamily:FB,fontSize:size,letterSpacing:2,padding:'8px 28px',borderRadius:20,border:'6px solid #fff',boxShadow:'0 22px 50px rgba(0,0,0,.45)',whiteSpace:'nowrap',transform:`rotate(${rot}deg) scale(${pop((lt-delay)*2.6)})`,opacity:cl((lt-delay)*3)}}>{label}</div>;
const Person:React.FC<{left:number;top:number;scale?:number;shirt:string;shock?:boolean}>=({left,top,scale=1,shirt,shock=false})=>{
 const f=useCurrentFrame(),bob=Math.sin(f/11)*7;
 return <div style={{position:'absolute',left,top,width:300,height:520,transform:`scale(${scale}) translateY(${bob}px)`,transformOrigin:'top left',zIndex:15}}>
 <div style={{position:'absolute',left:78,top:380,width:52,height:140,background:'#1E3A8A',borderRadius:24,transform:'rotate(6deg)'}}/>
 <div style={{position:'absolute',left:168,top:380,width:52,height:140,background:'#172554',borderRadius:24,transform:'rotate(-6deg)'}}/>
 <div style={{position:'absolute',left:52,top:190,width:196,height:220,background:`linear-gradient(180deg,${shirt},rgba(0,0,0,.28))`,borderRadius:'70px 70px 44px 44px',boxShadow:'0 24px 50px rgba(0,0,0,.35)'}}/>
 <div style={{position:'absolute',left:8,top:215,width:44,height:180,background:'#F2C49B',borderRadius:22,transform:`rotate(${shock?150:24+Math.sin(f/14)*7}deg)`,transformOrigin:'50% 8%'}}/>
 <div style={{position:'absolute',left:238,top:215,width:44,height:180,background:'#F2C49B',borderRadius:22,transform:`rotate(${shock?-150:-24+Math.sin(f/13)*8}deg)`,transformOrigin:'50% 8%'}}/>
 <div style={{position:'absolute',left:70,top:18,width:160,height:172,borderRadius:'50%',background:'#F2C49B',transform:`rotate(${Math.sin(f/17)*5}deg)`,transformOrigin:'50% 90%'}}>
 <div style={{position:'absolute',left:6,top:-8,width:148,height:74,borderRadius:'80px 80px 30px 30px',background:'#1F2937'}}/>
 <div style={{position:'absolute',left:44,top:88,width:16,height:shock?30:22,borderRadius:8,background:'#111827'}}/>
 <div style={{position:'absolute',right:44,top:88,width:16,height:shock?30:22,borderRadius:8,background:'#111827'}}/>
 {shock?<div style={{position:'absolute',left:64,top:122,width:32,height:38,borderRadius:'50%',background:'#7C2D12'}}/>:<div style={{position:'absolute',left:52,top:122,width:56,height:28,borderBottom:'8px solid #9A3412',borderRadius:'50%'}}/>}
 </div></div>;};
const Card:React.FC<{lt:number;delay:number;left:number;top:number;width:number;title:string;color:string;sub?:string}>=({lt,delay,left,top,width,title,color,sub})=>
 <div style={{position:'absolute',left,top,width,zIndex:12,background:'linear-gradient(160deg,#1E293B,#0F172A)',border:`5px solid ${color}`,borderRadius:28,padding:'24px 26px',boxSizing:'border-box',boxShadow:'0 30px 70px rgba(0,0,0,.5)',transform:`translateY(${(1-ease((lt-delay)*2))*70}px) scale(${.94+.06*ease((lt-delay)*2)})`,opacity:ease((lt-delay)*2.4)}}>
 <div style={{color:'#fff',fontFamily:FB,fontSize:56,letterSpacing:1,lineHeight:1}}>{title}</div>
 {sub&&<div style={{color:'#CBD5E1',fontFamily:FF,fontSize:30,fontWeight:700,marginTop:10}}>{sub}</div>}</div>;
const PlayCard:React.FC<{left:number;top:number;width:number;color:string;lt:number;delay:number;label?:string;cross?:boolean}>=({left,top,width,color,lt,delay,label,cross})=>{
 const f=useCurrentFrame();
 return <div style={{position:'absolute',left,top,width,height:width*.62,zIndex:10,borderRadius:24,background:`linear-gradient(145deg,${color},rgba(0,0,0,.55))`,border:'5px solid rgba(255,255,255,.85)',boxShadow:'0 26px 60px rgba(0,0,0,.5)',opacity:ease((lt-delay)*2.4),transform:`translateY(${Math.sin(f/13+left)*8+(1-ease((lt-delay)*2))*60}px) rotate(${Math.sin(left)*3}deg)`,overflow:'hidden'}}>
 <div style={{position:'absolute',left:'50%',top:'50%',transform:'translate(-50%,-50%)',width:74,height:54,borderRadius:16,background:'#DC2626',color:'#fff',fontSize:34,textAlign:'center',lineHeight:'54px'}}>▶</div>
 {label&&<div style={{position:'absolute',left:16,bottom:12,color:'#fff',fontFamily:FB,fontSize:34,letterSpacing:1}}>{label}</div>}
 {cross&&<div style={{position:'absolute',inset:0,color:'#EF4444',fontSize:width*.55,textAlign:'center',lineHeight:`${width*.62}px`,fontWeight:900}}>✕</div>}
 </div>;};
const Counter:React.FC<{lt:number;target:number;top:number;label:string}>=({lt,target,top,label})=>{
 const v=Math.floor(target*ease(lt/2.6));
 return <div style={{position:'absolute',left:SAFE,width:W,top,zIndex:20,textAlign:'center'}}>
 <div style={{fontFamily:FB,fontSize:150,color:'#fff',letterSpacing:2,textShadow:'0 0 50px rgba(239,68,68,.8),0 18px 40px rgba(0,0,0,.6)',lineHeight:1}}>{v.toLocaleString('en-US')}</div>
 <div style={{fontFamily:FB,fontSize:54,color:'#FCA5A5',letterSpacing:4}}>{label}</div></div>;};
const SceneBody:React.FC<{scene:number;lt:number}>=({scene,lt})=>{
 const f=useCurrentFrame();
 if(scene===0)return <><Counter lt={lt} target={2732395} top={560} label="CHANNELS REMOVED"/>
  {[0,1,2,3,4,5].map(i=><PlayCard key={i} lt={lt} delay={.2+i*.18} left={90+(i%3)*310} top={920+Math.floor(i/3)*250} width={270} color={['#7C3AED','#0369A1','#B45309','#065F46','#9D174D','#1D4ED8'][i]} cross={lt>2.2}/>)}
  <Person left={390} top={1330} scale={.62} shirt="#DC2626" shock/></>;
 if(scene===1)return <><Card lt={lt} delay={.1} left={90} top={560} width={900} title="⚠ YOUR ACCOUNT IS TERMINATED" color="#EF4444" sub="Community Guidelines violation"/>
  <Chip label="NO CLAIM?" color="#374151" left={110} top={850} lt={lt} delay={1.2} rot={-4}/>
  <Chip label="NO STRIKE?" color="#374151" left={560} top={850} lt={lt} delay={1.7} rot={3}/>
  <Person left={390} top={1020} scale={.95} shirt="#374151" shock/></>;
 if(scene===2)return <><Card lt={lt} delay={.1} left={90} top={520} width={900} title="▶ YouTube Transparency Report" color="#38BDF8" sub="Community Guidelines Enforcement"/>
  <Counter lt={Math.max(0,lt-1.4)} target={2732395} top={820} label="CHANNELS REMOVED"/>
  <Chip label="SOURCE: OFFICIAL DATA" color="#0369A1" left={215} top={1160} lt={lt} delay={2.4} size={50}/>
  {[0,1,2].map(i=><div key={i} style={{position:'absolute',left:140+i*300,top:1330,width:240,height:26,borderRadius:13,background:'rgba(56,189,248,.35)',overflow:'hidden',zIndex:10}}><div style={{width:`${ease(lt/3-i*.15)*100}%`,height:'100%',background:'#38BDF8'}}/></div>)}</>;
 if(scene===3){const p=ease(lt/2.4)*.845,C=2*Math.PI*300;
  return <><div style={{position:'absolute',left:190,top:540,zIndex:12}}>
  <svg width={700} height={700}><circle cx={350} cy={350} r={300} fill="none" stroke="rgba(255,255,255,.14)" strokeWidth={92}/>
  <circle cx={350} cy={350} r={300} fill="none" stroke="#EF4444" strokeWidth={92} strokeDasharray={`${p*C} ${C}`} transform="rotate(-90 350 350)" strokeLinecap="round"/></svg>
  <div style={{position:'absolute',inset:0,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center'}}>
  <div style={{fontFamily:FB,fontSize:170,color:'#fff',lineHeight:1}}>{(84.5*ease(lt/2.4)).toFixed(1)}%</div>
  <div style={{fontFamily:FF,fontSize:34,fontWeight:800,color:'#FCA5A5'}}>of all removals</div></div></div>
  <Chip label="SPAM" color="#DC2626" left={90} top={1300} lt={lt} delay={1.6}/>
  <Chip label="SCAMS" color="#EA580C" left={400} top={1300} lt={lt} delay={2.0}/>
  <Chip label="DECEPTIVE" color="#B45309" left={700} top={1300} lt={lt} delay={2.4}/></>;}
 if(scene===4)return <>{[0,1,2,3,4,5,6,7].map(i=>{const x=((f*4+i*280)%1250)-140;
   return <PlayCard key={i} lt={lt} delay={0} left={x} top={700+(i%2)*330} width={250} color="#7C2D12" label="SAME VIDEO"/>;})}
  <div style={{position:'absolute',left:60,top:1060,width:960,height:34,borderRadius:17,background:'#374151',zIndex:8}}/>
  <div style={{position:'absolute',left:60,top:1390,width:960,height:34,borderRadius:17,background:'#374151',zIndex:8}}/>
  <Chip label="UPLOAD ↑ UPLOAD ↑ UPLOAD ↑" color="#DC2626" left={170} top={1520} lt={lt} delay={.8} size={50}/></>;
 if(scene===5)return <>{[0,1,2,3,4,5,6,7,8].map(i=><PlayCard key={i} lt={lt} delay={i*.16} left={95+(i%3)*305} top={560+Math.floor(i/3)*270} width={275} color="#4C1D95" label="COPY"/>)}
  <Chip label="IDENTICAL LAYOUT" color="#6D28D9" left={250} top={1450} lt={lt} delay={1.8}/></>;
 if(scene===6)return <><Card lt={lt} delay={.1} left={110} top={560} width={860} title="🎁 FREE GIVEAWAY!!!" color="#F59E0B" sub="Click this link now → bit.ly/…"/>
  <Card lt={lt} delay={1.0} left={110} top={880} width={860} title="⚠ MISLEADING LINK" color="#EF4444" sub="Viewers ko dhoka = channel risk"/>
  <Person left={390} top={1180} scale={.8} shirt="#B45309" shock/></>;
 if(scene===7)return <><div style={{position:'absolute',left:SAFE,width:W,top:600,textAlign:'center',fontFamily:FB,fontSize:300,color:'#FACC15',zIndex:15,textShadow:'0 24px 60px rgba(0,0,0,.6)',transform:`scale(${pop(lt*1.6)})`}}>?</div>
  <Chip label="1 ORIGINAL" color="#059669" left={120} top={1080} lt={lt} delay={.7}/>
  <Chip label="2 VALUE" color="#0284C7" left={420} top={1080} lt={lt} delay={1.0}/>
  <Chip label="3 HONEST" color="#7C3AED" left={700} top={1080} lt={lt} delay={1.3}/></>;
 if(scene===8)return <><Card lt={lt} delay={.1} left={90} top={560} width={900} title="🔎 RESEARCH NOTES" color="#F59E0B" sub="Sources • facts • apni script"/>
  {[0,1,2].map(i=><div key={i} style={{position:'absolute',left:150,top:880+i*120,width:780,height:34,borderRadius:17,background:'rgba(255,255,255,.16)',zIndex:10,overflow:'hidden'}}><div style={{width:`${ease(lt/2.5-i*.2)*100}%`,height:'100%',background:'#FACC15'}}/></div>)}
  <Person left={120} top={1230} scale={.72} shirt="#92400E"/>
  <Chip label="COPY ✕" color="#DC2626" left={620} top={1350} lt={lt} delay={1.6}/></>;
 if(scene===9)return <>{[0,1,2,3].map(i=><PlayCard key={i} lt={lt} delay={i*.35} left={100+(i%2)*460} top={560+Math.floor(i/2)*330} width={420} color={['#065F46','#1D4ED8','#9D174D','#B45309'][i]} label={['MAP','DATA','STORY','TIMELINE'][i]}/>)}
  <Chip label="HAR SCENE ALAG" color="#059669" left={270} top={1400} lt={lt} delay={1.8}/></>;
 if(scene===10)return <><Card lt={lt} delay={.1} left={90} top={560} width={900} title="▶ YouTube Studio" color="#38BDF8" sub="Channel terminated — review your case"/>
  <div style={{position:'absolute',left:290,top:920,zIndex:20,background:'#2563EB',color:'#fff',fontFamily:FB,fontSize:72,letterSpacing:2,padding:'18px 60px',borderRadius:999,border:'6px solid #fff',boxShadow:'0 0 60px rgba(37,99,235,.8)',transform:`scale(${pop((lt-1.2)*2.2)})`,opacity:cl((lt-1.2)*3)}}>START APPEAL</div>
  <div style={{position:'absolute',left:640+Math.sin(f/8)*14,top:1060,zIndex:25,fontSize:84,transform:'rotate(-18deg)'}}>👆</div>
  <Chip label="PROPER CONTEXT DO" color="#1D4ED8" left={250} top={1330} lt={lt} delay={2.2}/></>;
 if(scene===11)return <>{['AI VISUAL','VOICEOVER','RESEARCH','ANIMATION','SFX'].map((l,i)=>
   <div key={l} style={{position:'absolute',left:150+i*36,top:600+i*150,width:720,zIndex:10+i,background:['#6D28D9','#0369A1','#B45309','#065F46','#9D174D'][i],borderRadius:24,padding:'22px 34px',color:'#fff',fontFamily:FB,fontSize:58,letterSpacing:2,border:'5px solid rgba(255,255,255,.8)',boxShadow:'0 26px 60px rgba(0,0,0,.5)',transform:`translateX(${(1-ease((lt-i*.55)*2))*-160}px)`,opacity:ease((lt-i*.55)*2.4)}}>{l}</div>)}
  <Chip label="AI ≠ VIOLATION" color="#059669" left={300} top={1480} lt={lt} delay={3.2}/></>;
 return <><Person left={390} top={620} scale={1.0} shirt="#059669"/>
  {[0,1,2].map(i=><PlayCard key={i} lt={lt} delay={.4+i*.3} left={90+i*310} top={1220} width={280} color={['#065F46','#1D4ED8','#7C3AED'][i]} label="ORIGINAL"/>)}
  <Chip label="💬 COMMENT KARO" color="#059669" left={300} top={1500} lt={lt} delay={2.2}/></>;
};
export const DeletedChannels:React.FC=()=>{const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 let scene=0;SS.forEach((s,i)=>{if(t>=s)scene=i;});const lt=t-SS[scene];
 const head=HEAD[scene];
 return <AbsoluteFill style={{background:BG[scene],fontFamily:FF,overflow:'hidden'}}>
 {Array.from({length:26}).map((_,i)=><div key={i} style={{position:'absolute',left:(i*173)%1080,top:((i*291+f*(1+i%3))%1920),width:7,height:7,borderRadius:4,background:'rgba(255,255,255,.35)'}}/>)}
 <div style={{position:'absolute',left:SAFE,width:W,top:86,zIndex:40,textAlign:'center',transform:`translateY(${(1-ease(lt*2.4))*-50}px)`,opacity:ease(lt*3)}}>
 <div style={{fontFamily:FB,fontSize:118,color:'#fff',lineHeight:.95,letterSpacing:2,textShadow:'0 16px 44px rgba(0,0,0,.65)'}}>{head[0]}</div>
 <div style={{fontFamily:FB,fontSize:118,color:'#FFD60A',lineHeight:.95,letterSpacing:2,textShadow:'0 16px 44px rgba(0,0,0,.65)'}}>{head[1]}</div></div>
 <SceneBody scene={scene} lt={lt}/>
 <Caption/>
 <div style={{display:'none'}}>{TOTAL}</div>
 </AbsoluteFill>;};
