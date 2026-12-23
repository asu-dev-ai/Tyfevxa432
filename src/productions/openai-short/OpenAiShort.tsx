import React from 'react';
import {AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {FX} from '../ftx-short/theme';
import {ClockIcon, PersonIcon, PlayBadge, ShieldCheck, ShortsGlyph} from '../ypp-short/art';
import {Crown} from '../nokia-short/art';
import {Counter} from '../../components/Counter';
import {ChartLine} from '../../components/ChartLine';
import {KineticType} from '../../components/KineticType';
import {Dots, Motes, Orb, clamp01, easeInOutQuad, easeOutCubic, fmtInt, lerp, prog} from '../../components/lib';
import {WORDS, Word} from './words';
import '../../fonts';

/* OpenAI / ChatGPT Short — "How OpenAI Became a Trillion-Dollar Company
 * That Loses Billions". 9 scenes, 1080x1920, 60 fps, English VO ronan.
 * Motion graphics ADAPT the ypp-short / ftx-short reference compositions
 * (spring / pop / rise / slam entrances, Push slow push-in, Kicker / Stamp /
 * Counter (rolling digits), ChartLine (dot rides the line tip), KineticType),
 * with Opus-motion patterns (stamp-slam undershoot, speed-lines, impact-frame
 * slam, stage-curtain reveal) adapted into the same helpers.
 * Backgrounds are React code only, one environment per scene (GLOBAL_RULES §3).
 * Captions: 2–3 words at a time, current word in a white badge, key words
 * yellow. VO + SFX only, no music. Scene boundaries are anchored to measured
 * VO sentence times (words.ts), so the visuals follow the finished audio.
 * D28 LESSON (MrBeast film): captions live at the bottom; NO data line,
 * counter or label may sit in the caption zone — data lines stay at y <= 1560. */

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
const slam = (f: number, fps: number, start: number) => {
  const t = clamp01((f / fps - start) / 0.15);
  return {opacity: t, transform: `scale(${1.45 - 0.45 * easeOutCubic(clamp01((f / fps - start) / 0.3))}) rotate(-5deg)`};
};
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
const wordStart = (sent: number, word: string, occ = 0) => {
  const clean = (s: string) => s.toLowerCase().replace(/[.,:!?—"']/g, '');
  const hits = WORDS.filter((w) => w.sent === sent && clean(w.w) === word.toLowerCase());
  return hits[occ] ? hits[occ].start : sentStart(sent);
};
const LAST_END = WORDS.length ? WORDS[WORDS.length - 1].end : 86;

/* scene spans (global seconds) — set from measured sentence times */
const SC = {
  s1: [sentStart(1), sentEnd(2)],
  s2: [sentStart(3), sentEnd(4)],
  s3: [sentStart(5), sentEnd(8)],
  s4: [wordStart(8, 'faster', 0), sentEnd(9)],
  s5: [sentStart(10), sentEnd(11)],
  s6: [sentStart(12), sentEnd(13)],
  s7: [sentStart(14), sentEnd(16)],
  s8: [sentStart(17), sentEnd(20)],
  s9: [sentStart(21), LAST_END + 1.2],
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
/** Kinetic headline — Bebas, white + gold lines, safe margins. */
const Headline: React.FC<{lines: {text: string; gold?: boolean; red?: boolean; dark?: boolean}[]; y: number; size?: number}> = ({lines, y, size = 130}) => (
  <div style={{position: 'absolute', top: y, width: '100%', textAlign: 'center', padding: '0 36px', boxSizing: 'border-box'}}>
    {lines.map((l, i) => (
      <div key={i} style={{fontFamily: FB, fontSize: size, lineHeight: 0.98, color: l.dark ? FX.paperInk : l.gold ? FX.gold : l.red ? FX.redSoft : '#FFFFFF', letterSpacing: 2}}>
        {l.text}
      </div>
    ))}
  </div>
);
const Chip: React.FC<{children: React.ReactNode; gold?: boolean; red?: boolean}> = ({children, gold, red}) => (
  <div style={{display: 'inline-block', background: 'rgba(5,8,15,0.85)', border: `2px solid ${red ? FX.red : gold ? FX.gold : FX.panelEdge}`, borderRadius: 999, padding: '12px 26px', fontFamily: FF, fontWeight: 800, fontSize: 28, letterSpacing: 2, color: red ? FX.redSoft : gold ? FX.gold : FX.ink, whiteSpace: 'nowrap'}}>{children}</div>
);

/* ---------------- captions — 2–3 words at a time ----------------
 * Current word in a WHITE badge, key words YELLOW. Compact centered pill
 * at the bottom (bottom: 64). Data lines never enter this zone. */
const KEYWORDS = new Set([
  'valuable', 'billions', 'billion', 'nonprofit', 'humanity', 'million', 'users',
  'fastest-growing', 'tiktok', 'instagram', 'microsoft', 'fired', 'altman', 'five',
  'days', 'back', 'stargate', 'trillion', 'chatgpt', 'price', 'lost', 'burning',
  'gemini', 'quarter', 'market', 'future', 'credit', 'question', 'subscribe',
  'openai', 'one', 'hundred', 'thousand', 'dollars', 'year', 'december', '2015',
  '2022', '2023', 'november', 'employees', 'quit', 'board', 'collapsed',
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
          const key = KEYWORDS.has(w.w.toLowerCase().replace(/[.,:]/g, ''));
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

/** Code-drawn Microsoft four-square mark (no generated logo image — the logo
 * lockup image was blocked; typography + CSS squares are the recreation). */
const MsMark: React.FC<{size?: number}> = ({size = 54}) => (
  <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4, width: size, height: size}}>
    <div style={{background: '#F25022', borderRadius: 2}} />
    <div style={{background: '#7FBA00', borderRadius: 2}} />
    <div style={{background: '#00A4EF', borderRadius: 2}} />
    <div style={{background: '#FFB900', borderRadius: 2}} />
  </div>
);

/* ================= SCENE 01 | HOOK: the contradiction (sent 1–2) =================
 * Charcoal split — blood-red left, gold right, dividing beam. VS split slams
 * in, "−$45B A YEAR" stamp lands on "loses", $1.25T counter climbs on
 * "most valuable", kinetic headline types in. */
const Sc01: React.FC = () => {
  const {f, fps, t} = useT();
  const start = SC.s1[0];
  const stampAt = wordStart(1, 'loses') - start;
  const countAt = wordStart(1, 'valuable') - start;
  const beamPulse = 0.5 + 0.5 * Math.sin(t * 3);
  return (
    <AbsoluteFill style={{background: '#07090F', overflow: 'hidden'}}>
      <Push dur={SC.s1[1] - SC.s1[0]} amt={0.04}>
        {/* split background: red left / gold right */}
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(229,72,77,0.28) 0%, rgba(229,72,77,0.10) 46%, rgba(245,197,24,0.10) 54%, rgba(245,197,24,0.28) 100%)'}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, background: 'radial-gradient(ellipse at 50% 30%, rgba(255,255,255,0.06) 0%, transparent 60%)'}} />
        {/* dividing beam */}
        <div style={{position: 'absolute', left: '50%', top: 0, bottom: 0, width: 6, marginLeft: -3, background: `linear-gradient(180deg, ${FX.gold}, #fff, ${FX.red})`, opacity: 0.55 + 0.35 * beamPulse, boxShadow: `0 0 ${26 + 18 * beamPulse}px rgba(245,197,24,0.55)`}} />
        {/* speed lines on the slam */}
        {[-26, -13, 0, 13, 26].map((deg, i) => (
          <div key={i} style={{position: 'absolute', left: '50%', top: '46%', width: 340, height: 4, background: 'rgba(244,241,232,0.5)', transform: `translate(-50%, 0) rotate(${deg}deg)`, transformOrigin: 'left center', opacity: t < 0.5 ? 0.5 * (1 - t / 0.5) : 0}} />
        ))}
        {/* kinetic headline */}
        <div style={{position: 'absolute', top: 200, width: '100%', textAlign: 'center', padding: '0 36px', boxSizing: 'border-box'}}>
          <KineticType
            words={[{text: 'MOST', color: '#FFFFFF'}, {text: 'VALUABLE', color: '#FFFFFF'}, {text: '…', color: FX.gold}, {text: 'LOSES', color: FX.gold}, {text: 'BILLIONS', color: FX.gold}]}
            startSec={0.15} staggerSec={0.14} risePx={36} fontSize={104} letterSpacing={2}
            style={{fontFamily: FB, lineHeight: 1.02}}
          />
        </div>
        {/* left card: -$45B stamp */}
        <div style={{position: 'absolute', left: 70, top: 620, width: 420, ...pop(f, fps, 0.25)}}>
          <div style={{background: FX.panel, border: `3px solid ${FX.red}`, borderRadius: 22, padding: '26px 24px', boxSizing: 'border-box', boxShadow: '0 0 44px rgba(229,72,77,0.3)', textAlign: 'center'}}>
            <div style={{fontFamily: FF, fontWeight: 800, fontSize: 24, letterSpacing: 3, color: FX.dim}}>EVERY YEAR</div>
            <div style={{marginTop: 14, ...slam(f, fps, stampAt)}}>
              <Stamp size={58}>−$45B</Stamp>
            </div>
            <div style={{fontFamily: FF, fontWeight: 900, fontSize: 30, letterSpacing: 2, color: FX.redSoft, marginTop: 16}}>CASH BURN</div>
          </div>
        </div>
        {/* right card: $1.25T counter + OpenAI lockup */}
        <div style={{position: 'absolute', right: 70, top: 620, width: 420, ...pop(f, fps, 0.45)}}>
          <div style={{background: FX.panel, border: `3px solid ${FX.gold}`, borderRadius: 22, overflow: 'hidden', boxShadow: '0 0 44px rgba(245,197,24,0.3)'}}>
            <Img src={staticFile('openai/openai_lockup.webp')} alt="" style={{display: 'block', width: '100%', height: 200, objectFit: 'cover'}} />
            <div style={{padding: '18px 24px 22px', textAlign: 'center'}}>
              <span style={{fontFamily: FB, fontSize: 96, color: FX.gold, lineHeight: 1, fontVariantNumeric: 'tabular-nums'}}>
                <Counter bare to={1.25} startSec={countAt} durSec={1.6} decimals={2} prefix="$" suffix="T" />
              </span>
              <div style={{fontFamily: FF, fontWeight: 900, fontSize: 28, letterSpacing: 3, color: FX.ink, marginTop: 6}}>VALUED</div>
            </div>
          </div>
        </div>
        {/* VS badge at the split */}
        <div style={{position: 'absolute', left: '50%', top: 700, marginLeft: -58, width: 116, height: 116, borderRadius: '50%', background: '#0B0F19', border: `4px solid ${FX.gold}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 40px rgba(245,197,24,0.5)', ...pop(f, fps, 0.1)}}>
          <span style={{fontFamily: FB, fontSize: 52, color: FX.gold}}>VS</span>
        </div>
        <div style={{position: 'absolute', top: 1420, width: '100%', textAlign: 'center', ...rise(f, fps, 1.2, 30)}}>
          <Label color={FX.ink} size={32}>THE CONTRADICTION</Label>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE 02 | ORIGIN: nonprofit lab (sent 3–4) =================
 * Deep navy lab grid with glowing network nodes. Founding card slides in:
 * Altman + Musk portraits, NONPROFIT stamp, $1B pledged counter. */
const Sc02: React.FC = () => {
  const {f, fps, t} = useT();
  const start = SC.s2[0];
  const stampAt = wordStart(3, 'nonprofit') - start;
  const countAt = wordStart(4, 'billion') - start;
  const nodes = [
    {x: 120, y: 260}, {x: 320, y: 420}, {x: 540, y: 300}, {x: 760, y: 460},
    {x: 940, y: 280}, {x: 180, y: 700}, {x: 880, y: 720}, {x: 430, y: 560},
  ];
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #05070D 0%, #0A1128 55%, #07090F 100%)', overflow: 'hidden'}}>
      <Push dur={SC.s2[1] - SC.s2[0]} amt={0.04}>
        <Dots />
        {/* network nodes + links */}
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, opacity: 0.7}}>
          {[[0, 1], [1, 2], [2, 3], [3, 4], [1, 7], [7, 5], [2, 7], [7, 6]].map(([a, b], i) => (
            <line key={i} x1={nodes[a].x} y1={nodes[a].y} x2={nodes[b].x} y2={nodes[b].y} stroke={FX.cyan} strokeWidth={2} opacity={0.35} strokeDasharray="6 8" />
          ))}
        </svg>
        {nodes.map((n, i) => (
          <div key={i} style={{position: 'absolute', left: n.x - 9, top: n.y - 9, width: 18, height: 18, borderRadius: '50%', background: FX.cyan, opacity: 0.35 + 0.55 * Math.abs(Math.sin(t * 1.4 + i * 1.3)), boxShadow: '0 0 18px rgba(53,196,232,0.8)'}} />
        ))}
        <div style={{position: 'absolute', top: 190, width: '100%', textAlign: 'center', ...rise(f, fps, 0.1)}}>
          <Kicker color={FX.cyan}>2015 — THE BEGINNING</Kicker>
        </div>
        {/* founding card: two portraits */}
        <div style={{position: 'absolute', left: 90, top: 330, width: 900, transform: `translateX(${(1 - spring(f, fps, 0.2, 0.5)) * 80}px)`, opacity: spring(f, fps, 0.2, 0.5)}}>
          <div style={{background: FX.panel, border: `3px solid ${FX.panelEdge}`, borderRadius: 24, overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,0.6)'}}>
            <div style={{display: 'flex'}}>
              <div style={{flex: 1, position: 'relative'}}>
                <Img src={staticFile('openai/altman.webp')} alt="" style={{display: 'block', width: '100%', height: 420, objectFit: 'cover', objectPosition: 'center 20%'}} />
                <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, background: 'rgba(5,8,15,0.85)', padding: '12px 0', textAlign: 'center', fontFamily: FF, fontWeight: 900, fontSize: 26, letterSpacing: 2, color: FX.ink}}>SAM ALTMAN</div>
              </div>
              <div style={{flex: 1, position: 'relative'}}>
                <Img src={staticFile('openai/musk2015.webp')} alt="" style={{display: 'block', width: '100%', height: 420, objectFit: 'cover', objectPosition: 'center 20%'}} />
                <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, background: 'rgba(5,8,15,0.85)', padding: '12px 0', textAlign: 'center', fontFamily: FF, fontWeight: 900, fontSize: 26, letterSpacing: 2, color: FX.ink}}>ELON MUSK</div>
              </div>
            </div>
            <div style={{padding: '22px 30px', display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
              <span style={{fontFamily: FF, fontWeight: 900, fontSize: 28, letterSpacing: 2, color: FX.dim}}>FOUNDED · DECEMBER 2015</span>
              <div style={{...slam(f, fps, stampAt)}}><Stamp size={40} color={FX.cyan}>NONPROFIT</Stamp></div>
            </div>
          </div>
        </div>
        {/* $1B pledged counter */}
        <div style={{position: 'absolute', top: 1060, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', ...pop(f, fps, countAt)}}>
          <span style={{fontFamily: FB, fontSize: 170, color: FX.gold, lineHeight: 1, fontVariantNumeric: 'tabular-nums'}}>
            <Counter bare to={1} startSec={countAt} durSec={1.4} prefix="$" suffix="B" />
          </span>
          <span style={{fontFamily: FF, fontWeight: 900, fontSize: 40, letterSpacing: 3, color: FX.ink, marginTop: 4}}>PLEDGED</span>
          <span style={{fontFamily: FF, fontWeight: 800, fontSize: 26, letterSpacing: 3, color: FX.dim, marginTop: 6}}>TO BUILD AI FOR ALL OF HUMANITY</span>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE 03 | LAUNCH: ChatGPT explodes (sent 5–8) =================
 * Dark teal chat theme, message bubbles rising. Chat window card, typing
 * line, 1M-in-5-days counter, 100M-in-2-months counter, NOV 30 2022 chip. */
const Sc03: React.FC = () => {
  const {f, fps, t} = useT();
  const start = SC.s3[0];
  const chipAt = wordStart(5, 'november') - start;
  const count1At = wordStart(6, 'million') - start;
  const count2At = wordStart(7, 'hundred') - start;
  const typed = 'Hello, I\'m ChatGPT.';
  const typeP = prog(t, 0.3, 1.6);
  const shown = typed.slice(0, Math.floor(typeP * typed.length));
  const bubbles = [0, 1, 2, 3, 4, 5].map((i) => ({
    left: 60 + i * 170,
    speed: 0.10 + (i % 3) * 0.03,
    delay: i * 0.35,
    w: 150 + (i % 2) * 60,
  }));
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #04141A 0%, #071E26 55%, #05090F 100%)', overflow: 'hidden'}}>
      <Push dur={SC.s3[1] - SC.s3[0]} amt={0.04}>
        {/* rising message bubbles */}
        {bubbles.map((b, i) => {
          const p = ((t * b.speed + b.delay) % 1);
          return (
            <div key={i} style={{position: 'absolute', left: b.left, top: 1500 - p * 1400, width: b.w, height: 64, borderRadius: 32, background: 'rgba(53,196,232,0.10)', border: `2px solid rgba(53,196,232,0.35)`, opacity: 0.25 + 0.55 * (1 - p)}} />
          );
        })}
        <div style={{position: 'absolute', top: 190, width: '100%', textAlign: 'center', ...rise(f, fps, 0.1)}}>
          <Kicker color={FX.cyan}>NOV 30, 2022 — THE LAUNCH</Kicker>
        </div>
        {/* chat window card */}
        <div style={{position: 'absolute', left: 90, top: 300, width: 900, ...rise(f, fps, 0.15, 44)}}>
          <div style={{background: FX.panel, border: `3px solid ${FX.panelEdge}`, borderRadius: 24, overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,0.6)'}}>
            <Img src={staticFile('openai/chatgpt_window.webp')} alt="" style={{display: 'block', width: '100%', height: 430, objectFit: 'cover'}} />
            <div style={{padding: '20px 28px', display: 'flex', alignItems: 'center', gap: 14, background: FX.panel2}}>
              <span style={{width: 18, height: 18, borderRadius: '50%', background: FX.money, boxShadow: '0 0 14px rgba(62,217,126,0.8)'}} />
              <span style={{fontFamily: FF, fontWeight: 700, fontSize: 30, color: FX.ink}}>{shown}<span style={{color: FX.gold}}>{Math.floor(t * 2) % 2 === 0 ? '▌' : ' '}</span></span>
            </div>
          </div>
        </div>
        {/* counters row */}
        <div style={{position: 'absolute', top: 1000, left: 0, width: '100%', display: 'flex', justifyContent: 'center', gap: 36}}>
          <div style={{width: 420, background: FX.panel, border: `3px solid ${FX.cyan}`, borderRadius: 20, padding: '22px 20px', textAlign: 'center', ...pop(f, fps, count1At)}}>
            <span style={{fontFamily: FB, fontSize: 110, color: FX.cyan, lineHeight: 1, fontVariantNumeric: 'tabular-nums'}}>
              <Counter bare to={1} startSec={count1At} durSec={0.9} suffix="M" />
            </span>
            <div style={{fontFamily: FF, fontWeight: 900, fontSize: 28, letterSpacing: 2, color: FX.ink, marginTop: 4}}>USERS IN 5 DAYS</div>
          </div>
          <div style={{width: 420, background: FX.panel, border: `3px solid ${FX.gold}`, borderRadius: 20, padding: '22px 20px', textAlign: 'center', ...pop(f, fps, count2At)}}>
            <span style={{fontFamily: FB, fontSize: 110, color: FX.gold, lineHeight: 1, fontVariantNumeric: 'tabular-nums'}}>
              <Counter bare to={100} startSec={count2At} durSec={1.4} suffix="M" />
            </span>
            <div style={{fontFamily: FF, fontWeight: 900, fontSize: 28, letterSpacing: 2, color: FX.ink, marginTop: 4}}>USERS IN 2 MONTHS</div>
          </div>
        </div>
        {/* date chip flip */}
        <div style={{position: 'absolute', top: 1400, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, chipAt)}}>
          <Chip gold>📅 NOVEMBER 30, 2022</Chip>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE 04 | GROWTH RACE: the chart (sent 8 tail → 9) =================
 * Dark gold chart grid. Three lines race to 100M: ChatGPT (2 months) vs
 * TikTok (9 months) vs Instagram (2.5 years). ChartLine dot rides the tip.
 * Winner stamp FASTEST EVER. */
const Sc04: React.FC = () => {
  const {f, fps, t} = useT();
  const start = SC.s4[0];
  /* stamp lands when the gold ChatGPT line completes (2.6s local) — the
   * "fastest-growing" word was spoken in the previous scene, so the word
   * time would be negative here. */
  const stampAt = 2.6;
  const W = 900;
  const H = 560;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #07090F 0%, #14100A 55%, #07090F 100%)', overflow: 'hidden'}}>
      <Push dur={SC.s4[1] - SC.s4[0]} amt={0.04}>
        <div style={{position: 'absolute', top: 190, width: '100%', textAlign: 'center', ...rise(f, fps, 0.1)}}>
          <Kicker color={FX.gold}>THE RACE TO 100 MILLION USERS</Kicker>
        </div>
        {/* chart panel */}
        <div style={{position: 'absolute', left: 90, top: 320, width: 900, ...rise(f, fps, 0.15, 40)}}>
          <div style={{background: FX.panel, border: `3px solid ${FX.panelEdge}`, borderRadius: 24, padding: '28px 30px 20px', boxSizing: 'border-box', boxShadow: '0 30px 80px rgba(0,0,0,0.6)'}}>
            {/* grid */}
            <div style={{position: 'relative', width: '100%', height: H}}>
              {[0, 1, 2, 3].map((i) => (
                <div key={i} style={{position: 'absolute', left: 0, right: 0, top: (i * H) / 3, height: 2, background: '#22304A', opacity: 0.7}} />
              ))}
              {/* Instagram line — slowest, draws first (behind) */}
              <ChartLine d={`M 0 ${H - 40} L ${W * 0.45} ${H - 130} L ${W * 0.8} ${H - 210} L ${W} 60`} width={W} height={H} drawStartSec={0.2} drawDurSec={2.6} stroke="#8A8578" strokeWidth={7} dotColor="#8A8578" dotRadius={11} style={{position: 'absolute', inset: 0}} />
              {/* TikTok line */}
              <ChartLine d={`M 0 ${H - 40} L ${W * 0.3} ${H - 170} L ${W * 0.62} ${H - 260} L ${W} 60`} width={W} height={H} drawStartSec={0.5} drawDurSec={2.2} stroke={FX.redSoft} strokeWidth={8} dotColor={FX.redSoft} dotRadius={12} style={{position: 'absolute', inset: 0}} />
              {/* ChatGPT line — steepest, gold */}
              <ChartLine d={`M 0 ${H - 40} L ${W * 0.12} ${H - 300} L ${W * 0.3} ${H - 430} L ${W} 60`} width={W} height={H} drawStartSec={0.9} drawDurSec={1.6} stroke={FX.gold} strokeWidth={10} dotColor={FX.gold} dotRadius={15} dotPulse style={{position: 'absolute', inset: 0}} />
            </div>
            {/* legend */}
            <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 18}}>
              <span style={{fontFamily: FF, fontWeight: 900, fontSize: 26, color: FX.gold}}>— CHATGPT · 2 MONTHS</span>
              <span style={{fontFamily: FF, fontWeight: 800, fontSize: 26, color: FX.redSoft}}>— TIKTOK · 9 MONTHS</span>
              <span style={{fontFamily: FF, fontWeight: 800, fontSize: 26, color: FX.dim}}>— INSTAGRAM · 2.5 YRS</span>
            </div>
          </div>
        </div>
        {/* winner stamp */}
        <div style={{position: 'absolute', top: 1120, width: '100%', display: 'flex', justifyContent: 'center', ...slam(f, fps, stampAt)}}>
          <Stamp size={56} color={FX.gold}>FASTEST EVER ✓</Stamp>
        </div>
        <div style={{position: 'absolute', top: 1330, width: '100%', textAlign: 'center', ...rise(f, fps, stampAt + 0.3, 30)}}>
          <Label color={FX.ink} size={30}>FASTER THAN TIKTOK. FASTER THAN INSTAGRAM.</Label>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE 05 | MICROSOFT MONEY + THE FIRING (sent 10–11) =================
 * Corporate blue → alert red mid-scene. Microsoft card (code-drawn mark) +
 * $13B money-flow streams into the OpenAI card; scene flips red, FIRED stamp
 * slams on the Altman card, NOV 17 2023 date chip. */
const Sc05: React.FC = () => {
  const {f, fps, t} = useT();
  const start = SC.s5[0];
  const flowAt = wordStart(10, 'thirteen') - start;
  const firedAt = wordStart(10, 'fired') - start;
  /* label appears when the sentence starts ("Five days later…"), not on the
   * word "back" — otherwise it would show for only ~0.3s before scene end. */
  const backAt = sentStart(11) - start;
  const red = t >= firedAt;
  const flowP = prog(t, flowAt, 1.6);
  return (
    <AbsoluteFill style={{background: red ? 'linear-gradient(180deg, #1A0608 0%, #2A0A0C 55%, #0A0505 100%)' : 'linear-gradient(180deg, #071022 0%, #0E1E3A 55%, #07090F 100%)', overflow: 'hidden'}}>
      <Push dur={SC.s5[1] - SC.s5[0]} amt={0.04}>
        <div style={{position: 'absolute', top: 190, width: '100%', textAlign: 'center', ...rise(f, fps, 0.1)}}>
          <Kicker color={red ? FX.red : FX.cyan}>{red ? 'NOVEMBER 2023 — THE FIRING' : 'MICROSOFT SAW IT COMING'}</Kicker>
        </div>
        {/* Microsoft card + money flow + OpenAI card */}
        <div style={{position: 'absolute', left: 90, top: 330, width: 900, ...rise(f, fps, 0.15, 40)}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
            <div style={{flex: 1, background: FX.panel, border: `3px solid ${FX.cyan}`, borderRadius: 20, padding: '26px 24px', textAlign: 'center', boxShadow: '0 0 34px rgba(53,196,232,0.25)'}}>
              <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16}}>
                <MsMark size={58} />
                <span style={{fontFamily: FF, fontWeight: 900, fontSize: 34, letterSpacing: 1, color: FX.ink}}>MICROSOFT</span>
              </div>
              <div style={{fontFamily: FF, fontWeight: 800, fontSize: 24, letterSpacing: 2, color: FX.dim, marginTop: 10}}>THE BACKER</div>
            </div>
            {/* money-flow streams */}
            <div style={{width: 130, position: 'relative', height: 90}}>
              {[0, 1, 2].map((i) => {
                const pp = ((t * 1.1 + i * 0.33) % 1);
                return <div key={i} style={{position: 'absolute', left: pp * 110, top: 14 + i * 28, width: 18, height: 18, borderRadius: '50%', background: FX.money, opacity: t >= flowAt && t < firedAt ? 1 - pp * 0.4 : 0, boxShadow: '0 0 16px rgba(62,217,126,0.8)'}} />;
              })}
              <div style={{position: 'absolute', left: 0, right: 0, top: 44, height: 4, background: '#22304A', borderRadius: 2}} />
            </div>
            <div style={{flex: 1, background: FX.panel, border: `3px solid ${FX.gold}`, borderRadius: 20, padding: '26px 24px', textAlign: 'center', boxShadow: '0 0 34px rgba(245,197,24,0.25)'}}>
              <Img src={staticFile('openai/openai_lockup.webp')} alt="" style={{display: 'block', width: '100%', height: 110, objectFit: 'contain', background: '#0B0F19', borderRadius: 12}} />
              <div style={{fontFamily: FF, fontWeight: 900, fontSize: 30, letterSpacing: 2, color: FX.ink, marginTop: 12}}>OPENAI</div>
            </div>
          </div>
          {/* $13B counter */}
          <div style={{marginTop: 26, textAlign: 'center', ...pop(f, fps, flowAt)}}>
            <span style={{fontFamily: FB, fontSize: 130, color: FX.money, lineHeight: 1, fontVariantNumeric: 'tabular-nums'}}>
              <Counter bare to={13} startSec={flowAt} durSec={1.4} prefix="$" suffix="B" />
            </span>
            <span style={{fontFamily: FF, fontWeight: 900, fontSize: 34, letterSpacing: 3, color: FX.ink}}> POURED IN</span>
          </div>
        </div>
        {/* Altman card + FIRED stamp */}
        <div style={{position: 'absolute', left: 90, top: 830, width: 900, opacity: red ? 1 : 0.25, transform: `translateY(${(red ? 0 : 30)}px)`}}>
          <div style={{display: 'flex', gap: 24, alignItems: 'center', background: FX.panel, border: `3px solid ${red ? FX.red : FX.panelEdge}`, borderRadius: 20, padding: '20px 24px', boxSizing: 'border-box'}}>
            <Img src={staticFile('openai/altman.webp')} alt="" style={{width: 190, height: 190, objectFit: 'cover', objectPosition: 'center 15%', borderRadius: 14}} />
            <div style={{flex: 1}}>
              <div style={{fontFamily: FF, fontWeight: 900, fontSize: 34, letterSpacing: 2, color: FX.ink}}>SAM ALTMAN</div>
              <div style={{fontFamily: FF, fontWeight: 800, fontSize: 26, letterSpacing: 2, color: FX.dim, marginTop: 6}}>CEO · THE MAN WHO BUILT IT ALL</div>
              <div style={{marginTop: 14, ...slam(f, fps, firedAt)}}><Stamp size={52}>FIRED</Stamp></div>
            </div>
            <div style={{textAlign: 'center'}}>
              <div style={{fontFamily: FB, fontSize: 64, color: FX.redSoft, lineHeight: 1}}>NOV 17</div>
              <div style={{fontFamily: FF, fontWeight: 800, fontSize: 26, letterSpacing: 2, color: FX.dim, marginTop: 4}}>2023</div>
            </div>
          </div>
        </div>
        {/* back-in-5-days teaser line */}
        <div style={{position: 'absolute', top: 1400, width: '100%', textAlign: 'center', opacity: t >= backAt ? 1 : 0, transform: `translateY(${t >= backAt ? 0 : 24}px)`}}>
          <Label color={FX.money} size={32}>FIVE DAYS LATER… HE WAS BACK</Label>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE 06 | THE RETURN: 5 days (sent 12–13) =================
 * Dark green recovery gradient. 5-day timeline drops day by day (Nov 17 →
 * Nov 22); employee-letter card "745 / 770 THREATENED TO QUIT" lands;
 * "BACK IN 5 DAYS" stamp. */
const Sc06: React.FC = () => {
  const {f, fps, t} = useT();
  const start = SC.s6[0];
  const letterAt = wordStart(12, 'seven') - start;
  const stampAt = wordStart(12, 'collapsed') - start;
  const days = ['NOV 17', 'NOV 18', 'NOV 19', 'NOV 20', 'NOV 22'];
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #04120A 0%, #0A2416 55%, #05090F 100%)', overflow: 'hidden'}}>
      <Push dur={SC.s6[1] - SC.s6[0]} amt={0.04}>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 300, background: 'radial-gradient(ellipse at center bottom, rgba(62,217,126,0.20) 0%, transparent 70%)'}} />
        <div style={{position: 'absolute', top: 190, width: '100%', textAlign: 'center', ...rise(f, fps, 0.1)}}>
          <Kicker color={FX.money}>THE COMEBACK — 5 DAYS</Kicker>
        </div>
        {/* 5-day timeline */}
        <div style={{position: 'absolute', left: 90, top: 330, width: 900}}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'}}>
            {days.map((d, i) => {
              const at = 0.3 + i * 0.45;
              const on = spring(f, fps, at, 0.35);
              return (
                <div key={d} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, opacity: on, transform: `translateY(${(1 - on) * 60}px)`}}>
                  <div style={{width: 110, height: 110, borderRadius: '50%', background: i === 4 ? FX.money : FX.panel, border: `3px solid ${i === 4 ? FX.money : FX.panelEdge}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: i === 4 ? '0 0 34px rgba(62,217,126,0.5)' : 'none'}}>
                    <span style={{fontFamily: FB, fontSize: 40, color: i === 4 ? '#0B0F19' : FX.ink}}>{i + 1}</span>
                  </div>
                  <span style={{fontFamily: FF, fontWeight: 900, fontSize: 24, letterSpacing: 1, color: i === 4 ? FX.money : FX.dim}}>{d}</span>
                </div>
              );
            })}
          </div>
          <div style={{marginTop: 22, height: 6, borderRadius: 3, background: '#1B2740', position: 'relative', overflow: 'hidden'}}>
            <div style={{width: `${prog(t, 0.3, 2.3) * 100}%`, height: '100%', background: FX.money, borderRadius: 3}} />
          </div>
        </div>
        {/* employee letter card */}
        <div style={{position: 'absolute', left: 90, top: 700, width: 900, ...pop(f, fps, letterAt)}}>
          <div style={{background: FX.paper, borderRadius: 20, overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,0.6)', transform: 'rotate(-1.5deg)'}}>
            <div style={{background: '#101014', padding: '18px 30px', display: 'flex', alignItems: 'center', gap: 12}}>
              <PersonIcon size={40} color={FX.gold} />
              <span style={{fontFamily: FF, fontWeight: 900, fontSize: 26, letterSpacing: 1, color: '#fff'}}>OPEN LETTER — OPENAI STAFF</span>
            </div>
            <div style={{padding: '26px 30px', textAlign: 'center'}}>
              <span style={{fontFamily: FB, fontSize: 120, color: FX.paperInk, lineHeight: 1}}>745 / 770</span>
              <div style={{fontFamily: FF, fontWeight: 900, fontSize: 32, letterSpacing: 2, color: FX.paperInk, marginTop: 8}}>THREATENED TO QUIT</div>
              <div style={{fontFamily: FF, fontWeight: 700, fontSize: 24, color: FX.paperDim, marginTop: 6}}>UNLESS ALTMAN RETURNS</div>
            </div>
          </div>
        </div>
        {/* BACK stamp */}
        <div style={{position: 'absolute', top: 1250, width: '100%', display: 'flex', justifyContent: 'center', ...slam(f, fps, stampAt)}}>
          <Stamp size={54} color={FX.money}>BACK IN 5 DAYS ✓</Stamp>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE 07 | EMPIRE: Stargate + trillion (sent 14–16) =================
 * Deep purple-steel, code-drawn data-center silhouette with light strips.
 * Stargate card rises; $500B STARGATE counter; $1.25T VALUATION counter;
 * 1B USERS / WEEK counter chip. */
const Sc07: React.FC = () => {
  const {f, fps, t} = useT();
  const start = SC.s7[0];
  const c500At = wordStart(14, 'five-hundred-billion-dollar') - start;
  const cTAt = wordStart(15, 'trillion') - start;
  const c1BAt = wordStart(16, 'billion') - start;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #0A0618 0%, #1A1030 55%, #07090F 100%)', overflow: 'hidden'}}>
      <Push dur={SC.s7[1] - SC.s7[0]} amt={0.04}>
        {/* data-center silhouette with light strips */}
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 420, display: 'flex', alignItems: 'flex-end', gap: 8, padding: '0 30px', boxSizing: 'border-box', opacity: 0.6}}>
          {[220, 320, 260, 360, 240, 300].map((h, i) => (
            <div key={i} style={{flex: 1, height: h, background: '#0C0A18', borderTop: `3px solid #2A2145`, position: 'relative'}}>
              <div style={{position: 'absolute', left: 10, right: 10, top: 20 + (i % 3) * 30, height: 8, borderRadius: 4, background: `rgba(167,139,250,${0.35 + 0.4 * Math.abs(Math.sin(t * 1.5 + i))})`}} />
              <div style={{position: 'absolute', left: 10, right: 10, top: 70 + (i % 2) * 40, height: 8, borderRadius: 4, background: 'rgba(53,196,232,0.4)'}} />
            </div>
          ))}
        </div>
        <div style={{position: 'absolute', top: 190, width: '100%', textAlign: 'center', ...rise(f, fps, 0.1)}}>
          <Kicker color="#A78BFA">ALL IN — THE EMPIRE</Kicker>
        </div>
        {/* Stargate card */}
        <div style={{position: 'absolute', left: 90, top: 300, width: 900, ...rise(f, fps, 0.2, 50)}}>
          <div style={{background: FX.panel, border: `3px solid #A78BFA`, borderRadius: 24, overflow: 'hidden', boxShadow: '0 0 50px rgba(167,139,250,0.3)'}}>
            <Img src={staticFile('openai/stargate_datacenter.webp')} alt="" style={{display: 'block', width: '100%', height: 400, objectFit: 'cover'}} />
            <div style={{padding: '18px 28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
              <span style={{fontFamily: FF, fontWeight: 900, fontSize: 30, letterSpacing: 2, color: FX.ink}}>PROJECT STARGATE</span>
              <span style={{fontFamily: FF, fontWeight: 800, fontSize: 24, letterSpacing: 2, color: '#A78BFA'}}>ABILENE · TEXAS</span>
            </div>
          </div>
        </div>
        {/* three counters in sequence */}
        <div style={{position: 'absolute', top: 920, left: 0, width: '100%', display: 'flex', justifyContent: 'center', gap: 30}}>
          <div style={{width: 280, background: FX.panel, border: `3px solid #A78BFA`, borderRadius: 20, padding: '20px 16px', textAlign: 'center', ...pop(f, fps, c500At)}}>
            <span style={{fontFamily: FB, fontSize: 84, color: '#A78BFA', lineHeight: 1, fontVariantNumeric: 'tabular-nums'}}>
              <Counter bare to={500} startSec={c500At} durSec={1.3} prefix="$" suffix="B" />
            </span>
            <div style={{fontFamily: FF, fontWeight: 900, fontSize: 24, letterSpacing: 2, color: FX.ink, marginTop: 4}}>STARGATE</div>
          </div>
          <div style={{width: 280, background: FX.panel, border: `3px solid ${FX.gold}`, borderRadius: 20, padding: '20px 16px', textAlign: 'center', ...pop(f, fps, cTAt)}}>
            <span style={{fontFamily: FB, fontSize: 84, color: FX.gold, lineHeight: 1, fontVariantNumeric: 'tabular-nums'}}>
              <Counter bare to={1.25} startSec={cTAt} durSec={1.3} decimals={2} prefix="$" suffix="T" />
            </span>
            <div style={{fontFamily: FF, fontWeight: 900, fontSize: 24, letterSpacing: 2, color: FX.ink, marginTop: 4}}>VALUATION</div>
          </div>
          <div style={{width: 280, background: FX.panel, border: `3px solid ${FX.cyan}`, borderRadius: 20, padding: '20px 16px', textAlign: 'center', ...pop(f, fps, c1BAt)}}>
            <span style={{fontFamily: FB, fontSize: 84, color: FX.cyan, lineHeight: 1, fontVariantNumeric: 'tabular-nums'}}>
              <Counter bare to={1} startSec={c1BAt} durSec={1.1} suffix="B" />
            </span>
            <div style={{fontFamily: FF, fontWeight: 900, fontSize: 24, letterSpacing: 2, color: FX.ink, marginTop: 4}}>USERS / WEEK</div>
          </div>
        </div>
        {/* glow lock-in */}
        <div style={{position: 'absolute', top: 1380, width: '100%', textAlign: 'center', ...rise(f, fps, c1BAt + 0.6, 30)}}>
          <Label color="#A78BFA" size={30}>THE BIGGEST BET IN TECH HISTORY</Label>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE 08 | THE PRICE: losses + Gemini (sent 17–20) =================
 * Dark red-charcoal, falling chart grid. Revenue $13B vs loss $21B bars
 * (loss towers, red); $45B BURN 2026 stamp; share chart — ChatGPT falls
 * 72% → 56% while Gemini rises to 25% (ChartLine, dot = tip). */
const Sc08: React.FC = () => {
  const {f, fps, t} = useT();
  const start = SC.s8[0];
  const lossAt = wordStart(18, 'lost') - start;
  const burnAt = wordStart(19, 'burning') - start;
  const gemAt = wordStart(20, 'gemini') - start;
  const W = 838; /* FIX 2026-12-10: chart content width is 900 − 2×28 padding
   * − 2×3 border = 838. W was 900, so the SVG overflowed its container
   * and both line-tip dots landed OUTSIDE the panel's right edge (visible
   * in the original MP4 at 81.5s). Dots now land inside the panel. */
  const H = 420;
  /* FIX 2026-12-10 (freeze spans 66.68–69.95): bars grow LINEARLY from the
   * scene start so every frame changes — revenue 65.90 → 71.56, loss
   * 66.20 → 72.16 (landing exactly on the VO numbers). Linear, not eased:
   * an ease-out tail goes near-static and still trips freezedetect.
   * Animated diagonal stripes inside each bar (half-period shift per
   * frame, so the stripe pattern inverts every frame) keep the bar faces
   * alive while they grow. Digits hold $0B until the brisk 1.4 s count
   * windows, then roll with 2 decimals and lock to integers at landing. */
  const barRev = clamp01((t - 0.06) / 5.66);
  const barLoss = clamp01((t - 0.36) / 5.96);
  const stripeX = (t * 780) % 26;
  const stripeBg =
    'repeating-linear-gradient(115deg, rgba(255,255,255,0.38) 0 7px, rgba(255,255,255,0) 7px 26px)';
  /* FIX 2026-12-10 (freeze span 73.45–76.23): slow LINEAR stretched draw
   * from 73.20, dots land 77.01 (ChatGPT) / 77.31 (Gemini) exactly as
   * before. The % labels tick live with the lines. */
  const goldStart = 7.36;
  const gemStart = 7.66;
  const goldP = clamp01((t - goldStart) / 3.81);
  const gemP = clamp01((t - gemStart) / 3.81);
  const chatPct = Math.round(72 - 16 * goldP);
  const gemPct = Math.round(25 * gemP);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #120606 0%, #1E0A0A 55%, #07090F 100%)', overflow: 'hidden'}}>
      <Push dur={SC.s8[1] - SC.s8[0]} amt={0.04}>
        <div style={{position: 'absolute', top: 190, width: '100%', textAlign: 'center', ...rise(f, fps, 0.1)}}>
          <Kicker color={FX.red}>BUT HERE IS THE PRICE</Kicker>
        </div>
        {/* revenue vs loss bars */}
        <div style={{position: 'absolute', left: 90, top: 320, width: 900}}>
          <div style={{display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 60, height: 420}}>
            <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
              <span style={{fontFamily: FB, fontSize: 72, color: FX.money}}>
                {t >= 5.72 ? '$13B' : t >= 4.32 ? <Counter bare to={13} startSec={4.32} durSec={1.4} decimals={2} prefix="$" suffix="B" /> : '$0B'}
              </span>
              <div style={{width: 200, height: 300 * 0.62 * Math.max(barRev, 0.06), borderRadius: '14px 14px 0 0', background: 'linear-gradient(180deg, #3ED97E, #14532D)', position: 'relative', overflow: 'hidden'}}>
                <div style={{position: 'absolute', inset: 0, background: stripeBg, backgroundPosition: `${stripeX}px 0`}} />
              </div>
              <span style={{fontFamily: FF, fontWeight: 900, fontSize: 28, letterSpacing: 2, color: FX.ink}}>REVENUE 2025</span>
            </div>
            <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
              <span style={{fontFamily: FB, fontSize: 72, color: FX.redSoft}}>
                {t >= 6.32 ? '−$21B' : t >= 4.92 ? <Counter bare to={21} startSec={4.92} durSec={1.4} decimals={2} prefix="−$" suffix="B" /> : '−$0B'}
              </span>
              <div style={{width: 200, height: 300 * Math.max(barLoss, 0.06), borderRadius: '14px 14px 0 0', background: 'linear-gradient(180deg, #E5484D, #7A1E22)', boxShadow: barLoss > 0.8 ? '0 0 30px rgba(229,72,77,0.5)' : 'none', position: 'relative', overflow: 'hidden'}}>
                <div style={{position: 'absolute', inset: 0, background: stripeBg, backgroundPosition: `${stripeX}px 0`}} />
              </div>
              <span style={{fontFamily: FF, fontWeight: 900, fontSize: 28, letterSpacing: 2, color: FX.ink}}>LOSS 2025</span>
            </div>
          </div>
        </div>
        {/* $45B BURN stamp */}
        <div style={{position: 'absolute', top: 900, width: '100%', display: 'flex', justifyContent: 'center', ...slam(f, fps, burnAt)}}>
          <Stamp size={52}>$45B BURN · 2026</Stamp>
        </div>
        {/* share chart — panel rises right after the loss bar lands, so the
            lower half is never empty; the lines themselves still draw when
            Gemini is mentioned (burnAt + 0.6 / + 0.9). */}
        <div style={{position: 'absolute', left: 90, top: 1060, width: 900, ...rise(f, fps, lossAt + 0.8, 40)}}>
          <div style={{background: FX.panel, border: `3px solid ${FX.panelEdge}`, borderRadius: 20, padding: '22px 28px 16px', boxSizing: 'border-box'}}>
            <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: 12}}>
              <span style={{fontFamily: FF, fontWeight: 900, fontSize: 26, letterSpacing: 1, color: FX.ink}}>AI CHATBOT SHARE</span>
              <span style={{fontFamily: FF, fontWeight: 800, fontSize: 24, letterSpacing: 2, color: FX.dim}}>OCT 2025 → SEP 2026</span>
            </div>
            <div style={{position: 'relative', width: '100%', height: H}}>
              {/* animated pinstripe texture — keeps the panel alive through
                  the whole slow draw (the draw alone moves too few pixels
                  per frame to clear freezedetect during the long "2026,"
                  caption word). Half-period shift per frame. */}
              <div style={{position: 'absolute', inset: 0, background: stripeBg, backgroundPosition: `${stripeX}px 0`, opacity: 0.28, borderRadius: 8}} />
              <ChartLine d={`M 0 40 L ${W * 0.5} 130 L ${W} 250`} width={W} height={H} drawStartSec={goldStart} drawDurSec={3.81} linear stroke={FX.gold} strokeWidth={9} dotColor={FX.gold} dotRadius={14} dotPulse style={{position: 'absolute', inset: 0}} />
              <ChartLine d={`M 0 ${H - 40} L ${W * 0.5} ${H - 130} L ${W} ${H - 250}`} width={W} height={H} drawStartSec={gemStart} drawDurSec={3.81} linear stroke="#7C8CFF" strokeWidth={9} dotColor="#7C8CFF" dotRadius={14} dotPulse style={{position: 'absolute', inset: 0}} />
              {/* CHATGPT label top-RIGHT: the gold line starts at the top-left
                  corner, so a label there gets struck through (QC still). */}
              <div style={{position: 'absolute', right: 0, top: 16, fontFamily: FF, fontWeight: 900, fontSize: 26, color: FX.gold}}>CHATGPT {chatPct}% → 56%</div>
              <div style={{position: 'absolute', right: 0, bottom: 10, fontFamily: FF, fontWeight: 900, fontSize: 26, color: '#7C8CFF'}}>GEMINI → {gemPct}%</div>
            </div>
          </div>
        </div>
        {/* Gemini card flip — 1585 clears the panel bottom edge (~1570). */}
        <div style={{position: 'absolute', top: 1585, width: '100%', display: 'flex', justifyContent: 'center', opacity: t >= gemAt ? 1 : 0}}>
          <Chip> GEMINI IS CLOSING IN</Chip>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE 09 | VERDICT + OUTRO (sent 21–24) =================
 * Gold-on-dark spotlight. Kinetic question "FUTURE — OR CREDIT?" types in
 * word by word; two choice chips BUILDING / BUYING pop; subscribe plate + bell. */
const Sc09: React.FC = () => {
  const {f, fps, t} = useT();
  const start = SC.s9[0];
  const qAt = wordStart(22, 'building') - start;
  /* FIX 2026-12-10 (freeze spans 86.23–88.43, 91.68–92.27): subscribe
   * plate + bell rise EARLY at 85.50 (local 3.86) instead of on
   * "Subscribe" (88.52); the bell swings SUSTAINED (no decay) to the end
   * of the video and the plate glow breathes, so the hold and the end
   * tail never sit static. */
  const plateAt = 3.86; // 85.50 global
  const bellSwing = t >= plateAt + 0.4 ? Math.sin((t - plateAt - 0.4) * 7) * 13 : 0;
  const plateGlow = 40 + 26 * Math.sin(t * 4);
  const plateGlowA = 0.38 + 0.14 * Math.sin(t * 4);
  const plateBreathe = 1 + 0.02 * Math.sin(t * 3.5);
  /* FIX 2026-12-10 (freeze span 80.95–82.90): the whole scene slides in
   * on entry so the S8→S9 cut never leaves a static gap. */
  const enter = easeOutCubic(clamp01(t / 0.45));
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #0D0A06 0%, #1A1408 55%, #07090F 100%)', overflow: 'hidden'}}>
      <Push dur={SC.s9[1] - SC.s9[0]} amt={0.03}>
        <div style={{position: 'absolute', inset: 0, opacity: enter, transform: `translateY(${(1 - enter) * 70}px)`}}>
        {/* spotlight */}
        <div style={{position: 'absolute', left: '50%', top: -200, marginLeft: -420, width: 840, height: 900, background: 'radial-gradient(ellipse at center, rgba(245,197,24,0.22) 0%, transparent 65%)'}} />
        <div style={{position: 'absolute', top: 220, width: '100%', textAlign: 'center', padding: '0 36px', boxSizing: 'border-box'}}>
          <KineticType
            words={[
              {text: 'IS', color: '#FFFFFF'}, {text: 'OPENAI', color: FX.gold},
              {text: 'BUILDING', color: '#FFFFFF'}, {text: 'THE', color: '#FFFFFF'},
              {text: 'FUTURE', color: FX.gold}, {text: '—', color: '#FFFFFF'},
              {text: 'OR', color: '#FFFFFF'}, {text: 'BUYING', color: FX.redSoft},
              {text: 'IT', color: '#FFFFFF'}, {text: 'ON', color: '#FFFFFF'},
              {text: 'CREDIT?', color: FX.redSoft},
            ]}
            startSec={0} staggerSec={0.16} risePx={30} fontSize={92} letterSpacing={1}
            style={{fontFamily: FB, lineHeight: 1.08}}
            float={{startSec: qAt + 0.6, ampPx: 12, durSec: 1.2}}
          />
        </div>
        {/* choice chips — glow breathes from their pop so the hold
            84.73–85.28 (long "future" caption word) never sits static */}
        <div style={{position: 'absolute', top: 760, width: '100%', display: 'flex', justifyContent: 'center', gap: 36}}>
          <div style={{...pop(f, fps, qAt)}}>
            <div style={{background: FX.panel, border: `3px solid ${FX.money}`, borderRadius: 999, padding: '20px 46px', boxShadow: t >= qAt ? `0 0 ${16 + 10 * Math.sin(t * 3.2)}px rgba(62,217,126,0.35)` : 'none'}}>
              <span style={{fontFamily: FF, fontWeight: 900, fontSize: 34, letterSpacing: 2, color: FX.money}}>✓ BUILDING</span>
            </div>
          </div>
          <div style={{...pop(f, fps, qAt + 0.35)}}>
            <div style={{background: FX.panel, border: `3px solid ${FX.red}`, borderRadius: 999, padding: '20px 46px', boxShadow: t >= qAt + 0.35 ? `0 0 ${16 + 10 * Math.sin(t * 3.2)}px rgba(229,72,77,0.35)` : 'none'}}>
              <span style={{fontFamily: FF, fontWeight: 900, fontSize: 34, letterSpacing: 2, color: FX.redSoft}}>✗ BUYING</span>
            </div>
          </div>
        </div>
        {/* comment prompt */}
        <div style={{position: 'absolute', top: 980, width: '100%', textAlign: 'center', ...rise(f, fps, qAt + 0.8, 30)}}>
          <Label color={FX.ink} size={32}>TELL US WHAT YOU THINK — COMMENT BELOW</Label>
        </div>
        {/* subscribe plate + bell */}
        <div style={{position: 'absolute', top: 1180, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, ...pop(f, fps, plateAt)}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
            <div style={{background: FX.gold, borderRadius: 16, padding: '20px 54px', boxShadow: `0 0 ${plateGlow}px rgba(245,197,24,${plateGlowA})`, transform: `scale(${plateBreathe})`}}>
              <span style={{fontFamily: FF, fontWeight: 900, fontSize: 40, letterSpacing: 2, color: '#0B0F19'}}>SUBSCRIBE</span>
            </div>
            <svg width={58} height={58} viewBox="0 0 24 24" fill={FX.gold} style={{transform: `rotate(${bellSwing}deg)`, transformOrigin: 'top center'}}>
              <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5S10.5 3.17 10.5 4v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z" />
            </svg>
          </div>
          <span style={{fontFamily: FF, fontWeight: 800, fontSize: 26, letterSpacing: 3, color: FX.dim}}>SUBSCRIBE FOR MORE STORIES WITH ON TOP DOCUMENTARY</span>
        </div>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= main composition — 60 fps, 1080x1920 =================
 * Sequences overlap 6 frames so transitions never empty the screen.
 * Duration is set in index.tsx from the measured VO (LAST_END + 1.2s tail). */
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
  let cursor = 0;
  for (const k of keys) {
    const [a, b] = SC[k];
    const from = Math.max(0, Math.round(a * fps) - (out.length ? 6 : 0));
    const endF = Math.round(b * fps);
    const dur = endF - from + 6;
    out.push({key: k, from, dur});
    cursor = from + dur;
  }
  return {seqs: out, total: cursor};
};

export const OpenAiShort: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const total = Math.round((LAST_END + 1.2) * fps);
  const drift = prog(f, 0, total);
  const SCENES: Record<string, React.FC> = {s1: Sc01, s2: Sc02, s3: Sc03, s4: Sc04, s5: Sc05, s6: Sc06, s7: Sc07, s8: Sc08, s9: Sc09};
  const {seqs} = SEQ(fps);
  return (
    <AbsoluteFill style={{background: FX.bg, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: -60, transform: `translate(${mix(-14, 14, drift)}px, ${mix(10, -12, drift)}px) scale(1.05)`}}>
        <Dots />
        <Orb size={840} color="rgba(53,196,232,0.5)" drift={{x: 54, y: 26, durSec: 27}} style={{top: -300, left: -240}} opacity={0.24} />
        <Orb size={720} color="rgba(240,161,60,0.4)" drift={{x: -44, y: -30, durSec: 33}} style={{bottom: -280, right: -200}} opacity={0.1} />
        <Motes motes={MOTES} durSec={3.6} color="rgba(53,196,232,0.5)" />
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
      <div style={{position: 'absolute', top: 58, right: 100, fontFamily: FF, fontWeight: 800, fontSize: 25, letterSpacing: 3, color: FX.dim, zIndex: 20}}>OPENAI · 2026</div>
      <CaptionBar />
      <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', background: 'radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,0.42) 100%)'}} />
    </AbsoluteFill>
  );
};
