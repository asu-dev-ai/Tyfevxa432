import React from 'react';
import {AbsoluteFill,Img,staticFile,useCurrentFrame,useVideoConfig} from 'remotion';
import {WORDS,SENT_START,SENT_DUR,type Word} from './words';
import '../../fonts';
const FF='Inter, sans-serif';const FB='"Bebas Neue", sans-serif';const SAFE=56;const W=1080-SAFE*2;
const cl=(v:number)=>Math.max(0,Math.min(1,v));const ease=(v:number)=>1-Math.pow(1-cl(v),3);
const pop=(v:number)=>{const p=cl(v);return Math.max(.01,1+2.2*Math.pow(p-1,3)+1.2*Math.pow(p-1,2));};
const KEY=new Set(['chaar','ai','agents','dots','openai','chatgpt','goal','apps','background','plus','bees','muse','meta','booking','shopping','free','power','maximum','sau','grok','bot','xai','team','sales','marketing','invoice','premium','tees','mausbot','open','source','computer','creator','plan','permission','test','comment']);
const Caption:React.FC=()=>{const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const s=WORDS.reduce<number>((a,w)=>t>=w.start-.1&&t<=w.end+.4?w.sent:a,0);if(!s)return null;
 const ws=WORDS.filter(w=>w.sent===s);let cur=ws.findIndex(w=>t>=w.start&&t<w.end);if(cur<0)cur=Math.max(0,ws.filter(w=>t>=w.end).length-1);
 const chunk=Math.floor(cur/3)*3;const show=ws.slice(chunk,chunk+3);
 return <div style={{position:'absolute',left:SAFE,width:W,bottom:52,display:'flex',justifyContent:'center',zIndex:90}}><div style={{background:'rgba(8,8,14,.95)',borderRadius:999,padding:'15px 30px',fontSize:45,fontWeight:600,fontFamily:FF,color:'#fff',whiteSpace:'nowrap',boxShadow:'0 16px 40px rgba(0,0,0,.4)'}}>{show.map((w:Word,i:number)=>{const gi=chunk+i;const is=gi===cur;const sp=t>=w.start;const k=KEY.has(w.w.toLowerCase().replace(/[?,.]/g,''));return <span key={i} style={is?{background:'#fff',color:'#0B0F19',fontWeight:800,borderRadius:10,padding:'3px 10px',margin:'0 3px'}:{color:k&&sp?'#FFD60A':sp?'#fff':'rgba(255,255,255,.42)',fontWeight:k&&sp?800:600,margin:'0 3px'}}>{w.w}</span>;})}</div></div>;};
// mascots code-drawn, safe margins, vertical bob only
const ICONS=['ai-agents/dots.png','ai-agents/muse.png','ai-agents/grok.png','ai-agents/mausbot.png'];
const Mascot:React.FC<{kind:number;size?:number;bob?:number;blink?:number}>=({kind,size=340,bob=0})=>(
 <div style={{width:size,height:size,position:'relative',transform:`translateY(${bob}px)`,display:'flex',alignItems:'center',justifyContent:'center'}}>
  <Img src={staticFile(ICONS[kind])} style={{maxWidth:'100%',maxHeight:'100%',objectFit:'contain',borderRadius:36,boxShadow:'0 24px 50px rgba(0,0,0,.35)'}}/>
 </div>);
const AG=[{n:'DOTS',by:'OpenAI',c:'#0284C7',price:'$20',plan:'Plus se shuru'},{n:'MUSE',by:'Meta',c:'#D97706',price:'FREE',plan:'Power $20 · Max $100'},{n:'GROK BOT',by:'xAI',c:'#E2E8F0',price:'$30',plan:'Premium se shuru'},{n:'MAUSBOT',by:'Open Source',c:'#16A34A',price:'FREE',plan:'Sirf AI plan kharcha'}];
const BG=['linear-gradient(160deg,#0F172A,#1E3A8A 60%,#7C2D12)','linear-gradient(160deg,#082F49,#0369A1)','linear-gradient(160deg,#451A03,#B45309)','linear-gradient(160deg,#020617,#334155)','linear-gradient(160deg,#052E16,#15803D)','linear-gradient(160deg,#2E1065,#7C3AED)','linear-gradient(160deg,#450A0A,#B91C1C)','linear-gradient(160deg,#111827,#0F766E)'];
const DotsBg:React.FC<{t:number}>=({t})=><div style={{position:'absolute',inset:0,backgroundImage:'radial-gradient(rgba(255,255,255,.16) 3px,transparent 3px)',backgroundSize:'54px 54px',transform:`translateY(${-(t*18)%54}px)`}}/>;
const Ring:React.FC<{t:number;c:string}>=({t,c})=><div style={{position:'absolute',left:'50%',top:430,width:560,height:560,marginLeft:-280,border:`6px dashed ${c}`,borderRadius:'50%',opacity:.5,transform:`rotate(${t*24}deg)`}}/>;
const Chip:React.FC<{x:number;y:number;at:number;lt:number;bg:string;children:React.ReactNode;fs?:number}>=({x,y,at,lt,bg,children,fs=40})=>{const p=pop((lt-at)/.45);if(lt<at)return null;return <div style={{position:'absolute',left:x,top:y,background:bg,color:'#fff',fontFamily:FF,fontWeight:800,fontSize:fs,padding:'16px 28px',borderRadius:999,transform:`scale(${p})`,boxShadow:'0 18px 40px rgba(0,0,0,.35)',whiteSpace:'nowrap'}}>{children}</div>;};
const Bar:React.FC<{y:number;at:number;lt:number;label:string;val:number;c:string}>=({y,at,lt,label,val,c})=>{const p=ease((lt-at)/.9);if(lt<at)return null;return <div style={{position:'absolute',left:SAFE,top:y,width:W}}><div style={{fontFamily:FF,fontWeight:800,fontSize:38,color:'#fff',marginBottom:10}}>{label}</div><div style={{height:34,background:'rgba(255,255,255,.18)',borderRadius:999}}><div style={{height:'100%',width:`${val*p}%`,background:c,borderRadius:999}}/></div></div>;};
const Price:React.FC<{lt:number;at:number;txt:string;c:string}>=({lt,at,txt,c})=>{const p=pop((lt-at)/.5);if(lt<at)return null;return <div style={{position:'absolute',left:0,right:0,top:1180,textAlign:'center'}}><span style={{display:'inline-block',background:c,color:c==='#E2E8F0'?'#111':'#fff',fontFamily:FB,fontSize:120,letterSpacing:2,padding:'6px 54px',borderRadius:28,transform:`scale(${p}) rotate(-2deg)`,boxShadow:'0 24px 50px rgba(0,0,0,.4)'}}>{txt}</span></div>;};
const Title:React.FC<{lt:number;big:string;small:string;c?:string}>=({lt,big,small,c='#FFD60A'})=>{const p=ease(lt/.6);return <div style={{position:'absolute',left:SAFE,width:W,top:84,textAlign:'center',opacity:p,transform:`translateY(${(1-p)*-50}px)`}}><div style={{fontFamily:FB,fontSize:118,lineHeight:.95,color:'#fff',letterSpacing:2,textShadow:'0 10px 30px rgba(0,0,0,.45)'}}>{big}</div><div style={{fontFamily:FF,fontWeight:800,fontSize:44,color:c,marginTop:14}}>{small}</div></div>;};
export const AiAgents:React.FC=()=>{const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 let scene=0;for(let i=0;i<8;i++)if(t>=SENT_START[i])scene=i;const lt=t-SENT_START[scene];const dur=SENT_DUR[scene];
 const bob=Math.sin(t*3.2)*10;const blink=(t%3.4)/3.4;
 const exit=cl((dur-lt)/.35);
 return <AbsoluteFill style={{background:BG[scene],overflow:'hidden',fontFamily:FF}}>
  <DotsBg t={t}/><Ring t={t} c={scene>=1&&scene<=4?AG[scene-1].c:'#FFD60A'}/>
  <div style={{position:'absolute',inset:0,opacity:Math.min(1,exit+.25)}}>
  {scene===0&&<><Title lt={lt} big="4 NAYE AI AGENTS" small="Kaam khud karenge?"/>
   {AG.map((a,i)=>{const p=pop((lt-.5-i*.28)/.5);return <div key={i} style={{position:'absolute',left:i%2?560:110,top:i<2?470:920,width:410,height:410,background:'rgba(255,255,255,.96)',borderRadius:44,transform:`scale(${Math.max(.01,p)})`,boxShadow:'0 30px 60px rgba(0,0,0,.4)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center'}}><Mascot kind={i} size={250} bob={Math.sin(t*3+i)*7} blink={blink}/><div style={{fontFamily:FB,fontSize:54,color:'#111',letterSpacing:1}}>{a.n}</div></div>;})}
   <Chip x={330} y={1400} at={3.6} lt={lt} bg="#DC2626" fs={46}>FREE vs PAID?</Chip></>}
  {scene>=1&&scene<=4&&(()=>{const a=AG[scene-1];const feats=[['Hamesha ON','Goal do','Apps connect','Background kaam'],['Booking','Shopping','Form bharna','Plan banana'],['Sales bot','Marketing bot','Invoice bot','Poori team'],['Apna computer','Free app','Model tumhara','Data tumhara']][scene-1];
   return <><Title lt={lt} big={a.n} small={a.by} c={a.c==='#E2E8F0'?'#FFD60A':a.c}/>
   <div style={{position:'absolute',left:'50%',top:400,marginLeft:-230}}><div style={{transform:`scale(${pop(lt/.55)})`}}><Mascot kind={scene-1} size={460} bob={bob} blink={blink}/></div></div>
   {feats.map((x,i)=><Chip key={i} x={i%2?560:90} y={930+Math.floor(i/2)*118} at={1.2+i*.85} lt={lt} bg={a.c==='#E2E8F0'?'#334155':a.c} fs={38}>{x}</Chip>)}
   <Price lt={lt} at={dur-2.4} txt={a.price} c={a.c}/>
   <div style={{position:'absolute',left:0,right:0,top:1360,textAlign:'center',fontWeight:800,fontSize:42,color:'#fff',opacity:ease((lt-(dur-1.9))/.5)}}>{a.plan}</div></>;})()}
  {scene===5&&<><Title lt={lt} big="CREATOR PLAN" small="Pehle free, phir paid"/>
   <Bar y={520} at={.6} lt={lt} label="Muse — FREE shuru" val={92} c="#F59E0B"/>
   <Bar y={720} at={1.6} lt={lt} label="MausBot — FREE app" val={86} c="#22C55E"/>
   <Bar y={920} at={2.6} lt={lt} label="Dots Plus — $20" val={58} c="#38BDF8"/>
   <Bar y={1120} at={3.6} lt={lt} label="Grok Bot — $30" val={46} c="#E2E8F0"/>
   <Chip x={250} y={1400} at={5.2} lt={lt} bg="#16A34A" fs={44}>Waqt bache tab paisa lagao</Chip></>}
  {scene===6&&<><Title lt={lt} big="PERMISSION?" small="Har app mat do" c="#FCA5A5"/>
   <div style={{position:'absolute',left:'50%',top:430,marginLeft:-210,transform:`scale(${pop(lt/.5)})`}}><div style={{width:420,height:420,background:'#DC2626',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',fontSize:230,color:'#fff',fontWeight:900,boxShadow:'0 30px 70px rgba(220,38,38,.5)'}}>!</div></div>
   {['Email','Files','Payment','Calendar'].map((x,i)=><Chip key={i} x={i%2?580:110} y={960+Math.floor(i/2)*125} at={1+i*.7} lt={lt} bg="#7F1D1D" fs={40}>{x} 🔒</Chip>)}
   <Chip x={270} y={1400} at={4.2} lt={lt} bg="#111827" fs={44}>Pehle chhota kaam test karo</Chip></>}
  {scene===7&&<><Title lt={lt} big="PEHLE KONSA?" small="Comment mein batao"/>
   {AG.map((a,i)=>{const p=pop((lt-.3-i*.22)/.45);return <div key={i} style={{position:'absolute',left:i%2?560:110,top:i<2?500:930,width:410,height:390,background:'#fff',borderRadius:44,transform:`scale(${Math.max(.01,p)})`,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',boxShadow:'0 30px 60px rgba(0,0,0,.4)'}}><Mascot kind={i} size={230} bob={Math.sin(t*3+i)*6} blink={blink}/><div style={{fontFamily:FB,fontSize:52,color:'#111'}}>{a.n}</div><div style={{fontWeight:900,fontSize:40,color:a.c==='#E2E8F0'?'#334155':a.c}}>{a.price}</div></div>;})}</>}
  </div>
  <div style={{position:'absolute',left:SAFE,top:26,width:W,height:10,background:'rgba(255,255,255,.25)',borderRadius:999,zIndex:80}}><div style={{height:'100%',width:`${(scene+cl(lt/dur))/8*100}%`,background:'#FFD60A',borderRadius:999}}/></div>
  <Caption/>
 </AbsoluteFill>;};
