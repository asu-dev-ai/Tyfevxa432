import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import '../../fonts';
const FF='Inter, sans-serif'; const FB='"Bebas Neue", sans-serif';
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>1-Math.pow(1-clamp(v),3);
const pop=(v:number)=>{const p=clamp(v);return Math.max(.01,1+2.4*Math.pow(p-1,3)+1.4*Math.pow(p-1,2));};
export type Word={w:string;start:number;end:number;sent:number};
const KEY=new Set(['1962','1932','hansi','school','teen','95','159','teachers','students','band','gaon','57','doctors','zeher','virus','14','1000','18','mahine','comment','australia','fouj','parinde','emu','20000','gandum','khargosh','machine','teen','10000','jam','truck','986','december','baadhein','jeeta']);
const Caption:React.FC<{words:Word[]}> = ({words})=>{
 const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const sent=words.reduce<number|null>((a,w)=>(t>=w.start-.08&&t<=w.end+.35?w.sent:a),null);
 if(!sent)return null;
 const ws=words.filter(w=>w.sent===sent);
 let cur=ws.findIndex(w=>t>=w.start&&t<w.end);
 if(cur<0){const sp=ws.map((w,i)=>t>=w.end?i:-1).filter(i=>i>=0);cur=sp.length?sp[sp.length-1]:0;}
 const chunk=Math.floor(cur/3)*3;const show=ws.slice(chunk,chunk+3);
 return <div style={{position:'absolute',left:56,width:968,bottom:64,display:'flex',justifyContent:'center',zIndex:50}}>
  <div style={{background:'rgba(8,8,12,.94)',borderRadius:999,padding:'16px 32px',fontSize:47,fontWeight:650,fontFamily:FF,color:'#fff',whiteSpace:'nowrap',boxShadow:'0 18px 44px rgba(0,0,0,.4)'}}>
  {show.map((w,i)=>{const gi=chunk+i;const isCur=gi===cur;const spoken=t>=w.start;const key=KEY.has(w.w.toLowerCase().replace(/[?,.]/g,''));
   return <span key={i} style={isCur?{background:'#fff',color:'#0B0F19',fontWeight:850,borderRadius:11,padding:'3px 11px',margin:'0 5px'}:{color:key&&spoken?'#FFD60A':spoken?'#fff':'rgba(255,255,255,.45)',fontWeight:key&&spoken?850:650,margin:'0 5px'}}>{w.w}</span>;})}
  </div></div>;
};
// --- SVG characters ---
const Girl:React.FC<{x:number;y:number;s:number;mood?:string;skin?:string;hair?:string;bob:number}> = ({x,y,s,mood='laugh',skin='#8D5524',hair='#1A120B',bob})=>{
 const laugh=mood==='laugh';
 return <g transform={`translate(${x} ${y+bob}) scale(${s})`}>
  <ellipse cx="0" cy="330" rx="150" ry="26" fill="rgba(0,0,0,.28)"/>
  <path d="M-120 330 L-85 120 Q0 80 85 120 L120 330 Z" fill="#2E7D5B"/>
  <path d="M-85 120 L0 210 L85 120 L60 105 L0 165 L-60 105 Z" fill="#FFF7E6"/>
  <circle cx="0" cy="0" r="128" fill={skin}/>
  <path d="M-128 -20 Q-125 -140 0 -142 Q125 -140 128 -20 Q95 -92 0 -88 Q-95 -92 -128 -20Z" fill={hair}/>
  <circle cx="0" cy="-138" r="34" fill={hair}/><circle cx="42" cy="-118" r="17" fill="#E63946"/>
  {laugh?<><path d="M-72 -8 Q-48 -34 -24 -8" stroke="#20140C" strokeWidth="10" fill="none" strokeLinecap="round"/><path d="M24 -8 Q48 -34 72 -8" stroke="#20140C" strokeWidth="10" fill="none" strokeLinecap="round"/>
  <path d="M-52 42 Q0 118 52 42 Q0 66 -52 42Z" fill="#5B1F1F"/><path d="M-40 50 Q0 66 40 50 L34 66 Q0 78 -34 66Z" fill="#fff"/>
  <path d="M-104 28 q-14 34 4 52 q18-18 8-52Z" fill="#7ED6FF"/><path d="M104 28 q14 34-4 52 q-18-18-8-52Z" fill="#7ED6FF"/></>
  :<><circle cx="-48" cy="-10" r="11" fill="#20140C"/><circle cx="48" cy="-10" r="11" fill="#20140C"/>
  <path d="M-38 72 Q0 38 38 72" stroke="#20140C" strokeWidth="9" fill="none" strokeLinecap="round"/>
  <path d="M-78 18 q-12 30 3 46 q16-16 7-46Z" fill="#7ED6FF"/><path d="M78 18 q12 30-3 46 q-16-16-7-46Z" fill="#7ED6FF"/></>}
  <circle cx="-82" cy="38" r="22" fill="rgba(255,120,120,.45)"/><circle cx="82" cy="38" r="22" fill="rgba(255,120,120,.45)"/>
 </g>;};
const Emu:React.FC<{x:number;y:number;s:number;bob:number;flip?:boolean}> = ({x,y,s,bob,flip})=>(
 <g transform={`translate(${x} ${y+bob}) scale(${flip?-s:s} ${s})`}>
  <ellipse cx="0" cy="360" rx="190" ry="28" fill="rgba(0,0,0,.28)"/>
  <path d="M-35 190 L-55 355 M45 190 L80 355" stroke="#6B4A2F" strokeWidth="22" strokeLinecap="round"/>
  <path d="M-55 355 l-42 14 M-55 355 l8 18 M80 355 l-8 18 M80 355 l44 12" stroke="#6B4A2F" strokeWidth="13" strokeLinecap="round"/>
  <ellipse cx="0" cy="90" rx="205" ry="155" fill="#7A5A3A"/>
  <ellipse cx="-30" cy="70" rx="165" ry="120" fill="#93704A"/>
  {[-120,-60,0,60,110].map((dx,i)=><path key={i} d={`M${dx} -10 q28 80 -6 150`} stroke="#5E422A" strokeWidth="13" fill="none" strokeLinecap="round" opacity=".65"/>)}
  <path d="M130 30 Q185 -120 150 -250" stroke="#8A6A48" strokeWidth="52" fill="none" strokeLinecap="round"/>
  <ellipse cx="150" cy="-272" rx="62" ry="52" fill="#9A7A55"/>
  <path d="M198 -282 L292 -258 L200 -238Z" fill="#3A2A1C"/>
  <circle cx="168" cy="-288" r="13" fill="#160F08"/><circle cx="173" cy="-293" r="4.5" fill="#fff"/>
  <path d="M112 -318 q38-34 78-8" stroke="#4A3420" strokeWidth="13" fill="none" strokeLinecap="round"/>
 </g>);
const Soldier:React.FC<{x:number;y:number;s:number;bob:number}> = ({x,y,s,bob})=>(
 <g transform={`translate(${x} ${y+bob}) scale(${s})`}>
  <ellipse cx="0" cy="335" rx="140" ry="24" fill="rgba(0,0,0,.28)"/>
  <path d="M-105 335 L-78 125 Q0 88 78 125 L105 335Z" fill="#5A6248"/>
  <rect x="-78" y="205" width="156" height="26" fill="#3E4634"/>
  <circle cx="0" cy="0" r="118" fill="#E8B48C"/>
  <path d="M-132 -52 Q0 -150 132 -52 L142 -28 Q0 -72 -142 -28Z" fill="#4A523E"/>
  <circle cx="-44" cy="-2" r="10" fill="#20140C"/><circle cx="44" cy="-2" r="10" fill="#20140C"/>
  <path d="M-70 -42 L-20 -30 M70 -42 L20 -30" stroke="#20140C" strokeWidth="9" strokeLinecap="round"/>
  <path d="M-34 62 Q0 42 34 62" stroke="#20140C" strokeWidth="9" fill="none" strokeLinecap="round"/>
  <path d="M-58 92 Q0 118 58 92 L48 132 Q0 150 -48 132Z" fill="#6B4A2F"/>
 </g>);
const House:React.FC<{x:number;y:number;s:number;c:string}> = ({x,y,s,c})=>(
 <g transform={`translate(${x} ${y}) scale(${s})`}><rect x="-120" y="-40" width="240" height="180" rx="10" fill={c}/><path d="M-145 -40 L0 -150 L145 -40Z" fill="#7A3B2E"/><rect x="-34" y="42" width="68" height="98" fill="#4A2C1A"/><rect x="-96" y="6" width="46" height="46" fill="#FFE9A8"/><rect x="52" y="6" width="46" height="46" fill="#FFE9A8"/></g>);
const Wheat:React.FC<{x:number;y:number;s:number;sway:number}> = ({x,y,s,sway})=>(
 <g transform={`translate(${x} ${y}) rotate(${sway}) scale(${s})`} stroke="#E8B93C" strokeWidth="9" strokeLinecap="round">
  <path d="M0 0 L0 -260" fill="none"/>{[-240,-205,-170,-135].map((yy,i)=><g key={i}><path d={`M0 ${yy} q-44-16-52-58`} fill="none"/><path d={`M0 ${yy} q44-16 52-58`} fill="none"/></g>)}
 </g>);
const Fence:React.FC<{y:number;broken?:boolean}> = ({y,broken})=>(
 <g>{[90,300,510,720,930].map((x,i)=><rect key={i} x={x} y={y-130} width="26" height="230" rx="8" fill="#7A5230" transform={broken&&i===2?`rotate(24 ${x} ${y})`:''}/>)}
 <rect x="40" y={y-92} width="1000" height="24" rx="10" fill="#96683C"/><rect x="40" y={y+8} width="1000" height="24" rx="10" fill="#96683C"/>
 {broken&&<path d="M500 0" />}</g>);
const Rabbit:React.FC<{x:number;y:number;s:number;bob:number}> = ({x,y,s,bob})=>(
 <g transform={`translate(${x} ${y+bob}) scale(${s})`}><ellipse cx="0" cy="60" rx="95" ry="68" fill="#EDEDF2"/><circle cx="82" cy="6" r="52" fill="#F6F6FA"/><ellipse cx="62" cy="-92" rx="17" ry="62" fill="#F6F6FA" transform="rotate(-12 62 -92)"/><ellipse cx="102" cy="-92" rx="17" ry="62" fill="#F6F6FA" transform="rotate(10 102 -92)"/><ellipse cx="62" cy="-92" rx="8" ry="42" fill="#FFB3C7" transform="rotate(-12 62 -92)"/><circle cx="98" cy="-2" r="8" fill="#20140C"/><circle cx="128" cy="18" r="8" fill="#FF8FAB"/><circle cx="-88" cy="34" r="28" fill="#fff"/></g>);
const Trophy:React.FC<{x:number;y:number;s:number}> = ({x,y,s})=>(
 <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-95 -130 h190 v70 q0 105-95 105 q-95 0-95-105Z" fill="#FFC93C"/><path d="M-95 -112 q-92 4-72 72 q16 56 88 42 M95 -112 q92 4 72 72 q-16 56-88 42" fill="none" stroke="#E8A81C" strokeWidth="26"/><rect x="-24" y="42" width="48" height="72" fill="#E8A81C"/><rect x="-82" y="112" width="164" height="34" rx="10" fill="#8A5A12"/><path d="M0 -102 l17 36 39 5-28 27 7 39-35-19-35 19 7-39-28-27 39-5Z" fill="#FFF3C4"/></g>);

const PALETTES:[string,string,string][]=[
 ['#0B3D2E','#16A34A','#7CFFB2'],['#123B5C','#0EA5E9','#BAE6FD'],['#3B1145','#9333EA','#E9D5FF'],['#4A1408','#EA580C','#FED7AA'],['#0F2A44','#2563EB','#BFDBFE'],
 ['#3A2A05','#D97706','#FDE68A'],['#450A0A','#DC2626','#FECACA'],['#052E2B','#14B8A6','#99F6E4'],['#2E1065','#7C3AED','#DDD6FE'],['#082F2E','#059669','#A7F3D0'],
 ['#3B0764','#A855F7','#F3E8FF'],['#431407','#F97316','#FFEDD5'],['#111827','#475569','#E2E8F0'],['#500724','#DB2777','#FBCFE8'],['#052E16','#22C55E','#BBF7D0']];
const META:Record<string,{year:string;big:string;small:string}> = {
 hook:{year:'1962',big:'HANSI BAND\nNAHI HUI',small:'SCHOOL BAND HO GAYA'},three:{year:'KASHASHA',big:'3 LARKIYAN',small:'HANSI + RONA'},cantstop:{year:'MAZAK NAHI',big:'RUKTI\nNAHI THI',small:'BEBAS HANSI'},
 counter95:{year:'95 / 159',big:'95 LARKIYAN',small:'KUCH HI DINON MEIN'},teacher:{year:'AJEEB BAAT',big:'TEACHERS\nTHEEK THAY',small:'SIRF STUDENTS'},class:{year:'CLASS',big:'PADHAI\nRUK GAYI',small:'HANSI • RONA • BECHAINI'},
 closed:{year:'18 MARCH',big:'SCHOOL\nBAND',small:'GHAR BHEJ DIYA'},village:{year:'GAON',big:'HANSI\nPHAIL GAYI',small:'GHAR SE GAON TAK'},reopen:{year:'MAY',big:'57 AUR',small:'SCHOOL PHIR BAND'},
 doctor:{year:'DOCTORS',big:'ZEHER\nNAHI MILA',small:'KHOON • KHANA • PANI'},novirus:{year:'NO VIRUS',big:'BIMARI\nNAHI THI',small:'PHIR BHI PHAILI'},schools14:{year:'14 SCHOOLS',big:'1000 LOG',small:'BAND • MUTASIR'},
 months18:{year:'18 MAHINE',big:'KHUD HI\nKHATAM',small:'KOI ILAJ NAHI'},mind:{year:'ZEHNI DABAO',big:'DIMAAG SE\nPHAILI',small:'DOCTORS KA KEHNA'},cta:{year:'SOCHHO',big:'HANSI = BIMARI?',small:'COMMENT MEIN BATAO'},
 emu:{year:'EMU',big:'UD NAHI\nSAKTA',small:'LEKIN TEZ BHAGTA HAI'},flock:{year:'20,000 EMU',big:'KHETON PAR\nHAMLA',small:'KHUSHK SAALI'},wheat:{year:'GANDUM',big:'FASAL\nTABAH',small:'BAADHEIN TOOT GAYIN'},
 rabbits:{year:'KHARGOSH',big:'NUQSAN\nAUR BADHA',small:'TOOTI BAADHON SE'},farmer:{year:'KISAAN',big:'MACHINE GUN\nMANG LI',small:'HUKOOMAT SE'},soldiers:{year:'3 SIPAHI',big:'10,000\nGOLIYAN',small:'2 LEWIS GUNS'},
 scatter:{year:'PEHLA HAMLA',big:'BIKHAR KAR\nBHAG GAYE',small:'CHHOTE GROUPS'},jam:{year:'PAANI PAR JAAL',big:'GUN JAM!',small:'EMU BHAG GAYE'},truck:{year:'TRUCK',big:'PEECHA BHI\nKIYA',small:'PHIR BHI NAHI BANI'},
 fast:{year:'TEZ + CHAALAK',big:'NISHANA\nMUSHKIL',small:'EMU JEET RAHE THAY'},report:{year:'REPORT',big:'986 EMU',small:'FASAL PHIR BHI NAHI BACHI'},withdraw:{year:'10 DECEMBER',big:'FOUJ\nWAPAS',small:'EMU WAHIN RAHE'},
 fence:{year:'ASAL HAL',big:'LAMBI\nBAADHEIN',small:'MACHINE GUN NAHI'}};
// emu hook/cta override handled by kind
export const Bizarre:React.FC<{words:Word[];starts:number[];scenes:string[];kind:'hansi'|'emu'}> = ({words,starts,scenes,kind})=>{
 const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 let idx=0;starts.forEach((s,i)=>{if(t>=s-.05)idx=i;});
 const lt=t-starts[idx];const scene=scenes[idx];
 const pal=PALETTES[idx%PALETTES.length];
 const meta=kind==='emu'&&idx===0?{year:'1932',big:'FOUJ HAAR\nGAYI',small:'EK PARINDE SE'}:kind==='emu'&&idx===14?{year:'JEETA KAUN?',big:'FOUJ YA EMU?',small:'COMMENT MEIN BATAO'}:META[scene];
 const bob=Math.sin(t*3.2)*10;const bob2=Math.sin(t*3.2+1.4)*12;
 const enter=ease(lt/.45);const zoom=1+.05*ease(lt/5);
 const heroImg=kind==='hansi'?'bizarre-hansi/hero.webp':'bizarre-emu/hero.webp';
 const classImg=kind==='hansi'?'bizarre-hansi/class.webp':'bizarre-emu/truck.webp';
 const showImg=(kind==='hansi'&&(idx===0||idx===5))||(kind==='emu'&&(idx===0||idx===9));
 const count=(target:number)=>Math.round(target*ease(lt/1.6));
 return <AbsoluteFill style={{background:`radial-gradient(circle at 50% 38%, ${pal[1]} 0%, ${pal[0]} 62%, #05070D 100%)`,fontFamily:FF,overflow:'hidden'}}>
  {/* rays */}
  <div style={{position:'absolute',left:-460,top:-460,width:2000,height:2000,borderRadius:'50%',background:`repeating-conic-gradient(from ${t*7}deg, rgba(255,255,255,.10) 0deg 7deg, transparent 7deg 16deg)`,opacity:.55}}/>
  {Array.from({length:26}).map((_,i)=>{const x=(i*173)%1020+30;const y=(i*291)%1700+60;const tw=.35+.65*Math.abs(Math.sin(t*1.7+i));return <div key={i} style={{position:'absolute',left:x,top:y,width:7,height:7,borderRadius:'50%',background:'#fff',opacity:tw*.8}}/>;})}
  {/* visual */}
  <div style={{position:'absolute',inset:0,opacity:enter,transform:`translateY(${(1-enter)*46}px)`}}>
  {showImg?
   <div style={{position:'absolute',left:64,top:120,width:952,height:1180,borderRadius:52,overflow:'hidden',boxShadow:'0 40px 100px rgba(0,0,0,.5)',border:'6px solid rgba(255,255,255,.25)'}}>
    <Img src={staticFile(idx===0?heroImg:classImg)} style={{width:'100%',height:'100%',objectFit:'cover',transform:`scale(${zoom}) translateY(${Math.sin(t*.8)*10}px)`}}/>
   </div>
  :<svg width="1080" height="1420" viewBox="0 0 1080 1420" style={{position:'absolute',left:0,top:40}}>
    {kind==='hansi'&&<>
      {(scene==='three')&&<><Girl x={270} y={560} s={.92} bob={bob}/><Girl x={540} y={500} s={1.08} bob={bob2} skin="#6B3F1D"/><Girl x={810} y={560} s={.92} bob={bob} mood="cry"/></>}
      {(scene==='cantstop'||scene==='mind'||scene==='cta')&&<Girl x={540} y={540} s={1.55} bob={bob} mood={scene==='mind'?'cry':'laugh'}/>}
      {scene==='counter95'&&<><Girl x={300} y={600} s={1.05} bob={bob}/><Girl x={780} y={600} s={1.05} bob={bob2} mood="cry" skin="#6B3F1D"/></>}
      {scene==='teacher'&&<><Girl x={300} y={620} s={1} bob={bob}/><g transform={`translate(780 ${560+bob2})`}><ellipse cx="0" cy="340" rx="140" ry="24" fill="rgba(0,0,0,.28)"/><path d="M-110 340 L-82 120 Q0 82 82 120 L110 340Z" fill="#334155"/><circle cx="0" cy="0" r="120" fill="#C68642"/><path d="M-120 -18 Q-118 -138 0 -140 Q118 -138 120 -18 Q88 -88 0 -84 Q-88 -88 -120 -18Z" fill="#111"/><circle cx="-45" cy="-4" r="10" fill="#20140C"/><circle cx="45" cy="-4" r="10" fill="#20140C"/><path d="M-36 58 L36 58" stroke="#20140C" strokeWidth="9" strokeLinecap="round"/></g></>}
      {scene==='closed'&&<><House x={540} y={650} s={2.1} c="#FDE68A"/><g transform={`translate(540 980) rotate(-8) scale(${pop((lt-.7)/.4)})`}><rect x="-300" y="-78" width="600" height="156" rx="22" fill="none" stroke="#EF4444" strokeWidth="18"/><text x="0" y="34" textAnchor="middle" fontFamily={FB} fontSize="104" fill="#EF4444" letterSpacing="6">BAND</text></g></>}
      {scene==='village'&&<><House x={260} y={760} s={1.15} c="#FDE68A"/><House x={560} y={660} s={1.35} c="#FBCFE8"/><House x={840} y={770} s={1.1} c="#BFDBFE"/><Girl x={540} y={360} s={.78} bob={bob}/></>}
      {scene==='reopen'&&<><House x={540} y={700} s={1.9} c="#E0E7FF"/><Girl x={300} y={1020} s={.72} bob={bob}/><Girl x={780} y={1020} s={.72} bob={bob2} mood="cry"/></>}
      {(scene==='doctor'||scene==='novirus')&&<><g transform={`translate(540 ${540+bob})`}><ellipse cx="0" cy="350" rx="150" ry="25" fill="rgba(0,0,0,.28)"/><path d="M-125 350 L-92 118 Q0 78 92 118 L125 350Z" fill="#F8FAFC"/><path d="M-42 112 L0 220 L42 112 L0 150Z" fill="#0EA5E9"/><circle cx="0" cy="0" r="122" fill="#8D5524"/><path d="M-122 -24 Q-116 -140 0 -142 Q116 -140 122 -24 Q86 -92 0 -88 Q-86 -92 -122 -24Z" fill="#111"/><circle cx="-46" cy="-4" r="10" fill="#20140C"/><circle cx="46" cy="-4" r="10" fill="#20140C"/><path d="M-36 60 Q0 40 36 60" stroke="#20140C" strokeWidth="9" fill="none" strokeLinecap="round"/><circle cx="92" cy="238" r="34" fill="none" stroke="#334155" strokeWidth="13"/><path d="M-58 150 Q-80 262 40 278" stroke="#334155" strokeWidth="13" fill="none"/></g>
        {scene==='novirus'&&<g transform={`translate(830 330) scale(${pop((lt-.6)/.4)})`}><circle r="105" fill="rgba(239,68,68,.16)" stroke="#EF4444" strokeWidth="16"/><path d="M-74 74 L74 -74" stroke="#EF4444" strokeWidth="18" strokeLinecap="round"/><circle cx="-26" cy="-22" r="17" fill="#A855F7"/><circle cx="34" cy="26" r="13" fill="#A855F7"/></g>}</>}
      {scene==='schools14'&&<>{[240,540,840].map((x,i)=><House key={i} x={x} y={620+(i%2)*130} s={1.05} c={['#FDE68A','#FBCFE8','#BFDBFE'][i]}/>)}</>}
      {scene==='months18'&&<><g transform={`translate(540 620) rotate(${Math.sin(t*1.4)*2})`}><rect x="-290" y="-300" width="580" height="600" rx="36" fill="#FFF7E6"/><rect x="-290" y="-300" width="580" height="130" rx="36" fill="#DC2626"/><text x="0" y="-202" textAnchor="middle" fontFamily={FB} fontSize="82" fill="#fff">18 MAHINE</text>{[0,1,2,3].map(r=>[0,1,2,3,4].map(c=><rect key={r+'-'+c} x={-238+c*102} y={-128+r*102} width="78" height="78" rx="14" fill={(r*5+c)<Math.floor(ease(lt/2.4)*20)?'#FCA5A5':'#E7E5E4'}/>))}</g></>}
    </>}
    {kind==='emu'&&<>
      {(scene==='emu'||scene==='fast'||scene==='cta')&&<Emu x={500} y={620} s={1.35} bob={bob}/>}
      {scene==='flock'&&<><Emu x={270} y={680} s={.95} bob={bob}/><Emu x={560} y={590} s={1.12} bob={bob2}/><Emu x={790} y={690} s={.92} bob={bob}/></>}
      {scene==='wheat'&&<><Emu x={540} y={560} s={1.15} bob={bob}/>{[120,280,800,950].map((x,i)=><Wheat key={i} x={x} y={1260} s={1.25} sway={Math.sin(t*2+i)*4}/>)}</>}
      {scene==='rabbits'&&<><Fence y={900} broken/><Rabbit x={540} y={1020} s={1.25} bob={Math.abs(Math.sin(t*5))*-26}/><Emu x={850} y={470} s={.72} bob={bob}/></>}
      {scene==='farmer'&&<><Soldier x={540} y={560} s={1.35} bob={bob}/>{[140,940].map((x,i)=><Wheat key={i} x={x} y={1240} s={1.2} sway={Math.sin(t*2+i)*4}/>)}</>}
      {scene==='soldiers'&&<><Soldier x={270} y={640} s={1} bob={bob}/><Soldier x={540} y={560} s={1.14} bob={bob2}/><Soldier x={810} y={640} s={1} bob={bob}/></>}
      {scene==='scatter'&&<><Emu x={250} y={620} s={.95} bob={bob}/><Emu x={620} y={520} s={1.05} bob={bob2}/><Emu x={850} y={680} s={.82} bob={bob}/>{[0,1,2].map(i=><path key={i} d={`M80 ${820+i*90} H${420+i*70}`} stroke="rgba(255,255,255,.65)" strokeWidth="14" strokeLinecap="round"/>)}</>}
      {scene==='jam'&&<><ellipse cx="540" cy="1080" rx="430" ry="130" fill="#38BDF8" opacity=".85"/><Soldier x={360} y={560} s={1.15} bob={bob}/><Emu x={800} y={600} s={.95} bob={bob2}/><g transform={`translate(650 300) scale(${pop((lt-.8)/.4)})`}><circle r="92" fill="#EF4444"/><text y="30" textAnchor="middle" fontFamily={FB} fontSize="76" fill="#fff">JAM!</text></g></>}
      {scene==='report'&&<><Emu x={360} y={620} s={1.05} bob={bob}/><g transform="translate(760 620) rotate(4)"><rect x="-190" y="-280" width="380" height="560" rx="24" fill="#FFF7E6"/><rect x="-190" y="-280" width="380" height="92" rx="24" fill="#334155"/><text y="-216" textAnchor="middle" fontFamily={FB} fontSize="58" fill="#fff">REPORT</text><text y="30" textAnchor="middle" fontFamily={FB} fontSize="118" fill="#DC2626">{count(986)}</text><text y="112" textAnchor="middle" fontFamily={FF} fontWeight="800" fontSize="38" fill="#475569">EMU</text></g></>}
      {scene==='withdraw'&&<><Soldier x={330} y={620} s={1.1} bob={bob}/><Emu x={780} y={600} s={1.05} bob={bob2}/><path d="M120 1120 H960" stroke="rgba(255,255,255,.5)" strokeWidth="16" strokeLinecap="round" strokeDasharray="46 34"/></>}
      {scene==='fence'&&<><Fence y={980}/><Emu x={540} y={500} s={1.05} bob={bob}/></>}
      {scene==='cta'&&<Trophy x={840} y={330} s={.85}/>}
    </>}
   </svg>}
  </div>
  {/* year + big keyword, Bizarre style */}
  <div style={{position:'absolute',left:56,right:56,bottom:196,textAlign:'center',zIndex:40,transform:`scale(${pop(lt/.5)})`}}>
    <div style={{display:'inline-block',background:pal[2],color:'#111827',fontFamily:FB,fontSize:44,letterSpacing:3,padding:'4px 26px 0',borderRadius:999,boxShadow:'0 12px 30px rgba(0,0,0,.35)'}}>{meta.year}</div>
    <div style={{fontFamily:FB,fontSize:meta.big.includes('\n')?118:132,lineHeight:.92,color:'#fff',letterSpacing:2,whiteSpace:'pre-line',textShadow:'0 8px 0 rgba(0,0,0,.35),0 22px 50px rgba(0,0,0,.55)',marginTop:8}}>{scene==='counter95'?`${count(95)} LARKIYAN`:scene==='flock'?`${count(20000).toLocaleString('en-US')} EMU`:meta.big}</div>
    <div style={{fontFamily:FF,fontWeight:850,fontSize:36,letterSpacing:4,color:pal[2],textShadow:'0 4px 18px rgba(0,0,0,.7)',marginTop:6}}>{meta.small}</div>
  </div>
  <Caption words={words}/>
 </AbsoluteFill>;
};
