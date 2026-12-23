import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {WORDS, SENT_START, SENT_DUR, type Word} from './words';
import '../../fonts';
const FF = 'Inter, sans-serif';
const FB = '"Bebas Neue", sans-serif';
const SAFE = 56;
const W = 1080 - SAFE * 2;
const cl = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => 1 - Math.pow(1 - cl(v), 3);
const pop = (v: number) => { const p = cl(v); return Math.max(0.01, 1 + 2.2 * Math.pow(p - 1, 3) + 1.2 * Math.pow(p - 1, 2)); };

const KEY = new Set(['copyright','claim','strike','block','track','monetize','channel','ninety','teen','strikes','termination','comment']);
const Caption: React.FC = () => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const t = f / fps;
  const s = WORDS.reduce<number>((a, w) => (t >= w.start - 0.1 && t <= w.end + 0.4 ? w.sent : a), 0);
  if (!s) return null;
  const ws = WORDS.filter((w) => w.sent === s);
  let cur = ws.findIndex((w) => t >= w.start && t < w.end);
  if (cur < 0) cur = Math.max(0, ws.filter((w) => t >= w.end).length - 1);
  const chunk = Math.floor(cur / 3) * 3;
  const show = ws.slice(chunk, chunk + 3);
  return (
    <div style={{position:'absolute',left:SAFE,width:W,bottom:52,display:'flex',justifyContent:'center',zIndex:90}}>
      <div style={{background:'rgba(8,8,14,.95)',borderRadius:999,padding:'15px 30px',fontSize:45,fontWeight:600,fontFamily:FF,color:'#fff',whiteSpace:'nowrap',boxShadow:'0 16px 40px rgba(0,0,0,.4)'}}>
        {show.map((w: Word, i: number) => {
          const gi = chunk + i; const is = gi === cur; const sp = t >= w.start;
          const k = KEY.has(w.w.toLowerCase().replace(/[?,.]/g, ''));
          return <span key={i} style={is ? {background:'#fff',color:'#0B0F19',fontWeight:800,borderRadius:10,padding:'3px 10px',margin:'0 3px'} : {color:k && sp ? '#FFD60A' : sp ? '#fff' : 'rgba(255,255,255,.42)',fontWeight:k && sp ? 800 : 600,margin:'0 3px'}}>{w.w}</span>;
        })}
      </div>
    </div>
  );
};

const BG = [
  'linear-gradient(170deg,#0B1026,#1E3A8A 58%,#7C2D12)',
  'linear-gradient(170deg,#082F49,#0369A1 58%,#14532D)',
  'linear-gradient(170deg,#111827,#7C2D12 58%,#3B0764)',
  'linear-gradient(170deg,#1F0A0A,#7F1D1D 58%,#111827)',
  'linear-gradient(170deg,#0B1026,#7F1D1D 62%,#000000)',
  'linear-gradient(170deg,#052E16,#0E7490 58%,#1D4ED8)',
];
const HEAD: [string, string][] = [
  ['CLAIM AUR STRIKE', 'EK CHEEZ NAHI!'],
  ['CLAIM = EK VIDEO', 'CHANNEL MEHFOOZ'],
  ['CLAIM SE KYA HOTA HAI?', 'TEEN CHEEZEIN'],
  ['STRIKE = POORA CHANNEL', 'KHATRA!'],
  ['90 DIN MEIN', 'TEEN STRIKES'],
  ['TUMHEIN KABHI MILA?', 'COMMENT KARO'],
];

const Building: React.FC<{lt:number; mode:'normal'|'claim'|'strike'|'danger'; top?:number}> = ({lt, mode, top = 520}) => {
  const f = useCurrentFrame();
  const danger = mode === 'danger';
  const shake = danger ? Math.sin(f / 2) * 4 : 0;
  return (
    <div style={{position:'absolute',left:230 + shake,top,width:620,height:920,transform:`translateY(${(1 - ease(lt * 2)) * 90}px)`,opacity:ease(lt * 2.5)}}>
      {/* antenna */}
      <div style={{position:'absolute',left:304,top:-86,width:12,height:86,background:'#E5E7EB',borderRadius:6}} />
      <div style={{position:'absolute',left:292,top:-112,width:36,height:36,borderRadius:18,background: danger || mode === 'strike' ? '#EF4444' : '#FFD60A',boxShadow:'0 0 34px rgba(255,214,10,.8)',opacity:0.65 + 0.35 * Math.sin(f / 6)}} />
      {/* roof sign */}
      <div style={{position:'absolute',left:110,top:-8,width:400,textAlign:'center',background:'#fff',color:'#B91C1C',borderRadius:20,padding:'10px 0',fontFamily:FB,fontSize:52,letterSpacing:2,boxShadow:'0 14px 34px rgba(0,0,0,.4)',zIndex:3}}>▶ CHANNEL</div>
      {/* body */}
      <div style={{position:'absolute',left:0,top:64,width:620,height:856,background: danger ? 'linear-gradient(180deg,#374151,#111827)' : 'linear-gradient(180deg,#334155,#1E293B)',borderRadius:'36px 36px 0 0',boxShadow:'0 40px 90px rgba(0,0,0,.55)',padding:'86px 52px 40px',boxSizing:'border-box'}}>
        <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:26}}>
          {Array.from({length:24}).map((_, i) => {
            const isClaimWin = mode === 'claim' && i === 5;
            const red = (mode === 'strike' && lt > 1.75) || danger;
            const lit = Math.sin(f / 14 + i * 1.7) > -0.25;
            return (
              <div key={i} style={{
                height:92,borderRadius:16,display:'flex',alignItems:'center',justifyContent:'center',
                fontSize:44,color:'#111827',fontWeight:900,
                background: isClaimWin ? '#FFD60A' : red ? (lit ? '#EF4444' : '#991B1B') : lit ? '#BAE6FD' : '#64748B',
                border: isClaimWin ? '7px solid #fff' : '4px solid rgba(255,255,255,.25)',
                boxSizing:'border-box',
                transform: isClaimWin ? `scale(${1 + Math.sin(f / 7) * 0.06})` : 'none',
                boxShadow: isClaimWin ? '0 0 44px rgba(255,214,10,.9)' : 'none',
              }}>{isClaimWin ? '▶' : ''}</div>
            );
          })}
        </div>
        {/* door */}
        <div style={{margin:'34px auto 0',width:150,height:120,background: danger ? '#000' : '#0F172A',borderRadius:'70px 70px 0 0',border:'5px solid rgba(255,255,255,.3)',boxSizing:'border-box'}} />
      </div>
    </div>
  );
};

const Tag: React.FC<{label:string;color:string;left:number;top:number;rot:number;lt:number;delay:number;size?:number}> =
({label,color,left,top,rot,lt,delay,size = 74}) => (
  <div style={{position:'absolute',left,top,zIndex:20,background:color,color:'#fff',fontFamily:FB,fontSize:size,letterSpacing:2,
    padding:'12px 34px',borderRadius:22,border:'7px solid #fff',boxShadow:'0 22px 50px rgba(0,0,0,.45)',
    transform:`rotate(${rot}deg) scale(${pop((lt - delay) * 2.6)})`,opacity:cl((lt - delay) * 3)}}>{label}</div>
);

export const CopyrightClaimStrike: React.FC = () => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const t = f / fps;
  let scene = 0; SENT_START.forEach((s, i) => { if (t >= s - 0.05) scene = i; });
  const lt = t - SENT_START[scene];
  void SENT_DUR;
  return (
    <AbsoluteFill style={{background:BG[scene],overflow:'hidden',fontFamily:FF}}>
      {Array.from({length:34}).map((_, i) => (
        <div key={i} style={{position:'absolute',left:(i * 173) % 1080,top:((i * 241 + f * 2) % 1920),width:9,height:9,borderRadius:5,background:'rgba(255,255,255,.4)',opacity:0.3 + 0.35 * Math.sin(f / 16 + i)}} />
      ))}
      {/* skyline silhouettes */}
      <div style={{position:'absolute',left:36,bottom:300,width:150,height:520,background:'rgba(0,0,0,.35)',borderRadius:'24px 24px 0 0'}} />
      <div style={{position:'absolute',right:36,bottom:300,width:150,height:640,background:'rgba(0,0,0,.35)',borderRadius:'24px 24px 0 0'}} />
      {/* ground */}
      <div style={{position:'absolute',left:0,right:0,bottom:250,height:26,background:'rgba(255,255,255,.22)'}} />

      <div style={{position:'absolute',top:58,left:SAFE,width:W,textAlign:'center',zIndex:5}}>
        <div style={{display:'inline-block',background:'#fff',color:'#B91C1C',borderRadius:999,padding:'8px 28px',fontWeight:900,fontSize:30,letterSpacing:2,transform:`scale(${pop(lt * 2.2)})`}}>⚖️ COPYRIGHT</div>
        <div style={{marginTop:22,fontFamily:FB,fontSize:96,lineHeight:0.95,color:'#fff',textShadow:'0 10px 30px rgba(0,0,0,.45)',transform:`translateY(${(1 - ease(lt * 2)) * 50}px)`,opacity:ease(lt * 2.5)}}>{HEAD[scene][0]}</div>
        <div style={{fontFamily:FB,fontSize:86,lineHeight:0.95,color:'#FFD60A',textShadow:'0 10px 30px rgba(0,0,0,.45)',transform:`translateY(${(1 - ease(lt * 2 - 0.25)) * 50}px)`,opacity:ease(lt * 2.5 - 0.3)}}>{HEAD[scene][1]}</div>
      </div>

      {scene === 0 && <>
        <Building lt={lt} mode="normal" top={620} />
        <Tag label="CLAIM" color="#D97706" left={86} top={470} rot={-7} lt={lt} delay={0.15} />
        <Tag label="STRIKE" color="#DC2626" left={640} top={470} rot={7} lt={lt} delay={0.75} />
        <div style={{position:'absolute',left:460,top:452,width:160,height:160,borderRadius:80,background:'#fff',color:'#111827',fontFamily:FB,fontSize:110,display:'flex',alignItems:'center',justifyContent:'center',zIndex:25,boxShadow:'0 24px 55px rgba(0,0,0,.5)',transform:`scale(${pop((lt - 1.35) * 2.6)}) rotate(${lt > 2.45 ? Math.sin(f / 3) * 5 : 0}deg)`,opacity:cl((lt - 1.35) * 3)}}>≠</div>
      </>}

      {scene === 1 && <>
        <Building lt={lt} mode="claim" top={560} />
        <Tag label="CLAIM" color="#D97706" left={610} top={760} rot={8} lt={lt} delay={1.55} size={62} />
        <div style={{position:'absolute',left:390,top:1460,width:300,textAlign:'center',background:'#16A34A',color:'#fff',borderRadius:999,padding:'16px 0',fontWeight:900,fontSize:42,zIndex:20,transform:`scale(${pop((lt - 2.35) * 2.6)})`,opacity:cl((lt - 2.35) * 3),boxShadow:'0 20px 45px rgba(0,0,0,.4)'}}>🛡️ SAFE</div>
      </>}

      {scene === 2 && <>
        <div style={{position:'absolute',left:130,top:540,width:820,height:470,background:'#0F172A',borderRadius:40,padding:24,boxSizing:'border-box',boxShadow:'0 36px 85px rgba(0,0,0,.55)',transform:`scaleX(${0.25 + 0.75 * ease(lt * 2.2)}) scale(${pop(lt * 1.8)})`}}>
          <div style={{height:'100%',borderRadius:26,background:'linear-gradient(140deg,#7C2D12,#D97706)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:8}}>
            <div style={{width:150,height:150,borderRadius:75,background:'#fff',color:'#B91C1C',fontSize:74,display:'flex',alignItems:'center',justifyContent:'center',paddingLeft:12,boxSizing:'border-box',transform:`scale(${1 + Math.sin(f / 8) * 0.05})`}}>▶</div>
            <div style={{fontFamily:FB,fontSize:64,color:'#fff',letterSpacing:2}}>EK VIDEO</div>
          </div>
        </div>
        <div style={{position:'absolute',left:SAFE,width:W,top:1070,display:'flex',flexDirection:'column',gap:26}}>
          {[['🚫 BLOCK','#DC2626',1.1],['👁️ TRACK','#0369A1',2.0],['💰 OWNER MONETIZE','#16A34A',2.95]].map((c, i) => (
            <div key={i} style={{background:'#fff',borderRadius:999,padding:'24px 42px',display:'flex',alignItems:'center',transform:`translateX(${(1 - ease(lt * 2.2 - (c[2] as number) * 1.4)) * (i % 2 ? 520 : -520)}px)`,opacity:ease(lt * 2.2 - (c[2] as number) * 1.4),boxShadow:'0 24px 50px rgba(0,0,0,.35)'}}>
              <span style={{fontFamily:FB,fontSize:66,color:c[1] as string}}>{c[0] as string}</span><span style={{marginLeft:'auto',fontSize:56}}>{['⛔','👀','💸'][i]}</span>
            </div>
          ))}
        </div>
      </>}

      {scene === 3 && <>
        <Building lt={lt} mode="strike" top={560} />
        <div style={{position:'absolute',left:215,top:920,width:650,textAlign:'center',zIndex:20,border:'12px solid #EF4444',color:'#EF4444',background:'rgba(255,255,255,.94)',borderRadius:26,padding:'18px 0',fontFamily:FB,fontSize:118,letterSpacing:4,transform:`rotate(-11deg) scale(${pop((lt - 0.9) * 2.8)})`,opacity:cl((lt - 0.9) * 3.5),boxShadow:'0 28px 65px rgba(0,0,0,.5)'}}>STRIKE</div>
      </>}

      {scene === 4 && <>
        <Building lt={lt} mode={lt > 4.75 ? 'danger' : 'strike'} top={600} />
        <div style={{position:'absolute',left:340,top:452,width:400,textAlign:'center',zIndex:20,background:'#fff',color:'#111827',borderRadius:26,padding:'16px 0',fontFamily:FB,fontSize:74,boxShadow:'0 22px 50px rgba(0,0,0,.45)',transform:`scale(${pop((lt - 0.2) * 2.6)})`,opacity:cl((lt - 0.2) * 3)}}>📅 90 DIN</div>
        {[['1',300,760,1.4],['2',640,980,2.6],['3',330,1200,3.8]].map((c, i) => (
          <div key={i} style={{position:'absolute',left:c[1] as number,top:c[2] as number,width:170,height:170,borderRadius:85,zIndex:22,border:'11px solid #EF4444',color:'#EF4444',background:'rgba(255,255,255,.94)',fontFamily:FB,fontSize:104,display:'flex',alignItems:'center',justifyContent:'center',transform:`rotate(${-12 + i * 10}deg) scale(${pop((lt - (c[3] as number)) * 2.8)})`,opacity:cl((lt - (c[3] as number)) * 3.5),boxShadow:'0 24px 55px rgba(0,0,0,.5)'}}>{c[0] as string}</div>
        ))}
        {lt > 4.75 && <div style={{position:'absolute',left:190,top:1410,width:700,textAlign:'center',zIndex:26,background:'#DC2626',color:'#fff',borderRadius:26,padding:'18px 0',fontFamily:FB,fontSize:88,letterSpacing:2,transform:`scale(${pop((lt - 4.75) * 2.8)})`,boxShadow:'0 28px 65px rgba(0,0,0,.55)'}}>❌ CHANNEL BAND?</div>}
      </>}

      {scene === 5 && <>
        <div style={{position:'absolute',left:SAFE,width:W,top:620,display:'flex',gap:36}}>
          {[['🟨','CLAIM','#D97706','EK VIDEO',0.9],['🟥','STRIKE','#DC2626','POORA CHANNEL',1.55]].map((c, i) => (
            <div key={i} style={{flex:1,background:'#fff',borderRadius:36,padding:'72px 16px',textAlign:'center',transform:`translateY(${(1 - ease(lt * 2 - (c[4] as number))) * 160}px) scale(${pop(lt * 1.8 - (c[4] as number) * 0.8)})`,opacity:ease(lt * 2 - (c[4] as number)),boxShadow:'0 30px 65px rgba(0,0,0,.42)'}}>
              <div style={{fontSize:120}}>{c[0] as string}</div>
              <div style={{fontFamily:FB,fontSize:80,color:c[2] as string}}>{c[1] as string}</div>
              <div style={{fontWeight:900,fontSize:36,color:'#555'}}>{c[3] as string}</div>
            </div>
          ))}
        </div>
        <div style={{position:'absolute',left:240,top:1330,width:600,textAlign:'center',zIndex:20,background:'#fff',color:'#111827',borderRadius:999,padding:'26px 0',fontFamily:FB,fontSize:76,transform:`translateY(${Math.sin(f / 7) * 12}px) scale(${pop((lt - 2.45) * 2.6)})`,opacity:cl((lt - 2.45) * 3),boxShadow:'0 26px 60px rgba(0,0,0,.45)'}}>💬 COMMENT KARO</div>
        <div style={{position:'absolute',left:820,top:1270,fontSize:96,zIndex:21,transform:`rotate(${Math.sin(f / 5) * 14}deg) scale(${pop((lt - 3.25) * 2.8)})`,opacity:cl((lt - 3.25) * 3)}}>🔔</div>
      </>}

      <Caption />
    </AbsoluteFill>
  );
};
