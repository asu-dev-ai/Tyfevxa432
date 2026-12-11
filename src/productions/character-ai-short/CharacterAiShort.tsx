import React from 'react';
import {AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {FX} from '../ftx-short/theme';
import {Crown} from '../nokia-short/art';
import {Counter} from '../../components/Counter';
import {ChartLine} from '../../components/ChartLine';
import {KineticType} from '../../components/KineticType';
import {Stamp as SharedStamp} from '../../components/Stamp';
import {Dots, Motes, Orb, clamp01, easeOutCubic, fmtInt, prog} from '../../components/lib';
import {WORDS} from './words';
import '../../fonts';

/* Character.AI Short — "From a $2.7 Billion Google Deal to a $20 Million Bid".
 * 9 scenes, 1080x1920, 60 fps, English VO ronan (73.42s measured, words.ts).
 * ADAPTED from the Kodak Short composition (proven reference pattern): same
 * helpers (spring/pop/rise/slamFlat/Push), Kicker/Label/Chip/ImgCard cards,
 * Counter (rolling digits), KineticType, ChartLine (dot rides the line tip),
 * shared Stamp, CaptionBar. NOT a new simple composition.
 * Backgrounds are React code only, one topic-matched environment per scene
 * (GLOBAL_RULES §3). Captions 2-3 words, white badge current word, yellow
 * keywords (§5). Dense layered motion, 3+ concurrent motions per scene (§18).
 * D28 LESSON: captions live at the bottom; NO data line, counter or label in
 * the caption zone — all data stays at y <= 1560.
 * SENSITIVITY (SCRIPT.md): money/auction focus. S4 lawsuits scene is SOBER —
 * muted background, plain court document card, one line only, no faces, no
 * sensational text, restrained motion. Chat bubbles are generic shapes with
 * dots only — NO readable chat text, no recreated chats anywhere.
 * Images: 10 WebP subjects in public/character-ai/, via staticFile inside
 * animated ImgCard cards — never static stills.
 * COMPOSITION ONLY — no SFX hardcoded; SYNC below lists every motion event
 * (global seconds, derived from word onsets) for the SFX map step. */

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/* fps-aware helpers — t is always local seconds inside the scene Sequence */
const useT = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {f, fps, t: f / fps};
};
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
/* phase fade-out (scene-internal hand-off, never a blank frame) */
const fadeOut = (t: number, at: number, dur = 0.45) => 1 - clamp01((t - at) / dur);
/* multiply a pop/rise style's opacity by a phase factor — spreading pop()
 * AFTER an explicit opacity would overwrite (and silently cancel) the phase
 * fade, leaving ghost counters/chips overlapping their replacements. */
const mulOp = (style: {opacity: number; transform: string}, k: number) => ({...style, opacity: style.opacity * k});
const FF = 'Inter, sans-serif';
const FB = '"Bebas Neue", sans-serif';

/* ---- VO-anchored timing (seconds, global) ---- */
const sentStart = (n: number) => {
  const w = WORDS.find((w) => w.sent === n);
  return w ? w.start : 0;
};
const sentEnd = (n: number) => {
  const w = [...WORDS].reverse().find((w) => w.sent === n);
  return w ? w.end : 0;
};
const LAST_END = WORDS.length ? WORDS[WORDS.length - 1].end : 73.42;

/* scene spans (global seconds) — from measured sentence times (14 sentences):
 * S1=1-2, S2=3-4, S3=5-6, S4=7, S5=8, S6=9, S7=10, S8=11, S9=12-14. */
const SC = {
  s1: [sentStart(1), sentEnd(2)],
  s2: [sentStart(3), sentEnd(4)],
  s3: [sentStart(5), sentEnd(6)],
  s4: [sentStart(7), sentEnd(7)],
  s5: [sentStart(8), sentEnd(8)],
  s6: [sentStart(9), sentEnd(9)],
  s7: [sentStart(10), sentEnd(10)],
  s8: [sentStart(11), sentEnd(11)],
  s9: [sentStart(12), LAST_END + 0.28],
} as const;

/* ---- canonical motion-event windows (global seconds) for the SFX map ----
 * Every animated event is listed. Counter windows are [start, end] and land
 * exactly on their value; all other values are the event start/land time.
 * Each time is derived from a words.ts word onset (noted per event).
 * S4 events are restrained/sober — SFX there stays minimal or silent. */
export const SYNC = {
  /* S1 hook (sent 1-2) */
  s1Kicker: 0.05, // rise, scene open
  s1GoogleCard: 0.15, // slide-in, before "Google" (1.12)
  s1AppCard: 0.45, // slide-in, Character.AI app card
  count27B: [1.91, 3.48] as const, // counter $0→$2.7B, "two"(1.91) → lands on "billion"(2.93)+roll
  s1FoundersStrip: 4.58, // slide, on "company's"(4.58)
  s1FoundersChip: 5.29, // pop, on "founders."(5.29)
  s1CourtChip: 6.94, // pop, on "court"(6.94)
  count12M: [8.57, 9.91] as const, // counter 0→12M users, "twelve"(8.57) → lands on "users"(9.54)+roll
  countCrash45: [10.21, 11.9] as const, // counter $2700M→$45M crash, "about"(10.21) → past "million."(11.50)
  s1HookLine: 10.76, // kinetic "$2.7 BILLION → $45 MILLION", on "forty-five"(10.76)
  /* S2 what it was (sent 3-4) */
  s2Kicker: 12.4, // rise, scene open (sent 3 starts 12.30)
  s2CharCard: 12.5, // pop/slide, character_cards card
  s2Bubble1: 13.65, // pop, generic bubble, on "chat"(13.65)
  s2Bubble2: 14.39, // pop, generic bubble, on "characters"(14.39)
  s2ChipFamous: 15.21, // pop, on "famous"(15.21)
  s2ChipHeroes: 16.31, // pop, on "fictional"(16.31)
  s2ChipTherapist: 18.08, // pop, on "therapist."(18.08)
  s2CrowdCard: 19.03, // pop, users_crowd card, on "People"(19.03)
  s2ClockPanel: 19.03, // pop, clock panel with crowd card
  s2HoursChip: 20.12, // pop, on "hours"(20.12)
  /* S3 attention ≠ money (sent 5-6) */
  s3Kicker: 22.46, // rise, scene open (sent 5 starts 22.36)
  s3Kinetic: 22.66, // kinetic "ATTENTION ≠ MONEY", on "attention"(22.66)
  s3UsersChip: 23.76, // pop, on "was"(23.76) — attention side
  chartDown: [26.4, 28.6] as const, // ChartLine red draw down, on "losing"(26.40), 2.2s draw
  chartUp: [26.4, 28.6] as const, // ChartLine cyan attention line, same window
  countLoss85: [27.07, 28.67] as const, // counter −$0→−$8.5M, "eight"(27.07), 1.6s brisk
  s3MonthChip: 29.67, // pop, on "month."(29.67)
  /* S4 lawsuits — SOBER, restrained (sent 7) */
  s4CardFade: 30.66, // gentle fade/rise, court_doc card (sent 7 starts 30.36)
  s4SettledLine: 34.17, // fade, one sober line, on "settled"(34.17)
  /* S5 bankruptcy (sent 8) */
  s5Kicker: 37.02, // rise, scene open (sent 8 starts 36.92)
  s5CalendarCard: 37.07, // drop-in, calendar_court card
  s5OctChip: 37.08, // pop, on "October,"(37.08)
  s5FiledLabel: 39.02, // rise, on "filed"(39.02)
  chapter11Stamp: 39.74, // stamp LAND, on "bankruptcy."(39.74)
  /* S6 Disney bid (sent 9) */
  s6Kicker: 41.03, // rise, scene open (sent 9 starts 40.93)
  s6CastleCard: 41.08, // slide, disney_castle card, on "auction,"(41.08)
  count20M: [42.33, 43.83] as const, // counter $0→$20M, "twenty"(42.33), 1.5s brisk
  s6NotAppStamp: 43.88, // slam chip "LICENCE ONLY — NOT THE APP", on "not"(43.88)
  s6LicenceChip: 45.61, // pop, on "licence"(45.61)
  /* S7 platform bid (sent 10) */
  s7Kicker: 47.61, // rise, scene open (sent 10 starts 47.51)
  s7GavelCard: 47.66, // slide, auction_gavel card
  s7PhoneCard: 47.96, // slide/flip, app_phone small card
  s7ModelsChip: 48.81, // pop, on "models"(48.81)
  s7UsersChip: 49.78, // pop, on "users,"(49.78)
  s7WinningChip: 50.87, // pop, on "winning"(50.87)
  count247M: [51.85, 53.45] as const, // counter $0→$24.7M, "twenty-four"(51.85), 1.6s brisk
  s7NonCashChip: 54.28, // pop "+ NON-CASH", on "cash."(54.28)
  /* S8 states object (sent 11) */
  s8Kicker: 54.99, // rise, scene open (sent 11 starts 54.89)
  s8LockCard: 55.09, // pop, privacy_lock card, on "thirty-nine"(55.09)
  count39: [55.09, 56.49] as const, // counter 0→39 states, "thirty-nine"(55.09), 1.4s brisk
  s8ObjectChip: 56.66, // pop, on "objecting,"(56.66)
  s8Tiles: 56.66, // state tiles light up staggered from here
  s8PrivateChip: 59.25, // pop + lock motif, on "private"(59.25)
  /* S9 hearing + close (sent 12-14) */
  s9Kicker: 60.44, // rise, scene open (sent 12 starts 60.34)
  s9CalendarCard: 60.49, // slide, calendar_court card
  s9DecStamp: 60.96, // stamp slam "DEC 14-15", on "fourteenth"(60.96)
  s9CourtDecides: 63.2, // slam "COURT DECIDES", on "decides."(63.20)
  s9Question: 65.31, // rise, closing question panel, on "when"(65.31)
  subscribe: 70.1, // pop, subscribe plate + Crown + bell, on "Subscribe"(70.10)
} as const;

/** Slow cinematic push-in — keeps every hold beat alive. */
const Push: React.FC<{dur: number; amt?: number; children: React.ReactNode}> = ({dur, amt = 0.05, children}) => {
  const {f, fps} = useT();
  const t = f / fps;
  const s = 1 + prog(t, 0, dur) * amt;
  return <div style={{position: 'absolute', inset: 0, transform: `scale(${s})`}}>{children}</div>;
};

const Kicker: React.FC<{children: React.ReactNode; color?: string}> = ({children, color = FX.cyan}) => (
  <div style={{display: 'inline-block', background: FX.panel, border: `2px solid ${color}`, color: FX.ink, fontFamily: FF, fontWeight: 800, fontSize: 29, letterSpacing: 3, padding: '11px 24px', borderRadius: 999}}>{children}</div>
);
const Label: React.FC<{children: React.ReactNode; color?: string; size?: number}> = ({children, color = FX.dim, size = 33}) => (
  <div style={{fontFamily: FF, fontWeight: 800, fontSize: size, letterSpacing: 3.5, color, textAlign: 'center'}}>{children}</div>
);
const Stamp: React.FC<{children: React.ReactNode; color?: string; size?: number}> = ({children, color = FX.red, size = 62}) => (
  <div style={{display: 'inline-block', background: 'rgba(10,4,6,0.78)', border: `5px solid ${color}`, color: color === FX.red ? FX.redSoft : color, fontFamily: FF, fontWeight: 900, fontSize: size, letterSpacing: 3, padding: '12px 30px', borderRadius: 14, whiteSpace: 'nowrap'}}>{children}</div>
);
const Chip: React.FC<{children: React.ReactNode; gold?: boolean; red?: boolean; green?: boolean}> = ({children, gold, red, green}) => (
  <div style={{display: 'inline-block', background: 'rgba(5,8,15,0.85)', border: `2px solid ${red ? FX.red : gold ? FX.gold : green ? FX.money : FX.panelEdge}`, borderRadius: 999, padding: '12px 26px', fontFamily: FF, fontWeight: 800, fontSize: 28, letterSpacing: 2, color: red ? FX.redSoft : gold ? FX.gold : green ? FX.money : FX.ink, whiteSpace: 'nowrap'}}>{children}</div>
);

/** Generated-image subject card on a code background: image (cover) + label bar.
 * `h` is the TOTAL card height; the label bar takes 84px of it. */
const ImgCard: React.FC<{
  src: string; w: number; h: number; label?: string; sub?: string;
  border?: string; shadow?: string; imgStyle?: React.CSSProperties; style?: React.CSSProperties;
}> = ({src, w, h, label, sub, border = FX.panelEdge, shadow, imgStyle, style}) => (
  <div style={{width: w, background: '#0B0F19', border: `3px solid ${border}`, borderRadius: 22, overflow: 'hidden', boxShadow: shadow ?? '0 30px 80px rgba(0,0,0,0.6)', ...style}}>
    <Img src={staticFile(src)} alt="" style={{display: 'block', width: '100%', height: label || sub ? h - 84 : h, objectFit: 'cover', ...imgStyle}} />
    {label || sub ? (
      <div style={{padding: '16px 22px', display: 'flex', alignItems: 'baseline', gap: 12, height: 84, boxSizing: 'border-box'}}>
        {label ? <span style={{fontFamily: FF, fontWeight: 900, fontSize: 30, letterSpacing: 2, color: FX.ink, whiteSpace: 'nowrap'}}>{label}</span> : null}
        {sub ? <span style={{fontFamily: FF, fontWeight: 800, fontSize: 24, letterSpacing: 2, color: FX.dim, whiteSpace: 'nowrap'}}>{sub}</span> : null}
      </div>
    ) : null}
  </div>
);

/** Generic chat bubble — shape + typing dots only, NO readable text. */
const Bubble: React.FC<{w: number; color: string; t: number; phase: number; tail: 'left' | 'right'}> = ({w, color, t, phase, tail}) => (
  <div style={{position: 'relative', width: w, height: 92, background: 'rgba(16,22,35,0.92)', border: `3px solid ${color}`, borderRadius: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, boxShadow: `0 18px 44px rgba(0,0,0,0.5), 0 0 26px ${color}44`}}>
    {[0, 1, 2].map((i) => (
      <div key={i} style={{width: 18, height: 18, borderRadius: '50%', background: color, opacity: 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 4.4 + phase + i * 1.1)), transform: `translateY(${Math.sin(t * 4.4 + phase + i * 1.1) * 5}px)`}} />
    ))}
    <div style={{position: 'absolute', bottom: -14, [tail]: 34, width: 30, height: 30, background: 'rgba(16,22,35,0.92)', borderRight: tail === 'right' ? `3px solid ${color}` : 'none', borderLeft: tail === 'left' ? `3px solid ${color}` : 'none', borderBottom: `3px solid ${color}`, transform: 'rotate(45deg)'} as React.CSSProperties} />
  </div>
);

/* ---------------- captions — 2-3 words at a time ----------------
 * Current word in a WHITE badge, key words YELLOW. Compact centered pill
 * at the bottom (bottom: 64). Data lines never enter this zone. */
const KEYWORDS = new Set([
  'google', 'billion', 'founders', 'court', 'decides', 'twelve', 'million',
  'users', 'forty-five', 'character.ai', 'chat', 'characters', 'therapist',
  'hours', 'attention', 'never', 'money', 'losing', 'eight', 'nine', 'month',
  'lawsuits', 'alleged', 'settled', 'january', 'admission', 'october',
  'bankruptcy', 'auction', 'disney', 'twenty', 'licence', 'technology',
  'models', 'winning', 'twenty-four', 'cash', 'thirty-nine', 'states',
  'objecting', 'private', 'chats', 'december', 'fourteenth', 'fifteenth',
  'judge', 'asset', 'companion', 'worth', 'subscribe', 'documentary',
]);
const CaptionBar: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const sent = WORDS.reduce<{n: number; start: number; end: number} | null>((acc, w) => {
    if (t >= w.start - 0.1 && t <= w.end + 0.3) {
      if (!acc || w.sent !== acc.n) return {n: w.sent, start: w.start, end: w.end};
      return {n: acc.n, start: acc.start, end: w.end};
    }
    return acc;
  }, null);
  if (!sent) return null;
  const words = WORDS.filter((w) => w.sent === sent.n);
  let cur = words.findIndex((w) => t >= w.start && t < w.end);
  if (cur < 0) {
    const spokenIdx = words.map((w, i) => (t >= w.end ? i : -1)).filter((i) => i >= 0);
    cur = spokenIdx.length ? spokenIdx[spokenIdx.length - 1] : words.findIndex((w) => t < w.start);
    if (cur < 0) cur = 0;
  }
  const chunk = Math.floor(cur / 3) * 3;
  const show = words.slice(chunk, chunk + 3);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 64, display: 'flex', justifyContent: 'center', zIndex: 30}}>
      <div style={{background: 'rgba(5,8,15,0.82)', borderRadius: 999, padding: '16px 30px', fontSize: 44, lineHeight: 1.2, fontWeight: 600, textAlign: 'center', fontFamily: FF, color: FX.ink}}>
        {show.map((w, i) => {
          const gi = chunk + i;
          const isCurrent = gi === cur;
          const spoken = t >= w.start;
          const key = KEYWORDS.has(w.w.toLowerCase().replace(/[.,:;]/g, ''));
          return (
            <span
              key={i}
              style={
                isCurrent
                  ? {background: '#FFFFFF', color: '#0B0F19', fontWeight: 800, borderRadius: 10, padding: '4px 12px', margin: '0 4px'}
                  : {color: key && spoken ? FX.gold : spoken ? FX.ink : 'rgba(244,241,232,0.4)', fontWeight: key && spoken ? 800 : 600, margin: '0 4px'}
              }
            >
              {w.w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/* ================= SCENE 01 | HOOK (sent 1-2) =================
 * Violet-indigo chat-app night: rotating bubble rings, rising bubble outlines.
 * Google + app cards slide in tilted; $2.7B counter rolls up on the spoken
 * number; founders strip; then phase B — court chip, 12M users counter
 * landing, and the $2.7B counter CRASHING to ~$45M with the kinetic hook. */
const Sc01: React.FC = () => {
  const {f, fps, t} = useT();
  const start = SC.s1[0];
  const loc = (g: number) => Math.max(0, g - start);
  const crashAt = loc(SYNC.countCrash45[0]);
  const phaseB = prog(t, loc(SYNC.s1CourtChip) - 0.75, 0.5); // hand-off at "This week"
  const phaseC = prog(t, loc(SYNC.count12M[0]) - 0.45, 0.5); // founders strip -> 12M counter, only as it rolls
  const crashP = prog(t, crashAt, SYNC.countCrash45[1] - SYNC.countCrash45[0]);
  const bubbles = [
    {x: 70, w: 150, sp: 46, off: 0}, {x: 820, w: 190, sp: 38, off: 420},
    {x: 180, w: 110, sp: 56, off: 900}, {x: 700, w: 130, sp: 50, off: 1250},
    {x: 430, w: 170, sp: 34, off: 650},
  ];
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #1B1040 0%, #120A2E 55%, #07051A 100%)', overflow: 'hidden'}}>
      <Push dur={SC.s1[1] - SC.s1[0]} amt={0.04}>
        <Dots />
        {/* rotating chat-ring motif */}
        <div style={{position: 'absolute', left: 20, top: 420, width: 1040, height: 1040, transform: `rotate(${t * 7}deg)`}}>
          <svg width={1040} height={1040} viewBox="0 0 1040 1040">
            <circle cx={520} cy={520} r={500} fill="none" stroke="rgba(150,110,255,0.3)" strokeWidth={3} strokeDasharray="4 22" />
            <circle cx={520} cy={520} r={415} fill="none" stroke="rgba(53,196,232,0.22)" strokeWidth={2} strokeDasharray="2 16" />
          </svg>
        </div>
        {/* rising generic bubble outlines (no text) */}
        {bubbles.map((b, i) => {
          const y = 1650 - ((t * b.sp + b.off) % 1500);
          return (
            <div key={i} style={{position: 'absolute', left: b.x, top: y, width: b.w, height: b.w * 0.52, borderRadius: 26, background: i % 2 ? 'rgba(53,196,232,0.13)' : 'rgba(150,110,255,0.16)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10}}>
              {[0, 1, 2].map((d) => (
                <div key={d} style={{width: 11, height: 11, borderRadius: '50%', background: i % 2 ? 'rgba(53,196,232,0.5)' : 'rgba(150,110,255,0.55)'}} />
              ))}
            </div>
          );
        })}
        <Orb size={620} color="rgba(150,110,255,0.45)" drift={{x: 34, y: 22, durSec: 9}} style={{top: -190, right: -170}} opacity={0.22} />
        <div style={{position: 'absolute', top: 205, width: '100%', textAlign: 'center', ...rise(f, fps, loc(SYNC.s1Kicker))}}>
          <Kicker color="#966EFF">CHARACTER.AI — THE COLLAPSE</Kicker>
        </div>
        {/* Google HQ + app cards slide in tilted (2.5D) */}
        <div style={{position: 'absolute', left: 60, top: 325, transform: `translateX(${(1 - spring(f, fps, loc(SYNC.s1GoogleCard), 0.5)) * -110}px) rotate(-2.5deg)`, opacity: spring(f, fps, loc(SYNC.s1GoogleCard), 0.5)}}>
          <ImgCard src="character-ai/google_hq.webp" w={460} h={430} label="GOOGLE" sub="2024" border={FX.cyan} shadow="0 30px 80px rgba(0,0,0,0.6), 0 0 40px rgba(53,196,232,0.25)" />
        </div>
        <div style={{position: 'absolute', left: 560, top: 325, transform: `translateX(${(1 - spring(f, fps, loc(SYNC.s1AppCard), 0.5)) * 110}px) rotate(2.5deg)`, opacity: spring(f, fps, loc(SYNC.s1AppCard), 0.5)}}>
          <ImgCard src="character-ai/app_phone.webp" w={460} h={430} label="CHARACTER.AI" sub="THE APP" border="#966EFF" shadow="0 30px 80px rgba(0,0,0,0.6), 0 0 40px rgba(150,110,255,0.35)" />
        </div>
        {/* $2.7B counter rolls up, then fades as the crash counter takes its place */}
        <div style={{position: 'absolute', top: 795, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', ...mulOp(pop(f, fps, loc(SYNC.count27B[0]) - 0.05), fadeOut(t, crashAt - 0.35, 0.3))}}>
          <span style={{fontFamily: FB, fontSize: 185, color: FX.gold, lineHeight: 1, fontVariantNumeric: 'tabular-nums', textShadow: '0 0 44px rgba(245,197,24,0.35)'}}>
            <Counter bare to={2.7} startSec={loc(SYNC.count27B[0])} durSec={SYNC.count27B[1] - SYNC.count27B[0]} format={(v) => v.toFixed(1)} prefix="$" suffix="B" />
          </span>
        </div>
        {/* crash counter $2700M → $45M, same zone, red */}
        <div style={{position: 'absolute', top: 795, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: clamp01((t - crashAt) / 0.25), transform: `translateY(${(1 - spring(f, fps, crashAt, 0.4)) * 40}px)`}}>
          <span style={{fontFamily: FB, fontSize: 185, color: FX.redSoft, lineHeight: 1, fontVariantNumeric: 'tabular-nums', textShadow: '0 0 44px rgba(229,72,77,0.4)'}}>
            <Counter bare from={2700} to={45} startSec={crashAt} durSec={SYNC.countCrash45[1] - SYNC.countCrash45[0]} format={(v) => fmtInt(v)} prefix="$" suffix="M" />
          </span>
        </div>
        {/* chip under the counter: founders (phase A) → court decides (phase B) */}
        <div style={{position: 'absolute', top: 1005, width: '100%', display: 'flex', justifyContent: 'center', ...mulOp(pop(f, fps, loc(SYNC.s1FoundersChip)), 1 - phaseB)}}>
          <Chip gold>GOOGLE PAID — FOR THE FOUNDERS</Chip>
        </div>
        <div style={{position: 'absolute', top: 1005, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(SYNC.s1CourtChip))}}>
          <Chip red>THIS WEEK — A COURT DECIDES</Chip>
        </div>
        {/* founders deal strip (phase A bottom) */}
        <div style={{position: 'absolute', left: 90, top: 1115, width: 900, height: 355, borderRadius: 20, overflow: 'hidden', border: `3px solid ${FX.gold}`, opacity: spring(f, fps, loc(SYNC.s1FoundersStrip), 0.5) * (1 - phaseC), transform: `translateY(${(1 - spring(f, fps, loc(SYNC.s1FoundersStrip), 0.5)) * 70 + phaseC * 60}px)`, boxShadow: '0 30px 80px rgba(0,0,0,0.6)'}}>
          <Img src={staticFile('character-ai/founders_deal.webp')} alt="" style={{display: 'block', width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 35%'}} />
          <div style={{position: 'absolute', left: 0, bottom: 0, background: 'rgba(5,8,15,0.88)', padding: '12px 24px', borderRadius: '0 16px 0 0'}}>
            <span style={{fontFamily: FF, fontWeight: 900, fontSize: 28, letterSpacing: 3, color: FX.gold}}>THE FOUNDERS DEAL</span>
            <span style={{fontFamily: FF, fontWeight: 800, fontSize: 23, letterSpacing: 2, color: FX.dim, marginLeft: 14}}>TWO YEARS AGO</span>
          </div>
        </div>
        {/* 12M users counter (phase B bottom) */}
        <div style={{position: 'absolute', top: 1075, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: phaseC, transform: `translateY(${(1 - phaseC) * 50}px)`}}>
          <span style={{fontFamily: FB, fontSize: 150, color: FX.cyan, lineHeight: 1, fontVariantNumeric: 'tabular-nums', textShadow: '0 0 40px rgba(53,196,232,0.35)'}}>
            <Counter bare to={12} startSec={loc(SYNC.count12M[0])} durSec={SYNC.count12M[1] - SYNC.count12M[0]} format={(v) => fmtInt(v)} suffix="M" />
          </span>
          <span style={{marginTop: 8, ...pop(f, fps, loc(SYNC.count12M[1]) - 0.37)}}><Chip>USERS — UP FOR GRABS</Chip></span>
        </div>
        {/* value-collapse data bar — appears with the crash counter, gold bar
            shrinks as the crash rolls (fills the lower frame, y <= 1560) */}
        <div style={{position: 'absolute', left: 90, top: 1310, width: 900, background: 'rgba(5,8,15,0.85)', border: `2px solid ${FX.panelEdge}`, borderRadius: 18, padding: '20px 28px', boxSizing: 'border-box', opacity: clamp01((t - crashAt) / 0.3), transform: `translateY(${(1 - spring(f, fps, crashAt, 0.45)) * 44}px)`}}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
            <span style={{fontFamily: FF, fontWeight: 900, fontSize: 30, letterSpacing: 2, color: FX.gold}}>$2.7B · 2024</span>
            <span style={{fontFamily: FF, fontWeight: 900, fontSize: 30, letterSpacing: 2, color: FX.redSoft}}>$45M · 2026</span>
          </div>
          <div style={{marginTop: 14, height: 26, borderRadius: 999, background: 'rgba(229,72,77,0.28)', overflow: 'hidden'}}>
            <div style={{width: `${mix(100, 5, crashP)}%`, height: '100%', borderRadius: 999, background: `linear-gradient(90deg, ${FX.gold}, ${FX.red})`}} />
          </div>
        </div>
        {/* kinetic hook line lands with the crash */}
        <div style={{position: 'absolute', top: 1470, width: '100%', textAlign: 'center', padding: '0 30px', boxSizing: 'border-box'}}>
          <KineticType
            words={[
              {text: '$2.7', color: FX.gold}, {text: 'BILLION', color: FX.gold},
              {text: '→', color: '#FFFFFF'}, {text: '$45', color: FX.redSoft},
              {text: 'MILLION', color: FX.redSoft},
            ]}
            startSec={loc(SYNC.s1HookLine)} staggerSec={0.13} risePx={34} fontSize={66} letterSpacing={2}
            style={{fontFamily: FB, lineHeight: 1.05}}
          />
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE 02 | WHAT IT WAS (sent 3-4) =================
 * Teal-violet chat world: drifting bubble outlines, typing-dot pulses.
 * Character cards pop in; generic bubbles (dots only, no text) alternate;
 * category chips land on the spoken words; then clock panel (hands spinning)
 * + users crowd card for "hours a day". */
const Sc02: React.FC = () => {
  const {f, fps, t} = useT();
  const start = SC.s2[0];
  const loc = (g: number) => Math.max(0, g - start);
  const phaseB = prog(t, loc(SYNC.s2CrowdCard) - 0.45, 0.5);
  const clockSpin = prog(t, loc(SYNC.s2HoursChip), 2.4);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #062A33 0%, #0A1E3A 55%, #050D1F 100%)', overflow: 'hidden'}}>
      <Push dur={SC.s2[1] - SC.s2[0]} amt={0.04}>
        <Dots />
        {/* drifting bubble outlines */}
        {[{x: 60, y: 300, w: 170}, {x: 830, y: 560, w: 140}, {x: 90, y: 1180, w: 200}, {x: 790, y: 1330, w: 160}].map((b, i) => (
          <div key={i} style={{position: 'absolute', left: b.x, top: b.y + Math.sin(t * 0.9 + i * 1.7) * 22, width: b.w, height: b.w * 0.52, borderRadius: 26, background: i % 2 ? 'rgba(53,196,232,0.12)' : 'rgba(62,217,126,0.11)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10}}>
            {[0, 1, 2].map((d) => (
              <div key={d} style={{width: 11, height: 11, borderRadius: '50%', background: i % 2 ? 'rgba(53,196,232,0.45)' : 'rgba(62,217,126,0.42)'}} />
            ))}
          </div>
        ))}
        <Orb size={600} color="rgba(53,196,232,0.4)" drift={{x: -30, y: 26, durSec: 10}} style={{top: -180, left: -160}} opacity={0.2} />
        <div style={{position: 'absolute', top: 205, width: '100%', textAlign: 'center', ...rise(f, fps, loc(SYNC.s2Kicker))}}>
          <Kicker color={FX.cyan}>WHAT IT WAS</Kicker>
        </div>
        {/* character cards — wide card pops in */}
        <div style={{position: 'absolute', left: 70, top: 310, transform: `translateY(${(1 - spring(f, fps, loc(SYNC.s2CharCard), 0.5)) * 80}px) rotate(-1.5deg)`, opacity: spring(f, fps, loc(SYNC.s2CharCard), 0.5)}}>
          <ImgCard src="character-ai/character_cards.webp" w={940} h={510} label="AI CHARACTERS" sub="CHAT WITH ANYONE" border={FX.cyan} shadow="0 30px 80px rgba(0,0,0,0.6), 0 0 44px rgba(53,196,232,0.25)" />
        </div>
        {/* category chips land on the spoken words */}
        <div style={{position: 'absolute', top: 860, width: '100%', display: 'flex', justifyContent: 'center', gap: 20, padding: '0 40px', boxSizing: 'border-box'}}>
          <div style={{...pop(f, fps, loc(SYNC.s2ChipFamous))}}><Chip gold>FAMOUS FACES</Chip></div>
          <div style={{...pop(f, fps, loc(SYNC.s2ChipHeroes))}}><Chip>FICTIONAL HEROES</Chip></div>
        </div>
        <div style={{position: 'absolute', top: 950, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(SYNC.s2ChipTherapist))}}>
          <Chip green>EVEN A THERAPIST</Chip>
        </div>
        {/* generic chat bubbles (phase A) — dots only, never readable text */}
        <div style={{position: 'absolute', left: 90, top: 1075, opacity: (1 - phaseB), transform: `translateX(${(1 - spring(f, fps, loc(SYNC.s2Bubble1), 0.45)) * -90}px)`, }}>
          <div style={{opacity: spring(f, fps, loc(SYNC.s2Bubble1), 0.45)}}>
            <Bubble w={430} color={FX.cyan} t={t} phase={0} tail="left" />
          </div>
        </div>
        <div style={{position: 'absolute', right: 90, top: 1235, opacity: 1 - phaseB, transform: `translateX(${(1 - spring(f, fps, loc(SYNC.s2Bubble2), 0.45)) * 90}px)`}}>
          <div style={{opacity: spring(f, fps, loc(SYNC.s2Bubble2), 0.45)}}>
            <Bubble w={430} color="#966EFF" t={t} phase={2.2} tail="right" />
          </div>
        </div>
        <div style={{position: 'absolute', top: 1405, width: '100%', textAlign: 'center', ...mulOp(rise(f, fps, loc(SYNC.s2Bubble2) + 0.4, 26), 1 - phaseB)}}>
          <Label color={FX.ink} size={27}>CHAT WITH AI CHARACTERS</Label>
        </div>
        {/* clock panel (phase B left) — hands spin through the hours */}
        <div style={{position: 'absolute', left: 70, top: 1075, width: 440, height: 440, background: FX.panel, border: `3px solid ${FX.gold}`, borderRadius: 22, boxShadow: '0 30px 80px rgba(0,0,0,0.6), 0 0 36px rgba(245,197,24,0.2)', opacity: phaseB, transform: `translateY(${(1 - phaseB) * 60}px)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12}}>
          <svg width={250} height={250} viewBox="0 0 250 250">
            <circle cx={125} cy={125} r={112} fill="none" stroke={FX.gold} strokeWidth={7} />
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((a) => (
              <line key={a} x1={125 + 92 * Math.cos((a * Math.PI) / 180)} y1={125 + 92 * Math.sin((a * Math.PI) / 180)} x2={125 + 104 * Math.cos((a * Math.PI) / 180)} y2={125 + 104 * Math.sin((a * Math.PI) / 180)} stroke={FX.dim} strokeWidth={5} />
            ))}
            <line x1={125} y1={125} x2={125 + 62 * Math.cos(((clockSpin * 720 - 90) * Math.PI) / 180)} y2={125 + 62 * Math.sin(((clockSpin * 720 - 90) * Math.PI) / 180)} stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" />
            <line x1={125} y1={125} x2={125 + 92 * Math.cos(((clockSpin * 4320 - 90) * Math.PI) / 180)} y2={125 + 92 * Math.sin(((clockSpin * 4320 - 90) * Math.PI) / 180)} stroke={FX.redSoft} strokeWidth={6} strokeLinecap="round" />
            <circle cx={125} cy={125} r={11} fill={FX.gold} />
          </svg>
          <div style={{...pop(f, fps, loc(SYNC.s2HoursChip))}}><Chip gold>HOURS A DAY</Chip></div>
        </div>
        {/* users crowd card (phase B right) */}
        <div style={{position: 'absolute', left: 540, top: 1075, opacity: phaseB, transform: `translateY(${(1 - phaseB) * 60}px) rotate(1.5deg)`}}>
          <ImgCard src="character-ai/users_crowd.webp" w={470} h={440} label="12M USERS" sub="TALKING DAILY" border={FX.cyan} />
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE 03 | ATTENTION ≠ MONEY (sent 5-6) =================
 * Dark red falling grid. Kinetic verdict, then the split chart: cyan
 * attention line climbing, red money line crashing (dots ride both tips),
 * and the −$8.5M/month loss counter rolling briskly beside it. */
const Sc03: React.FC = () => {
  const {f, fps, t} = useT();
  const start = SC.s3[0];
  const loc = (g: number) => Math.max(0, g - start);
  const chartAt = loc(SYNC.chartDown[0]);
  const chartDur = SYNC.chartDown[1] - SYNC.chartDown[0];
  const ringOn = t > chartAt + chartDur;
  const ringPulse = 1 + 0.12 * Math.sin(t * 4);
  const coins = [0, 1, 2, 3, 4].map((i) => ({
    x: 120 + ((i * 173) % 820),
    y: 430 + ((t * 120 + i * 150) % 560),
    o: 0.25 + 0.4 * (0.5 + 0.5 * Math.sin(t * 3 + i * 1.4)),
  }));
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #1A0608 0%, #2A0A0C 55%, #0A0505 100%)', overflow: 'hidden'}}>
      <Push dur={SC.s3[1] - SC.s3[0]} amt={0.03}>
        <Dots />
        <div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, transparent 0px, transparent 95px, rgba(229,72,77,0.08) 95px, rgba(229,72,77,0.08) 96px), repeating-linear-gradient(90deg, transparent 0px, transparent 119px, rgba(229,72,77,0.08) 119px, rgba(229,72,77,0.08) 120px)'}} />
        {/* falling coin motes — money draining */}
        {coins.map((c, i) => (
          <div key={i} style={{position: 'absolute', left: c.x, top: c.y, width: 20, height: 20, borderRadius: '50%', background: FX.gold, opacity: c.o * clamp01((t - chartAt) / 0.4), boxShadow: '0 0 14px rgba(245,197,24,0.7)'}} />
        ))}
        <div style={{position: 'absolute', top: 205, width: '100%', textAlign: 'center', ...rise(f, fps, loc(SYNC.s3Kicker))}}>
          <Kicker color={FX.red}>THE PROBLEM</Kicker>
        </div>
        <div style={{position: 'absolute', top: 300, width: '100%', textAlign: 'center', padding: '0 30px', boxSizing: 'border-box'}}>
          <KineticType
            words={[{text: 'ATTENTION', color: FX.cyan}, {text: '≠', color: '#FFFFFF'}, {text: 'MONEY', color: FX.redSoft}]}
            startSec={loc(SYNC.s3Kinetic)} staggerSec={0.65} risePx={38} fontSize={104} letterSpacing={2}
            style={{fontFamily: FB, lineHeight: 1.05}}
          />
        </div>
        {/* split chart panel */}
        <div style={{position: 'absolute', left: 90, top: 470, width: 900, height: 540, background: 'rgba(5,8,15,0.85)', border: `3px solid ${FX.red}`, borderRadius: 22, overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,0.6)', ...pop(f, fps, loc(SYNC.s3UsersChip))}}>
          {[110, 270, 430].map((y) => (
            <div key={y} style={{position: 'absolute', left: 0, right: 0, top: y, height: 2, background: 'rgba(229,72,77,0.18)'}} />
          ))}
          <span style={{position: 'absolute', left: 22, top: 36, fontFamily: FF, fontWeight: 900, fontSize: 27, letterSpacing: 2, color: FX.cyan}}>ATTENTION ↑</span>
          <span style={{position: 'absolute', left: 22, bottom: 30, fontFamily: FF, fontWeight: 900, fontSize: 27, letterSpacing: 2, color: FX.redSoft}}>MONEY ↓</span>
          {/* faint dashed guides (same paths) so the panel is never an empty box
              before the draw; they fade as the solid lines take over */}
          <svg width={900} height={540} viewBox="0 0 900 540" style={{position: 'absolute', left: 0, top: 0, opacity: 0.4 * (1 - prog(t, chartAt, chartDur))}}>
            <path d="M70 400 L330 320 L580 210 L830 110" fill="none" stroke={FX.cyan} strokeWidth={5} strokeDasharray="12 14" />
            <path d="M70 120 L330 220 L580 340 L830 450" fill="none" stroke={FX.red} strokeWidth={5} strokeDasharray="12 14" />
          </svg>
          <ChartLine d="M70 400 L330 320 L580 210 L830 110" width={900} height={540} drawStartSec={chartAt} drawDurSec={chartDur} stroke={FX.cyan} strokeWidth={8} dotColor={FX.cyan} dotRadius={13} dotPulse style={{position: 'absolute', left: 0, top: 0}} />
          <ChartLine d="M70 120 L330 220 L580 340 L830 450" width={900} height={540} drawStartSec={chartAt} drawDurSec={chartDur} stroke={FX.red} strokeWidth={11} dotColor={FX.gold} dotRadius={16} dotPulse fillD="M70 120 L330 220 L580 340 L830 450 L830 540 L70 540 Z" fillColor={FX.red} fillMaxOpacity={0.16} style={{position: 'absolute', left: 0, top: 0}} />
        </div>
        {/* red ring pulsing on the money-line end point */}
        <div style={{position: 'absolute', left: 875, top: 875, width: 90, height: 90, borderRadius: '50%', border: `6px solid ${FX.red}`, opacity: ringOn ? 0.9 : 0, transform: `scale(${ringPulse})`, boxShadow: '0 0 24px rgba(229,72,77,0.6)'}} />
        {/* monthly loss counter — brisk, lands exactly −8.5 */}
        <div style={{position: 'absolute', top: 1065, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', ...pop(f, fps, loc(SYNC.countLoss85[0]) - 0.05)}}>
          <span style={{fontFamily: FB, fontSize: 175, color: FX.redSoft, lineHeight: 1, fontVariantNumeric: 'tabular-nums', textShadow: '0 0 42px rgba(229,72,77,0.4)'}}>
            <Counter bare to={8.5} startSec={loc(SYNC.countLoss85[0])} durSec={SYNC.countLoss85[1] - SYNC.countLoss85[0]} format={(v) => v.toFixed(1)} prefix="−$" suffix="M" />
          </span>
          <span style={{marginTop: 10}}><Chip red>LOSING EIGHT TO NINE MILLION</Chip></span>
        </div>
        <div style={{position: 'absolute', top: 1405, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(SYNC.s3MonthChip))}}>
          <Chip red>EVERY SINGLE MONTH</Chip>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE 04 | LAWSUITS — SOBER (sent 7) =================
 * Muted slate, plain court document card, ONE sober line. No faces, no
 * sensational text, no chat recreation. Restrained motion only: a very slow
 * push, the card's gentle rise, a thin rule drawing, the line fading in on
 * "settled". Deliberately quieter than every other scene. */
const Sc04: React.FC = () => {
  const {f, fps, t} = useT();
  const start = SC.s4[0];
  const loc = (g: number) => Math.max(0, g - start);
  const cardP = easeOutCubic(clamp01((t - loc(SYNC.s4CardFade)) / 0.9));
  const ruleP = prog(t, loc(SYNC.s4SettledLine) - 0.4, 1.1);
  const lineP = clamp01((t - loc(SYNC.s4SettledLine)) / 0.7);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #23272E 0%, #191C21 55%, #101216 100%)', overflow: 'hidden'}}>
      <Push dur={SC.s4[1] - SC.s4[0]} amt={0.015}>
        <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.5) 100%)'}} />
        <div style={{position: 'absolute', top: 230, width: '100%', textAlign: 'center', opacity: clamp01(t / 0.8)}}>
          <span style={{fontFamily: FF, fontWeight: 800, fontSize: 30, letterSpacing: 5, color: '#9AA3B2'}}>THE LAWSUITS</span>
        </div>
        {/* plain court document card — gentle rise, no pop, no stamp */}
        <div style={{position: 'absolute', left: 80, top: 320, opacity: cardP, transform: `translateY(${(1 - cardP) * 36}px)`}}>
          <ImgCard src="character-ai/court_doc.webp" w={920} h={820} label="COURT DOCUMENTS" sub="CASES SETTLED" border="#4A5262" shadow="0 24px 60px rgba(0,0,0,0.55)" />
        </div>
        {/* thin rule drawing under the card */}
        <div style={{position: 'absolute', left: 290, top: 1190, width: 500, height: 3, background: 'rgba(154,163,178,0.25)'}}>
          <div style={{width: `${ruleP * 100}%`, height: '100%', background: '#9AA3B2'}} />
        </div>
        {/* the one sober line */}
        <div style={{position: 'absolute', top: 1250, width: '100%', textAlign: 'center', padding: '0 80px', boxSizing: 'border-box', opacity: lineP, transform: `translateY(${(1 - easeOutCubic(lineP)) * 18}px)`}}>
          <div style={{fontFamily: FF, fontWeight: 700, fontSize: 44, lineHeight: 1.45, letterSpacing: 1, color: '#C9CFD9'}}>
            The cases settled in January,<br />with no admission.
          </div>
        </div>
        <div style={{position: 'absolute', top: 1485, width: '100%', textAlign: 'center', opacity: 0.75 * lineP}}>
          <span style={{fontFamily: FF, fontWeight: 700, fontSize: 25, letterSpacing: 4, color: '#7C8595'}}>ALLEGATIONS — AS REPORTED</span>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE 05 | BANKRUPTCY (sent 8) =================
 * Charcoal with courthouse-column silhouettes (adapted from Kodak S8).
 * Calendar card drops in, OCT 2026 chip pops on the spoken month, the shared
 * Stamp slams CHAPTER 11 landing exactly on "bankruptcy.", scene dims after. */
const Sc05: React.FC = () => {
  const {f, fps, t} = useT();
  const start = SC.s5[0];
  const loc = (g: number) => Math.max(0, g - start);
  const landAt = loc(SYNC.chapter11Stamp);
  const landFrame = Math.round(landAt * fps);
  const dimP = prog(t, landAt, 0.8);
  return (
    <AbsoluteFill style={{background: '#0A0A0C', overflow: 'hidden'}}>
      <Push dur={SC.s5[1] - SC.s5[0]} amt={0.03}>
        <Dots />
        {/* courthouse columns */}
        <svg width={1080} height={220} viewBox="0 0 1080 220" style={{position: 'absolute', left: 0, top: 120, opacity: 0.6}}>
          <rect x={60} y={60} width={70} height={160} fill="#16181D" />
          <rect x={200} y={40} width={70} height={180} fill="#16181D" />
          <rect x={340} y={60} width={70} height={160} fill="#16181D" />
          <rect x={670} y={60} width={70} height={160} fill="#16181D" />
          <rect x={810} y={40} width={70} height={180} fill="#16181D" />
          <rect x={950} y={60} width={70} height={160} fill="#16181D" />
          <polygon points="540,0 40,40 1040,40" fill="#16181D" />
        </svg>
        <div style={{position: 'absolute', top: 205, width: '100%', textAlign: 'center', ...rise(f, fps, loc(SYNC.s5Kicker))}}>
          <Kicker color={FX.red}>BANKRUPTCY</Kicker>
        </div>
        {/* calendar / court card — heavy drop */}
        <div style={{position: 'absolute', left: 90, top: 330, transform: `translateY(${(1 - spring(f, fps, loc(SYNC.s5CalendarCard), 0.5)) * -320}px)`, opacity: spring(f, fps, loc(SYNC.s5CalendarCard), 0.5)}}>
          <ImgCard src="character-ai/calendar_court.webp" w={900} h={560} label="CHARACTER.AI" sub="FILES FOR BANKRUPTCY" border={FX.red} shadow="0 30px 80px rgba(0,0,0,0.7), 0 0 40px rgba(229,72,77,0.2)" />
        </div>
        {/* CHAPTER 11 stamp — shared Stamp, lands exactly on "bankruptcy." */}
        <SharedStamp text="CHAPTER 11" fallStartFrame={Math.max(0, landFrame - 8)} landFrame={landFrame} top={575} width={720} fontSize={84} color={FX.red} restRotation={-8} />
        {/* date + filing chips */}
        <div style={{position: 'absolute', top: 950, width: '100%', display: 'flex', justifyContent: 'center', gap: 22}}>
          <div style={{...pop(f, fps, loc(SYNC.s5OctChip))}}><Chip red>OCT 2026</Chip></div>
          <div style={{...pop(f, fps, loc(SYNC.s5FiledLabel))}}><Chip>CHAPTER 11 FILING</Chip></div>
        </div>
        {/* dimming courtroom floor silhouette after the stamp */}
        <svg width={940} height={170} viewBox="0 0 940 170" style={{position: 'absolute', left: 70, top: 1060, opacity: 1 - 0.7 * dimP}}>
          <rect x={0} y={110} width={940} height={60} fill="#1E2126" />
          {[60, 210, 360, 510, 660, 810].map((x) => (
            <rect key={x} x={x} y={30} width={56} height={140} fill="#1E2126" />
          ))}
          <polygon points="470,0 20,30 920,30" fill="#1E2126" />
        </svg>
        <div style={{position: 'absolute', top: 1300, width: '100%', textAlign: 'center', ...rise(f, fps, landAt + 0.25, 30)}}>
          <Label color={FX.ink} size={29}>12 MILLION USERS — AND BANKRUPT</Label>
        </div>
        <div style={{position: 'absolute', top: 1400, width: '100%', display: 'flex', justifyContent: 'center', ...rise(f, fps, landAt + 0.5, 30)}}>
          <Chip red>THE AUCTION BEGINS</Chip>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE 06 | DISNEY BID (sent 9) =================
 * Midnight-blue fairytale night: twinkling stars, castle silhouette skyline.
 * Disney castle card slides in, $20M counter rolls briskly, then the
 * "LICENCE ONLY — NOT THE APP" stamp-chip slams on "not". */
const Sc06: React.FC = () => {
  const {f, fps, t} = useT();
  const start = SC.s6[0];
  const loc = (g: number) => Math.max(0, g - start);
  const stars = [
    {x: 90, y: 300}, {x: 240, y: 180}, {x: 430, y: 260}, {x: 640, y: 170},
    {x: 830, y: 300}, {x: 960, y: 200}, {x: 150, y: 620}, {x: 920, y: 640},
    {x: 70, y: 980}, {x: 980, y: 1010}, {x: 300, y: 1180}, {x: 760, y: 1200},
  ];
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #0B1030 0%, #141B4D 55%, #070A24 100%)', overflow: 'hidden'}}>
      <Push dur={SC.s6[1] - SC.s6[0]} amt={0.04}>
        <Dots />
        {/* twinkling stars (deterministic) */}
        {stars.map((s, i) => (
          <div key={i} style={{position: 'absolute', left: s.x, top: s.y, width: 7, height: 7, borderRadius: '50%', background: '#FFF3C4', opacity: 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * 2.6 + i * 1.35)), boxShadow: '0 0 12px rgba(255,243,196,0.9)'}} />
        ))}
        {/* castle skyline silhouette at the base */}
        <svg width={1080} height={280} viewBox="0 0 1080 280" style={{position: 'absolute', left: 0, bottom: 0, opacity: 0.9}}>
          <rect x={0} y={210} width={1080} height={70} fill="#05071A" />
          <rect x={120} y={140} width={70} height={140} fill="#05071A" />
          <polygon points="105,140 155,60 205,140" fill="#05071A" />
          <rect x={430} y={90} width={90} height={190} fill="#05071A" />
          <polygon points="415,90 475,-10 535,90" fill="#05071A" />
          <rect x={640} y={130} width={70} height={150} fill="#05071A" />
          <polygon points="625,130 675,50 725,130" fill="#05071A" />
          <rect x={880} y={160} width={60} height={120} fill="#05071A" />
          <polygon points="868,160 910,95 952,160" fill="#05071A" />
        </svg>
        <Orb size={580} color="rgba(120,140,255,0.4)" drift={{x: 28, y: 18, durSec: 9}} style={{top: -170, right: -150}} opacity={0.2} />
        <div style={{position: 'absolute', top: 205, width: '100%', textAlign: 'center', ...rise(f, fps, loc(SYNC.s6Kicker))}}>
          <Kicker color={FX.gold}>AT AUCTION — BID ONE</Kicker>
        </div>
        {/* Disney castle card slides in */}
        <div style={{position: 'absolute', left: 90, top: 320, transform: `translateX(${(1 - spring(f, fps, loc(SYNC.s6CastleCard), 0.5)) * -110}px) rotate(-1.5deg)`, opacity: spring(f, fps, loc(SYNC.s6CastleCard), 0.5)}}>
          <ImgCard src="character-ai/disney_castle.webp" w={900} h={500} label="DISNEY" sub="THE BIDDER" border={FX.gold} shadow="0 30px 80px rgba(0,0,0,0.6), 0 0 44px rgba(245,197,24,0.25)" />
        </div>
        {/* $20M counter — brisk, lands exactly 20 */}
        <div style={{position: 'absolute', top: 865, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', ...pop(f, fps, loc(SYNC.count20M[0]) - 0.05)}}>
          <span style={{fontFamily: FB, fontSize: 180, color: FX.gold, lineHeight: 1, fontVariantNumeric: 'tabular-nums', textShadow: '0 0 44px rgba(245,197,24,0.35)'}}>
            <Counter bare to={20} startSec={loc(SYNC.count20M[0])} durSec={SYNC.count20M[1] - SYNC.count20M[0]} format={(v) => fmtInt(v)} prefix="$" suffix="M" />
          </span>
          <span style={{marginTop: 8}}><Chip gold>DISNEY'S BID</Chip></span>
        </div>
        {/* licence-only stamp-chip slams on "not" */}
        <div style={{position: 'absolute', top: 1215, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(SYNC.s6NotAppStamp))}}>
          <Stamp color={FX.red} size={44}>LICENCE ONLY — NOT THE APP</Stamp>
        </div>
        <div style={{position: 'absolute', top: 1365, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(SYNC.s6LicenceChip))}}>
          <Chip>JUST A LICENCE TO ITS TECHNOLOGY</Chip>
        </div>
        <div style={{position: 'absolute', top: 1465, width: '100%', textAlign: 'center', ...rise(f, fps, loc(SYNC.s6LicenceChip) + 0.5, 26)}}>
          <Label color={FX.dim} size={26}>THE APP ITSELF IS STILL ON THE TABLE</Label>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE 07 | PLATFORM BID (sent 10) =================
 * Auction-room amber: rotating gavel rays, falling bid paddles motif.
 * Gavel + app cards, models/users chips on the spoken words, WINNING BID
 * chip, $24.7M counter brisk, "+ NON-CASH" chip on "cash." */
const Sc07: React.FC = () => {
  const {f, fps, t} = useT();
  const start = SC.s7[0];
  const loc = (g: number) => Math.max(0, g - start);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #33200A 0%, #241605 55%, #120A02 100%)', overflow: 'hidden'}}>
      <Push dur={SC.s7[1] - SC.s7[0]} amt={0.04}>
        <Dots />
        {/* rotating auction rays */}
        <div style={{position: 'absolute', left: -260, top: 260, width: 1600, height: 1600, transform: `rotate(${t * 5}deg)`, opacity: 0.5}}>
          <svg width={1600} height={1600} viewBox="0 0 1600 1600">
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((a) => (
              <polygon key={a} points="800,800 780,0 820,0" fill="rgba(245,197,24,0.07)" transform={`rotate(${a} 800 800)`} />
            ))}
          </svg>
        </div>
        <Orb size={600} color="rgba(240,161,60,0.4)" drift={{x: -26, y: 20, durSec: 9}} style={{top: -180, left: -160}} opacity={0.2} />
        <div style={{position: 'absolute', top: 205, width: '100%', textAlign: 'center', ...rise(f, fps, loc(SYNC.s7Kicker))}}>
          <Kicker color={FX.gold}>AT AUCTION — THE APP ITSELF</Kicker>
        </div>
        {/* gavel card + app phone card */}
        <div style={{position: 'absolute', left: 60, top: 320, transform: `translateX(${(1 - spring(f, fps, loc(SYNC.s7GavelCard), 0.5)) * -110}px) rotate(-2deg)`, opacity: spring(f, fps, loc(SYNC.s7GavelCard), 0.5)}}>
          <ImgCard src="character-ai/auction_gavel.webp" w={540} h={470} label="THE AUCTION" sub="GOING ONCE…" border={FX.gold} shadow="0 30px 80px rgba(0,0,0,0.6), 0 0 40px rgba(245,197,24,0.25)" />
        </div>
        <div style={{position: 'absolute', left: 610, top: 320, transform: `perspective(900px) rotateY(${(1 - spring(f, fps, loc(SYNC.s7PhoneCard), 0.5)) * 65}deg) rotate(2deg)`, opacity: spring(f, fps, loc(SYNC.s7PhoneCard), 0.5)}}>
          <ImgCard src="character-ai/app_phone.webp" w={410} h={470} label="THE APP" sub="MODELS+USERS" border="#966EFF" shadow="0 30px 80px rgba(0,0,0,0.6), 0 0 40px rgba(150,110,255,0.3)" />
        </div>
        {/* what's included — chips on the spoken words */}
        <div style={{position: 'absolute', top: 835, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
          <div style={{...pop(f, fps, loc(SYNC.s7ModelsChip))}}><Chip>ITS MODELS</Chip></div>
          <div style={{...pop(f, fps, loc(SYNC.s7UsersChip))}}><Chip>ITS USERS</Chip></div>
          <div style={{...pop(f, fps, loc(SYNC.s7WinningChip))}}><Chip gold>WINNING BID</Chip></div>
        </div>
        {/* $24.7M counter — brisk, lands exactly 24.7 */}
        <div style={{position: 'absolute', top: 960, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', ...pop(f, fps, loc(SYNC.count247M[0]) - 0.05)}}>
          <span style={{fontFamily: FB, fontSize: 185, color: '#FFFFFF', lineHeight: 1, fontVariantNumeric: 'tabular-nums', textShadow: '0 0 44px rgba(245,197,24,0.35)'}}>
            <Counter bare to={24.7} startSec={loc(SYNC.count247M[0])} durSec={SYNC.count247M[1] - SYNC.count247M[0]} format={(v) => v.toFixed(1)} prefix="$" suffix="M" />
          </span>
          <span style={{marginTop: 8}}><Chip gold>IN CASH</Chip></span>
        </div>
        <div style={{position: 'absolute', top: 1335, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(SYNC.s7NonCashChip))}}>
          <Chip green>+ NON-CASH ON TOP</Chip>
        </div>
        <div style={{position: 'absolute', top: 1440, width: '100%', textAlign: 'center', ...rise(f, fps, loc(SYNC.s7NonCashChip) + 0.35, 26)}}>
          <Label color={FX.dim} size={26}>$20M LICENCE + $24.7M APP ≈ $45M</Label>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE 08 | STATES OBJECT (sent 11) =================
 * Navy civic grid: 39 state tiles light up staggered. Privacy-lock card,
 * 39 counter landing on "states", objecting chip, private-chats chip with a
 * lock motif closing on "private". */
const Sc08: React.FC = () => {
  const {f, fps, t} = useT();
  const start = SC.s8[0];
  const loc = (g: number) => Math.max(0, g - start);
  const tilesAt = loc(SYNC.s8Tiles);
  const lockAt = loc(SYNC.s8PrivateChip);
  const shackle = easeOutCubic(clamp01((t - lockAt) / 0.45));
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #0A1E42 0%, #0E2A5C 55%, #060F26 100%)', overflow: 'hidden'}}>
      <Push dur={SC.s8[1] - SC.s8[0]} amt={0.04}>
        <Dots />
        <div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, transparent 0px, transparent 71px, rgba(53,196,232,0.07) 71px, rgba(53,196,232,0.07) 72px), repeating-linear-gradient(90deg, transparent 0px, transparent 71px, rgba(53,196,232,0.07) 71px, rgba(53,196,232,0.07) 72px)'}} />
        <Orb size={600} color="rgba(53,196,232,0.4)" drift={{x: 30, y: -20, durSec: 9}} style={{bottom: -220, right: -170}} opacity={0.18} />
        <div style={{position: 'absolute', top: 205, width: '100%', textAlign: 'center', ...rise(f, fps, loc(SYNC.s8Kicker))}}>
          <Kicker color={FX.cyan}>BUT WAIT — THE STATES</Kicker>
        </div>
        {/* privacy lock card */}
        <div style={{position: 'absolute', left: 90, top: 320, transform: `translateY(${(1 - spring(f, fps, loc(SYNC.s8LockCard), 0.5)) * 80}px) rotate(-1.5deg)`, opacity: spring(f, fps, loc(SYNC.s8LockCard), 0.5)}}>
          <ImgCard src="character-ai/privacy_lock.webp" w={900} h={470} label="PRIVATE CHATS" sub="WHO GETS THE DATA?" border={FX.cyan} shadow="0 30px 80px rgba(0,0,0,0.6), 0 0 44px rgba(53,196,232,0.25)" />
        </div>
        {/* 39 counter — brisk, lands exactly 39 as "states" is spoken */}
        <div style={{position: 'absolute', top: 835, width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 30, ...pop(f, fps, loc(SYNC.count39[0]) - 0.05)}}>
          <span style={{fontFamily: FB, fontSize: 175, color: '#FFFFFF', lineHeight: 1, fontVariantNumeric: 'tabular-nums', textShadow: '0 0 42px rgba(53,196,232,0.4)'}}>
            <Counter bare to={39} startSec={loc(SYNC.count39[0])} durSec={SYNC.count39[1] - SYNC.count39[0]} format={(v) => fmtInt(v)} />
          </span>
          <span style={{fontFamily: FB, fontSize: 84, color: FX.cyan, lineHeight: 1.02}}>STATES<br />OBJECTING</span>
        </div>
        <div style={{position: 'absolute', top: 1055, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, loc(SYNC.s8ObjectChip))}}>
          <Chip red>OBJECTING TO THE SALE</Chip>
        </div>
        {/* 39 state tiles lighting up staggered */}
        <div style={{position: 'absolute', left: 140, top: 1165, width: 800, display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center'}}>
          {Array.from({length: 39}, (_, i) => {
            const on = clamp01((t - tilesAt - i * 0.045) / 0.25);
            return (
              <div key={i} style={{width: 52, height: 40, borderRadius: 8, background: on > 0 ? `rgba(229,72,77,${0.25 + 0.65 * on})` : 'rgba(53,196,232,0.14)', border: `2px solid ${on > 0 ? FX.red : 'rgba(53,196,232,0.35)'}`, transform: `scale(${0.7 + 0.3 * easeOutCubic(on)})`, boxShadow: on >= 1 ? '0 0 12px rgba(229,72,77,0.45)' : 'none'}} />
            );
          })}
        </div>
        {/* private chats chip + lock motif closing */}
        <div style={{position: 'absolute', top: 1445, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20, ...pop(f, fps, lockAt)}}>
          <svg width={54} height={62} viewBox="0 0 54 62">
            <path d={`M13 ${26 - shackle * 0} V18 a14 14 0 0 1 28 0 v${4 + shackle * 4}`} fill="none" stroke={FX.gold} strokeWidth={6} strokeLinecap="round" transform={`translate(0 ${-6 * (1 - shackle)})`} />
            <rect x={6} y={26} width={42} height={32} rx={7} fill={FX.gold} />
            <circle cx={27} cy={40} r={6} fill="#0B0F19" />
            <rect x={24} y={40} width={6} height={10} fill="#0B0F19" />
          </svg>
          <Chip gold>WORRIED ABOUT PRIVATE CHATS</Chip>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE 09 | HEARING + CLOSE (sent 12-14) =================
 * Courtroom navy-gold, columns + gavel rays. Calendar card, DEC 14-15 stamp
 * on "fourteenth", COURT DECIDES slam on "decides.", closing question panel
 * on "when", subscribe plate with Crown + swinging bell on "Subscribe". */
const Sc09: React.FC = () => {
  const {f, fps, t} = useT();
  const start = SC.s9[0];
  const loc = (g: number) => Math.max(0, g - start);
  const subAt = loc(SYNC.subscribe);
  const bellSwing = t >= subAt + 0.4 ? Math.sin((t - subAt - 0.4) * 7) * 10 * Math.max(0, 1 - (t - subAt - 0.4) / 1.8) : 0;
  const qP = spring(f, fps, loc(SYNC.s9Question), 0.55);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #101A33 0%, #16244A 55%, #080F22 100%)', overflow: 'hidden'}}>
      <Push dur={SC.s9[1] - SC.s9[0]} amt={0.03}>
        <Dots />
        {/* courtroom columns */}
        <svg width={1080} height={200} viewBox="0 0 1080 200" style={{position: 'absolute', left: 0, top: 110, opacity: 0.55}}>
          {[50, 185, 320, 690, 825, 960].map((x) => (
            <rect key={x} x={x} y={50} width={64} height={150} fill="#1B2A52" />
          ))}
          <polygon points="540,0 30,36 1050,36" fill="#1B2A52" />
        </svg>
        <Orb size={620} color="rgba(245,197,24,0.35)" drift={{x: -28, y: 20, durSec: 10}} style={{top: -190, left: -170}} opacity={0.16} />
        {/* lower courtroom columns at the edges — fills the hearing build-up
            before COURT DECIDES / question panel land (behind both) */}
        <svg width={1080} height={420} viewBox="0 0 1080 420" style={{position: 'absolute', left: 0, top: 1130, opacity: 0.55}}>
          {[24, 130, 886, 992].map((x) => (
            <rect key={x} x={x} y={40} width={64} height={380} fill="#1B2A52" />
          ))}
          <rect x={0} y={0} width={1080} height={34} fill="#1B2A52" />
          <rect x={0} y={386} width={1080} height={34} fill="#141F3E" />
        </svg>
        <div style={{position: 'absolute', top: 205, width: '100%', textAlign: 'center', ...rise(f, fps, loc(SYNC.s9Kicker))}}>
          <Kicker color={FX.gold}>THE HEARING</Kicker>
        </div>
        {/* calendar card + DEC 14-15 stamp */}
        <div style={{position: 'absolute', left: 90, top: 320, transform: `translateX(${(1 - spring(f, fps, loc(SYNC.s9CalendarCard), 0.5)) * -110}px) rotate(-1.5deg)`, opacity: spring(f, fps, loc(SYNC.s9CalendarCard), 0.5)}}>
          <ImgCard src="character-ai/calendar_court.webp" w={900} h={480} label="SALE HEARING" sub="A JUDGE DECIDES" border={FX.gold} shadow="0 30px 80px rgba(0,0,0,0.6), 0 0 44px rgba(245,197,24,0.25)" />
        </div>
        <div style={{position: 'absolute', top: 592, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(SYNC.s9DecStamp))}}>
          <Stamp color={FX.gold} size={66}>DEC 14–15</Stamp>
        </div>
        {/* COURT DECIDES slam */}
        <div style={{position: 'absolute', top: 845, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, loc(SYNC.s9CourtDecides))}}>
          <div style={{background: FX.panel, border: `4px solid ${FX.red}`, borderRadius: 20, padding: '20px 52px', boxShadow: '0 0 44px rgba(229,72,77,0.4)'}}>
            <span style={{fontFamily: FB, fontSize: 88, letterSpacing: 3, color: '#FFFFFF', lineHeight: 1}}>COURT DECIDES</span>
          </div>
        </div>
        {/* closing question panel */}
        <div style={{position: 'absolute', left: 80, top: 1015, width: 920, background: 'rgba(5,8,15,0.88)', border: `3px solid ${FX.gold}`, borderRadius: 24, padding: '30px 44px', boxSizing: 'border-box', textAlign: 'center', boxShadow: '0 0 44px rgba(245,197,24,0.3)', opacity: qP, transform: `translateY(${(1 - qP) * 60}px)`}}>
          <div style={{fontFamily: FB, fontSize: 63, lineHeight: 1.12, letterSpacing: 1.5, color: '#FFFFFF'}}>
            WHEN THE CHATS ARE THE <span style={{color: FX.gold}}>ASSET</span>,<br />
            WHAT IS AN AI COMPANION<br />
            REALLY <span style={{color: FX.redSoft}}>WORTH?</span>
          </div>
          <div style={{marginTop: 14, fontFamily: FF, fontWeight: 800, fontSize: 25, letterSpacing: 3, color: FX.dim}}>TELL US BELOW — IN THE COMMENTS</div>
        </div>
        {/* subscribe plate + Crown + bell */}
        <div style={{position: 'absolute', top: 1365, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, ...pop(f, fps, subAt)}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
            <Crown width={64} drawP={1} fillP={0.9} />
            <div style={{background: FX.gold, borderRadius: 16, padding: '20px 54px', boxShadow: '0 0 40px rgba(245,197,24,0.4)'}}>
              <span style={{fontFamily: FF, fontWeight: 900, fontSize: 40, letterSpacing: 2, color: '#0B0F19'}}>SUBSCRIBE</span>
            </div>
            <svg width={58} height={58} viewBox="0 0 24 24" fill={FX.gold} style={{transform: `rotate(${bellSwing}deg)`, transformOrigin: 'top center'}}>
              <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5S10.5 3.17 10.5 4v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z" />
            </svg>
          </div>
          <span style={{fontFamily: FF, fontWeight: 800, fontSize: 24, letterSpacing: 3, color: FX.dim}}>SUBSCRIBE FOR MORE STORIES WITH ON TOP DOCUMENTARY</span>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= main composition — 60 fps, 1080x1920 =================
 * Sequences overlap 6 frames so transitions never empty the screen.
 * Duration is set in index.tsx from the measured VO (LAST_END + 0.30s tail). */
const MOTES = [
  {size: 5, top: 180, left: 120}, {size: 4, top: 420, left: 880}, {size: 6, top: 700, left: 240},
  {size: 4, top: 950, left: 760}, {size: 5, top: 1200, left: 150}, {size: 4, top: 1450, left: 900},
  {size: 6, top: 1620, left: 420}, {size: 4, top: 300, left: 560}, {size: 5, top: 1080, left: 980},
  {size: 4, top: 1750, left: 700}, {size: 5, top: 560, left: 60}, {size: 4, top: 1330, left: 640},
];

/** Scene Sequence table — computed from measured VO (60 fps, 6-frame overlap). */
export const SEQ = (fps: number) => {
  const keys = ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9'] as const;
  const out: {key: (typeof keys)[number]; from: number; dur: number}[] = [];
  for (const k of keys) {
    const [a, b] = SC[k];
    const from = Math.max(0, Math.round(a * fps) - (out.length ? 6 : 0));
    const endF = Math.round(b * fps);
    const dur = endF - from + 6;
    out.push({key: k, from, dur});
  }
  /* Hold the outgoing scene through any inter-sentence pause so the screen
   * never empties (extends only the tail; local t=0 stays anchored at the
   * scene's sentence start, so all sync math is unaffected). */
  for (let i = 0; i < out.length - 1; i++) {
    const nextFrom = out[i + 1].from;
    if (out[i].from + out[i].dur < nextFrom) out[i].dur = nextFrom - out[i].from;
  }
  return {seqs: out, total: out[out.length - 1].from + out[out.length - 1].dur};
};

export const CharacterAiShort: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const total = Math.round((LAST_END + 0.28) * fps);
  const drift = prog(f, 0, total);
  const SCENES: Record<string, React.FC> = {s1: Sc01, s2: Sc02, s3: Sc03, s4: Sc04, s5: Sc05, s6: Sc06, s7: Sc07, s8: Sc08, s9: Sc09};
  const {seqs} = SEQ(fps);
  return (
    <AbsoluteFill style={{background: FX.bg, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: -60, transform: `translate(${mix(-14, 14, drift)}px, ${mix(10, -12, drift)}px) scale(1.05)`}}>
        <Dots />
        <Orb size={840} color="rgba(150,110,255,0.5)" drift={{x: 54, y: 26, durSec: 27}} style={{top: -300, left: -240}} opacity={0.22} />
        <Orb size={720} color="rgba(53,196,232,0.4)" drift={{x: -44, y: -30, durSec: 33}} style={{bottom: -280, right: -200}} opacity={0.1} />
        <Motes motes={MOTES} durSec={3.6} color="rgba(150,110,255,0.5)" />
      </div>
      {seqs.map(({key, from, dur}) => {
        const C = SCENES[key];
        return (
          <Sequence key={key} from={from} durationInFrames={dur}>
            <C />
          </Sequence>
        );
      })}
      <div style={{position: 'absolute', top: 54, left: 56, display: 'flex', alignItems: 'center', gap: 14, zIndex: 20}}>
        <Crown width={58} drawP={1} fillP={0.9} />
        <span style={{fontFamily: FF, fontWeight: 900, fontSize: 27, letterSpacing: 2, color: FX.ink}}>ON TOP DOCUMENTARY</span>
      </div>
      <div style={{position: 'absolute', top: 58, right: 100, fontFamily: FF, fontWeight: 800, fontSize: 25, letterSpacing: 3, color: FX.dim, zIndex: 20}}>CHARACTER.AI</div>
      <CaptionBar />
      <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', background: 'radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,0.42) 100%)'}} />
    </AbsoluteFill>
  );
};
