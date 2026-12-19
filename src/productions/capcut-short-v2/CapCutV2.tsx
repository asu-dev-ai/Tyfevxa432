import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {WORDS, SENT_START, type Word} from './words';
import '../../fonts';
// V2 layout family: FULL-SCREEN PHONE-EDITOR UI TAKEOVER.
// Giant vertical phone fills the frame; preview on top, tool dock mid,
// timeline scrubber (ruler + video/text/audio tracks + playhead) at bottom.
// No header / centre-card / waveform-strip / step-chips skeleton from v1.
const FF='Inter, sans-serif'; const FB='"Bebas Neue", sans-serif';
const clamp01=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>1-Math.pow(1-clamp01(v),3);
const KEY=new Set(['capcut','export','free','pro','editor','watermark','ai','credits','zero','gb','template','feature','1999','dollar','monthly','cloud','storage']);
const TOTAL=23.85;
const PREVIEWS=['capcut/capcut_official.png','capcut/capcut_editor.png','capcut/capcut_ai.png','capcut/capcut_templates.png','capcut/capcut_templates.png','capcut/capcut_captions.png'];
const CLIPS=[{label:'EXPORT?',img:'capcut/capcut_official.png',c:'#00B8D9'},{label:'EDITOR',img:'capcut/capcut_editor.png',c:'#00C853'},{label:'0 CREDITS',img:'capcut/capcut_ai.png',c:'#FF5C5C'},{label:'PRO BLOCK',img:'capcut/capcut_templates.png',c:'#7C4DFF'},{label:'$19.99',img:'capcut/capcut_templates.png',c:'#F5C518'},{label:'FREE/PRO',img:'capcut/capcut_captions.png',c:'#00E5FF'}];
const TOOLS=[{icon:'✂',label:'Edit'},{icon:'♪',label:'Audio'},{icon:'T',label:'Text'},{icon:'✦',label:'Effects'},{icon:'▦',label:'Overlay'},{icon:'CC',label:'Captions'}];
const ACTIVE_TOOL=[0,0,3,3,4,5];

const Captions:React.FC=()=>{
 const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const sent=WORDS.reduce<{n:number}|null>((a,w)=>(t>=w.start-0.1&&t<=w.end+0.3?{n:w.sent}:a),null);
 if(!sent)return null;
 const ws=WORDS.filter(w=>w.sent===sent.n);
 let cur=ws.findIndex(w=>t>=w.start&&t<w.end);
 if(cur<0){const sp=ws.map((w,i)=>t>=w.end?i:-1).filter(i=>i>=0);cur=sp.length?sp[sp.length-1]:0;}
 const chunk=Math.floor(cur/3)*3;const show=ws.slice(chunk,chunk+3);
 return <div style={{position:'absolute',left:90,width:900,bottom:44,display:'flex',justifyContent:'center',zIndex:40}}>
  <div style={{background:'rgba(0,0,0,0.88)',borderRadius:22,padding:'14px 28px',fontSize:46,fontWeight:700,fontFamily:FF,color:'#FFF',maxWidth:900,boxSizing:'border-box',textAlign:'center',whiteSpace:'nowrap',overflow:'hidden',boxShadow:'0 10px 30px rgba(0,0,0,0.6)'}}>
   {show.map((w:Word,i:number)=>{const gi=chunk+i;const isCur=gi===cur;const spoken=t>=w.start;const key=KEY.has(w.w.toLowerCase().replace(/[.,?]/g,''));
    return <span key={i} style={isCur?{background:'#FFF',color:'#0B0B10',fontWeight:900,borderRadius:10,padding:'3px 11px',margin:'0 3px'}:{color:key&&spoken?'#F5C518':spoken?'#FFF':'rgba(255,255,255,0.45)',fontWeight:key&&spoken?900:700,margin:'0 3px'}}>{w.w}</span>;})}
  </div></div>;
};

export const CapCutV2:React.FC=()=>{
 const f=useCurrentFrame();const{fps}=useVideoConfig();const t=f/fps;
 const sentIdx=SENT_START.reduce((a,s,i)=>t>=s?i:a,0);
 const sentT=t-SENT_START[sentIdx];
 const phoneIn=ease(t/0.45);
 const tc=`00:${String(Math.floor(t)).padStart(2,'0')}.${String(Math.floor((t%1)*10))}`;
 // export button state per scene (exact VO subject)
 const exportBtn=[{txt:'EXPORT · FREE',bg:'#00C853',fg:'#04120A'},{txt:'EXPORT ✓',bg:'#00C853',fg:'#04120A'},{txt:'EXPORT',bg:'#2A2A35',fg:'#FFF'},{txt:'EXPORT ⛔',bg:'#FF5C5C',fg:'#1A0505'},{txt:'PRO 👑',bg:'#F5C518',fg:'#111'},{txt:'EXPORT',bg:'#00B8D9',fg:'#04141A'}][sentIdx];
 const tapP=ease((t-2.25)/0.45); // finger travels to PRO pill in S1
 const sheetP=ease((t-3.05)/0.5); // paywall sheet S1
 const wmP=ease((t-(SENT_START[1]+1.9))/0.8); // watermark fades S2
 const drain=ease((t-(SENT_START[2]+0.7))/1.6); // meters drain S3
 const swapP=ease((t-(SENT_START[3]+1.0))/0.45); // template->AI swap S4
 const blockP=ease((t-(SENT_START[3]+2.3))/0.4);
 const price=(19.99*ease((t-(SENT_START[4]+0.85))/1.4)).toFixed(2);
 const playX=96+(888)*(t/TOTAL); // timeline playhead scrub
 const trimP=ease(sentT/0.5);
 return <AbsoluteFill style={{background:'radial-gradient(circle at 50% 0%,#1C1C28,#050508 70%)',overflow:'hidden',fontFamily:FF}}>
  {/* giant phone frame filling the screen */}
  <div style={{position:'absolute',left:26,top:24,width:1028,height:1872,borderRadius:66,background:'#0E0E14',border:'5px solid #3A3A48',boxShadow:'0 30px 90px rgba(0,0,0,0.8), inset 0 0 0 3px #000',overflow:'hidden',opacity:phoneIn,transform:`translateY(${(1-phoneIn)*60}px) scale(${0.97+0.03*phoneIn})`,boxSizing:'border-box'}}>
   {/* phone status / editor top bar */}
   <div style={{position:'absolute',left:0,top:0,width:1028,height:118,background:'#14141D',borderBottom:'2px solid #262633',display:'flex',alignItems:'center',padding:'0 36px',boxSizing:'border-box',gap:18,zIndex:20}}>
    <div style={{width:64,height:64,borderRadius:16,overflow:'hidden',background:'#FFF',flexShrink:0}}><Img src={staticFile('capcut/capcut_icon.png')} style={{width:'100%',height:'100%',objectFit:'cover'}}/></div>
    <div style={{color:'#FFF',fontWeight:900,fontSize:38}}>CapCut</div>
    <div style={{color:'#8E8EA3',fontWeight:700,fontSize:30,fontVariantNumeric:'tabular-nums',marginLeft:8}}>{tc}</div>
    <div style={{marginLeft:'auto',background:exportBtn.bg,color:exportBtn.fg,fontWeight:900,fontSize:32,borderRadius:999,padding:'14px 34px',whiteSpace:'nowrap',transform:`scale(${sentIdx===3&&blockP>0&&blockP<1?1+Math.sin(t*40)*0.03:1})`}}>{exportBtn.txt}</div>
   </div>
   {/* preview = the exact subject the VO is talking about */}
   <div style={{position:'absolute',left:36,top:142,width:956,height:872,borderRadius:34,overflow:'hidden',background:'#000',border:'3px solid #2C2C3A',boxSizing:'border-box'}}>
    <Img src={staticFile(PREVIEWS[sentIdx])} style={{width:'100%',height:'100%',objectFit:'cover',objectPosition:sentIdx===0?'center 30%':'center 18%',transform:`scale(${1.04+0.05*ease(sentT/3.4)}) translateY(${-14*ease(sentT/3.4)}px)`}}/>
    {sentIdx===3&&swapP>0?<div style={{position:'absolute',inset:0,opacity:swapP}}><Img src={staticFile('capcut/capcut_ai.png')} style={{width:'100%',height:'100%',objectFit:'cover',objectPosition:'center 18%'}}/></div>:null}
    <div style={{position:'absolute',inset:0,background:'linear-gradient(180deg,rgba(0,0,0,0.28),transparent 26%,transparent 62%,rgba(0,0,0,0.55))'}}/>
    {/* S1: PRO pill + finger tap + paywall sheet */}
    {sentIdx===0?<>
     <div style={{position:'absolute',right:34,top:34,background:'#F5C518',color:'#111',fontWeight:900,fontSize:40,borderRadius:999,padding:'14px 40px',transform:`scale(${t>2.7&&t<3.0?0.9:1})`,boxShadow:'0 12px 34px rgba(0,0,0,0.55)'}}>PRO 👑</div>
     <div style={{position:'absolute',left:180+tapP*520,top:430-tapP*330,fontSize:92,opacity:tapP,transform:'rotate(-14deg)',filter:'drop-shadow(0 8px 16px rgba(0,0,0,0.7))'}}>👆</div>
     <div style={{position:'absolute',left:70,width:816,bottom:150,borderRadius:32,background:'rgba(16,14,8,0.97)',border:'4px solid #F5C518',padding:'30px 36px',boxSizing:'border-box',textAlign:'center',opacity:sheetP,transform:`translateY(${(1-sheetP)*260}px)`}}>
      <div style={{fontFamily:FB,fontSize:92,lineHeight:1,color:'#FFF'}}>EK CLICK = <span style={{color:'#F5C518'}}>PRO?</span></div>
      <div style={{fontWeight:800,fontSize:32,color:'#D8D8E4',marginTop:8}}>Export free hai — phir Pro kyun?</div>
     </div>
    </>:null}
    {/* S2: editor free, watermark ghost fading out */}
    {sentIdx===1?<>
     <div style={{position:'absolute',left:34,top:34,border:'6px solid #3ED97E',color:'#3ED97E',fontWeight:900,fontSize:52,padding:'8px 30px',borderRadius:18,background:'rgba(4,18,10,0.9)',transform:`rotate(-6deg) scale(${1.5-0.5*ease(sentT/0.35)})`,opacity:ease(sentT/0.35)}}>EDITOR FREE ✓</div>
     <div style={{position:'absolute',left:0,width:956,top:400,textAlign:'center',fontFamily:FB,fontSize:118,letterSpacing:6,color:`rgba(255,255,255,${0.5*(1-wmP)})`,transform:'rotate(-12deg)'}}>WATERMARK</div>
     <div style={{position:'absolute',left:150,width:656,top:470,height:10,borderRadius:99,background:'#FF5C5C',opacity:wmP,transform:`rotate(-12deg) scaleX(${wmP})`}}/>
     <div style={{position:'absolute',left:70,width:816,bottom:150,borderRadius:26,background:'rgba(8,10,14,0.95)',border:'3px solid #3ED97E',padding:'24px 32px',boxSizing:'border-box'}}>
      <div style={{display:'flex',justifyContent:'space-between',color:'#FFF',fontWeight:900,fontSize:32}}><span>Exporting…</span><span style={{color:'#3ED97E'}}>{Math.round(100*ease(sentT/2.6))}%</span></div>
      <div style={{height:24,borderRadius:99,background:'rgba(255,255,255,0.16)',overflow:'hidden',marginTop:14}}><div style={{height:'100%',width:`${100*ease(sentT/2.6)}%`,background:'#3ED97E',borderRadius:99}}/></div>
      <div style={{color:'#BFE9CF',fontWeight:800,fontSize:29,marginTop:12}}>Aksar watermark bhi nahi aata</div>
     </div>
    </>:null}
    {/* S3: AI credits + cloud storage meters at zero */}
    {sentIdx===2?<div style={{position:'absolute',left:56,width:844,bottom:150,display:'flex',flexDirection:'column',gap:22}}>
     {[{label:'MONTHLY AI CREDITS',val:'0',c:'#FF5C5C',at:0.1},{label:'CLOUD STORAGE · NAYE SPACE',val:'0 GB',c:'#F5C518',at:3.45}].map(m=>{const p=ease((sentT-m.at)/0.4);return (
      <div key={m.label} style={{borderRadius:28,background:'rgba(10,10,16,0.96)',border:`4px solid ${m.c}`,padding:'24px 34px',boxSizing:'border-box',opacity:p,transform:`translateY(${(1-p)*60}px)`}}>
       <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
        <div style={{color:'#FFF',fontWeight:900,fontSize:30,letterSpacing:1}}>{m.label}</div>
        <div style={{fontFamily:FB,fontSize:96,lineHeight:0.9,color:m.c}}>{m.val}</div>
       </div>
       <div style={{height:22,borderRadius:99,background:'rgba(255,255,255,0.15)',overflow:'hidden',marginTop:10}}>
        <div style={{height:'100%',width:`${Math.max(2,58*(1-drain))}%`,background:m.c,borderRadius:99}}/></div>
      </div>);})}
    </div>:null}
    {/* S4: export progress stuck / blocked */}
    {sentIdx===3?<>
     <div style={{position:'absolute',left:34,top:34,background:'rgba(20,10,40,0.94)',border:'3px solid #B388FF',color:'#FFF',fontWeight:900,fontSize:34,borderRadius:999,padding:'12px 32px',opacity:ease(sentT/0.35)}}>PRO TEMPLATE</div>
     <div style={{position:'absolute',right:34,top:34,background:'rgba(4,20,28,0.94)',border:'3px solid #00E5FF',color:'#FFF',fontWeight:900,fontSize:34,borderRadius:999,padding:'12px 32px',opacity:swapP}}>AI FEATURE ✦</div>
     <div style={{position:'absolute',left:70,width:816,bottom:150,borderRadius:26,background:'rgba(18,6,8,0.96)',border:'4px solid #FF5C5C',padding:'24px 32px',boxSizing:'border-box',transform:`translateX(${blockP>0&&blockP<1?Math.sin(t*46)*7:0}px)`}}>
      <div style={{display:'flex',justifyContent:'space-between',color:'#FFF',fontWeight:900,fontSize:32}}><span>Exporting…</span><span style={{color:'#FF5C5C'}}>{Math.round(62*ease(sentT/2.3))}% ⛔</span></div>
      <div style={{height:24,borderRadius:99,background:'rgba(255,255,255,0.16)',overflow:'hidden',marginTop:14}}><div style={{height:'100%',width:`${62*ease(sentT/2.3)}%`,background:'#FF5C5C',borderRadius:99}}/></div>
      <div style={{fontFamily:FB,fontSize:64,color:'#FF5C5C',marginTop:10,opacity:blockP}}>EXPORT RUK SAKTA HAI</div>
     </div>
    </>:null}
    {/* S5: Pro price paywall sheet */}
    {sentIdx===4?<div style={{position:'absolute',left:56,width:844,bottom:150,borderRadius:34,background:'rgba(18,14,4,0.97)',border:'4px solid #F5C518',padding:'32px 36px',boxSizing:'border-box',textAlign:'center',opacity:ease(sentT/0.4),transform:`translateY(${(1-ease(sentT/0.4))*180}px)`}}>
     <div style={{display:'flex',justifyContent:'center',alignItems:'center',gap:18}}>
      <div style={{width:76,height:76,borderRadius:20,overflow:'hidden',background:'#FFF'}}><Img src={staticFile('capcut/capcut_icon.png')} style={{width:'100%',height:'100%',objectFit:'cover'}}/></div>
      <div style={{fontFamily:FB,fontSize:84,color:'#FFF'}}>CAPCUT PRO</div>
     </div>
     <div style={{fontFamily:FB,fontSize:230,lineHeight:0.95,color:'#F5C518'}}>${price}</div>
     <div style={{fontWeight:900,fontSize:34,color:'#FFF',letterSpacing:2}}>AMERICA MEIN · HAR MAHINA</div>
    </div>:null}
    {/* S6: free vs pro toggle */}
    {sentIdx===5?<div style={{position:'absolute',left:56,width:844,bottom:150,borderRadius:34,background:'rgba(8,10,18,0.96)',border:'3px solid #2C3A55',padding:'30px 36px',boxSizing:'border-box',textAlign:'center'}}>
     <div style={{fontFamily:FB,fontSize:88,lineHeight:1,color:'#FFF'}}>TUM <span style={{color:'#3ED97E'}}>FREE</span> HO YA <span style={{color:'#F5C518'}}>PRO?</span></div>
     <div style={{display:'flex',gap:22,justifyContent:'center',marginTop:22}}>
      <div style={{background:'#3ED97E',color:'#04120A',fontWeight:900,fontSize:40,borderRadius:999,padding:'16px 56px',opacity:ease((sentT-0.85)/0.35),transform:`scale(${0.8+0.2*ease((sentT-0.85)/0.35)})`}}>FREE ✓</div>
      <div style={{background:'#F5C518',color:'#111',fontWeight:900,fontSize:40,borderRadius:999,padding:'16px 56px',opacity:ease((sentT-1.45)/0.35),transform:`scale(${0.8+0.2*ease((sentT-1.45)/0.35)})`}}>PRO 👑</div>
     </div>
     <div style={{color:'#9FD8FF',fontWeight:900,fontSize:32,marginTop:20,opacity:ease((sentT-2.0)/0.35)}}>COMMENT KARO ↓</div>
    </div>:null}
    <Captions/>
   </div>
   {/* tool dock — buttons pop in, active tool follows the VO subject */}
   <div style={{position:'absolute',left:36,top:1042,width:956,height:128,display:'flex',gap:14}}>
    {TOOLS.map((tool,i)=>{const p=ease((sentT-i*0.09)/0.32);const active=ACTIVE_TOOL[sentIdx]===i;return (
     <div key={tool.label} style={{flex:1,borderRadius:26,background:active?'#F5C518':'#1B1B26',border:`3px solid ${active?'#F5C518':'#2E2E3E'}`,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:4,opacity:p,transform:`translateY(${(1-p)*44}px) scale(${active?1.05:1})`,boxSizing:'border-box'}}>
      <div style={{fontSize:44,fontWeight:900,color:active?'#111':'#FFF',lineHeight:1}}>{tool.icon}</div>
      <div style={{fontSize:24,fontWeight:800,color:active?'#111':'#B9B9CC'}}>{tool.label}</div>
     </div>);})}
   </div>
   {/* timeline scrubber at the bottom: ruler + video/text/audio tracks + playhead */}
   <div style={{position:'absolute',left:0,top:1198,width:1028,height:606,background:'#101018',borderTop:'2px solid #262633',padding:'26px 36px 0',boxSizing:'border-box'}}>
    <div style={{display:'flex',justifyContent:'space-between',color:'#8E8EA3',fontWeight:800,fontSize:26,fontVariantNumeric:'tabular-nums'}}>
     <span>0:00</span><span>0:06</span><span>0:12</span><span>0:18</span><span>0:24</span>
    </div>
    <div style={{position:'relative',height:26,marginTop:8}}>
     {Array.from({length:49}).map((_,i)=><div key={i} style={{position:'absolute',left:60+i*18.5,top:i%4===0?0:10,width:3,height:i%4===0?24:14,background:'#3D3D52',borderRadius:99}}/>)}
    </div>
    {/* video track: one clip per sentence, trim handle animates on scene change */}
    <div style={{display:'flex',gap:8,marginTop:16,height:196}}>
     {CLIPS.map((c,i)=>{const active=sentIdx===i;return (
      <div key={c.label} style={{flex:[4.24,3.41,5.82,3.72,3.68,2.98][i],borderRadius:18,overflow:'hidden',position:'relative',border:`4px solid ${active?c.c:'#2A2A38'}`,opacity:sentIdx>=i?1:0.5,boxSizing:'border-box',background:'#000'}}>
       <Img src={staticFile(c.img)} style={{width:'100%',height:'100%',objectFit:'cover',objectPosition:'center 25%'}}/>
       <div style={{position:'absolute',left:0,right:0,bottom:0,background:'rgba(0,0,0,0.78)',color:'#FFF',fontWeight:900,fontSize:21,textAlign:'center',padding:'6px 2px',whiteSpace:'nowrap',overflow:'hidden'}}>{c.label}</div>
       {active?<><div style={{position:'absolute',left:0,top:0,width:16,height:'100%',background:c.c,borderRadius:8}}/>
       <div style={{position:'absolute',right:0,top:0,width:16,height:'100%',background:c.c,borderRadius:8,transform:`translateX(${-26*(1-trimP)}px)`}}/></>:null}
      </div>);})}
    </div>
    {/* text track */}
    <div style={{display:'flex',gap:8,marginTop:14,height:64}}>
     {CLIPS.map((c,i)=><div key={i} style={{flex:[4.24,3.41,5.82,3.72,3.68,2.98][i],borderRadius:14,background:sentIdx===i?c.c:'#23232F',color:sentIdx===i?'#0B0B10':'#77778E',fontWeight:900,fontSize:22,display:'flex',alignItems:'center',justifyContent:'center',overflow:'hidden',whiteSpace:'nowrap'}}>{['T EXPORT?','T EDITOR','T 0 CR','T BLOCK','T $19.99','T FREE?'][i]}</div>)}
    </div>
    {/* audio track bars (editor audio lane, not a waveform strip skeleton) */}
    <div style={{marginTop:14,height:92,borderRadius:16,background:'#17171F',border:'2px solid #262633',display:'flex',alignItems:'center',gap:6,padding:'0 18px',boxSizing:'border-box',overflow:'hidden'}}>
     {Array.from({length:64}).map((_,i)=><div key={i} style={{flex:1,height:16+Math.abs(Math.sin(i*0.9+t*2.2))*58,borderRadius:99,background:i/64<t/TOTAL?'#00E5FF':'#33334A'}}/>)}
    </div>
    {/* playhead scrubbing across the whole timeline */}
    <div style={{position:'absolute',left:playX,top:64,width:5,height:500,background:'#FFF',borderRadius:99,boxShadow:'0 0 18px rgba(255,255,255,0.8)',zIndex:15}}>
     <div style={{position:'absolute',left:-15,top:-6,width:35,height:35,borderRadius:10,background:'#FFF',transform:'rotate(45deg)'}}/>
    </div>
    <div style={{width:220,height:9,borderRadius:99,background:'#3D3D52',margin:'30px auto 0'}}/>
   </div>
  </div>
 </AbsoluteFill>;
};
