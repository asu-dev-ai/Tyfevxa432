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

/* Roscoe's Closed All 6 Restaurants After 51 Years — EN + Hinglish.
 * Adapted from fable5/character-ai reference pattern (Counter, KineticType,
 * ChartLine dot-on-tip, shared Stamp, CaptionBar). Backgrounds React code
 * only, scene-matched, never repeated. Captions 2-3 words, white badge,
 * yellow keywords. Permanent closure NOT declared — suspended/liquidation. */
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
const BigCounter: React.FC<{to: number; from?: number; at: number; dur?: number; prefix?: string; suffix?: string; color?: string; size?: number; dec?: number; plain?: boolean}> = ({to, from = 0, at, dur = 1.4, prefix = '$', suffix = 'M', color = FX.gold, size = 175, dec = 0, plain = false}) => {
  const {f, fps} = useT();
  return <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', ...pop(f, fps, at - 0.05)}}>
    <span style={{fontFamily: FB, fontSize: size, color, lineHeight: 1, fontVariantNumeric: 'tabular-nums', textShadow: '0 0 44px rgba(245,197,24,0.3)'}}>
      <Counter bare from={from} to={to} startSec={at} durSec={dur} format={(v) => dec ? v.toFixed(dec) : plain ? String(Math.round(v)) : fmtInt(v)} prefix={prefix} suffix={suffix} />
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
const KEYWORDS = new Set(['fifty-one','six','suspended','hundreds','warning','december','fifth','southern','california','notice','reason','reopening','herb','hudson','long','beach','nineteen','seventy-five','fried','chicken','waffles','institution','barack','obama','eleven','snoop','dogg','larry','king','fame','buildings','drowning','five','chapter','seven','liquidation','october','court','twenty-one','million','dollars','thirty','thousand','unpaid','rent','three','trustees','real','estate','selling','vacate','tenth','hollywood','inglewood','anaheim','south','angeles','brea','hours','closed','christmas','hopes','welcome','permanent','closure','officially','declared','legend','survive','sold','subscribe','documentary','ikyaavan','chhe','sainkadon','paanch','unnees','pachhattar','gyarah','ikkees','lakh','tees','hazaar','teen','das','ghante','haftay','berozgaar','bikne','bach']);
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


const Sc01: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 1);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#3A1408 0%,#241006 55%,#120702 100%)', overflow: 'hidden'}}><Push dur={ctx.se(2) - ctx.ss(1)}>
    <Dots /><Orb size={620} color="rgba(255,150,50,0.45)" drift={{x: 34, y: 22, durSec: 9}} style={{top: -190, right: -170}} opacity={0.22} />
    <Head text="ROSCOE'S — 51 YEARS" color="#FF9A3C" />
    <div style={{position: 'absolute', left: 90, top: 300, transform: `translateX(${(1 - spring(f, fps, 0.15, 0.5)) * -110}px) rotate(-1.5deg)`, opacity: spring(f, fps, 0.15, 0.5)}}>
      <ImgCard src="roscoes/storefront.webp" w={900} h={470} label="ROSCOE'S" sub="CHICKEN & WAFFLES" border="#FF9A3C" /></div>
    <div style={{position: 'absolute', top: 800, width: '100%', display: 'flex', justifyContent: 'center', gap: 70}}>
      <BigCounter to={51} at={loc(ctx.ss(1)) + 0.4} prefix="" suffix=" YRS" color={FX.gold} size={150} />
      <BigCounter to={6} at={loc(ctx.ss(1)) + 2.4} prefix="" suffix=" SHUT" color={FX.redSoft} size={150} /></div>
    <div style={{position: 'absolute', top: 1010, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(ctx.ss(2)) + 0.6)}}><StampTxt>NO WARNING</StampTxt></div>
    <div style={{position: 'absolute', top: 1160, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(2)) + 1.4)}}><Chip red>HUNDREDS OF WORKERS</Chip></div>
    <div style={{position: 'absolute', top: 1300, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(2)) + 1.9)}}><Chip>ONE ANNOUNCEMENT</Chip></div>
    <BottomBar left="51 YEARS" right="6 RESTAURANTS" color="#FF9A3C" at={1.0} />
  </Push></AbsoluteFill>;
};
const Sc02: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 3);
  const landAt = loc(ctx.ss(3)) + 2.6;
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#0A1626 0%,#081120 55%,#04070F 100%)', overflow: 'hidden'}}><Push dur={ctx.se(4) - ctx.ss(3)}>
    <Dots /><Orb size={600} color="rgba(80,140,255,0.4)" drift={{x: -30, y: 24, durSec: 10}} style={{top: -180, left: -160}} opacity={0.2} />
    <Head text="DECEMBER 5 — SUSPENDED" color="#7AA2FF" />
    <div style={{position: 'absolute', left: 90, top: 300, transform: `translateY(${(1 - spring(f, fps, 0.2, 0.5)) * 80}px) rotate(1.5deg)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="roscoes/closed.webp" w={900} h={470} label="ALL LOCATIONS" sub="UNTIL FURTHER NOTICE" border="#7AA2FF" /></div>
    <div style={{position: 'absolute', top: 800, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(3)) + 0.4)}}><Chip>DEC 5 ANNOUNCEMENT</Chip></div>
    <SharedStamp text="SUSPENDED" fallStartFrame={Math.max(0, Math.round(landAt * fps) - 8)} landFrame={Math.round(landAt * fps)} top={905} width={720} fontSize={80} color={FX.red} restRotation={-6} />
    <div style={{position: 'absolute', top: 1085, width: '100%', display: 'flex', justifyContent: 'center', gap: 22}}>
      <div style={{...pop(f, fps, loc(ctx.ss(4)) + 0.2)}}><Chip red>NO REASON GIVEN</Chip></div>
      <div style={{...pop(f, fps, loc(ctx.ss(4)) + 1.1)}}><Chip red>NO REOPENING DATE</Chip></div></div>
    <div style={{position: 'absolute', top: 1215, width: '100%', display: 'flex', justifyContent: 'center', ...rise(f, fps, loc(ctx.ss(4)) + 1.7, 26)}}><Chip>SOUTHERN CALIFORNIA</Chip></div>
    <div style={{position: 'absolute', top: 1345, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(4)) + 1.6)}}><Chip>ALL SIX LOCATIONS</Chip></div>
    <BottomBar left="DEC 5, 2026" right="UNTIL FURTHER NOTICE" color="#7AA2FF" at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc03: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 5);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#33200A 0%,#241605 55%,#120A02 100%)', overflow: 'hidden'}}><Push dur={ctx.se(6) - ctx.ss(5)}>
    <Dots /><Orb size={600} color="rgba(255,190,80,0.4)" drift={{x: 28, y: 20, durSec: 9}} style={{top: -180, right: -160}} opacity={0.2} />
    <Head text="1975 — LONG BEACH" color={FX.gold} />
    <div style={{position: 'absolute', left: 90, top: 300, transform: `translateX(${(1 - spring(f, fps, 0.2, 0.5)) * -110}px) rotate(-2deg)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="roscoes/founding1975.webp" w={900} h={470} label="HERB HUDSON" sub="FIRST ROSCOE'S" border={FX.gold} /></div>
    <div style={{position: 'absolute', top: 800, width: '100%'}}><BigCounter to={1975} at={loc(ctx.ss(5)) + 2.8} prefix="" suffix="" color={FX.gold} size={160} plain /></div>
    <div style={{position: 'absolute', top: 1010, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(6)) + 0.2)}}><Chip gold>FRIED CHICKEN</Chip></div>
      <div style={{...pop(f, fps, loc(ctx.ss(6)) + 0.9)}}><Chip gold>WAFFLES</Chip></div></div>
    <div style={{position: 'absolute', top: 1140, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(6)) + 1.6)}}><Chip>LINE OUT THE DOOR</Chip></div>
    <div style={{position: 'absolute', top: 1270, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(6)) + 2.2)}}><Chip>LONG BEACH ORIGINAL</Chip></div>
    <BottomBar left="EST. 1975" right="LONG BEACH" color={FX.gold} at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc04: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 7);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#2A0A2E 0%,#1C0720 55%,#0D0310 100%)', overflow: 'hidden'}}><Push dur={ctx.se(8) - ctx.ss(7)}>
    <Dots /><Orb size={620} color="rgba(220,90,255,0.4)" drift={{x: -34, y: 22, durSec: 9}} style={{top: -190, left: -170}} opacity={0.2} />
    <Head text="AN LA INSTITUTION" color="#E08AFF" />
    <div style={{position: 'absolute', left: 90, top: 300, transform: `translateX(${(1 - spring(f, fps, 0.2, 0.5)) * 110}px) rotate(1.5deg)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="roscoes/storefront.webp" w={900} h={450} label="LOS ANGELES" sub="SOUL FOOD ICON" border="#E08AFF" /></div>
    <div style={{position: 'absolute', top: 785, width: '100%', textAlign: 'center', padding: '0 30px', boxSizing: 'border-box'}}>
      <KineticType words={[{text: 'FAMOUS', color: '#FFF'}, {text: 'FACES', color: '#E08AFF'}, {text: 'ATE HERE', color: FX.gold}]} startSec={loc(ctx.ss(7)) + 0.6} staggerSec={0.3} risePx={38} fontSize={100} letterSpacing={2} style={{fontFamily: FB, lineHeight: 1.05}} /></div>
    <div style={{position: 'absolute', top: 950, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(8)) + 0.4)}}><Chip gold>BARACK OBAMA — 2011</Chip></div>
    <div style={{position: 'absolute', top: 1075, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(8)) + 2.2)}}><Chip>SNOOP DOGG</Chip></div>
      <div style={{...pop(f, fps, loc(ctx.ss(8)) + 3.2)}}><Chip>LARRY KING LUNCH</Chip></div></div>
    <div style={{position: 'absolute', top: 1200, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(8)) + 3.9)}}><Chip gold>SOUL FOOD LEGEND</Chip></div>
    <BottomBar left="OBAMA 2011" right="SNOOP + LARRY KING" color="#E08AFF" at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc05: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 9);
  const landAt = loc(ctx.ss(10)) + 1.8;
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#101828 0%,#0A1220 55%,#05080F 100%)', overflow: 'hidden'}}><Push dur={ctx.se(10) - ctx.ss(9)}>
    <Dots /><Orb size={600} color="rgba(120,150,200,0.4)" drift={{x: 26, y: 20, durSec: 9}} style={{top: -180, right: -160}} opacity={0.18} />
    <Head text="BEHIND THE FAME" color="#9AA3B2" />
    <div style={{position: 'absolute', left: 90, top: 300, transform: `translateY(${(1 - spring(f, fps, 0.2, 0.5)) * 80}px) rotate(-1.5deg)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="roscoes/court.webp" w={900} h={450} label="THE BUILDINGS" sub="PROPERTY COMPANIES" border="#9AA3B2" /></div>
    <div style={{position: 'absolute', top: 785, width: '100%', textAlign: 'center', padding: '0 30px', boxSizing: 'border-box'}}>
      <KineticType words={[{text: 'BUILDINGS', color: '#FFF'}, {text: 'WERE', color: '#9AA3B2'}, {text: 'DROWNING', color: FX.redSoft}]} startSec={loc(ctx.ss(9)) + 1.2} staggerSec={0.3} risePx={38} fontSize={100} letterSpacing={2} style={{fontFamily: FB, lineHeight: 1.05}} /></div>
    <div style={{position: 'absolute', top: 950, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(10)) + 0.3)}}><Chip red>5 PROPERTY COMPANIES</Chip></div>
    <div style={{position: 'absolute', top: 1060, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(ctx.ss(10)) + 1.8)}}><StampTxt size={58}>CHAPTER 7 LIQUIDATION</StampTxt></div>
    <div style={{position: 'absolute', top: 1245, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(10)) + 2.8)}}><Chip>LIQUIDATION — OCTOBER</Chip></div>
    <BottomBar left="CHAPTER 7" right="5 COMPANIES" color="#9AA3B2" at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc06: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 11);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#1A0608 0%,#2A0A0C 55%,#0A0505 100%)', overflow: 'hidden'}}><Push dur={ctx.se(12) - ctx.ss(11)}>
    <Dots /><Orb size={600} color="rgba(255,70,60,0.4)" drift={{x: -28, y: 20, durSec: 9}} style={{top: -180, left: -160}} opacity={0.2} />
    <Head text="THE DEBT — COURT RECORDS" color={FX.red} />
    <div style={{position: 'absolute', top: 315, width: '100%'}}><BigCounter to={21} at={loc(ctx.ss(11)) + 1.6} prefix="$" suffix="M" color={FX.redSoft} size={190} /></div>
    <div style={{position: 'absolute', top: 545, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(11)) + 2.9)}}><Chip red>LOAN DEBT</Chip></div>
    <div style={{position: 'absolute', left: 90, top: 650, width: 900, height: 280, background: 'rgba(5,8,15,0.85)', border: `3px solid ${FX.red}`, borderRadius: 22, overflow: 'hidden', ...pop(f, fps, loc(ctx.ss(11)) + 3.0)}}>
      <span style={{position: 'absolute', left: 22, top: 22, fontFamily: FF, fontWeight: 900, fontSize: 27, letterSpacing: 2, color: FX.redSoft}}>THE BUILDINGS — SINKING</span>
      <ChartLine d="M70 70 L330 130 L580 200 L830 250" width={900} height={280} drawStartSec={loc(ctx.ss(11)) + 3.1} drawDurSec={1.5} stroke={FX.red} strokeWidth={11} dotColor={FX.gold} dotRadius={15} dotPulse fillD="M70 70 L330 130 L580 200 L830 250 L830 280 L70 280 Z" fillColor={FX.red} fillMaxOpacity={0.16} style={{position: 'absolute', left: 0, top: 0}} />
    </div>
    <div style={{position: 'absolute', top: 975, width: '100%'}}><BigCounter to={630} at={loc(ctx.ss(12)) + 1.4} prefix="$" suffix="K+" color={FX.gold} size={155} /></div>
    <div style={{position: 'absolute', top: 1175, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(12)) + 2.6)}}><Chip gold>UNPAID RENT</Chip></div>
    <div style={{position: 'absolute', top: 1305, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(12)) + 2.9)}}><Chip>COURT RECORDS</Chip></div>
    <BottomBar left="$21M LOAN DEBT" right="$630K+ RENT" color={FX.red} at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc07: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 13);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#062A33 0%,#0A1E3A 55%,#050D1F 100%)', overflow: 'hidden'}}><Push dur={ctx.se(14) - ctx.ss(13)}>
    <Dots /><Orb size={600} color="rgba(53,196,232,0.4)" drift={{x: 28, y: 20, durSec: 9}} style={{top: -180, right: -160}} opacity={0.2} />
    <Head text="THE TRUSTEES TAKE OVER" color={FX.cyan} />
    <div style={{position: 'absolute', left: 90, top: 300, transform: `translateX(${(1 - spring(f, fps, 0.2, 0.5)) * -110}px) rotate(1.5deg)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="roscoes/court.webp" w={900} h={440} label="COURT-APPOINTED" sub="REAL ESTATE CONTROL" border={FX.cyan} /></div>
    <div style={{position: 'absolute', top: 775, width: '100%'}}><BigCounter to={3} at={loc(ctx.ss(13)) + 0.5} prefix="" suffix=" TRUSTEES" color={FX.cyan} size={145} /></div>
    <div style={{position: 'absolute', top: 960, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(13)) + 2.0)}}><Chip>CONTROL THE REAL ESTATE</Chip></div>
    <div style={{position: 'absolute', top: 1085, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(14)) + 0.3)}}><Chip red>NOT SAVING RESTAURANTS</Chip></div>
    <div style={{position: 'absolute', top: 1210, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(ctx.ss(14)) + 1.6)}}><StampTxt size={48}>SELLING BUILDINGS</StampTxt></div>
    <div style={{position: 'absolute', top: 1340, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(14)) + 2.3)}}><Chip>BUILDINGS FOR SALE</Chip></div>
    <BottomBar left="3 TRUSTEES" right="SELL, NOT SAVE" color={FX.cyan} at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc08: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 15);
  const locs = ['HOLLYWOOD', 'INGLEWOOD', 'ANAHEIM', 'LONG BEACH', 'SOUTH LA', 'LA BREA'];
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#23272E 0%,#191C21 55%,#101216 100%)', overflow: 'hidden'}}><Push dur={ctx.se(16) - ctx.ss(15)} amt={0.03}>
    <Dots />
    <Head text="VACATE ALL SIX" color="#9AA3B2" />
    <div style={{position: 'absolute', left: 90, top: 300, transform: `translateY(${(1 - spring(f, fps, 0.2, 0.5)) * -160}px)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="roscoes/closed.webp" w={900} h={440} label="OPERATORS AGREED" sub="EMPTY THE BUILDINGS" border="#9AA3B2" /></div>
    <div style={{position: 'absolute', top: 775, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(ctx.ss(15)) + 2.0)}}><StampTxt size={50}>VACATE BY DEC 10</StampTxt></div>
    <div style={{position: 'absolute', top: 930, left: 90, width: 900, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 20}}>
      {locs.map((l, i) => <div key={l} style={{...pop(f, fps, loc(ctx.ss(16)) + 0.1 + i * 0.65)}}><Chip red={i % 2 === 0}>{l}</Chip></div>)}
    </div>
    <div style={{position: 'absolute', top: 1280, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(16)) + 3.6)}}><Chip red>SIX DOORS CLOSED</Chip></div>
    <BottomBar left="DEC 10 DEADLINE" right="6 LOCATIONS" color="#9AA3B2" at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc09: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 17);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#0A2A1A 0%,#0C2418 55%,#04120A 100%)', overflow: 'hidden'}}><Push dur={ctx.se(18) - ctx.ss(17)}>
    <Dots /><Orb size={600} color="rgba(120,200,140,0.35)" drift={{x: -26, y: 20, durSec: 9}} style={{top: -180, left: -160}} opacity={0.18} />
    <Head text="THE WORKERS" color="#8AD9A8" />
    <div style={{position: 'absolute', left: 90, top: 300, transform: `translateX(${(1 - spring(f, fps, 0.2, 0.5)) * 110}px) rotate(-1.5deg)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="roscoes/closed.webp" w={900} h={440} label="DOORS CLOSED" sub="LITTLE WARNING" border="#8AD9A8" /></div>
    <div style={{position: 'absolute', top: 775, width: '100%', textAlign: 'center', padding: '0 30px', boxSizing: 'border-box'}}>
      <KineticType words={[{text: 'ONLY', color: '#FFF'}, {text: 'HOURS', color: FX.redSoft}, {text: 'BEFORE', color: FX.gold}]} startSec={loc(ctx.ss(17)) + 1.4} staggerSec={0.3} risePx={38} fontSize={104} letterSpacing={2} style={{fontFamily: FB, lineHeight: 1.05}} /></div>
    <div style={{position: 'absolute', top: 945, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(18)) + 0.3)}}><Chip red>HUNDREDS OUT OF WORK</Chip></div>
    <div style={{position: 'absolute', top: 1075, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(ctx.ss(18)) + 1.2)}}><StampTxt size={46}>WEEKS BEFORE CHRISTMAS</StampTxt></div>
    <div style={{position: 'absolute', top: 1210, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(18)) + 1.9)}}><Chip>ALMOST NO WARNING</Chip></div>
    <BottomBar left="HOURS OF WARNING" right="BEFORE CHRISTMAS" color="#8AD9A8" at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc10: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 19);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#1B1040 0%,#120A2E 55%,#07051A 100%)', overflow: 'hidden'}}><Push dur={ctx.last + 0.28 - ctx.ss(19)}>
    <Dots /><Orb size={620} color="rgba(150,110,255,0.45)" drift={{x: 34, y: 22, durSec: 9}} style={{top: -190, right: -170}} opacity={0.22} />
    <Head text="NOT OFFICIALLY OVER" color="#966EFF" />
    <div style={{position: 'absolute', left: 90, top: 295, transform: `translateY(${(1 - spring(f, fps, 0.2, 0.5)) * 70}px)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="roscoes/storefront.webp" w={900} h={420} label="HOPES TO RETURN" sub="NOT DECLARED CLOSED" border="#966EFF" /></div>
    <div style={{position: 'absolute', top: 745, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(19)) + 0.8)}}><Chip green>WELCOME CUSTOMERS BACK?</Chip></div></div>
    <div style={{position: 'absolute', top: 865, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(ctx.ss(20)) + 1.4)}}><StampTxt color="#966EFF" size={44}>NOT OFFICIALLY DECLARED</StampTxt></div>
    <div style={{position: 'absolute', top: 1000, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box', ...rise(f, fps, loc(ctx.ss(21)) + 0.8, 36)}}>
      <div style={{fontFamily: FB, fontSize: 82, lineHeight: 1.12, color: '#FFF'}}>CAN A 51-YEAR LEGEND<br /><span style={{color: FX.gold}}>SURVIVE ITS BUILDINGS</span><br />BEING SOLD?</div></div>
    <div style={{position: 'absolute', top: 1290, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', ...pop(f, fps, loc(ctx.ss(22)))}}>
      <div style={{background: FX.red, color: '#FFF', fontFamily: FF, fontWeight: 900, fontSize: 38, letterSpacing: 3, padding: '16px 42px', borderRadius: 999}}>SUBSCRIBE</div>
      <div style={{marginTop: 14, fontFamily: FF, fontWeight: 800, fontSize: 26, letterSpacing: 4, color: FX.ink}}>ON TOP DOCUMENTARY</div></div>
  </Push></AbsoluteFill>;
};
export const RoscoesMineShort: React.FC<{words: Word[]}> = ({words}) => {
  const ctx = makeCtx(words);
  const spans: [number, number, React.FC<{ctx: Ctx}>][] = [
    [1, 2, Sc01], [3, 4, Sc02], [5, 6, Sc03], [7, 8, Sc04], [9, 10, Sc05],
    [11, 12, Sc06], [13, 14, Sc07], [15, 16, Sc08], [17, 18, Sc09], [19, 22, Sc10],
  ];
  return <AbsoluteFill style={{background: '#120702'}}>
    {spans.map(([a, b, Sc], i) => {
      const from = Math.round(ctx.ss(a) * 60) - (i ? 3 : 0);
      const end = b === 22 ? ctx.last + 0.28 : ctx.se(b);
      const dur = Math.max(30, Math.round(end * 60) - from + 3);
      return <Sequence key={i} from={Math.max(0, from)} durationInFrames={dur}><Sc ctx={ctx} /></Sequence>;
    })}
    <CaptionBar words={words} />
  </AbsoluteFill>;
};
