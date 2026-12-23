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

/* Magic Rejected $10 Billion to Quit AI — EN + Hinglish, same visuals.
 * Adapted from fable5-short/ftx-short reference pattern (Counter, KineticType,
 * ChartLine dot-on-tip, shared Stamp, CaptionBar). Opus suggest: number-counter.
 * Backgrounds React code only, scene-matched violet/gold/teal. Captions 2-3 words,
 * white badge, yellow keywords. Data zone y<=1560, captions bottom. */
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
const KEYWORDS = new Set(['ten','billion','ceo','no','quit','magic','francisco','coding','december','pivot','raised','sixty-eight','million','valued','claims','efficient','unverified','venture','headline','valuation','lock','hypocritical','pause','refused','brutal','third','cut','severance','sold','longrun','alignment','apollo','evaluate','governments','audit','licensing','gpu','reject','slow','subscribe','documentary','dus','mana','chor','nau','athsath','dawa','guna','inkaar','keemat','tihai','chhe','bik','thukra']);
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
const VIO = '#9B6CFF'; const TEAL = '#2DD4BF';

const Sc01: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 1);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#241040 0%,#160A2E 55%,#0A0518 100%)', overflow: 'hidden'}}><Push dur={ctx.se(2) - ctx.ss(1)}>
    <Dots /><Orb size={620} color="rgba(155,108,255,0.5)" drift={{x: 34, y: 22, durSec: 9}} style={{top: -190, right: -170}} opacity={0.24} />
    <Head text="MAGIC — $10 BILLION OFFER" color={VIO} />
    <div style={{position: 'absolute', left: 90, top: 320, transform: `translateX(${(1 - spring(f, fps, 0.15, 0.5)) * -110}px) rotate(-1.5deg)`, opacity: spring(f, fps, 0.15, 0.5)}}>
      <ImgCard src="magic/magic_reject.webp" w={900} h={500} label="THE OFFER" sub="VENTURE MONEY" border={FX.gold} /></div>
    <div style={{position: 'absolute', top: 855, width: '100%'}}><BigCounter to={10} at={loc(ctx.ss(1)) + 1.2} prefix="$" suffix="B" color={FX.gold} size={190} /></div>
    <div style={{position: 'absolute', top: 1075, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(ctx.ss(2)) + 0.7)}}><StampTxt size={72}>HE SAID NO</StampTxt></div>
    <div style={{position: 'absolute', top: 1235, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(2)) + 1.7)}}><Chip red>QUIT THE RACE</Chip></div>
      <div style={{...pop(f, fps, loc(ctx.ss(2)) + 2.3)}}><Chip>FRONTIER AI</Chip></div></div>
    <BottomBar left="$10B OFFERED" right="REJECTED" color={VIO} at={1.0} />
  </Push></AbsoluteFill>;
};
const Sc02: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 3);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#0A1E3A 0%,#0D1430 55%,#050818 100%)', overflow: 'hidden'}}><Push dur={ctx.se(4) - ctx.ss(3)}>
    <Dots /><Orb size={600} color="rgba(53,196,232,0.4)" drift={{x: -30, y: 26, durSec: 10}} style={{top: -180, left: -160}} opacity={0.2} />
    <Head text="MAGIC — SAN FRANCISCO" color={FX.cyan} />
    <div style={{position: 'absolute', left: 90, top: 320, transform: `translateX(${(1 - spring(f, fps, 0.2, 0.5)) * 110}px) rotate(1.5deg)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="magic/magic_core.webp" w={900} h={500} label="MAGIC" sub="CODING MODELS" border={VIO} /></div>
    <div style={{position: 'absolute', top: 860, width: '100%', textAlign: 'center', padding: '0 30px', boxSizing: 'border-box'}}>
      <KineticType words={[{text: 'CODING', color: '#FFF'}, {text: 'MODELS', color: FX.cyan}]} startSec={loc(ctx.ss(3)) + 1.8} staggerSec={0.3} risePx={38} fontSize={110} letterSpacing={2} style={{fontFamily: FB, lineHeight: 1.05}} /></div>
    <div style={{position: 'absolute', top: 1015, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(4)) + 0.2)}}><Chip gold>DECEMBER 9</Chip></div>
      <div style={{...pop(f, fps, loc(ctx.ss(4)) + 0.9)}}><Chip>ANNOUNCEMENT</Chip></div></div>
    <div style={{position: 'absolute', top: 1145, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(ctx.ss(4)) + 1.7)}}><StampTxt color={VIO} size={60}>COMPLETE PIVOT</StampTxt></div>
    <BottomBar left="DEC 9, 2026" right="THE PIVOT" color={FX.cyan} at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc03: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 5);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#2E2205 0%,#241A04 55%,#120D02 100%)', overflow: 'hidden'}}><Push dur={ctx.se(6) - ctx.ss(5)}>
    <Dots /><Orb size={600} color="rgba(245,197,24,0.4)" drift={{x: 28, y: 20, durSec: 9}} style={{top: -180, right: -160}} opacity={0.2} />
    <Head text="THE MONEY ALREADY IN" color={FX.gold} />
    <div style={{position: 'absolute', top: 330, width: '100%'}}><BigCounter to={768} at={loc(ctx.ss(5)) + 1.0} prefix="$" suffix="M" color={FX.gold} size={200} /></div>
    <div style={{position: 'absolute', top: 565, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(5)) + 2.0)}}><Chip gold>RAISED FROM INVESTORS</Chip></div>
    <div style={{position: 'absolute', left: 90, top: 675, width: 900, height: 300, background: 'rgba(5,8,15,0.85)', border: `3px solid ${FX.gold}`, borderRadius: 22, overflow: 'hidden', ...pop(f, fps, loc(ctx.ss(6)) + 0.1)}}>
      <span style={{position: 'absolute', left: 22, top: 24, fontFamily: FF, fontWeight: 900, fontSize: 27, letterSpacing: 2, color: FX.gold}}>VALUATION — CLIMBING</span>
      <ChartLine d="M70 240 L330 185 L580 115 L830 55" width={900} height={300} drawStartSec={loc(ctx.ss(6)) + 0.4} drawDurSec={1.6} stroke={FX.gold} strokeWidth={11} dotColor={VIO} dotRadius={15} dotPulse fillD="M70 240 L330 185 L580 115 L830 55 L830 300 L70 300 Z" fillColor={FX.gold} fillMaxOpacity={0.16} style={{position: 'absolute', left: 0, top: 0}} />
    </div>
    <div style={{position: 'absolute', top: 1015, width: '100%'}}><BigCounter to={2.75} dec={2} at={loc(ctx.ss(6)) + 1.4} prefix="$" suffix="B" color="#FFF" size={175} /></div>
    <div style={{position: 'absolute', top: 1225, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(6)) + 2.5)}}><Chip>LAST VALUATION</Chip></div>
    <BottomBar left="$768M RAISED" right="$2.75B VALUE" color={FX.gold} at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc04: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 7);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#062A26 0%,#0A2030 55%,#04141A 100%)', overflow: 'hidden'}}><Push dur={ctx.se(8) - ctx.ss(7)}>
    <Dots /><Orb size={600} color="rgba(45,212,191,0.4)" drift={{x: -26, y: 20, durSec: 9}} style={{top: -180, left: -160}} opacity={0.2} />
    <Head text="THE CLAIM — 10X EFFICIENT" color={TEAL} />
    <div style={{position: 'absolute', left: 90, top: 320, transform: `translateY(${(1 - spring(f, fps, 0.2, 0.5)) * 80}px) rotate(-1.5deg)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="magic/magic_gpu.webp" w={900} h={470} label="TRAINING RUNS" sub="MAGIC CLAIM" border={TEAL} /></div>
    <div style={{position: 'absolute', top: 830, width: '100%'}}><BigCounter to={10} at={loc(ctx.ss(7)) + 2.2} prefix="" suffix="x" color={TEAL} size={200} /></div>
    <div style={{position: 'absolute', top: 1065, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(7)) + 3.4)}}><Chip>VS LEADING OPEN MODELS</Chip></div></div>
    <div style={{position: 'absolute', top: 1195, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(ctx.ss(8)) + 0.3)}}><StampTxt color={FX.amber} size={52}>CLAIM — UNVERIFIED</StampTxt></div>
    <BottomBar left="10x CLAIM" right="UNVERIFIED" color={TEAL} at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc05: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 9);
  const landAt = loc(ctx.ss(10)) + 1.5;
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#331A05 0%,#241205 55%,#140A02 100%)', overflow: 'hidden'}}><Push dur={ctx.se(10) - ctx.ss(9)}>
    <Dots /><Orb size={600} color="rgba(240,161,60,0.45)" drift={{x: 28, y: 20, durSec: 9}} style={{top: -180, right: -160}} opacity={0.2} />
    <Head text="THE $10 BILLION OFFER" color={FX.amber} />
    <div style={{position: 'absolute', left: 90, top: 320, transform: `translateX(${(1 - spring(f, fps, 0.2, 0.5)) * -110}px) rotate(1.5deg)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="magic/magic_reject.webp" w={900} h={500} label="VENTURE OFFER" sub="HEADLINE VALUATION" border={FX.amber} /></div>
    <div style={{position: 'absolute', top: 855, width: '100%'}}><BigCounter to={10} at={loc(ctx.ss(9)) + 1.8} prefix="$" suffix="B" color={FX.gold} size={190} /></div>
    <div style={{position: 'absolute', top: 1075, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(9)) + 3.0)}}><Chip gold>HEADLINE VALUATION</Chip></div></div>
    <SharedStamp text="OLD PATH" fallStartFrame={Math.max(0, Math.round(landAt * fps) - 8)} landFrame={Math.round(landAt * fps)} top={1205} width={640} fontSize={80} color={FX.red} restRotation={-6} />
    <BottomBar left="TAKE IT = LOCKED IN" right="OLD PATH" color={FX.amber} at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc06: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 11);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#1A0A30 0%,#120826 55%,#08041A 100%)', overflow: 'hidden'}}><Push dur={ctx.se(12) - ctx.ss(11)}>
    <Dots /><Orb size={620} color="rgba(155,108,255,0.45)" drift={{x: -34, y: 22, durSec: 9}} style={{top: -190, left: -170}} opacity={0.22} />
    <Head text="WHY HE REFUSED" color={VIO} />
    <div style={{position: 'absolute', left: 60, top: 340, transform: `translateY(${(1 - spring(f, fps, 0.2, 0.5)) * 80}px) rotate(-2deg)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="magic/magic_shield.webp" w={460} h={440} label="PAUSE" sub="ASK THE LABS" border={FX.money} /></div>
    <div style={{position: 'absolute', left: 560, top: 340, transform: `translateY(${(1 - spring(f, fps, 0.9, 0.5)) * 80}px) rotate(2deg)`, opacity: spring(f, fps, 0.9, 0.5)}}>
      <ImgCard src="magic/magic_core.webp" w={460} h={440} label="RACE" sub="CATCH THEM" border={FX.red} /></div>
    <div style={{position: 'absolute', top: 830, width: '100%', textAlign: 'center', padding: '0 30px', boxSizing: 'border-box'}}>
      <KineticType words={[{text: 'HYPOCRITICAL', color: FX.redSoft}]} startSec={loc(ctx.ss(11)) + 1.6} staggerSec={0.3} risePx={38} fontSize={118} letterSpacing={2} style={{fontFamily: FB, lineHeight: 1.05}} /></div>
    <div style={{position: 'absolute', top: 985, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(11)) + 2.8)}}><Chip green>ASK TO PAUSE</Chip></div>
      <div style={{...pop(f, fps, loc(ctx.ss(11)) + 3.6)}}><Chip red>THEN RACE?</Chip></div></div>
    <div style={{position: 'absolute', top: 1130, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(ctx.ss(12)) + 0.1)}}><StampTxt size={72}>REFUSED</StampTxt></div>
    <BottomBar left="PAUSE VS RACE" right="HE REFUSED" color={VIO} at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc07: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 13);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#2A0A0C 0%,#1E0608 55%,#100304 100%)', overflow: 'hidden'}}><Push dur={ctx.se(14) - ctx.ss(13)} amt={0.03}>
    <Dots />
    <Head text="THE COST WAS BRUTAL" color={FX.red} />
    <div style={{position: 'absolute', top: 330, width: '100%'}}><BigCounter to={33} at={loc(ctx.ss(14)) + 0.8} prefix="" suffix="% CUT" color={FX.redSoft} size={185} /></div>
    <div style={{position: 'absolute', left: 90, top: 555, width: 900, height: 320, background: 'rgba(5,8,15,0.85)', border: `3px solid ${FX.red}`, borderRadius: 22, overflow: 'hidden', ...pop(f, fps, loc(ctx.ss(14)) + 1.0)}}>
      <span style={{position: 'absolute', left: 22, top: 24, fontFamily: FF, fontWeight: 900, fontSize: 27, letterSpacing: 2, color: FX.redSoft}}>STAFF — ONE THIRD GONE</span>
      <ChartLine d="M70 75 L330 145 L580 220 L830 285" width={900} height={320} drawStartSec={loc(ctx.ss(14)) + 1.3} drawDurSec={1.6} stroke={FX.red} strokeWidth={11} dotColor={FX.gold} dotRadius={15} dotPulse fillD="M70 75 L330 145 L580 220 L830 285 L830 320 L70 320 Z" fillColor={FX.red} fillMaxOpacity={0.16} style={{position: 'absolute', left: 0, top: 0}} />
    </div>
    <div style={{position: 'absolute', top: 915, width: '100%'}}><BigCounter to={6} at={loc(ctx.ss(14)) + 2.6} prefix="" suffix=" MONTHS" color={FX.gold} size={155} /></div>
    <div style={{position: 'absolute', top: 1100, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(14)) + 3.4)}}><Chip gold>SEVERANCE</Chip></div>
      <div style={{...pop(f, fps, loc(ctx.ss(14)) + 3.9)}}><Chip gold>HEALTHCARE</Chip></div></div>
    <div style={{position: 'absolute', top: 1235, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(ctx.ss(13)) + 0.4)}}><StampTxt size={50}>ONE IN THREE CUT</StampTxt></div>
    <BottomBar left="1/3 STAFF CUT" right="6 MO SEVERANCE" color={FX.red} at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc08: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 15);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#0A2A1A 0%,#0C2418 55%,#04120A 100%)', overflow: 'hidden'}}><Push dur={ctx.se(16) - ctx.ss(15)}>
    <Dots /><Orb size={600} color="rgba(62,217,126,0.4)" drift={{x: 28, y: 20, durSec: 9}} style={{top: -180, right: -160}} opacity={0.2} />
    <Head text="NOT SOLD — BECOMES LONGRUN" color={FX.money} />
    <div style={{position: 'absolute', left: 90, top: 320, transform: `translateX(${(1 - spring(f, fps, 0.2, 0.5)) * 110}px) rotate(-1.5deg)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="magic/magic_shield.webp" w={900} h={500} label="LONGRUN" sub="ALIGNMENT RESEARCH" border={FX.money} /></div>
    <div style={{position: 'absolute', top: 860, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(ctx.ss(15)) + 0.7)}}><StampTxt color={FX.money} size={56}>NOT FOR SALE</StampTxt></div>
    <div style={{position: 'absolute', top: 1005, width: '100%', textAlign: 'center', padding: '0 30px', boxSizing: 'border-box'}}>
      <KineticType words={[{text: 'MAKE', color: '#FFF'}, {text: 'AI', color: FX.money}, {text: 'GO', color: '#FFF'}, {text: 'WELL', color: FX.gold}]} startSec={loc(ctx.ss(16)) + 1.8} staggerSec={0.28} risePx={38} fontSize={104} letterSpacing={2} style={{fontFamily: FB, lineHeight: 1.05}} /></div>
    <div style={{position: 'absolute', top: 1155, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(16)) + 2.9)}}><Chip green>ALIGNMENT EFFORT</Chip></div></div>
    <BottomBar left="MAGIC → LONGRUN" right="ALIGNMENT" color={FX.money} at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc09: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 17);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#0A2438 0%,#0A1A30 55%,#04101E 100%)', overflow: 'hidden'}}><Push dur={ctx.se(18) - ctx.ss(17)}>
    <Dots /><Orb size={600} color="rgba(53,196,232,0.4)" drift={{x: -28, y: 20, durSec: 9}} style={{top: -180, left: -160}} opacity={0.2} />
    <Head text="WHAT LONGRUN WILL DO" color={FX.cyan} />
    <div style={{position: 'absolute', left: 90, top: 320, transform: `translateY(${(1 - spring(f, fps, 0.2, 0.5)) * 80}px) rotate(1.5deg)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="magic/magic_core.webp" w={900} h={470} label="FRONTIER MODELS" sub="PRIVATE EVALUATIONS" border={FX.cyan} /></div>
    <div style={{position: 'absolute', top: 835, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(17)) + 1.2)}}><Chip>PARTNER: APOLLO RESEARCH</Chip></div></div>
    <div style={{position: 'absolute', top: 965, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(18)) + 0.8)}}><Chip>PRIVATE EVALUATIONS</Chip></div>
      <div style={{...pop(f, fps, loc(ctx.ss(18)) + 1.8)}}><Chip>FRONTIER MODELS</Chip></div></div>
    <div style={{position: 'absolute', top: 1095, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(ctx.ss(18)) + 3.2)}}><StampTxt color={FX.cyan} size={54}>AUDIT STANDARDS</StampTxt></div>
    <BottomBar left="APOLLO + EVALS" right="AUDIT STANDARDS" color={FX.cyan} at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc10: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 19);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#062A26 0%,#08202A 55%,#031418 100%)', overflow: 'hidden'}}><Push dur={ctx.se(20) - ctx.ss(19)}>
    <Dots /><Orb size={600} color="rgba(45,212,191,0.45)" drift={{x: 28, y: 20, durSec: 9}} style={{top: -180, right: -160}} opacity={0.2} />
    <Head text="HOW IT PAYS FOR ITSELF" color={TEAL} />
    <div style={{position: 'absolute', left: 90, top: 320, transform: `translateX(${(1 - spring(f, fps, 0.2, 0.5)) * -110}px) rotate(-1.5deg)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="magic/magic_gpu.webp" w={900} h={500} label="GPU INFRASTRUCTURE" sub="FOR STARTUPS + CLOUD" border={TEAL} /></div>
    <div style={{position: 'absolute', top: 860, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(19)) + 1.4)}}><Chip gold>IP LICENSING</Chip></div>
      <div style={{...pop(f, fps, loc(ctx.ss(19)) + 2.2)}}><Chip>ENTERPRISES</Chip></div></div>
    <div style={{position: 'absolute', top: 995, width: '100%', textAlign: 'center', padding: '0 30px', boxSizing: 'border-box'}}>
      <KineticType words={[{text: 'GPU', color: TEAL}, {text: 'INFRASTRUCTURE', color: '#FFF'}]} startSec={loc(ctx.ss(20)) + 0.8} staggerSec={0.3} risePx={38} fontSize={100} letterSpacing={2} style={{fontFamily: FB, lineHeight: 1.05}} /></div>
    <div style={{position: 'absolute', top: 1145, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(20)) + 2.0)}}><Chip>STARTUPS</Chip></div>
      <div style={{...pop(f, fps, loc(ctx.ss(20)) + 2.7)}}><Chip>CLOUD OPERATORS</Chip></div></div>
    <BottomBar left="IP LICENSING" right="GPU INFRA" color={TEAL} at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc11: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 21);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#241040 0%,#160A2E 55%,#0A0518 100%)', overflow: 'hidden'}}><Push dur={ctx.last + 0.28 - ctx.ss(21)}>
    <Dots /><Orb size={620} color="rgba(155,108,255,0.5)" drift={{x: 34, y: 22, durSec: 9}} style={{top: -190, right: -170}} opacity={0.22} />
    <Head text="THE QUESTION" color={VIO} />
    <div style={{position: 'absolute', left: 90, top: 330, transform: `translateY(${(1 - spring(f, fps, 0.2, 0.5)) * 70}px)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="magic/magic_reject.webp" w={900} h={460} label="WOULD YOU SAY NO?" sub="$10 BILLION" border={VIO} /></div>
    <div style={{position: 'absolute', top: 845, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box', ...rise(f, fps, loc(ctx.ss(21)) + 0.8, 36)}}>
      <div style={{fontFamily: FB, fontSize: 88, lineHeight: 1.12, color: '#FFF'}}>REJECT <span style={{color: FX.gold}}>$10 BILLION</span><br />TO SLOW AI DOWN?</div></div>
    <div style={{position: 'absolute', top: 1075, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(21)) + 2.6)}}><Chip gold>COMMENT BELOW</Chip></div>
    <div style={{position: 'absolute', top: 1210, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', ...pop(f, fps, loc(ctx.ss(22)))}}>
      <div style={{background: FX.red, color: '#FFF', fontFamily: FF, fontWeight: 900, fontSize: 40, letterSpacing: 3, padding: '18px 44px', borderRadius: 999}}>SUBSCRIBE</div>
      <div style={{marginTop: 16, fontFamily: FF, fontWeight: 800, fontSize: 27, letterSpacing: 4, color: FX.ink}}>ON TOP DOCUMENTARY</div></div>
  </Push></AbsoluteFill>;
};
export const MagicShort: React.FC<{words: Word[]}> = ({words}) => {
  const ctx = makeCtx(words);
  const spans: [number, number, React.FC<{ctx: Ctx}>][] = [
    [1, 2, Sc01], [3, 4, Sc02], [5, 6, Sc03], [7, 8, Sc04], [9, 10, Sc05],
    [11, 12, Sc06], [13, 14, Sc07], [15, 16, Sc08], [17, 18, Sc09], [19, 20, Sc10], [21, 22, Sc11],
  ];
  return <AbsoluteFill style={{background: '#0A0518'}}>
    {spans.map(([a, b, Sc], i) => {
      const from = Math.round(ctx.ss(a) * 60) - (i ? 3 : 0);
      const end = b === 22 ? ctx.last + 0.28 : ctx.se(b);
      const dur = Math.max(30, Math.round(end * 60) - from + 3);
      return <Sequence key={i} from={Math.max(0, from)} durationInFrames={dur}><Sc ctx={ctx} /></Sequence>;
    })}
    <CaptionBar words={words} />
  </AbsoluteFill>;
};
