import React from 'react';
import {AbsoluteFill,useCurrentFrame,useVideoConfig} from 'remotion';
import {WORDS,SENT_START,SENT_DUR,type Word} from './words';
import '../../fonts';
const FF='Inter, sans-serif';const FB='"Bebas Neue", sans-serif';const SAFE=56;const W=1080-SAFE*2;
const cl=(v:number)=>Math.max(0,Math.min(1,v));const ease=(v:number)=>1-Math.pow(1-cl(v),3);
const pop=(v:number)=>{const p=cl(v);return Math.max(.01,1+2.2*Math.pow(p-1,3)+1.2*Math.pow(p-1,2));};
const fmt=(n:number)=>n>=1000000?(n/1000000).toFixed(1)+'M':n>=1000?Math.round(n/1000)+'K':''+Math.round(n);
const KEY=new Set(['video','lakhon','views','account','khatam','tiktok','influencer','had','paar','shock','jhooti','khatarnak','stunt','followers','khush','reach','warning','band','creator','hamesha','karoge']);
const Caption:React.FC=()=>{const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const s=WORDS.reduce<number>((a,w)=>t>=w.start-.1&&t<=w.end+.4?w.sent:a,0);if(!s)return null;
 const ws=WORDS.filter(w=>w.sent===s);let cur=ws.findIndex(w=>t>=w.start&&t<w.end);if(cur<0)cur=Math.max(0,ws.filter(w=>t>=w.end).length-1);
 const chunk=Math.floor(cur/3)*3;const show=ws.slice(chunk,chunk+3);
 return <div style={{position:'absolute',left:SAFE,width:W,bottom:52,display:'flex',justifyContent:'center',zIndex:90}}><div style={{background:'rgba(8,8,14,.95)',borderRadius:999,padding:'15px 30px',fontSize:45,fontWeight:600,fontFamily:FF,color:'#fff',whiteSpace:'nowrap',boxShadow:'0 16px 40px rgba(0,0,0,.4)'}}>{show.map((w:Word,i:number)=>{const gi=chunk+i;const is=gi===cur;const sp=t>=w.start;const k=KEY.has(w.w.toLowerCase().replace(/[?,.]/g,''));return <span key={i} style={is?{background:'#fff',color:'#0B0F19',fontWeight:800,borderRadius:10,padding:'3px 10px',margin:'0 3px'}:{color:k&&sp?'#FFD60A':sp?'#fff':'rgba(255,255,255,.42)',fontWeight:k&&sp?800:600,margin:'0 3px'}}>{w.w}</span>;})}</div></div>;};
const BG=['linear-gradient(160deg,#020617,#7F1D1D 65%,#111827)','linear-gradient(160deg,#0F172A,#155E75)','linear-gradient(160deg,#450A0A,#9A3412)','linear-gradient(160deg,#052E16,#166534 60%,#0F766E)','linear-gradient(160deg,#111827,#7F1D1D)','linear-gradient(160deg,#1E1B4B,#6D28D9)','linear-gradient(160deg,#082F49,#0E7490)'];
const Dots:React.FC<{t:number}>=({t})=><div style={{position:'absolute',inset:0,backgroundImage:'radial-gradient(rgba(255,255,255,.15) 3px,transparent 3px)',backgroundSize:'54px 54px',transform:`translateY(${-(t*16)%54}px)`}}/>;
const Title:React.FC<{lt:number;big:string;small:string;c?:string}>=({lt,big,small,c='#FFD60A'})=>{const p=ease(lt/.6);return <div style={{position:'absolute',left:SAFE,width:W,top:80,textAlign:'center',opacity:p,transform:`translateY(${(1-p)*-50}px)`}}><div style={{fontFamily:FB,fontSize:116,lineHeight:.95,color:'#fff',letterSpacing:2,textShadow:'0 10px 30px rgba(0,0,0,.5)'}}>{big}</div><div style={{fontWeight:800,fontSize:44,color:c,marginTop:12}}>{small}</div></div>;};
const Chip:React.FC<{x:number;y:number;at:number;lt:number;bg:string;children:React.ReactNode;fs?:number}>=({x,y,at,lt,bg,children,fs=40})=>{if(lt<at)return null;return <div style={{position:'absolute',left:x,top:y,background:bg,color:'#fff',fontWeight:800,fontSize:fs,padding:'16px 28px',borderRadius:999,transform:`scale(${pop((lt-at)/.45)})`,boxShadow:'0 18px 40px rgba(0,0,0,.35)',whiteSpace:'nowrap'}}>{children}</div>;};
// fake TikTok profile phone card
const Phone:React.FC<{lt:number;views:number;followers:number;likes:number;dead?:boolean;warn?:boolean}>=({lt,views,followers,likes,dead,warn})=>(
 <div style={{position:'absolute',left:'50%',top:500,marginLeft:-320,width:640,background:'#fff',borderRadius:52,padding:'38px 40px',boxShadow:'0 40px 90px rgba(0,0,0,.55)',transform:`scale(${pop(lt/.55)})`,color:'#111'}}>
  <div style={{display:'flex',alignItems:'center',gap:24}}>
   <div style={{width:130,height:130,borderRadius:'50%',background:'linear-gradient(135deg,#25F4EE,#FE2C55)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:72}}>{dead?'😵':'😎'}</div>
   <div><div style={{fontWeight:900,fontSize:46}}>@viral.bhai 🔥</div><div style={{fontSize:34,color:'#64748B',fontWeight:700}}>Fake Account · Creator</div></div>
  </div>
  <div style={{display:'flex',justifyContent:'space-between',marginTop:34,textAlign:'center'}}>
   {[['👁️ Views',fmt(views)],['👥 Followers',fmt(followers)],['❤️ Likes',fmt(likes)]].map(([l,v],i)=><div key={i} style={{flex:1}}><div style={{fontFamily:FB,fontSize:64,color:dead?'#DC2626':'#111'}}>{v}</div><div style={{fontSize:30,fontWeight:800,color:'#64748B'}}>{l}</div></div>)}
  </div>
  <div style={{marginTop:30,height:26,background:'#E2E8F0',borderRadius:999,overflow:'hidden'}}><div style={{height:'100%',width:dead?'4%':'92%',background:dead?'#DC2626':'linear-gradient(90deg,#25F4EE,#FE2C55)',borderRadius:999}}/></div>
  <div style={{marginTop:16,fontWeight:900,fontSize:36,color:dead?'#DC2626':warn?'#D97706':'#16A34A',textAlign:'center'}}>{dead?'🚫 ACCOUNT BAND':warn?'⚠️ WARNING MILI':'📈 Engagement Full'}</div>
 </div>);
const FloatEmoji:React.FC<{t:number;items:string[]}>=({t,items})=><>{items.map((e,i)=>{const x=90+i*165;const y=1180+Math.sin(t*2.4+i*1.7)*36-((t*60+i*90)%260);return <div key={i} style={{position:'absolute',left:x,top:y,fontSize:76,opacity:.95}}>{e}</div>;})}</>;
const Stamp:React.FC<{lt:number;at:number;txt:string;y?:number}>=({lt,at,txt,y=1320})=>{if(lt<at)return null;const p=pop((lt-at)/.4);return <div style={{position:'absolute',left:0,right:0,top:y,textAlign:'center',zIndex:50}}><span style={{display:'inline-block',border:'10px solid #EF4444',color:'#EF4444',background:'rgba(0,0,0,.55)',fontFamily:FB,fontSize:110,letterSpacing:3,padding:'4px 48px',borderRadius:24,transform:`scale(${p}) rotate(-5deg)`}}>{txt}</span></div>;};
const Bar:React.FC<{y:number;at:number;lt:number;label:string;val:number;c:string}>=({y,at,lt,label,val,c})=>{const p=ease((lt-at)/.9);if(lt<at)return null;return <div style={{position:'absolute',left:SAFE,top:y,width:W}}><div style={{fontWeight:800,fontSize:40,color:'#fff',marginBottom:10}}>{label}</div><div style={{height:36,background:'rgba(255,255,255,.18)',borderRadius:999}}><div style={{height:'100%',width:`${val*p}%`,background:c,borderRadius:999}}/></div></div>;};
export const HadPaar:React.FC=()=>{const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 let scene=0;for(let i=0;i<7;i++)if(t>=SENT_START[i])scene=i;const lt=t-SENT_START[scene];const dur=SENT_DUR[scene];
 const up=ease(lt/2.2);
 return <AbsoluteFill style={{background:BG[scene],overflow:'hidden',fontFamily:FF}}>
  <Dots t={t}/>
  {scene===0&&<><Title lt={lt} big="LAKHON VIEWS 😱" small="Phir account khatam!"/>
   <Phone lt={lt} views={2400000*up} followers={860000*up} likes={9200000*up} dead={lt>2.1}/>
   <FloatEmoji t={t} items={['🔥','👁️','❤️','💬','😱']}/>
   <Stamp lt={lt} at={2.25} txt="KHATAM ❌"/></>}
  {scene===1&&<><Title lt={lt} big="FAKE ACCOUNT 🎭" small="Views ke liye had paar"/>
   <div style={{position:'absolute',left:SAFE,width:W,top:540,background:'#fff',borderRadius:44,padding:'44px',boxShadow:'0 36px 80px rgba(0,0,0,.5)',transform:`scale(${pop(lt/.5)})`,color:'#111'}}>
    <div style={{fontWeight:900,fontSize:44,marginBottom:26}}>📱 Naya Account Banao</div>
    {['👤 Naam: Viral Bhai','@ Username: @viral.bhai','🎂 Umar: 18+ (jhoot)'].map((x,i)=><div key={i} style={{background:'#F1F5F9',borderRadius:22,padding:'20px 26px',fontSize:40,fontWeight:800,marginBottom:20,opacity:ease((lt-.5-i*.65)/.4)}}>{x}{i===2?' 🤥':''}</div>)}
    <div style={{background:'#FE2C55',color:'#fff',textAlign:'center',borderRadius:999,padding:'22px',fontWeight:900,fontSize:44,transform:`scale(${lt>2.6?pop((lt-2.6)/.4):1})`}}>Sign Up ▶️</div>
   </div>
   <Chip x={300} y={1520} at={2.9} lt={lt} bg="#DC2626" fs={46}>Had Paar Shuru 🔥</Chip></>}
  {scene===2&&<><Title lt={lt} big="HAD PAAR MATLAB?" small="Ye 4 cheezen"/>
   {[['😱','Shock Content','#DC2626'],['🤥','Jhooti Baatein','#7C3AED'],['⚠️','Khatarnak Stunt','#D97706'],['😡','Doosron Ko Tang','#0F766E']].map(([e,x,c],i)=>{const at=.7+i*1.25;if(lt<at)return null;return <div key={i} style={{position:'absolute',left:SAFE,width:W,top:520+i*235,background:'rgba(255,255,255,.97)',borderRadius:40,padding:'30px 40px',display:'flex',alignItems:'center',gap:30,transform:`translateX(${(1-ease((lt-at)/.5))*(i%2?500:-500)}px)`,boxShadow:'0 28px 60px rgba(0,0,0,.4)'}}><div style={{fontSize:92}}>{e}</div><div><div style={{fontFamily:FB,fontSize:72,color:'#111',letterSpacing:1}}>{x}</div><div style={{height:16,width:420,background:c as string,borderRadius:999}}/></div><div style={{marginLeft:'auto',fontSize:64}}>❌</div></div>;})}</>}
  {scene===3&&<><Title lt={lt} big="SAB KHUSH 😍" small="Views · Followers · Engagement"/>
   <Phone lt={lt} views={2400000*up} followers={860000*up} likes={9200000*up}/>
   <FloatEmoji t={t} items={['❤️','🔥','💬','👥','🎉']}/>
   <Chip x={120} y={1330} at={.8} lt={lt} bg="#16A34A">👁️ Views ↑</Chip>
   <Chip x={560} y={1330} at={1.5} lt={lt} bg="#0284C7">👥 Followers ↑</Chip>
   <Chip x={300} y={1480} at={2.2} lt={lt} bg="#DB2777">💬 Engagement ↑</Chip></>}
  {scene===4&&<><Title lt={lt} big="PHIR KYA HUA?" small="Reach ruk gayi" c="#FCA5A5"/>
   <Bar y={560} at={.5} lt={lt} label="📉 Reach — ruk gayi" val={18} c="#EF4444"/>
   <Bar y={770} at={1.3} lt={lt} label="👁️ Views — gir gaye" val={24} c="#F97316"/>
   <Bar y={980} at={2.1} lt={lt} label="💬 Engagement — khatam" val={12} c="#A855F7"/>
   {lt>3.1&&<div style={{position:'absolute',left:SAFE,width:W,top:1200,background:'#FFFBEB',border:'6px solid #F59E0B',borderRadius:36,padding:'30px 40px',transform:`scale(${pop((lt-3.1)/.45)})`,color:'#92400E'}}><div style={{fontWeight:900,fontSize:48}}>⚠️ TikTok Warning</div><div style={{fontSize:38,fontWeight:700,marginTop:8}}>Policy violation — dobara hua to account band!</div></div>}
   <Stamp lt={lt} at={4.9} txt="BAND 🔒" y={1500}/></>}
  {scene===5&&<><Title lt={lt} big="VIEWS vs ACCOUNT" small="Konsa zyada zaroori?"/>
   <div style={{position:'absolute',left:110,top:620,width:410,background:'#fff',borderRadius:44,padding:'40px 30px',textAlign:'center',transform:`scale(${pop(lt/.5)})`,boxShadow:'0 30px 60px rgba(0,0,0,.4)'}}><div style={{fontSize:110}}>👁️</div><div style={{fontFamily:FB,fontSize:64,color:'#111'}}>VIEWS</div><div style={{fontWeight:900,fontSize:40,color:'#DC2626'}}>Sirf Aaj Ke 📅</div></div>
   <div style={{position:'absolute',left:560,top:620,width:410,background:'#052E16',border:'6px solid #22C55E',borderRadius:44,padding:'40px 30px',textAlign:'center',transform:`scale(${pop((lt-.7)/.5)})`,boxShadow:'0 30px 60px rgba(0,0,0,.4)'}}><div style={{fontSize:110}}>🛡️</div><div style={{fontFamily:FB,fontSize:64,color:'#fff'}}>ACCOUNT</div><div style={{fontWeight:900,fontSize:40,color:'#4ADE80'}}>Hamesha Ka ♾️</div></div>
   <Chip x={250} y={1380} at={2.2} lt={lt} bg="#16A34A" fs={46}>Account bachao, views aayenge ✅</Chip></>}
  {scene===6&&<><Title lt={lt} big="HAD PAAR KAROGE?" small="Comment mein batao 💬"/>
   <Phone lt={lt} views={2400000} followers={860000} likes={9200000} warn/>
   <FloatEmoji t={t} items={['🤔','💬','🔥','⚠️','👇']}/>
   <Chip x={330} y={1500} at={1.2} lt={lt} bg="#FE2C55" fs={48}>Comment Karo 👇</Chip></>}
  <div style={{position:'absolute',left:SAFE,top:26,width:W,height:10,background:'rgba(255,255,255,.25)',borderRadius:999,zIndex:80}}><div style={{height:'100%',width:`${(scene+cl(lt/dur))/7*100}%`,background:'#FFD60A',borderRadius:999}}/></div>
  <Caption/>
 </AbsoluteFill>;};
