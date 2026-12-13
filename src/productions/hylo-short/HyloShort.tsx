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

/* Hylo hack — EN + Hinglish, same visuals.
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
const KEYWORDS = new Set(['hacker','drained','nine','twelve','protocol','robbed','earned','fees','solana','hylo','exploited','seventy-eight','destroyed','stablecoins','earn','yield','depositors','losses','attacker','hyloSOL','overpaid','burned','hyUSD','twist','collected','holders','gained','paused','thirteen','crashed','fifty-eight','short','shortfall','bounty','ninety','forty-eight','subscribe','documentary','baarah','nau','loota','athattar','khatam','hamlaawar','ghalat','jala','asal','faida','terah','athaawan','shortfall','dus','nabbe','athtaalees','hack','kamayi']);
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
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#2A0505 0%,#16060A 55%,#07030A 100%)', overflow: 'hidden'}}><Push dur={ctx.se(2) - ctx.ss(1)}>
    <Dots /><Orb size={620} color="rgba(255,60,60,0.45)" drift={{x: 34, y: 22, durSec: 9}} style={{top: -190, right: -170}} opacity={0.22} />
    <Head text="HYLO HACK — 12 SECONDS" color={FX.red} />
    <div style={{position: 'absolute', left: 90, top: 320, transform: `translateX(${(1 - spring(f, fps, 0.15, 0.5)) * -110}px) rotate(-1.5deg)`, opacity: spring(f, fps, 0.15, 0.5)}}>
      <ImgCard src="hylo/hylo_hacker.webp" w={900} h={500} label="THE HACKER" sub="SOLANA DEFI" border={FX.red} /></div>
    <div style={{position: 'absolute', top: 855, width: '100%'}}><BigCounter to={9.9} dec={1} at={loc(ctx.ss(1)) + 1.2} color={FX.redSoft} size={180} /></div>
    <div style={{position: 'absolute', top: 1050, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(ctx.ss(1)) + 2.8)}}><StampTxt>DRAINED IN 12 SECONDS</StampTxt></div>
    <div style={{position: 'absolute', top: 1185, width: '100%'}}><BigCounter to={2.68} dec={2} at={loc(ctx.ss(2)) + 1.8} color={FX.money} size={140} /></div>
    <div style={{position: 'absolute', top: 1365, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(2)) + 3.0)}}><Chip green>PROTOCOL STILL EARNED FEES</Chip></div>
    <BottomBar left="$9.9M DRAINED" right="12 SECONDS" color={FX.red} at={1.0} />
  </Push></AbsoluteFill>;
};
const Sc02: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 3);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#04252B 0%,#06202E 55%,#030D18 100%)', overflow: 'hidden'}}><Push dur={ctx.se(4) - ctx.ss(3)}>
    <Dots /><Orb size={600} color="rgba(20,220,200,0.4)" drift={{x: -30, y: 26, durSec: 10}} style={{top: -180, left: -160}} opacity={0.2} />
    <Head text="LATE FRIDAY — HYLO EXPLOITED" color="#14DCC8" />
    <div style={{position: 'absolute', left: 90, top: 320, transform: `translateX(${(1 - spring(f, fps, 0.2, 0.5)) * -110}px) rotate(-1.5deg)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="hylo/hylo_vault.webp" w={900} h={500} label="HYLO" sub="SOLANA DEFI PROTOCOL" border="#14DCC8" /></div>
    <div style={{position: 'absolute', top: 855, width: '100%'}}><BigCounter to={78} at={loc(ctx.ss(4)) + 1.2} prefix="" suffix="%" color={FX.redSoft} size={195} /></div>
    <div style={{position: 'absolute', top: 1075, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(ctx.ss(4)) + 2.4)}}><StampTxt>OF THE POOL — DESTROYED</StampTxt></div>
    <div style={{position: 'absolute', top: 1210, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(3)) + 2.2)}}><Chip>SOLANA</Chip></div>
      <div style={{...pop(f, fps, loc(ctx.ss(4)) + 0.4)}}><Chip red>12 SECONDS</Chip></div></div>
    <div style={{position: 'absolute', top: 1340, width: '100%', display: 'flex', justifyContent: 'center', ...rise(f, fps, loc(ctx.ss(4)) + 3.0, 26)}}><Chip red>78% GONE</Chip></div>
    <BottomBar left="HYLO POOL" right="-78% / 12s" color="#14DCC8" at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc03: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 5);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#0A2A1A 0%,#0C2418 55%,#04120A 100%)', overflow: 'hidden'}}><Push dur={ctx.se(6) - ctx.ss(5)}>
    <Dots /><Orb size={600} color="rgba(62,217,126,0.4)" drift={{x: 28, y: 20, durSec: 9}} style={{top: -180, right: -160}} opacity={0.2} />
    <Head text="THE EARN POOL DEAL" color={FX.money} />
    <div style={{position: 'absolute', left: 90, top: 320, transform: `translateY(${(1 - spring(f, fps, 0.2, 0.5)) * 80}px) rotate(1.5deg)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="hylo/hylo_vault.webp" w={900} h={500} label="EARN POOL" sub="DEPOSITORS" border={FX.money} /></div>
    <div style={{position: 'absolute', top: 860, width: '100%', textAlign: 'center', padding: '0 30px', boxSizing: 'border-box'}}>
      <KineticType words={[{text: 'DEPOSIT', color: '#FFF'}, {text: 'EARN', color: FX.money}, {text: 'YIELD', color: FX.gold}]} startSec={loc(ctx.ss(5)) + 1.6} staggerSec={0.3} risePx={38} fontSize={104} letterSpacing={2} style={{fontFamily: FB, lineHeight: 1.05}} /></div>
    <div style={{position: 'absolute', top: 1030, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(5)) + 2.8)}}><Chip green>STABLECOINS IN</Chip></div>
      <div style={{...pop(f, fps, loc(ctx.ss(6)) + 0.6)}}><Chip gold>REBALANCE RISK</Chip></div></div>
    <div style={{position: 'absolute', top: 1165, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(ctx.ss(6)) + 1.8)}}><StampTxt size={48}>DEPOSITORS ABSORB LOSSES</StampTxt></div>
    <div style={{position: 'absolute', top: 1320, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(6)) + 2.8)}}><Chip red>THAT WAS THE DEAL</Chip></div>
    <BottomBar left="YIELD FOR RISK" right="EARN POOL" color={FX.money} at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc04: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 7);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#1E0A33 0%,#140826 55%,#08030F 100%)', overflow: 'hidden'}}><Push dur={ctx.se(8) - ctx.ss(7)}>
    <Dots /><Orb size={620} color="rgba(150,90,255,0.45)" drift={{x: -34, y: 22, durSec: 9}} style={{top: -190, left: -170}} opacity={0.22} />
    <Head text="THE FLAW — hyloSOL PRICING" color="#966EFF" />
    <div style={{position: 'absolute', left: 90, top: 320, transform: `translateX(${(1 - spring(f, fps, 0.2, 0.5)) * 110}px) rotate(1.5deg)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="hylo/hylo_hacker.webp" w={900} h={500} label="hyloSOL" sub="LIQUID STAKING TOKEN" border="#966EFF" /></div>
    <div style={{position: 'absolute', top: 860, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(ctx.ss(7)) + 1.6)}}><StampTxt color="#966EFF">WRONG VALUATION</StampTxt></div>
    <div style={{position: 'absolute', top: 1005, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(8)) + 0.4)}}><Chip red>PROTOCOL OVERPAID</Chip></div>
      <div style={{...pop(f, fps, loc(ctx.ss(8)) + 1.4)}}><Chip>COVER THE GAP</Chip></div></div>
    <div style={{position: 'absolute', top: 1140, width: '100%', textAlign: 'center', padding: '0 30px', boxSizing: 'border-box'}}>
      <KineticType words={[{text: 'STABLECOINS', color: FX.redSoft}, {text: 'BURNED', color: '#FFF'}]} startSec={loc(ctx.ss(8)) + 2.0} staggerSec={0.32} risePx={38} fontSize={100} letterSpacing={2} style={{fontFamily: FB, lineHeight: 1.05}} /></div>
    <div style={{position: 'absolute', top: 1310, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(8)) + 3.0)}}><Chip red>⚠ EXPLOIT</Chip></div>
    <BottomBar left="hyloSOL FLAW" right="OVERPAID" color="#966EFF" at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc05: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 9);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#33200A 0%,#241605 55%,#120A02 100%)', overflow: 'hidden'}}><Push dur={ctx.se(10) - ctx.ss(9)}>
    <Dots /><Orb size={600} color="rgba(255,150,60,0.4)" drift={{x: 28, y: 20, durSec: 9}} style={{top: -180, right: -160}} opacity={0.2} />
    <Head text="9.86M hyUSD — DESTROYED" color="#FF9A3C" />
    <div style={{position: 'absolute', top: 330, width: '100%'}}><BigCounter to={9.86} dec={2} at={loc(ctx.ss(9)) + 0.8} prefix="" suffix="M" color="#FF9A3C" size={200} /></div>
    <div style={{position: 'absolute', top: 560, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(9)) + 2.2)}}><Chip gold>hyUSD TOKENS BURNED</Chip></div>
    <div style={{position: 'absolute', left: 90, top: 665, width: 900, height: 300, background: 'rgba(5,8,15,0.85)', border: `3px solid ${FX.red}`, borderRadius: 22, overflow: 'hidden', ...pop(f, fps, loc(ctx.ss(9)) + 2.6)}}>
      <span style={{position: 'absolute', left: 22, top: 24, fontFamily: FF, fontWeight: 900, fontSize: 27, letterSpacing: 2, color: FX.redSoft}}>POOL VALUE — COLLAPSING</span>
      <ChartLine d="M70 60 L330 130 L580 210 L830 260" width={900} height={300} drawStartSec={loc(ctx.ss(9)) + 2.8} drawDurSec={1.6} stroke={FX.red} strokeWidth={11} dotColor={FX.gold} dotRadius={15} dotPulse fillD="M70 60 L330 130 L580 210 L830 260 L830 300 L70 300 Z" fillColor={FX.red} fillMaxOpacity={0.16} style={{position: 'absolute', left: 0, top: 0}} />
    </div>
    <div style={{position: 'absolute', top: 1010, width: '100%'}}><BigCounter to={5.19} dec={2} at={loc(ctx.ss(10)) + 1.4} color={FX.gold} size={165} /></div>
    <div style={{position: 'absolute', top: 1205, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(ctx.ss(10)) + 2.6)}}><StampTxt color={FX.gold} size={48}>HACKER WALKED AWAY</StampTxt></div>
    <div style={{position: 'absolute', top: 1345, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(10)) + 3.2)}}><Chip gold>~$5.19M KEPT</Chip></div>
    <BottomBar left="9.86M BURNED" right="$5.19M TAKEN" color="#FF9A3C" at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc06: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 11);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#2A2405 0%,#1E1A04 55%,#0F0C02 100%)', overflow: 'hidden'}}><Push dur={ctx.se(12) - ctx.ss(11)}>
    <Dots /><Orb size={620} color="rgba(245,197,24,0.45)" drift={{x: 34, y: 22, durSec: 9}} style={{top: -190, right: -170}} opacity={0.22} />
    <Head text="BUT HERE IS THE TWIST" color={FX.gold} />
    <div style={{position: 'absolute', left: 90, top: 320, transform: `translateY(${(1 - spring(f, fps, 0.2, 0.5)) * 80}px) rotate(-1.5deg)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="hylo/hylo_vault.webp" w={900} h={470} label="HYLO FEES" sub="FROM THE HACK" border={FX.gold} /></div>
    <div style={{position: 'absolute', top: 830, width: '100%'}}><BigCounter to={2.68} dec={2} at={loc(ctx.ss(12)) + 1.6} color={FX.gold} size={185} /></div>
    <div style={{position: 'absolute', top: 1045, width: '100%', textAlign: 'center', padding: '0 30px', boxSizing: 'border-box'}}>
      <KineticType words={[{text: 'FEES', color: '#FFF'}, {text: 'FROM', color: FX.gold}, {text: 'THE', color: '#FFF'}, {text: 'HACK', color: FX.redSoft}]} startSec={loc(ctx.ss(12)) + 2.6} staggerSec={0.28} risePx={38} fontSize={100} letterSpacing={2} style={{fontFamily: FB, lineHeight: 1.05}} /></div>
    <div style={{position: 'absolute', top: 1215, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(11)) + 0.8)}}><Chip gold>THE TWIST</Chip></div>
      <div style={{...pop(f, fps, loc(ctx.ss(12)) + 3.4)}}><Chip>HACKER'S OWN TRADES</Chip></div></div>
    <div style={{position: 'absolute', top: 1345, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(ctx.ss(12)) + 4.0)}}><StampTxt color={FX.gold} size={44}>PROTOCOL GOT PAID</StampTxt></div>
    <BottomBar left="$2.68M FEES" right="HYLO KEPT" color={FX.gold} at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc07: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 13);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#101828 0%,#0A1220 55%,#05080F 100%)', overflow: 'hidden'}}><Push dur={ctx.se(14) - ctx.ss(13)}>
    <Dots /><Orb size={600} color="rgba(90,140,255,0.4)" drift={{x: -26, y: 20, durSec: 9}} style={{top: -180, left: -160}} opacity={0.2} />
    <Head text="WHERE DID IT ALL GO?" color="#7AA2FF" />
    <div style={{position: 'absolute', left: 60, top: 340, transform: `translateY(${(1 - spring(f, fps, 0.2, 0.5)) * 80}px) rotate(-2deg)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="hylo/hylo_vault.webp" w={460} h={440} label="hyloSOL HOLDERS" sub="GAINED" border="#7AA2FF" /></div>
    <div style={{position: 'absolute', left: 560, top: 340, transform: `translateY(${(1 - spring(f, fps, 0.9, 0.5)) * 80}px) rotate(2deg)`, opacity: spring(f, fps, 0.9, 0.5)}}>
      <ImgCard src="hylo/hylo_crash.webp" w={460} h={440} label="TRADING COSTS" sub="PRICE IMPACT" border={FX.red} /></div>
    <div style={{position: 'absolute', top: 830, width: '100%'}}><BigCounter to={1.61} dec={2} at={loc(ctx.ss(13)) + 1.6} color={FX.money} size={165} /></div>
    <div style={{position: 'absolute', top: 1025, width: '100%', display: 'flex', justifyContent: 'center', gap: 24}}>
      <div style={{...pop(f, fps, loc(ctx.ss(13)) + 2.8)}}><Chip green>HOLDERS GAINED</Chip></div>
      <div style={{...pop(f, fps, loc(ctx.ss(14)) + 1.2)}}><Chip red>$380K COSTS</Chip></div></div>
    <div style={{position: 'absolute', top: 1160, width: '100%'}}><BigCounter to={380} at={loc(ctx.ss(14)) + 1.8} prefix="$" suffix="K" color={FX.redSoft} size={140} /></div>
    <div style={{position: 'absolute', top: 1340, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(14)) + 3.0)}}><Chip>FEES + IMPACT + GAINS</Chip></div>
    <BottomBar left="+$1.61M HOLDERS" right="$380K COSTS" color="#7AA2FF" at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc08: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 15);
  const landAt = loc(ctx.ss(15)) + 1.4;
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#1A0608 0%,#2A0A0C 55%,#0A0505 100%)', overflow: 'hidden'}}><Push dur={ctx.se(16) - ctx.ss(15)}>
    <Dots />
    <Head text="13 MINUTES LATER — PAUSED" color={FX.red} />
    <div style={{position: 'absolute', left: 90, top: 320, transform: `translateX(${(1 - spring(f, fps, 0.2, 0.5)) * -110}px) rotate(-1.5deg)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="hylo/hylo_crash.webp" w={900} h={470} label="hyUSD" sub="$1.00 → $0.58" border={FX.red} /></div>
    <SharedStamp text="PAUSED" fallStartFrame={Math.max(0, Math.round(landAt * fps) - 8)} landFrame={Math.round(landAt * fps)} top={830} width={620} fontSize={84} color={FX.red} restRotation={-7} />
    <div style={{position: 'absolute', left: 90, top: 990, width: 900, height: 290, background: 'rgba(5,8,15,0.85)', border: `3px solid ${FX.red}`, borderRadius: 22, overflow: 'hidden', ...pop(f, fps, loc(ctx.ss(16)) + 1.2)}}>
      <span style={{position: 'absolute', left: 22, top: 24, fontFamily: FF, fontWeight: 900, fontSize: 27, letterSpacing: 2, color: FX.redSoft}}>hyUSD — PEG LOST</span>
      <ChartLine d="M70 70 L380 75 L620 150 L830 245" width={900} height={290} drawStartSec={loc(ctx.ss(16)) + 1.5} drawDurSec={1.6} stroke={FX.red} strokeWidth={11} dotColor={FX.gold} dotRadius={15} dotPulse fillD="M70 70 L380 75 L620 150 L830 245 L830 290 L70 290 Z" fillColor={FX.red} fillMaxOpacity={0.16} style={{position: 'absolute', left: 0, top: 0}} />
    </div>
    <div style={{position: 'absolute', top: 1320, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(16)) + 2.6)}}><Chip red>58 CENTS</Chip></div>
      <div style={{...pop(f, fps, loc(ctx.ss(15)) + 2.4)}}><Chip>13 MIN TO PAUSE</Chip></div></div>
    <BottomBar left="PAUSED +13 MIN" right="hyUSD 58c" color={FX.red} at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc09: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 17);
  return <AbsoluteFill style={{background: '#0A0A0C', overflow: 'hidden'}}><Push dur={ctx.se(18) - ctx.ss(17)} amt={0.03}>
    <Dots />
    <Head text="EVEN WITH THE FEES BACK" color="#9AA3B2" />
    <div style={{position: 'absolute', top: 330, width: '100%'}}><BigCounter to={2.5} dec={1} at={loc(ctx.ss(17)) + 2.6} color={FX.redSoft} size={200} /></div>
    <div style={{position: 'absolute', top: 565, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(17)) + 3.8)}}><Chip red>STILL SHORT</Chip></div>
    <div style={{position: 'absolute', left: 90, top: 670, transform: `translateY(${(1 - spring(f, fps, loc(ctx.ss(17)) + 1.0, 0.5)) * 80}px) rotate(1.5deg)`, opacity: spring(f, fps, loc(ctx.ss(17)) + 1.0, 0.5)}}>
      <ImgCard src="hylo/hylo_crash.webp" w={900} h={430} label="DEPOSITORS" sub="FACE THE SHORTFALL" border="#9AA3B2" /></div>
    <div style={{position: 'absolute', top: 1145, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(ctx.ss(18)) + 0.6)}}><StampTxt size={48}>DEPOSITORS PAY</StampTxt></div>
    <div style={{position: 'absolute', top: 1290, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(17)) + 0.8)}}><Chip>ALL FEES RETURNED?</Chip></div>
      <div style={{...pop(f, fps, loc(ctx.ss(18)) + 1.6)}}><Chip red>~$2.5M HOLE</Chip></div></div>
    <BottomBar left="~$2.5M SHORT" right="DEPOSITORS" color={FX.red} at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc10: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 19);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#04252B 0%,#06202E 55%,#030D18 100%)', overflow: 'hidden'}}><Push dur={ctx.se(20) - ctx.ss(19)}>
    <Dots /><Orb size={600} color="rgba(20,220,200,0.4)" drift={{x: 28, y: 20, durSec: 9}} style={{top: -180, right: -160}} opacity={0.2} />
    <Head text="THE BOUNTY OFFER" color="#14DCC8" />
    <div style={{position: 'absolute', left: 90, top: 320, transform: `translateX(${(1 - spring(f, fps, 0.2, 0.5)) * 110}px) rotate(1.5deg)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="hylo/hylo_bounty.webp" w={900} h={470} label="10% BOUNTY" sub="48 HOURS" border="#14DCC8" /></div>
    <div style={{position: 'absolute', top: 830, width: '100%'}}><BigCounter to={10} at={loc(ctx.ss(19)) + 1.2} prefix="" suffix="%" color="#14DCC8" size={170} /></div>
    <div style={{position: 'absolute', top: 1035, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(20)) + 0.4)}}><Chip green>RETURN 90%</Chip></div>
      <div style={{...pop(f, fps, loc(ctx.ss(20)) + 1.2)}}><Chip gold>48 HOURS</Chip></div></div>
    <div style={{position: 'absolute', top: 1170, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(ctx.ss(20)) + 2.0)}}><StampTxt color="#14DCC8" size={46}>NO FURTHER ACTION</StampTxt></div>
    <div style={{position: 'absolute', top: 1315, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(20)) + 2.8)}}><Chip>KEEP 10%, RETURN 90%</Chip></div>
    <BottomBar left="10% BOUNTY" right="48H DEADLINE" color="#14DCC8" at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc11: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 21);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#1B1040 0%,#120A2E 55%,#07051A 100%)', overflow: 'hidden'}}><Push dur={ctx.last + 0.28 - ctx.ss(21)}>
    <Dots /><Orb size={620} color="rgba(150,110,255,0.45)" drift={{x: 34, y: 22, durSec: 9}} style={{top: -190, right: -170}} opacity={0.22} />
    <Head text="THE QUESTION" color="#966EFF" />
    <div style={{position: 'absolute', left: 90, top: 330, transform: `translateY(${(1 - spring(f, fps, 0.2, 0.5)) * 70}px)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="hylo/hylo_bounty.webp" w={900} h={460} label="WHO SHOULD KEEP THE FEES?" sub="PROTOCOL OR USERS?" border="#966EFF" /></div>
    <div style={{position: 'absolute', top: 845, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box', ...rise(f, fps, loc(ctx.ss(21)) + 0.8, 36)}}>
      <div style={{fontFamily: FB, fontSize: 88, lineHeight: 1.12, color: '#FFF'}}>SHOULD A PROTOCOL KEEP<br /><span style={{color: FX.gold}}>FEES FROM ITS OWN HACK?</span></div></div>
    <div style={{position: 'absolute', top: 1125, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(21)) + 2.6)}}><Chip gold>COMMENT BELOW</Chip></div>
    <div style={{position: 'absolute', top: 1255, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', ...pop(f, fps, loc(ctx.ss(22)))}}>
      <div style={{background: FX.red, color: '#FFF', fontFamily: FF, fontWeight: 900, fontSize: 40, letterSpacing: 3, padding: '18px 44px', borderRadius: 999}}>SUBSCRIBE</div>
      <div style={{marginTop: 16, fontFamily: FF, fontWeight: 800, fontSize: 27, letterSpacing: 4, color: FX.ink}}>ON TOP DOCUMENTARY</div></div>
  </Push></AbsoluteFill>;
};
export const HyloShort: React.FC<{words: Word[]}> = ({words}) => {
  const ctx = makeCtx(words);
  const spans: [number, number, React.FC<{ctx: Ctx}>][] = [
    [1, 2, Sc01], [3, 4, Sc02], [5, 6, Sc03], [7, 8, Sc04], [9, 10, Sc05],
    [11, 12, Sc06], [13, 14, Sc07], [15, 16, Sc08], [17, 18, Sc09], [19, 20, Sc10], [21, 22, Sc11],
  ];
  return <AbsoluteFill style={{background: '#07030A'}}>
    {spans.map(([a, b, Sc], i) => {
      const from = Math.round(ctx.ss(a) * 60) - (i ? 3 : 0);
      const end = b === 22 ? ctx.last + 0.28 : ctx.se(b);
      const dur = Math.max(30, Math.round(end * 60) - from + 3);
      return <Sequence key={i} from={Math.max(0, from)} durationInFrames={dur}><Sc ctx={ctx} /></Sequence>;
    })}
    <CaptionBar words={words} />
  </AbsoluteFill>;
};
