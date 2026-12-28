import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {WORDS, SENT_START, SENT_DUR, type Word} from './words';
import '../../fonts';
const FF='Inter, sans-serif'; const FB='"Bebas Neue", sans-serif';
const SAFE=56; const W=1080-SAFE*2;
const cl=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>1-Math.pow(1-cl(v),3);
const pop=(v:number)=>{const p=cl(v);return Math.max(.01,1+2.2*Math.pow(p-1,3)+1.2*Math.pow(p-1,2));};
const KEY=new Set(['tees','hashtags','video','wahi','nahi','chalate','topic','batate','teen','paanch','saaf','rakho','match','asal','kaam','pehle','second','title','kam','baat','viewer','rukega']);
const Caption:React.FC=()=>{const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const s=WORDS.reduce<number>((a,w)=>t>=w.start-.1&&t<=w.end+.4?w.sent:a,0);if(!s)return null;
 const ws=WORDS.filter(w=>w.sent===s);let cur=ws.findIndex(w=>t>=w.start&&t<w.end);if(cur<0)cur=Math.max(0,ws.filter(w=>t>=w.end).length-1);
 const chunk=Math.floor(cur/3)*3;const show=ws.slice(chunk,chunk+3);
 return <div style={{position:'absolute',left:SAFE,width:W,bottom:52,display:'flex',justifyContent:'center',zIndex:90}}><div style={{background:'rgba(8,8,14,.95)',borderRadius:999,padding:'15px 30px',fontSize:45,fontWeight:600,fontFamily:FF,color:'#fff',whiteSpace:'nowrap',boxShadow:'0 16px 40px rgba(0,0,0,.4)'}}>{show.map((w:Word,i:number)=>{const gi=chunk+i;const is=gi===cur;const sp=t>=w.start;const k=KEY.has(w.w.toLowerCase().replace(/[:!?.,]/g,''));return <span key={i} style={is?{background:'#fff',color:'#0B0F19',fontWeight:800,borderRadius:10,padding:'3px 10px',margin:'0 3px'}:{color:k&&sp?'#FFD60A':sp?'#fff':'rgba(255,255,255,.42)',fontWeight:k&&sp?800:600,margin:'0 3px'}}>{w.w}</span>;})}</div></div>;};
const BG=[
 'linear-gradient(160deg,#111827,#1F2937 55%,#030712)',
 'radial-gradient(900px 900px at 85% 10%,#7C2D12 0%,#431407 55%,#180702 100%)',
 'linear-gradient(160deg,#022C22,#065F46 55%,#01120D)',
 'linear-gradient(160deg,#172554,#1D4ED8 55%,#050B24)',
 'radial-gradient(900px 900px at 50% 90%,#581C87 0%,#3B0764 55%,#150321 100%)'];
const HEAD=[['30 HASHTAGS','PHIR BHI WAHI?'],['HASHTAG =','SIRF TOPIC LABEL'],['3–5 SAAF','MATCHED HASHTAGS'],['ASAL KAAM','HOOK + TITLE'],['HASHTAG KAM','BAAT SAAF!']];
const ACC=['#FCA5A5','#FDBA74','#6EE7B7','#93C5FD','#FFD60A'];
const TAGS=['#viral','#fyp','#trending','#shorts','#views','#creator','#youtube','#reels','#explore','#follow','#like','#share','#new','#video','#tips','#growth','#channel','#india','#pakistan','#usa','#funny','#love','#music','#dance','#food','#travel','#gaming','#tech','#motivation','#daily'];
const Chip:React.FC<{text:string;bg:string;color?:string;scale?:number;op?:number;rot?:number}>=({text,bg,color='#fff',scale=1,op=1,rot=0})=>(
 <div style={{display:'inline-block',background:bg,color,borderRadius:999,padding:'12px 26px',fontWeight:900,fontSize:38,margin:8,transform:`scale(${scale}) rotate(${rot}deg)`,opacity:op,boxShadow:'0 14px 30px rgba(0,0,0,.35)'}}>{text}</div>);
const Stamp:React.FC<{lt:number;delay:number;text:string;color:string;top:number}>=({lt,delay,text,color,top})=>(
 <div style={{position:'absolute',left:90,width:900,top,background:color,borderRadius:36,padding:'26px 0',textAlign:'center',fontFamily:FB,fontSize:74,color:'#fff',transform:`scale(${pop((lt-delay)*2.4)}) rotate(-2deg)`,opacity:cl((lt-delay)*3),boxShadow:'0 30px 65px rgba(0,0,0,.45)',zIndex:20}}>{text}</div>);
const Cursor:React.FC<{x:number;y:number;op:number;click?:boolean}>=({x,y,op,click})=>(
 <div style={{position:'absolute',left:x,top:y,zIndex:30,opacity:op,transform:`scale(${click?.82:1})`,filter:'drop-shadow(0 8px 14px rgba(0,0,0,.5))'}}>
  <svg width="76" height="98" viewBox="0 0 86 110"><path d="M4 4 L4 84 L28 62 L44 102 L62 94 L46 56 L78 56 Z" fill="#fff" stroke="#111" strokeWidth="6" strokeLinejoin="round"/></svg>
 </div>);

export const Hashtags:React.FC=()=>{const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 let sent=1;SENT_START.forEach((s,i)=>{if(t>=s-.05)sent=i+1;});
 const scene=sent-1; const lt=t-SENT_START[sent-1];
 const fadeOut=scene===4?1-cl((t-(SENT_START[4]+SENT_DUR[4]+.15))/.65):1;
 const count30=Math.round(ease(lt/1.1)*30);
 return <AbsoluteFill style={{background:BG[scene],overflow:'hidden',fontFamily:FF,opacity:fadeOut}}>
  {Array.from({length:24}).map((_,i)=><div key={i} style={{position:'absolute',left:60+(i%4)*270,top:140+Math.floor(i/4)*300,fontFamily:FB,fontSize:120,color:'rgba(255,255,255,.05)',transform:`rotate(${(i%3-1)*14}deg)`}}>#</div>)}
  <div style={{position:'absolute',top:60,left:SAFE,width:W,zIndex:5}}>
   <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
    <div style={{display:'inline-flex',alignItems:'center',gap:16,background:'rgba(0,0,0,.45)',borderRadius:999,padding:'12px 28px',transform:`scale(${pop(lt*2.4)})`}}>
     <Img src={staticFile('title-hiding/youtube_official.svg')} style={{width:60,height:42}}/>
     <span style={{color:'#fff',fontWeight:900,fontSize:30,letterSpacing:2}}>HASHTAG TIPS</span>
    </div>
    <div style={{background:ACC[scene],color:'#111827',borderRadius:999,padding:'10px 26px',fontFamily:FB,fontSize:44,transform:`scale(${pop(lt*2.4-.2)})`}}>{scene+1} / 5</div>
   </div>
   <div style={{marginTop:26,fontFamily:FB,fontSize:118,lineHeight:.95,color:'#fff',textShadow:'0 10px 30px rgba(0,0,0,.45)',transform:`translateX(${(1-ease(lt*2.2))*-90}px)`,opacity:ease(lt*2.6)}}>{HEAD[scene][0]}</div>
   <div style={{fontFamily:FB,fontSize:96,lineHeight:.95,color:ACC[scene],textShadow:'0 10px 30px rgba(0,0,0,.45)',transform:`translateX(${(1-ease(lt*2.2-.25))*-90}px)`,opacity:ease(lt*2.6-.3)}}>{HEAD[scene][1]}</div>
  </div>

  {scene===0&&<>
   <div style={{position:'absolute',left:SAFE,width:W,top:560,background:'#fff',borderRadius:40,padding:'30px 34px',boxSizing:'border-box',transform:`translateY(${(1-ease(lt*2.2))*160}px)`,opacity:ease(lt*2.6),boxShadow:'0 40px 80px rgba(0,0,0,.5)',zIndex:10}}>
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:14}}>
     <span style={{fontWeight:900,fontSize:38,color:'#111827'}}>📝 Description</span>
     <span style={{background:'#DC2626',color:'#fff',borderRadius:999,padding:'6px 24px',fontFamily:FB,fontSize:52}}>{count30} #</span>
    </div>
    <div style={{lineHeight:1.5}}>{TAGS.map((tg,i)=><Chip key={i} text={tg} bg={i%3===0?'#374151':i%3===1?'#6B7280':'#9CA3AF'} scale={pop((lt-.15-i*.035)*3)} op={cl((lt-.15-i*.035)*4)} rot={(i%5-2)*2}/>)}</div>
   </div>
   <Stamp lt={lt} delay={1.9} text="VIDEO WAHI KI WAHI! 😑" color="#DC2626" top={1520}/>
  </>}

  {scene===1&&<>
   <div style={{position:'absolute',left:SAFE,width:W,top:580,display:'flex',gap:26,zIndex:10}}>
    <div style={{flex:1,background:'#fff',borderRadius:40,padding:'36px 20px',textAlign:'center',transform:`translateY(${(1-ease(lt*2.4))*150}px)`,opacity:ease(lt*2.6),boxShadow:'0 30px 65px rgba(0,0,0,.42)',borderBottom:'14px solid #EA580C'}}>
     <div style={{fontSize:150}}>🏷️</div>
     <div style={{fontFamily:FB,fontSize:60,color:'#111827'}}>TOPIC LABEL</div>
     <div style={{fontWeight:900,fontSize:36,color:'#EA580C'}}>yeh kaam hai ✅</div>
    </div>
    <div style={{flex:1,background:'#fff',borderRadius:40,padding:'36px 20px',textAlign:'center',transform:`translateY(${(1-ease(lt*2.4-.3))*150}px)`,opacity:ease(lt*2.6-.3),boxShadow:'0 30px 65px rgba(0,0,0,.42)',borderBottom:'14px solid #DC2626'}}>
     <div style={{fontSize:150,position:'relative'}}>🚀<span style={{position:'absolute',left:'50%',top:'46%',transform:'translate(-50%,-50%) scale('+pop((lt-1.1)*2.6)+')',fontSize:170,opacity:cl((lt-1.1)*3)}}>❌</span></div>
     <div style={{fontFamily:FB,fontSize:60,color:'#111827'}}>VIEWS ENGINE</div>
     <div style={{fontWeight:900,fontSize:36,color:'#DC2626'}}>yeh nahi hai</div>
    </div>
   </div>
   <Stamp lt={lt} delay={1.9} text="HASHTAG VIDEO NAHI CHALATA" color="#9A3412" top={1300}/>
  </>}

  {scene===2&&<>
   <div style={{position:'absolute',left:SAFE,width:W,top:600,background:'#fff',borderRadius:40,padding:'38px 36px',boxSizing:'border-box',transform:`translateY(${(1-ease(lt*2.2))*160}px)`,opacity:ease(lt*2.6),boxShadow:'0 40px 80px rgba(0,0,0,.5)',zIndex:10}}>
    <div style={{fontWeight:900,fontSize:40,color:'#111827',marginBottom:18}}>🎬 Meri video: Shorts tips</div>
    <div>{['#Shorts','#YouTubeTips','#CreatorTips','#ShortsTips'].map((tg,i)=><Chip key={i} text={tg+' ✅'} bg="#059669" scale={pop((lt-.5-i*.35)*2.6)} op={cl((lt-.5-i*.35)*3)}/>)}</div>
    <div style={{marginTop:22,fontWeight:900,fontSize:38,color:'#065F46',opacity:cl((lt-2.1)*3),transform:`translateY(${(1-ease(lt*2.4-2.1))*36}px)`}}>👆 sirf jo video se match karein</div>
   </div>
   <Stamp lt={lt} delay={2.6} text="BHEED KHATAM, BAAT SAAF ✅" color="#047857" top={1300}/>
  </>}

  {scene===3&&<>
   <div style={{position:'absolute',left:SAFE,width:W,top:580,display:'flex',gap:26,zIndex:10}}>
    <div style={{flex:1,background:'#fff',borderRadius:40,padding:'34px 18px',textAlign:'center',transform:`translateY(${(1-ease(lt*2.4))*150}px)`,opacity:ease(lt*2.6),boxShadow:'0 30px 65px rgba(0,0,0,.42)',borderBottom:'14px solid #2563EB'}}>
     <div style={{fontFamily:FB,fontSize:130,color:'#2563EB',lineHeight:1}}>0–2s</div>
     <div style={{fontSize:100}}>🎯</div>
     <div style={{fontFamily:FB,fontSize:58,color:'#111827'}}>PEHLA HOOK</div>
    </div>
    <div style={{flex:1,background:'#fff',borderRadius:40,padding:'34px 18px',textAlign:'center',transform:`translateY(${(1-ease(lt*2.4-.3))*150}px)`,opacity:ease(lt*2.6-.3),boxShadow:'0 30px 65px rgba(0,0,0,.42)',borderBottom:'14px solid #2563EB'}}>
     <div style={{fontSize:100}}>📝</div>
     <div style={{fontWeight:900,fontSize:38,color:'#111827',lineHeight:1.3,padding:'0 8px'}}>“30 Hashtags Won't Save Your Short”</div>
     <div style={{fontFamily:FB,fontSize:58,color:'#2563EB',marginTop:8}}>SAAF TITLE</div>
    </div>
   </div>
   <Stamp lt={lt} delay={1.8} text="YEHI ASAL KAAM HAI! 🔥" color="#1D4ED8" top={1330}/>
  </>}

  {scene===4&&<>
   <div style={{position:'absolute',left:SAFE,width:W,top:570,background:'#fff',borderRadius:40,padding:'36px',boxSizing:'border-box',textAlign:'center',transform:`translateY(${(1-ease(lt*2.2))*160}px) scale(${pop(lt*1.8)})`,opacity:ease(lt*2.6),boxShadow:'0 40px 80px rgba(0,0,0,.5)',zIndex:10}}>
    <div style={{fontSize:130}}>🛑</div>
    <div style={{fontFamily:FB,fontSize:84,color:'#111827'}}>VIEWER RUK GAYA!</div>
    <div style={{marginTop:10}}>{['#Shorts','#YouTubeTips','#CreatorTips'].map((tg,i)=><Chip key={i} text={tg} bg="#7C3AED" scale={pop((lt-.6-i*.3)*2.6)} op={cl((lt-.6-i*.3)*3)}/>)}</div>
   </div>
   <div style={{position:'absolute',left:290,top:1380,width:500,height:120,background:'#DC2626',borderRadius:999,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:FB,fontSize:72,color:'#fff',letterSpacing:2,transform:`scale(${pop((lt-1.2)*2.4)*(lt>2.0&&lt<2.35?.9:1)})`,opacity:cl((lt-1.2)*3),boxShadow:'0 28px 60px rgba(0,0,0,.45)',zIndex:20}}>▶ SUBSCRIBE</div>
   <Cursor x={810-ease((lt-1.5)/.5)*130} y={1520-ease((lt-1.5)/.5)*60} op={cl((lt-1.4)*3)} click={lt>2.0&&lt<2.35}/>
  </>}
  <Caption/>
 </AbsoluteFill>;};
