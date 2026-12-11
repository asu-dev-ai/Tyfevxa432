import React from 'react';
import {AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Dots, Motes, Orb, clamp01, easeOutCubic, lerp, prog} from '../../components/lib';
import {WORDS} from './words';
import '../../fonts';

/* Muse vs Grok VERSUS long video — "Free Agent or $30 AI Team — Which Is Best?"
 * 1920x1080, 60fps, English VO ronan. Arena split-screen duels, 10 rounds,
 * running scorecard bug, winner stamps. Motion adapts ypp/ftx reference
 * patterns (pop/rise/slam/push, counters, kinetic titles) + Opus split-compare
 * / number-counter patterns (mgl suggest 2026-12-11). Backgrounds React code
 * only, one arena variant per scene. Named subjects = generated images in
 * animated cards, never static. Captions 2-3 words, white badge, yellow keys,
 * bottom zone clear of scorecard/data (D28 lesson). VO+SFX only, no music.
 * Scorecard: Grok 5 — Muse 3 — 2 draws (approved script). */

const FF = 'Inter, sans-serif';
const FB = '"Bebas Neue", sans-serif';
const INK = '#F4F1E8';
const DIM = '#9AA7BD';
const GOLD = '#F5C518';
const TEAL = '#19C2D8';
const BLUE = '#2E7CF6';
const RED = '#FF3B4E';
const GREEN = '#2EE59D';
const PANEL = 'rgba(8,12,22,0.88)';
const EDGE = '#26344F';

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const useT = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {f, fps, t: f / fps};
};
const pop = (t: number, start: number) => {
  const p = clamp01((t - start) / 0.32);
  const s = p < 0.7 ? mix(0.6, 1.13, easeOutCubic(p / 0.7)) : mix(1.13, 1, (p - 0.7) / 0.3);
  return {opacity: p, transform: `scale(${s})`};
};
const rise = (t: number, start: number, dist = 46, dur = 0.5) => {
  const p = easeOutCubic(clamp01((t - start) / dur));
  return {opacity: p, transform: `translateY(${(1 - p) * dist}px)`};
};
const slideX = (t: number, start: number, from: number, dur = 0.55) => {
  const p = easeOutCubic(clamp01((t - start) / dur));
  return {opacity: p, transform: `translateX(${(1 - p) * from}px)`};
};
const slam = (t: number, start: number) => {
  const p = clamp01((t - start) / 0.15);
  const settle = easeOutCubic(clamp01((t - start) / 0.32));
  return {opacity: p, transform: `scale(${1.5 - 0.5 * settle}) rotate(${-6 * (1 - settle) - 4}deg)`};
};

/* ---- VO-anchored timing ---- */
const sentStart = (n: number) => WORDS.find((w) => w.sent === n)?.start ?? 0;
const sentEnd = (n: number) => [...WORDS].reverse().find((w) => w.sent === n)?.end ?? 0;
const LAST_END = WORDS[WORDS.length - 1].end;

/* section sentence ranges (measured VO) */
const SEC: [number, number][] = [
  [1, 6], [7, 13], [14, 21], [22, 25], [26, 31], [32, 37], [38, 42],
  [43, 48], [49, 54], [55, 61], [62, 66], [67, 73], [74, 83], [84, 85],
];
const SPAN = SEC.map(([a, b], i) => [sentStart(a), i === SEC.length - 1 ? LAST_END + 0.3 : sentEnd(b)] as [number, number]);

/* score after each round; winner sentence = last sentence of round section */
const ROUND_WINNER: ('muse' | 'grok' | 'draw')[] = [
  'grok', 'draw', 'grok', 'draw', 'grok', 'grok', 'muse', 'muse', 'grok', 'muse',
];
const scoreAt = (t: number) => {
  let m = 0, g = 0;
  ROUND_WINNER.forEach((w, i) => {
    const at = sentStart(SEC[i + 2][1]); // winner sentence start
    if (t >= at) { if (w === 'muse') m++; if (w === 'grok') g++; }
  });
  return {m, g};
};

/* ---- arena backgrounds: one variant per scene, React code only ---- */
const BG_VARIANTS: [string, string, string][] = [
  ['#05070F', '#0B1E3A', '#2A0E18'], ['#06121F', '#0A2E3D', '#1C0A12'],
  ['#070B16', '#10233F', '#33101A'], ['#0A0F1E', '#14304A', '#241426'],
  ['#050810', '#0D2440', '#3A0D16'], ['#08131C', '#0E3346', '#200F1E'],
  ['#060A14', '#122A3A', '#2E1210'], ['#050D18', '#0B3550', '#260E1C'],
  ['#091018', '#16324A', '#1E1428'], ['#060C16', '#0E2C44', '#38101A'],
  ['#07111E', '#103A52', '#221020'], ['#0A0A12', '#1A2438', '#2A1418'],
  ['#05070F', '#123254', '#3A1220'], ['#060B14', '#0D2A42', '#1C0E1A'],
];
const ArenaBg: React.FC<{v: number; dur: number}> = ({v, dur}) => {
  const {t} = useT();
  const [a, b, c] = BG_VARIANTS[v % BG_VARIANTS.length];
  const drift = Math.sin(t * 0.35 + v) * 40;
  const ring = 1 + Math.sin(t * 0.8 + v * 2) * 0.03;
  return (
    <AbsoluteFill style={{background: `linear-gradient(${115 + v * 9}deg, ${a} 0%, ${b} 48%, ${c} 100%)`, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, opacity: 0.5}}><Dots /></div>
      {/* arena ring */}
      <div style={{position: 'absolute', left: '50%', top: '54%', width: 1180, height: 1180, borderRadius: '50%', border: `3px solid rgba(245,197,24,0.16)`, transform: `translate(-50%,-50%) scale(${ring})`}} />
      <div style={{position: 'absolute', left: '50%', top: '54%', width: 820, height: 820, borderRadius: '50%', border: `2px dashed rgba(25,194,216,0.18)`, transform: `translate(-50%,-50%) rotate(${t * 4 + v * 20}deg)`}} />
      {/* spotlights */}
      <div style={{position: 'absolute', left: 180 + drift, top: -320, width: 520, height: 980, background: 'linear-gradient(180deg, rgba(25,194,216,0.20), transparent 75%)', clipPath: 'polygon(42% 0, 58% 0, 100% 100%, 0 100%)'}} />
      <div style={{position: 'absolute', right: 180 - drift, top: -320, width: 520, height: 980, background: 'linear-gradient(180deg, rgba(255,59,78,0.18), transparent 75%)', clipPath: 'polygon(42% 0, 58% 0, 100% 100%, 0 100%)'}} />
      <Orb size={520} color="rgba(46,124,246,0.55)" style={{left: 40 + drift, top: 60}} drift={{x: 60, y: 30, durSec: 6}} />
      <Orb size={560} color="rgba(255,59,78,0.45)" style={{right: 40 - drift, top: 80}} drift={{x: -60, y: 36, durSec: 7}} />
      <Motes motes={Array.from({length: 24}, (_, i) => ({size: 3 + (i % 3) * 2, top: 160 + ((i * 197 + v * 61) % 700), left: 90 + ((i * 331 + v * 47) % 1740)}))} />
      {/* center spine */}
      <div style={{position: 'absolute', left: '50%', top: 150, bottom: 190, width: 3, background: 'linear-gradient(180deg, transparent, rgba(245,197,24,0.55), transparent)', transform: 'translateX(-50%)'}} />
      <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,${0.35 + prog(t, 0, dur) * 0.1}) 100%)`}} />
    </AbsoluteFill>
  );
};

const Push: React.FC<{dur: number; amt?: number; children: React.ReactNode}> = ({dur, amt = 0.045, children}) => {
  const {t} = useT();
  return <div style={{position: 'absolute', inset: 0, transform: `scale(${1 + prog(t, 0, dur) * amt})`}}>{children}</div>;
};

const Chip: React.FC<{children: React.ReactNode; color?: string}> = ({children, color = EDGE}) => (
  <div style={{display: 'inline-block', background: PANEL, border: `2px solid ${color}`, borderRadius: 999, padding: '10px 22px', fontFamily: FF, fontWeight: 800, fontSize: 25, letterSpacing: 1.5, color: INK, whiteSpace: 'nowrap'}}>{children}</div>
);

const ImgCard: React.FC<{src: string; label: string; color: string; w?: number; h?: number; start: number; from?: number}> =
  ({src, label, color, w = 560, h = 400, start, from = -160}) => {
    const {t} = useT();
    const pan = Math.sin((t - start) * 0.5) * 12;
    return (
      <div style={{width: w, ...slideX(t, start, from)}}>
        <div style={{width: w, height: h, borderRadius: 24, overflow: 'hidden', border: `3px solid ${color}`, boxShadow: `0 18px 60px rgba(0,0,0,0.55), 0 0 42px ${color}44`, position: 'relative'}}>
          <Img src={staticFile(`muse-vs-grok/${src}`)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(1.12) translateX(${pan}px)`}} />
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 90, background: 'linear-gradient(180deg, transparent, rgba(3,5,10,0.88))'}} />
          <div style={{position: 'absolute', left: 22, bottom: 16, fontFamily: FB, fontSize: Math.min(44, (w - 40) / (label.length * 0.52)), letterSpacing: 3, color: INK, whiteSpace: 'nowrap'}}>{label}</div>
        </div>
      </div>
    );
  };

const StampWord: React.FC<{text: string; color: string; start: number; size?: number}> = ({text, color, start, size = 92}) => {
  const {t} = useT();
  if (t < start) return null;
  return (
    <div style={{display: 'inline-block', border: `6px solid ${color}`, color, borderRadius: 16, padding: '6px 34px', fontFamily: FB, fontSize: size, letterSpacing: 6, background: 'rgba(3,5,10,0.55)', textShadow: `0 0 26px ${color}`, ...slam(t, start)}}>{text}</div>
  );
};

const RoundTitle: React.FC<{kicker: string; title: string}> = ({kicker, title}) => {
  const {t} = useT();
  return (
    <div style={{position: 'absolute', top: 54, left: 0, right: 0, textAlign: 'center', zIndex: 5}}>
      <div style={{...rise(t, 0.05, 30)}}><Chip color={GOLD}>{kicker}</Chip></div>
      <div style={{fontFamily: FB, fontSize: 96, letterSpacing: 5, color: INK, lineHeight: 1.05, textShadow: '0 6px 34px rgba(0,0,0,0.7)', ...rise(t, 0.18, 40)}}>{title}</div>
    </div>
  );
};

/* animated number landing exactly on target (Opus number-counter pattern) */
const NumCount: React.FC<{to: number; start: number; dur?: number; prefix?: string; suffix?: string; size?: number; color?: string}> =
  ({to, start, dur = 1.1, prefix = '', suffix = '', size = 120, color = GOLD}) => {
    const {t} = useT();
    const p = easeOutCubic(clamp01((t - start) / dur));
    const v = Math.round(to * p);
    return <div style={{fontFamily: FB, fontSize: size, color, letterSpacing: 2, lineHeight: 1, textShadow: `0 0 30px ${color}66`}}>{prefix}{v.toLocaleString('en-US')}{suffix}</div>;
  };

/* persistent scorecard bug — bottom-right, ABOVE caption zone */
const ScoreBug: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  if (t < sentStart(14) || t >= sentStart(74)) return null; // verdict shows full scorecard
  const {m, g} = scoreAt(t);
  const draws = ROUND_WINNER.filter((w, i) => w === 'draw' && t >= sentStart(SEC[i + 2][1])).length;
  const cell = (label: string, v: number, color: string) => (
    <div style={{textAlign: 'center', minWidth: 92}}>
      <div style={{fontFamily: FF, fontWeight: 900, fontSize: 19, letterSpacing: 2, color}}>{label}</div>
      <div style={{fontFamily: FB, fontSize: 58, lineHeight: 1, color: INK}}>{v}</div>
    </div>
  );
  return (
    <div style={{position: 'absolute', right: 44, bottom: 138, zIndex: 25, display: 'flex', alignItems: 'center', gap: 14, background: 'rgba(4,7,14,0.88)', border: `2px solid ${EDGE}`, borderRadius: 18, padding: '10px 20px', boxShadow: '0 12px 40px rgba(0,0,0,0.5)'}}>
      {cell('MUSE', m, TEAL)}
      <div style={{fontFamily: FB, fontSize: 40, color: GOLD}}>—</div>
      {cell('GROK', g, RED)}
      {draws > 0 && <div style={{fontFamily: FF, fontWeight: 800, fontSize: 18, color: DIM, letterSpacing: 1}}>{draws} DRAW{draws > 1 ? 'S' : ''}</div>}
    </div>
  );
};

/* captions — 2-3 words, white badge current, yellow keywords */
const KEYWORDS = new Set([
  'free', 'thirty', 'dollars', 'muse', 'grok', 'meta', 'elon', 'musk', 'winner',
  'rounds', 'agent', 'bot', 'video', 'image', 'images', 'voice', 'coding',
  'memory', 'price', 'premium', 'plus', 'eight', 'twenty', 'hundred', 'live',
  'data', 'deepsearch', 'imagine', 'fifteen', 'seconds', 'whatsapp', 'instagram',
  'cursor', 'context', 'integrations', 'slack', 'gmail', 'shopify', 'availability',
  'india', 'pakistan', 'europe', 'safety', 'trust', 'reuters', 'verdict',
  'scorecard', 'five', 'three', 'draws', 'power', 'value', 'subscribe',
  'documentary', 'comments', 'never', 'paid-only', 'knockout', 'draw',
]);
const CaptionBar: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const sent = WORDS.reduce<{n: number} | null>((acc, w) => {
    if (t >= w.start - 0.1 && t <= w.end + 0.3) return {n: w.sent};
    return acc;
  }, null);
  if (!sent) return null;
  const words = WORDS.filter((w) => w.sent === sent.n);
  let cur = words.findIndex((w) => t >= w.start && t < w.end);
  if (cur < 0) {
    const spoken = words.map((w, i) => (t >= w.end ? i : -1)).filter((i) => i >= 0);
    cur = spoken.length ? spoken[spoken.length - 1] : Math.max(0, words.findIndex((w) => t < w.start));
  }
  const chunk = Math.floor(cur / 3) * 3;
  const show = words.slice(chunk, chunk + 3);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 38, display: 'flex', justifyContent: 'center', zIndex: 30}}>
      <div style={{background: 'rgba(4,7,14,0.85)', borderRadius: 999, padding: '13px 28px', fontSize: 40, lineHeight: 1.2, fontWeight: 600, fontFamily: FF, color: INK}}>
        {show.map((w, i) => {
          const gi = chunk + i;
          const isCur = gi === cur;
          const spoken = t >= w.start;
          const key = KEYWORDS.has(w.w.toLowerCase().replace(/[.,:!?]/g, ''));
          return (
            <span key={i} style={isCur
              ? {background: '#FFFFFF', color: '#0B0F19', fontWeight: 800, borderRadius: 10, padding: '4px 12px', margin: '0 4px'}
              : {color: key && spoken ? GOLD : spoken ? INK : 'rgba(244,241,232,0.4)', fontWeight: key && spoken ? 800 : 600, margin: '0 4px'}}>
              {w.w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/* ---------------- generic round scene ---------------- */
type VersusProps = {
  idx: number; kicker: string; title: string;
  leftImg: string; leftLabel: string; rightImg: string; rightLabel: string;
  leftChips: string[]; rightChips: string[];
  stamp: string; stampSide: 'left' | 'right' | 'center'; stampColor: string;
  centerStat?: React.ReactNode;
};
const VersusScene: React.FC<VersusProps> = (p) => {
  const {t} = useT();
  const [g0, g1] = SPAN[p.idx];
  const dur = g1 - g0;
  const stampAt = Math.max(1.5, sentStart(SEC[p.idx][1]) - g0);
  const chipAt = (i: number, n: number) => 1.4 + i * Math.max(1.1, (stampAt - 2.2) / Math.max(1, n));
  const side = (img: string, label: string, color: string, chips: string[], left: boolean) => (
    <div style={{position: 'absolute', top: 250, [left ? 'left' : 'right']: 110, width: 640, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26} as React.CSSProperties}>
      <ImgCard src={img} label={label} color={color} w={600} h={400} start={0.35} from={left ? -220 : 220} />
      <div style={{display: 'flex', flexWrap: 'wrap', gap: 14, justifyContent: 'center', maxWidth: 640}}>
        {chips.map((c, i) => (
          <div key={c} style={pop(t, chipAt(i, chips.length))}><Chip color={color}>{c}</Chip></div>
        ))}
      </div>
    </div>
  );
  return (
    <AbsoluteFill>
      <ArenaBg v={p.idx} dur={dur} />
      <Push dur={dur}>
        <RoundTitle kicker={p.kicker} title={p.title} />
        {side(p.leftImg, p.leftLabel, TEAL, p.leftChips, true)}
        {side(p.rightImg, p.rightLabel, RED, p.rightChips, false)}
        {/* VS badge */}
        <div style={{position: 'absolute', left: '50%', top: 400, transform: 'translate(-50%,-50%)', zIndex: 6, ...pop(t, 0.7)}}>
          <div style={{width: 132, height: 132, borderRadius: '50%', background: GOLD, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FB, fontSize: 64, color: '#0B0F19', boxShadow: '0 0 54px rgba(245,197,24,0.65)', border: '5px solid #0B0F19'}}>VS</div>
        </div>
        {p.centerStat && (
          <div style={{position: 'absolute', left: '50%', top: 640, transform: 'translateX(-50%)', textAlign: 'center', zIndex: 6}}>{p.centerStat}</div>
        )}
        <div style={{position: 'absolute', top: 776, left: '50%', transform: 'translateX(-50%)', zIndex: 7}}>
          <StampWord text={p.stamp} color={p.stampColor} start={stampAt} />
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ---------------- HOOK ---------------- */
const ScHook: React.FC = () => {
  const {t} = useT();
  const dur = SPAN[0][1] - SPAN[0][0];
  const priceTag = (amount: string, sub: string, color: string, left: boolean, start: number) => (
    <div style={{position: 'absolute', top: 300, [left ? 'left' : 'right']: 150, width: 560, textAlign: 'center', ...slideX(t, start, left ? -260 : 260)} as React.CSSProperties}>
      <div style={{background: PANEL, border: `4px solid ${color}`, borderRadius: 28, padding: '34px 20px', boxShadow: `0 20px 70px rgba(0,0,0,0.6), 0 0 46px ${color}44`}}>
        <div style={{fontFamily: FB, fontSize: 190, lineHeight: 0.95, color}}>{amount}</div>
        <div style={{fontFamily: FF, fontWeight: 900, fontSize: 34, letterSpacing: 4, color: INK}}>{sub}</div>
      </div>
    </div>
  );
  return (
    <AbsoluteFill>
      <ArenaBg v={0} dur={dur} />
      <Push dur={dur}>
        <div style={{position: 'absolute', top: 64, left: 0, right: 0, textAlign: 'center', zIndex: 5}}>
          <div style={rise(t, 0.1, 30)}><Chip color={GOLD}>META vs xAI — THE AI AGENT FIGHT</Chip></div>
          <div style={{fontFamily: FB, fontSize: 118, letterSpacing: 5, color: INK, lineHeight: 1.02, textShadow: '0 8px 40px rgba(0,0,0,0.75)', ...rise(t, 0.25, 44)}}>
            FREE AGENT <span style={{color: GOLD}}>vs</span> $30 AI TEAM
          </div>
        </div>
        {priceTag('$0', 'MUSE — FREE TO START', TEAL, true, 0.6)}
        {priceTag('$30', 'GROK BOT — PER MONTH', RED, false, 1.6)}
        <div style={{position: 'absolute', left: '50%', top: 520, transform: 'translate(-50%,-50%)', zIndex: 6, ...pop(t, 2.6)}}>
          <div style={{width: 150, height: 150, borderRadius: '50%', background: GOLD, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FB, fontSize: 74, color: '#0B0F19', boxShadow: '0 0 64px rgba(245,197,24,0.7)', border: '5px solid #0B0F19'}}>VS</div>
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 790, display: 'flex', justifyContent: 'center', gap: 22, zIndex: 6}}>
          <div style={pop(t, 4.2)}><Chip color={GOLD}>10 ROUNDS</Chip></div>
          <div style={pop(t, 5.4)}><Chip color={TEAL}>ONE WINNER</Chip></div>
          <div style={pop(t, 6.6)}><Chip color={RED}>NO FANBOY SCORING</Chip></div>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ---------------- MEET THE FIGHTERS ---------------- */
const ScMeet: React.FC = () => {
  const {t} = useT();
  const [g0, g1] = SPAN[1];
  const dur = g1 - g0;
  const at = (sent: number) => sentStart(sent) - g0;
  const fighter = (img: string, person: string, name: string, sub: string, color: string, left: boolean, start: number, chips: string[], chipStart: number) => (
    <div style={{position: 'absolute', top: 238, [left ? 'left' : 'right']: 96, width: 680, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20} as React.CSSProperties}>
      <div style={{display: 'flex', gap: 20, alignItems: 'flex-end'}}>
        <ImgCard src={img} label={name} color={color} w={430} h={360} start={start} from={left ? -240 : 240} />
        <div style={pop(t, start + 1.2)}>
          <ImgCard src={person} label={left ? 'ZUCKERBERG' : 'ELON MUSK'} color={GOLD} w={210} h={260} start={start + 1.2} from={left ? -120 : 120} />
        </div>
      </div>
      <div style={{fontFamily: FF, fontWeight: 900, fontSize: 32, letterSpacing: 3, color, ...rise(t, start + 0.5)}}>{sub}</div>
      <div style={{display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center', maxWidth: 680}}>
        {chips.map((c, i) => <div key={c} style={pop(t, chipStart + i * 1.5)}><Chip color={color}>{c}</Chip></div>)}
      </div>
    </div>
  );
  return (
    <AbsoluteFill>
      <ArenaBg v={1} dur={dur} />
      <Push dur={dur}>
        <RoundTitle kicker="MEET THE FIGHTERS" title="NOT THE SAME SPECIES" />
        {fighter('muse_agent.png', 'zuckerberg.png', 'MUSE', 'ONE PERSONAL AGENT', TEAL, true, 0.4,
          ['OWN CLOUD COMPUTER', 'MEMORY + GOALS', 'SCHEDULED TASKS', 'ASKS BEFORE SPENDING'], at(9))}
        {fighter('grok_bot.png', 'musk.png', 'GROK', 'A WHOLE AI STAFF', RED, false, at(10),
          ['CHAT + VOICE', 'IMAGE + VIDEO', 'CODING AGENT', 'GROK BOT TEAM'], at(11))}
        <div style={{position: 'absolute', left: '50%', top: 430, transform: 'translate(-50%,-50%)', zIndex: 6, ...pop(t, 0.9)}}>
          <div style={{width: 124, height: 124, borderRadius: '50%', background: GOLD, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FB, fontSize: 60, color: '#0B0F19', boxShadow: '0 0 54px rgba(245,197,24,0.65)', border: '5px solid #0B0F19'}}>VS</div>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ---------------- PRICE (custom ladder) ---------------- */
const ScPrice: React.FC = () => {
  const {t} = useT();
  const idx = 9;
  const [g0, g1] = SPAN[idx];
  const dur = g1 - g0;
  const stampAt = sentStart(SEC[idx][1]) - g0;
  const ladder = (title: string, color: string, left: boolean, rows: [number, string][], start: number) => (
    <div style={{position: 'absolute', top: 252, [left ? 'left' : 'right']: 120, width: 620} as React.CSSProperties}>
      <div style={{fontFamily: FB, fontSize: 58, letterSpacing: 4, color, textAlign: 'center', ...rise(t, start)}}>{title}</div>
      <div style={{display: 'flex', flexDirection: 'column', gap: 18, marginTop: 18}}>
        {rows.map(([amt, label], i) => (
          <div key={label} style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: PANEL, border: `3px solid ${i === 0 ? color : EDGE}`, borderRadius: 20, padding: '16px 30px', ...slideX(t, start + 0.5 + i * 1.6, left ? -200 : 200)}}>
            <NumCount to={amt} start={start + 0.5 + i * 1.6} dur={0.9} prefix="$" size={84} color={i === 0 ? color : INK} />
            <div style={{fontFamily: FF, fontWeight: 900, fontSize: 27, letterSpacing: 2, color: DIM, textAlign: 'right'}}>{label}</div>
          </div>
        ))}
      </div>
    </div>
  );
  return (
    <AbsoluteFill>
      <ArenaBg v={idx} dur={dur} />
      <Push dur={dur}>
        <RoundTitle kicker="ROUND 8" title="PRICE + FREE TIER" />
        {ladder('MUSE', TEAL, true, [[0, 'FREE — WEEKLY LIMIT'], [20, 'POWER / MONTH'], [100, 'MAXIMUM / MONTH']], 0.4)}
        {ladder('GROK', RED, false, [[0, 'FREE CHAT'], [8, 'PLUS / MONTH'], [30, 'PREMIUM — BOT + VIDEO']], 4.5)}
        <div style={{position: 'absolute', left: 250, top: 790, zIndex: 7}}>
          <StampWord text="MUSE — BY A MILE" color={TEAL} start={stampAt} size={72} />
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ---------------- VERDICT ---------------- */
const VERDICT_ROWS: [string, 'MUSE' | 'GROK' | 'DRAW'][] = [
  ['LIVE DATA', 'GROK'], ['IMAGE', 'DRAW'], ['VIDEO', 'GROK'], ['VOICE', 'DRAW'],
  ['CODING', 'GROK'], ['AGENT WORK', 'GROK'], ['INTEGRATIONS', 'MUSE'],
  ['PRICE', 'MUSE'], ['AVAILABILITY', 'GROK'], ['SAFETY + TRUST', 'MUSE'],
];
const ScVerdict: React.FC = () => {
  const {t} = useT();
  const idx = 12;
  const [g0, g1] = SPAN[idx];
  const dur = g1 - g0;
  const at = (sent: number) => sentStart(sent) - g0;
  return (
    <AbsoluteFill>
      <ArenaBg v={idx} dur={dur} />
      <Push dur={dur}>
        <RoundTitle kicker="THE VERDICT" title="FINAL SCORECARD" />
        <div style={{position: 'absolute', left: 120, top: 268, width: 760, display: 'flex', flexDirection: 'column', gap: 9}}>
          {VERDICT_ROWS.map(([name, win], i) => (
            <div key={name} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: PANEL, border: `2px solid ${EDGE}`, borderRadius: 14, padding: '9px 24px', ...slideX(t, 0.6 + i * 0.55, -180)}}>
              <span style={{fontFamily: FF, fontWeight: 800, fontSize: 26, letterSpacing: 2, color: INK}}>{i + 1}. {name}</span>
              <span style={{fontFamily: FB, fontSize: 34, letterSpacing: 3, color: win === 'MUSE' ? TEAL : win === 'GROK' ? RED : GOLD}}>{win}</span>
            </div>
          ))}
        </div>
        <div style={{position: 'absolute', right: 110, top: 268, width: 760, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26}}>
          <div style={{display: 'flex', gap: 44, alignItems: 'flex-end', ...pop(t, at(74) + 0.4)}}>
            <div style={{textAlign: 'center'}}>
              <div style={{fontFamily: FF, fontWeight: 900, fontSize: 26, letterSpacing: 3, color: TEAL}}>MUSE</div>
              <NumCount to={3} start={at(74) + 0.4} dur={1.2} size={170} color={TEAL} />
            </div>
            <div style={{fontFamily: FB, fontSize: 90, color: GOLD, paddingBottom: 18}}>—</div>
            <div style={{textAlign: 'center'}}>
              <div style={{fontFamily: FF, fontWeight: 900, fontSize: 26, letterSpacing: 3, color: RED}}>GROK</div>
              <NumCount to={5} start={at(74) + 0.4} dur={1.2} size={170} color={RED} />
            </div>
          </div>
          <div style={pop(t, at(75))}><Chip color={GOLD}>2 DRAWS — IMAGE + VOICE</Chip></div>
          <div style={{width: 700, background: PANEL, border: `3px solid ${RED}`, borderRadius: 22, padding: '22px 30px', textAlign: 'center', ...rise(t, at(77))}}>
            <div style={{fontFamily: FB, fontSize: 56, letterSpacing: 3, color: RED}}>POWER: GROK — $30</div>
            <div style={{fontFamily: FF, fontWeight: 700, fontSize: 26, color: DIM}}>strongest all-rounder today</div>
          </div>
          <div style={{width: 700, background: PANEL, border: `3px solid ${TEAL}`, borderRadius: 22, padding: '22px 30px', textAlign: 'center', ...rise(t, at(78))}}>
            <div style={{fontFamily: FB, fontSize: 56, letterSpacing: 3, color: TEAL}}>VALUE: MUSE — FREE</div>
            <div style={{fontFamily: FF, fontWeight: 700, fontSize: 26, color: DIM}}>best free personal agent, where available</div>
          </div>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ---------------- CLOSING ---------------- */
const ScClosing: React.FC = () => {
  const {t} = useT();
  const idx = 13;
  const [g0, g1] = SPAN[idx];
  const dur = g1 - g0;
  const subAt = sentStart(85) - g0;
  const cursorP = easeOutCubic(clamp01((t - (subAt + 0.6)) / 1.1));
  const cx = mix(1420, 1010, cursorP);
  const cy = mix(920, 782, cursorP);
  const clicked = t >= subAt + 1.75;
  return (
    <AbsoluteFill>
      <ArenaBg v={idx} dur={dur} />
      <Push dur={dur}>
        <div style={{position: 'absolute', top: 110, left: 0, right: 0, textAlign: 'center'}}>
          <div style={rise(t, 0.15, 30)}><Chip color={GOLD}>YOUR CALL</Chip></div>
          <div style={{fontFamily: FB, fontSize: 104, letterSpacing: 4, color: INK, lineHeight: 1.05, marginTop: 22, textShadow: '0 8px 40px rgba(0,0,0,0.75)', ...rise(t, 0.35, 44)}}>
            FREE AGENT <span style={{color: GOLD}}>or</span> $30 AI TEAM?
          </div>
          <div style={{fontFamily: FF, fontWeight: 800, fontSize: 36, color: DIM, marginTop: 18, ...rise(t, 1.2, 30)}}>
            Which one gets your money — and what job would you give it first?
          </div>
        </div>
        <div style={{position: 'absolute', left: 210, top: 448, ...slideX(t, 1.8, -220)}}>
          <ImgCard src="muse_agent.png" label="MUSE — $0" color={TEAL} w={520} h={262} start={1.8} from={-220} />
        </div>
        <div style={{position: 'absolute', right: 210, top: 448, ...slideX(t, 2.3, 220)}}>
          <ImgCard src="grok_bot.png" label="GROK — $30" color={RED} w={520} h={262} start={2.3} from={220} />
        </div>
        {/* subscribe button + cursor landing exactly on it */}
        <div style={{position: 'absolute', left: '50%', top: 742, transform: 'translateX(-50%)', zIndex: 8, ...pop(t, subAt)}}>
          <div style={{background: clicked ? '#1F9D63' : '#E62117', borderRadius: 999, padding: '22px 64px', fontFamily: FF, fontWeight: 900, fontSize: 40, letterSpacing: 3, color: '#FFFFFF', boxShadow: '0 16px 50px rgba(0,0,0,0.55)', transform: clicked ? 'scale(0.96)' : 'scale(1)'}}>
            {clicked ? 'SUBSCRIBED ✓' : 'SUBSCRIBE'}
          </div>
          <div style={{textAlign: 'center', fontFamily: FF, fontWeight: 900, fontSize: 26, letterSpacing: 4, color: GOLD, marginTop: 16}}>ON TOP DOCUMENTARY</div>
        </div>
        {t >= subAt + 0.6 && (
          <svg width={54} height={54} viewBox="0 0 24 24" style={{position: 'absolute', left: cx, top: cy, zIndex: 9, filter: 'drop-shadow(0 4px 10px rgba(0,0,0,0.6))'}}>
            <path d="M4 2 L20 12 L12.5 13.5 L16 21 L13 22.5 L9.5 15 L4 19 Z" fill="#FFFFFF" stroke="#0B0F19" strokeWidth="1.4" />
          </svg>
        )}
      </Push>
    </AbsoluteFill>
  );
};

/* ---------------- root ---------------- */
const ROUNDS: VersusProps[] = [
  {idx: 2, kicker: 'ROUND 1', title: 'LIVE DATA', leftImg: 'phone_agent.png', leftLabel: 'MUSE', rightImg: 'x_feed_phone.png', rightLabel: 'GROK',
   leftChips: ['WEB SEARCH', 'NO X FIREHOSE'], rightChips: ['X — REAL TIME', 'DEEPSEARCH', 'HEARS IT FIRST'],
   stamp: 'GROK', stampSide: 'right', stampColor: RED},
  {idx: 3, kicker: 'ROUND 2', title: 'IMAGE', leftImg: 'muse_agent.png', leftLabel: 'MUSE', rightImg: 'grok_bot.png', rightLabel: 'GROK',
   leftChips: ['GENERATE', 'EDIT'], rightChips: ['GENERATE', 'EDIT'],
   stamp: 'DRAW', stampSide: 'center', stampColor: GOLD},
  {idx: 4, kicker: 'ROUND 3', title: 'VIDEO', leftImg: 'muse_agent.png', leftLabel: 'MUSE VIDEO', rightImg: 'filmstrip.png', rightLabel: 'IMAGINE VIDEO',
   leftChips: ['PREVIEW ONLY', 'NO RELEASE DATE'], rightChips: ['NATIVE AUDIO', 'TEXT OR STILL'],
   stamp: 'GROK', stampSide: 'right', stampColor: RED, centerStat: <NumCount to={15} start={3} dur={1.1} suffix="s" size={110} color={GOLD} />},
  {idx: 5, kicker: 'ROUND 4', title: 'VOICE', leftImg: 'whatsapp_phone.png', leftLabel: 'MUSE', rightImg: 'grok_bot.png', rightLabel: 'GROK',
   leftChips: ['VOICE MODE', 'WHATSAPP + IG DMs'], rightChips: ['REAL-TIME VOICE', 'CAMERA MODE'],
   stamp: 'DRAW', stampSide: 'center', stampColor: GOLD},
  {idx: 6, kicker: 'ROUND 5', title: 'CODING', leftImg: 'muse_agent.png', leftLabel: 'MUSE', rightImg: 'terminal.png', rightLabel: 'GROK BUILD',
   leftChips: ['RUNS CODE', 'SEPARATE PRODUCT'], rightChips: ['BUILD + CURSOR', 'GROK 4.7 API'],
   stamp: 'GROK', stampSide: 'right', stampColor: RED, centerStat: <NumCount to={500} start={3} dur={1.2} suffix="K" size={110} color={GOLD} />},
  {idx: 7, kicker: 'ROUND 6 — MAIN EVENT', title: 'AGENT WORK', leftImg: 'phone_agent.png', leftLabel: 'MUSE', rightImg: 'bot_team.png', rightLabel: 'GROK BOT',
   leftChips: ['LONG-TERM MEMORY', 'GOALS + SCHEDULES', 'FREE TO START'], rightChips: ['NAMED BOT TEAM', 'HANDS OFF WORK', 'PAID ONLY'],
   stamp: 'GROK', stampSide: 'right', stampColor: RED},
  {idx: 8, kicker: 'ROUND 7', title: 'INTEGRATIONS', leftImg: 'phone_agent.png', leftLabel: 'MUSE', rightImg: 'bot_team.png', rightLabel: 'GROK BOT',
   leftChips: ['FACEBOOK + INSTAGRAM', 'GMAIL + CALENDAR', 'SHOPIFY + QUICKBOOKS'], rightChips: ['SLACK + TEAMS', 'GITHUB', 'SALESFORCE'],
   stamp: 'MUSE', stampSide: 'left', stampColor: TEAL},
  {idx: 10, kicker: 'ROUND 9', title: 'AVAILABILITY', leftImg: 'world_map.png', leftLabel: 'MUSE ROLLOUT', rightImg: 'grok_bot.png', rightLabel: 'GROK BOT',
   leftChips: ['US FIRST — SEP 2026', 'EUROPE — DECEMBER', 'INDIA + PAKISTAN WAITING'], rightChips: ['NO COUNTRY LIST', 'PLAN = ACCESS'],
   stamp: 'GROK', stampSide: 'right', stampColor: RED},
  {idx: 11, kicker: 'ROUND 10', title: 'SAFETY + TRUST', leftImg: 'shield.png', leftLabel: 'MUSE', rightImg: 'shield.png', rightLabel: 'GROK',
   leftChips: ['REUTERS — NOV 2026', 'ISOLATED INCIDENTS'], rightChips: ['2025 POSTS — APOLOGIZED', 'ALLEGATIONS — IN COURT'],
   stamp: 'MUSE', stampSide: 'left', stampColor: TEAL},
];

export const MuseVsGrokLong: React.FC = () => {
  const scenes: React.ReactNode[] = [
    <ScHook key="hook" />,
    <ScMeet key="meet" />,
    ...ROUNDS.slice(0, 7).map((r) => <VersusScene key={r.idx} {...r} />),
    <ScPrice key="price" />,
    ...ROUNDS.slice(7).map((r) => <VersusScene key={r.idx} {...r} />),
    <ScVerdict key="verdict" />,
    <ScClosing key="closing" />,
  ];
  return (
    <AbsoluteFill style={{background: '#05070F'}}>
      {scenes.map((node, i) => {
        const [a, b] = SPAN[i];
        const from = Math.max(0, Math.round(a * 60) - (i === 0 ? 0 : 6));
        const durF = Math.round(b * 60) - from + (i === scenes.length - 1 ? 0 : 6);
        return (
          <Sequence key={i} from={from} durationInFrames={durF}>
            {node}
          </Sequence>
        );
      })}
      <ScoreBug />
      <CaptionBar />
    </AbsoluteFill>
  );
};
export const TOTAL_FRAMES = Math.round((LAST_END + 0.3) * 60);
