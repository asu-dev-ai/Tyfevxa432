import React from 'react';
import {AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {FX} from '../ftx-short/theme';
import {Counter} from '../../components/Counter';
import {ChartLine} from '../../components/ChartLine';
import {Dots, Orb, clamp01, easeOutCubic, prog} from '../../components/lib';
import {WORDS} from './words';
import '../../fonts';

/* Uncle Nearest LONG — "Uncle Nearest: The $250 Million Whiskey Fraud Case".
 * 1920x1080 60fps English VO ronan. Adapts optimum-long / oracle-long / ypp / ftx
 * reference patterns + shared Counter/ChartLine. React-code scene-matched
 * backgrounds, one per chapter (barrel-stave / copper-pipe / ledger / barrel-ring /
 * flow-pipe / court-column / dawn motifs). Subject cards (generated webp) inside
 * animated Ken-Burns cards only. Captions 2-3 words, white badge, yellow keywords.
 * LEGAL CARE: active criminal case — every allegation labelled ALLEGED /
 * prosecutors allege / SEC alleges, presumed innocent stated, no guilt claim. */
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
const useT=()=>{const f=useCurrentFrame();const{fps}=useVideoConfig();return{f,fps,t:f/fps};};
const pop=(f:number,fps:number,start:number)=>{const t=clamp01((f/fps-start)/0.32);const s=t<0.7?mix(0.6,1.14,easeOutCubic(t/0.7)):mix(1.14,1,(t-0.7)/0.3);return{opacity:t,transform:`scale(${s})`};};
const rise=(f:number,fps:number,start:number,dist=44,dur=0.5)=>{const t=easeOutCubic(clamp01((f/fps-start)/dur));return{opacity:t,transform:`translateY(${(1-t)*dist}px)`};};
const slideL=(f:number,fps:number,start:number,dist=90)=>{const t=easeOutCubic(clamp01((f/fps-start)/0.55));return{opacity:t,transform:`translateX(${-(1-t)*dist}px)`};};
const slideR=(f:number,fps:number,start:number,dist=90)=>{const t=easeOutCubic(clamp01((f/fps-start)/0.55));return{opacity:t,transform:`translateX(${(1-t)*dist}px)`};};
const slam=(f:number,fps:number,start:number)=>{const t=clamp01((f/fps-start)/0.15);const s=easeOutCubic(clamp01((f/fps-start)/0.3));return{opacity:t,transform:`scale(${1.45-0.45*s}) rotate(${-5*(1-s)}deg)`};};
const flipIn=(f:number,fps:number,start:number)=>{const t=easeOutCubic(clamp01((f/fps-start)/0.5));return{opacity:t,transform:`perspective(900px) rotateY(${(1-t)*82}deg) scale(${0.85+0.15*t})`};};
const fadeIn=(t:number,at:number,dur=0.45)=>clamp01((t-at)/dur);
const fadeOut=(t:number,at:number,dur=0.4)=>1-clamp01((t-at)/dur);
const phase=(t:number,from:number,until:number)=>fadeIn(t,from)*fadeOut(t,until);
const FF='Inter, sans-serif';const FB='"Bebas Neue", sans-serif';
const RED='#E5484D';const REDSOFT='#FF8A80';const GOLD='#F5C518';const AMBER='#E8930C';const COPPER='#D97B4F';const GREEN='#3ED97E';const CYAN='#35C4E8';const SLATE='#9FB4CC';
const sentStart=(n:number)=>{const w=WORDS.find((w)=>w.sent===n);return w?w.start:0;};
const sentEnd=(n:number)=>{const w=[...WORDS].reverse().find((w)=>w.sent===n);return w?w.end:0;};
const LAST_END=WORDS.length?WORDS[WORDS.length-1].end:411;
const SC={c0:[0,sentStart(8)],c1:[sentStart(8),sentStart(16)],c2:[sentStart(16),sentStart(25)],c3:[sentStart(25),sentStart(34)],c4:[sentStart(34),sentStart(41)],c5:[sentStart(41),sentStart(53)],c6:[sentStart(53),LAST_END+0.3]} as const;
const CH=['HOOK','THE RISE','ALLEGED GAP','BARRELS','THE MONEY','ARREST','VERDICT'];
const Push:React.FC<{dur:number;children:React.ReactNode}>=({dur,children})=>{const{f,fps}=useT();const s=1+prog(f/fps,0,dur)*0.045;return<div style={{position:'absolute',inset:0,transform:`scale(${s})`}}>{children}</div>;};
const Kicker:React.FC<{children:React.ReactNode;color?:string}>=({children,color=AMBER})=>(<div style={{display:'inline-block',background:'rgba(10,8,6,0.88)',border:`2px solid ${color}`,color:FX.ink,fontFamily:FF,fontWeight:800,fontSize:26,letterSpacing:3,padding:'10px 24px',borderRadius:999}}>{children}</div>);
const Label:React.FC<{children:React.ReactNode;color?:string;size?:number}>=({children,color=FX.dim,size=30})=>(<div style={{fontFamily:FF,fontWeight:800,fontSize:size,letterSpacing:3,color,textAlign:'center'}}>{children}</div>);
const Chip:React.FC<{children:React.ReactNode;color?:string;size?:number}>=({children,color=GOLD,size=27})=>(<div style={{display:'inline-block',background:'rgba(8,6,5,0.9)',border:`2px solid ${color}`,borderRadius:999,padding:'11px 26px',fontFamily:FF,fontWeight:800,fontSize:size,letterSpacing:2,color,whiteSpace:'nowrap'}}>{children}</div>);
const Rail:React.FC<{current:number}>=({current})=>(<div style={{position:'absolute',top:56,left:110,right:110,display:'flex',gap:10,zIndex:15}}>{CH.map((n,i)=>(<div key={n} style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',gap:5}}><div style={{width:'100%',height:6,borderRadius:3,background:i<current?GREEN:i===current?GOLD:'#3A2E22',boxShadow:i===current?'0 0 12px rgba(245,197,24,0.7)':'none'}}/><span style={{fontFamily:FF,fontWeight:i===current?900:700,fontSize:16,letterSpacing:1,color:i<current?GREEN:i===current?GOLD:FX.dim,whiteSpace:'nowrap'}}>{i===current?n:`${i+1}`}</span></div>))}</div>);
const ImgCard:React.FC<{src:string;w:number;h:number;label?:string;sub?:string;border?:string}>=({src,w,h,label,sub,border=AMBER})=>{const{t}=useT();const zoom=1.06+0.07*clamp01(t/14);return(<div style={{width:w,background:'#120C07',border:`3px solid ${border}`,borderRadius:22,overflow:'hidden',boxShadow:'0 30px 80px rgba(0,0,0,0.65)'}}><div style={{width:'100%',height:label||sub?h-84:h,overflow:'hidden'}}><Img src={staticFile(src)} alt="" style={{display:'block',width:'100%',height:'100%',objectFit:'cover',transform:`scale(${zoom}) translate(${Math.sin(t*0.35)*6}px,${Math.cos(t*0.28)*4}px)`}}/></div>{label||sub?(<div style={{padding:'18px 20px',display:'flex',alignItems:'baseline',gap:10,height:84,boxSizing:'border-box',overflow:'hidden'}}>{label?<span style={{fontFamily:FF,fontWeight:900,fontSize:27,letterSpacing:1,color:FX.ink,whiteSpace:'nowrap'}}>{label}</span>:null}{sub?<span style={{fontFamily:FF,fontWeight:800,fontSize:20,letterSpacing:1,color:FX.dim,whiteSpace:'nowrap'}}>{sub}</span>:null}</div>):null}</div>);};
const Panel:React.FC<{children:React.ReactNode;style?:React.CSSProperties;border?:string}>=({children,style,border=FX.panelEdge})=>(<div style={{background:'rgba(14,10,7,0.9)',border:`3px solid ${border}`,borderRadius:24,boxShadow:'0 30px 80px rgba(0,0,0,0.6)',...style}}>{children}</div>);
const Big:React.FC<{to:number;from?:number;start:number;dur:number;prefix?:string;suffix?:string;decimals?:number;size?:number;color?:string}>=({to,from=0,start,dur,prefix='',suffix='',decimals=0,size=120,color='#FFFFFF'})=>{const{t}=useT();return(<div style={{fontFamily:FB,fontSize:size,lineHeight:1,color,letterSpacing:2,textAlign:'center',textShadow:'0 6px 30px rgba(0,0,0,0.7)',opacity:fadeIn(t,start-0.05,0.3)}}><Counter bare to={to} from={from} startSec={start} durSec={dur} prefix={prefix} suffix={suffix} decimals={decimals}/></div>);};
const Bar:React.FC<{w:number;p:number;color:string;h?:number}>=({w,p,color,h=54})=>(<div style={{width:w,height:h,background:'rgba(255,255,255,0.10)',borderRadius:12,overflow:'hidden',border:'2px solid rgba(255,255,255,0.18)'}}><div style={{width:`${clamp01(p)*100}%`,height:'100%',background:color,borderRadius:10,boxShadow:`0 0 24px ${color}`}}/></div>);
const Cross:React.FC<{size?:number;color?:string}>=({size=44,color=RED})=>(<div style={{position:'relative',width:size,height:size,flexShrink:0}}><div style={{position:'absolute',left:'50%',top:'50%',width:size,height:Math.max(6,size/7),background:color,borderRadius:4,transform:'translate(-50%,-50%) rotate(45deg)',boxShadow:`0 0 12px ${color}`}}/><div style={{position:'absolute',left:'50%',top:'50%',width:size,height:Math.max(6,size/7),background:color,borderRadius:4,transform:'translate(-50%,-50%) rotate(-45deg)',boxShadow:`0 0 12px ${color}`}}/></div>);
const StampBox:React.FC<{children:React.ReactNode;color?:string;size?:number}>=({children,color=RED,size=54})=>(<div style={{display:'inline-block',border:`5px solid ${color}`,borderRadius:14,padding:'12px 34px',fontFamily:FB,fontSize:size,letterSpacing:3,color,background:'rgba(10,7,6,0.85)',boxShadow:`0 0 40px ${color}55`,whiteSpace:'nowrap'}}>{children}</div>);
const Head:React.FC<{children:React.ReactNode;size?:number;color?:string}>=({children,size=92,color=FX.ink})=>(<div style={{fontFamily:FB,fontSize:size,lineHeight:1.02,letterSpacing:2,color,textAlign:'center',textShadow:'0 8px 36px rgba(0,0,0,0.75)'}}>{children}</div>);
/* captions */
const KEYWORDS=new Set(['uncle','nearest','billion-dollar','billion','arrest','arrested','alleged','allegedly','allegations','prosecutors','sec','indictment','presumed','innocent','250','million','77','25','37.8','barrels','receivership','weaver','fawn','keith','december','4th','7th','guilty','convicted','convictions','fraud','default','debt','investors','revenue','fabricated','forged','trial','verdict','comments','subscribe','fastest-growing','whiskey']);
const CaptionBar:React.FC=()=>{const frame=useCurrentFrame();const{fps}=useVideoConfig();const t=frame/fps;
const sent=WORDS.reduce<{n:number;start:number;end:number}|null>((acc,w)=>{if(t>=w.start-0.1&&t<=w.end+0.3){if(!acc||w.sent!==acc.n)return{n:w.sent,start:w.start,end:w.end};return{n:acc.n,start:acc.start,end:w.end};}return acc;},null);
if(!sent)return null;const words=WORDS.filter((w)=>w.sent===sent.n);
let cur=words.findIndex((w)=>t>=w.start&&t<w.end);
if(cur<0){const sp=words.map((w,i)=>(t>=w.end?i:-1)).filter((i)=>i>=0);cur=sp.length?sp[sp.length-1]:words.findIndex((w)=>t<w.start);if(cur<0)cur=0;}
const chunk=Math.floor(cur/3)*3;const show=words.slice(chunk,chunk+3);
return(<div style={{position:'absolute',left:0,right:0,bottom:40,display:'flex',justifyContent:'center',zIndex:30}}><div style={{background:'rgba(8,6,5,0.88)',borderRadius:999,padding:'14px 28px',fontSize:40,lineHeight:1.2,fontWeight:600,textAlign:'center',fontFamily:FF,color:FX.ink}}>{show.map((w,i)=>{const gi=chunk+i;const isCur=gi===cur;const spoken=t>=w.start;const key=KEYWORDS.has(w.w.toLowerCase().replace(/[.,:?]/g,''));return(<span key={i} style={isCur?{background:'#FFFFFF',color:'#120C07',fontWeight:800,borderRadius:10,padding:'4px 12px',margin:'0 4px'}:{color:key&&spoken?GOLD:spoken?FX.ink:'rgba(244,241,232,0.4)',fontWeight:key&&spoken?800:600,margin:'0 4px'}}>{w.w}</span>);})}</div></div>);};
const rel=(st:number,s:number)=>Math.max(0,sentStart(s)-st);

/* c0 HOOK s1-7: barrel-stave arcs bg, bottle card, $1.1B vs arrest, alleged $250M+, presumed innocent */
const Sc00:React.FC=()=>{const{f,fps,t}=useT();const st=sentStart(1);const s3=rel(st,3),s6=rel(st,6);
return(<AbsoluteFill style={{background:'linear-gradient(165deg,#1C0F05 0%,#120A06 55%,#0A0E18 100%)',overflow:'hidden'}}><Push dur={SC.c0[1]-SC.c0[0]}>
<svg style={{position:'absolute',inset:0,opacity:0.5}} width={1920} height={1080}>{[0,1,2,3,4,5].map((i)=>(<circle key={i} cx={960} cy={1180} r={420+i*150+Math.sin(t*0.7+i)*8} stroke={i%2?COPPER:AMBER} strokeWidth={3} fill="none" opacity={0.45}/>))}</svg>
<Dots/><Rail current={0}/>
<div style={{position:'absolute',inset:0,opacity:phase(t,0,s3-0.1)}}>
<div style={{position:'absolute',top:150,left:130,...rise(f,fps,0.05)}}><Kicker>UNCLE NEAREST WHISKEY</Kicker></div>
<div style={{position:'absolute',top:250,left:130,width:980,...pop(f,fps,0.2)}}><Head size={118}>BILLION-DOLLAR<br/><span style={{color:GOLD}}>TO ARREST?</span></Head></div>
<div style={{position:'absolute',top:560,left:130,display:'flex',gap:20,...rise(f,fps,rel(st,2))}}><Chip color={AMBER}>FASTEST-GROWING</Chip><Chip color={CYAN}>AMERICAN WHISKEY</Chip></div>
<div style={{position:'absolute',top:170,right:130,...slideR(f,fps,0.4)}}><ImgCard src="uncle-nearest/uncle_bottle.webp" w={620} h={560} label="UNCLE NEAREST" sub="TENNESSEE WHISKEY" border={AMBER}/></div></div>
<div style={{position:'absolute',inset:0,opacity:phase(t,s3,s6-0.1)}}>
<div style={{position:'absolute',top:160,left:130,...slideL(f,fps,s3)}}><Panel border={GOLD} style={{width:720,padding:'42px 34px'}}><Label color={GOLD}>MAY 2024 · INVESTORS TOLD IT WAS WORTH</Label><Big to={1.1} start={s3+1.6} dur={1.8} prefix="$" suffix=" BILLION" decimals={1} size={150} color={GOLD}/></Panel></div>
<div style={{position:'absolute',top:160,right:130,opacity:fadeIn(t,rel(st,4)),...slideR(f,fps,rel(st,4))}}><Panel border={SLATE} style={{width:720,padding:'42px 34px',textAlign:'center'}}><Label color={SLATE}>DECEMBER 4, 2026</Label><div style={{fontFamily:FB,fontSize:104,color:'#FFFFFF',lineHeight:1.05}}>FOUNDERS<br/>ARRESTED</div><Label size={25}>FAWN + KEITH WEAVER</Label></Panel></div>
<div style={{position:'absolute',top:600,width:'100%',textAlign:'center',opacity:fadeIn(t,rel(st,5))}}><Label color={REDSOFT} size={30}>INDICTMENT UNSEALED · ALLEGED SCHEME OF MORE THAN</Label><Big to={250} start={rel(st,5)+3.4} dur={1.8} prefix="$" suffix=" MILLION" size={150} color={REDSOFT}/></div></div>
<div style={{position:'absolute',inset:0,opacity:fadeIn(t,s6)}}>
<div style={{position:'absolute',top:210,width:'100%',textAlign:'center',...slam(f,fps,s6+1.8)}}><StampBox color={GREEN} size={72}>PRESUMED INNOCENT</StampBox></div>
<div style={{position:'absolute',top:400,left:'50%',marginLeft:-620,...flipIn(f,fps,s6+0.3)}}><Panel border={SLATE} style={{width:1240,padding:'38px 48px',textAlign:'center'}}><div style={{fontFamily:FF,fontWeight:800,fontSize:40,color:FX.ink,lineHeight:1.4}}>THESE ARE ALLEGATIONS, NOT PROVEN FACTS<br/><span style={{color:FX.dim,fontSize:29}}>UNLESS AND UNTIL PROVEN GUILTY IN COURT</span></div></Panel></div>
<div style={{position:'absolute',top:660,width:'100%',display:'flex',justifyContent:'center',gap:22,opacity:fadeIn(t,rel(st,7))}}><Chip color={GOLD} size={30}>THE RISE</Chip><Chip color={RED} size={30}>THE ALLEGED FALL</Chip></div></div>
</Push></AbsoluteFill>);};
/* c1 RISE s8-15: copper pipes bg, founders card, 2016, $100M, chart up to $1.1B, alleged turn */
const Sc01:React.FC=()=>{const{f,fps,t}=useT();const st=SC.c1[0];const s9=rel(st,9),s11=rel(st,11),s14=rel(st,14);
return(<AbsoluteFill style={{background:'linear-gradient(160deg,#180D06 0%,#100906 60%,#1A1206 100%)',overflow:'hidden'}}><Push dur={SC.c1[1]-SC.c1[0]}>
<div style={{position:'absolute',inset:0,display:'flex',justifyContent:'space-between',padding:'0 90px',opacity:0.35}}>{[0,1,2,3,4,5,6].map((i)=>(<div key={i} style={{width:26,height:1080,background:`linear-gradient(90deg,rgba(217,123,79,0.08),rgba(217,123,79,${0.3+0.18*Math.abs(Math.sin(t*1.1+i))}),rgba(217,123,79,0.08))`,borderRadius:13}}/>))}</div>
<Dots/><Rail current={1}/>
<div style={{position:'absolute',inset:0,opacity:phase(t,0,s11-0.1)}}>
<div style={{position:'absolute',top:140,width:'100%',textAlign:'center',...rise(f,fps,0.05)}}><Kicker>THE STORY INVESTORS BOUGHT</Kicker></div>
<div style={{position:'absolute',top:240,left:130,...slideL(f,fps,s9)}}><ImgCard src="uncle-nearest/uncle_founders.webp" w={780} h={520} label="FAWN + KEITH WEAVER" sub="FOUNDERS" border={COPPER}/></div>
<div style={{position:'absolute',top:240,right:130,opacity:fadeIn(t,s9),...slideR(f,fps,s9+0.4)}}><Panel border={GOLD} style={{width:720,padding:'42px 34px'}}><Label color={GOLD}>FOUNDED</Label><Big to={2016} from={2008} start={s9+2.2} dur={1.6} size={150} color="#FFFFFF"/><Label size={25}>NAMED FOR NATHAN NEAREST GREEN</Label></Panel></div>
<div style={{position:'absolute',top:660,right:130,width:720,display:'flex',justifyContent:'center',gap:18,opacity:fadeIn(t,rel(st,10))}}><Chip color={AMBER} size={25}>SHELBYVILLE, TENNESSEE</Chip><Chip color={CYAN} size={25}>RARE SPEED</Chip></div></div>
<div style={{position:'absolute',inset:0,opacity:phase(t,s11,s14-0.1)}}>
<div style={{position:'absolute',top:160,left:130,...slideL(f,fps,s11)}}><Panel border={GREEN} style={{width:760,padding:'40px 38px'}}><Label color={GREEN}>OCTOBER 2022 · ANNOUNCED SALES PASSED</Label><Big to={100} start={s11+2.6} dur={1.8} prefix="$" suffix=" MILLION" size={140} color={GREEN}/><Label size={24}>WITHIN FIVE YEARS</Label></Panel></div>
<div style={{position:'absolute',top:160,right:130,opacity:fadeIn(t,rel(st,13)),...slideR(f,fps,rel(st,13))}}><Panel border={GOLD} style={{width:760,padding:'36px 38px'}}><Label color={GOLD}>FORBES VALUATION · 2024</Label><div style={{position:'relative',height:220,marginTop:8}}><ChartLine d="M20 190 L220 150 L420 95 L650 30" width={680} height={220} drawStartSec={rel(st,13)+1.4} drawDurSec={1.8} stroke={GOLD} dotColor={AMBER}/></div><Big to={1.1} start={rel(st,13)+1.8} dur={1.8} prefix="$" suffix=" BILLION" decimals={1} size={110} color={GOLD}/></Panel></div>
<div style={{position:'absolute',top:700,width:'100%',textAlign:'center',opacity:fadeIn(t,rel(st,12))}}><Head size={62}>MOST SUCCESSFUL BLACK-OWNED <span style={{color:GOLD}}>SPIRIT BRAND</span></Head></div></div>
<div style={{position:'absolute',inset:0,opacity:fadeIn(t,s14)}}>
<div style={{position:'absolute',top:220,width:'100%',...pop(f,fps,s14)}}><Head size={106}>A BILLION-DOLLAR EMPIRE<br/><span style={{color:GOLD}}>IN UNDER A DECADE</span></Head></div>
<div style={{position:'absolute',top:580,left:'50%',marginLeft:-560,opacity:fadeIn(t,rel(st,15)),...slam(f,fps,rel(st,15)+1.2)}}><StampBox color={RED} size={54}>PROSECUTORS ALLEGE: ANOTHER TALE</StampBox></div>
<div style={{position:'absolute',top:720,width:'100%',textAlign:'center',opacity:fadeIn(t,rel(st,15)+2.6)}}><Chip color={REDSOFT} size={28}>BEHIND THE GROWTH STORY — THE REAL NUMBERS</Chip></div></div>
</Push></AbsoluteFill>);};
/* c2 ALLEGED GAP s16-24: ledger bg, 2018, 77 vs 25, 81 vs 35, SEC 275.7 vs 131.4, disputed milestone */
const Sc02:React.FC=()=>{const{f,fps,t}=useT();const st=SC.c2[0];const s18=rel(st,18),s19=rel(st,19),s21=rel(st,21);
return(<AbsoluteFill style={{background:'linear-gradient(165deg,#101418 0%,#0B0E16 60%,#180A0A 100%)',overflow:'hidden'}}><Push dur={SC.c2[1]-SC.c2[0]}>
<div style={{position:'absolute',inset:-40,opacity:0.32,transform:`translateY(${-(t*12)%72}px)`}}>{Array.from({length:18},(_,i)=>(<div key={i} style={{height:2,background:'rgba(160,180,220,0.35)',margin:'70px 90px'}}/>))}</div>
<Dots/><Rail current={2}/>
<div style={{position:'absolute',inset:0,opacity:phase(t,0,s19-0.1)}}>
<div style={{position:'absolute',top:140,width:'100%',textAlign:'center',...rise(f,fps,0.05)}}><Kicker color={RED}>THE ALLEGED NUMBERS GAP</Kicker></div>
<div style={{position:'absolute',top:250,left:180,...slideL(f,fps,0.3)}}><Panel border={RED} style={{width:680,padding:'42px 36px'}}><Label color={REDSOFT}>ALLEGED MANIPULATION BEGAN</Label><Big to={2018} from={2010} start={2.4} dur={1.6} size={150} color={REDSOFT}/><Label size={24}>PER PROSECUTORS</Label></Panel></div>
<div style={{position:'absolute',top:250,right:180,opacity:fadeIn(t,rel(st,17)),...flipIn(f,fps,rel(st,17))}}><Panel border={GOLD} style={{width:680,padding:'42px 36px',textAlign:'center'}}><div style={{fontFamily:FB,fontSize:84,color:'#FFFFFF',lineHeight:1.08}}>TRIPLE-DIGIT<br/><span style={{color:GOLD}}>GROWTH PROMISES</span></div><div style={{marginTop:16}}><Chip color={RED} size={25}>REVENUE ALLEGEDLY FABRICATED</Chip></div></Panel></div>
<div style={{position:'absolute',top:690,width:'100%',textAlign:'center',opacity:fadeIn(t,s18)}}><Head size={76}>HERE IS THE <span style={{color:REDSOFT}}>GAP</span> AT THE HEART OF THE CASE</Head></div></div>
<div style={{position:'absolute',inset:0,opacity:phase(t,s19,s21-0.1)}}>
<div style={{position:'absolute',top:150,width:'100%',textAlign:'center',...rise(f,fps,s19)}}><Kicker color={RED}>PROSECUTORS ALLEGE</Kicker></div>
<div style={{position:'absolute',top:250,left:130,...slideL(f,fps,s19+0.3)}}><Panel border={RED} style={{width:780,padding:'38px 42px'}}><Label color={GOLD} size={32}>2023 · INVESTORS TOLD</Label><Big to={77} start={s19+3.4} dur={1.7} prefix="~$" suffix="M" size={130} color="#FFFFFF"/><div style={{marginTop:20}}><Bar w={696} p={easeOutCubic(clamp01((t-s19-3.4)/1.4))} color={RED}/></div>
<div style={{marginTop:30,opacity:fadeIn(t,s19+5.4)}}><Label color={CYAN} size={30}>INTERNAL SALES · CLOSER TO</Label><Big to={25} start={s19+5.8} dur={1.6} prefix="~$" suffix="M" size={104} color={CYAN}/><div style={{marginTop:14}}><Bar w={696} p={easeOutCubic(clamp01((t-s19-5.8)/1.4))*0.32} color={CYAN}/></div></div></Panel></div>
<div style={{position:'absolute',top:250,right:130,opacity:fadeIn(t,rel(st,20)),...slideR(f,fps,rel(st,20))}}><Panel border={RED} style={{width:780,padding:'38px 42px'}}><Label color={GOLD} size={32}>2024 · REPORTED REVENUE</Label><Big to={81} start={rel(st,20)+2.4} dur={1.7} prefix="$" suffix="M+" size={130} color="#FFFFFF"/><div style={{marginTop:20}}><Bar w={696} p={easeOutCubic(clamp01((t-rel(st,20)-2.4)/1.4))} color={RED}/></div>
<div style={{marginTop:30,opacity:fadeIn(t,rel(st,20)+4.6)}}><Label color={CYAN} size={30}>ACTUAL SALES · AROUND</Label><Big to={35} start={rel(st,20)+5.0} dur={1.6} prefix="~$" suffix="M" size={104} color={CYAN}/><div style={{marginTop:14}}><Bar w={696} p={easeOutCubic(clamp01((t-rel(st,20)-5.0)/1.4))*0.43} color={CYAN}/></div></div></Panel></div></div>
<div style={{position:'absolute',inset:0,opacity:fadeIn(t,s21)}}>
<div style={{position:'absolute',top:150,left:130,...slideL(f,fps,s21)}}><Panel border={SLATE} style={{width:820,padding:'36px 42px'}}><Label color={SLATE}>SEC ALLEGES · REPORTED 2019–2024</Label><div style={{position:'relative',height:200,marginTop:6}}><ChartLine d="M20 40 L240 70 L460 140 L700 175" width={736} height={200} drawStartSec={s21+3.2} drawDurSec={1.8} stroke={RED} dotColor={GOLD}/></div><div style={{display:'flex',justifyContent:'center',gap:26,alignItems:'baseline'}}><Big to={275.7} start={s21+3.6} dur={1.8} prefix="$" suffix="M" decimals={1} size={92} color="#FFFFFF"/><span style={{fontFamily:FB,fontSize:64,color:FX.dim}}>vs</span><Big to={131.4} start={s21+6.4} dur={1.8} prefix="$" suffix="M" decimals={1} size={92} color={CYAN}/></div><Label size={23}>REPORTED vs SALES RECORDS · LESS THAN HALF</Label></Panel></div>
<div style={{position:'absolute',top:150,right:130,opacity:fadeIn(t,rel(st,22)),...slideR(f,fps,rel(st,22))}}><Panel border={GOLD} style={{width:720,padding:'38px 36px'}}><Label color={GOLD}>$100M MILESTONE · DISPUTED</Label><Label size={24}>SEC ALLEGES SALES CLOSER TO</Label><Big to={66.8} start={rel(st,22)+4.4} dur={1.8} prefix="~$" suffix="M" decimals={1} size={140} color={GOLD}/></Panel></div>
<div style={{position:'absolute',top:640,width:'100%',display:'flex',justifyContent:'center',gap:18,opacity:fadeIn(t,rel(st,23))}}><Chip color={RED} size={24}>ORDERS COUNTED EARLY — ALLEGED</Chip><Chip color={GOLD} size={24}>REVENUE SHIFTED — ALLEGED</Chip><Chip color={CYAN} size={24}>BOGUS RECEIVABLES — ALLEGED</Chip></div>
<div style={{position:'absolute',top:740,left:'50%',marginLeft:-520,opacity:fadeIn(t,rel(st,24)),...slam(f,fps,rel(st,24)+0.4)}}><StampBox color={SLATE} size={50}>ALLEGATIONS — TO BE TESTED IN COURT</StampBox></div></div>
</Push></AbsoluteFill>);};
/* c3 BARRELS s25-33: barrel-ring bg, barrels card, 2,400 flip, 21,000 / $37.8M, Q and Cask */
const Sc03:React.FC=()=>{const{f,fps,t}=useT();const st=SC.c3[0];const s27=rel(st,27),s28=rel(st,28),s30=rel(st,30);
return(<AbsoluteFill style={{background:'linear-gradient(165deg,#1A1006 0%,#120A05 55%,#0C0A14 100%)',overflow:'hidden'}}><Push dur={SC.c3[1]-SC.c3[0]}>
<div style={{position:'absolute',inset:0,opacity:0.3}}>{[180,560,940,1320,1700].map((x,i)=>(<div key={x} style={{position:'absolute',left:x-150,top:i%2?640:-160,width:300,height:300,borderRadius:'50%',border:`10px solid rgba(217,123,79,${0.35+0.2*Math.abs(Math.sin(t*0.9+i))})`}}/>))}</div>
<Dots/><Rail current={3}/>
<div style={{position:'absolute',inset:0,opacity:phase(t,0,s28-0.1)}}>
<div style={{position:'absolute',top:140,width:'100%',textAlign:'center',...rise(f,fps,0.05)}}><Kicker>THE ALLEGED BARREL SALES</Kicker></div>
<div style={{position:'absolute',top:240,left:130,...slideL(f,fps,0.3)}}><ImgCard src="uncle-nearest/uncle_barrels.webp" w={800} h={520} label="AGING BARRELS" sub="WHISKEY INVENTORY" border={AMBER}/></div>
<div style={{position:'absolute',top:270,right:130,width:720,...pop(f,fps,0.5)}}><Head size={96}>IN WHISKEY,<br/><span style={{color:GOLD}}>BARRELS ARE MONEY</span></Head></div>
<div style={{position:'absolute',top:560,right:130,width:720,display:'flex',flexDirection:'column',alignItems:'center',gap:18}}>
<div style={{opacity:fadeIn(t,rel(st,26))}}><Chip color={COPPER} size={25}>BARRELS = SECURITY WHEN BORROWING</Chip></div>
<div style={{opacity:fadeIn(t,s27),...flipIn(f,fps,s27)}}><Panel border={RED} style={{width:720,padding:'30px 36px',textAlign:'center'}}><div style={{fontFamily:FF,fontWeight:800,fontSize:34,color:FX.ink,lineHeight:1.35}}>SEC ALLEGES: SOME SALES WERE<br/><span style={{color:REDSOFT}}>REALLY SHORT-TERM LOANS</span></div></Panel></div></div></div>
<div style={{position:'absolute',inset:0,opacity:phase(t,s28,s30-0.1)}}>
<div style={{position:'absolute',top:150,width:'100%',textAlign:'center',...rise(f,fps,s28)}}><Kicker color={RED}>ONE ALLEGED EXAMPLE · DECEMBER 2021</Kicker></div>
<div style={{position:'absolute',top:260,left:130,...slideL(f,fps,s28+0.3)}}><Panel border={AMBER} style={{width:760,padding:'40px 36px'}}><Label color={GOLD}>BARRELS SOLD TO A TRUST</Label><Big to={2400} start={s28+1.6} dur={1.8} size={150} color="#FFFFFF"/><Big to={4.3} start={s28+3.6} dur={1.6} prefix="~$" suffix="M" decimals={1} size={104} color={GOLD}/></Panel></div>
<div style={{position:'absolute',top:260,right:130,opacity:fadeIn(t,s28+5.6),...flipIn(f,fps,s28+5.6)}}><Panel border={CYAN} style={{width:760,padding:'40px 36px'}}><Label color={CYAN}>REPURCHASED MONTHS LATER</Label><Big to={4.55} start={s28+6.4} dur={1.6} prefix="~$" suffix="M" decimals={2} size={150} color={CYAN}/><Label size={24}>ORIGINAL PRICE + INTEREST</Label></Panel></div>
<div style={{position:'absolute',top:700,left:'50%',marginLeft:-600,opacity:fadeIn(t,rel(st,29)),...slam(f,fps,rel(st,29)+2.4)}}><StampBox color={RED} size={48}>ALLEGED: RECORDED AS CASES — NO CASES SOLD</StampBox></div></div>
<div style={{position:'absolute',inset:0,opacity:fadeIn(t,s30)}}>
<div style={{position:'absolute',top:150,width:'100%',textAlign:'center',...rise(f,fps,s30)}}><Kicker color={RED}>THE BIGGEST ALLEGED EXAMPLE · FEBRUARY 2025</Kicker></div>
<div style={{position:'absolute',top:250,left:130,...slideL(f,fps,rel(st,31))}}><Panel border={RED} style={{width:780,padding:'38px 36px'}}><Label color={REDSOFT}>ALLEGED BACKDATED CONTRACT</Label><Big to={21000} start={rel(st,31)+4.6} dur={1.8} suffix=" BARRELS" size={118} color="#FFFFFF"/><Big to={37.8} start={rel(st,31)+6.2} dur={1.7} prefix="$" suffix=" MILLION" decimals={1} size={110} color={REDSOFT}/></Panel></div>
<div style={{position:'absolute',top:250,right:130,opacity:fadeIn(t,rel(st,31)+8.2),...slideR(f,fps,rel(st,31)+8.2)}}><Panel border={SLATE} style={{width:780,padding:'42px 36px',textAlign:'center'}}><Label color={SLATE}>BUYER: “Q AND CASK”</Label><div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:22,marginTop:14}}><Cross size={64}/><div style={{fontFamily:FB,fontSize:80,color:'#FFFFFF',lineHeight:1.05}}>SEC ALLEGES IT<br/>DID NOT EXIST</div></div></Panel></div>
<div style={{position:'absolute',top:660,width:'100%',display:'flex',justifyContent:'center',gap:18,opacity:fadeIn(t,rel(st,32))}}><Chip color={RED} size={25}>NO MONEY ARRIVED — ALLEGED</Chip><Chip color={GOLD} size={25}>NO BARRELS MOVED — ALLEGED</Chip><Chip color={CYAN} size={25}>$23M IN 2024 REVENUE — ALLEGED</Chip></div>
<div style={{position:'absolute',top:760,left:'50%',marginLeft:-470,opacity:fadeIn(t,rel(st,33)),...slam(f,fps,rel(st,33)+1.4)}}><StampBox color={GREEN} size={50}>NOT CONVICTED OF ANYTHING</StampBox></div></div>
</Push></AbsoluteFill>);};
/* c4 MONEY s34-40: flow-pipe bg, $136M/65, $45M cognac, $20M Grant Sidney, forged sheet alleged, default */
const Sc04:React.FC=()=>{const{f,fps,t}=useT();const st=SC.c4[0];const s36=rel(st,36),s38=rel(st,38);
return(<AbsoluteFill style={{background:'linear-gradient(165deg,#0E1410 0%,#0A0E14 55%,#180E06 100%)',overflow:'hidden'}}><Push dur={SC.c4[1]-SC.c4[0]}>
<svg style={{position:'absolute',inset:0,opacity:0.45}} width={1920} height={1080}>{[0,1,2,3].map((i)=>(<path key={i} d={`M-40 ${220+i*200} C 500 ${120+i*200+Math.sin(t*0.9+i)*22}, 1400 ${320+i*200}, 1960 ${220+i*200}`} stroke={i%2?GREEN:AMBER} strokeWidth={4} fill="none" opacity={0.4}/>))}</svg>
<Dots/><Rail current={4}/>
<div style={{position:'absolute',inset:0,opacity:phase(t,0,s36-0.1)}}>
<div style={{position:'absolute',top:160,width:'100%',...pop(f,fps,0.1)}}><Head size={104}>WHERE DID THE MONEY<br/><span style={{color:GOLD}}>ALLEGEDLY GO?</span></Head></div>
<div style={{position:'absolute',top:480,left:230,opacity:fadeIn(t,rel(st,35)),...slideL(f,fps,rel(st,35))}}><Panel border={GREEN} style={{width:700,padding:'40px 34px'}}><Label color={GREEN}>SEC ALLEGES · RAISED FROM INVESTORS</Label><Big to={136} start={rel(st,35)+1.8} dur={1.8} prefix="$" suffix="M+" size={150} color={GREEN}/></Panel></div>
<div style={{position:'absolute',top:480,right:230,opacity:fadeIn(t,rel(st,35)+2.6),...slideR(f,fps,rel(st,35)+2.6)}}><Panel border={GOLD} style={{width:700,padding:'40px 34px'}}><Label color={GOLD}>FROM AT LEAST</Label><Big to={65} start={rel(st,35)+3.2} dur={1.6} suffix=" INVESTORS" size={130} color={GOLD}/><Label size={24}>USING INFLATED FIGURES — ALLEGED</Label></Panel></div></div>
<div style={{position:'absolute',inset:0,opacity:phase(t,s36,s38-0.1)}}>
<div style={{position:'absolute',top:150,width:'100%',textAlign:'center',...rise(f,fps,s36)}}><Kicker color={RED}>PROSECUTORS ALLEGE</Kicker></div>
<div style={{position:'absolute',top:250,left:130,...slideL(f,fps,s36+0.3)}}><Panel border={AMBER} style={{width:780,padding:'38px 36px'}}><Label color={GOLD}>2023 ROUND · FOR A NEW COGNAC BUSINESS</Label><Big to={45} start={s36+2.2} dur={1.7} prefix="~$" suffix=" MILLION" size={132} color="#FFFFFF"/><div style={{display:'flex',justifyContent:'center',gap:14,marginTop:16,opacity:fadeIn(t,s36+7.2)}}><Chip color={RED} size={23}>MOSTLY OPERATING COSTS — ALLEGED</Chip></div>
<div style={{marginTop:22,opacity:fadeIn(t,s36+10.2)}}><Label color={REDSOFT} size={26}>PERSONAL DEBTS SETTLED — ALLEGED</Label><Big to={1.6} start={s36+10.8} dur={1.6} prefix="~$" suffix="M" decimals={1} size={96} color={REDSOFT}/></div></Panel></div>
<div style={{position:'absolute',top:250,right:130,opacity:fadeIn(t,rel(st,37)),...slideR(f,fps,rel(st,37))}}><Panel border={CYAN} style={{width:780,padding:'42px 36px'}}><Label color={CYAN}>2025 INVESTMENT · NEARLY ALL MOVED — ALLEGED</Label><Big to={20} start={rel(st,37)+2.8} dur={1.7} prefix="$" suffix=" MILLION" size={132} color={CYAN}/><div style={{textAlign:'center',marginTop:18}}><Chip color={GOLD} size={26}>TO GRANT SIDNEY · PERSONAL HOLDING CO.</Chip></div></Panel></div></div>
<div style={{position:'absolute',inset:0,opacity:fadeIn(t,s38)}}>
<div style={{position:'absolute',top:170,left:180,...flipIn(f,fps,s38+4.4)}}><Panel border={SLATE} style={{width:720,padding:'44px 40px',textAlign:'center'}}><Label color={SLATE}>DECEMBER 2023 · ALLEGED</Label><div style={{fontFamily:FB,fontSize:88,color:'#FFFFFF',lineHeight:1.08,marginTop:10}}>FORGED<br/>BALANCE SHEET</div><Label size={24}>MADE TO LOOK LIKE A BIG ACCOUNTING FIRM</Label></Panel></div>
<div style={{position:'absolute',top:170,right:180,opacity:fadeIn(t,rel(st,39)),...slideR(f,fps,rel(st,39))}}><Panel border={RED} style={{width:720,padding:'44px 40px',textAlign:'center'}}><Label color={REDSOFT}>FARM CREDIT MID-AMERICA</Label><div style={{fontFamily:FB,fontSize:96,color:REDSOFT,lineHeight:1.08,marginTop:10}}>DEFAULT<br/>JANUARY 2024</div></Panel></div>
<div style={{position:'absolute',top:700,left:'50%',marginLeft:-560,opacity:fadeIn(t,rel(st,40)),...slam(f,fps,rel(st,40)+1.2)}}><StampBox color={SLATE} size={52}>ALLEGATION — NOT A COURT FINDING</StampBox></div></div>
</Push></AbsoluteFill>);};
/* c5 RECEIVERSHIP+ARREST s41-52: sober court columns, receivership, timeline, counts, charges≠convictions */
const Sc05:React.FC=()=>{const{f,fps,t}=useT();const st=SC.c5[0];const s45=rel(st,45),s49=rel(st,49);
return(<AbsoluteFill style={{background:'linear-gradient(170deg,#0D1219 0%,#0A0E16 55%,#120C08 100%)',overflow:'hidden'}}><Push dur={SC.c5[1]-SC.c5[0]}>
<div style={{position:'absolute',inset:0,display:'flex',justifyContent:'space-between',padding:'0 70px',opacity:0.38}}>{[0,1,2,3,4,5].map((i)=>(<div key={i} style={{width:86,height:1080,background:'linear-gradient(90deg,rgba(159,180,204,0.05),rgba(159,180,204,0.22),rgba(159,180,204,0.05))',borderLeft:'2px solid rgba(159,180,204,0.3)',borderRight:'2px solid rgba(159,180,204,0.3)'}}/>))}</div>
<Dots/><Rail current={5}/>
<div style={{position:'absolute',inset:0,opacity:phase(t,0,s45-0.1)}}>
<div style={{position:'absolute',top:140,width:'100%',textAlign:'center',...rise(f,fps,0.05)}}><Kicker color={SLATE}>RECEIVERSHIP · AUGUST 2025</Kicker></div>
<div style={{position:'absolute',top:240,left:130,...slideL(f,fps,rel(st,42))}}><ImgCard src="uncle-nearest/uncle_court.webp" w={780} h={500} label="COURT-ORDERED RECEIVERSHIP" sub="AUG 2025" border={SLATE}/></div>
<div style={{position:'absolute',top:240,right:130,opacity:fadeIn(t,rel(st,42)+3.4),...slideR(f,fps,rel(st,42)+3.4)}}><Panel border={RED} style={{width:720,padding:'38px 34px'}}><Label color={REDSOFT}>DEFAULTED TO LENDER</Label><Big to={100} start={rel(st,42)+4.0} dur={1.7} prefix="$" suffix="M+" size={140} color={REDSOFT}/>
<div style={{marginTop:24,opacity:fadeIn(t,rel(st,43))}}><Label color={GOLD}>TOTAL DEBTS · COURT FILINGS</Label><Big to={200} start={rel(st,43)+1.8} dur={1.7} prefix="$" suffix="M+" size={120} color={GOLD}/></div></Panel></div>
<div style={{position:'absolute',top:780,width:'100%',textAlign:'center',opacity:fadeIn(t,rel(st,44))}}><Chip color={SLATE} size={27}>RECEIVER TOOK CONTROL · WEAVERS LATER DISMISSED</Chip></div></div>
<div style={{position:'absolute',inset:0,opacity:phase(t,s45,s49-0.1)}}>
<div style={{position:'absolute',top:150,width:'100%',textAlign:'center',...rise(f,fps,s45)}}><Kicker color={SLATE}>THE CRIMINAL CASE MOVED FAST</Kicker></div>
{[['NOV 30','FORMER CFO PLEADED GUILTY · COOPERATING',GOLD,rel(st,46)],['DEC 4','FAWN ARRESTED IN TEXAS · KEITH IN GEORGIA',SLATE,rel(st,47)],['DEC 7','INDICTMENT UNSEALED IN MANHATTAN',CYAN,rel(st,48)]].map(([d,txt,c,at],i)=>(<div key={d as string} style={{position:'absolute',top:270+i*175,left:310,width:1300,opacity:fadeIn(t,at as number),...slideL(f,fps,at as number)}}><Panel border={c as string} style={{padding:'30px 44px',display:'flex',alignItems:'center',gap:34}}><div style={{fontFamily:FB,fontSize:72,color:c as string,whiteSpace:'nowrap'}}>{d}</div><div style={{fontFamily:FF,fontWeight:800,fontSize:34,letterSpacing:1,color:FX.ink}}>{txt}</div></Panel></div>))}</div>
<div style={{position:'absolute',inset:0,opacity:fadeIn(t,s49)}}>
<div style={{position:'absolute',top:150,width:'100%',textAlign:'center',...rise(f,fps,s49)}}><Kicker color={SLATE}>EACH FOUNDER FACES SIX COUNTS</Kicker></div>
<div style={{position:'absolute',top:250,width:'100%',display:'flex',justifyContent:'center',gap:18,...pop(f,fps,s49+1.6)}}><Chip color={RED} size={27}>SECURITIES FRAUD</Chip><Chip color={GOLD} size={27}>WIRE FRAUD</Chip><Chip color={CYAN} size={27}>MONEY-LAUNDERING CONSPIRACY</Chip></div>
<div style={{position:'absolute',top:360,left:230,opacity:fadeIn(t,rel(st,50)),...slideL(f,fps,rel(st,50))}}><Panel border={RED} style={{width:680,padding:'38px 34px'}}><Label color={REDSOFT}>MOST SERIOUS COUNT · MAXIMUM</Label><Big to={30} start={rel(st,50)+2.0} dur={1.6} suffix=" YEARS" size={140} color={REDSOFT}/></Panel></div>
<div style={{position:'absolute',top:360,right:230,opacity:fadeIn(t,rel(st,50)+3.6),...slideR(f,fps,rel(st,50)+3.6)}}><Panel border={GOLD} style={{width:680,padding:'38px 34px'}}><Label color={GOLD}>EACH SECURITIES COUNT · UP TO</Label><Big to={20} start={rel(st,50)+4.2} dur={1.6} suffix=" YEARS" size={140} color={GOLD}/></Panel></div>
<div style={{position:'absolute',top:660,width:'100%',textAlign:'center',opacity:fadeIn(t,rel(st,51))}}><Chip color={SLATE} size={26}>SEC: PENALTIES + OFFICER/DIRECTOR BAR SOUGHT</Chip></div>
<div style={{position:'absolute',top:750,left:'50%',marginLeft:-500,opacity:fadeIn(t,rel(st,52)),...slam(f,fps,rel(st,52)+1.6)}}><StampBox color={GREEN} size={52}>CHARGES ARE NOT CONVICTIONS</StampBox></div></div>
</Push></AbsoluteFill>);};
/* c6 VERDICT s53-59: dawn horizon, receiver/trial, presumed innocent, closing question */
const Sc06:React.FC=()=>{const{f,fps,t}=useT();const st=SC.c6[0];const s56=rel(st,56),s58=rel(st,58);
return(<AbsoluteFill style={{background:'linear-gradient(180deg,#0A1024 0%,#1A1030 52%,#3A1E08 82%,#120A06 100%)',overflow:'hidden'}}><Push dur={SC.c6[1]-SC.c6[0]}>
<div style={{position:'absolute',left:'50%',bottom:-260,marginLeft:-420,width:840,height:840,borderRadius:'50%',background:`radial-gradient(circle,rgba(245,197,24,${0.3+0.08*Math.sin(t*1.2)}) 0%,rgba(245,197,24,0) 65%)`}}/>
<div style={{position:'absolute',left:0,right:0,bottom:190,height:3,background:'rgba(245,197,24,0.45)',boxShadow:'0 0 30px rgba(245,197,24,0.6)'}}/>
<Dots/><Rail current={6}/>
<div style={{position:'absolute',inset:0,opacity:phase(t,0,s56-0.1)}}>
<div style={{position:'absolute',top:170,width:'100%',...pop(f,fps,0.1)}}><Head size={112}>WHAT HAPPENS <span style={{color:GOLD}}>NOW?</span></Head></div>
<div style={{position:'absolute',top:400,width:'100%',display:'flex',justifyContent:'center',gap:20,opacity:fadeIn(t,rel(st,54))}}><Chip color={SLATE} size={28}>BRAND UNDER A RECEIVER</Chip><Chip color={GOLD} size={28}>FUTURE SALE UNCERTAIN</Chip><Chip color={CYAN} size={28}>CRIMINAL TRIAL + CIVIL CASE</Chip></div>
<div style={{position:'absolute',top:540,left:'50%',marginLeft:-680,opacity:fadeIn(t,rel(st,55)),...flipIn(f,fps,rel(st,55))}}><Panel border={RED} style={{width:1360,padding:'38px 48px',textAlign:'center'}}><div style={{fontFamily:FF,fontWeight:800,fontSize:38,color:FX.ink,lineHeight:1.4}}>PROSECUTORS ALLEGE A SUCCESS STORY WAS SOLD<br/><span style={{color:REDSOFT}}>WHILE A CRISIS WAS CONCEALED</span></div></Panel></div></div>
<div style={{position:'absolute',inset:0,opacity:phase(t,s56,s58-0.1)}}>
<div style={{position:'absolute',top:200,width:'100%',textAlign:'center',...slam(f,fps,s56+3.4)}}><StampBox color={GREEN} size={76}>PRESUMED INNOCENT</StampBox></div>
<div style={{position:'absolute',top:420,width:'100%',textAlign:'center',opacity:fadeIn(t,s56+0.4)}}><Head size={68}>THE DEFENCE WILL GET ITS <span style={{color:GOLD}}>DAY IN COURT</span></Head></div>
<div style={{position:'absolute',top:580,width:'100%',display:'flex',justifyContent:'center',gap:20,opacity:fadeIn(t,rel(st,57))}}><Chip color={GOLD} size={28}>A BILLION-DOLLAR STORY</Chip><Chip color={RED} size={28}>AN ALLEGED $250M SCHEME</Chip><Chip color={CYAN} size={28}>A VERDICT STILL TO COME</Chip></div></div>
<div style={{position:'absolute',inset:0,opacity:fadeIn(t,s58)}}>
<div style={{position:'absolute',top:210,left:'50%',marginLeft:-720,...flipIn(f,fps,s58)}}><Panel border={GOLD} style={{width:1440,padding:'46px 54px',textAlign:'center'}}><div style={{fontFamily:FB,fontSize:80,color:FX.ink,lineHeight:1.12}}>CAN A BRAND SURVIVE WHEN ITS OWN<br/><span style={{color:GOLD}}>GROWTH STORY IS ON TRIAL?</span></div><div style={{marginTop:20}}><Chip color={CYAN} size={28}>TELL ME IN THE COMMENTS</Chip></div></Panel></div>
<div style={{position:'absolute',top:640,width:'100%',textAlign:'center',opacity:fadeIn(t,rel(st,59))}}><Chip color={RED} size={30}>SUBSCRIBE · ON TOP DOCUMENTARY</Chip></div></div>
</Push></AbsoluteFill>);};
export const UncleNearestLong:React.FC=()=>{const scenes:{k:string;C:React.FC;span:readonly[number,number]}[]=[{k:'c0',C:Sc00,span:SC.c0},{k:'c1',C:Sc01,span:SC.c1},{k:'c2',C:Sc02,span:SC.c2},{k:'c3',C:Sc03,span:SC.c3},{k:'c4',C:Sc04,span:SC.c4},{k:'c5',C:Sc05,span:SC.c5},{k:'c6',C:Sc06,span:SC.c6}];
return(<AbsoluteFill style={{background:'#0D0906'}}>{scenes.map(({k,C,span})=>{const from=Math.round(span[0]*60);const dur=Math.max(1,Math.round((span[1]-span[0])*60));return(<Sequence key={k} from={from} durationInFrames={dur}><C/></Sequence>);})}<CaptionBar/></AbsoluteFill>);};
