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

/* Two AI App Builders Just Died in One Week — EN + Hinglish, same visuals.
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
const KEYWORDS = new Set(['anything','rocket','hundred','million','five','export','shutting','down','builders','sentence','code','eleven','september','claimed','two','domain','builders.','apple','removed','twice','december','eleventh','editor','hosting','january','india','fifteen','fifty','reports','diligence','questioned','denies','ceo','heart','emergency','thirty-first','closes','offline','six','paper','gone','week','mocha','august','own','subscribe','documentary','sau','paanch','band','gyarah','daawa','domain','pandrah','lakh','do','baar','hata','gyarah','chaar','pachaas','inkaar','dil','ikatees','chhe','kaaghazi','gayab','tumhari']);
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

const Sc01: React.FC<{ctx: Ctx}> = ({ctx}) => { // hook sent1-4
  const {f, fps, t, loc} = useLoc(ctx, 1);
  const shutAt = loc(ctx.ss(4));
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#141040 0%,#0D0A2E 55%,#060418 100%)', overflow: 'hidden'}}><Push dur={ctx.se(4) - ctx.ss(1)}>
    <Dots /><Orb size={620} color="rgba(120,90,255,0.45)" drift={{x: 34, y: 22, durSec: 9}} style={{top: -190, right: -170}} opacity={0.22} />
    <Head text="AI APP BUILDERS — THE COLLAPSE" color="#8A6CFF" />
    <div style={{position: 'absolute', left: 60, top: 320, transform: `translateX(${(1 - spring(f, fps, 0.15, 0.5)) * -110}px) rotate(-2.5deg)`, opacity: spring(f, fps, 0.15, 0.5)}}>
      <ImgCard src="ai-app-builders/anything_app.webp" w={460} h={440} label="ANYTHING" sub="$100M" border={FX.cyan} /></div>
    <div style={{position: 'absolute', left: 560, top: 320, transform: `translateX(${(1 - spring(f, fps, 0.45, 0.5)) * 110}px) rotate(2.5deg)`, opacity: spring(f, fps, 0.45, 0.5)}}>
      <ImgCard src="ai-app-builders/rocket_startup.webp" w={460} h={440} label="ROCKET" sub="$500M" border={FX.gold} /></div>
    <div style={{position: 'absolute', top: 800, width: '100%'}}><BigCounter to={100} at={loc(ctx.ss(1)) + 1.2} suffix="M" color={FX.cyan} size={165} /></div>
    <div style={{position: 'absolute', top: 985, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(2)) + 0.2)}}><Chip gold>ROCKET RAISING AT $500M</Chip></div>
    <div style={{position: 'absolute', top: 1085, width: '100%'}}><BigCounter to={500} at={loc(ctx.ss(2)) + 1.0} suffix="M" color={FX.gold} size={165} /></div>
    <div style={{position: 'absolute', top: 1300, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(3)) + 1.2)}}><Chip red>EXPORT YOUR APPS</Chip></div>
    <div style={{position: 'absolute', top: 1415, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, shutAt)}}><StampTxt>WE ARE SHUTTING DOWN</StampTxt></div>
    <BottomBar left="$100M + $500M" right="ONE WEEK" color={FX.red} at={1.0} />
  </Push></AbsoluteFill>;
};

const Sc02: React.FC<{ctx: Ctx}> = ({ctx}) => { // what sent5-7
  const {f, fps, loc} = useLoc(ctx, 5);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#062A33 0%,#0A1E3A 55%,#050D1F 100%)', overflow: 'hidden'}}><Push dur={ctx.se(7) - ctx.ss(5)}>
    <Dots /><Orb size={600} color="rgba(53,196,232,0.4)" drift={{x: -30, y: 26, durSec: 10}} style={{top: -180, left: -160}} opacity={0.2} />
    <Head text="WHAT THEY WERE" color={FX.cyan} />
    <div style={{position: 'absolute', left: 70, top: 320, transform: `translateY(${(1 - spring(f, fps, 0.2, 0.5)) * 80}px) rotate(-1.5deg)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="ai-app-builders/anything_app.webp" w={940} h={560} label="TYPE A SENTENCE" sub="GET AN APP" border={FX.cyan} /></div>
    <div style={{position: 'absolute', top: 945, width: '100%', textAlign: 'center', padding: '0 30px', boxSizing: 'border-box'}}>
      <KineticType words={[{text: 'TYPE', color: FX.cyan}, {text: 'IT.', color: '#FFF'}, {text: 'BUILD', color: FX.gold}, {text: 'IT.', color: '#FFF'}]} startSec={loc(ctx.ss(6))} staggerSec={0.3} risePx={38} fontSize={110} letterSpacing={2} style={{fontFamily: FB, lineHeight: 1.05}} /></div>
    <div style={{position: 'absolute', top: 1130, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(6)) + 0.4)}}><Chip>NO DEVELOPERS</Chip></div>
      <div style={{...pop(f, fps, loc(ctx.ss(6)) + 0.9)}}><Chip gold>NO SETUP</Chip></div></div>
    <div style={{position: 'absolute', top: 1260, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(ctx.ss(7)))}}><StampTxt color={FX.money} size={72}>NO CODE</StampTxt></div>
    <div style={{position: 'absolute', top: 1440, width: '100%', display: 'flex', justifyContent: 'center', ...rise(f, fps, loc(ctx.ss(7)) + 0.5, 26)}}><Chip>AI APP BUILDERS</Chip></div>
    <BottomBar left="PROMPT → APP" right="NO CODE" color={FX.cyan} at={0.8} />
  </Push></AbsoluteFill>;
};

const Sc03: React.FC<{ctx: Ctx}> = ({ctx}) => { // anything raise sent8
  const {f, fps, loc} = useLoc(ctx, 8);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#0A2A1A 0%,#0C2418 55%,#04120A 100%)', overflow: 'hidden'}}><Push dur={ctx.se(8) - ctx.ss(8)}>
    <Dots /><Orb size={600} color="rgba(62,217,126,0.4)" drift={{x: 28, y: 20, durSec: 9}} style={{top: -180, right: -160}} opacity={0.2} />
    <Head text="ANYTHING — THE RISE" color={FX.money} />
    <div style={{position: 'absolute', left: 90, top: 320, transform: `translateX(${(1 - spring(f, fps, 0.2, 0.5)) * -110}px) rotate(-1.5deg)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="ai-app-builders/anything_app.webp" w={900} h={500} label="ANYTHING" sub="SAN FRANCISCO" border={FX.money} /></div>
    <div style={{position: 'absolute', top: 865, width: '100%'}}><BigCounter to={11} at={loc(ctx.ss(8)) + 1.0} color={FX.money} /></div>
    <div style={{position: 'absolute', top: 1055, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(8)) + 2.2)}}><Chip green>RAISED SEP 2025</Chip></div>
      <div style={{...pop(f, fps, loc(ctx.ss(8)) + 3.0)}}><Chip gold>$100M VALUATION</Chip></div></div>
    <div style={{position: 'absolute', top: 1180, width: '100%'}}><BigCounter to={2} at={loc(ctx.ss(8)) + 4.6} color={FX.gold} size={150} /></div>
    <div style={{position: 'absolute', top: 1365, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(8)) + 6.0)}}><Chip gold>CLAIMED YEARLY REVENUE — IN 2 WEEKS</Chip></div>
    <BottomBar left="SEP 2025" right="$11M RAISED" color={FX.money} at={1.0} />
  </Push></AbsoluteFill>;
};

const Sc04: React.FC<{ctx: Ctx}> = ({ctx}) => { // domain sent9
  const {f, fps, loc} = useLoc(ctx, 9);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#33200A 0%,#241605 55%,#120A02 100%)', overflow: 'hidden'}}><Push dur={ctx.se(9) - ctx.ss(9)}>
    <Dots /><Orb size={600} color="rgba(240,161,60,0.4)" drift={{x: -26, y: 20, durSec: 9}} style={{top: -180, left: -160}} opacity={0.2} />
    <Head text="THE $2M DOMAIN" color={FX.gold} />
    <div style={{position: 'absolute', left: 90, top: 320, transform: `translateY(${(1 - spring(f, fps, 0.2, 0.5)) * 80}px) rotate(1.5deg)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="ai-app-builders/domain_deal.webp" w={900} h={520} label="ANYTHING.COM" sub="THE DOMAIN" border={FX.gold} /></div>
    <div style={{position: 'absolute', top: 885, width: '100%'}}><BigCounter to={2} at={loc(ctx.ss(9)) + 1.2} color={FX.gold} /></div>
    <div style={{position: 'absolute', top: 1075, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(ctx.ss(9)) + 2.4)}}><StampTxt color={FX.gold} size={46}>JUST FOR THE NAME</StampTxt></div>
    <div style={{position: 'absolute', top: 1210, width: '100%'}}><BigCounter to={1.5} dec={1} prefix="" suffix="M" at={loc(ctx.ss(9)) + 3.6} color={FX.cyan} size={150} /></div>
    <div style={{position: 'absolute', top: 1395, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(9)) + 4.9)}}><Chip>BUILDERS ON THE PLATFORM</Chip></div>
    <BottomBar left="ANYTHING.COM" right="$2M NAME" color={FX.gold} at={0.8} />
  </Push></AbsoluteFill>;
};

const Sc05: React.FC<{ctx: Ctx}> = ({ctx}) => { // apple/off sent10-12
  const {f, fps, loc} = useLoc(ctx, 10);
  const landAt = loc(ctx.ss(11)) + 1.2;
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#1A0608 0%,#2A0A0C 55%,#0A0505 100%)', overflow: 'hidden'}}><Push dur={ctx.se(12) - ctx.ss(10)}>
    <Dots />
    <Head text="THEN IT BROKE" color={FX.red} />
    <div style={{position: 'absolute', left: 90, top: 320, transform: `translateX(${(1 - spring(f, fps, 0.2, 0.5)) * -110}px) rotate(-1.5deg)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="ai-app-builders/servers_off.webp" w={900} h={500} label="EDITOR OFF" sub="DEC 11" border={FX.red} /></div>
    <div style={{position: 'absolute', top: 865, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(10)) + 0.8)}}><Chip red>APPLE REMOVED IT</Chip></div>
      <div style={{...slamFlat(f, fps, loc(ctx.ss(10)) + 2.0)}}><StampTxt size={40}>TWICE</StampTxt></div></div>
    <SharedStamp text="SWITCHED OFF" fallStartFrame={Math.max(0, Math.round(landAt * fps) - 8)} landFrame={Math.round(landAt * fps)} top={1010} width={760} fontSize={76} color={FX.red} restRotation={-7} />
    <div style={{position: 'absolute', top: 1240, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(12)) + 0.3)}}><Chip red>HOSTING ENDS JAN 4</Chip></div>
    <div style={{position: 'absolute', top: 1355, width: '100%', display: 'flex', justifyContent: 'center', ...rise(f, fps, loc(ctx.ss(12)) + 1.0, 26)}}><Chip>EXPORT OR LOSE IT</Chip></div>
    <BottomBar left="DEC 11 → JAN 4" right="EDITOR OFF" color={FX.red} at={0.8} />
  </Push></AbsoluteFill>;
};

const Sc06: React.FC<{ctx: Ctx}> = ({ctx}) => { // rocket raise sent13
  const {f, fps, loc} = useLoc(ctx, 13);
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#062633 0%,#0A2E3A 55%,#04141C 100%)', overflow: 'hidden'}}><Push dur={ctx.se(13) - ctx.ss(13)}>
    <Dots /><Orb size={600} color="rgba(53,196,232,0.4)" drift={{x: 30, y: 22, durSec: 9}} style={{top: -180, right: -160}} opacity={0.2} />
    <Head text="ROCKET — FROM INDIA" color={FX.cyan} />
    <div style={{position: 'absolute', left: 90, top: 320, transform: `translateX(${(1 - spring(f, fps, 0.2, 0.5)) * 110}px) rotate(1.5deg)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="ai-app-builders/rocket_startup.webp" w={900} h={520} label="ROCKET.NEW" sub="SURAT, INDIA" border={FX.cyan} /></div>
    <div style={{position: 'absolute', top: 885, width: '100%'}}><BigCounter to={15} at={loc(ctx.ss(13)) + 1.6} color={FX.cyan} /></div>
    <div style={{position: 'absolute', top: 1075, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(13)) + 3.0)}}><Chip>RAISED — SEED ROUND</Chip></div>
    <div style={{position: 'absolute', top: 1185, width: '100%'}}><BigCounter to={50} at={loc(ctx.ss(13)) + 4.2} color={FX.gold} size={150} /></div>
    <div style={{position: 'absolute', top: 1370, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(13)) + 5.4)}}><Chip gold>THE ROUND IT WAS CHASING</Chip></div>
    <BottomBar left="$15M → $50M?" right="ROCKET.NEW" color={FX.cyan} at={0.8} />
  </Push></AbsoluteFill>;
};

const Sc07: React.FC<{ctx: Ctx}> = ({ctx}) => { // dispute sent14-15 sober-ish
  const {f, fps, t, loc} = useLoc(ctx, 14);
  const chartAt = loc(ctx.ss(14)) + 1.2;
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#23272E 0%,#191C21 55%,#101216 100%)', overflow: 'hidden'}}><Push dur={ctx.se(15) - ctx.ss(14)} amt={0.03}>
    <Dots />
    <Head text="THE DEAL COLLAPSED" color="#9AA3B2" />
    <div style={{position: 'absolute', left: 90, top: 330, width: 900, height: 480, background: 'rgba(5,8,15,0.85)', border: `3px solid ${FX.red}`, borderRadius: 22, overflow: 'hidden', ...pop(f, fps, 0.25)}}>
      <span style={{position: 'absolute', left: 22, top: 30, fontFamily: FF, fontWeight: 900, fontSize: 27, letterSpacing: 2, color: FX.redSoft}}>REVENUE — QUESTIONED</span>
      <ChartLine d="M70 110 L330 200 L580 320 L830 410" width={900} height={480} drawStartSec={chartAt} drawDurSec={2.0} stroke={FX.red} strokeWidth={11} dotColor={FX.gold} dotRadius={15} dotPulse fillD="M70 110 L330 200 L580 320 L830 410 L830 480 L70 480 Z" fillColor={FX.red} fillMaxOpacity={0.16} style={{position: 'absolute', left: 0, top: 0}} />
    </div>
    <div style={{position: 'absolute', top: 855, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(14)) + 1.6)}}><Chip red>REPORTS: NUMBERS QUESTIONED</Chip></div>
    <div style={{position: 'absolute', top: 975, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(ctx.ss(15)) + 0.6)}}><StampTxt color={FX.cyan} size={48}>ROCKET DENIES IT</StampTxt></div>
    <div style={{position: 'absolute', top: 1130, width: '100%', textAlign: 'center', padding: '0 70px', boxSizing: 'border-box', ...rise(f, fps, loc(ctx.ss(15)) + 2.2, 30)}}>
      <div style={{fontFamily: FF, fontWeight: 700, fontSize: 42, lineHeight: 1.45, color: '#C9CFD9'}}>It says the CEO's serious heart<br />emergency killed the deal.</div></div>
    <div style={{position: 'absolute', top: 1350, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(15)) + 3.8)}}><Chip>ALLEGED — AND DENIED</Chip></div>
    <BottomBar left="DUE DILIGENCE" right="DEAL DEAD" color="#9AA3B2" at={1.0} />
  </Push></AbsoluteFill>;
};

const Sc08: React.FC<{ctx: Ctx}> = ({ctx}) => { // closes sent16-17
  const {f, fps, loc} = useLoc(ctx, 16);
  const landAt = loc(ctx.ss(16)) + 1.0;
  return <AbsoluteFill style={{background: '#0A0A0C', overflow: 'hidden'}}><Push dur={ctx.se(17) - ctx.ss(16)} amt={0.03}>
    <Dots />
    <Head text="DECEMBER 31" color={FX.red} />
    <div style={{position: 'absolute', left: 90, top: 330, transform: `translateY(${(1 - spring(f, fps, 0.2, 0.5)) * -260}px)`, opacity: spring(f, fps, 0.2, 0.5)}}>
      <ImgCard src="ai-app-builders/servers_off.webp" w={900} h={540} label="ROCKET CLOSES" sub="DEC 31" border={FX.red} /></div>
    <SharedStamp text="OFFLINE" fallStartFrame={Math.max(0, Math.round(landAt * fps) - 8)} landFrame={Math.round(landAt * fps)} top={885} width={620} fontSize={88} color={FX.red} restRotation={-8} />
    <div style={{position: 'absolute', top: 950, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(16)) + 1.6)}}><Chip red>ACCOUNTS GONE</Chip></div>
      <div style={{...pop(f, fps, loc(ctx.ss(17)) + 0.4)}}><Chip red>APPS OFFLINE</Chip></div></div>
    <div style={{position: 'absolute', top: 1085, width: '100%', textAlign: 'center', padding: '0 30px', boxSizing: 'border-box'}}>
      <KineticType words={[{text: 'EVERY', color: '#FFF'}, {text: 'HOSTED', color: FX.redSoft}, {text: 'APP', color: '#FFF'}, {text: 'DIES', color: FX.redSoft}]} startSec={loc(ctx.ss(17))} staggerSec={0.35} risePx={38} fontSize={96} letterSpacing={2} style={{fontFamily: FB, lineHeight: 1.05}} /></div>
    <div style={{position: 'absolute', top: 1280, width: '100%', display: 'flex', justifyContent: 'center', ...rise(f, fps, loc(ctx.ss(17)) + 1.4, 26)}}><Chip>DOWNLOAD BEFORE IT ENDS</Chip></div>
    <BottomBar left="DEC 31" right="ALL OFFLINE" color={FX.red} at={0.8} />
  </Push></AbsoluteFill>;
};

const Sc09: React.FC<{ctx: Ctx}> = ({ctx}) => { // verdict sent18-21
  const {f, fps, loc} = useLoc(ctx, 18);
  const crashAt = loc(ctx.ss(18)) + 1.4;
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#1B1040 0%,#120A2E 55%,#07051A 100%)', overflow: 'hidden'}}><Push dur={ctx.last + 0.28 - ctx.ss(18)}>
    <Dots /><Orb size={620} color="rgba(150,110,255,0.45)" drift={{x: -34, y: 22, durSec: 9}} style={{top: -190, left: -170}} opacity={0.22} />
    <Head text="THE VERDICT" color="#966EFF" />
    <div style={{position: 'absolute', top: 330, width: '100%'}}><BigCounter from={600} to={0} at={crashAt} dur={1.7} color={FX.redSoft} size={200} /></div>
    <div style={{position: 'absolute', top: 555, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, crashAt + 0.4)}}><Chip red>PAPER VALUE — GONE IN ONE WEEK</Chip></div>
    <div style={{position: 'absolute', top: 665, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
      <div style={{...pop(f, fps, loc(ctx.ss(18)) + 0.3)}}><Chip>ANYTHING $100M</Chip></div>
      <div style={{...pop(f, fps, loc(ctx.ss(18)) + 0.7)}}><Chip gold>ROCKET $500M</Chip></div>
      <div style={{...pop(f, fps, loc(ctx.ss(19)) + 0.3)}}><Chip red>MOCHA — AUGUST</Chip></div></div>
    <div style={{position: 'absolute', top: 800, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box', ...rise(f, fps, loc(ctx.ss(20)) + 0.6, 36)}}>
      <div style={{fontFamily: FB, fontSize: 84, lineHeight: 1.12, color: '#FFF'}}>IF YOUR APP LIVES ON<br /><span style={{color: FX.gold}}>SOMEONE ELSE'S PLATFORM,</span><br />DO YOU REALLY OWN IT?</div></div>
    <div style={{position: 'absolute', top: 1180, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(ctx.ss(20)) + 2.4)}}><Chip gold>COMMENT BELOW</Chip></div>
    <div style={{position: 'absolute', top: 1320, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', ...pop(f, fps, loc(ctx.ss(21)))}}>
      <div style={{background: FX.red, color: '#FFF', fontFamily: FF, fontWeight: 900, fontSize: 40, letterSpacing: 3, padding: '18px 44px', borderRadius: 999}}>SUBSCRIBE</div>
      <div style={{marginTop: 16, fontFamily: FF, fontWeight: 800, fontSize: 27, letterSpacing: 4, color: FX.ink}}>ON TOP DOCUMENTARY</div></div>
  </Push></AbsoluteFill>;
};

export const AiAppBuildersShort: React.FC<{words: Word[]}> = ({words}) => {
  const ctx = makeCtx(words);
  const spans: [number, number, React.FC<{ctx: Ctx}>][] = [
    [1, 4, Sc01], [5, 7, Sc02], [8, 8, Sc03], [9, 9, Sc04], [10, 12, Sc05],
    [13, 13, Sc06], [14, 15, Sc07], [16, 17, Sc08], [18, 21, Sc09],
  ];
  return <AbsoluteFill style={{background: '#060418'}}>
    {spans.map(([a, b, Sc], i) => {
      const from = Math.round(ctx.ss(a) * 60) - (i ? 3 : 0);
      const end = b === 21 ? ctx.last + 0.28 : ctx.se(b);
      const dur = Math.max(30, Math.round(end * 60) - from + 3);
      return <Sequence key={i} from={Math.max(0, from)} durationInFrames={dur}><Sc ctx={ctx} /></Sequence>;
    })}
    <CaptionBar words={words} />
  </AbsoluteFill>;
};
