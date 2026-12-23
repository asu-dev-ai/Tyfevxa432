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

/* LiveWire Short — EN + Hinglish, same visuals. Adapted from fable5-short
 * reference pattern. Backgrounds React code only, electric-motorcycle themed
 * (orange/black, road stripes, lightning bolts), scene-matched. Captions
 * 2-3 words, white badge, yellow keywords. Data zone y<=1560. */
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
const ORANGE = '#FF7A1A'; const ORANGE_SOFT = '#FFB37A';

type Ctx = {words: Word[]; ss: (n: number) => number; se: (n: number) => number; last: number};
const makeCtx = (words: Word[]): Ctx => ({
  words,
  ss: (n) => words.find((w) => w.sent === n)?.start ?? 0,
  se: (n) => [...words].reverse().find((w) => w.sent === n)?.end ?? 0,
  last: words.length ? words[words.length - 1].end : 65,
});
const Push: React.FC<{dur: number; amt?: number; children: React.ReactNode}> = ({dur, amt = 0.04, children}) => {
  const {t} = useT(); const s = 1 + prog(t, 0, dur) * amt;
  return <div style={{position: 'absolute', inset: 0, transform: `scale(${s})`}}>{children}</div>;
};
/* React-code road stripes + lightning bolt decor (topic-matched background layer) */
const Road: React.FC<{color?: string}> = ({color = 'rgba(255,122,26,0.16)'}) => {
  const {t} = useT(); const off = (t * 260) % 240;
  return <div style={{position: 'absolute', left: 0, right: 0, bottom: 210, height: 120, overflow: 'hidden', opacity: 0.9}}>
    {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{position: 'absolute', left: i * 240 - off, top: 46, width: 150, height: 26, background: color, borderRadius: 13, transform: 'skewX(-24deg)'}} />)}
  </div>;
};
const Bolt: React.FC<{left: number; top: number; size?: number; color?: string; opacity?: number}> = ({left, top, size = 150, color = ORANGE, opacity = 0.2}) => {
  const {t} = useT(); const pulse = 0.75 + 0.25 * Math.sin(t * 3.1 + left);
  return <div style={{position: 'absolute', left, top, width: size * 0.55, height: size, background: color, opacity: opacity * pulse,
    clipPath: 'polygon(58% 0, 100% 0, 62% 42%, 92% 42%, 30% 100%, 42% 55%, 8% 55%)'}} />;
};
const Kicker: React.FC<{children: React.ReactNode; color?: string}> = ({children, color = ORANGE}) => (
  <div style={{display: 'inline-block', background: FX.panel, border: `2px solid ${color}`, color: FX.ink, fontFamily: FF, fontWeight: 800, fontSize: 29, letterSpacing: 3, padding: '11px 24px', borderRadius: 999}}>{children}</div>
);
const Chip: React.FC<{children: React.ReactNode; gold?: boolean; red?: boolean; green?: boolean; orange?: boolean}> = ({children, gold, red, green, orange}) => (
  <div style={{display: 'inline-block', background: 'rgba(5,8,15,0.85)', border: `2px solid ${red ? FX.red : gold ? FX.gold : green ? FX.money : orange ? ORANGE : FX.panelEdge}`, borderRadius: 999, padding: '12px 26px', fontFamily: FF, fontWeight: 800, fontSize: 28, letterSpacing: 2, color: red ? FX.redSoft : gold ? FX.gold : green ? FX.money : orange ? ORANGE_SOFT : FX.ink, whiteSpace: 'nowrap'}}>{children}</div>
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
    <span style={{fontFamily: FB, fontSize: size, color, lineHeight: 1, fontVariantNumeric: 'tabular-nums', textShadow: '0 0 44px rgba(255,122,26,0.3)'}}>
      <Counter bare from={from} to={to} startSec={at} durSec={dur} format={(v) => dec ? v.toFixed(dec) : fmtInt(v)} prefix={prefix} suffix={suffix} />
    </span></div>;
};
const Head: React.FC<{text: string; color?: string}> = ({text, color}) => {
  const {f, fps} = useT();
  return <div style={{position: 'absolute', top: 205, width: '100%', textAlign: 'center', ...rise(f, fps, 0.05)}}><Kicker color={color}>{text}</Kicker></div>;
};
const BottomBar: React.FC<{left: string; right: string; color?: string; at?: number}> = ({left, right, color = ORANGE, at = 0.6}) => {
  const {f, fps} = useT();
  return <div style={{position: 'absolute', left: 90, top: 1495, width: 900, background: 'rgba(5,8,15,0.85)', border: `2px solid ${color}`, borderRadius: 18, padding: '22px 30px', boxSizing: 'border-box', display: 'flex', justifyContent: 'space-between', alignItems: 'center', ...rise(f, fps, at, 36)}}>
    <span style={{fontFamily: FF, fontWeight: 900, fontSize: 29, letterSpacing: 2, color}}>{left}</span>
    <span style={{fontFamily: FF, fontWeight: 800, fontSize: 25, letterSpacing: 2, color: FX.dim}}>{right}</span></div>;
};
const KEYWORDS = new Set(['harley-davidson','hundred','thousand','electric','fifty-three','bankruptcy','livewire','spinoff','spac','billion','reality','sixty','twelve','losing','seventy-five','cash','eighty-two','forty','eighty-nine','funding','december','chapter','eleven','bidder','twenty-five','debt','parent','loan','future','expensive','experiment','subscribe','documentary','lakh','tirpan','bankruptcy','saat','haqeeqat','saath','barah','pachhattar','bayasi','chaalees','unnaasi','bidder','pachchees','qarz','dhaai','mehenga','experiment']);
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
        const key = KEYWORDS.has(w.w.toLowerCase().replace(/[.,:;?]/g, ''));
        return <span key={i} style={isCur ? {background: '#FFF', color: '#0B0F19', fontWeight: 800, borderRadius: 10, padding: '4px 12px', margin: '0 4px'} : {color: key && spoken ? FX.gold : spoken ? FX.ink : 'rgba(244,241,232,0.4)', fontWeight: key && spoken ? 800 : 600, margin: '0 4px'}}>{w.w}</span>; })}
    </div></div>;
};
const useLoc = (ctx: Ctx, sent: number) => { const {f, fps, t} = useT(); const start = ctx.ss(sent); return {f, fps, t, loc: (g: number) => Math.max(0, g - start), start}; };

const Sc01: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 1);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#2A1404 0%,#1A0C02 55%,#0A0502 100%)', overflow: 'hidden'}}><Push dur={ctx.se(2) - ctx.ss(1)}>
    <Dots /><Orb size={620} color="rgba(255,122,26,0.45)" drift={{x: 34, y: 22, durSec: 9}} style={{top: -190, right: -170}} opacity={0.22} />
    <Bolt left={70} top={300} size={210} /><Bolt left={920} top={980} size={170} opacity={0.14} /><Road />
    <Head text="100,000 ELECTRIC BIKES?" color={ORANGE} />
    <div style={{position: 'absolute', left: 90, top: 320, transform: `translateX(${(1 - spring(f, fps, 0.15, 0.5)) * -110}px) rotate(-1.5deg)`, opacity: spring(f, fps, 0.15, 0.5)}}>
      <ImgCard src="livewire/livewire_bike.webp" w={900} h={500} label="LIVEWIRE" sub="ELECTRIC" border={ORANGE} /></div>
    <div style={{position: 'absolute', top: 855, width: '100%'}}><BigCounter to={100000} at={loc(ctx.ss(1)) + 1.6} prefix="" suffix="" color={ORANGE_SOFT} size={170} /></div>
    <div style={{position: 'absolute', top: 1045, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(1)) + 3.2)}}><Chip orange>PLANNED — THIS YEAR</Chip></div>
    <div style={{position: 'absolute', top: 1145, width: '100%'}}><BigCounter to={653} at={loc(ctx.ss(2)) + 0.9} prefix="" suffix=" SOLD" color={FX.redSoft} size={150} /></div>
    <div style={{position: 'absolute', top: 1335, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(ctx.ss(2)) + 2.0)}}><StampTxt size={46}>LAST YEAR — ONLY 653</StampTxt></div>
    <BottomBar left="PLAN 100,000" right="SOLD 653" color={ORANGE} at={1.0} />
  </Push></AbsoluteFill>;
};
const Sc02: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 3);
  const landAt = loc(ctx.ss(3)) + 1.4;
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#2A0608 0%,#1A0406 55%,#0A0203 100%)', overflow: 'hidden'}}><Push dur={ctx.se(4) - ctx.ss(3)}>
    <Dots /><Orb size={600} color="rgba(229,72,77,0.4)" drift={{x: -30, y: 26, durSec: 10}} style={{top: -180, left: -160}} opacity={0.2} />
    <Bolt left={930} top={320} size={190} color={FX.red} opacity={0.16} /><Road color="rgba(229,72,77,0.16)" />
    <Head text="THIS WEEK — BANKRUPTCY" color={FX.red} />
    <div style={{position: 'absolute', left: 90, top: 320, transform: `translateY(${(1 - spring(f, fps, 0.2, 0.5)) * 80}px) rotate(1.5deg)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="livewire/empty_showroom.webp" w={900} h={500} label="THE SHOWROOM" sub="EMPTY" border={FX.red} /></div>
    <SharedStamp text="BANKRUPT" fallStartFrame={Math.max(0, Math.round(landAt * fps) - 8)} landFrame={Math.round(landAt * fps)} top={855} width={720} fontSize={92} color={FX.red} restRotation={-6} />
    <div style={{position: 'absolute', top: 1025, width: '100%', textAlign: 'center', padding: '0 30px', boxSizing: 'border-box'}}>
      <KineticType words={[{text: 'THIS', color: '#FFF'}, {text: 'IS', color: '#FFF'}, {text: 'LIVEWIRE', color: ORANGE}]} startSec={loc(ctx.ss(4)) + 0.2} staggerSec={0.3} risePx={38} fontSize={110} letterSpacing={2} style={{fontFamily: FB, lineHeight: 1.05}} /></div>
    <div style={{position: 'absolute', top: 1175, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(4)) + 1.2)}}><Chip orange>HARLEY'S SPINOFF</Chip></div>
      <div style={{...pop(f, fps, loc(ctx.ss(4)) + 1.8)}}><Chip>ELECTRIC ONLY</Chip></div></div>
    <div style={{position: 'absolute', top: 1300, width: '100%', display: 'flex', justifyContent: 'center', ...rise(f, fps, loc(ctx.ss(4)) + 2.3, 26)}}><Chip red>CHAPTER 11 — DEC 9</Chip></div>
    <BottomBar left="FILED THIS WEEK" right="LIVEWIRE" color={FX.red} at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc03: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 5);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#33240A 0%,#241806 55%,#120B02 100%)', overflow: 'hidden'}}><Push dur={ctx.se(5) - ctx.ss(5)}>
    <Dots /><Orb size={600} color="rgba(245,197,24,0.4)" drift={{x: 28, y: 20, durSec: 9}} style={{top: -180, right: -160}} opacity={0.2} />
    <Bolt left={60} top={1050} size={180} color={FX.gold} opacity={0.16} /><Road color="rgba(245,197,24,0.15)" />
    <Head text="2021 — THE SPAC DEAL" color={FX.gold} />
    <div style={{position: 'absolute', left: 60, top: 320, transform: `translateX(${(1 - spring(f, fps, 0.2, 0.5)) * -110}px) rotate(-2deg)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="livewire/harley_cruiser.webp" w={460} h={440} label="HARLEY" sub="THE PARENT" border={FX.gold} /></div>
    <div style={{position: 'absolute', left: 560, top: 320, transform: `translateX(${(1 - spring(f, fps, 0.5, 0.5)) * 110}px) rotate(2deg)`, opacity: spring(f, fps, 0.5, 0.5)}}>
      <ImgCard src="livewire/livewire_bike.webp" w={460} h={440} label="LIVEWIRE" sub="THE SPINOFF" border={ORANGE} /></div>
    <div style={{position: 'absolute', top: 800, width: '100%'}}><BigCounter to={1.77} dec={2} at={loc(ctx.ss(5)) + 2.4} prefix="$" suffix="B" color={FX.gold} size={200} /></div>
    <div style={{position: 'absolute', top: 1035, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(5)) + 3.8)}}><Chip gold>VALUED AT $1.77 BILLION</Chip></div>
    <div style={{position: 'absolute', left: 90, top: 1130, width: 900, height: 290, background: 'rgba(5,8,15,0.85)', border: `3px solid ${FX.gold}`, borderRadius: 22, overflow: 'hidden', ...pop(f, fps, loc(ctx.ss(5)) + 4.6)}}>
      <span style={{position: 'absolute', left: 22, top: 24, fontFamily: FF, fontWeight: 900, fontSize: 27, letterSpacing: 2, color: FX.gold}}>THE PLAN — 100,000+ BIKES BY 2026</span>
      <ChartLine d="M70 230 L330 175 L580 110 L830 50" width={900} height={290} drawStartSec={loc(ctx.ss(5)) + 5.0} drawDurSec={1.6} stroke={FX.gold} strokeWidth={11} dotColor={ORANGE} dotRadius={15} dotPulse fillD="M70 230 L330 175 L580 110 L830 50 L830 290 L70 290 Z" fillColor={FX.gold} fillMaxOpacity={0.16} style={{position: 'absolute', left: 0, top: 0}} />
    </div>
    <BottomBar left="SPAC 2021" right="$1.77B" color={FX.gold} at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc04: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 6);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#23272E 0%,#191C21 55%,#101216 100%)', overflow: 'hidden'}}><Push dur={ctx.se(7) - ctx.ss(6)} amt={0.03}>
    <Dots /><Bolt left={920} top={330} size={180} color="#9AA3B2" opacity={0.14} /><Road color="rgba(154,163,178,0.16)" />
    <Head text="REALITY WAS DIFFERENT" color="#9AA3B2" />
    <div style={{position: 'absolute', left: 90, top: 320, transform: `translateY(${(1 - spring(f, fps, 0.2, 0.5)) * -160}px)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="livewire/empty_showroom.webp" w={900} h={500} label="ONE BIKE" sub="NO BUYERS" border="#9AA3B2" /></div>
    <div style={{position: 'absolute', top: 855, width: '100%', textAlign: 'center', padding: '0 30px', boxSizing: 'border-box'}}>
      <KineticType words={[{text: 'REALITY', color: '#FFF'}, {text: 'BIT', color: FX.redSoft}, {text: 'HARD', color: FX.gold}]} startSec={loc(ctx.ss(6)) + 0.3} staggerSec={0.32} risePx={38} fontSize={108} letterSpacing={2} style={{fontFamily: FB, lineHeight: 1.05}} /></div>
    <div style={{position: 'absolute', top: 1015, width: '100%'}}><BigCounter to={660} at={loc(ctx.ss(7)) + 0.5} prefix="" suffix=" BIKES" color={FX.redSoft} size={160} /></div>
    <div style={{position: 'absolute', top: 1215, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(7)) + 1.6)}}><Chip red>2023 — WHOLE YEAR</Chip></div>
      <div style={{...pop(f, fps, loc(ctx.ss(7)) + 2.2)}}><Chip>VS 100,000 PLAN</Chip></div></div>
    <BottomBar left="2023 SALES" right="660 BIKES" color="#9AA3B2" at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc05: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 8);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#1A0608 0%,#2A0A0C 55%,#0A0505 100%)', overflow: 'hidden'}}><Push dur={ctx.se(9) - ctx.ss(8)}>
    <Dots /><Orb size={600} color="rgba(229,72,77,0.4)" drift={{x: 28, y: 20, durSec: 9}} style={{top: -180, right: -160}} opacity={0.2} />
    <Bolt left={70} top={340} size={180} color={FX.red} opacity={0.15} /><Road color="rgba(229,72,77,0.15)" />
    <Head text="SALES NEVER CAME" color={FX.red} />
    <div style={{position: 'absolute', top: 330, width: '100%', display: 'flex', justifyContent: 'center', gap: 28}}>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', ...pop(f, fps, loc(ctx.ss(8)) + 0.4)}}>
        <span style={{fontFamily: FB, fontSize: 150, color: FX.redSoft, lineHeight: 1}}>612</span>
        <span style={{fontFamily: FF, fontWeight: 800, fontSize: 27, letterSpacing: 3, color: FX.dim}}>2024</span></div>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', ...pop(f, fps, loc(ctx.ss(9)) + 0.4)}}>
        <span style={{fontFamily: FB, fontSize: 150, color: ORANGE_SOFT, lineHeight: 1}}>653</span>
        <span style={{fontFamily: FF, fontWeight: 800, fontSize: 27, letterSpacing: 3, color: FX.dim}}>2025</span></div>
    </div>
    <div style={{position: 'absolute', left: 90, top: 600, width: 900, height: 320, background: 'rgba(5,8,15,0.85)', border: `3px solid ${FX.red}`, borderRadius: 22, overflow: 'hidden', ...pop(f, fps, loc(ctx.ss(8)) + 1.0)}}>
      <span style={{position: 'absolute', left: 22, top: 24, fontFamily: FF, fontWeight: 900, fontSize: 27, letterSpacing: 2, color: FX.redSoft}}>PLAN 100,000 vs REALITY — FLATLINE</span>
      <ChartLine d="M70 70 L330 240 L580 255 L830 248" width={900} height={320} drawStartSec={loc(ctx.ss(8)) + 1.3} drawDurSec={1.6} stroke={FX.red} strokeWidth={11} dotColor={FX.gold} dotRadius={15} dotPulse fillD="M70 70 L330 240 L580 255 L830 248 L830 320 L70 320 Z" fillColor={FX.red} fillMaxOpacity={0.16} style={{position: 'absolute', left: 0, top: 0}} />
    </div>
    <div style={{position: 'absolute', top: 970, width: '100%'}}><BigCounter to={75} at={loc(ctx.ss(9)) + 2.2} prefix="-$" suffix="M" color={FX.redSoft} size={175} /></div>
    <div style={{position: 'absolute', top: 1180, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(ctx.ss(9)) + 3.6)}}><StampTxt size={48}>LOST IN 2025 ALONE</StampTxt></div>
    <div style={{position: 'absolute', top: 1320, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(9)) + 4.4)}}><Chip red>⚠ $25.7M REVENUE</Chip></div>
    <BottomBar left="612 → 653" right="-$75M LOSS" color={FX.red} at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc06: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 10);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#062A33 0%,#0A1E3A 55%,#050D1F 100%)', overflow: 'hidden'}}><Push dur={ctx.se(11) - ctx.ss(10)}>
    <Dots /><Orb size={600} color="rgba(53,196,232,0.4)" drift={{x: -28, y: 20, durSec: 9}} style={{top: -180, left: -160}} opacity={0.2} />
    <Bolt left={930} top={1050} size={170} color={FX.cyan} opacity={0.15} /><Road color="rgba(53,196,232,0.15)" />
    <Head text="THE CASH RAN OUT" color={FX.cyan} />
    <div style={{position: 'absolute', top: 330, width: '100%'}}><BigCounter from={82} to={40} at={loc(ctx.ss(10)) + 0.8} dur={1.7} prefix="$" suffix="M" color={FX.cyan} size={195} /></div>
    <div style={{position: 'absolute', top: 565, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(10)) + 2.2)}}><Chip>$82M → UNDER $40M</Chip></div>
      <div style={{...pop(f, fps, loc(ctx.ss(10)) + 2.8)}}><Chip red>9 MONTHS</Chip></div></div>
    <div style={{position: 'absolute', left: 90, top: 675, width: 900, height: 320, background: 'rgba(5,8,15,0.85)', border: `3px solid ${FX.cyan}`, borderRadius: 22, overflow: 'hidden', ...pop(f, fps, loc(ctx.ss(10)) + 3.0)}}>
      <span style={{position: 'absolute', left: 22, top: 24, fontFamily: FF, fontWeight: 900, fontSize: 27, letterSpacing: 2, color: FX.cyan}}>CASH — FALLING FAST</span>
      <ChartLine d="M70 80 L330 150 L580 225 L830 285" width={900} height={320} drawStartSec={loc(ctx.ss(10)) + 3.3} drawDurSec={1.6} stroke={FX.cyan} strokeWidth={11} dotColor={FX.red} dotRadius={15} dotPulse fillD="M70 80 L330 150 L580 225 L830 285 L830 320 L70 320 Z" fillColor={FX.cyan} fillMaxOpacity={0.16} style={{position: 'absolute', left: 0, top: 0}} />
    </div>
    <div style={{position: 'absolute', top: 1045, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(11)) + 1.2)}}><Chip gold>HARLEY OWNS ~89%</Chip></div></div>
    <div style={{position: 'absolute', top: 1175, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(ctx.ss(11)) + 2.6)}}><StampTxt size={48}>NO MORE FUNDING</StampTxt></div>
    <div style={{position: 'absolute', top: 1320, width: '100%', display: 'flex', justifyContent: 'center', ...rise(f, fps, loc(ctx.ss(11)) + 3.6, 26)}}><Chip red>THE PARENT WALKED AWAY</Chip></div>
    <BottomBar left="CASH $82M → <$40M" right="89% HARLEY" color={FX.cyan} at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc07: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 12);
  const landAt = loc(ctx.ss(12)) + 1.8;
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#141040 0%,#0D0A2E 55%,#060418 100%)', overflow: 'hidden'}}><Push dur={ctx.se(14) - ctx.ss(12)}>
    <Dots /><Orb size={620} color="rgba(120,90,255,0.45)" drift={{x: -34, y: 22, durSec: 9}} style={{top: -190, left: -170}} opacity={0.22} />
    <Bolt left={70} top={1080} size={170} color="#8A6CFF" opacity={0.16} /><Road color="rgba(138,108,255,0.15)" />
    <Head text="DEC 9 — CHAPTER 11" color="#8A6CFF" />
    <div style={{position: 'absolute', left: 90, top: 320, transform: `translateX(${(1 - spring(f, fps, 0.2, 0.5)) * 110}px) rotate(1.5deg)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="livewire/auction_gavel.webp" w={900} h={470} label="THE AUCTION" sub="SELL ALMOST EVERYTHING" border="#8A6CFF" /></div>
    <SharedStamp text="CHAPTER 11" fallStartFrame={Math.max(0, Math.round(landAt * fps) - 8)} landFrame={Math.round(landAt * fps)} top={825} width={740} fontSize={84} color={FX.red} restRotation={-6} />
    <div style={{position: 'absolute', top: 990, width: '100%', textAlign: 'center', padding: '0 30px', boxSizing: 'border-box'}}>
      <KineticType words={[{text: 'OPENING', color: '#FFF'}, {text: 'BIDDER?', color: FX.gold}]} startSec={loc(ctx.ss(13)) + 0.2} staggerSec={0.32} risePx={38} fontSize={104} letterSpacing={2} style={{fontFamily: FB, lineHeight: 1.05}} /></div>
    <div style={{position: 'absolute', top: 1135, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(ctx.ss(14)) + 0.3)}}><StampTxt color={ORANGE} size={54}>HARLEY ITSELF</StampTxt></div>
    <div style={{position: 'absolute', top: 1275, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(14)) + 1.4)}}><Chip gold>$25M DEBT BID</Chip></div>
      <div style={{...pop(f, fps, loc(ctx.ss(14)) + 2.6)}}><Chip gold>+$2.5M CASH</Chip></div></div>
    <BottomBar left="DEC 9, 2026" right="BIDS DUE JAN 25" color="#8A6CFF" at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc08: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 15);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#2A1404 0%,#1A0C02 55%,#0A0502 100%)', overflow: 'hidden'}}><Push dur={ctx.se(15) - ctx.ss(15)}>
    <Dots /><Orb size={620} color="rgba(255,122,26,0.45)" drift={{x: 34, y: 22, durSec: 9}} style={{top: -190, right: -170}} opacity={0.22} />
    <Bolt left={80} top={320} size={200} /><Bolt left={920} top={1000} size={160} opacity={0.13} /><Road />
    <Head text="BOUGHT BACK — BY ITS PARENT" color={ORANGE} />
    <div style={{position: 'absolute', left: 60, top: 320, transform: `translateY(${(1 - spring(f, fps, 0.2, 0.5)) * 80}px) rotate(-2deg)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="livewire/livewire_bike.webp" w={460} h={440} label="LIVEWIRE" sub="$1.77B ONCE" border={ORANGE} /></div>
    <div style={{position: 'absolute', left: 560, top: 320, transform: `translateY(${(1 - spring(f, fps, 0.6, 0.5)) * 80}px) rotate(2deg)`, opacity: spring(f, fps, 0.6, 0.5)}}>
      <ImgCard src="livewire/harley_cruiser.webp" w={460} h={440} label="HARLEY" sub="THE BUYER" border={FX.gold} /></div>
    <div style={{position: 'absolute', top: 810, width: '100%'}}><BigCounter to={1.77} dec={2} at={loc(ctx.ss(15)) + 0.6} prefix="$" suffix="B" color={FX.gold} size={185} /></div>
    <div style={{position: 'absolute', top: 1035, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(15)) + 2.2)}}><Chip gold>THE $1.77 BILLION COMPANY</Chip></div>
    <div style={{position: 'absolute', top: 1155, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(ctx.ss(15)) + 3.4)}}><StampTxt size={46}>FOR THE PRICE OF ITS LOAN</StampTxt></div>
    <div style={{position: 'absolute', top: 1305, width: '100%', display: 'flex', justifyContent: 'center', ...rise(f, fps, loc(ctx.ss(15)) + 4.6, 26)}}><Chip orange>$25M DEBT + $2.5M CASH</Chip></div>
    <BottomBar left="$1.77B → LOAN PRICE" right="OPENING BID" color={ORANGE} at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc09: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 16);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#1B1040 0%,#120A2E 55%,#07051A 100%)', overflow: 'hidden'}}><Push dur={ctx.last + 0.28 - ctx.ss(16)}>
    <Dots /><Orb size={620} color="rgba(150,110,255,0.45)" drift={{x: 34, y: 22, durSec: 9}} style={{top: -190, right: -170}} opacity={0.22} />
    <Bolt left={80} top={340} size={190} color="#966EFF" opacity={0.18} /><Road color="rgba(150,110,255,0.15)" />
    <Head text="THE QUESTION" color="#966EFF" />
    <div style={{position: 'absolute', left: 90, top: 330, transform: `translateY(${(1 - spring(f, fps, 0.2, 0.5)) * 70}px)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="livewire/livewire_bike.webp" w={900} h={460} label="ELECTRIC FUTURE?" sub="OR EXPERIMENT?" border="#966EFF" /></div>
    <div style={{position: 'absolute', top: 845, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box', ...rise(f, fps, loc(ctx.ss(16)) + 0.8, 36)}}>
      <div style={{fontFamily: FB, fontSize: 88, lineHeight: 1.12, color: '#FFF'}}>WAS ELECTRIC EVER<br /><span style={{color: ORANGE}}>HARLEY'S FUTURE</span><br />OR AN EXPERIMENT?</div></div>
    <div style={{position: 'absolute', top: 1195, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(16)) + 3.2)}}><Chip gold>COMMENT BELOW</Chip></div>
    <div style={{position: 'absolute', top: 1325, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', ...pop(f, fps, loc(ctx.ss(17)))}}>
      <div style={{background: FX.red, color: '#FFF', fontFamily: FF, fontWeight: 900, fontSize: 40, letterSpacing: 3, padding: '18px 44px', borderRadius: 999}}>SUBSCRIBE</div>
      <div style={{marginTop: 16, fontFamily: FF, fontWeight: 800, fontSize: 27, letterSpacing: 4, color: FX.ink}}>ON TOP DOCUMENTARY</div></div>
  </Push></AbsoluteFill>;
};
export const LiveWireShort: React.FC<{words: Word[]}> = ({words}) => {
  const ctx = makeCtx(words);
  const spans: [number, number, React.FC<{ctx: Ctx}>][] = [
    [1, 2, Sc01], [3, 4, Sc02], [5, 5, Sc03], [6, 7, Sc04], [8, 9, Sc05],
    [10, 11, Sc06], [12, 14, Sc07], [15, 15, Sc08], [16, 17, Sc09],
  ];
  return <AbsoluteFill style={{background: '#0A0502'}}>
    {spans.map(([a, b, Sc], i) => {
      const from = Math.round(ctx.ss(a) * 60) - (i ? 3 : 0);
      const end = b === 17 ? ctx.last + 0.28 : ctx.se(b);
      const dur = Math.max(30, Math.round(end * 60) - from + 3);
      return <Sequence key={i} from={Math.max(0, from)} durationInFrames={dur}><Sc ctx={ctx} /></Sequence>;
    })}
    <CaptionBar words={words} />
  </AbsoluteFill>;
};
