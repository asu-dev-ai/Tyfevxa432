import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

const DUR=[197,152,154,137,175,157,120,151,128,126,160,138];
export const TOTAL_FRAMES=DUR.reduce((a,b)=>a+b,0);
const STARTS=DUR.map((_,i)=>DUR.slice(0,i).reduce((a,b)=>a+b,0));
const VO=[
"Ek game, jis ne poori duniya ko pagal kar diya, phir sarkaron ne usi ko ban kar diya. Kyun?",
"Sau khiladi, ek island, aur har taraf goliyan. Sirf ek hi bachega.",
"Ye tha Brendan Greene, ek akela banda, jis ne ye poora jadoo banaya.",
"Do hazaar satra mein game aaya, aur dekhte hi dekhte har jagah chha gaya.",
"Ek hi waqt mein battis lakh se zyada khiladi online. Ye tha duniya ka record.",
"Har match mein ladai, har gali mein khatra, aur aakhir mein sirf ek winner.",
"Phir mobile par aaya, aur ek arab se zyada downloads ho gaye.",
"Lekin do hazaar bees mein India ne PUBG Mobile par ban laga diya.",
"Pakistan mein bhi ban laga, phir court ke baad wapas bhi aaya.",
"Udhar Fortnite free aaya, aur PUBG ke khiladi kam hone lage.",
"India mein game BGMI ban kar wapas aaya, aur Chicken Dinner phir goonja.",
"Sawal ye hai, kya PUBG apna purana taaj wapas le sakega?"];
const KEY=new Set(['ban','Kyun?','Sau','Brendan','Greene,','satra','battis','record.','winner.','arab','India','Pakistan','Fortnite','BGMI','Chicken','taaj']);
const A=(f:string)=>staticFile(`pubg-test-60s/${f}`);
const clamp={extrapolateLeft:'clamp' as const,extrapolateRight:'clamp' as const};
const ease=(f:number,a:number,b:number)=>interpolate(f,[a,b],[0,1],{...clamp,easing:(t:number)=>1-Math.pow(1-t,3)});

// Camera arc wrapper: direction/depth varies per scene. bg blurred, fg sharp.
const Arc:React.FC<{dir:number;depth:number;children:React.ReactNode;bg?:string}>=({dir,depth,children,bg})=>{
 const f=useCurrentFrame(); const {durationInFrames}=useVideoConfig();
 const p=ease(f,0,durationInFrames);
 const ry=interpolate(p,[0,1],[-9*dir*depth,7*dir*depth]);
 const x=interpolate(p,[0,1],[42*dir*depth,-38*dir*depth]);
 const sc=interpolate(p,[0,0.5,1],[1.09,1.0,1.04+0.03*depth]);
 const bgBlur=interpolate(p,[0,0.5,1],[14,5,12]);
 return <AbsoluteFill style={{background:'#070708',overflow:'hidden',perspective:1400}}>
  {bg&&<Img src={A(bg)} style={{position:'absolute',inset:-80,width:'calc(100% + 160px)',height:'calc(100% + 160px)',objectFit:'cover',filter:`blur(${bgBlur}px) brightness(0.38) saturate(0.8)`,transform:`translateX(${-x*0.5}px) scale(1.15)`}}/>}
  <AbsoluteFill style={{transform:`translateX(${x}px) rotateY(${ry}deg) scale(${sc})`,transformStyle:'preserve-3d'}}>{children}</AbsoluteFill>
  <AbsoluteFill style={{background:'radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,0.75) 100%)',pointerEvents:'none'}}/>
 </AbsoluteFill>;
};
const Big:React.FC<{text:string;color?:string;size?:number;top?:number}>=({text,color='#fff',size=120,top=90})=>{
 const f=useCurrentFrame(); const s=spring({frame:f,fps:30,config:{damping:13,stiffness:190,mass:0.9}});
 return <div style={{position:'absolute',top,left:0,right:0,textAlign:'center',fontFamily:'Arial Black, Arial',fontWeight:900,fontSize:size,color,letterSpacing:2,textShadow:'0 10px 40px rgba(0,0,0,.9)',transform:`scale(${interpolate(s,[0,1],[1.5,1])})`,opacity:s}}>{text}</div>;
};
const Card:React.FC<{src:string;w?:number;x?:number;y?:number;rot?:number}>=({src,w=980,x=470,y=210,rot=0})=>{
 const f=useCurrentFrame(); const p=ease(f,4,22);
 return <Img src={A(src)} style={{position:'absolute',left:x,top:y,width:w,borderRadius:16,border:'6px solid rgba(255,255,255,.9)',boxShadow:'0 40px 90px rgba(0,0,0,.85)',transform:`translateY(${(1-p)*90}px) rotate(${rot}deg) scale(${0.92+0.08*p})`,opacity:p}}/>;
};
const Clip:React.FC<{src:string;w?:number;x?:number;y?:number}>=({src,w=1180,x=370,y=170})=>{
 const f=useCurrentFrame(); const p=ease(f,0,14);
 return <div style={{position:'absolute',left:x,top:y,width:w,borderRadius:20,overflow:'hidden',border:'5px solid #e8b400',boxShadow:'0 40px 100px rgba(0,0,0,.9)',transform:`scale(${0.9+0.1*p})`,opacity:p}}>
  <OffthreadVideo src={A(src)} muted style={{width:'100%',display:'block'}}/></div>;
};
// Transition overlays, unique per scene entry
const Trans:React.FC<{kind:string}>=({kind})=>{
 const f=useCurrentFrame(); if(f>20) return null; const p=f/20;
 const base:React.CSSProperties={position:'absolute',inset:0,pointerEvents:'none'};
 if(kind==='glitch')return <div style={base}>{[0,1,2,3,4].map(i=><div key={i} style={{position:'absolute',left:(i%2? -40:40)*(1-p),top:i*220,width:'100%',height:110,background:i%2?'rgba(255,0,40,.35)':'rgba(0,220,255,.3)',opacity:1-p}}/>)}</div>;
 if(kind==='zoom')return <div style={{...base,border:`${Math.round(300*(1-p))}px solid #000`,opacity:1-p}}/>;
 if(kind==='splash')return <div style={base}>{Array.from({length:14}).map((_,i)=><div key={i} style={{position:'absolute',left:960+Math.cos(i*2.4)*620*p,top:500+Math.sin(i*2.4)*380*p,width:90*(1-p)+20,height:90*(1-p)+20,borderRadius:'50%',background:i%2?'#c40012':'#e8b400',opacity:0.85*(1-p)}}/>)}</div>;
 if(kind==='tear')return <div style={base}><div style={{position:'absolute',left:0,top:0,width:'52%',height:'100%',background:'#e8e2d4',transform:`translateX(${-105*p}%) rotate(${-3*p}deg)`,clipPath:'polygon(0 0,100% 0,92% 25%,100% 50%,90% 75%,100% 100%,0 100%)'}}/><div style={{position:'absolute',right:0,top:0,width:'52%',height:'100%',background:'#ddd5c2',transform:`translateX(${105*p}%) rotate(${3*p}deg)`,clipPath:'polygon(8% 0,100% 0,100% 100%,0 100%,10% 75%,0 50%,8% 25%)'}}/></div>;
 if(kind==='slide')return <div style={{...base,background:'#0a0a12',transform:`translateX(${100*p}%)`}}/>;
 if(kind==='shatter')return <div style={base}>{Array.from({length:18}).map((_,i)=><div key={i} style={{position:'absolute',left:(i%6)*320,top:Math.floor(i/6)*360,width:300,height:340,background:'rgba(180,220,255,.28)',border:'2px solid rgba(255,255,255,.6)',transform:`translate(${(i%2?1:-1)*260*p}px,${180*p}px) rotate(${(i-9)*9*p}deg)`,opacity:1-p}}/>)}</div>;
 if(kind==='morph')return <div style={{...base,display:'flex',alignItems:'center',justifyContent:'center'}}><div style={{width:400+1500*p,height:400+900*p,background:'#101828',borderRadius:`${50-40*p}% ${30+30*p}% ${45}% ${35}%`,opacity:1-p}}/></div>;
 if(kind==='stampin')return <div style={{...base,background:`rgba(160,0,10,${0.35*(1-p)})`}}/>;
 if(kind==='smoke')return <div style={base}>{Array.from({length:10}).map((_,i)=><div key={i} style={{position:'absolute',left:i*200-100,top:700-500*p+(i%3)*60,width:420,height:260,borderRadius:'50%',background:'rgba(200,200,210,.5)',filter:'blur(50px)',opacity:0.8*(1-p)}}/>)}</div>;
 if(kind==='rgb')return <div style={base}><div style={{position:'absolute',inset:0,background:'rgba(255,0,60,.3)',transform:`translateX(${-30*(1-p)}px)`,mixBlendMode:'screen'}}/><div style={{position:'absolute',inset:0,background:'rgba(0,255,200,.25)',transform:`translateX(${30*(1-p)}px)`,mixBlendMode:'screen'}}/></div>;
 if(kind==='fire')return <div style={{...base,background:`linear-gradient(to top, rgba(255,90,0,${0.75*(1-p)}), rgba(255,180,0,${0.35*(1-p)}) 45%, transparent 75%)`}}/>;
 if(kind==='ink')return <div style={{...base,background:'#050505',clipPath:`circle(${120*p}% at 50% 50%)`,opacity:1-p}}/>;
 return null;
};
const Counter:React.FC<{to:number;label:string;from?:number}>=({to,label,from=0})=>{
 const f=useCurrentFrame(); const p=ease(f,10,70); const v=Math.round(from+(to-from)*p);
 return <div style={{position:'absolute',top:330,left:0,right:0,textAlign:'center'}}>
  <div style={{fontFamily:'Arial Black, Arial',fontWeight:900,fontSize:150,color:'#ffd200',textShadow:'0 12px 50px rgba(0,0,0,.9)'}}>{v.toLocaleString('en-US')}</div>
  <div style={{fontFamily:'Arial',fontWeight:700,fontSize:44,color:'#fff',letterSpacing:6}}>{label}</div></div>;
};
const Stamp:React.FC<{text:string}>=({text})=>{
 const f=useCurrentFrame(); const p=ease(f,55,66); if(f<55)return null;
 return <div style={{position:'absolute',top:400,left:560,width:800,textAlign:'center',fontFamily:'Arial Black, Arial',fontWeight:900,fontSize:130,color:'#ff1e27',border:'12px solid #ff1e27',borderRadius:18,padding:'10px 0',transform:`rotate(-8deg) scale(${2.2-1.2*p})`,opacity:p,background:'rgba(0,0,0,.35)'}}>{text}</div>;
};
const HeadlineLine:React.FC=()=>{const f=useCurrentFrame();const p=ease(f,35,75);
 return <div style={{position:'absolute',left:520,top:318,width:880*p,height:5,background:'#ff1e27',boxShadow:'0 0 12px #ff1e27'}}/>;};
const ChartLine:React.FC<{down?:boolean}>=({down})=>{
 const f=useCurrentFrame(); const p=ease(f,15,80);
 const pts=down?'0,60 220,90 440,180 660,300':'0,320 220,260 440,150 660,40';
 return <svg style={{position:'absolute',left:620,top:560,width:700,height:380,overflow:'visible'}}>
  <polyline points={pts} fill="none" stroke={down?'#ff4040':'#2ee66b'} strokeWidth={12} strokeLinecap="round" strokeDasharray={1100} strokeDashoffset={1100*(1-p)}/>
 </svg>;
};
const Timeline:React.FC=()=>{const f=useCurrentFrame();const p=ease(f,10,90);
 return <div style={{position:'absolute',left:260,right:260,bottom:190}}>
  <div style={{height:10,background:'rgba(255,255,255,.25)',borderRadius:5}}><div style={{height:'100%',width:`${p*100}%`,background:'#ffd200',borderRadius:5}}/></div>
  <div style={{display:'flex',justifyContent:'space-between',fontFamily:'Arial',fontWeight:800,fontSize:38,color:'#fff',marginTop:14}}><span>2017</span><span>2018</span><span>2020</span><span>2021</span><span>2026</span></div></div>;};
const ZoneRing:React.FC=()=>{const f=useCurrentFrame();const p=ease(f,10,130);const r=430-300*p;
 return <div style={{position:'absolute',left:1500-r,top:120+ (430-r),width:r*2,height:r*2,border:'8px solid #3fa9ff',borderRadius:'50%',boxShadow:'0 0 40px #3fa9ff'}}/>;};
const Dhaga:React.FC=()=>{const f=useCurrentFrame();const p=ease(f,15,80);
 return <svg style={{position:'absolute',inset:0,width:1920,height:1080}}>
  <line x1={480} y1={300} x2={480+960*p} y2={300+140*p} stroke="#ff1e27" strokeWidth={6}/>
  <circle cx={480} cy={300} r={20} fill="#ffd200"/><circle cx={1440} cy={440} r={20} fill="#ffd200" opacity={p}/></svg>;};

const Scenes:React.FC[]=[
 //1 hook glitch + zoom crash arc deep
 ()=><Arc dir={1} depth={1.25} bg="01_pubg_key_art_squad.jpg"><Card src="01_pubg_key_art_squad.jpg" w={1150} x={385} y={130}/><Big text="BAN KYUN?" color="#ff1e27" size={150} top={730}/><Trans kind="glitch"/></Arc>,
 //2 clip + zone ring, arc left
 ()=><Arc dir={-1} depth={0.9} bg="05_erangel_map.jpg"><Clip src="erangel_drop_5s.mp4" w={1240} x={250} y={150}/><ZoneRing/><Big text="100 KHILADI" size={86} top={60}/><Trans kind="zoom"/></Arc>,
 //3 painter splash ONLY + portrait rack focus arc slow
 ()=><Arc dir={1} depth={0.7} bg="04_brendan_greene_portrait.webp"><Card src="04_brendan_greene_portrait.webp" w={820} x={550} y={90}/><Big text="BRENDAN GREENE" size={92} top={800}/><Trans kind="splash"/></Arc>,
 //4 paper tear + timeline + early access
 ()=><Arc dir={-1} depth={1.0} bg="01_pubg_early_access_menu_2017.jpg"><Card src="01_pubg_early_access_menu_2017.jpg" w={950} x={485} y={150}/><Big text="2017" color="#ffd200" size={130} top={40}/><Timeline/><Trans kind="tear"/></Arc>,
 //5 counter record + chart up + steamcharts card side, slide
 ()=><Arc dir={1} depth={0.85} bg="02_steamcharts_pubg_peak_3236027.png"><Card src="02_steamcharts_pubg_peak_3236027.png" w={640} x={90} y={430} rot={-3}/><Counter to={3236027} label="EK SAATH ONLINE — RECORD"/><ChartLine/><Trans kind="slide"/></Arc>,
 //6 fight clip + kill counter down + shatter
 ()=><Arc dir={-1} depth={1.15} bg="14_pubg_parachute_drop.jpg"><Clip src="fight_5s.mp4" w={1240} x={340} y={130}/><Counter to={1} from={100} label="KHILADI BACHA"/><Trans kind="shatter"/></Arc>,
 //7 mobile split + 1B counter + morph
 ()=><Arc dir={1} depth={0.95} bg="07_pubg_mobile_hands.jpg"><Card src="07_pubg_mobile_hands.jpg" w={720} x={120} y={220} rot={-4}/><Card src="08_pubg_mobile_gameplay.jpg" w={720} x={1080} y={220} rot={4}/><Counter to={1000000000} label="DOWNLOADS"/><Trans kind="morph"/></Arc>,
 //8 india doc headline line + BANNED stamp
 ()=><Arc dir={-1} depth={0.8} bg="15_doc_india_ban_news18.png"><Card src="15_doc_india_ban_news18.png" w={980} x={470} y={120}/><HeadlineLine/><Stamp text="BANNED"/><Trans kind="stampin"/></Arc>,
 //9 evidence board dhaga + smoke, two docs
 ()=><Arc dir={1} depth={1.05} bg="16_doc_pakistan_ban_dawn.png"><Card src="16_doc_pakistan_ban_dawn.png" w={680} x={170} y={230} rot={-4}/><Card src="06_india_ban_twitter_reactions.webp" w={680} x={1070} y={320} rot={3}/><Dhaga/><Big text="BAN... PHIR WAPSI" size={84} top={60}/><Trans kind="smoke"/></Arc>,
 //10 fortnite split + chart down + rgb
 ()=><Arc dir={-1} depth={1.1} bg="13_fortnite_key_art.webp"><Card src="13_fortnite_key_art.webp" w={740} x={140} y={220} rot={-3}/><Card src="03_pubg_steam_players_rise_fall_chart.jpg" w={740} x={1040} y={220} rot={3}/><Big text="FORTNITE FREE!" color="#3fa9ff" size={96} top={60}/><ChartLine down/><Trans kind="rgb"/></Arc>,
 //11 chicken dinner clip + bgmi doc inset + fire
 ()=><Arc dir={1} depth={1.2} bg="17_doc_bgmi_krafton.png"><Clip src="chicken_dinner_5s.mp4" w={1100} x={270} y={170}/><Card src="17_doc_bgmi_krafton.png" w={520} x={1280} y={430} rot={4}/><Big text="WAPSI!" color="#2ee66b" size={120} top={40}/><Trans kind="fire"/></Arc>,
 //12 logo arc deep + ink wipe + sawal
 ()=><Arc dir={-1} depth={1.3} bg="12_pubg_esports_stage.jpg"><Img src={A('09_pubg_logo.png')} style={{position:'absolute',left:460,top:170,width:1000,filter:'drop-shadow(0 30px 60px rgba(0,0,0,.9))'}}/><Big text="TAJ WAPAS?" color="#ffd200" size={140} top={700}/><Trans kind="ink"/></Arc>,
];
const SFX:[number,string,number][]=[
 [0,'sfx/earshot/glitch__burst.wav',0.7],[70,'sfx/earshot/impact__deep.wav',0.8],
 [STARTS[1],'sfx/earshot/pro_whoosh_big__windy.wav',0.7],[STARTS[1]+40,'sfx/earshot/riser__tension.wav',0.5],
 [STARTS[3],'sfx/earshot/shutter__film.wav',0.7],[STARTS[3]+50,'sfx/earshot/pro_pop__chirp.wav',0.6],
 [STARTS[4]+10,'sfx/chart_up.wav',0.8],[STARTS[4]+70,'sfx/earshot/logo_sting__spark.wav',0.7],
 [STARTS[5],'sfx/earshot/impact__blast.wav',0.7],[STARTS[5]+60,'sfx/earshot/click__thock.wav',0.7],
 [STARTS[6]+10,'sfx/earshot/pro_riser__nblips.wav',0.6],[STARTS[6]+70,'sfx/earshot/pro_pop__double.wav',0.7],
 [STARTS[7]+55,'sfx/earshot/impact__punch.wav',0.95],[STARTS[7]+35,'sfx/earshot/fit__whoosh.short__bamboo_swish.wav',0.6],
 [STARTS[8]+15,'sfx/earshot/click__snap.wav',0.8],[STARTS[8]+80,'sfx/earshot/click__double.wav',0.8],
 [STARTS[9],'sfx/earshot/glitch__data.wav',0.6],[STARTS[9]+15,'sfx/chart_down.wav',0.8],
 [STARTS[10],'sfx/earshot/riser__dark.wav',0.6],[STARTS[10]+50,'sfx/earshot/logo_sting__whoosh_glass.wav',0.7],
 [STARTS[11],'sfx/earshot/pro_whoosh_big__reverse.wav',0.7],[STARTS[11]+60,'sfx/earshot/impact__swell.wav',0.8],
];
const Captions:React.FC=()=>{
 const f=useCurrentFrame();
 let idx=STARTS.findIndex((s,i)=>f>=s&&f<s+DUR[i]); if(idx<0)idx=11;
 const local=f-STARTS[idx]; const words=VO[idx].split(' ');
 const wi=Math.min(words.length-1,Math.floor(local/DUR[idx]*words.length));
 const chunkStart=Math.floor(wi/3)*3; const chunk=words.slice(chunkStart,chunkStart+3);
 return <div style={{position:'absolute',bottom:46,left:0,right:0,display:'flex',justifyContent:'center'}}>
  <div style={{background:'rgba(0,0,0,.72)',borderRadius:999,padding:'14px 34px',display:'flex',gap:14}}>
   {chunk.map((w,i)=>{const gi=chunkStart+i;const active=gi===wi;
    return <span key={i} style={{fontFamily:'Arial',fontWeight:800,fontSize:52,color:active?'#0a0a0a':(KEY.has(w)?'#ffd200':'#fff'),background:active?'#fff':'transparent',borderRadius:10,padding:'2px 12px'}}>{w}</span>;})}
  </div></div>;
};
export const Test60:React.FC=()=>(
 <AbsoluteFill style={{background:'#070708'}}>
  {Scenes.map((S,i)=><Sequence key={i} from={STARTS[i]} durationInFrames={DUR[i]}><S/></Sequence>)}
  {DUR.map((_,i)=><Sequence key={'vo'+i} from={STARTS[i]} durationInFrames={DUR[i]}><Audio src={A(`vo_${String(i+1).padStart(2,'0')}.mp3`)}/></Sequence>)}
  <Audio src={A('bg_music.mp3')} volume={0.16}/>
  {SFX.map(([at,src,vol],i)=><Sequence key={'sfx'+i} from={at} durationInFrames={90}><Audio src={staticFile(src)} volume={vol}/></Sequence>)}
  <Captions/>
 </AbsoluteFill>
);
