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
const KEYWORDS = new Set(['banned','three','nineteen','anthropic','claude','fable','mythos','eighty','amazon','jailbroke','vulnerabilities','exploit','export','controls','barred','suspended','worldwide','gone','classifier','ninety-nine','lifted','returned','september','november','cheaper','government','overnight','subscribe','documentary','ban','teen','unnees','nau','assi','jailbreak','khaamiyan','barah','band','gayab','block','tees','pehli','wapas','bees','raaton']);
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
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#2A0A06 0%,#1A0608 55%,#0A0305 100%)', overflow: 'hidden'}}><Push dur={ctx.se(2) - ctx.ss(1)}>
    <Dots /><Orb size={620} color="rgba(255,90,40,0.45)" drift={{x: 34, y: 22, durSec: 9}} style={{top: -190, right: -170}} opacity={0.22} />
    <Head text="CLAUDE FABLE 5 — BANNED?" color={FX.red} />
    <div style={{position: 'absolute', left: 90, top: 320, transform: `translateX(${(1 - spring(f, fps, 0.15, 0.5)) * -110}px) rotate(-1.5deg)`, opacity: spring(f, fps, 0.15, 0.5)}}>
      <ImgCard src="fable5/fable_core.webp" w={900} h={500} label="CLAUDE FABLE 5" sub="ANTHROPIC" border="#FF7A3C" /></div>
    <div style={{position: 'absolute', top: 855, width: '100%'}}><BigCounter to={3} at={loc(ctx.ss(1)) + 2.6} prefix="" suffix=" DAYS" color={FX.redSoft} size={170} /></div>
    <div style={{position: 'absolute', top: 1045, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(ctx.ss(1)) + 3.4)}}><StampTxt>BANNED IN 3 DAYS</StampTxt></div>
    <div style={{position: 'absolute', top: 1185, width: '100%'}}><BigCounter to={19} at={loc(ctx.ss(2)) + 0.5} prefix="" suffix=" DAYS LATER" color={FX.money} size={140} /></div>
    <div style={{position: 'absolute', top: 1365, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(2)) + 1.4)}}><Chip green>IT CAME BACK</Chip></div>
    <BottomBar left="JUN 9 → JUN 12" right="3 DAYS" color={FX.red} at={1.0} />
  </Push></AbsoluteFill>;
};
const Sc02: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 3);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#33200A 0%,#241605 55%,#120A02 100%)', overflow: 'hidden'}}><Push dur={ctx.se(4) - ctx.ss(3)}>
    <Dots /><Orb size={600} color="rgba(255,150,60,0.4)" drift={{x: -30, y: 26, durSec: 10}} style={{top: -180, left: -160}} opacity={0.2} />
    <Head text="JUNE 9 — THE LAUNCH" color="#FF9A3C" />
    <div style={{position: 'absolute', left: 60, top: 320, transform: `translateX(${(1 - spring(f, fps, 0.2, 0.5)) * -110}px) rotate(-2deg)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="fable5/fable_core.webp" w={460} h={440} label="FABLE 5" sub="PUBLIC" border="#FF7A3C" /></div>
    <div style={{position: 'absolute', left: 560, top: 320, transform: `translateX(${(1 - spring(f, fps, 0.5, 0.5)) * 110}px) rotate(2deg)`, opacity: spring(f, fps, 0.5, 0.5)}}>
      <ImgCard src="fable5/shield_return.webp" w={460} h={440} label="MYTHOS 5" sub="LOCKED" border={FX.cyan} /></div>
    <div style={{position: 'absolute', top: 800, width: '100%', textAlign: 'center', padding: '0 30px', boxSizing: 'border-box'}}>
      <KineticType words={[{text: 'MOST', color: '#FFF'}, {text: 'POWERFUL', color: '#FF9A3C'}, {text: 'EVER', color: FX.gold}]} startSec={loc(ctx.ss(3)) + 2.2} staggerSec={0.3} risePx={38} fontSize={104} letterSpacing={2} style={{fontFamily: FB, lineHeight: 1.05}} /></div>
    <div style={{position: 'absolute', top: 960, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(3)) + 3.4)}}><Chip gold>ANTHROPIC</Chip></div>
      <div style={{...pop(f, fps, loc(ctx.ss(4)) + 0.3)}}><Chip>ONE MODEL, TWO DOORS</Chip></div></div>
    <div style={{position: 'absolute', top: 1085, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(ctx.ss(4)) + 1.2)}}><StampTxt color={FX.cyan} size={46}>TRUSTED DEFENDERS ONLY</StampTxt></div>
    <div style={{position: 'absolute', top: 1230, width: '100%', display: 'flex', justifyContent: 'center', ...rise(f, fps, loc(ctx.ss(4)) + 2.2, 26)}}><Chip>PROJECT GLASSWING</Chip></div>
    <BottomBar left="JUN 9, 2026" right="FABLE + MYTHOS" color="#FF9A3C" at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc03: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 5);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#062A33 0%,#0A1E3A 55%,#050D1F 100%)', overflow: 'hidden'}}><Push dur={ctx.se(6) - ctx.ss(5)}>
    <Dots /><Orb size={600} color="rgba(53,196,232,0.4)" drift={{x: 28, y: 20, durSec: 9}} style={{top: -180, right: -160}} opacity={0.2} />
    <Head text="HOW STRONG WAS IT?" color={FX.cyan} />
    <div style={{position: 'absolute', top: 330, width: '100%'}}><BigCounter to={80.3} dec={1} at={loc(ctx.ss(5)) + 1.4} prefix="" suffix="%" color={FX.cyan} size={210} /></div>
    <div style={{position: 'absolute', top: 575, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(5)) + 2.4)}}><Chip>SWE-BENCH PRO — CODING</Chip></div>
    <div style={{position: 'absolute', left: 90, top: 675, width: 900, height: 300, background: 'rgba(5,8,15,0.85)', border: `3px solid ${FX.cyan}`, borderRadius: 22, overflow: 'hidden', ...pop(f, fps, loc(ctx.ss(5)) + 2.8)}}>
      <span style={{position: 'absolute', left: 22, top: 24, fontFamily: FF, fontWeight: 900, fontSize: 27, letterSpacing: 2, color: FX.cyan}}>CODING SCORE — CLIMBING</span>
      <ChartLine d="M70 240 L330 180 L580 110 L830 55" width={900} height={300} drawStartSec={loc(ctx.ss(5)) + 3.0} drawDurSec={1.6} stroke={FX.cyan} strokeWidth={11} dotColor={FX.gold} dotRadius={15} dotPulse fillD="M70 240 L330 180 L580 110 L830 55 L830 300 L70 300 Z" fillColor={FX.cyan} fillMaxOpacity={0.16} style={{position: 'absolute', left: 0, top: 0}} />
    </div>
    <div style={{position: 'absolute', top: 1020, width: '100%', display: 'flex', justifyContent: 'center', gap: 24}}>
      <div style={{...pop(f, fps, loc(ctx.ss(6)) + 0.4)}}><Chip gold>$10 IN</Chip></div>
      <div style={{...pop(f, fps, loc(ctx.ss(6)) + 1.0)}}><Chip gold>$50 OUT</Chip></div></div>
    <div style={{position: 'absolute', top: 1145, width: '100%'}}><BigCounter to={50} at={loc(ctx.ss(6)) + 1.2} suffix="" color={FX.gold} size={155} /></div>
    <div style={{position: 'absolute', top: 1340, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(6)) + 2.4)}}><Chip>PER MILLION TOKENS</Chip></div>
    <BottomBar left="80.3% CODING" right="$10 / $50" color={FX.cyan} at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc04: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 7);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#1A0608 0%,#2A0A0C 55%,#0A0505 100%)', overflow: 'hidden'}}><Push dur={ctx.se(8) - ctx.ss(7)}>
    <Dots />
    <Head text="THEN — THE JAILBREAK" color={FX.red} />
    <div style={{position: 'absolute', left: 90, top: 320, transform: `translateX(${(1 - spring(f, fps, 0.2, 0.5)) * -110}px) rotate(-1.5deg)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="fable5/amazon_jailbreak.webp" w={900} h={500} label="AMAZON RESEARCHERS" sub="JAILBREAK" border={FX.red} /></div>
    <div style={{position: 'absolute', top: 855, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(ctx.ss(7)) + 1.4)}}><StampTxt>SAFEGUARDS BYPASSED</StampTxt></div>
    <div style={{position: 'absolute', top: 1000, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(8)) + 0.6)}}><Chip red>SOFTWARE HOLES EXPOSED</Chip></div></div>
    <div style={{position: 'absolute', top: 1125, width: '100%', textAlign: 'center', padding: '0 30px', boxSizing: 'border-box'}}>
      <KineticType words={[{text: 'EXPLOIT', color: FX.redSoft}, {text: 'CODE', color: '#FFF'}, {text: 'SHOWN', color: FX.gold}]} startSec={loc(ctx.ss(8)) + 1.8} staggerSec={0.32} risePx={38} fontSize={104} letterSpacing={2} style={{fontFamily: FB, lineHeight: 1.05}} /></div>
    <div style={{position: 'absolute', top: 1300, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(8)) + 3.0)}}><Chip red>⚠ SECURITY ALERT</Chip></div>
    <BottomBar left="AMAZON REPORT" right="JAILBREAK" color={FX.red} at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc05: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 9);
  const landAt = loc(ctx.ss(9)) + 1.6;
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#101828 0%,#0A1220 55%,#05080F 100%)', overflow: 'hidden'}}><Push dur={ctx.se(10) - ctx.ss(9)}>
    <Dots /><Orb size={600} color="rgba(90,140,255,0.4)" drift={{x: -26, y: 20, durSec: 9}} style={{top: -180, left: -160}} opacity={0.2} />
    <Head text="JUNE 12 — EXPORT CONTROLS" color="#7AA2FF" />
    <div style={{position: 'absolute', left: 90, top: 320, transform: `translateY(${(1 - spring(f, fps, 0.2, 0.5)) * 80}px) rotate(1.5deg)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="fable5/export_control.webp" w={900} h={500} label="US GOVERNMENT" sub="JUN 12" border="#7AA2FF" /></div>
    <SharedStamp text="EXPORT CONTROL" fallStartFrame={Math.max(0, Math.round(landAt * fps) - 8)} landFrame={Math.round(landAt * fps)} top={855} width={780} fontSize={72} color={FX.red} restRotation={-6} />
    <div style={{position: 'absolute', top: 1010, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(10)) + 0.4)}}><Chip red>FOREIGN NATIONALS BARRED</Chip></div></div>
    <div style={{position: 'absolute', top: 1135, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(10)) + 1.4)}}><Chip>INSIDE AMERICA</Chip></div>
      <div style={{...pop(f, fps, loc(ctx.ss(10)) + 2.0)}}><Chip>OUTSIDE AMERICA</Chip></div></div>
    <div style={{position: 'absolute', top: 1270, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(ctx.ss(10)) + 2.6)}}><StampTxt size={44}>EFFECTIVE IMMEDIATELY</StampTxt></div>
    <BottomBar left="JUN 12, 2026" right="BOTH MODELS" color="#7AA2FF" at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc06: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 11);
  const landAt = loc(ctx.ss(12)) + 0.8;
  return <AbsoluteFill style={{background: '#0A0A0C', overflow: 'hidden'}}><Push dur={ctx.se(12) - ctx.ss(11)} amt={0.03}>
    <Dots />
    <Head text="NO WAY TO CHECK" color="#9AA3B2" />
    <div style={{position: 'absolute', left: 90, top: 330, transform: `translateY(${(1 - spring(f, fps, 0.2, 0.5)) * -200}px)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="fable5/fable_core.webp" w={900} h={500} label="NATIONALITY?" sub="UNVERIFIABLE" border="#9AA3B2" /></div>
    <div style={{position: 'absolute', top: 865, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(11)) + 1.2)}}><Chip>REAL TIME</Chip></div>
      <div style={{...slamFlat(f, fps, loc(ctx.ss(11)) + 2.0)}}><StampTxt size={40}>✕ IMPOSSIBLE</StampTxt></div></div>
    <SharedStamp text="SUSPENDED" fallStartFrame={Math.max(0, Math.round(landAt * fps) - 8)} landFrame={Math.round(landAt * fps)} top={1000} width={700} fontSize={84} color={FX.red} restRotation={-7} />
    <div style={{position: 'absolute', top: 1160, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(12)) + 1.6)}}><Chip red>EVERYONE</Chip></div>
      <div style={{...pop(f, fps, loc(ctx.ss(12)) + 2.2)}}><Chip red>WORLDWIDE</Chip></div></div>
    <div style={{position: 'absolute', top: 1290, width: '100%', display: 'flex', justifyContent: 'center', ...rise(f, fps, loc(ctx.ss(12)) + 2.8, 26)}}><Chip>NOT A BAN — A SUSPENSION</Chip></div>
    <BottomBar left="ALL USERS OFF" right="WORLDWIDE" color={FX.red} at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc07: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 13);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#23272E 0%,#191C21 55%,#101216 100%)', overflow: 'hidden'}}><Push dur={ctx.se(14) - ctx.ss(13)} amt={0.03}>
    <Dots />
    <Head text="19 DAYS — GONE" color="#9AA3B2" />
    <div style={{position: 'absolute', top: 330, width: '100%'}}><BigCounter from={19} to={0} at={loc(ctx.ss(13)) + 0.6} dur={1.7} prefix="" suffix=" DAYS" color={FX.redSoft} size={185} /></div>
    <div style={{position: 'absolute', left: 90, top: 560, width: 900, height: 340, background: 'rgba(5,8,15,0.85)', border: `3px solid ${FX.red}`, borderRadius: 22, overflow: 'hidden', ...pop(f, fps, loc(ctx.ss(13)) + 1.2)}}>
      <span style={{position: 'absolute', left: 22, top: 24, fontFamily: FF, fontWeight: 900, fontSize: 27, letterSpacing: 2, color: FX.redSoft}}>ACCESS — OFFLINE</span>
      <ChartLine d="M70 80 L330 150 L580 230 L830 300" width={900} height={340} drawStartSec={loc(ctx.ss(13)) + 1.5} drawDurSec={1.6} stroke={FX.red} strokeWidth={11} dotColor={FX.gold} dotRadius={15} dotPulse fillD="M70 80 L330 150 L580 230 L830 300 L830 340 L70 340 Z" fillColor={FX.red} fillMaxOpacity={0.16} style={{position: 'absolute', left: 0, top: 0}} />
    </div>
    <div style={{position: 'absolute', top: 950, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(ctx.ss(13)) + 2.4)}}><StampTxt size={50}>SMARTEST MODEL — GONE</StampTxt></div>
    <div style={{position: 'absolute', top: 1095, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(14)) + 0.4)}}><Chip>DEVELOPERS FELL BACK</Chip></div>
      <div style={{...pop(f, fps, loc(ctx.ss(14)) + 1.2)}}><Chip>OLDER MODELS</Chip></div></div>
    <div style={{position: 'absolute', top: 1230, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(14)) + 1.9)}}><Chip red>WEAKER MODELS</Chip></div>
    <BottomBar left="JUN 12 → JUL 1" right="19 DAYS OFF" color="#9AA3B2" at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc08: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 15);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#0A2A1A 0%,#0C2418 55%,#04120A 100%)', overflow: 'hidden'}}><Push dur={ctx.se(18) - ctx.ss(15)}>
    <Dots /><Orb size={600} color="rgba(62,217,126,0.4)" drift={{x: 28, y: 20, durSec: 9}} style={{top: -180, right: -160}} opacity={0.2} />
    <Head text="THE FIX — AND THE RETURN" color={FX.money} />
    <div style={{position: 'absolute', left: 90, top: 320, transform: `translateX(${(1 - spring(f, fps, 0.2, 0.5)) * 110}px) rotate(1.5deg)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="fable5/shield_return.webp" w={900} h={470} label="SAFETY CLASSIFIER" sub="STRONGER" border={FX.money} /></div>
    <div style={{position: 'absolute', top: 825, width: '100%'}}><BigCounter to={99} at={loc(ctx.ss(16)) + 1.4} prefix=">" suffix="%" color={FX.money} size={165} /></div>
    <div style={{position: 'absolute', top: 1015, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(16)) + 2.4)}}><Chip green>JAILBREAK BLOCKED</Chip></div>
    <div style={{position: 'absolute', top: 1135, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(17)) + 0.4)}}><Chip green>JUN 30 — CONTROLS LIFTED</Chip></div></div>
    <div style={{position: 'absolute', top: 1265, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(ctx.ss(18)) + 0.6)}}><StampTxt color={FX.money} size={52}>JUL 1 — BACK GLOBALLY</StampTxt></div>
    <BottomBar left="JUN 30 LIFTED" right="JUL 1 RETURN" color={FX.money} at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc09: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 19);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#141040 0%,#0D0A2E 55%,#060418 100%)', overflow: 'hidden'}}><Push dur={ctx.se(20) - ctx.ss(19)}>
    <Dots /><Orb size={620} color="rgba(120,90,255,0.45)" drift={{x: -34, y: 22, durSec: 9}} style={{top: -190, left: -170}} opacity={0.22} />
    <Head text="SINCE THE RETURN" color="#8A6CFF" />
    <div style={{position: 'absolute', left: 60, top: 340, transform: `translateY(${(1 - spring(f, fps, 0.2, 0.5)) * 80}px) rotate(-2deg)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="fable5/fable_core.webp" w={460} h={440} label="FABLE 5.1" sub="SEPTEMBER" border="#8A6CFF" /></div>
    <div style={{position: 'absolute', left: 560, top: 340, transform: `translateY(${(1 - spring(f, fps, 0.9, 0.5)) * 80}px) rotate(2deg)`, opacity: spring(f, fps, 0.9, 0.5)}}>
      <ImgCard src="fable5/shield_return.webp" w={460} h={440} label="FABLE 5.2" sub="NOVEMBER" border={FX.money} /></div>
    <div style={{position: 'absolute', top: 830, width: '100%'}}><BigCounter to={20} at={loc(ctx.ss(20)) + 0.8} prefix="-" suffix="%" color={FX.money} size={175} /></div>
    <div style={{position: 'absolute', top: 1030, width: '100%', display: 'flex', justifyContent: 'center', gap: 24}}>
      <div style={{...pop(f, fps, loc(ctx.ss(20)) + 1.8)}}><Chip green>$8 IN</Chip></div>
      <div style={{...pop(f, fps, loc(ctx.ss(20)) + 2.4)}}><Chip green>$40 OUT</Chip></div></div>
    <div style={{position: 'absolute', top: 1165, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(ctx.ss(20)) + 3.0)}}><StampTxt color={FX.money} size={48}>CHEAPER — AND BACK</StampTxt></div>
    <BottomBar left="5.1 SEP → 5.2 NOV" right="$8 / $40" color="#8A6CFF" at={0.8} />
  </Push></AbsoluteFill>;
};
const Sc10: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, fps, loc} = useLoc(ctx, 21);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#1B1040 0%,#120A2E 55%,#07051A 100%)', overflow: 'hidden'}}><Push dur={ctx.last + 0.28 - ctx.ss(21)}>
    <Dots /><Orb size={620} color="rgba(150,110,255,0.45)" drift={{x: 34, y: 22, durSec: 9}} style={{top: -190, right: -170}} opacity={0.22} />
    <Head text="THE QUESTION" color="#966EFF" />
    <div style={{position: 'absolute', left: 90, top: 330, transform: `translateY(${(1 - spring(f, fps, 0.2, 0.5)) * 70}px)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="fable5/export_control.webp" w={900} h={460} label="WHO HOLDS THE SWITCH?" sub="GOVERNMENT?" border="#966EFF" /></div>
    <div style={{position: 'absolute', top: 845, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box', ...rise(f, fps, loc(ctx.ss(21)) + 0.8, 36)}}>
      <div style={{fontFamily: FB, fontSize: 88, lineHeight: 1.12, color: '#FFF'}}>SHOULD A GOVERNMENT<br /><span style={{color: FX.gold}}>SWITCH OFF AN AI MODEL</span><br />OVERNIGHT?</div></div>
    <div style={{position: 'absolute', top: 1195, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(21)) + 2.6)}}><Chip gold>COMMENT BELOW</Chip></div>
    <div style={{position: 'absolute', top: 1325, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', ...pop(f, fps, loc(ctx.ss(22)))}}>
      <div style={{background: FX.red, color: '#FFF', fontFamily: FF, fontWeight: 900, fontSize: 40, letterSpacing: 3, padding: '18px 44px', borderRadius: 999}}>SUBSCRIBE</div>
      <div style={{marginTop: 16, fontFamily: FF, fontWeight: 800, fontSize: 27, letterSpacing: 4, color: FX.ink}}>ON TOP DOCUMENTARY</div></div>
  </Push></AbsoluteFill>;
};
export const Fable5Short: React.FC<{words: Word[]}> = ({words}) => {
  const ctx = makeCtx(words);
  const spans: [number, number, React.FC<{ctx: Ctx}>][] = [
    [1, 2, Sc01], [3, 4, Sc02], [5, 6, Sc03], [7, 8, Sc04], [9, 10, Sc05],
    [11, 12, Sc06], [13, 14, Sc07], [15, 18, Sc08], [19, 20, Sc09], [21, 22, Sc10],
  ];
  return <AbsoluteFill style={{background: '#0A0305'}}>
    {spans.map(([a, b, Sc], i) => {
      const from = Math.round(ctx.ss(a) * 60) - (i ? 3 : 0);
      const end = b === 22 ? ctx.last + 0.28 : ctx.se(b);
      const dur = Math.max(30, Math.round(end * 60) - from + 3);
      return <Sequence key={i} from={Math.max(0, from)} durationInFrames={dur}><Sc ctx={ctx} /></Sequence>;
    })}
    <CaptionBar words={words} />
  </AbsoluteFill>;
};
