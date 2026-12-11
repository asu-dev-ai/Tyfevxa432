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

/* Kodak Short — "Kodak Invented the Digital Camera — Then Went Bankrupt".
 * 9 scenes, 1080x1920, 60 fps, English VO ronan. Slot: 2026-12-12 7:00 PM PKT.
 * Motion graphics ADAPT the ypp-short / ftx-short reference compositions
 * (spring / pop / rise / slam entrances, Push slow push-in, Counter (rolling
 * digits), KineticType, ChartLine (dot rides the line tip), shared Stamp) with
 * Opus-motion PATTERNS adapted by hand (number-counter roll, live-chart decline,
 * card-fan deal stagger, stamp-slam) — same approach as the YAS Short.
 * Backgrounds are React code only, one environment per scene (GLOBAL_RULES §3).
 * Captions: 2–3 words at a time, current word in a white badge, key words
 * yellow. VO + SFX only, no music. Scene boundaries anchored to measured
 * VO sentence times (words.ts), so visuals follow the finished audio.
 * COMPOSITION ONLY — no SFX is hardcoded here; the SFX map (exact frame times
 * from real VO onsets) is a later step.
 * D28 LESSON (MrBeast film): captions live at the bottom; NO data line,
 * counter or label may sit in the caption zone — data lines stay at y <= 1560.
 * Images: 12 WebP subjects in public/kodak/, referenced via staticFile inside
 * animated 2.5D cards — never static stills. easyshare.webp shows the camera
 * from the rear (LCD + controls); used as-is on the shelf card, not re-generated.
 * sasson_lab.webp is portrait 1280x1920 and suits the tall S2 card. */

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
const LAST_END = WORDS.length ? WORDS[WORDS.length - 1].end : 70.4;

/* scene spans (global seconds) — set from measured sentence times.
 * words.ts splits the VO into 22 sentences; the 9 script sections group them:
 * S1=1, S2=2–3, S3=4–5, S4=6–8, S5=9–11, S6=12–13, S7=14–15, S8=16–18, S9=19–22. */
const SC = {
  s1: [sentStart(1), sentEnd(1)],
  s2: [sentStart(2), sentEnd(3)],
  s3: [sentStart(4), sentEnd(5)],
  s4: [sentStart(6), sentEnd(8)],
  s5: [sentStart(9), sentEnd(11)],
  s6: [sentStart(12), sentEnd(13)],
  s7: [sentStart(14), sentEnd(15)],
  s8: [sentStart(16), sentEnd(18)],
  s9: [sentStart(19), LAST_END + 0.28],
} as const;

/* ---- canonical SFX/visual sync windows (global seconds) ----
 * EXACT times from the SFX map — visuals MUST hit these so they match the
 * SFX stem. All verified against words.ts onsets. */
const SYNC = {
  count90: [13.38, 15.98] as const,
  count16B: [19.04, 20.81] as const,
  barRise: 36.41,
  badge1: 36.41,
  chartDown: 44.48,
  countDown: [44.48, 48.32] as const,
  chapter11: 52.0,
  dec1975: 11.11,
  spec8: 22.02,
  specMp: 23.16,
  spec23: 23.73,
  drawer: 26.57,
  lockIn: 27.46,
  pie: 28.96,
  coins: 29.44,
  sensorX: 32.4,
  trapAlert: 34.37,
  stampBB: 55.02,
  stampNokia: 58.6,
  stampKodak: 60.38,
  agla: 61.52,
  subscribe: 63.0,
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

/** Clean ❌ cross mark (GLOBAL FIXES rule 3: failure marks = ❌, never scratch lines).
 * Drawn with two rotated bars so it renders identically in headless Chrome. */
const CrossMark: React.FC<{size?: number; color?: string}> = ({size = 44, color = FX.red}) => (
  <div style={{position: 'relative', width: size, height: size, flexShrink: 0}}>
    <div style={{position: 'absolute', left: '50%', top: '50%', width: size, height: Math.max(6, size / 7), background: color, borderRadius: 4, transform: 'translate(-50%,-50%) rotate(45deg)', boxShadow: `0 0 12px ${color}`}} />
    <div style={{position: 'absolute', left: '50%', top: '50%', width: size, height: Math.max(6, size / 7), background: color, borderRadius: 4, transform: 'translate(-50%,-50%) rotate(-45deg)', boxShadow: `0 0 12px ${color}`}} />
  </div>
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

/* ---------------- captions — 2–3 words at a time ----------------
 * Current word in a WHITE badge, key words YELLOW. Compact centered pill
 * at the bottom (bottom: 64). Data lines never enter this zone. Keywords are
 * the per-scene lists from VISUAL_BRIEF.md, plus the spoken date word
 * 'nineteen', 'diya'/'band' (the burying verbs) and the S9 outro words. */
const KEYWORDS = new Set([
  'phone', 'camera', 'kodak', 'invented', 'buried', 'nineteen', 'seventy-five',
  'first', 'digital', 'ninety', 'percent', 'film', 'sixteen', 'billion', 'eight',
  'pounds', 'twenty-three', 'seconds', 'patent', 'locked', 'seventy', 'profits',
  'shop', 'number', 'one', 'two', 'thousand', 'five', 'best-selling',
  'profit', 'zero', 'seven', 'january', 'twelve', 'bankruptcy', 'finished',
  'blockbuster', 'netflix', 'nokia', 'smartphone', 'future', 'next', 'america',
  'revenue', 'dollars', 'subscribe', 'documentary', 'king',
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

/* ================= SCENE 01 | HOOK (sent 1) =================
 * Deep blue-black with concentric camera-lens rings slowly rotating (aperture
 * motif) + soft dot field. Phone camera card slides in tilted (2.5D); kinetic
 * hook line stamps in word by word; a red ❌ drops onto the Kodak chip at
 * "dafna diya"; "1975 → 2012" timeline chip at the bottom (y <= 1560). */
const Sc01: React.FC = () => {
  const {f, fps, t} = useT();
  const dafnaAt = Math.max(0, wordStart(1, 'buried') - SC.s1[0]);
  return (
    <AbsoluteFill style={{background: '#05070D', overflow: 'hidden'}}>
      <Push dur={SC.s1[1] - SC.s1[0]} amt={0.04}>
        <Dots />
        {/* rotating lens rings — dashed circles so the rotation reads */}
        <div style={{position: 'absolute', left: 20, top: 380, width: 1040, height: 1040, transform: `rotate(${t * 8}deg)`}}>
          <svg width={1040} height={1040} viewBox="0 0 1040 1040">
            <circle cx={520} cy={520} r={500} fill="none" stroke="rgba(53,196,232,0.28)" strokeWidth={3} strokeDasharray="4 22" />
            <circle cx={520} cy={520} r={420} fill="none" stroke="rgba(245,197,24,0.2)" strokeWidth={2} strokeDasharray="2 16" />
          </svg>
        </div>
        <div style={{position: 'absolute', left: 140, top: 500, width: 800, height: 800, transform: `rotate(${-t * 14}deg)`}}>
          <svg width={800} height={800} viewBox="0 0 800 800">
            <circle cx={400} cy={400} r={380} fill="none" stroke="rgba(53,196,232,0.35)" strokeWidth={4} strokeDasharray="30 26" />
          </svg>
        </div>
        {/* lens glint */}
        <div style={{position: 'absolute', left: '50%', top: 900, marginLeft: -300, width: 600, height: 600, background: 'radial-gradient(ellipse at center, rgba(53,196,232,0.22) 0%, transparent 65%)', opacity: 0.6 + 0.4 * Math.sin(t * 1.8)}} />
        <div style={{position: 'absolute', top: 210, width: '100%', textAlign: 'center', ...rise(f, fps, 0.05)}}>
          <Kicker color={FX.cyan}>THE CAMERA IN YOUR PHONE</Kicker>
        </div>
        {/* kinetic hook line — two lines so nothing touches the frame edge */}
        <div style={{position: 'absolute', top: 320, width: '100%', textAlign: 'center', padding: '0 36px', boxSizing: 'border-box'}}>
          <KineticType
            words={[
              {text: 'KODAK', color: '#FFFFFF'}, {text: 'INVENTED', color: FX.gold},
              {text: 'IT.', color: FX.gold},
            ]}
            startSec={0.3} staggerSec={0.16} risePx={36} fontSize={104} letterSpacing={2}
            style={{fontFamily: FB, lineHeight: 1.05}}
          />
        </div>
        <div style={{position: 'absolute', top: 450, width: '100%', textAlign: 'center', padding: '0 36px', boxSizing: 'border-box'}}>
          <KineticType
            words={[
              {text: 'THEN', color: '#FFFFFF'}, {text: 'BURIED', color: FX.redSoft},
              {text: 'IT.', color: FX.redSoft},
            ]}
            startSec={0.9} staggerSec={0.16} risePx={36} fontSize={104} letterSpacing={2}
            style={{fontFamily: FB, lineHeight: 1.05}}
          />
        </div>
        {/* phone camera card — slides in tilted (2.5D), lens glass catching light */}
        <div style={{position: 'absolute', left: 90, top: 660, transform: `translateX(${(1 - spring(f, fps, 0.15, 0.5)) * 120}px) rotate(-3deg)`, opacity: spring(f, fps, 0.15, 0.5)}}>
          <ImgCard src="kodak/phone_camera.webp" w={900} h={560} label="YOUR PHONE" sub="DIGITAL CAMERA · INSIDE" border={FX.cyan} shadow="0 30px 80px rgba(0,0,0,0.6), 0 0 44px rgba(53,196,232,0.25)" />
          <div style={{position: 'absolute', top: 0, right: 0, background: FX.gold, color: '#0B0F19', fontFamily: FF, fontWeight: 900, fontSize: 24, letterSpacing: 2, padding: '10px 20px', borderRadius: '0 22px 0 16px'}}>KODAK</div>
        </div>
        {/* Kodak chip + ❌ dropping on it at "dafna diya" */}
        <div style={{position: 'absolute', top: 1300, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22, ...pop(f, fps, 0.5)}}>
          <div style={{background: FX.gold, borderRadius: 14, padding: '16px 34px'}}>
            <span style={{fontFamily: FF, fontWeight: 900, fontSize: 36, letterSpacing: 3, color: '#0B0F19'}}>KODAK</span>
          </div>
          <div style={{...slamFlat(f, fps, dafnaAt)}}>
            <CrossMark size={64} />
          </div>
        </div>
        {/* mini-timeline chip */}
        <div style={{position: 'absolute', top: 1470, width: '100%', display: 'flex', justifyContent: 'center', ...rise(f, fps, 0.6, 30)}}>
          <Chip gold>1975 → 2012</Chip>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE 02 | THE SCENE, 1975 (sent 2) =================
 * Warm amber workshop — blueprint grid, circuit traces drawing themselves.
 * Sasson portrait card (tall, suits the 1280x1920 image) pops in; prototype
 * card flips in; "DEC 1975" date stamp lands. */
const Sc02: React.FC = () => {
  const {f, fps, t} = useT();
  const start = SC.s2[0];
  const flipAt = 0.5;
  const stampAt = Math.max(0, SYNC.dec1975 - start);
  const drawP = prog(t, 0.2, 1.6);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #2A1A08 0%, #1A1204 55%, #0D0902 100%)', overflow: 'hidden'}}>
      <Push dur={SC.s2[1] - SC.s2[0]} amt={0.04}>
        <Dots />
        {/* blueprint grid */}
        <div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, transparent 0px, transparent 63px, rgba(245,197,24,0.07) 63px, rgba(245,197,24,0.07) 64px), repeating-linear-gradient(90deg, transparent 0px, transparent 63px, rgba(245,197,24,0.07) 63px, rgba(245,197,24,0.07) 64px)'}} />
        {/* circuit traces drawing themselves */}
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, opacity: 0.55}}>
          <path d="M70 1150 H 1010 V 1560" fill="none" stroke={FX.gold} strokeWidth={3} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - drawP} />
          <path d="M1010 300 H 540 V 620" fill="none" stroke={FX.cyan} strokeWidth={3} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog(t, 0.5, 1.6)} />
          <circle cx={70} cy={1150} r={8} fill={FX.gold} opacity={drawP} />
          <circle cx={540} cy={620} r={8} fill={FX.cyan} opacity={prog(t, 0.5, 1.6)} />
        </svg>
        <Orb size={640} color="rgba(240,161,60,0.4)" drift={{x: 30, y: 20, durSec: 9}} style={{top: -180, right: -160}} opacity={0.22} />
        <div style={{position: 'absolute', top: 210, width: '100%', textAlign: 'center', ...rise(f, fps, 0.1)}}>
          <Kicker color={FX.gold}>DECEMBER 1975 · KODAK LAB</Kicker>
        </div>
        {/* Sasson portrait card — tall card for the portrait image */}
        <div style={{position: 'absolute', left: 70, top: 340, ...pop(f, fps, 0.15)}}>
          <ImgCard src="kodak/sasson_lab.webp" w={440} h={700} label="STEVEN SASSON" border={FX.gold} shadow="0 30px 80px rgba(0,0,0,0.6), 0 0 40px rgba(245,197,24,0.25)" imgStyle={{objectPosition: 'center 20%'}} />
        </div>
        {/* prototype card — flips in */}
        <div style={{position: 'absolute', left: 540, top: 340, transform: `perspective(900px) rotateY(${(1 - spring(f, fps, flipAt, 0.5)) * 70}deg)`, opacity: spring(f, fps, flipAt, 0.5)}}>
          <ImgCard src="kodak/prototype_1975.webp" w={470} h={330} label="FIRST DIGITAL CAMERA" border={FX.cyan} />
        </div>
        {/* date stamp */}
        <div style={{position: 'absolute', left: 540, top: 1010, width: 470, display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, stampAt)}}>
          <Stamp color={FX.gold} size={58}>DEC 1975</Stamp>
        </div>
        {/* prototype detail chips */}
        <div style={{position: 'absolute', left: 540, top: 720, width: 470, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20}}>
          <div style={{...pop(f, fps, flipAt + 0.25)}}><Chip>SUPER 8 LENS</Chip></div>
          <div style={{...pop(f, fps, flipAt + 0.45)}}><Chip>CASSETTE TAPE</Chip></div>
          <div style={{...pop(f, fps, flipAt + 0.65)}}><Chip>0.01 MEGAPIXEL</Chip></div>
        </div>
        <div style={{position: 'absolute', top: 1420, width: '100%', textAlign: 'center', ...rise(f, fps, 1.2, 30)}}>
          <Label color={FX.ink} size={28}>WORLD'S FIRST SELF-CONTAINED DIGITAL CAMERA</Label>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE 03 | THE EMPIRE (sent 3) =================
 * Kodak gold — warm gradient, film-strip sprocket pattern scrolling upward,
 * Rochester skyline silhouette at the base. Two era cards slide in; two
 * brisk counters (0 → 90%, $0 → $16B) land on the spoken numbers; film roll
 * strip glides across the frame. */
const Sc03: React.FC = () => {
  const {f, fps, t} = useT();
  const start = SC.s3[0];
  /* canonical counter windows (global -> local): 90% rolls 15.19→18.54, $16B 20.07→23.75 */
  const count90At = SYNC.count90[0] - start;
  const count90Dur = SYNC.count90[1] - SYNC.count90[0];
  const count16At = SYNC.count16B[0] - start;
  const count16Dur = SYNC.count16B[1] - SYNC.count16B[0];
  const stripY = (t * 60) % 96;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #3A2A05 0%, #241A04 55%, #0D0902 100%)', overflow: 'hidden'}}>
      <Push dur={SC.s3[1] - SC.s3[0]} amt={0.04}>
        <Dots />
        {/* scrolling sprocket strips at both edges */}
        <div style={{position: 'absolute', left: 0, top: -96, bottom: 0, width: 56, background: 'repeating-linear-gradient(0deg, transparent 0px, transparent 40px, rgba(245,197,24,0.3) 40px, rgba(245,197,24,0.3) 56px, transparent 56px, transparent 96px)', transform: `translateY(${stripY}px)`}} />
        <div style={{position: 'absolute', right: 0, top: -96, bottom: 0, width: 56, background: 'repeating-linear-gradient(0deg, transparent 0px, transparent 40px, rgba(245,197,24,0.3) 40px, rgba(245,197,24,0.3) 56px, transparent 56px, transparent 96px)', transform: `translateY(${stripY}px)`}} />
        {/* Rochester skyline silhouette at the base */}
        <svg width={1080} height={300} viewBox="0 0 1080 300" style={{position: 'absolute', left: 0, bottom: 0, opacity: 0.85}}>
          <rect x={0} y={180} width={120} height={120} fill="#0A0703" />
          <rect x={130} y={120} width={90} height={180} fill="#0A0703" />
          <rect x={230} y={200} width={140} height={100} fill="#0A0703" />
          <rect x={380} y={90} width={80} height={210} fill="#0A0703" />
          <rect x={470} y={160} width={110} height={140} fill="#0A0703" />
          <rect x={590} y={60} width={100} height={240} fill="#0A0703" />
          <rect x={700} y={140} width={90} height={160} fill="#0A0703" />
          <rect x={800} y={100} width={130} height={200} fill="#0A0703" />
          <rect x={940} y={190} width={140} height={110} fill="#0A0703" />
        </svg>
        <div style={{position: 'absolute', top: 210, width: '100%', textAlign: 'center', ...rise(f, fps, 0.05)}}>
          <Kicker color={FX.gold}>THE EMPIRE AT ITS PEAK</Kicker>
        </div>
        {/* 90% counter — brisk, lands exactly 90 */}
        <div style={{position: 'absolute', top: 330, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', ...pop(f, fps, 0.1)}}>
          <span style={{fontFamily: FB, fontSize: 190, color: FX.gold, lineHeight: 1, fontVariantNumeric: 'tabular-nums'}}>
            <Counter bare to={90} startSec={count90At} durSec={count90Dur} format={(v) => fmtInt(v)} suffix="%" />
          </span>
          <span style={{marginTop: 10}}><Chip gold>OF AMERICA'S FILM — 1976</Chip></span>
        </div>
        {/* $16B counter — brisk, lands exactly 16 */}
        <div style={{position: 'absolute', top: 700, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', ...pop(f, fps, 0.25)}}>
          <span style={{fontFamily: FB, fontSize: 140, color: '#FFFFFF', lineHeight: 1, fontVariantNumeric: 'tabular-nums'}}>
            <Counter bare to={16} startSec={count16At} durSec={count16Dur} format={(v) => fmtInt(v)} prefix="$" suffix="B" />
          </span>
          <span style={{marginTop: 8}}><Chip>REVENUE — 1996</Chip></span>
        </div>
        {/* era cards slide in one by one */}
        <div style={{position: 'absolute', left: 70, top: 990, transform: `translateX(${(1 - spring(f, fps, 0.15, 0.5)) * -90}px)`, opacity: spring(f, fps, 0.15, 0.5)}}>
          <ImgCard src="kodak/kodak_box_1888.webp" w={460} h={280} label="1888" sub="$25 · 100 SHOTS" border={FX.gold} />
        </div>
        <div style={{position: 'absolute', left: 550, top: 990, transform: `translateX(${(1 - spring(f, fps, 0.3, 0.5)) * 90}px)`, opacity: spring(f, fps, 0.3, 0.5)}}>
          <ImgCard src="kodak/brownie_1900.webp" w={460} h={280} label="BROWNIE 1900" sub="$1" border={FX.gold} />
        </div>
        {/* film roll strip gliding across */}
        <div style={{position: 'absolute', left: 90, top: 1290, width: 900, height: 190, borderRadius: 16, overflow: 'hidden', border: `3px solid ${FX.gold}`, opacity: spring(f, fps, 0.45, 0.5)}}>
          <Img src={staticFile('kodak/film_roll.webp')} alt="" style={{display: 'block', width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 30%'}} />
          <div style={{position: 'absolute', left: 0, bottom: 0, background: 'rgba(5,8,15,0.88)', padding: '10px 22px', borderRadius: '0 14px 0 0'}}>
            <span style={{fontFamily: FF, fontWeight: 900, fontSize: 26, letterSpacing: 3, color: FX.gold}}>KODAK FILM</span>
            <span style={{fontFamily: FF, fontWeight: 800, fontSize: 22, letterSpacing: 2, color: FX.dim, marginLeft: 14}}>THE GOLD MINE</span>
          </div>
        </div>
        <div style={{position: 'absolute', top: 1500, width: '100%', display: 'flex', justifyContent: 'center', ...rise(f, fps, 0.6, 30)}}>
          <Chip gold>145,000 EMPLOYEES</Chip>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE 04 | THE INVENTION (sent 4) =================
 * Steel blue-grey technical blueprint — schematic lines, cassette-tape reels
 * turning slowly. Prototype large in centre; spec values pop in one by one;
 * a drawer graphic slides shut over the prototype at "almari mein band". */
const Sc04: React.FC = () => {
  const {f, fps, t} = useT();
  const start = SC.s4[0];
  /* canonical spec/drawer windows (global -> local) */
  const spec8At = 0.35;
  const specMpAt = 0.6;
  const spec23At = 0.85;
  const patentAt = 1.1;
  const drawerAt = SYNC.drawer - start;
  const drawerP = easeOutCubic(clamp01((t - drawerAt) / 0.5));
  const drawP = prog(t, 0.2, 1.4);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #10161F 0%, #1A2433 55%, #0A0E14 100%)', overflow: 'hidden'}}>
      <Push dur={SC.s4[1] - SC.s4[0]} amt={0.04}>
        <Dots />
        {/* schematic lines */}
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, opacity: 0.5}}>
          <path d="M70 330 H 1010" fill="none" stroke="rgba(53,196,232,0.4)" strokeWidth={2} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - drawP} />
          <path d="M70 1240 H 1010" fill="none" stroke="rgba(53,196,232,0.4)" strokeWidth={2} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog(t, 0.4, 1.4)} />
          <circle cx={90} cy={330} r={7} fill={FX.cyan} opacity={drawP} />
          <circle cx={990} cy={1240} r={7} fill={FX.cyan} opacity={prog(t, 0.4, 1.4)} />
        </svg>
        {/* cassette-tape reels turning slowly, top corners */}
        <div style={{position: 'absolute', left: 60, top: 240, width: 90, height: 90, transform: `rotate(${t * 40}deg)`}}>
          <svg width={90} height={90} viewBox="0 0 90 90">
            <circle cx={45} cy={45} r={42} fill="none" stroke="rgba(53,196,232,0.5)" strokeWidth={3} />
            {[0, 60, 120, 180, 240, 300].map((a) => (
              <line key={a} x1={45} y1={45} x2={45 + 38 * Math.cos((a * Math.PI) / 180)} y2={45 + 38 * Math.sin((a * Math.PI) / 180)} stroke="rgba(53,196,232,0.5)" strokeWidth={4} />
            ))}
          </svg>
        </div>
        <div style={{position: 'absolute', right: 60, top: 240, width: 90, height: 90, transform: `rotate(${-t * 40}deg)`}}>
          <svg width={90} height={90} viewBox="0 0 90 90">
            <circle cx={45} cy={45} r={42} fill="none" stroke="rgba(53,196,232,0.5)" strokeWidth={3} />
            {[0, 60, 120, 180, 240, 300].map((a) => (
              <line key={a} x1={45} y1={45} x2={45 + 38 * Math.cos((a * Math.PI) / 180)} y2={45 + 38 * Math.sin((a * Math.PI) / 180)} stroke="rgba(53,196,232,0.5)" strokeWidth={4} />
            ))}
          </svg>
        </div>
        <div style={{position: 'absolute', top: 210, width: '100%', textAlign: 'center', ...rise(f, fps, 0.05)}}>
          <Kicker color={FX.cyan}>THE MACHINE ITSELF</Kicker>
        </div>
        {/* prototype card + drawer that slides shut over it */}
        <div style={{position: 'absolute', left: 90, top: 330, width: 900, height: 580, borderRadius: 22, overflow: 'hidden', border: `3px solid ${FX.cyan}`, boxShadow: '0 30px 80px rgba(0,0,0,0.6)', ...pop(f, fps, 0.1)}}>
          <Img src={staticFile('kodak/prototype_1975.webp')} alt="" style={{display: 'block', width: '100%', height: 496, objectFit: 'cover'}} />
          <div style={{height: 84, padding: '16px 22px', boxSizing: 'border-box', background: '#0B0F19', display: 'flex', alignItems: 'baseline', gap: 12}}>
            <span style={{fontFamily: FF, fontWeight: 900, fontSize: 30, letterSpacing: 2, color: FX.ink}}>1975 PROTOTYPE</span>
            <span style={{fontFamily: FF, fontWeight: 800, fontSize: 24, letterSpacing: 2, color: FX.dim}}>SUPER 8 LENS · 16 BATTERIES</span>
          </div>
          {/* drawer panel — slides down over the prototype at "almari mein band" */}
          <div style={{position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', background: 'linear-gradient(180deg, #1E222B 0%, #14161C 100%)', borderBottom: `6px solid ${FX.gold}`, transform: `translateY(${(1 - drawerP) * -580}px)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14}}>
            <span style={{fontFamily: FB, fontSize: 84, color: FX.redSoft, letterSpacing: 3, lineHeight: 1}}>LOCKED IN A CUPBOARD</span>
            <span style={{fontFamily: FF, fontWeight: 800, fontSize: 28, letterSpacing: 4, color: FX.dim}}>LOCKED · SHELVED</span>
            <div style={{width: 120, height: 14, borderRadius: 7, background: FX.gold, marginTop: 10}} />
          </div>
        </div>
        {/* spec values pop in one by one */}
        <div style={{position: 'absolute', top: 980, width: '100%', display: 'flex', justifyContent: 'center', gap: 26}}>
          <div style={{...pop(f, fps, spec8At)}}>
            <div style={{background: FX.panel, border: `3px solid ${FX.cyan}`, borderRadius: 18, padding: '20px 30px', textAlign: 'center'}}>
              <div style={{fontFamily: FB, fontSize: 64, color: FX.cyan, lineHeight: 1}}>8 LB</div>
              <div style={{fontFamily: FF, fontWeight: 800, fontSize: 22, letterSpacing: 2, color: FX.dim, marginTop: 4}}>WEIGHT</div>
            </div>
          </div>
          <div style={{...pop(f, fps, specMpAt)}}>
            <div style={{background: FX.panel, border: `3px solid ${FX.gold}`, borderRadius: 18, padding: '20px 30px', textAlign: 'center'}}>
              <div style={{fontFamily: FB, fontSize: 64, color: FX.gold, lineHeight: 1}}>0.01 MP</div>
              <div style={{fontFamily: FF, fontWeight: 800, fontSize: 22, letterSpacing: 2, color: FX.dim, marginTop: 4}}>RESOLUTION</div>
            </div>
          </div>
          <div style={{...pop(f, fps, spec23At)}}>
            <div style={{background: FX.panel, border: `3px solid ${FX.money}`, borderRadius: 18, padding: '20px 30px', textAlign: 'center'}}>
              <div style={{fontFamily: FB, fontSize: 64, color: FX.money, lineHeight: 1}}>23 SEC</div>
              <div style={{fontFamily: FF, fontWeight: 800, fontSize: 22, letterSpacing: 2, color: FX.dim, marginTop: 4}}>PER PHOTO</div>
            </div>
          </div>
        </div>
        <div style={{position: 'absolute', top: 1180, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, patentAt)}}>
          <Chip gold>PATENT 1978</Chip>
        </div>
        <div style={{position: 'absolute', top: 1420, width: '100%', textAlign: 'center', ...rise(f, fps, 0.8, 30)}}>
          <Label color={FX.ink} size={28}>PATENTED — THEN LOCKED AWAY</Label>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE 05 | THE TRAP (sent 5) =================
 * Split red-vs-gold — left: film roll pouring gold (money flow); right: a
 * digital sensor with a red ❌. Pie chart (70% film / 30% rest) draws once;
 * gold-coin flow pulses on the film side. */
const Sc05: React.FC = () => {
  const {f, fps, t} = useT();
  const start = SC.s5[0];
  /* canonical S5 windows (global -> local): pie on "Film", coins on "seventy",
   * ❌ on "Digital", trap alert on "dukaan" */
  const pieAt = SYNC.pie - start;
  const coinsAt = SYNC.coins - start;
  const crossAt = SYNC.sensorX - start;
  const trapAt = SYNC.trapAlert - start;
  const pieP = prog(t, pieAt, 1.4);
  const CIRC = 2 * Math.PI * 130;
  const coins = [0, 1, 2, 3, 4].map((i) => ({
    x: 130 + ((i * 97) % 320),
    y: 380 + (((t * 130 + i * 110) % 330)),
    s: 16 + (i % 2) * 6,
    o: 0.5 + 0.5 * Math.sin(t * 3 + i * 1.3),
  }));
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {/* split background: gold left, dark red right */}
      <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 540, background: 'linear-gradient(180deg, #4A3205 0%, #2A1A04 55%, #120B02 100%)'}} />
      <div style={{position: 'absolute', right: 0, top: 0, bottom: 0, width: 540, background: 'linear-gradient(180deg, #2A0A0C 0%, #1A0608 55%, #0A0505 100%)'}} />
      <Push dur={SC.s5[1] - SC.s5[0]} amt={0.03}>
        <Dots />
        {/* dividing beam, pulsing */}
        <div style={{position: 'absolute', left: '50%', top: 0, bottom: 0, width: 6, marginLeft: -3, background: 'linear-gradient(180deg, #F5C518, #fff, #E5484D)', opacity: 0.45 + 0.35 * (0.5 + 0.5 * Math.sin(t * 3)), boxShadow: '0 0 26px rgba(245,197,24,0.5)'}} />
        <div style={{position: 'absolute', top: 210, width: '100%', textAlign: 'center', ...rise(f, fps, 0.05)}}>
          <Kicker color={FX.red}>THE PROFIT TRAP</Kicker>
        </div>
        {/* film roll card (left) with gold-coin flow */}
        <div style={{position: 'absolute', left: 70, top: 330, ...pop(f, fps, 0.15)}}>
          <ImgCard src="kodak/film_roll.webp" w={440} h={380} label="FILM" sub="GOLD MINE" border={FX.gold} />
          {coins.map((c, i) => (
            <div key={i} style={{position: 'absolute', left: c.x, top: c.y - 330, width: c.s, height: c.s, borderRadius: '50%', background: FX.gold, opacity: c.o * clamp01((t - coinsAt) / 0.3), boxShadow: '0 0 14px rgba(245,197,24,0.8)'}} />
          ))}
        </div>
        {/* digital sensor card (right) with ❌ at "dukaan band karna" */}
        <div style={{position: 'absolute', left: 570, top: 330, ...pop(f, fps, 0.4)}}>
          <ImgCard src="kodak/digital_sensor.webp" w={440} h={380} label="DIGITAL" sub="THE FUTURE" border={FX.red} />
          <div style={{position: 'absolute', left: '50%', top: '38%', marginLeft: -40, ...slamFlat(f, fps, crossAt)}}>
            <CrossMark size={80} />
          </div>
        </div>
        {/* pie chart — 70% film draws once */}
        <div style={{position: 'absolute', left: 380, top: 770, width: 320, height: 320, opacity: spring(f, fps, pieAt, 0.4)}}>
          <svg width={320} height={320} viewBox="0 0 320 320">
            <circle cx={160} cy={160} r={130} fill="none" stroke="#3A3F4A" strokeWidth={36} />
            <circle cx={160} cy={160} r={130} fill="none" stroke={FX.gold} strokeWidth={36} strokeDasharray={`${CIRC * 0.7 * pieP} ${CIRC}`} transform="rotate(-90 160 160)" strokeLinecap="butt" />
            <text x={160} y={152} textAnchor="middle" fontFamily={FB} fontSize={72} fill={FX.gold}>70%</text>
            <text x={160} y={196} textAnchor="middle" fontFamily={FF} fontWeight={800} fontSize={24} letterSpacing={3} fill={FX.ink}>FILM</text>
          </svg>
        </div>
        <div style={{position: 'absolute', top: 1130, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, pieAt + 0.5)}}>
          <Chip gold>FILM = 70% OF PROFITS</Chip>
        </div>
        {/* 1981 study chip (verified fact, not spoken) */}
        <div style={{position: 'absolute', left: 70, top: 1240, width: 940, background: 'rgba(5,8,15,0.88)', border: `2px solid ${t >= trapAt ? FX.red : FX.gold}`, borderRadius: 18, padding: '18px 26px', textAlign: 'center', boxShadow: t >= trapAt ? '0 0 34px rgba(229,72,77,0.45)' : 'none', ...rise(f, fps, pieAt + 0.9, 30)}}>
          <span style={{fontFamily: FF, fontWeight: 800, fontSize: 25, lineHeight: 1.4, letterSpacing: 1, color: FX.ink}}>1981: KODAK'S OWN STUDY SAID DIGITAL WOULD WIN — 10 YEARS TO PREPARE</span>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE 06 | THE TWIST (sent 6) =================
 * Bright retail blue — store-shelf rows, a "#1" badge pulsing gold. EasyShare
 * camera (rear view, as-is) on a shelf card; sales bar rises once, then
 * flattens; a "0% MARGIN" ghost stamp fades in over the badge. */
const Sc06: React.FC = () => {
  const {f, fps, t} = useT();
  const start = SC.s6[0];
  /* canonical: #1 badge stamps + bar rises at 39.25 (on "number") */
  const badgeAt = SYNC.badge1 - start;
  const barAt = SYNC.barRise - start;
  const ghostAt = Math.max(0, wordStart(13, 'best-selling') - start);
  const barP = prog(t, barAt, 1.4);
  const badgePulse = 1 + 0.06 * Math.sin(t * 3.2);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #0A2A5E 0%, #0E3A7A 55%, #081A3A 100%)', overflow: 'hidden'}}>
      <Push dur={SC.s6[1] - SC.s6[0]} amt={0.04}>
        <Dots />
        {/* store-shelf rows */}
        <div style={{position: 'absolute', left: 60, top: 900, width: 960, height: 16, borderRadius: 8, background: '#1B4A8A', boxShadow: '0 8px 24px rgba(0,0,0,0.4)'}} />
        <div style={{position: 'absolute', left: 60, top: 1150, width: 960, height: 16, borderRadius: 8, background: '#1B4A8A', boxShadow: '0 8px 24px rgba(0,0,0,0.4)'}} />
        {/* small products on the shelves, gently bobbing */}
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{position: 'absolute', left: 120 + i * 220, top: 836 + Math.sin(t * 1.5 + i) * 4, width: 90, height: 64, borderRadius: 10, background: i % 2 ? FX.gold : '#2E6DB4', opacity: 0.85}} />
        ))}
        <div style={{position: 'absolute', top: 210, width: '100%', textAlign: 'center', ...rise(f, fps, 0.05)}}>
          <Kicker color={FX.gold}>NUMBER ONE — BUT HOLLOW</Kicker>
        </div>
        {/* EasyShare shelf card — rear view (LCD + controls) used as-is */}
        <div style={{position: 'absolute', left: 90, top: 330, transform: `translateX(${(1 - spring(f, fps, 0.15, 0.5)) * -100}px)`, opacity: spring(f, fps, 0.15, 0.5)}}>
          <ImgCard src="kodak/easyshare.webp" w={900} h={520} label="KODAK EASYSHARE" sub="ON THE SHELF · 2005" border={FX.gold} shadow="0 30px 80px rgba(0,0,0,0.6), 0 0 44px rgba(245,197,24,0.25)" imgStyle={{objectPosition: 'center 30%'}} />
        </div>
        {/* #1 badge stamping onto the shelf card's corner */}
        <div style={{position: 'absolute', left: 800, top: 300, width: 200, height: 200, borderRadius: '50%', background: FX.gold, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 ${36 + 24 * Math.abs(Math.sin(t * 3.2))}px rgba(245,197,24,0.55)`, transform: `rotate(-8deg) scale(${badgePulse})`, ...slamFlat(f, fps, badgeAt)}}>
          <span style={{fontFamily: FB, fontSize: 120, color: '#0B0F19', lineHeight: 1}}>#1</span>
        </div>
        {/* sales bar — rises once, then flattens */}
        <div style={{position: 'absolute', left: 90, top: 980, width: 900, height: 90, background: 'rgba(5,8,15,0.7)', border: `2px solid ${FX.panelEdge}`, borderRadius: 16, overflow: 'hidden'}}>
          <div style={{width: `${barP * 100}%`, height: '100%', background: `linear-gradient(90deg, ${FX.gold}, ${FX.money})`}} />
        </div>
        <div style={{position: 'absolute', top: 1110, width: '100%', display: 'flex', justifyContent: 'center', gap: 24}}>
          <div style={{...pop(f, fps, barAt + 0.3)}}><Chip gold>$5.7B SALES</Chip></div>
          <div style={{...pop(f, fps, barAt + 0.55)}}><Chip>#1 US DIGITAL CAMERA SALES — 2005</Chip></div>
        </div>
        {/* ghost stamp — the victory is hollow */}
        <div style={{position: 'absolute', top: 1260, width: '100%', display: 'flex', justifyContent: 'center', opacity: 0.45 * clamp01((t - ghostAt) / 0.6)}}>
          <div style={{transform: 'rotate(-8deg)'}}>
            <Stamp color={FX.red} size={56}>0% MARGIN</Stamp>
          </div>
        </div>
        <div style={{position: 'absolute', top: 1440, width: '100%', textAlign: 'center', ...rise(f, fps, 2.6, 30)}}>
          <Label color={FX.dim} size={26}>BEST-SELLING — STILL NO PROFIT</Label>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE 07 | THE SLIDE (sent 14–15) =================
 * Dark red falling — descending chart grid. ChartLine draws down 27% → 15% →
 * 7% with the dot riding EXACTLY on the line tip (same progress parameter);
 * counter counts down 27 → 7 over the canonical window 47.88 → 51.16; the 7%
 * point is circled in red once the draw completes. */
const Sc07: React.FC = () => {
  const {f, fps, t} = useT();
  const start = SC.s7[0];
  const chartAt = SYNC.chartDown - start;
  const countAt = SYNC.countDown[0] - start;
  const countDur = SYNC.countDown[1] - SYNC.countDown[0];
  const drawDur = 2.8;
  const zeroAt = Math.max(0, wordStart(14, 'zero') - start);
  const ringOn = t > chartAt + drawDur;
  const ringPulse = 1 + 0.12 * Math.sin(t * 4);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #1A0608 0%, #2A0A0C 55%, #0A0505 100%)', overflow: 'hidden'}}>
      <Push dur={SC.s7[1] - SC.s7[0]} amt={0.03}>
        <Dots />
        {/* descending grid */}
        <div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, transparent 0px, transparent 95px, rgba(229,72,77,0.08) 95px, rgba(229,72,77,0.08) 96px), repeating-linear-gradient(90deg, transparent 0px, transparent 119px, rgba(229,72,77,0.08) 119px, rgba(229,72,77,0.08) 120px)'}} />
        <div style={{position: 'absolute', top: 210, width: '100%', textAlign: 'center', ...rise(f, fps, 0.05)}}>
          <Kicker color={FX.red}>THE SLIDE</Kicker>
        </div>
        <div style={{position: 'absolute', top: 282, width: '100%', textAlign: 'center', ...pop(f, fps, zeroAt)}}>
          <span style={{fontFamily: FF, fontWeight: 900, fontSize: 34, letterSpacing: 3, color: FX.redSoft}}>BUT THE PROFIT: ZERO</span>
        </div>
        {/* falling chart panel */}
        <div style={{position: 'absolute', left: 90, top: 360, width: 900, height: 530, background: 'rgba(5,8,15,0.85)', border: `3px solid ${FX.red}`, borderRadius: 22, overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,0.6)'}}>
          {/* gridlines at the three data heights */}
          {[110, 280, 440].map((y) => (
            <div key={y} style={{position: 'absolute', left: 0, right: 0, top: y, height: 2, background: 'rgba(229,72,77,0.18)'}} />
          ))}
          <span style={{position: 'absolute', left: 16, top: 78, fontFamily: FF, fontWeight: 800, fontSize: 24, color: FX.dim}}>27%</span>
          <span style={{position: 'absolute', left: 16, top: 248, fontFamily: FF, fontWeight: 800, fontSize: 24, color: FX.dim}}>15%</span>
          <span style={{position: 'absolute', left: 16, top: 408, fontFamily: FF, fontWeight: 800, fontSize: 24, color: FX.dim}}>7%</span>
          <span style={{position: 'absolute', left: 60, bottom: 10, fontFamily: FF, fontWeight: 800, fontSize: 24, color: FX.dim}}>1999</span>
          <span style={{position: 'absolute', left: 420, bottom: 10, fontFamily: FF, fontWeight: 800, fontSize: 24, color: FX.dim}}>2003</span>
          <span style={{position: 'absolute', right: 24, bottom: 10, fontFamily: FF, fontWeight: 800, fontSize: 24, color: FX.dim}}>2010</span>
          <ChartLine d="M60 110 L450 280 L840 440" width={900} height={530} drawStartSec={chartAt} drawDurSec={drawDur} stroke={FX.red} strokeWidth={11} dotColor={FX.gold} dotRadius={16} dotPulse style={{position: 'absolute', left: 0, top: 0}} />
        </div>
        {/* red circle pulsing on the 7% end point once the draw completes */}
        <div style={{position: 'absolute', left: 885, top: 755, width: 90, height: 90, borderRadius: '50%', border: `6px solid ${FX.red}`, opacity: ringOn ? 0.9 : 0, transform: `scale(${ringPulse})`, boxShadow: '0 0 24px rgba(229,72,77,0.6)'}} />
        {/* chart labels chip */}
        <div style={{position: 'absolute', top: 930, width: '100%', display: 'flex', justifyContent: 'center', ...rise(f, fps, 0.5, 30)}}>
          <Chip red>1999: 27% · 2003: 15% · 2010: 7%</Chip>
        </div>
        {/* 27 → 7 counter — canonical window 47.88 → 51.16, brisk */}
        <div style={{position: 'absolute', top: 1030, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', ...pop(f, fps, 0.3)}}>
          <span style={{fontFamily: FB, fontSize: 170, color: FX.redSoft, lineHeight: 1, fontVariantNumeric: 'tabular-nums'}}>
            <Counter bare from={27} to={7} startSec={countAt} durSec={countDur} format={(v) => fmtInt(v)} suffix="%" />
          </span>
          <span style={{marginTop: 8}}><Chip red>US DIGITAL CAMERA SHARE</Chip></span>
        </div>
        <div style={{position: 'absolute', top: 1420, width: '100%', display: 'flex', justifyContent: 'center', ...rise(f, fps, 0.7, 30)}}>
          <Chip>2005: #1 → 2010: 7TH PLACE</Chip>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE 08 | THE FALL (sent 16–18) =================
 * Charcoal black with courthouse-column silhouettes and a cold grey vignette.
 * Bankruptcy document drops in; the shared Stamp slams "CHAPTER 11" on it,
 * landing exactly at 54.16 (on "bankruptcy"); the Rochester factory silhouette
 * dims to dark after the stamp. */
const Sc08: React.FC = () => {
  const {f, fps, t} = useT();
  const start = SC.s8[0];
  const landAt = SYNC.chapter11 - start;
  const landFrame = Math.round(landAt * fps);
  const dateAt = Math.max(0, wordStart(16, 'january') - start);
  const dimP = prog(t, landAt, 0.8);
  return (
    <AbsoluteFill style={{background: '#0A0A0C', overflow: 'hidden'}}>
      <Push dur={SC.s8[1] - SC.s8[0]} amt={0.03}>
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
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.55) 100%)'}} />
        <div style={{position: 'absolute', top: 210, width: '100%', textAlign: 'center', ...rise(f, fps, 0.05)}}>
          <Kicker color={FX.red}>THE FALL</Kicker>
        </div>
        {/* bankruptcy document — heavy drop */}
        <div style={{position: 'absolute', left: 90, top: 340, transform: `translateY(${(1 - spring(f, fps, 0.1, 0.5)) * -320}px)`, opacity: spring(f, fps, 0.1, 0.5)}}>
          <ImgCard src="kodak/bankruptcy_doc.webp" w={900} h={560} label="CHAPTER 11 FILING" sub="US BANKRUPTCY COURT · NEW YORK" border={FX.red} shadow="0 30px 80px rgba(0,0,0,0.7), 0 0 40px rgba(229,72,77,0.2)" />
        </div>
        {/* CHAPTER 11 stamp — shared Stamp component, lands exactly 54.16 */}
        <SharedStamp text="CHAPTER 11" fallStartFrame={Math.max(0, landFrame - 8)} landFrame={landFrame} top={560} width={720} fontSize={84} color={FX.red} restRotation={-8} />
        {/* date chip */}
        <div style={{position: 'absolute', top: 940, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, dateAt)}}>
          <Chip red>JAN 19, 2012</Chip>
        </div>
        {/* Rochester factory silhouette, dimming after the stamp lands */}
        <svg width={940} height={180} viewBox="0 0 940 180" style={{position: 'absolute', left: 70, top: 1030, opacity: 1 - 0.75 * dimP}}>
          <rect x={0} y={90} width={940} height={90} fill="#1E2126" />
          <rect x={40} y={40} width={120} height={140} fill="#1E2126" />
          <rect x={200} y={70} width={90} height={110} fill="#1E2126" />
          <rect x={330} y={20} width={26} height={160} fill="#1E2126" />
          <rect x={380} y={50} width={26} height={130} fill="#1E2126" />
          <polygon points="450,90 520,40 590,90" fill="#1E2126" />
          <polygon points="600,90 670,40 740,90" fill="#1E2126" />
          <polygon points="750,90 820,40 890,90" fill="#1E2126" />
        </svg>
        <div style={{position: 'absolute', top: 1240, width: '100%', textAlign: 'center', ...rise(f, fps, landAt + 0.3, 30)}}>
          <Label color={FX.ink} size={28}>THE KING OF FILM, FINISHED</Label>
        </div>
        <div style={{position: 'absolute', top: 1330, width: '100%', display: 'flex', justifyContent: 'center', ...rise(f, fps, 1.2, 30)}}>
          <Chip>1,100 PATENTS · HOPED $2.6B · SOLD $525M</Chip>
        </div>
        <div style={{position: 'absolute', top: 1420, width: '100%', display: 'flex', justifyContent: 'center', ...rise(f, fps, 1.5, 30)}}>
          <Chip red>ROCHESTER JOBS: 60,000 → 7,000</Chip>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE 09 | VERDICT + CLOSE (sent 19–22) =================
 * Three vertical brand panels — Blockbuster blue, Nokia blue, Kodak yellow —
 * each dimming in sequence as named. Trio brand cards stamp in one by one on
 * the spoken names (card-fan deal: fan angles settle to flat); each ❌ drops
 * 0.15s after its card. "WHO'S NEXT?" pops on "Agla"; subscribe plate rises
 * on "Subscribe". The lines only NAME the earlier videos — no footage, script
 * or visuals are reused from them. */
const TRIO = [
  {img: 'kodak/brand_blockbuster.webp', label: 'BLOCKBUSTER', sub: 'SAID NO TO NETFLIX', stamp: SYNC.stampBB, angle: -7},
  {img: 'kodak/brand_nokia.webp', label: 'NOKIA', sub: 'IGNORED THE SMARTPHONE', stamp: SYNC.stampNokia, angle: 0},
  {img: 'kodak/brand_kodak.webp', label: 'KODAK', sub: 'BURIED ITS OWN INVENTION', stamp: SYNC.stampKodak, angle: 7},
] as const;
const PANEL_COLORS = ['#0B2E6B', '#2E6DB4', '#8A6D00'];
const Sc09: React.FC = () => {
  const {f, fps, t} = useT();
  const start = SC.s9[0];
  const aglaAt = SYNC.agla - start;
  const subAt = SYNC.subscribe - start;
  const bellSwing = t >= subAt + 0.4 ? Math.sin((t - subAt - 0.4) * 7) * 10 * Math.max(0, 1 - (t - subAt - 0.4) / 1.8) : 0;
  const fan = (at: number, ang: number) => {
    const p = easeOutCubic(clamp01((t - at) / 0.35));
    return {opacity: p, transform: `scale(${0.7 + 0.3 * p}) rotate(${ang * (1 - p)}deg) translateY(${(1 - p) * 60}px)`};
  };
  return (
    <AbsoluteFill style={{background: '#07090F', overflow: 'hidden'}}>
      {/* three brand panels, dimming in sequence as named */}
      {PANEL_COLORS.map((c, i) => {
        const namedAt = TRIO[i].stamp - start + 0.6;
        return <div key={i} style={{position: 'absolute', left: i * 360, top: 0, bottom: 0, width: 360, background: c, opacity: 1 - 0.78 * prog(t, namedAt, 0.6)}} />;
      })}
      <Push dur={SC.s9[1] - SC.s9[0]} amt={0.03}>
        <Dots />
        <div style={{position: 'absolute', top: 210, width: '100%', textAlign: 'center', ...rise(f, fps, 0.05)}}>
          <Kicker color={FX.gold}>THE TRILOGY</Kicker>
        </div>
        {/* trio cards — stamp in on the spoken names, fan angles settle flat */}
        {TRIO.map((c, i) => {
          const at = c.stamp - start;
          const xAt = at + 0.15;
          return (
            <div key={c.label} style={{position: 'absolute', left: 40 + i * 350, top: 360, width: 300, ...fan(at, c.angle)}}>
              <ImgCard src={c.img} w={300} h={340} label={c.label} border={i === 2 ? FX.gold : FX.panelEdge} />
              <div style={{position: 'absolute', right: 10, top: 10, ...slamFlat(f, fps, xAt)}}>
                <CrossMark size={52} />
              </div>
            </div>
          );
        })}
        {/* sub-lines under each card */}
        {TRIO.map((c, i) => (
          <div key={c.label} style={{position: 'absolute', left: 40 + i * 350, top: 730, width: 300, textAlign: 'center', ...rise(f, fps, c.stamp - start + 0.5, 24)}}>
            <span style={{fontFamily: FF, fontWeight: 800, fontSize: 22, letterSpacing: 1, color: FX.ink}}>{c.sub}</span>
          </div>
        ))}
        {/* verdict banner — fills the middle while trio cards stamp in */}
        <div style={{position: 'absolute', top: 1090, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, ...rise(f, fps, 0.7, 40)}}>
          <span style={{fontFamily: FB, fontSize: 64, letterSpacing: 2, color: '#FFFFFF', lineHeight: 1, textAlign: 'center'}}>THE FUTURE CAME FOR ALL THREE</span>
          <span style={{fontFamily: FF, fontWeight: 800, fontSize: 25, letterSpacing: 4, color: FX.gold}}>BLOCKBUSTER · NOKIA · KODAK</span>
        </div>
        {/* closing question card */}
        <div style={{position: 'absolute', top: 860, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, ...rise(f, fps, aglaAt, 60, 0.5)}}>
          <div style={{background: FX.panel, border: `3px solid ${FX.gold}`, borderRadius: 24, padding: '26px 54px', boxShadow: '0 0 44px rgba(245,197,24,0.35)'}}>
            <span style={{fontFamily: FB, fontSize: 92, letterSpacing: 2, color: FX.gold, lineHeight: 1}}>WHO'S NEXT?</span>
          </div>
          <span style={{fontFamily: FF, fontWeight: 800, fontSize: 26, letterSpacing: 3, color: FX.dim}}>TELL US BELOW — IN THE COMMENTS</span>
        </div>
        {/* 2025 end chip (verified fact, not spoken) */}
        <div style={{position: 'absolute', left: 90, top: 1240, width: 900, background: 'rgba(5,8,15,0.88)', border: `2px solid ${FX.panelEdge}`, borderRadius: 18, padding: '18px 26px', textAlign: 'center', ...rise(f, fps, aglaAt + 0.5, 30)}}>
          <span style={{fontFamily: FF, fontWeight: 800, fontSize: 25, lineHeight: 1.4, letterSpacing: 1, color: FX.ink}}>2025: KODAK WARNED IT MIGHT NOT SURVIVE</span>
        </div>
        {/* subscribe plate + bell */}
        <div style={{position: 'absolute', top: 1400, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, ...pop(f, fps, subAt)}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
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
  let cursor = 0;
  for (const k of keys) {
    const [a, b] = SC[k];
    const from = Math.max(0, Math.round(a * fps) - (out.length ? 6 : 0));
    const endF = Math.round(b * fps);
    const dur = endF - from + 6;
    out.push({key: k, from, dur});
    cursor = from + dur;
  }
  /* Hold the outgoing scene through any inter-sentence pause so the screen
   * never empties: the S3→S4 pause is 0.36s, which the 6+6 overlap leaves
   * 10 frames short. Extending the duration only stretches the scene's tail
   * (its ambient motion keeps running); local t=0 stays anchored at the
   * scene's sentence start, so all sync math is unaffected. */
  for (let i = 0; i < out.length - 1; i++) {
    const nextFrom = out[i + 1].from;
    if (out[i].from + out[i].dur < nextFrom) out[i].dur = nextFrom - out[i].from;
  }
  return {seqs: out, total: out[out.length - 1].from + out[out.length - 1].dur};
};

export const KodakShort: React.FC = () => {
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
      <div style={{position: 'absolute', top: 58, right: 100, fontFamily: FF, fontWeight: 800, fontSize: 25, letterSpacing: 3, color: FX.dim, zIndex: 20}}>KODAK</div>
      <CaptionBar />
      <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', background: 'radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,0.42) 100%)'}} />
    </AbsoluteFill>
  );
};
