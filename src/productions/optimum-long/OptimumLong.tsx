import React from 'react';
import {AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {FX} from '../ftx-short/theme';
import {Counter} from '../../components/Counter';
import {ChartLine} from '../../components/ChartLine';
import {Dots, Orb, clamp01, easeOutCubic, prog} from '../../components/lib';
import {WORDS} from './words';
import '../../fonts';

/* Optimum LONG — "Optimum Skipped $178 Million. Now Bankruptcy Looms".
 * 1920x1080 60fps English VO ronan. Adapts oracle-long / ypp / ftx reference
 * patterns + shared Counter/ChartLine + Opus number-counter/stamp-slam/live-chart
 * patterns. React-code scene-matched backgrounds, one per chapter (cable-line /
 * ledger / brick-wall / filing-cabinet / living-room / courtroom-column / dawn
 * motifs). Subject cards (library webp) inside animated Ken-Burns cards only.
 * Captions 2-3 words, white badge, yellow keywords. Filing NOT confirmed. */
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
const RED='#E5484D';const REDSOFT='#FF8A80';const GOLD='#F5C518';const GREEN='#3ED97E';const CYAN='#35C4E8';const BLUE='#4D7CFE';
const sentStart=(n:number)=>{const w=WORDS.find((w)=>w.sent===n);return w?w.start:0;};
const sentEnd=(n:number)=>{const w=[...WORDS].reverse().find((w)=>w.sent===n);return w?w.end:0;};
const LAST_END=WORDS.length?WORDS[WORDS.length-1].end:333;
const SC={c0:[sentStart(1),sentEnd(8)],c1:[sentStart(9),sentEnd(19)],c2:[sentStart(20),sentEnd(30)],c3:[sentStart(31),sentEnd(39)],c4:[sentStart(40),sentEnd(48)],c5:[sentStart(49),sentEnd(58)],c6:[sentStart(59),LAST_END+0.3]} as const;
const CH=['HOOK','SKIPPED PAYMENTS','THE DEBT WALL','GOING CONCERN','THE EMPIRE','BANKRUPTCY LOOMS','VERDICT'];
const Push:React.FC<{dur:number;children:React.ReactNode}>=({dur,children})=>{const{f,fps}=useT();const s=1+prog(f/fps,0,dur)*0.045;return<div style={{position:'absolute',inset:0,transform:`scale(${s})`}}>{children}</div>;};
const Kicker:React.FC<{children:React.ReactNode;color?:string}>=({children,color=RED})=>(<div style={{display:'inline-block',background:'rgba(8,10,18,0.88)',border:`2px solid ${color}`,color:FX.ink,fontFamily:FF,fontWeight:800,fontSize:26,letterSpacing:3,padding:'10px 24px',borderRadius:999}}>{children}</div>);
const Label:React.FC<{children:React.ReactNode;color?:string;size?:number}>=({children,color=FX.dim,size=30})=>(<div style={{fontFamily:FF,fontWeight:800,fontSize:size,letterSpacing:3,color,textAlign:'center'}}>{children}</div>);
const Chip:React.FC<{children:React.ReactNode;color?:string;size?:number}>=({children,color=GOLD,size=27})=>(<div style={{display:'inline-block',background:'rgba(5,8,15,0.9)',border:`2px solid ${color}`,borderRadius:999,padding:'11px 26px',fontFamily:FF,fontWeight:800,fontSize:size,letterSpacing:2,color,whiteSpace:'nowrap'}}>{children}</div>);
const Rail:React.FC<{current:number}>=({current})=>(<div style={{position:'absolute',top:56,left:110,right:110,display:'flex',gap:10,zIndex:15}}>{CH.map((n,i)=>(<div key={n} style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',gap:5}}><div style={{width:'100%',height:6,borderRadius:3,background:i<current?GREEN:i===current?GOLD:'#2A3348',boxShadow:i===current?'0 0 12px rgba(245,197,24,0.7)':'none'}}/><span style={{fontFamily:FF,fontWeight:i===current?900:700,fontSize:16,letterSpacing:1,color:i<current?GREEN:i===current?GOLD:FX.dim,whiteSpace:'nowrap'}}>{i===current?n:`${i+1}`}</span></div>))}</div>);
const ImgCard:React.FC<{src:string;w:number;h:number;label?:string;sub?:string;border?:string}>=({src,w,h,label,sub,border=RED})=>{const{t}=useT();const zoom=1.06+0.07*clamp01(t/14);return(<div style={{width:w,background:'#0B0F19',border:`3px solid ${border}`,borderRadius:22,overflow:'hidden',boxShadow:'0 30px 80px rgba(0,0,0,0.65)'}}><div style={{width:'100%',height:label||sub?h-84:h,overflow:'hidden'}}><Img src={staticFile(src)} alt="" style={{display:'block',width:'100%',height:'100%',objectFit:'cover',transform:`scale(${zoom}) translate(${Math.sin(t*0.35)*6}px,${Math.cos(t*0.28)*4}px)`}}/></div>{label||sub?(<div style={{padding:'18px 20px',display:'flex',alignItems:'baseline',gap:10,height:84,boxSizing:'border-box',overflow:'hidden'}}>{label?<span style={{fontFamily:FF,fontWeight:900,fontSize:27,letterSpacing:1,color:FX.ink,whiteSpace:'nowrap'}}>{label}</span>:null}{sub?<span style={{fontFamily:FF,fontWeight:800,fontSize:20,letterSpacing:1,color:FX.dim,whiteSpace:'nowrap'}}>{sub}</span>:null}</div>):null}</div>);};
const Panel:React.FC<{children:React.ReactNode;style?:React.CSSProperties;border?:string}>=({children,style,border=FX.panelEdge})=>(<div style={{background:'rgba(9,11,20,0.9)',border:`3px solid ${border}`,borderRadius:24,boxShadow:'0 30px 80px rgba(0,0,0,0.6)',...style}}>{children}</div>);
const Big:React.FC<{to:number;from?:number;start:number;dur:number;prefix?:string;suffix?:string;decimals?:number;size?:number;color?:string}>=({to,from=0,start,dur,prefix='',suffix='',decimals=0,size=120,color='#FFFFFF'})=>(<div style={{fontFamily:FB,fontSize:size,lineHeight:1,color,letterSpacing:2,textAlign:'center',textShadow:'0 6px 30px rgba(0,0,0,0.7)'}}><Counter bare to={to} from={from} startSec={start} durSec={dur} prefix={prefix} suffix={suffix} decimals={decimals}/></div>);
const Bar:React.FC<{w:number;p:number;color:string;h?:number}>=({w,p,color,h=54})=>(<div style={{width:w,height:h,background:'rgba(255,255,255,0.10)',borderRadius:12,overflow:'hidden',border:'2px solid rgba(255,255,255,0.18)'}}><div style={{width:`${clamp01(p)*100}%`,height:'100%',background:color,borderRadius:10,boxShadow:`0 0 24px ${color}`}}/></div>);
const Cross:React.FC<{size?:number;color?:string}>=({size=44,color=RED})=>(<div style={{position:'relative',width:size,height:size,flexShrink:0}}><div style={{position:'absolute',left:'50%',top:'50%',width:size,height:Math.max(6,size/7),background:color,borderRadius:4,transform:'translate(-50%,-50%) rotate(45deg)',boxShadow:`0 0 12px ${color}`}}/><div style={{position:'absolute',left:'50%',top:'50%',width:size,height:Math.max(6,size/7),background:color,borderRadius:4,transform:'translate(-50%,-50%) rotate(-45deg)',boxShadow:`0 0 12px ${color}`}}/></div>);
const StampBox:React.FC<{children:React.ReactNode;color?:string;size?:number}>=({children,color=RED,size=54})=>(<div style={{display:'inline-block',border:`5px solid ${color}`,borderRadius:14,padding:'12px 34px',fontFamily:FB,fontSize:size,letterSpacing:3,color,background:'rgba(10,6,8,0.82)',boxShadow:`0 0 40px ${color}55`,whiteSpace:'nowrap'}}>{children}</div>);
const Head:React.FC<{children:React.ReactNode;size?:number;color?:string}>=({children,size=92,color=FX.ink})=>(<div style={{fontFamily:FB,fontSize:size,lineHeight:1.02,letterSpacing:2,color,textAlign:'center',textShadow:'0 8px 36px rgba(0,0,0,0.75)'}}>{children}</div>);
/* captions */
const KEYWORDS=new Set(['optimum','skipped','bankruptcy','178','million','billion','cash','december','sixteenth','november','grace','period','debt','wall','2027','going','concern','customers','revenue','loss','altice','patrick','drahi','streaming','cable','chapter','eleven','bloomberg','shares','sixty','cents','creditors','default','leverage','lenders','shareholders','comments','file','settle','vault','empty','countdown','doubt','substantial']);
const CaptionBar:React.FC=()=>{const frame=useCurrentFrame();const{fps}=useVideoConfig();const t=frame/fps;
const sent=WORDS.reduce<{n:number;start:number;end:number}|null>((acc,w)=>{if(t>=w.start-0.1&&t<=w.end+0.3){if(!acc||w.sent!==acc.n)return{n:w.sent,start:w.start,end:w.end};return{n:acc.n,start:acc.start,end:w.end};}return acc;},null);
if(!sent)return null;const words=WORDS.filter((w)=>w.sent===sent.n);
let cur=words.findIndex((w)=>t>=w.start&&t<w.end);
if(cur<0){const sp=words.map((w,i)=>(t>=w.end?i:-1)).filter((i)=>i>=0);cur=sp.length?sp[sp.length-1]:words.findIndex((w)=>t<w.start);if(cur<0)cur=0;}
const chunk=Math.floor(cur/3)*3;const show=words.slice(chunk,chunk+3);
return(<div style={{position:'absolute',left:0,right:0,bottom:40,display:'flex',justifyContent:'center',zIndex:30}}><div style={{background:'rgba(5,8,15,0.86)',borderRadius:999,padding:'14px 28px',fontSize:40,lineHeight:1.2,fontWeight:600,textAlign:'center',fontFamily:FF,color:FX.ink}}>{show.map((w,i)=>{const gi=chunk+i;const isCur=gi===cur;const spoken=t>=w.start;const key=KEYWORDS.has(w.w.toLowerCase().replace(/[.,:?]/g,''));return(<span key={i} style={isCur?{background:'#FFFFFF',color:'#0B0F19',fontWeight:800,borderRadius:10,padding:'4px 12px',margin:'0 4px'}:{color:key&&spoken?GOLD:spoken?FX.ink:'rgba(244,241,232,0.4)',fontWeight:key&&spoken?800:600,margin:'0 4px'}}>{w.w}</span>);})}</div></div>);};
const rel=(st:number,s:number)=>Math.max(0,sentStart(s)-st);

/* c0 HOOK s1-8: sagging cable lines bg, refused bill, $178M vs $1.1B, Dec 16 clock, chose-not-to-pay stamp */
const Sc00:React.FC=()=>{const{f,fps,t}=useT();const st=SC.c0[0];const s3=rel(st,3),s4=rel(st,4),s6=rel(st,6);
return(<AbsoluteFill style={{background:'linear-gradient(165deg,#071426 0%,#0A0F24 55%,#160408 100%)',overflow:'hidden'}}><Push dur={SC.c0[1]-SC.c0[0]}>
<svg style={{position:'absolute',inset:0,opacity:0.55}} width={1920} height={1080}>{[0,1,2,3,4].map((i)=>(<path key={i} d={`M-40 ${150+i*90} Q 960 ${330+i*90+Math.sin(t*0.8+i)*16} 1960 ${150+i*90}`} stroke={i%2?CYAN:BLUE} strokeWidth={3} fill="none" opacity={0.5}/>))}{[240,720,1200,1680].map((x,i)=>(<g key={x}><rect x={x-8} y={120} width={16} height={960} fill="#1B2745"/><circle cx={x} cy={150} r={10+4*Math.abs(Math.sin(t*2+i))} fill={RED}/></g>))}</svg>
<Dots/><Rail current={0}/>
<div style={{position:'absolute',inset:0,opacity:phase(t,0,s3-0.1)}}>
<div style={{position:'absolute',top:150,width:'100%',textAlign:'center',...rise(f,fps,0.05)}}><Kicker>OPTIMUM COMMUNICATIONS</Kicker></div>
<div style={{position:'absolute',top:250,width:'100%',...pop(f,fps,0.2)}}><Head size={118}>REFUSED TO PAY<br/><span style={{color:REDSOFT}}>ITS OWN BILLS</span></Head></div>
<div style={{position:'absolute',top:560,left:'50%',marginLeft:-190,...slam(f,fps,rel(st,2))}}><StampBox size={64}>TWICE ✕✕</StampBox></div>
<div style={{position:'absolute',top:720,width:'100%',display:'flex',justifyContent:'center',gap:22,...rise(f,fps,0.6)}}><Chip color={CYAN}>CABLE GIANT</Chip><Chip color={GOLD}>INTEREST DUE</Chip><Chip color={RED}>NOT PAID</Chip></div></div>
<div style={{position:'absolute',inset:0,opacity:phase(t,s3,s6-0.1)}}>
<div style={{position:'absolute',top:150,left:130,...slideL(f,fps,s3)}}><Panel border={RED} style={{width:700,padding:'44px 30px'}}><Label color={REDSOFT}>SKIPPED INTEREST</Label><Big to={178} start={s3+0.2} dur={1.8} prefix="$" suffix="M" size={170} color={REDSOFT}/><Label size={25}>TWO PAYMENTS · TWO WEEKS</Label></Panel></div>
<div style={{position:'absolute',top:150,right:130,...slideR(f,fps,s3+0.5)}}><ImgCard src="oracle/bank_vault_debt.webp" w={700} h={430} label="CASH ON HAND" sub="$1.1 BILLION" border={GREEN}/></div>
<div style={{position:'absolute',top:640,width:'100%',textAlign:'center',...pop(f,fps,s4)}}><Chip color={RED} size={32}>REPORTS: BANKRUPTCY COULD COME NEXT WEEK</Chip></div>
<div style={{position:'absolute',top:730,width:'100%',textAlign:'center',opacity:fadeIn(t,rel(st,5))}}><Head size={76}>CLOCK RUNS OUT <span style={{color:GOLD}}>DEC 16</span></Head></div></div>
<div style={{position:'absolute',inset:0,opacity:fadeIn(t,s6)}}>
<div style={{position:'absolute',top:210,width:'100%',...rise(f,fps,s6)}}><Head size={104}>NOT OUT OF MONEY.<br/><span style={{color:GOLD}}>CHOSE NOT TO PAY.</span></Head></div>
<div style={{position:'absolute',top:540,left:'50%',marginLeft:-300,...slam(f,fps,rel(st,7))}}><StampBox color={GOLD} size={60}>A CHOICE, NOT A COLLAPSE</StampBox></div>
<div style={{position:'absolute',top:700,width:'100%',display:'flex',justifyContent:'center',gap:22,...rise(f,fps,rel(st,8))}}><Chip color={CYAN}>WHY?</Chip><Chip color={RED}>WHO GETS HURT?</Chip></div></div>
</Push></AbsoluteFill>);};
/* c1 SKIPPED s9-19: ledger rows bg, Nov16 $102.5M, Dec1 $76M, total, flexibility quote, internet/bill/lenders */
const Sc01:React.FC=()=>{const{f,fps,t}=useT();const st=SC.c1[0];const s10=rel(st,10),s12=rel(st,12),s14=rel(st,14),s15=rel(st,15),s17=rel(st,17);
return(<AbsoluteFill style={{background:'linear-gradient(160deg,#101820 0%,#0B1220 60%,#1A0A0E 100%)',overflow:'hidden'}}><Push dur={SC.c1[1]-SC.c1[0]}>
<div style={{position:'absolute',inset:-40,opacity:0.35,transform:`translateY(${-(t*14)%72}px)`}}>{Array.from({length:18},(_,i)=>(<div key={i} style={{height:2,background:'rgba(120,160,220,0.35)',margin:'70px 90px'}}/>))}</div>
<Dots/><Rail current={1}/>
<div style={{position:'absolute',top:140,width:'100%',textAlign:'center',...rise(f,fps,0.05)}}><Kicker color={CYAN}>THE SKIPPED PAYMENTS</Kicker></div>
<div style={{position:'absolute',inset:0,opacity:phase(t,0,s14-0.1)}}>
<div style={{position:'absolute',top:240,left:130,...slideL(f,fps,s10)}}><Panel border={RED} style={{width:720,padding:'40px 34px'}}><Label color={GOLD}>NOV 16 · CSC HOLDINGS</Label><Big to={102.5} start={s10+0.2} dur={1.8} prefix="$" suffix="M" decimals={1} size={150} color={REDSOFT}/><div style={{display:'flex',justifyContent:'center',gap:14,marginTop:16}}><Chip color={RED} size={24}>NOT PAID</Chip><Chip color={GOLD} size={24}>30-DAY GRACE STARTS</Chip></div></Panel></div>
<div style={{position:'absolute',top:240,right:130,opacity:fadeIn(t,s12),...slideR(f,fps,s12)}}><Panel border={RED} style={{width:720,padding:'40px 34px'}}><Label color={GOLD}>DEC 1 · TWO NOTE SERIES</Label><Big to={76} start={s12+0.4} dur={1.6} prefix="$" suffix="M" size={150} color={REDSOFT}/><div style={{display:'flex',justifyContent:'center',gap:14,marginTop:16}}><Chip color={RED} size={24}>SKIPPED AGAIN</Chip><Chip color={CYAN} size={24}>SECOND TIME</Chip></div></Panel></div>
<div style={{position:'absolute',top:700,width:'100%',textAlign:'center',opacity:fadeIn(t,rel(st,11))}}><Head size={64}>ONE DECISION → <span style={{color:GOLD}}>30-DAY COUNTDOWN</span></Head></div></div>
<div style={{position:'absolute',inset:0,opacity:phase(t,s14,s17-0.1)}}>
<div style={{position:'absolute',top:230,width:'100%',...pop(f,fps,s14)}}><Label color={REDSOFT} size={34}>TOTAL UNPAID INTEREST</Label><Big to={178} start={s14+0.2} dur={1.8} prefix="$" suffix=" MILLION" size={190} color="#FFFFFF"/></div>
<div style={{position:'absolute',top:560,left:'50%',marginLeft:-560,...flipIn(f,fps,s15)}}><Panel border={GOLD} style={{width:1120,padding:'36px 44px',textAlign:'center'}}><div style={{fontFamily:FF,fontWeight:800,fontSize:38,color:FX.ink,lineHeight:1.35}}>“TO MAXIMIZE FLEXIBILITY”<br/><span style={{color:FX.dim,fontSize:28}}>— THE COMPANY'S OWN FILING, WHILE NEGOTIATING WITH DEBTHOLDERS</span></div></Panel></div></div>
<div style={{position:'absolute',inset:0,opacity:fadeIn(t,s17)}}>
{[['YOUR INTERNET','STILL WORKS',GREEN,s17],['YOUR BILL','STILL ARRIVES',GOLD,rel(st,18)],['THE LENDERS','DID NOT GET PAID',RED,rel(st,19)]].map(([a,b,c,at],i)=>(<div key={a as string} style={{position:'absolute',top:250+i*185,left:360,width:1200,...slideL(f,fps,at as number)}}><Panel border={c as string} style={{padding:'30px 44px',display:'flex',alignItems:'center',gap:28}}>{i===2?<Cross size={52}/>:<div style={{width:52,height:52,borderRadius:'50%',border:`5px solid ${c}`,color:c as string,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:FB,fontSize:34}}>✓</div>}<div style={{fontFamily:FB,fontSize:64,letterSpacing:2,color:FX.ink}}>{a} <span style={{color:c as string}}>{b}</span></div></Panel></div>))}
</div></Push></AbsoluteFill>);};
/* c2 DEBT WALL s20-30: brick wall bg, $26B, $22B CSC, 2027 $6.3B bars, cash vs wall, leverage */
const Sc02:React.FC=()=>{const{f,fps,t}=useT();const st=SC.c2[0];const s22=rel(st,22),s24=rel(st,24),s26=rel(st,26),s29=rel(st,29);
const bricks=Array.from({length:7},(_,r)=>r);
return(<AbsoluteFill style={{background:'linear-gradient(170deg,#1C0B10 0%,#12060C 55%,#070A18 100%)',overflow:'hidden'}}><Push dur={SC.c2[1]-SC.c2[0]}>
<div style={{position:'absolute',left:0,right:0,bottom:0,opacity:0.4}}>{bricks.map((r)=>(<div key={r} style={{display:'flex',gap:10,marginBottom:10,transform:`translateX(${r%2?-90:0}px)`}}>{Array.from({length:11},(_,i)=>(<div key={i} style={{width:180,height:64,background:`rgba(190,60,60,${0.10+0.08*Math.abs(Math.sin(t*0.7+r+i))})`,border:'2px solid rgba(255,120,120,0.25)',borderRadius:8}}/>))}</div>))}</div>
<Dots/><Rail current={2}/>
<div style={{position:'absolute',inset:0,opacity:phase(t,0,s24-0.1)}}>
<div style={{position:'absolute',top:140,width:'100%',textAlign:'center',...rise(f,fps,0.05)}}><Kicker>THE WALL BEHIND IT</Kicker></div>
<div style={{position:'absolute',top:240,left:130,...slideL(f,fps,s22)}}><Panel border={RED} style={{width:760,padding:'42px 34px'}}><Label color={REDSOFT}>TOTAL DEBT</Label><Big to={26} start={s22+0.2} dur={1.8} prefix="$" suffix=" BILLION" size={160} color={REDSOFT}/><Label size={25}>OPTIMUM COMMUNICATIONS</Label></Panel></div>
<div style={{position:'absolute',top:240,right:130,opacity:fadeIn(t,rel(st,23)),...slideR(f,fps,rel(st,23))}}><Panel border={GOLD} style={{width:760,padding:'42px 34px'}}><Label color={GOLD}>INSIDE CSC HOLDINGS ALONE</Label><Big to={22} start={rel(st,23)+0.2} dur={1.8} prefix="~$" suffix=" BILLION" size={160} color={GOLD}/><Label size={25}>THE UNIT THAT SKIPPED</Label></Panel></div>
<div style={{position:'absolute',top:690,width:'100%',textAlign:'center',opacity:fadeIn(t,rel(st,21))}}><Head size={66}>WHY STOP PAYING? <span style={{color:GOLD}}>LOOK AT THE WALL.</span></Head></div></div>
<div style={{position:'absolute',inset:0,opacity:phase(t,s24,s29-0.1)}}>
<div style={{position:'absolute',top:150,width:'100%',textAlign:'center',...rise(f,fps,s24)}}><Kicker color={GOLD}>DUE IN 2027</Kicker></div>
<div style={{position:'absolute',top:260,left:230,width:1460,...pop(f,fps,s24+0.2)}}><Panel border={RED} style={{padding:'40px 50px'}}><div style={{display:'flex',justifyContent:'space-between',alignItems:'baseline'}}><Label color={FX.ink} size={34}>2027 MATURITIES</Label><Big to={6.3} start={s24+0.3} dur={1.8} prefix="$" suffix="B" decimals={1} size={110} color={REDSOFT}/></div>
<div style={{marginTop:26}}><Label size={24}>APR 2027 · $4.1B</Label><Bar w={1360} p={easeOutCubic(clamp01((t-rel(st,25))/1.2))*0.65} color={RED}/></div>
<div style={{marginTop:22}}><Label size={24}>JUL 2027 · $2.2B</Label><Bar w={1360} p={easeOutCubic(clamp01((t-rel(st,25)-0.8)/1.2))*0.35} color={GOLD}/></div>
<div style={{marginTop:22,opacity:fadeIn(t,s26)}}><Label size={24}>CASH (END OF SEPT) · $1.1B</Label><Bar w={1360} p={easeOutCubic(clamp01((t-s26)/1.2))*0.17} color={GREEN}/></div></Panel></div>
<div style={{position:'absolute',top:800,width:'100%',textAlign:'center',opacity:fadeIn(t,rel(st,27))}}><Head size={72}>NOT A CUSHION. <span style={{color:RED}}>A COUNTDOWN.</span></Head></div></div>
<div style={{position:'absolute',inset:0,opacity:fadeIn(t,s29)}}>
<div style={{position:'absolute',top:230,width:'100%',...rise(f,fps,s29)}}><Head size={96}>$178M NOW FIXES<br/><span style={{color:REDSOFT}}>NOTHING OF $26B LATER</span></Head></div>
<div style={{position:'absolute',top:560,left:'50%',marginLeft:-430,...slam(f,fps,rel(st,30))}}><StampBox color={GOLD} size={58}>SKIPPED PAYMENTS = LEVERAGE</StampBox></div>
<div style={{position:'absolute',top:710,width:'100%',display:'flex',justifyContent:'center',gap:22,...rise(f,fps,rel(st,30)+0.4)}}><Chip color={CYAN}>FORCE LENDERS TO THE TABLE</Chip><Chip color={RED}>BEFORE THE WALL ARRIVES</Chip></div></div>
</Push></AbsoluteFill>);};
/* c3 GOING CONCERN s31-39: filing drawers bg, quote, revenue chart down, -55k, -$2.9B */
const Sc03:React.FC=()=>{const{f,fps,t}=useT();const st=SC.c3[0];const s32=rel(st,32),s34=rel(st,34),s36=rel(st,36),s37=rel(st,37),s38=rel(st,38);
return(<AbsoluteFill style={{background:'linear-gradient(160deg,#0D1420 0%,#0A0E1C 60%,#180A10 100%)',overflow:'hidden'}}><Push dur={SC.c3[1]-SC.c3[0]}>
<div style={{position:'absolute',inset:60,display:'grid',gridTemplateColumns:'repeat(5,1fr)',gap:22,opacity:0.32}}>{Array.from({length:15},(_,i)=>(<div key={i} style={{height:150,border:'2px solid rgba(140,170,220,0.4)',borderRadius:12,background:'rgba(30,45,75,0.35)',display:'flex',alignItems:'center',justifyContent:'center'}}><div style={{width:110,height:14,borderRadius:7,background:i%4===0?RED:CYAN,opacity:0.5+0.5*Math.abs(Math.sin(t*1.4+i))}}/></div>))}</div>
<Dots/><Rail current={3}/>
<div style={{position:'absolute',inset:0,opacity:phase(t,0,s36-0.1)}}>
<div style={{position:'absolute',top:140,width:'100%',textAlign:'center',...rise(f,fps,0.05)}}><Kicker color={CYAN}>ALREADY IN WRITING · NOVEMBER FILING</Kicker></div>
<div style={{position:'absolute',top:250,left:'50%',marginLeft:-680,...flipIn(f,fps,s32)}}><Panel border={CYAN} style={{width:1360,padding:'44px 54px',textAlign:'center'}}><div style={{fontFamily:FF,fontWeight:800,fontSize:40,color:FX.ink,lineHeight:1.4}}>NOT ENOUGH CASH, CASH FLOW OR COMMITTED FINANCING<br/>FOR THE NEXT <span style={{color:GOLD}}>TWELVE MONTHS</span></div></Panel></div>
<div style={{position:'absolute',top:560,left:'50%',marginLeft:-470,opacity:fadeIn(t,s34),...slam(f,fps,s34)}}><StampBox size={62}>SUBSTANTIAL DOUBT — GOING CONCERN</StampBox></div>
<div style={{position:'absolute',top:720,width:'100%',textAlign:'center',opacity:fadeIn(t,rel(st,35))}}><Head size={64}>THE NUMBERS ARE <span style={{color:REDSOFT}}>BRUTAL</span></Head></div></div>
<div style={{position:'absolute',inset:0,opacity:fadeIn(t,s36)}}>
<div style={{position:'absolute',top:170,left:130,...slideL(f,fps,s36)}}><Panel border={RED} style={{width:760,padding:'36px 40px'}}><Label color={REDSOFT}>Q3 REVENUE · -5.1%</Label><div style={{position:'relative',height:300,marginTop:10}}><ChartLine d="M20 60 L220 95 L420 150 L650 250" width={680} height={300} drawStartSec={s36+0.3} drawDurSec={1.8} stroke={RED} dotColor={GOLD}/></div><Big to={2} start={s36+0.3} dur={1.6} prefix="~$" suffix=" BILLION" size={92} color="#FFFFFF"/></Panel></div>
<div style={{position:'absolute',top:170,right:130,opacity:fadeIn(t,s37),...slideR(f,fps,s37)}}><Panel border={GOLD} style={{width:760,padding:'40px 34px'}}><Label color={GOLD}>BROADBAND CUSTOMERS LOST · Q3</Label><Big to={55000} start={s37+0.2} dur={1.8} prefix="-" size={150} color={GOLD}/><Label size={25}>LEFT: ~3.66 MILLION</Label>
<div style={{marginTop:28,opacity:fadeIn(t,s38)}}><Label color={REDSOFT}>NET LOSS · Q3</Label><Big to={2.9} start={s38+0.2} dur={1.8} prefix="~-$" suffix=" BILLION" decimals={1} size={104} color={REDSOFT}/></div></Panel></div>
<div style={{position:'absolute',top:820,width:'100%',textAlign:'center',opacity:fadeIn(t,rel(st,39))}}><Head size={60}>CUSTOMERS LEAVING · REVENUE SHRINKING · <span style={{color:RED}}>DEBT IS NOT</span></Head></div></div>
</Push></AbsoluteFill>);};

/* c4 EMPIRE s40-48: living-room glow bg, Altice->Optimum, Drahi card, playbook steps, 76%->36% */
const Sc04:React.FC=()=>{const{f,fps,t}=useT();const st=SC.c4[0];const s41=rel(st,41),s42=rel(st,42),s44=rel(st,44),s45=rel(st,45),s47=rel(st,47);
return(<AbsoluteFill style={{background:'linear-gradient(165deg,#141026 0%,#0C0A20 55%,#071426 100%)',overflow:'hidden'}}><Push dur={SC.c4[1]-SC.c4[0]}>
<Orb size={680} color="rgba(77,124,254,0.5)" drift={{x:48,y:24,durSec:26}} style={{top:-200,left:-160}} opacity={0.22}/><Orb size={760} color="rgba(245,197,24,0.45)" drift={{x:-40,y:30,durSec:30}} style={{bottom:-300,right:-220}} opacity={0.16}/>
<div style={{position:'absolute',left:660,top:190,width:600,height:340,border:'6px solid rgba(120,160,255,0.35)',borderRadius:26,background:`rgba(40,70,140,${0.16+0.08*Math.sin(t*2.2)})`,boxShadow:'0 0 90px rgba(77,124,254,0.35)'}}/>
<Dots/><Rail current={4}/>
<div style={{position:'absolute',inset:0,opacity:phase(t,0,s44-0.1)}}>
<div style={{position:'absolute',top:140,width:'100%',textAlign:'center',...rise(f,fps,0.05)}}><Kicker color={BLUE}>THE EMPIRE BEHIND OPTIMUM</Kicker></div>
<div style={{position:'absolute',top:280,left:150,...flipIn(f,fps,s41)}}><Panel border={CYAN} style={{width:680,padding:'48px 36px',textAlign:'center'}}><div style={{fontFamily:FB,fontSize:88,color:FX.dim,letterSpacing:3}}>ALTICE USA</div><div style={{fontFamily:FB,fontSize:64,color:GOLD}}>↓ RENAMED</div><div style={{fontFamily:FB,fontSize:104,color:'#FFFFFF',letterSpacing:3}}>OPTIMUM</div><Label size={24}>UNTIL LAST YEAR: ALTICE USA</Label></Panel></div>
<div style={{position:'absolute',top:280,right:150,opacity:fadeIn(t,s42),...slideR(f,fps,s42)}}><ImgCard src="oracle/city_power.webp" w={680} h={470} label="PATRICK DRAHI" sub="CONTROLLING SHAREHOLDER" border={GOLD}/></div></div>
<div style={{position:'absolute',inset:0,opacity:phase(t,s44,s47-0.1)}}>
<div style={{position:'absolute',top:150,width:'100%',textAlign:'center',...rise(f,fps,s44-0.4)}}><Kicker color={GOLD}>THE OLD CABLE PLAYBOOK</Kicker></div>
{[['1','BORROW HEAVILY',RED],['2','BUY NETWORKS',GOLD],['3','RAISE PRICES',CYAN],['4','CUSTOMERS SERVICE THE DEBT',GREEN]].map(([n,txt,c],i)=>(<div key={n} style={{position:'absolute',top:270+i*140,left:410,width:1100,opacity:fadeIn(t,s44+i*0.55),...slideL(f,fps,s44+i*0.55)}}><Panel border={c} style={{padding:'24px 40px',display:'flex',alignItems:'center',gap:30}}><div style={{width:70,height:70,borderRadius:'50%',background:c,color:'#0B0F19',display:'flex',alignItems:'center',justifyContent:'center',fontFamily:FB,fontSize:44}}>{n}</div><div style={{fontFamily:FB,fontSize:60,letterSpacing:2,color:FX.ink}}>{txt}</div></Panel></div>))}
<div style={{position:'absolute',top:840,width:'100%',textAlign:'center',opacity:fadeIn(t,s45)}}><Head size={58}>WORKED WHILE CABLE OWNED THE LIVING ROOM — <span style={{color:REDSOFT}}>STREAMING TOOK IT</span></Head></div></div>
<div style={{position:'absolute',inset:0,opacity:fadeIn(t,s47)}}>
<div style={{position:'absolute',top:190,left:180,...slideL(f,fps,s47)}}><Panel border={FX.dim} style={{width:640,padding:'42px 34px'}}><Label>A DECADE AGO · PAY FOR CABLE/SATELLITE</Label><Big to={76} start={s47+0.2} dur={1.6} suffix="%" size={170} color={FX.dim}/></Panel></div>
<div style={{position:'absolute',top:190,right:180,...slideR(f,fps,s47+0.7)}}><Panel border={RED} style={{width:640,padding:'42px 34px'}}><Label color={REDSOFT}>TODAY</Label><Big to={36} from={76} start={s47+0.9} dur={1.8} suffix="%" size={170} color={REDSOFT}/></Panel></div>
<div style={{position:'absolute',top:640,width:'100%',textAlign:'center',opacity:fadeIn(t,rel(st,48))}}><Head size={70}>LOSING THEM <span style={{color:GOLD}}>55,000 AT A TIME</span></Head></div></div>
</Push></AbsoluteFill>);};
/* c5 BANKRUPTCY LOOMS s49-58: courtroom columns bg, Bloomberg, not filed, -25% chart, plan, Drahi stake, vote/Dec16 */
const Sc05:React.FC=()=>{const{f,fps,t}=useT();const st=SC.c5[0];const s50=rel(st,50),s51=rel(st,51),s54=rel(st,54),s55=rel(st,55),s57=rel(st,57),s58=rel(st,58);
return(<AbsoluteFill style={{background:'linear-gradient(170deg,#171208 0%,#100C14 55%,#160408 100%)',overflow:'hidden'}}><Push dur={SC.c5[1]-SC.c5[0]}>
<div style={{position:'absolute',inset:0,display:'flex',justifyContent:'space-between',padding:'0 70px',opacity:0.4}}>{[0,1,2,3,4,5].map((i)=>(<div key={i} style={{width:86,height:1080,background:'linear-gradient(90deg,rgba(245,197,24,0.05),rgba(245,197,24,0.22),rgba(245,197,24,0.05))',borderLeft:'2px solid rgba(245,197,24,0.3)',borderRight:'2px solid rgba(245,197,24,0.3)'}}/>))}</div>
<Dots/><Rail current={5}/>
<div style={{position:'absolute',inset:0,opacity:phase(t,0,s54-0.1)}}>
<div style={{position:'absolute',top:140,width:'100%',textAlign:'center',...rise(f,fps,0.05)}}><Kicker>THE ENDGAME · DEC 10 REPORT</Kicker></div>
<div style={{position:'absolute',top:240,left:130,...slideL(f,fps,s50)}}><ImgCard src="oracle/courtroom.webp" w={780} h={500} label="CHAPTER 11?" sub="PER BLOOMBERG REPORT" border={GOLD}/></div>
<div style={{position:'absolute',top:240,right:130,...slideR(f,fps,s50+0.4)}}><Panel border={RED} style={{width:780,padding:'42px 38px'}}><Label color={REDSOFT}>COULD FILE AS SOON AS NEXT WEEK</Label><Big to={26} start={s50+0.6} dur={1.8} prefix="$" suffix="B+ DEBT" size={140} color="#FFFFFF"/><Label size={25}>TO REWORK THE DEBT · TERMS STILL BEING SETTLED</Label></Panel></div>
<div style={{position:'absolute',top:800,left:'50%',marginLeft:-330,opacity:fadeIn(t,s51),...slam(f,fps,s51)}}><StampBox color={GREEN} size={56}>NOTHING FILED YET</StampBox></div></div>
<div style={{position:'absolute',inset:0,opacity:phase(t,s54,s57-0.1)}}>
<div style={{position:'absolute',top:170,left:130,...slideL(f,fps,s54)}}><Panel border={RED} style={{width:800,padding:'36px 40px'}}><Label color={REDSOFT}>SHARES · AFTER-HOURS</Label><div style={{position:'relative',height:290,marginTop:8}}><ChartLine d="M20 50 L240 80 L460 170 L680 255" width={720} height={290} drawStartSec={s54+0.3} drawDurSec={1.7} stroke={RED} dotColor={GOLD}/></div><div style={{display:'flex',justifyContent:'center',gap:18}}><Chip color={RED} size={30}>-25%</Chip><Chip color={GOLD} size={30}>~$0.60</Chip></div></Panel></div>
<div style={{position:'absolute',top:170,right:130,opacity:fadeIn(t,s55),...slideR(f,fps,s55)}}><Panel border={CYAN} style={{width:800,padding:'42px 38px'}}><Label color={CYAN}>PLAN UNDER DISCUSSION</Label><div style={{fontFamily:FB,fontSize:96,color:'#FFFFFF',textAlign:'center',lineHeight:1.05}}>DEBT → ~2.75–3×<br/><span style={{color:GOLD}}>EARNINGS</span></div><div style={{textAlign:'center',marginTop:18,opacity:fadeIn(t,rel(st,56))}}><Chip color={GOLD} size={26}>CREDITORS COULD TAKE MAJORITY CONTROL</Chip></div></Panel></div></div>
<div style={{position:'absolute',inset:0,opacity:fadeIn(t,s57)}}>
<div style={{position:'absolute',top:220,width:'100%',...rise(f,fps,s57)}}><Head size={92}>BIGGEST FIGHT: HOW MUCH<br/>DOES <span style={{color:GOLD}}>DRAHI KEEP?</span></Head></div>
<div style={{position:'absolute',top:540,left:'50%',marginLeft:-560,opacity:fadeIn(t,s58),...pop(f,fps,s58)}}><Panel border={RED} style={{width:1120,padding:'38px 44px',textAlign:'center'}}><div style={{fontFamily:FB,fontSize:72,color:FX.ink,letterSpacing:2}}>CREDITOR VOTE WITHIN DAYS</div><div style={{fontFamily:FF,fontWeight:800,fontSize:30,color:REDSOFT,letterSpacing:2,marginTop:10}}>BEFORE DEC 16 — GRACE ENDS, MISSED = DEFAULT</div></Panel></div></div>
</Push></AbsoluteFill>);};
/* c6 VERDICT s59-69: dawn horizon bg, recap chips, losers/winners, Dec16, closing question */
const Sc06:React.FC=()=>{const{f,fps,t}=useT();const st=SC.c6[0];const s60=rel(st,60),s62=rel(st,62),s64=rel(st,64),s66=rel(st,66),s68=rel(st,68);
return(<AbsoluteFill style={{background:'linear-gradient(180deg,#0A1024 0%,#1A1030 52%,#3A1408 82%,#12060A 100%)',overflow:'hidden'}}><Push dur={SC.c6[1]-SC.c6[0]}>
<div style={{position:'absolute',left:'50%',bottom:-260,marginLeft:-420,width:840,height:840,borderRadius:'50%',background:`radial-gradient(circle,rgba(245,197,24,${0.32+0.08*Math.sin(t*1.2)}) 0%,rgba(245,197,24,0) 65%)`}}/>
<div style={{position:'absolute',left:0,right:0,bottom:190,height:3,background:'rgba(245,197,24,0.45)',boxShadow:'0 0 30px rgba(245,197,24,0.6)'}}/>
<Dots/><Rail current={6}/>
<div style={{position:'absolute',inset:0,opacity:phase(t,0,s62-0.1)}}>
<div style={{position:'absolute',top:150,width:'100%',textAlign:'center',...rise(f,fps,0.05)}}><Kicker color={GOLD}>THE REAL STORY</Kicker></div>
<div style={{position:'absolute',top:260,width:'100%',...pop(f,fps,s60)}}><Head size={100}>THE VAULT WASN'T EMPTY.<br/><span style={{color:GOLD}}>PAYING SPENT THE LEVERAGE.</span></Head></div>
<div style={{position:'absolute',top:600,width:'100%',display:'flex',justifyContent:'center',gap:20,...rise(f,fps,rel(st,61))}}><Chip color={RED} size={28}>$26B DEBT</Chip><Chip color={GOLD} size={28}>$6.3B WALL · 2027</Chip><Chip color={CYAN} size={28}>$178M SKIPPED</Chip></div></div>
<div style={{position:'absolute',inset:0,opacity:phase(t,s62,s66-0.1)}}>
<div style={{position:'absolute',top:180,left:130,...slideL(f,fps,s62)}}><Panel border={GREEN} style={{width:780,padding:'42px 38px',textAlign:'center'}}><Label color={GREEN}>YOUR INTERNET</Label><div style={{fontFamily:FB,fontSize:92,color:'#FFFFFF',lineHeight:1.05}}>STAYS ON</div><Label size={24}>OPERATIONS CONTINUE WHILE DEBT IS REWRITTEN</Label></Panel></div>
<div style={{position:'absolute',top:180,right:130,opacity:fadeIn(t,s64),...slideR(f,fps,s64)}}><Panel border={RED} style={{width:780,padding:'42px 38px',textAlign:'center'}}><Label color={REDSOFT}>THE REAL LOSERS</Label><div style={{fontFamily:FB,fontSize:80,color:REDSOFT,lineHeight:1.08}}>SHAREHOLDERS ~$0.60<br/>LENDERS TAKE LESS</div></Panel></div>
<div style={{position:'absolute',top:650,width:'100%',textAlign:'center',opacity:fadeIn(t,rel(st,65))}}><Head size={68}>WINNER: WHOEVER OWNS THE <span style={{color:GREEN}}>LEANER COMPANY</span></Head></div></div>
<div style={{position:'absolute',inset:0,opacity:fadeIn(t,s66)}}>
<div style={{position:'absolute',top:190,width:'100%',...pop(f,fps,s66)}}><Head size={110}>WATCH <span style={{color:GOLD}}>DECEMBER 16</span></Head></div>
<div style={{position:'absolute',top:380,left:'50%',marginLeft:-480,opacity:fadeIn(t,rel(st,67)),...slam(f,fps,rel(st,67))}}><StampBox size={56}>NO DEAL = DEFAULT BECOMES FACT</StampBox></div>
<div style={{position:'absolute',top:540,left:'50%',marginLeft:-700,opacity:fadeIn(t,s68),...flipIn(f,fps,s68)}}><Panel border={GOLD} style={{width:1400,padding:'40px 50px',textAlign:'center'}}><div style={{fontFamily:FB,fontSize:72,color:FX.ink,lineHeight:1.12}}>FILE FOR BANKRUPTCY — OR SHOULD LENDERS<br/><span style={{color:GOLD}}>TAKE THE LOSS AND SETTLE?</span></div><div style={{marginTop:16}}><Chip color={CYAN} size={28}>TELL US IN THE COMMENTS</Chip></div></Panel></div></div>
</Push></AbsoluteFill>);};
export const OptimumLong:React.FC=()=>{const scenes:{k:string;C:React.FC;span:readonly[number,number]}[]=[{k:'c0',C:Sc00,span:SC.c0},{k:'c1',C:Sc01,span:SC.c1},{k:'c2',C:Sc02,span:SC.c2},{k:'c3',C:Sc03,span:SC.c3},{k:'c4',C:Sc04,span:SC.c4},{k:'c5',C:Sc05,span:SC.c5},{k:'c6',C:Sc06,span:SC.c6}];
return(<AbsoluteFill style={{background:'#070A14'}}>{scenes.map(({k,C,span})=>{const from=Math.round(span[0]*60);const dur=Math.max(1,Math.round((span[1]-span[0])*60));return(<Sequence key={k} from={from} durationInFrames={dur}><C/></Sequence>);})}<CaptionBar/></AbsoluteFill>);};
