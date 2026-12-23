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

/* 84 KFC Restaurants Are Closing by Christmas — EN + Hinglish, same visuals.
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
const KEYWORDS = new Set(['eighty-four','kfc','bankruptcy','ten','christmas','bankrupt','franchise','operator','november','chapter','eleven','seventy-five','nine','judge','december','florida','illinois','mississippi','tennessee','virginia','lockboxes','landlords','collapse','revenue','labor','rent','climbing','seventy','leases','selling','july','october','hearing','bids','january','auction','brand','workers','closing','blame','subscribe','documentary','chaurasi','dus','bankrupt','franchise','solah','pachhattar','nau','chaubees','lockbox','chaabiyan','landlord','revenue','sattar','bechne','chaudah','neelami','brand','workers','blame']);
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
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#3A0606 0%,#220404 55%,#0D0202 100%)', overflow: 'hidden'}}><Push dur={ctx.se(2) - ctx.ss(1)}>
    <Dots /><Orb size={620} color="rgba(255,60,40,0.45)" drift={{x: 34, y: 22, durSec: 9}} style={{top: -190, right: -170}} opacity={0.22} />
    <Head text="84 KFC RESTAURANTS — COURT" color={FX.red} />
    <div style={{position: 'absolute', left: 90, top: 320, transform: `translateX(${(1 - spring(f, fps, 0.15, 0.5)) * -110}px) rotate(-1.5deg)`, opacity: spring(f, fps, 0.15, 0.5)}}>
      <ImgCard src="kfc/kfc_closed.webp" w={900} h={500} label="KFC RESTAURANTS" sub="84 IN COURT" border={FX.red} /></div>
    <div style={{position: 'absolute', top: 845, width: '100%'}}><BigCounter to={84} at={loc(ctx.ss(1)) + 0.4} prefix="" suffix="" color={FX.redSoft} size={185} /></div>
    <div style={{position: 'absolute', top: 1045, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(ctx.ss(1)) + 1.8)}}><StampTxt>BANKRUPTCY COURT</StampTxt></div>
    <div style={{position: 'absolute', top: 1175, width: '100%'}}><BigCounter to={10} at={loc(ctx.ss(2)) + 0.3} prefix="" suffix=" CLOSING" color={FX.gold} size={140} /></div>
    <div style={{position: 'absolute', top: 1350, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(2)) + 1.3)}}><Chip gold>BY CHRISTMAS EVE</Chip></div>
    <BottomBar left="84 IN COURT" right="10 BY DEC 24" color={FX.red} at={1.0} />
  </Push></AbsoluteFill>;
};
const Sc02: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 3);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#33200A 0%,#241605 55%,#120A02 100%)', overflow: 'hidden'}}><Push dur={ctx.se(4) - ctx.ss(3)}>
    <Dots /><Orb size={600} color="rgba(255,170,60,0.4)" drift={{x: -30, y: 26, durSec: 10}} style={{top: -180, left: -160}} opacity={0.2} />
    <Head text="WAIT — WHO IS BANKRUPT?" color="#FF9A3C" />
    <div style={{position: 'absolute', left: 60, top: 330, transform: `translateX(${(1 - spring(f, fps, 0.2, 0.5)) * -110}px) rotate(-2deg)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="kfc/kfc_closed.webp" w={460} h={440} label="KFC BRAND" sub="NOT BANKRUPT" border={FX.money} /></div>
    <div style={{position: 'absolute', left: 560, top: 330, transform: `translateX(${(1 - spring(f, fps, 0.6, 0.5)) * 110}px) rotate(2deg)`, opacity: spring(f, fps, 0.6, 0.5)}}>
      <ImgCard src="kfc/kfc_court.webp" w={460} h={440} label="TASTY CHICK'N" sub="OPERATOR" border={FX.red} /></div>
    <div style={{position: 'absolute', top: 815, width: '100%', textAlign: 'center', padding: '0 30px', boxSizing: 'border-box'}}>
      <KineticType words={[{text: 'NOT', color: FX.money}, {text: 'KFC', color: '#FFF'}, {text: 'ITSELF', color: FX.gold}]} startSec={loc(ctx.ss(3)) + 0.5} staggerSec={0.3} risePx={38} fontSize={110} letterSpacing={2} style={{fontFamily: FB, lineHeight: 1.05}} /></div>
    <div style={{position: 'absolute', top: 970, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(4)) + 0.4)}}><Chip red>FRANCHISE OPERATOR</Chip></div>
      <div style={{...pop(f, fps, loc(ctx.ss(4)) + 1.2)}}><Chip>TASTY CHICK'N LLC</Chip></div></div>
    <div style={{position: 'absolute', top: 1105, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(ctx.ss(4)) + 2.0)}}><StampTxt size={50}>FRANCHISEE BANKRUPT</StampTxt></div>
    <div style={{position: 'absolute', top: 1265, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(4)) + 2.4)}}><Chip green>BRAND SURVIVES</Chip></div>
      <div style={{...pop(f, fps, loc(ctx.ss(4)) + 2.8)}}><Chip red>OPERATOR IN COURT</Chip></div></div>
    <BottomBar left="KFC = BRAND" right="OPERATOR = DEBTOR" color="#FF9A3C" at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc03: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 5);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#101828 0%,#0A1220 55%,#05080F 100%)', overflow: 'hidden'}}><Push dur={ctx.se(6) - ctx.ss(5)}>
    <Dots /><Orb size={600} color="rgba(90,140,255,0.4)" drift={{x: 28, y: 20, durSec: 9}} style={{top: -180, right: -160}} opacity={0.2} />
    <Head text="NOV 16 — CHAPTER 11 FILED" color="#7AA2FF" />
    <div style={{position: 'absolute', left: 90, top: 320, transform: `translateY(${(1 - spring(f, fps, 0.2, 0.5)) * 80}px) rotate(1.5deg)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="kfc/kfc_court.webp" w={900} h={480} label="CHAPTER 11" sub="TEXAS COURT" border="#7AA2FF" /></div>
    <div style={{position: 'absolute', top: 830, width: '100%', display: 'flex', justifyContent: 'center', gap: 24}}>
      <div style={{...pop(f, fps, loc(ctx.ss(6)) + 0.3)}}><Chip gold>75 KFC</Chip></div>
      <div style={{...pop(f, fps, loc(ctx.ss(6)) + 1.0)}}><Chip gold>+ 9 KFC / TACO BELL</Chip></div></div>
    <div style={{position: 'absolute', top: 965, width: '100%'}}><BigCounter to={75} at={loc(ctx.ss(6)) + 0.5} prefix="" suffix=" KFC" color={FX.gold} size={165} /></div>
    <div style={{position: 'absolute', top: 1165, width: '100%'}}><BigCounter to={9} at={loc(ctx.ss(6)) + 1.8} prefix="+ " suffix=" COMBOS" color={FX.cyan} size={135} /></div>
    <div style={{position: 'absolute', top: 1340, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(ctx.ss(6)) + 2.8)}}><StampTxt color="#7AA2FF" size={46}>= 84 RESTAURANTS</StampTxt></div>
    <BottomBar left="NOV 16, 2026" right="75 + 9 = 84" color="#7AA2FF" at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc04: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 7);
  const states = ['FLORIDA', 'ILLINOIS', 'MISSISSIPPI', 'TENNESSEE', 'VIRGINIA'];
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#2A0A06 0%,#1A0608 55%,#0A0305 100%)', overflow: 'hidden'}}><Push dur={ctx.se(8) - ctx.ss(7)}>
    <Dots /><Orb size={600} color="rgba(255,90,40,0.4)" drift={{x: -26, y: 20, durSec: 9}} style={{top: -180, left: -160}} opacity={0.2} />
    <Head text="THE JUDGE'S ORDER" color={FX.red} />
    <div style={{position: 'absolute', top: 325, width: '100%'}}><BigCounter to={10} at={loc(ctx.ss(7)) + 0.5} prefix="" suffix=" CLOSED" color={FX.redSoft} size={185} /></div>
    <div style={{position: 'absolute', top: 535, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(ctx.ss(7)) + 1.8)}}><StampTxt size={52}>BY DECEMBER 24</StampTxt></div>
    <div style={{position: 'absolute', top: 675, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22}}>
      {states.map((s, i) => <div key={s} style={{...rise(f, fps, loc(ctx.ss(8)) + 0.2 + i * 0.45, 30)}}><Chip red>{i + 1}. {s}</Chip></div>)}
    </div>
    <div style={{position: 'absolute', top: 1225, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(ctx.ss(8)) + 2.6)}}><StampTxt size={52}>5 STATES — 10 DOORS</StampTxt></div>
    <BottomBar left="5 STATES HIT" right="DEC 24 DEADLINE" color={FX.red} at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc05: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 9);
  return <AbsoluteFill style={{background: '#0A0A0C', overflow: 'hidden'}}><Push dur={ctx.se(10) - ctx.ss(9)} amt={0.03}>
    <Dots />
    <Head text="KEYS IN LOCKBOXES" color="#9AA3B2" />
    <div style={{position: 'absolute', left: 90, top: 320, transform: `translateY(${(1 - spring(f, fps, 0.2, 0.5)) * -120}px)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="kfc/kfc_closed.webp" w={900} h={500} label="DOORS CLOSED" sub="KEYS LEFT BEHIND" border="#9AA3B2" /></div>
    <div style={{position: 'absolute', top: 855, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(ctx.ss(9)) + 1.2)}}><StampTxt size={50}>✕ NO LONGER OPENING</StampTxt></div>
    <div style={{position: 'absolute', top: 1000, width: '100%', textAlign: 'center', padding: '0 30px', boxSizing: 'border-box'}}>
      <KineticType words={[{text: 'LANDLORDS', color: '#FFF'}, {text: 'GET IT', color: FX.gold}, {text: 'BACK', color: FX.redSoft}]} startSec={loc(ctx.ss(10)) + 0.8} staggerSec={0.32} risePx={38} fontSize={104} letterSpacing={2} style={{fontFamily: FB, lineHeight: 1.05}} /></div>
    <div style={{position: 'absolute', top: 1180, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(10)) + 1.8)}}><Chip>EMPTY STOREFRONT</Chip></div>
      <div style={{...pop(f, fps, loc(ctx.ss(10)) + 2.4)}}><Chip red>LEASE REJECTED</Chip></div></div>
    <BottomBar left="KEYS RETURNED" right="SPACE BACK" color="#9AA3B2" at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc06: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 11);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#062A33 0%,#0A1E3A 55%,#050D1F 100%)', overflow: 'hidden'}}><Push dur={ctx.se(12) - ctx.ss(11)}>
    <Dots /><Orb size={600} color="rgba(53,196,232,0.4)" drift={{x: 28, y: 20, durSec: 9}} style={{top: -180, right: -160}} opacity={0.2} />
    <Head text="WHY DID IT COLLAPSE?" color={FX.cyan} />
    <div style={{position: 'absolute', left: 90, top: 330, width: 900, height: 320, background: 'rgba(5,8,15,0.85)', border: `3px solid ${FX.red}`, borderRadius: 22, overflow: 'hidden', ...pop(f, fps, loc(ctx.ss(12)) + 0.2)}}>
      <span style={{position: 'absolute', left: 22, top: 24, fontFamily: FF, fontWeight: 900, fontSize: 27, letterSpacing: 2, color: FX.redSoft}}>REVENUE — FALLING</span>
      <ChartLine d="M70 80 L330 150 L580 225 L830 285" width={900} height={320} drawStartSec={loc(ctx.ss(12)) + 0.5} drawDurSec={1.6} stroke={FX.red} strokeWidth={11} dotColor={FX.gold} dotRadius={15} dotPulse fillD="M70 80 L330 150 L580 225 L830 285 L830 320 L70 320 Z" fillColor={FX.red} fillMaxOpacity={0.16} style={{position: 'absolute', left: 0, top: 0}} />
    </div>
    <div style={{position: 'absolute', left: 90, top: 690, width: 900, height: 320, background: 'rgba(5,8,15,0.85)', border: `3px solid ${FX.gold}`, borderRadius: 22, overflow: 'hidden', ...pop(f, fps, loc(ctx.ss(12)) + 1.6)}}>
      <span style={{position: 'absolute', left: 22, top: 24, fontFamily: FF, fontWeight: 900, fontSize: 27, letterSpacing: 2, color: FX.gold}}>COSTS — CLIMBING</span>
      <ChartLine d="M70 285 L330 225 L580 150 L830 80" width={900} height={320} drawStartSec={loc(ctx.ss(12)) + 1.9} drawDurSec={1.6} stroke={FX.gold} strokeWidth={11} dotColor={FX.redSoft} dotRadius={15} dotPulse fillD="M70 285 L330 225 L580 150 L830 80 L830 320 L70 320 Z" fillColor={FX.gold} fillMaxOpacity={0.16} style={{position: 'absolute', left: 0, top: 0}} />
    </div>
    <div style={{position: 'absolute', top: 1050, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(12)) + 2.2)}}><Chip gold>LABOR ↑</Chip></div>
      <div style={{...pop(f, fps, loc(ctx.ss(12)) + 2.7)}}><Chip gold>RENT ↑</Chip></div>
      <div style={{...pop(f, fps, loc(ctx.ss(12)) + 3.2)}}><Chip gold>OPERATING ↑</Chip></div></div>
    <div style={{position: 'absolute', top: 1185, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(ctx.ss(12)) + 3.8)}}><StampTxt size={48}>THE SQUEEZE</StampTxt></div>
    <div style={{position: 'absolute', top: 1335, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(12)) + 3.4)}}><Chip red>REVENUE ↓</Chip></div>
      <div style={{...pop(f, fps, loc(ctx.ss(12)) + 3.6)}}><Chip gold>COSTS ↑</Chip></div></div>
    <BottomBar left="SALES DOWN" right="COSTS UP" color={FX.cyan} at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc07: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 13);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#23272E 0%,#191C21 55%,#101216 100%)', overflow: 'hidden'}}><Push dur={ctx.se(14) - ctx.ss(13)} amt={0.03}>
    <Dots />
    <Head text="70 LEASES ON THE LIST" color="#9AA3B2" />
    <div style={{position: 'absolute', top: 330, width: '100%'}}><BigCounter to={70} at={loc(ctx.ss(13)) + 0.8} prefix="" suffix=" LEASES" color={FX.redSoft} size={180} /></div>
    <div style={{position: 'absolute', left: 90, top: 560, transform: `translateX(${(1 - spring(f, fps, loc(ctx.ss(13)) + 1.6, 0.5)) * -110}px) rotate(-1.5deg)`, opacity: spring(f, fps, loc(ctx.ss(13)) + 1.6, 0.5)}}>
      <ImgCard src="kfc/kfc_court.webp" w={900} h={460} label="LEASE-DROP LIST" sub="COURT FILINGS" border={FX.red} /></div>
    <div style={{position: 'absolute', top: 1060, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(ctx.ss(14)) + 0.6)}}><StampTxt size={50}>MORE COULD FOLLOW</StampTxt></div>
    <div style={{position: 'absolute', top: 1205, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(14)) + 1.4)}}><Chip red>FIRST 10 — ORDERED</Chip></div>
      <div style={{...pop(f, fps, loc(ctx.ss(14)) + 2.0)}}><Chip>70 — AT RISK</Chip></div></div>
    <BottomBar left="10 ORDERED" right="70 AT RISK" color="#9AA3B2" at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc08: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 15);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#141040 0%,#0D0A2E 55%,#060418 100%)', overflow: 'hidden'}}><Push dur={ctx.se(16) - ctx.ss(15)}>
    <Dots /><Orb size={620} color="rgba(120,90,255,0.45)" drift={{x: -34, y: 22, durSec: 9}} style={{top: -190, left: -170}} opacity={0.22} />
    <Head text="IT TRIED TO SELL FIRST" color="#8A6CFF" />
    <div style={{position: 'absolute', left: 90, top: 320, transform: `translateY(${(1 - spring(f, fps, 0.2, 0.5)) * 80}px) rotate(1.5deg)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="kfc/kfc_auction.webp" w={900} h={500} label="FOR SALE" sub="WHOLE PORTFOLIO" border="#8A6CFF" /></div>
    <div style={{position: 'absolute', top: 860, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(16)) + 0.6)}}><Chip gold>JULY — BUYER TALKS</Chip></div></div>
    <div style={{position: 'absolute', top: 985, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(16)) + 1.8)}}><Chip>OCTOBER — SALE PROCESS</Chip></div></div>
    <div style={{position: 'absolute', top: 1115, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(ctx.ss(16)) + 2.8)}}><StampTxt color="#8A6CFF" size={48}>BEFORE BANKRUPTCY</StampTxt></div>
    <div style={{position: 'absolute', top: 1275, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(16)) + 3.1)}}><Chip>NO BUYER YET</Chip></div>
      <div style={{...pop(f, fps, loc(ctx.ss(16)) + 3.5)}}><Chip red>THEN — COURT</Chip></div></div>
    <BottomBar left="JULY TALKS" right="OCTOBER SALE" color="#8A6CFF" at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc09: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 17);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#0A2A1A 0%,#0C2418 55%,#04120A 100%)', overflow: 'hidden'}}><Push dur={ctx.se(18) - ctx.ss(17)}>
    <Dots /><Orb size={600} color="rgba(62,217,126,0.4)" drift={{x: 28, y: 20, durSec: 9}} style={{top: -180, right: -160}} opacity={0.2} />
    <Head text="DEC 14 — THE HEARING" color={FX.money} />
    <div style={{position: 'absolute', left: 90, top: 320, transform: `translateX(${(1 - spring(f, fps, 0.2, 0.5)) * 110}px) rotate(-1.5deg)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="kfc/kfc_auction.webp" w={900} h={470} label="AUCTION AHEAD" sub="JANUARY" border={FX.money} /></div>
    <div style={{position: 'absolute', top: 825, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(ctx.ss(17)) + 0.8)}}><StampTxt color={FX.money} size={50}>DEC 14 HEARING</StampTxt></div>
    <div style={{position: 'absolute', top: 970, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(18)) + 0.8)}}><Chip green>JAN 10 — BIDS DUE</Chip></div></div>
    <div style={{position: 'absolute', top: 1100, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(18)) + 2.0)}}><Chip gold>JAN 19 — AUCTION</Chip></div></div>
    <div style={{position: 'absolute', top: 1235, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(18)) + 3.0)}}><Chip>MORE CLOSURES DECIDED</Chip></div>
    <div style={{position: 'absolute', top: 1360, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(ctx.ss(18)) + 3.0)}}><StampTxt color={FX.gold} size={42}>WHO BUYS THE REST?</StampTxt></div>
    <BottomBar left="DEC 14 HEARING" right="JAN 19 AUCTION" color={FX.money} at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc10: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 19);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#1B1040 0%,#120A2E 55%,#07051A 100%)', overflow: 'hidden'}}><Push dur={ctx.last + 0.28 - ctx.ss(19)}>
    <Dots /><Orb size={620} color="rgba(150,110,255,0.45)" drift={{x: 34, y: 22, durSec: 9}} style={{top: -190, right: -170}} opacity={0.22} />
    <Head text="WHO PAYS THE PRICE?" color="#966EFF" />
    <div style={{position: 'absolute', left: 90, top: 315, transform: `translateY(${(1 - spring(f, fps, 0.2, 0.5)) * 70}px)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="kfc/kfc_closed.webp" w={900} h={430} label="BRAND SURVIVES" sub="PEOPLE PAY" border="#966EFF" /></div>
    <div style={{position: 'absolute', top: 785, width: '100%', display: 'flex', justifyContent: 'center', gap: 18}}>
      <div style={{...pop(f, fps, loc(ctx.ss(19)) + 1.2)}}><Chip>OWNERS</Chip></div>
      <div style={{...pop(f, fps, loc(ctx.ss(19)) + 1.7)}}><Chip>WORKERS</Chip></div>
      <div style={{...pop(f, fps, loc(ctx.ss(19)) + 2.2)}}><Chip>LANDLORDS</Chip></div></div>
    <div style={{position: 'absolute', top: 905, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box', ...rise(f, fps, loc(ctx.ss(20)) + 0.4, 36)}}>
      <div style={{fontFamily: FB, fontSize: 80, lineHeight: 1.12, color: '#FFF'}}>CHRISTMAS EVE =<br /><span style={{color: FX.gold}}>CLOSING DATE</span></div></div>
    <div style={{position: 'absolute', top: 1115, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box', ...rise(f, fps, loc(ctx.ss(21)) + 0.4, 36)}}>
      <div style={{fontFamily: FB, fontSize: 68, lineHeight: 1.15, color: '#FFF'}}>BLAME KFC — OR THE<br /><span style={{color: FX.redSoft}}>FRANCHISE OWNER?</span></div></div>
    <div style={{position: 'absolute', top: 1310, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', ...pop(f, fps, loc(ctx.ss(22)))}}>
      <div style={{background: FX.red, color: '#FFF', fontFamily: FF, fontWeight: 900, fontSize: 40, letterSpacing: 3, padding: '18px 44px', borderRadius: 999}}>SUBSCRIBE</div>
      <div style={{marginTop: 16, fontFamily: FF, fontWeight: 800, fontSize: 27, letterSpacing: 4, color: FX.ink}}>ON TOP DOCUMENTARY</div></div>
    <div style={{position: 'absolute', top: 1520, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(22)) + 0.6)}}><Chip gold>COMMENT BELOW</Chip></div>
  </Push></AbsoluteFill>;
};
export const KfcShort: React.FC<{words: Word[]}> = ({words}) => {
  const ctx = makeCtx(words);
  const spans: [number, number, React.FC<{ctx: Ctx}>][] = [
    [1, 2, Sc01], [3, 4, Sc02], [5, 6, Sc03], [7, 8, Sc04], [9, 10, Sc05],
    [11, 12, Sc06], [13, 14, Sc07], [15, 16, Sc08], [17, 18, Sc09], [19, 22, Sc10],
  ];
  return <AbsoluteFill style={{background: '#0D0202'}}>
    {spans.map(([a, b, Sc], i) => {
      const from = Math.round(ctx.ss(a) * 60) - (i ? 3 : 0);
      const end = b === 22 ? ctx.last + 0.28 : ctx.se(b);
      const dur = Math.max(30, Math.round(end * 60) - from + 3);
      return <Sequence key={i} from={Math.max(0, from)} durationInFrames={dur}><Sc ctx={ctx} /></Sequence>;
    })}
    <CaptionBar words={words} />
  </AbsoluteFill>;
};
