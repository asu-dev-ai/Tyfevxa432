import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {WORDS, SENT_START, type Word} from './words';
import '../../fonts';
const FF='Inter, sans-serif'; const FB='"Bebas Neue", sans-serif';
const SAFE=64; const W=1080-SAFE*2;
const INK='#101828'; const RED='#FF0033'; const BLUE='#2563EB'; const GREEN='#0E9F6E'; const AMBER='#F59E0B'; const GREY='#8A94A6';
const clamp01=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>1-Math.pow(1-clamp01(v),3);
const pop=(t:number,at:number)=>ease((t-at)/0.35);
const KEY=new Set(['shorts','views','paisa','play','replay','view','count','watch','time','partner','program','earning','engaged','retention','check']);

// captions: 2-3 words, yellow key words, white badge on spoken word
const CaptionBar:React.FC=()=>{
 const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const sent=WORDS.reduce<{n:number}|null>((a,w)=>(t>=w.start-0.1&&t<=w.end+0.3?{n:w.sent}:a),null);
 if(!sent)return null;
 const ws=WORDS.filter(w=>w.sent===sent.n);
 let cur=ws.findIndex(w=>t>=w.start&&t<w.end);
 if(cur<0){const sp=ws.map((w,i)=>t>=w.end?i:-1).filter(i=>i>=0);cur=sp.length?sp[sp.length-1]:0;}
 const chunk=Math.floor(cur/3)*3;const show=ws.slice(chunk,chunk+3);
 return <div style={{position:'absolute',left:SAFE,width:W,bottom:56,display:'flex',justifyContent:'center',zIndex:40}}>
  <div style={{background:INK,borderRadius:999,padding:'15px 28px',fontSize:43,fontWeight:600,fontFamily:FF,color:'#FFF',maxWidth:W,boxSizing:'border-box',textAlign:'center',whiteSpace:'nowrap',overflow:'hidden',boxShadow:'0 18px 40px rgba(16,24,40,0.28)'}}>
   {show.map((w:Word,i:number)=>{const gi=chunk+i;const isCur=gi===cur;const spoken=t>=w.start;const key=KEY.has(w.w.toLowerCase().replace(/[?,.]/g,''));
    return <span key={i} style={isCur?{background:'#FFF',color:INK,fontWeight:800,borderRadius:10,padding:'3px 10px',margin:'0 3px'}:{color:key&&spoken?'#FFD60A':spoken?'#FFF':'rgba(255,255,255,0.42)',fontWeight:key&&spoken?800:600,margin:'0 3px'}}>{w.w}</span>;})}
  </div></div>;
};

// point on polyline at progress p (arc-length), dot rides exact tip
const tip=(pts:number[][],p:number)=>{
 const lens=pts.slice(1).map((q,i)=>Math.hypot(q[0]-pts[i][0],q[1]-pts[i][1]));
 const total=lens.reduce((a,b)=>a+b,0);let d=clamp01(p)*total;
 for(let i=0;i<lens.length;i++){if(d<=lens[i]){const s=lens[i]?d/lens[i]:0;
  return [pts[i][0]+(pts[i+1][0]-pts[i][0])*s,pts[i][1]+(pts[i+1][1]-pts[i][1])*s];}d-=lens[i];}
 return pts[pts.length-1];
};
const Chart:React.FC<{pts:number[][];p:number;color:string;width?:number;dot?:boolean;fill?:string}>=({pts,p,color,width=14,dot=true,fill})=>{
 const [dx,dy]=tip(pts,p);
 return <svg width={W} height={760} viewBox={`0 0 ${W} 760`} style={{display:'block',overflow:'visible'}}>
  {fill&&p>0?<polygon points={`${pts[0][0]},760 ${pts.map(q=>q.join(',')).join(' ')} ${pts[pts.length-1][0]},760`} fill={fill} opacity={0.55*p}/>:null}
  <polyline points={pts.map(q=>q.join(',')).join(' ')} fill="none" stroke={color} strokeWidth={width}
   strokeLinecap="round" strokeLinejoin="round" pathLength={100} strokeDasharray={100} strokeDashoffset={100*(1-clamp01(p))}/>
  {dot&&p>0?<><circle cx={dx} cy={dy} r={30} fill={color} opacity={0.18}/><circle cx={dx} cy={dy} r={17} fill="#FFF" stroke={color} strokeWidth={8}/></>:null}
 </svg>;
};
const Coin:React.FC<{x:number;y:number;s:number;spin:number;op?:number}>=({x,y,s,spin,op=1})=>(
 <div style={{position:'absolute',left:x,top:y,width:s,height:s,borderRadius:999,opacity:op,
  background:'radial-gradient(circle at 35% 30%,#FFE58A,#F5B301 62%,#D97706)',border:'5px solid #B45309',
  display:'flex',alignItems:'center',justifyContent:'center',fontFamily:FB,fontSize:s*0.55,color:'#7C2D12',
  transform:`scaleX(${0.35+0.65*Math.abs(Math.cos(spin))})`,boxShadow:'0 12px 24px rgba(217,119,6,0.35)',zIndex:6}}>₹</div>);
const Wallet:React.FC<{t:number;at:number;amount:string;label:string;color:string}>=({t,at,amount,label,color})=>{
 const p=pop(t,at);if(p<=0)return null;
 return <div style={{opacity:p,transform:`translateY(${(1-p)*50}px) scale(${0.9+0.1*p})`,display:'flex',alignItems:'center',gap:34}}>
  <svg width={330} height={230} viewBox="0 0 330 230">
   <rect x={8} y={28} width={314} height={194} rx={42} fill="#FFF" stroke={INK} strokeWidth={10}/>
   <rect x={8} y={28} width={314} height={52} rx={26} fill={color} opacity={0.16}/>
   <path d="M330 96 h-92 a34 34 0 0 0 0 68 h92 z" fill="#FFF" stroke={INK} strokeWidth={10}/>
   <circle cx={272} cy={130} r={15} fill={color}/>
  </svg>
  <div>
   <div style={{fontWeight:900,fontSize:32,letterSpacing:3,color:GREY}}>{label}</div>
   <div style={{fontFamily:FB,fontSize:118,lineHeight:1,color}}>{amount}</div>
  </div>
 </div>;
};
const Logo:React.FC<{t:number;at:number;h:number}>=({t,at,h})=>{
 const p=pop(t,at);if(p<=0)return null;
 return <div style={{opacity:p,transform:`scale(${0.7+0.3*p}) rotate(${Math.sin(t*1.8)*3}deg)`,filter:'drop-shadow(0 20px 34px rgba(255,0,51,0.30))'}}>
  <Img src={staticFile('shorts-views/shorts_logo.svg')} style={{height:h,width:h,objectFit:'contain'}}/></div>;
};
const Tag:React.FC<{t:number;at:number;text:string;color:string;size?:number}>=({t,at,text,color,size=40})=>{
 const p=pop(t,at);if(p<=0)return null;
 return <div style={{opacity:p,transform:`scale(${0.8+0.2*p}) rotate(-2deg)`,background:color,color:'#FFF',fontWeight:900,
  fontSize:size,padding:'12px 28px',borderRadius:18,whiteSpace:'nowrap',boxShadow:'0 16px 32px rgba(16,24,40,0.22)'}}>{text}</div>;
};

export const ShortsViewsV2:React.FC=()=>{
 const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const sentIdx=SENT_START.reduce((a,s,i)=>t>=s?i:a,0);
 const hues=['#FFF1F2','#EFF6FF','#F5F3FF','#ECFDF5','#FFFBEB'];
 // S1 counter + chart
 const countP=ease((t-0.7)/1.6); const viewsVal=Math.round(250000*countP);
 const chart1=ease((t-0.9)/1.7);
 const pts1=[[10,700],[170,640],[330,665],[500,520],[660,545],[820,300],[942,110]];
 // S4 retention
 const chart4=ease((t-17.0)/1.15);
 const pts4=[[10,690],[180,470],[360,540],[540,380],[720,430],[942,150]];
 return <AbsoluteFill style={{background:`linear-gradient(180deg,${hues[sentIdx]} 0%,#F6F8FC 46%,#EEF2F7 100%)`,overflow:'hidden',fontFamily:FF,color:INK}}>
  {/* light analytics grid world — full screen, no header/card/waveform/chips */}
  {Array.from({length:11}).map((_,i)=><div key={'v'+i} style={{position:'absolute',left:SAFE+i*(W/10),top:0,width:2,height:1920,background:'rgba(37,99,235,0.07)'}}/>)}
  {Array.from({length:19}).map((_,i)=><div key={'h'+i} style={{position:'absolute',left:0,top:80+i*100,width:1080,height:2,background:'rgba(37,99,235,0.07)'}}/>)}
  <div style={{position:'absolute',left:SAFE,top:150,width:3,height:1420,background:'rgba(16,24,40,0.28)'}}/>
  <div style={{position:'absolute',left:SAFE,top:1568,width:W,height:3,background:'rgba(16,24,40,0.28)'}}/>
  {['250K','200K','150K','100K','50K','0'].map((x,i)=><div key={x} style={{position:'absolute',left:8,top:210+i*268,fontWeight:800,fontSize:26,color:GREY,width:52,textAlign:'right'}}>{x}</div>)}

  {sentIdx===0?<>
   <div style={{position:'absolute',left:SAFE+26,top:92,display:'flex',alignItems:'center',gap:26}}>
    <Logo t={t} at={0.15} h={150}/>
    <div style={{fontWeight:900,fontSize:36,letterSpacing:4,color:GREY}}>SHORTS&nbsp;·&nbsp;VIEWS</div>
   </div>
   <div style={{position:'absolute',left:SAFE,top:300,width:W,textAlign:'center'}}>
    <div style={{fontFamily:FB,fontSize:238,lineHeight:0.95,color:INK,letterSpacing:2}}>{viewsVal.toLocaleString('en-US')}</div>
    <div style={{fontWeight:900,fontSize:42,color:RED,letterSpacing:2}}>VIEWS ACHANAK BADH GAYE ↑</div>
   </div>
   <div style={{position:'absolute',left:SAFE,top:640,width:W}}>
    <Chart pts={pts1} p={chart1} color={RED} fill="rgba(255,0,51,0.10)"/>
   </div>
   {/* rupee coin rain that misses the empty wallet */}
   {Array.from({length:12}).map((_,i)=>{const cyc=((t*0.55+i/12)%1);const x=110+((i*97)%800);
    return <Coin key={i} x={x} y={960+cyc*400} s={88} spin={t*5+i} op={t>2.45?Math.sin(Math.PI*cyc)*0.95:0}/>;})}
   <div style={{position:'absolute',left:SAFE+30,top:1380}}>
    <Wallet t={t} at={2.7} amount="₹0" label="PAISA" color={AMBER}/>
   </div>
   <div style={{position:'absolute',right:SAFE+10,top:1635}}>
    <Tag t={t} at={3.25} text="KYUN NAHI BADHA?" color={INK} size={40}/>
   </div>
  </>:null}

  {sentIdx===1?<>
   <div style={{position:'absolute',left:SAFE+26,top:92,display:'flex',alignItems:'center',gap:26}}>
    <Logo t={t} at={SENT_START[1]+0.05} h={130}/>
    <div style={{fontWeight:900,fontSize:36,letterSpacing:4,color:GREY}}>HAR PLAY&nbsp;=&nbsp;VIEW</div>
   </div>
   {/* giant play + replay, each tap drops a +1 onto the graph */}
   <div style={{position:'absolute',left:SAFE,top:300,width:W,display:'flex',justifyContent:'center',gap:70,alignItems:'center'}}>
    <div style={{width:330,height:330,borderRadius:999,background:RED,display:'flex',alignItems:'center',justifyContent:'center',
     transform:`scale(${1+0.07*Math.sin(t*7)})`,boxShadow:'0 30px 60px rgba(255,0,51,0.35)'}}>
     <div style={{width:0,height:0,borderTop:'72px solid transparent',borderBottom:'72px solid transparent',borderLeft:'118px solid #FFF',marginLeft:34}}/>
    </div>
    <div style={{fontFamily:FB,fontSize:330,lineHeight:1,color:BLUE,transform:`rotate(${(t-SENT_START[1])*70}deg)`}}>↻</div>
   </div>
   <div style={{position:'absolute',left:SAFE,top:700,width:W,display:'flex',justifyContent:'space-between',padding:'0 70px',boxSizing:'border-box'}}>
    <Tag t={t} at={SENT_START[1]+0.45} text="▶ PLAY = +1 VIEW" color={RED}/>
    <Tag t={t} at={SENT_START[1]+0.95} text="↻ REPLAY = +1 VIEW" color={BLUE}/>
   </div>
   <div style={{position:'absolute',left:SAFE,top:830,width:W}}>
    <Chart pts={[[10,640],[220,560],[430,590],[640,420],[820,450],[942,250]]} p={ease((t-SENT_START[1]-0.5)/2.2)} color={BLUE} fill="rgba(37,99,235,0.10)"/>
   </div>
   {[0,1,2,3].map(i=>{const at=SENT_START[1]+0.7+i*0.55;const p=pop(t,at);if(p<=0)return null;
    return <div key={i} style={{position:'absolute',left:190+i*210,top:1180-i*95,opacity:p,fontFamily:FB,fontSize:92,color:GREEN,
     transform:`translateY(${(1-p)*40}px) scale(${0.7+0.3*p})`}}>+1</div>;})}
   <div style={{position:'absolute',left:SAFE+70,top:1400,width:W-70,display:'flex',justifyContent:'space-between',alignItems:'center'}}>
    <div style={{display:'flex',alignItems:'center',gap:20,opacity:pop(t,SENT_START[1]+2.75)}}>
     <svg width={120} height={120} viewBox="0 0 120 120"><circle cx={60} cy={60} r={50} fill="#FFF" stroke={INK} strokeWidth={9}/>
      <path d="M60 32 V60 L82 74" stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round"/>
      <line x1={18} y1={102} x2={102} y2={18} stroke={RED} strokeWidth={13} strokeLinecap="round"/></svg>
     <div style={{fontWeight:900,fontSize:40,lineHeight:1.15}}>WATCH TIME KI<br/><span style={{color:RED}}>SHART NAHI</span></div>
    </div>
    <Tag t={t} at={SENT_START[1]+3.45} text="31 MARCH 2025 SE" color={AMBER} size={36}/>
   </div>
  </>:null}

  {sentIdx===2?<>
   <div style={{position:'absolute',left:SAFE,top:110,width:W,textAlign:'center'}}>
    <div style={{fontWeight:900,fontSize:38,letterSpacing:3,color:GREY}}>PARTNER PROGRAM&nbsp;+&nbsp;EARNING KE LIYE</div>
    <div style={{fontFamily:FB,fontSize:190,lineHeight:0.98,color:INK,marginTop:14}}>ENGAGED <span style={{color:'#7C3AED'}}>VIEWS</span></div>
    <div style={{fontWeight:900,fontSize:40,color:'#7C3AED'}}>HI COUNT HOTE HAIN ✓</div>
   </div>
   {/* two lines diverge: raw views grey steep, engaged purple with rukne-wale dots */}
   <div style={{position:'absolute',left:SAFE,top:620,width:W}}>
    <Chart pts={[[10,700],[240,560],[470,430],[700,260],[942,60]]} p={ease((t-SENT_START[2]-0.4)/2.4)} color={GREY} width={9} dot={false}/>
   </div>
   <div style={{position:'absolute',left:SAFE,top:620,width:W}}>
    <Chart pts={[[10,710],[240,660],[470,560],[700,470],[942,300]]} p={ease((t-SENT_START[2]-1.1)/3.2)} color="#7C3AED" fill="rgba(124,58,237,0.10)"/>
   </div>
   <div style={{position:'absolute',right:SAFE+6,top:640,fontWeight:900,fontSize:34,color:GREY}}>SIRF VIEWS</div>
   <div style={{position:'absolute',right:SAFE+6,top:900,fontWeight:900,fontSize:34,color:'#7C3AED'}}>ENGAGED ✓</div>
   {[0,1,2].map(i=>{const at=SENT_START[2]+4.55+i*0.5;const p=pop(t,at);if(p<=0)return null;
    const xs=[330,560,790],ys=[1180,1085,990];
    return <div key={i} style={{position:'absolute',left:xs[i],top:ys[i],opacity:p,transform:`scale(${0.6+0.4*p})`,textAlign:'center'}}>
     <svg width={130} height={84} viewBox="0 0 130 84"><path d="M6 42 Q65 -14 124 42 Q65 98 6 42Z" fill="#FFF" stroke={INK} strokeWidth={7}/>
      <circle cx={65} cy={42} r={19} fill="#7C3AED"/><circle cx={65} cy={42} r={8} fill={INK}/></svg>
     <div style={{fontWeight:900,fontSize:30,color:INK}}>RUKA ✓</div></div>;})}
   {Array.from({length:6}).map((_,i)=>{const cyc=((t*0.7+i/6)%1);
    return <Coin key={i} x={620+((i*67)%300)} y={1150+cyc*260} s={66} spin={t*6+i} op={t>SENT_START[2]+2.2?Math.sin(Math.PI*cyc):0}/>;})}
   <div style={{position:'absolute',left:SAFE+30,top:1410}}>
    <Wallet t={t} at={SENT_START[2]+1.9} amount="₹₹₹" label="EARNING" color={GREEN}/>
   </div>
  </>:null}

  {sentIdx===3?<>
   <div style={{position:'absolute',left:SAFE,top:150,width:W,textAlign:'center'}}>
    <div style={{fontFamily:FB,fontSize:150,lineHeight:1,color:GREY,opacity:1-ease((t-SENT_START[3]-0.55)/0.5),
     textDecoration:'line-through',textDecorationColor:RED,textDecorationThickness:14}}>SIRF VIEWS</div>
    <div style={{fontFamily:FB,fontSize:230,lineHeight:0.98,color:INK,marginTop:26,opacity:pop(t,SENT_START[3]+0.9),
     transform:`scale(${0.85+0.15*pop(t,SENT_START[3]+0.9)})`}}>RETENTION <span style={{color:GREEN}}>DEKHO</span></div>
    <div style={{fontWeight:900,fontSize:40,color:GREY,letterSpacing:2}}>LOG RUKTE HAIN? WAHI ASAL SIGNAL HAI</div>
   </div>
   <div style={{position:'absolute',left:SAFE,top:880,width:W}}>
    <Chart pts={pts4} p={chart4} color={GREEN} width={16} fill="rgba(14,159,110,0.12)"/>
   </div>
   {[0,1,2,3].map(i=>{const at=17.25+i*0.28;const p=pop(t,at);if(p<=0)return null;
    const [dx,dy]=tip(pts4,(i+1)/4.4);
    return <div key={i} style={{position:'absolute',left:SAFE+dx-52,top:880+dy-118,opacity:p,fontWeight:900,fontSize:34,color:GREEN,
     transform:`scale(${0.7+0.3*p})`}}>{['25%','50%','75%','100%'][i]}</div>;})}
  </>:null}

  {sentIdx===4?<>
   <div style={{position:'absolute',left:SAFE,top:170,width:W,display:'flex',flexDirection:'column',alignItems:'center'}}>
    <Logo t={t} at={SENT_START[4]+0.05} h={300}/>
    <div style={{fontFamily:FB,fontSize:178,lineHeight:0.98,textAlign:'center',marginTop:44}}>
     TUM ENGAGED VIEWS<br/><span style={{color:AMBER}}>CHECK KARTE HO?</span></div>
   </div>
   {/* magnifier sweeping the engaged line */}
   <div style={{position:'absolute',left:SAFE,top:1010,width:W}}>
    <Chart pts={[[10,560],[260,500],[510,400],[760,320],[942,190]]} p={ease((t-SENT_START[4]-0.2)/1.1)} color="#7C3AED" fill="rgba(124,58,237,0.10)"/>
   </div>
   <div style={{position:'absolute',left:430+Math.sin(t*2.6)*190,top:1240+Math.cos(t*2.6)*50,transform:'rotate(-18deg)',zIndex:8}}>
    <svg width={240} height={240} viewBox="0 0 240 240"><circle cx={96} cy={96} r={76} fill="rgba(255,255,255,0.35)" stroke={INK} strokeWidth={16}/>
     <line x1={152} y1={152} x2={222} y2={222} stroke={INK} strokeWidth={30} strokeLinecap="round"/></svg>
   </div>
   <div style={{position:'absolute',left:SAFE,top:1480,width:W,display:'flex',justifyContent:'center'}}>
    <Tag t={t} at={SENT_START[4]+1.25} text="COMMENT KARO 👇" color={GREEN} size={44}/>
   </div>
  </>:null}
  <CaptionBar/>
 </AbsoluteFill>;
};

export const ShortsViewsV2Thumb:React.FC=()=>{
 const pts=[[20,560],[260,480],[500,510],[740,330],[980,180],[1180,70]];
 return <AbsoluteFill style={{background:'linear-gradient(180deg,#FFF1F2,#F6F8FC 60%)',fontFamily:FF,overflow:'hidden',color:INK}}>
  {Array.from({length:13}).map((_,i)=><div key={'v'+i} style={{position:'absolute',left:64+i*96,top:0,width:2,height:720,background:'rgba(37,99,235,0.09)'}}/>)}
  {Array.from({length:7}).map((_,i)=><div key={'h'+i} style={{position:'absolute',left:0,top:60+i*100,width:1280,height:2,background:'rgba(37,99,235,0.09)'}}/>)}
  <div style={{position:'absolute',left:40,top:110,width:1200}}>
   <svg width={1200} height={620} viewBox="0 0 1200 620" style={{overflow:'visible'}}>
    <polygon points={`20,620 ${pts.map(q=>q.join(',')).join(' ')} 1180,620`} fill="rgba(255,0,51,0.10)"/>
    <polyline points={pts.map(q=>q.join(',')).join(' ')} fill="none" stroke={RED} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx={1180} cy={70} r={26} fill="#FFF" stroke={RED} strokeWidth={11}/>
    <line x1={20} y1={585} x2={1180} y2={585} stroke={AMBER} strokeWidth={12} strokeLinecap="round" strokeDasharray="4 26"/>
   </svg>
  </div>
  <div style={{position:'absolute',left:64,top:52,fontWeight:900,fontSize:40,letterSpacing:3,color:GREY}}>VIEWS ↑↑↑&nbsp;&nbsp;·&nbsp;&nbsp;PAISA — ₹0</div>
  <div style={{position:'absolute',left:64,top:120,fontFamily:FB,fontSize:250,lineHeight:0.92}}>SIRF<br/><span style={{color:RED}}>PLAY?</span></div>
  <div style={{position:'absolute',right:64,top:120,filter:'drop-shadow(0 26px 50px rgba(255,0,51,0.35))'}}>
   <Img src={staticFile('shorts-views/shorts_logo.svg')} style={{height:430,width:430,objectFit:'contain'}}/>
  </div>
  <Coin x={900} y={520} s={92} spin={0.4}/><Coin x={1030} y={570} s={76} spin={1.2}/>
 </AbsoluteFill>;
};
