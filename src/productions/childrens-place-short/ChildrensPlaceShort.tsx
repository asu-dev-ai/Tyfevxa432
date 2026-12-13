import React from 'react';
import {AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {FX} from '../ftx-short/theme';
import {Counter} from '../../components/Counter';
import {ChartLine} from '../../components/ChartLine';
import {KineticType} from '../../components/KineticType';
import {Stamp as SharedStamp} from '../../components/Stamp';
import {Dots, Orb, clamp01, easeOutCubic, fmtInt, prog} from '../../components/lib';
import '../../fonts';
import type {Word} from './words-en';

/* Claude Fable 5 Banned — EN + Hinglish, same visuals.
 * Adapted from character-ai-short reference pattern (helpers, cards, Counter,
 * KineticType, ChartLine dot-on-tip, shared Stamp, CaptionBar).
 * Backgrounds React code only, scene-matched. Captions 2-3 words, white badge,
 * yellow keywords. Data zone y<=1560, captions bottom. */
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const useT = () => { const f = useCurrentFrame(); const {fps} = useVideoConfig(); return {f, fps, t: f / fps}; };
const spring = (f: number, fps: number, start: number, dur = 0.45) => easeOutCubic(clamp01((f / fps - start) / dur));
const pop = (f: number, fps: number, start: number) => {
  const t = clamp01((f / fps - start) / 0.32);
  const s = t < 0.7 ? mix(0.6, 1.14, easeOutCubic(t / 0.7)) : mix(1.14, 1, (t - 0.7) / 0.3);
  return {opacity: t, transform: `scale(${s})`};
};
const rise = (f: number, fps: number, start: number, dist = 44, dur = 0.5) => {
  const t = easeOutCubic(clamp01((f / fps - start) / dur));
  return {opacity: t, transform: `translateY(${(1 - t) * dist}px)`};
};
const slamFlat = (f: number, fps: number, start: number) => {
  const t = clamp01((f / fps - start) / 0.15);
  const settle = easeOutCubic(clamp01((f / fps - start) / 0.3));
  return {opacity: t, transform: `scale(${1.45 - 0.45 * settle}) rotate(${-5 * (1 - settle)}deg)`};
};
const FF = 'Inter, sans-serif'; const FB = '"Bebas Neue", sans-serif';

type Ctx = {words: Word[]; ss: (n: number) => number; se: (n: number) => number; last: number};
const makeCtx = (words: Word[]): Ctx => ({
  words,
  ss: (n) => words.find((w) => w.sent === n)?.start ?? 0,
  se: (n) => [...words].reverse().find((w) => w.sent === n)?.end ?? 0,
  last: words.length ? words[words.length - 1].end : 75,
});

const Push: React.FC<{dur: number; amt?: number; children: React.ReactNode}> = ({dur, amt = 0.04, children}) => {
  const {t} = useT(); const s = 1 + prog(t, 0, dur) * amt;
  return <div style={{position: 'absolute', inset: 0, transform: `scale(${s})`}}>{children}</div>;
};
const Kicker: React.FC<{children: React.ReactNode; color?: string}> = ({children, color = FX.cyan}) => (
  <div style={{display: 'inline-block', background: FX.panel, border: `2px solid ${color}`, color: FX.ink, fontFamily: FF, fontWeight: 800, fontSize: 29, letterSpacing: 3, padding: '11px 24px', borderRadius: 999}}>{children}</div>
);
const Chip: React.FC<{children: React.ReactNode; gold?: boolean; red?: boolean; green?: boolean}> = ({children, gold, red, green}) => (
  <div style={{display: 'inline-block', background: 'rgba(5,8,15,0.85)', border: `2px solid ${red ? FX.red : gold ? FX.gold : green ? FX.money : FX.panelEdge}`, borderRadius: 999, padding: '12px 26px', fontFamily: FF, fontWeight: 800, fontSize: 28, letterSpacing: 2, color: red ? FX.redSoft : gold ? FX.gold : green ? FX.money : FX.ink, whiteSpace: 'nowrap'}}>{children}</div>
);
const StampTxt: React.FC<{children: React.ReactNode; color?: string; size?: number}> = ({children, color = FX.red, size = 54}) => (
  <div style={{display: 'inline-block', background: 'rgba(10,4,6,0.8)', border: `5px solid ${color}`, color: color === FX.red ? FX.redSoft : color, fontFamily: FF, fontWeight: 900, fontSize: size, letterSpacing: 3, padding: '12px 30px', borderRadius: 14, whiteSpace: 'nowrap'}}>{children}</div>
);
const ImgCard: React.FC<{src: string; w: number; h: number; label?: string; sub?: string; border?: string}> = ({src, w, h, label, sub, border = FX.panelEdge}) => (
  <div style={{width: w, background: '#0B0F19', border: `3px solid ${border}`, borderRadius: 22, overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,0.6)'}}>
    <Img src={staticFile(src)} alt="" style={{display: 'block', width: '100%', height: label ? h - 84 : h, objectFit: 'cover'}} />
    {label ? <div style={{padding: '16px 22px', display: 'flex', alignItems: 'baseline', gap: 12, height: 84, boxSizing: 'border-box'}}>
      <span style={{fontFamily: FF, fontWeight: 900, fontSize: 30, letterSpacing: 2, color: FX.ink, whiteSpace: 'nowrap'}}>{label}</span>
      {sub ? <span style={{fontFamily: FF, fontWeight: 800, fontSize: 24, letterSpacing: 2, color: FX.dim, whiteSpace: 'nowrap'}}>{sub}</span> : null}
    </div> : null}
  </div>
);
const BigCounter: React.FC<{to: number; from?: number; at: number; dur?: number; prefix?: string; suffix?: string; color?: string; size?: number; dec?: number}> = ({to, from = 0, at, dur = 1.4, prefix = '$', suffix = 'M', color = FX.gold, size = 175, dec = 0}) => {
  const {f, fps} = useT();
  return <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', ...pop(f, fps, at - 0.05)}}>
    <span style={{fontFamily: FB, fontSize: size, color, lineHeight: 1, fontVariantNumeric: 'tabular-nums', textShadow: '0 0 44px rgba(245,197,24,0.3)'}}>
      <Counter bare from={from} to={to} startSec={at} durSec={dur} format={(v) => dec ? v.toFixed(dec) : fmtInt(v)} prefix={prefix} suffix={suffix} />
    </span></div>;
};
const Head: React.FC<{text: string; color?: string}> = ({text, color}) => {
  const {f, fps} = useT();
  return <div style={{position: 'absolute', top: 205, width: '100%', textAlign: 'center', ...rise(f, fps, 0.05)}}><Kicker color={color}>{text}</Kicker></div>;
};

const BottomBar: React.FC<{left: string; right: string; color?: string; at?: number}> = ({left, right, color = FX.gold, at = 0.6}) => {
  const {f, fps} = useT();
  return <div style={{position: 'absolute', left: 90, top: 1495, width: 900, background: 'rgba(5,8,15,0.85)', border: `2px solid ${color}`, borderRadius: 18, padding: '22px 30px', boxSizing: 'border-box', display: 'flex', justifyContent: 'space-between', alignItems: 'center', ...rise(f, fps, at, 36)}}>
    <span style={{fontFamily: FF, fontWeight: 900, fontSize: 29, letterSpacing: 2, color}}>{left}</span>
    <span style={{fontFamily: FF, fontWeight: 800, fontSize: 25, letterSpacing: 2, color: FX.dim}}>{right}</span></div>;
};
const KEYWORDS = new Set(['worthless','owner','buying','name','thousand','billion','gymboree','bankruptcy','died','amazon','walmart','target','fell','lost','chapter','closing','twist','brand','websites','data','store','lease','online','disappear','trust','subscribe','documentary','bekaar','naam','khareed','hazaar','khatam','gir','loss','karz','band','gayab','loge']);
const CaptionBar: React.FC<{words: Word[]}> = ({words}) => {
  const frame = useCurrentFrame(); const {fps} = useVideoConfig(); const t = frame / fps;
  const sent = words.reduce<{n: number} | null>((acc, w) => (t >= w.start - 0.1 && t <= w.end + 0.3 ? {n: w.sent} : acc), null);
  if (!sent) return null;
  const ws = words.filter((w) => w.sent === sent.n);
  let cur = ws.findIndex((w) => t >= w.start && t < w.end);
  if (cur < 0) { const sp = ws.map((w, i) => (t >= w.end ? i : -1)).filter((i) => i >= 0); cur = sp.length ? sp[sp.length - 1] : 0; }
  const chunk = Math.floor(cur / 3) * 3; const show = ws.slice(chunk, chunk + 3);
  return <div style={{position: 'absolute', left: 0, right: 0, bottom: 64, display: 'flex', justifyContent: 'center', zIndex: 30}}>
    <div style={{background: 'rgba(5,8,15,0.85)', borderRadius: 999, padding: '16px 30px', fontSize: 44, lineHeight: 1.2, fontWeight: 600, textAlign: 'center', fontFamily: FF, color: FX.ink, maxWidth: 980}}>
      {show.map((w, i) => { const gi = chunk + i; const isCur = gi === cur; const spoken = t >= w.start;
        const key = KEYWORDS.has(w.w.toLowerCase().replace(/[.,:;]/g, ''));
        return <span key={i} style={isCur ? {background: '#FFF', color: '#0B0F19', fontWeight: 800, borderRadius: 10, padding: '4px 12px', margin: '0 4px'} : {color: key && spoken ? FX.gold : spoken ? FX.ink : 'rgba(244,241,232,0.4)', fontWeight: key && spoken ? 800 : 600, margin: '0 4px'}}>{w.w}</span>; })}
    </div></div>;
};

/* Scene helper: local time = global - scene start */
const useLoc = (ctx: Ctx, sent: number) => { const {f, fps, t} = useT(); const start = ctx.ss(sent); return {f, fps, t, loc: (g: number) => Math.max(0, g - start), start}; };
type El={y:number;node:React.ReactNode;at?:number;kind?:'pop'|'slam'|'rise'};
const Scene:React.FC<{ctx:Ctx;a:number;b:number;bg:string;head:string;color:string;img?:string;label?:string;sub?:string;els:El[];bar:[string,string]}>=({ctx,a,b,bg,head,color,img,label,sub,els,bar})=>{
 const{f,fps}=useT();const start=ctx.ss(a);const loc=(g:number)=>Math.max(0,g-start);
 return <AbsoluteFill style={{background:bg,overflow:'hidden'}}><Push dur={ctx.se(b)-start}><Dots/><Orb size={620} color="rgba(255,120,80,0.4)" drift={{x:34,y:22,durSec:9}} style={{top:-190,right:-170}} opacity={0.2}/>
 <Head text={head} color={color}/>
 {img?<div style={{position:'absolute',left:90,top:320,transform:`translateX(${(1-spring(f,fps,0.15,0.5))*-110}px) rotate(-1.5deg)`,opacity:spring(f,fps,0.15,0.5)}}><ImgCard src={img} w={900} h={480} label={label} sub={sub} border={color}/></div>:null}
 {els.map((e,i)=><div key={i} style={{position:'absolute',top:e.y,width:'100%',display:'flex',justifyContent:'center',...(e.kind==='slam'?slamFlat(f,fps,loc(e.at??start)):e.kind==='rise'?rise(f,fps,loc(e.at??start),30):pop(f,fps,loc(e.at??start)))}}>{React.isValidElement(e.node)?React.cloneElement(e.node as React.ReactElement<any>,{at:loc(e.at??start)}):e.node}</div>)}
 <BottomBar left={bar[0]} right={bar[1]} color={color} at={0.8}/></Push></AbsoluteFill>;};
const K=(words:[string,string][],at:number,size=104)=><div style={{textAlign:'center',padding:'0 40px'}}><KineticType words={words.map(([text,color])=>({text,color}))} startSec={at} staggerSec={0.3} risePx={38} fontSize={size} letterSpacing={2} style={{fontFamily:FB,lineHeight:1.05}}/></div>;
const Chart:React.FC<{label:string;at:number}> =({label,at})=>{const{f,fps}=useT();return <div style={{position:'relative',width:900,height:300,background:'rgba(5,8,15,0.85)',border:`3px solid ${FX.red}`,borderRadius:22,overflow:'hidden',...pop(f,fps,at)}}><span style={{position:'absolute',left:22,top:24,fontFamily:FF,fontWeight:900,fontSize:27,letterSpacing:2,color:FX.redSoft}}>{label}</span><ChartLine d="M70 70 L330 140 L580 210 L830 260" width={900} height={300} drawStartSec={at+0.3} drawDurSec={1.4} stroke={FX.red} strokeWidth={11} dotColor={FX.gold} dotRadius={15} dotPulse fillD="M70 70 L330 140 L580 210 L830 260 L830 300 L70 300 Z" fillColor={FX.red} fillMaxOpacity={0.16} style={{position:'absolute',left:0,top:0}}/></div>;};
/* at values are local seconds offset from scene sentence start via ctx.ss in els computed in component below */
export const ChildrensPlaceShort:React.FC<{words:Word[]}>=({words})=>{
 const ctx=makeCtx(words);const s=(n:number)=>ctx.ss(n);
 const scenes:React.ReactNode[]=[
  <Scene ctx={ctx} a={1} b={2} bg="linear-gradient(180deg,#2A0A12,#0A0308)" head="CHILDREN'S PLACE — TODAY" color={FX.red} img="childrens-place/gift_card_dead.webp" label="GIFT CARDS" sub="DEC 12" bar={['DEC 12, 2026','GIFT CARDS DEAD']} els={[
   {y:850,at:s(1)+2.2,kind:'slam',node:<StampTxt>✕ WORTHLESS TODAY</StampTxt>},
   {y:1000,at:s(2)+0.6,node:K([['OWNER','#FFF'],['BUYS',FX.gold],['THE NAME','#FF7AA8']],0)},
   {y:1170,at:s(2)+2.0,node:<Chip red>NOT THE STORES</Chip>}]}/>,
  <Scene ctx={ctx} a={3} b={4} bg="linear-gradient(180deg,#33200A,#120A02)" head="1969 — THE MALL ERA" color="#FFAA3C" img="childrens-place/mall_peak.webp" label="THE CHILDREN'S PLACE" sub="EST. 1969" bar={['1969 → PEAK','1,000+ STORES']} els={[
   {y:830,at:s(4)+0.8,node:<BigCounter to={1000} at={0} prefix="" suffix="+ STORES" color={FX.gold} size={150}/>},
   {y:1020,at:s(4)+2.6,node:<BigCounter to={2} dec={1} at={0} prefix="$" suffix="B SALES" color={FX.money} size={150}/>},
   {y:1220,at:s(4)+3.8,node:<Chip gold>PEAK OF THE MALL</Chip>}]}/>,
  <Scene ctx={ctx} a={5} b={5} bg="linear-gradient(180deg,#0A2A33,#050D18)" head="2019 — THE BIG BUY" color={FX.cyan} img="childrens-place/brand_online.webp" label="GYMBOREE" sub="BANKRUPT" bar={['2019','GYMBOREE DEAL']} els={[
   {y:850,at:s(5)+2.2,node:K([['BOUGHT','#FFF'],['GYMBOREE',FX.gold]],0,110)},
   {y:1010,at:s(5)+3.4,kind:'slam',node:<StampTxt color={FX.cyan} size={48}>OUT OF BANKRUPTCY</StampTxt>},
   {y:1160,at:s(5)+4.2,node:<Chip>ANOTHER KIDS' GIANT</Chip>}]}/>,
  <Scene ctx={ctx} a={6} b={8} bg="linear-gradient(180deg,#23272E,#101216)" head="THEN — THE MALL DIED" color="#9AA3B2" img="childrens-place/empty_mall.webp" label="EMPTY MALL" sub="SHUTTERED" bar={['PARENTS MOVED ONLINE','MALL ERA OVER']} els={[
   {y:835,at:s(7)+0.6,node:<div style={{display:'flex',gap:18}}><Chip>AMAZON</Chip><Chip>WALMART</Chip><Chip>TARGET</Chip></div>},
   {y:960,at:s(8),node:<Chart label="SALES — FALLING" at={0}/>},
   {y:1310,at:s(8)+1.2,kind:'slam',node:<StampTxt size={46}>LOSSES GREW</StampTxt>}]}/>,
  <Scene ctx={ctx} a={9} b={9} bg="linear-gradient(180deg,#1A0608,#0A0505)" head="LAST 12 MONTHS" color={FX.red} bar={['$1.1B SALES','-$133M LOSS']} els={[
   {y:330,at:s(9)+2.2,node:<BigCounter to={1.1} dec={1} at={0} prefix="$" suffix="B SOLD" color={FX.gold} size={185}/>},
   {y:550,at:s(9)+3.4,node:<Chip>CLOTHES SOLD</Chip>},
   {y:670,at:s(9)+4.6,node:<Chart label="PROFIT — UNDERWATER" at={0}/>},
   {y:1020,at:s(9)+5.6,node:<BigCounter to={133} at={0} prefix="-$" suffix="M" color={FX.redSoft} size={190}/>},
   {y:1260,at:s(9)+6.8,kind:'slam',node:<StampTxt>STILL LOST MONEY</StampTxt>}]}/>,
  <Scene ctx={ctx} a={10} b={12} bg="linear-gradient(180deg,#101828,#05080F)" head="NOV 8 — CHAPTER 11" color="#7AA2FF" img="childrens-place/empty_mall.webp" label="CHAPTER 11" sub="NOV 8" bar={['NOV 8 → DEC 2','ALL 495 CLOSING']} els={[
   {y:840,at:s(10)+1.8,kind:'slam',node:<StampTxt size={72}>CHAPTER 11</StampTxt>},
   {y:980,at:s(10)+3.6,node:<BigCounter to={881} at={0} prefix="$" suffix="M OWED" color={FX.redSoft} size={150}/>},
   {y:1170,at:s(11)+0.6,node:<Chip red>DEC 2 — EVERY STORE CLOSING</Chip>},
   {y:1280,at:s(12)+0.4,node:<BigCounter to={495} at={0} prefix="" suffix=" STORES" color={FX.gold} size={140}/>}]}/>,
  <Scene ctx={ctx} a={13} b={14} bg="linear-gradient(180deg,#2A1A06,#0F0802)" head="THE TWIST" color={FX.gold} img="childrens-place/brand_online.webp" label="NAME + WEBSITE ONLY" sub="$31M BID" bar={['$31M BID','NAME, NOT STORES']} els={[
   {y:850,at:s(13)+0.4,node:K([['OWNER','#FFF'],['BIDS',FX.gold]],0,110)},
   {y:1000,at:s(14)+1.2,node:<BigCounter to={31} at={0} suffix="M" color={FX.gold} size={200}/>},
   {y:1260,at:s(14)+3.0,node:<div style={{display:'flex',gap:16,flexWrap:'wrap',justifyContent:'center',padding:'0 60px'}}><Chip gold>BRAND NAMES</Chip><Chip gold>WEBSITES</Chip><Chip gold>CUSTOMER DATA</Chip></div>}]}/>,
  <Scene ctx={ctx} a={15} b={16} bg="#0A0A0C" head="WHAT HE IS NOT BUYING" color="#9AA3B2" img="childrens-place/empty_mall.webp" label="THE STORES" sub="EXCLUDED" bar={['STORES ✕','LEASES ✕']} els={[
   {y:900,at:s(15)+0.3,kind:'slam',node:<StampTxt size={64}>✕ NOT ONE STORE</StampTxt>},
   {y:1060,at:s(16)+0.3,kind:'slam',node:<StampTxt size={64}>✕ NOT ONE LEASE</StampTxt>},
   {y:1230,at:s(16)+1.0,node:<Chip red>495 SHOPS LEFT BEHIND</Chip>}]}/>,
  <Scene ctx={ctx} a={17} b={17} bg="linear-gradient(180deg,#0A2A1A,#04120A)" head="NAME LIVES — SHOPS DIE" color={FX.money} img="childrens-place/brand_online.webp" label="ONLINE ONLY" sub="THE NAME SURVIVES" bar={['ONLINE: ALIVE','STORES: GONE']} els={[
   {y:860,at:s(17)+1.4,node:<Chip green>NAME MAY SURVIVE ONLINE</Chip>},
   {y:990,at:s(17)+3.0,node:K([['SHOPS','#FFF'],['DISAPPEAR',FX.redSoft]],0,110)},
   {y:1180,at:s(17)+4.0,kind:'rise',node:<Chip>THE SHOPS YOU GREW UP IN</Chip>}]}/>,
  <Scene ctx={ctx} a={18} b={19} bg="linear-gradient(180deg,#1B1040,#07051A)" head="THE QUESTION" color="#966EFF" img="childrens-place/gift_card_dead.webp" label="GIFT CARD?" sub="TRUST IT?" bar={['COMMENT BELOW','ON TOP DOCUMENTARY']} els={[
   {y:840,at:s(18)+0.6,kind:'rise',node:<div style={{fontFamily:FB,fontSize:88,lineHeight:1.12,color:'#FFF',textAlign:'center'}}>TRUST A GIFT CARD<br/><span style={{color:FX.gold}}>FROM A CLOSING STORE?</span></div>},
   {y:1100,at:s(18)+2.4,node:<Chip gold>COMMENT BELOW</Chip>},
   {y:1220,at:s(19),node:<div style={{display:'flex',flexDirection:'column',alignItems:'center'}}><div style={{background:FX.red,color:'#FFF',fontFamily:FF,fontWeight:900,fontSize:40,letterSpacing:3,padding:'18px 44px',borderRadius:999}}>SUBSCRIBE</div><div style={{marginTop:16,fontFamily:FF,fontWeight:800,fontSize:27,letterSpacing:4,color:FX.ink}}>ON TOP DOCUMENTARY</div></div>}]}/>,
 ];
 const spans:[number,number][]=[[1,2],[3,4],[5,5],[6,8],[9,9],[10,12],[13,14],[15,16],[17,17],[18,19]];
 return <AbsoluteFill style={{background:'#0A0308'}}>{spans.map(([a,b],i)=>{const from=Math.round(ctx.ss(a)*60)-(i?3:0);const end=b===19?ctx.last+0.28:ctx.se(b);const dur=Math.max(30,Math.round(end*60)-from+3);return <Sequence key={i} from={Math.max(0,from)} durationInFrames={dur}>{scenes[i]}</Sequence>;})}<CaptionBar words={words}/></AbsoluteFill>;};
