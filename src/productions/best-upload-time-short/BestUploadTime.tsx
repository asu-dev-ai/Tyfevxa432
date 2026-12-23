import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {WORDS, SENT_START, type Word} from './words';
import '../../fonts';
const FF='Inter, sans-serif'; const FB='"Bebas Neue", sans-serif';
const SAFE=56, W=1080-SAFE*2;
const cl=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>1-Math.pow(1-cl(v),3);
const pop=(v:number)=>{const p=cl(v);return Math.max(0.01,1+2.2*Math.pow(p-1,3)+1.2*Math.pow(p-1,2));};
const KEY=new Set(['best','upload','time','creators','sach','youtube','studio','analytics','audience','viewers','active','channel','naya','data','country','subah','saat','dopahar','ek','shaam','posts','kis']);
const Caption:React.FC=()=>{
 const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const s=WORDS.reduce<number>((a,w)=>(t>=w.start-0.1&&t<=w.end+0.45?w.sent:a),0);
 if(!s)return null;
 const ws=WORDS.filter(w=>w.sent===s);
 let cur=ws.findIndex(w=>t>=w.start&&t<w.end);
 if(cur<0)cur=Math.max(0,ws.filter(w=>t>=w.end).length-1);
 const chunk=Math.floor(cur/3)*3; const show=ws.slice(chunk,chunk+3);
 return <div style={{position:'absolute',left:SAFE,width:W,bottom:52,display:'flex',justifyContent:'center',zIndex:90}}>
  <div style={{background:'rgba(8,8,14,.95)',borderRadius:999,padding:'15px 30px',fontSize:45,fontWeight:600,fontFamily:FF,color:'#fff',whiteSpace:'nowrap',boxShadow:'0 16px 40px rgba(0,0,0,.4)'}}>
  {show.map((w:Word,i:number)=>{const gi=chunk+i,is=gi===cur,sp=t>=w.start,k=KEY.has(w.w.toLowerCase().replace(/[?,.]/g,''));
   return <span key={i} style={is?{background:'#fff',color:'#0B0F19',fontWeight:800,borderRadius:10,padding:'3px 10px',margin:'0 3px'}:{color:k&&sp?'#FFD60A':sp?'#fff':'rgba(255,255,255,.42)',fontWeight:k&&sp?800:600,margin:'0 3px'}}>{w.w}</span>;})}
  </div></div>;
};
const BG=[
 'radial-gradient(900px 700px at 50% 30%,#312E81,#0B1026 70%)',
 'linear-gradient(165deg,#082F49,#155E75 55%,#312E81)',
 'radial-gradient(700px 900px at 50% 45%,#1F2937,#030712 75%)',
 'linear-gradient(170deg,#111827,#1E1B4B 60%,#0F172A)',
 'linear-gradient(170deg,#170B33,#3B0764 60%,#111827)',
 'linear-gradient(170deg,#1F2937,#374151 60%,#111827)',
 'linear-gradient(170deg,#042F2E,#065F46 55%,#0B3B5C)',
 'linear-gradient(180deg,#7DD3FC,#FDE68A 55%,#FDBA74)',
 'linear-gradient(170deg,#0EA5E9,#0369A1 55%,#164E63)',
 'linear-gradient(180deg,#312E81,#9A3412 58%,#F59E0B 130%)',
 'linear-gradient(170deg,#0B1026,#14532D 60%,#1E3A8A)',
 'radial-gradient(900px 700px at 50% 32%,#4C1D95,#0B1026 72%)',
];
const HEAD:[string,string][]=[
 ['BEST TIME','TO UPLOAD?'],['HAR CREATOR','ALAG TIME!'],['THE REAL','ANSWER?'],
 ['YOUTUBE STUDIO','BATAYEGA'],['VIEWERS KAB','ACTIVE HAIN?'],['NEW CHANNEL?','DATA NAHI!'],
 ['TEST THESE','TIMES'],['7:00 AM','MORNING'],['1:00 PM','LUNCH BREAK'],
 ['7:00 PM','EVENING'],['TEST · ANALYZE','OPTIMIZE'],['WHEN DO YOU','UPLOAD?'],
];
const Chip:React.FC<{label:string;color:string;left:number;top:number;rot?:number;lt:number;delay:number;size?:number;fg?:string}>=
({label,color,left,top,rot=0,lt,delay,size=64,fg='#fff'})=>(
 <div style={{position:'absolute',left,top,zIndex:30,background:color,color:fg,fontFamily:FB,fontSize:size,letterSpacing:2,padding:'10px 30px',borderRadius:22,border:'6px solid #fff',boxShadow:'0 22px 50px rgba(0,0,0,.45)',whiteSpace:'nowrap',transform:`rotate(${rot}deg) scale(${pop((lt-delay)*2.6)})`,opacity:cl((lt-delay)*3)}}>{label}</div>);

const Clock:React.FC<{size:number;left:number;top:number;hour:number;spin?:number;glow?:string}>=({size,left,top,hour,spin=0,glow='rgba(255,214,10,.55)'})=>{
 const f=useCurrentFrame();
 const ha=((hour%12)/12)*360+spin; const ma=spin*6+ (hour%1)*360;
 return <div style={{position:'absolute',left,top,width:size,height:size,borderRadius:size/2,background:'radial-gradient(circle at 35% 30%,#FFFFFF,#E5E7EB 75%)',border:`${size*0.045}px solid #111827`,boxShadow:`0 34px 80px rgba(0,0,0,.55),0 0 70px ${glow}`,zIndex:10}}>
  {Array.from({length:12}).map((_,i)=>{const a=i*30*Math.PI/180;const r=size*0.40;
   return <div key={i} style={{position:'absolute',left:size/2+Math.sin(a)*r-5,top:size/2-Math.cos(a)*r-5,width:10,height:i%3===0?30:18,borderRadius:5,background:i%3===0?'#DC2626':'#374151',transform:`rotate(${i*30}deg)`,transformOrigin:'50% 50%'}}/>;})}
  <div style={{position:'absolute',left:size/2-9,top:size*0.24,width:18,height:size*0.27,borderRadius:9,background:'#111827',transform:`rotate(${ha}deg)`,transformOrigin:'50% 96%'}}/>
  <div style={{position:'absolute',left:size/2-6,top:size*0.13,width:12,height:size*0.38,borderRadius:6,background:'#DC2626',transform:`rotate(${ma}deg)`,transformOrigin:'50% 97%'}}/>
  <div style={{position:'absolute',left:size/2-20,top:size/2-20,width:40,height:40,borderRadius:20,background:'#FFD60A',border:'6px solid #111827',boxSizing:'border-box'}}/>
  <div style={{position:'absolute',inset:-26,borderRadius:'50%',border:'4px dashed rgba(255,255,255,.35)',transform:`rotate(${f*0.4}deg)`}}/>
 </div>;
};
const Person:React.FC<{left:number;top:number;scale?:number;shirt:string;skin?:string;wave?:boolean;sleep?:boolean;phone?:boolean}>=
({left,top,scale=1,shirt,skin='#F2C49B',wave=false,sleep=false,phone=false})=>{
 const f=useCurrentFrame(); const bob=Math.sin(f/11)*7; const headTilt=sleep?16:Math.sin(f/17)*5;
 const armA=wave?-125+Math.sin(f/6)*22:phone?-58:28+Math.sin(f/13)*8;
 return <div style={{position:'absolute',left,top,width:300,height:520,transform:`scale(${scale}) translateY(${bob}px)`,transformOrigin:'top left',zIndex:15}}>
  {/* legs */}
  <div style={{position:'absolute',left:78,top:380,width:52,height:140,background:'#1E3A8A',borderRadius:24,transform:'rotate(6deg)'}}/>
  <div style={{position:'absolute',left:168,top:380,width:52,height:140,background:'#172554',borderRadius:24,transform:'rotate(-6deg)'}}/>
  {/* body */}
  <div style={{position:'absolute',left:52,top:190,width:196,height:220,background:`linear-gradient(180deg,${shirt},rgba(0,0,0,.28))`,borderRadius:'70px 70px 44px 44px',boxShadow:'0 24px 50px rgba(0,0,0,.35)'}}/>
  {/* left arm */}
  <div style={{position:'absolute',left:8,top:215,width:44,height:180,background:skin,borderRadius:22,transform:`rotate(${24+Math.sin(f/14)*7}deg)`,transformOrigin:'50% 8%'}}/>
  {/* right arm */}
  <div style={{position:'absolute',left:238,top:215,width:44,height:180,background:skin,borderRadius:22,transform:`rotate(${armA}deg)`,transformOrigin:'50% 8%'}}>
   {phone&&<div style={{position:'absolute',left:-16,top:158,width:76,height:128,background:'#111827',borderRadius:16,border:'5px solid #E5E7EB',boxSizing:'border-box',transform:'rotate(58deg)'}}>
     <div style={{margin:10,height:82,borderRadius:9,background:'linear-gradient(160deg,#DC2626,#7C3AED)',color:'#fff',fontSize:34,textAlign:'center',lineHeight:'82px'}}>▶</div></div>}
  </div>
  {/* head */}
  <div style={{position:'absolute',left:70,top:18,width:160,height:172,borderRadius:'50%',background:skin,boxShadow:'inset -14px -10px 0 rgba(0,0,0,.08)',transform:`rotate(${headTilt}deg)`,transformOrigin:'50% 90%'}}>
   <div style={{position:'absolute',left:6,top:-8,width:148,height:74,borderRadius:'80px 80px 30px 30px',background:'#1F2937'}}/>
   {sleep?<>
     <div style={{position:'absolute',left:38,top:96,width:30,height:7,borderRadius:4,background:'#111827'}}/>
     <div style={{position:'absolute',right:38,top:96,width:30,height:7,borderRadius:4,background:'#111827'}}/>
     <div style={{position:'absolute',left:66,top:126,width:28,height:28,borderRadius:14,border:'5px solid #9A3412',boxSizing:'border-box'}}/>
   </>:<>
     <div style={{position:'absolute',left:44,top:88,width:16,height:22,borderRadius:8,background:'#111827'}}/>
     <div style={{position:'absolute',right:44,top:88,width:16,height:22,borderRadius:8,background:'#111827'}}/>
     <div style={{position:'absolute',left:52,top:122,width:56,height:28,borderBottom:'8px solid #9A3412',borderRadius:'50%'}}/>
   </>}
  </div>
 </div>;
};
const Heatmap:React.FC<{lt:number;left:number;top:number;width:number;empty?:boolean;scan?:boolean}>=({lt,left,top,width,empty=false,scan=false})=>{
 const f=useCurrentFrame(); const cols=12,rows=7; const cw=(width-70)/cols;
 const days=['M','T','W','T','F','S','S'];
 return <div style={{position:'absolute',left,top,width,zIndex:12}}>
  {days.map((d,r)=><div key={r} style={{display:'flex',alignItems:'center',gap:6,marginBottom:7}}>
   <div style={{width:34,fontWeight:900,fontSize:26,color:'#C4B5FD',textAlign:'center'}}>{d}</div>
   {Array.from({length:cols}).map((_,c)=>{
     const hot=Math.exp(-Math.pow(c-8.4,2)/5)+0.55*Math.exp(-Math.pow(c-3.6,2)/3)+0.3*Math.sin(r*1.7+c);
     const reveal=ease(lt*1.6-(c*0.09+r*0.05));
     const bg=empty?'rgba(255,255,255,.07)':hot>1.05?'#FACC15':hot>0.82?'#A855F7':hot>0.58?'#7C3AED':hot>0.38?'#4C1D95':'rgba(124,58,237,.28)';
     const scanning=scan&&Math.abs(((lt*2.2)%13)-c)<0.6;
     return <div key={c} style={{width:cw-6,height:52,borderRadius:11,background:bg,opacity:empty?0.5:0.18+0.82*reveal,transform:`scale(${0.6+0.4*reveal})`,boxShadow:scanning?'0 0 0 5px #fff,0 0 26px rgba(255,255,255,.8)':hot>1.05&&!empty?'0 0 22px rgba(250,204,21,.65)':'none'}}/>;
   })}
  </div>)}
  <div style={{display:'flex',justifyContent:'space-between',marginLeft:40,color:'#DDD6FE',fontWeight:800,fontSize:24}}><span>12 AM</span><span>6 AM</span><span>12 PM</span><span>6 PM</span><span>11 PM</span></div>
  {scan&&<div style={{position:'absolute',top:-14,bottom:26,left:40+((lt*2.2)%13)/12*(width-70),width:6,background:'rgba(255,255,255,.9)',borderRadius:3,boxShadow:'0 0 24px #fff'}}/>}
  <div style={{display:'none'}}>{f}</div>
 </div>;
};
const Monitor:React.FC<{lt:number;children:React.ReactNode;top?:number}>=({lt,children,top=520})=>(
 <div style={{position:'absolute',left:76,top,width:928,zIndex:10,transform:`translateY(${(1-ease(lt*1.8))*90}px) scale(${0.96+0.04*ease(lt*1.8)})`,opacity:ease(lt*2.2)}}>
  <div style={{background:'#0F172A',borderRadius:36,padding:22,boxShadow:'0 40px 95px rgba(0,0,0,.6)',border:'4px solid rgba(255,255,255,.18)'}}>
   <div style={{display:'flex',gap:12,marginBottom:16,alignItems:'center'}}>
    <span style={{width:20,height:20,borderRadius:10,background:'#EF4444'}}/><span style={{width:20,height:20,borderRadius:10,background:'#FACC15'}}/><span style={{width:20,height:20,borderRadius:10,background:'#22C55E'}}/>
    <span style={{marginLeft:16,color:'#fff',fontWeight:900,fontSize:30,letterSpacing:1}}>▶ YouTube Studio</span>
    <span style={{marginLeft:'auto',background:'rgba(255,255,255,.12)',color:'#CBD5E1',borderRadius:999,padding:'5px 18px',fontSize:22,fontWeight:700}}>mockup</span>
   </div>
   <div style={{background:'linear-gradient(160deg,#1E293B,#111827)',borderRadius:24,padding:'26px 28px',minHeight:560,boxSizing:'border-box'}}>{children}</div>
  </div>
  <div style={{margin:'0 auto',width:180,height:64,background:'#1F2937',clipPath:'polygon(18% 0,82% 0,100% 100%,0 100%)'}}/>
  <div style={{margin:'0 auto',width:380,height:24,borderRadius:12,background:'#111827'}}/>
 </div>);
const Cursor:React.FC<{x:number;y:number;clickAt:number;lt:number}>=({x,y,clickAt,lt})=>{
 const p=ease((lt-clickAt+0.9)*1.4); const cx=760+(x-760)*p, cy=1250+(y-1250)*p;
 const clicked=lt>clickAt&&lt<clickAt+0.35;
 return <div style={{position:'absolute',left:cx,top:cy,zIndex:60,transform:`scale(${clicked?0.82:1})`,filter:'drop-shadow(0 8px 14px rgba(0,0,0,.5))'}}>
  <div style={{width:0,height:0,borderLeft:'26px solid #fff',borderTop:'26px solid transparent',borderBottom:'26px solid transparent',transform:'rotate(-38deg)',outline:'2px solid #111'}}/>
  {clicked&&<div style={{position:'absolute',left:-34,top:-34,width:84,height:84,borderRadius:42,border:'7px solid #FFD60A'}}/>}
 </div>;
};
const Bubble:React.FC<{label:string;left:number;top:number;color:string;lt:number;delay:number;rot:number}>=({label,left,top,color,lt,delay,rot})=>{
 const f=useCurrentFrame(); const collide=lt>2.3?Math.sin(f/3)*5:0;
 return <div style={{position:'absolute',left:left+collide,top:top+Math.sin(f/12+left)*9,zIndex:25,background:'#fff',color:'#111827',fontFamily:FB,fontSize:58,letterSpacing:1,padding:'18px 34px',borderRadius:34,border:`7px solid ${color}`,boxShadow:'0 24px 55px rgba(0,0,0,.42)',whiteSpace:'nowrap',transform:`rotate(${rot}deg) scale(${pop((lt-delay)*2.4)})`,opacity:cl((lt-delay)*3)}}>
  {label}<div style={{position:'absolute',left:56,bottom:-24,width:34,height:34,background:'#fff',borderRight:`7px solid ${color}`,borderBottom:`7px solid ${color}`,transform:'rotate(45deg)'}}/></div>;
};
const Skyline:React.FC<{color:string;bottom?:number}>=({color,bottom=250})=>(
 <div style={{position:'absolute',left:0,right:0,bottom,height:420,zIndex:2,opacity:.85}}>
  {[90,170,120,230,140,190,110,210].map((h,i)=><div key={i} style={{position:'absolute',left:i*138+8,bottom:0,width:118,height:h+150,background:color,borderRadius:'18px 18px 0 0'}}>
   {Array.from({length:8}).map((_,j)=><div key={j} style={{position:'absolute',left:18+(j%3)*34,top:26+Math.floor(j/3)*52,width:20,height:26,borderRadius:5,background:(i+j)%3?'rgba(253,224,71,.85)':'rgba(255,255,255,.25)'}}/>)}
  </div>)}
 </div>);
const PhoneBig:React.FC<{time:string;label:string;left:number;top:number;lt:number;delay:number;color:string}>=({time,label,left,top,lt,delay,color})=>{
 const f=useCurrentFrame();
 return <div style={{position:'absolute',left,top: top+Math.sin(f/13)*8,width:330,height:600,zIndex:20,background:'#0B0F19',borderRadius:52,border:'10px solid #E5E7EB',boxSizing:'border-box',boxShadow:'0 36px 85px rgba(0,0,0,.5)',transform:`rotate(-4deg) scale(${pop((lt-delay)*2.2)})`,opacity:cl((lt-delay)*3)}}>
  <div style={{margin:'26px auto 0',width:110,height:22,borderRadius:11,background:'#1F2937'}}/>
  <div style={{textAlign:'center',marginTop:64,color:'#fff',fontFamily:FB,fontSize:104,lineHeight:1}}>{time}</div>
  <div style={{textAlign:'center',color:'#FFD60A',fontWeight:900,fontSize:36,letterSpacing:3}}>{label}</div>
  <div style={{margin:'52px auto 0',width:150,height:150,borderRadius:75,background:color,display:'flex',alignItems:'center',justifyContent:'center',color:'#fff',fontSize:72,paddingLeft:12,boxSizing:'border-box',boxShadow:`0 0 55px ${color}`}}>▶</div>
  <div style={{margin:'44px 34px 0',height:22,borderRadius:11,background:'rgba(255,255,255,.22)'}}/>
  <div style={{margin:'18px 64px 0',height:22,borderRadius:11,background:'rgba(255,255,255,.14)'}}/>
 </div>;
};

export const BestUploadTime:React.FC=()=>{
 const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 let scene=0;SENT_START.forEach((s,i)=>{if(t>=s-0.05)scene=i;});
 const lt=t-SENT_START[scene];
 const cam=1+Math.min(0.045,lt*0.012);
 return <AbsoluteFill style={{background:BG[scene],overflow:'hidden',fontFamily:FF}}>
  {/* parallax particles */}
  {Array.from({length:30}).map((_,i)=><div key={i} style={{position:'absolute',left:(i*197)%1080,top:((i*263+f*(1+(i%3)*0.5))%1920),width:8,height:8,borderRadius:4,background:'rgba(255,255,255,.45)',opacity:.25+.35*Math.sin(f/16+i),zIndex:1}}/>)}
  <div style={{position:'absolute',inset:0,transform:`scale(${cam})`,transformOrigin:'50% 46%'}}>
  {/* headline */}
  <div style={{position:'absolute',top:54,left:SAFE,width:W,textAlign:'center',zIndex:40}}>
   <div style={{display:'inline-block',background:'#DC2626',color:'#fff',borderRadius:999,padding:'8px 28px',fontWeight:900,fontSize:29,letterSpacing:2,transform:`scale(${pop(lt*2.2)})`}}>▶ UPLOAD TIME</div>
   <div style={{marginTop:18,fontFamily:FB,fontSize:98,lineHeight:.95,color:'#fff',textShadow:'0 10px 30px rgba(0,0,0,.45)',transform:`translateY(${(1-ease(lt*2))*46}px)`,opacity:ease(lt*2.5)}}>{HEAD[scene][0]}</div>
   <div style={{fontFamily:FB,fontSize:88,lineHeight:.95,color:'#FFD60A',textShadow:'0 10px 30px rgba(0,0,0,.45)',transform:`translateY(${(1-ease(lt*2-.25))*46}px)`,opacity:ease(lt*2.5-.3)}}>{HEAD[scene][1]}</div>
  </div>

  {scene===0&&<>
   <Skyline color="rgba(2,6,23,.55)"/>
   <div style={{position:'absolute',left:120,top:1280,width:840,height:26,background:'rgba(255,255,255,.25)',borderRadius:13,zIndex:3}}/>
   <Person left={96} top={860} scale={0.82} shirt="#7C3AED" wave/>
   <Clock size={560} left={330} top={520} hour={7} spin={lt*160}/>
   <Chip label="7 AM" color="#F59E0B" left={96} top={500} rot={-7} lt={lt} delay={0.7}/>
   <Chip label="1 PM" color="#0EA5E9" left={806} top={560} rot={7} lt={lt} delay={1.2}/>
   <Chip label="7 PM" color="#DC2626" left={760} top={1010} rot={-6} lt={lt} delay={1.7}/>
  </>}

  {scene===1&&<>
   <Skyline color="rgba(2,6,23,.5)" bottom={300}/>
   <Person left={70} top={980} scale={0.78} shirt="#DC2626" wave/>
   <Person left={720} top={980} scale={0.78} shirt="#0EA5E9" wave/>
   <Person left={395} top={1060} scale={0.72} shirt="#F59E0B"/>
   <Bubble label="UPLOAD AT 6 AM!" left={86} top={520} color="#F59E0B" lt={lt} delay={0.85} rot={-5}/>
   <Bubble label="POST AT 2 PM!" left={470} top={700} color="#0EA5E9" lt={lt} delay={1.55} rot={4}/>
   <Bubble label="7 PM IS BEST!" left={180} top={880} color="#DC2626" lt={lt} delay={2.3} rot={-3}/>
   {lt>2.3&&<div style={{position:'absolute',left:500,top:600,fontSize:110,zIndex:35,transform:`scale(${pop((lt-2.3)*2.6)}) rotate(${Math.sin(f/4)*10}deg)`}}>💥</div>}
  </>}

  {scene===2&&<>
   <div style={{position:'absolute',left:340,top:430,fontFamily:FB,fontSize:430,color:'rgba(255,255,255,.92)',zIndex:8,textShadow:'0 0 90px rgba(167,139,250,.9)',transform:`scale(${pop(lt*1.9)}) rotate(${Math.sin(f/20)*4}deg)`,opacity:lt<1.55?1:Math.max(.14,1-(lt-1.55))}}>?</div>
   <div style={{position:'absolute',left:180,top:360,width:720,height:980,background:'linear-gradient(180deg,rgba(253,224,71,.34),rgba(253,224,71,0))',clipPath:'polygon(42% 0,58% 0,100% 100%,0 100%)',opacity:ease(lt*1.4-0.7),zIndex:5}}/>
   <Monitor lt={Math.max(0,lt-1.45)} top={880}>
     <div style={{textAlign:'center',paddingTop:120}}>
      <div style={{fontSize:130}}>▶️</div>
      <div style={{fontFamily:FB,fontSize:76,color:'#fff',letterSpacing:2}}>YOUTUBE STUDIO</div>
      <div style={{color:'#A5B4FC',fontWeight:800,fontSize:34}}>asal jawab yahan hai</div>
     </div>
   </Monitor>
  </>}

  {scene===3&&<>
   <Monitor lt={lt} top={470}>
    <div style={{display:'flex',gap:22}}>
     <div style={{width:250,display:'flex',flexDirection:'column',gap:18}}>
      {['Dashboard','Content','Analytics','Audience','Settings'].map((m,i)=>{
       const active=(m==='Analytics'&&lt>1.25&&lt<=2.45)||(m==='Audience'&&lt>2.45);
       return <div key={m} style={{padding:'20px 24px',borderRadius:18,fontWeight:900,fontSize:33,color:active?'#fff':'#94A3B8',background:active?'#7C3AED':'rgba(255,255,255,.06)',transform:active?'scale(1.05)':'none',boxShadow:active?'0 14px 34px rgba(124,58,237,.55)':'none'}}>{m}</div>;})}
     </div>
     <div style={{flex:1}}>
      <div style={{color:'#fff',fontFamily:FB,fontSize:52,letterSpacing:1,lineHeight:1.02}}>WHEN YOUR VIEWERS<br/>ARE ON YOUTUBE</div>
      <div style={{marginTop:26,position:'relative',height:470}}><Heatmap lt={Math.max(0,lt-3.55)} left={0} top={0} width={540}/></div>
     </div>
    </div>
   </Monitor>
   <Cursor x={280} y={lt<2.45?820:918} clickAt={lt<2.45?1.25:2.45} lt={lt}/>
   <Chip label="ANALYTICS" color="#7C3AED" left={96} top={1400} rot={-4} lt={lt} delay={1.25} size={54}/>
   <Chip label="AUDIENCE" color="#DC2626" left={620} top={1400} rot={4} lt={lt} delay={2.45} size={54}/>
  </>}

  {scene===4&&<>
   <Monitor lt={lt} top={500}>
    <div style={{color:'#fff',fontFamily:FB,fontSize:58,letterSpacing:1}}>WHEN YOUR VIEWERS ARE ON YOUTUBE</div>
    <div style={{color:'#C4B5FD',fontWeight:800,fontSize:30,margin:'8px 0 30px'}}>har din · har ghanta</div>
    <div style={{position:'relative',height:500}}><Heatmap lt={lt} left={0} top={0} width={820} scan/></div>
    <div style={{display:'flex',gap:18,marginTop:6}}>
     <span style={{background:'#FACC15',color:'#111827',fontWeight:900,borderRadius:999,padding:'10px 26px',fontSize:30}}>🟨 sab se zyada viewers</span>
     <span style={{background:'rgba(255,255,255,.12)',color:'#E9D5FF',fontWeight:800,borderRadius:999,padding:'10px 26px',fontSize:30}}>👀 👥 👤</span>
    </div>
   </Monitor>
   <Chip label="YE TIME BEST HAI ✓" color="#16A34A" left={300} top={1470} rot={-3} lt={lt} delay={3.75} size={56}/>
  </>}

  {scene===5&&<>
   <Monitor lt={lt} top={470}>
    <div style={{color:'#fff',fontFamily:FB,fontSize:56}}>WHEN YOUR VIEWERS ARE ON YOUTUBE</div>
    <div style={{position:'relative',height:470,marginTop:26}}><Heatmap lt={lt} left={0} top={0} width={820} empty/></div>
    <div style={{textAlign:'center',color:'#FCA5A5',fontWeight:900,fontSize:38}}>⚠️ Not enough data yet</div>
   </Monitor>
   <Person left={780} top={1260} scale={0.62} shirt="#475569" sleep/>
   <Chip label="NOT ENOUGH DATA" color="#DC2626" left={220} top={1420} rot={-4} lt={lt} delay={1.2} size={58}/>
  </>}

  {scene===6&&<>
   {/* dotted world */}
   {Array.from({length:150}).map((_,i)=>{const x=90+(i%18)*54+((Math.floor(i/18)%2)*24),y=560+Math.floor(i/18)*76;
     const pk=x>560&&x<760&&y>640&&y<900;
     return <div key={i} style={{position:'absolute',left:x,top:y,width:pk?30:18,height:pk?30:18,borderRadius:'50%',background:pk?'#22C55E':'rgba(125,211,252,.55)',boxShadow:pk?'0 0 34px rgba(34,197,94,.95)':'none',zIndex:4,opacity:ease(lt*2-i*0.008)}}/>;})}
   <div style={{position:'absolute',left:566,top:612,zIndex:20,background:'#fff',color:'#065F46',fontWeight:900,fontSize:36,borderRadius:999,padding:'10px 28px',transform:`scale(${pop((lt-0.9)*2.4)})`,opacity:cl((lt-0.9)*3),boxShadow:'0 18px 44px rgba(0,0,0,.4)'}}>📍 PAKISTAN</div>
   <Clock size={300} left={110} top={1040} hour={7} spin={lt*40}/>
   <Chip label="7 AM" color="#F59E0B" left={500} top={1080} rot={-6} lt={lt} delay={2.1}/>
   <Chip label="1 PM" color="#0EA5E9" left={700} top={1210} rot={5} lt={lt} delay={2.8}/>
   <Chip label="7 PM" color="#DC2626" left={500} top={1340} rot={-5} lt={lt} delay={3.5}/>
  </>}

  {scene===7&&<>
   <div style={{position:'absolute',left:640,top:470,width:300,height:300,borderRadius:150,background:'radial-gradient(circle,#FEF08A,#F59E0B)',boxShadow:'0 0 110px rgba(245,158,11,.85)',zIndex:3,transform:`translateY(${Math.max(0,120-lt*70)}px)`}}/>
   <div style={{position:'absolute',left:90,top:560,width:520,height:620,background:'rgba(255,255,255,.32)',borderRadius:34,border:'12px solid rgba(255,255,255,.75)',boxSizing:'border-box',zIndex:2}}/>
   <div style={{position:'absolute',left:56,top:1290,width:700,height:170,background:'#fff',borderRadius:'60px 60px 34px 34px',zIndex:6,boxShadow:'0 26px 60px rgba(0,0,0,.28)'}}/>
   <div style={{position:'absolute',left:56,top:1290,width:700,height:84,background:'#FCA5A5',borderRadius:'60px 60px 30px 30px',zIndex:7}}/>
   <Person left={170} top={820} scale={0.92} shirt="#F59E0B" wave/>
   <PhoneBig time="7:00" label="AM · MORNING" left={660} top={900} lt={lt} delay={0.95} color="#F59E0B"/>
   <div style={{position:'absolute',left:120,top:700,fontSize:92,zIndex:18,transform:`rotate(${Math.sin(f/4)*12}deg) scale(${pop(lt*2.4)})`}}>⏰</div>
  </>}

  {scene===8&&<>
   <Skyline color="rgba(8,47,73,.5)" bottom={260}/>
   <div style={{position:'absolute',left:76,top:1180,width:620,height:34,background:'#92400E',borderRadius:17,zIndex:8}}/>
   <div style={{position:'absolute',left:150,top:1214,width:36,height:230,background:'#78350F',zIndex:8}}/>
   <div style={{position:'absolute',left:580,top:1214,width:36,height:230,background:'#78350F',zIndex:8}}/>
   <div style={{position:'absolute',left:430,top:1060,fontSize:120,zIndex:12}}>🍔</div>
   <div style={{position:'absolute',left:120,top:1080,fontSize:104,zIndex:12}}>🥤</div>
   <Person left={180} top={700} scale={0.9} shirt="#0EA5E9" phone/>
   <PhoneBig time="1:00" label="PM · LUNCH" left={650} top={820} lt={lt} delay={0.9} color="#0EA5E9"/>
  </>}

  {scene===9&&<>
   <div style={{position:'absolute',left:90,top:760,width:280,height:280,borderRadius:140,background:'radial-gradient(circle,#FDE68A,#EA580C)',boxShadow:'0 0 110px rgba(234,88,12,.9)',zIndex:3,transform:`translateY(${lt*46}px)`}}/>
   <Skyline color="rgba(2,6,23,.72)" bottom={280}/>
   <Person left={120} top={1010} scale={0.8} shirt="#DC2626" phone/>
   <Person left={400} top={1040} scale={0.74} shirt="#7C3AED" wave/>
   <PhoneBig time="7:00" label="PM · EVENING" left={660} top={830} lt={lt} delay={1.0} color="#DC2626"/>
   <div style={{position:'absolute',left:120,top:620,fontSize:84,zIndex:12}}>🏠</div>
  </>}

  {scene===10&&<>
   <div style={{position:'absolute',left:76,top:500,width:530,zIndex:10,transform:`rotate(-3deg) scale(${pop(lt*1.9)})`,opacity:cl(lt*2.4)}}>
    <div style={{background:'#DC2626',color:'#fff',fontFamily:FB,fontSize:62,textAlign:'center',padding:'16px 0',borderRadius:'34px 34px 0 0',letterSpacing:3}}>CALENDAR</div>
    <div style={{background:'#fff',borderRadius:'0 0 34px 34px',padding:30,boxShadow:'0 34px 80px rgba(0,0,0,.5)'}}>
     <div style={{display:'grid',gridTemplateColumns:'repeat(7,1fr)',gap:14}}>
      {Array.from({length:28}).map((_,i)=>{const marked=[2,5,9,12,16,19,23,26].includes(i);const on=lt>0.5+i*0.09;
       return <div key={i} style={{height:74,borderRadius:16,background:marked&&on?'#FACC15':'#F1F5F9',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:900,fontSize:32,color:'#334155',transform:marked&&on?'scale(1.08)':'none'}}>{marked&&on?'▶':i+1}</div>;})}
     </div>
    </div>
   </div>
   <div style={{position:'absolute',left:650,top:560,width:356,zIndex:10,background:'rgba(15,23,42,.92)',borderRadius:32,padding:'26px 24px',boxSizing:'border-box',boxShadow:'0 30px 70px rgba(0,0,0,.5)',transform:`rotate(3deg) scale(${pop((lt-1.9)*2)})`,opacity:cl((lt-1.9)*2.6)}}>
    <div style={{color:'#fff',fontWeight:900,fontSize:30,marginBottom:18}}>VIEWERS ACTIVE</div>
    <div style={{position:'relative',height:430}}><Heatmap lt={Math.max(0,lt-2.0)} left={-8} top={0} width={330}/></div>
   </div>
   <Chip label="TEST" color="#0EA5E9" left={110} top={1330} rot={-5} lt={lt} delay={0.15} size={56}/>
   <Chip label="ANALYZE" color="#7C3AED" left={360} top={1330} rot={3} lt={lt} delay={1.05} size={56}/>
   <Chip label="OPTIMIZE ✓" color="#16A34A" left={660} top={1330} rot={-3} lt={lt} delay={1.95} size={56}/>
  </>}

  {scene===11&&<>
   <Skyline color="rgba(2,6,23,.55)"/>
   <Clock size={520} left={280} top={480} hour={lt<0.8?7+lt*9:lt<1.55?13:19} spin={lt<0.8?lt*300:0}/>
   <Chip label="7 AM" color="#F59E0B" left={96} top={540} rot={-7} lt={lt} delay={0.15} size={56}/>
   <Chip label="1 PM" color="#0EA5E9" left={820} top={540} rot={7} lt={lt} delay={0.55} size={56}/>
   <Chip label="7 PM" color="#DC2626" left={800} top={960} rot={-6} lt={lt} delay={0.95} size={56}/>
   <Bubble label="7 AM 🙋" left={96} top={1120} color="#F59E0B" lt={lt} delay={1.1} rot={-4}/>
   <Bubble label="7 PM 🔥" left={600} top={1240} color="#DC2626" lt={lt} delay={1.6} rot={4}/>
   <div style={{position:'absolute',left:240,top:1450,width:600,textAlign:'center',zIndex:32,background:'#DC2626',color:'#fff',borderRadius:999,padding:'24px 0',fontFamily:FB,fontSize:72,letterSpacing:2,transform:`translateY(${Math.sin(f/7)*9}px) scale(${pop((lt-1.6)*2.4)})`,opacity:cl((lt-1.6)*3),boxShadow:'0 26px 60px rgba(0,0,0,.5)'}}>💬 COMMENT BELOW</div>
   <div style={{position:'absolute',left:350,top:1600,width:380,textAlign:'center',zIndex:32,background:'#fff',color:'#DC2626',borderRadius:999,padding:'16px 0',fontFamily:FB,fontSize:58,transform:`scale(${pop((lt-2.3)*2.4)})`,opacity:cl((lt-2.3)*3),boxShadow:'0 22px 50px rgba(0,0,0,.45)'}}>SUBSCRIBE 🔔</div>
  </>}
  </div>
  <Caption/>
 </AbsoluteFill>;
};
