import React from 'react';
import {AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {FX} from '../ftx-short/theme';
import {ClockIcon, CloneCard, PersonIcon, PlayBadge, ShieldCheck, ShortsGlyph, Toggle} from '../ypp-short/art';
import {Crown} from '../nokia-short/art';
import {Counter} from '../../components/Counter';
import {Dots, Motes, Orb, clamp01, easeInOutQuad, easeOutCubic, fmtInt, lerp, prog} from '../../components/lib';
import {WORDS, Word} from './words';
import '../../fonts';

/* YPP 2027 Brief Short — built from the user's visual brief
 * (YPP_2027_Visual_Script_Agent_Brief.txt), 13 scenes, 1080x1920, 30 fps,
 * 64.0 s (1920 frames; VO measured 63.24 s at natural ronan pace, +3.24 s
 * over the brief's 60 s nominal target — flagged for owner approval).
 * Motion graphics ADAPT the ypp-short / ftx-short reference compositions:
 * spring / pop / rise / slam entrances, Push slow push-in, Kicker / Stamp /
 * Counter (rolling digits), layered FX panels, Sequence overlaps.
 * Backgrounds are React code only, one environment per scene (brief §0/§4).
 * Captions: NEW style — 2–3 words at a time, current word in a white badge,
 * key words yellow. VO + SFX only, no music. */

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** ease-out entrance 0->1 over `dur` seconds from local `start` (seconds). */
const spring = (f: number, start: number, dur = 0.45) => easeOutCubic(clamp01((f / 30 - start) / dur));
const pop = (f: number, start: number) => {
  const t = clamp01((f / 30 - start) / 0.32);
  const s = t < 0.7 ? mix(0.6, 1.14, easeOutCubic(t / 0.7)) : mix(1.14, 1, (t - 0.7) / 0.3);
  return {opacity: t, transform: `scale(${s})`};
};
const rise = (f: number, start: number, dist = 44, dur = 0.5) => {
  const t = easeOutCubic(clamp01((f / 30 - start) / dur));
  return {opacity: t, transform: `translateY(${(1 - t) * dist}px)`};
};
const slam = (f: number, start: number) => {
  const t = clamp01((f / 30 - start) / 0.15);
  return {opacity: t, transform: `scale(${1.45 - 0.45 * easeOutCubic(clamp01((f / 30 - start) / 0.3))}) rotate(-5deg)`};
};
const FF = 'Inter, sans-serif';
const FB = '"Bebas Neue", sans-serif';

/** Slow cinematic push-in — keeps every hold beat alive (a perfectly still
 * frame reads as a freeze). */
const Push: React.FC<{dur: number; amt?: number; children: React.ReactNode}> = ({dur, amt = 0.05, children}) => {
  const f = useCurrentFrame();
  const t = f / 30;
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

/* ---------------- captions — NEW STYLE (user decision 2026-12-10) ----------------
 * 2–3 words at a time (3-word chunks per sentence), current word in a WHITE
 * badge, key words YELLOW. Compact centered pill at the bottom. */
const KEYWORDS = new Set([
  'january', '2027', 'deadline', 'studio', 'february', 'earnings', 'stop', 'update',
  'terms', 'accept', 'watch', 'shorts', 'funding', 'active', '1,000', 'thousand',
  'hours', 'million', 'views', 'videos', 'long', 'premium', 'lite', '60%', 'pool',
  'shopping', 'brand', 'credits', '45%', 'share', 'checked', 'subscribe', 'updates',
  'good', 'news', 'channel', 'one', 'two', 'five', '365', '90',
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

/* Small "ILLUSTRATIVE RECREATION" tag (brief §0: Studio interfaces must be
 * labelled as illustrative recreations, never presented as real screenshots). */
const IllustTag: React.FC = () => (
  <div style={{fontFamily: FF, fontWeight: 800, fontSize: 17, letterSpacing: 2, color: FX.dim}}>ILLUSTRATIVE RECREATION</div>
);

/* ================= SCENE 01 | 0.00–8.84 | THE DEADLINE WARNING =================
 * Night creator workspace. Calendar close-up -> red ring draws -> page flips
 * to FEB 1 -> whip-pan to monitor -> revenue indicators flicker -> warning
 * shape slides in, indicators dim, title lands. */
const Sc01: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const whip = prog(t, 2.5, 0.45); // calendar out / monitor in
  const ring = spring(f, 1.0, 0.4); // red ring draws around the 31st
  const flip = prog(t, 1.8, 0.65); // page flip Jan -> Feb
  const warn = prog(t, 4.2, 0.4); // warning shape slides in
  const flick = t > 3.5 && t < 4.2 ? 0.55 + 0.45 * Math.sin(t * 22) : 1; // indicator flicker
  const dim = t >= 4.2 ? 0.32 : 1;
  const vib = t < 1.2 ? Math.sin(t * 40) * 2 : 0; // subtle calendar vibration
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #0A0E1A 0%, #0D1220 55%, #07090F 100%)', overflow: 'hidden'}}>
      <Push dur={8.84} amt={0.04}>
        {/* window + night skyline */}
        <div style={{position: 'absolute', top: 150, left: 70, right: 70, height: 330, borderRadius: 20, overflow: 'hidden', border: `3px solid ${FX.panelEdge}`, background: 'linear-gradient(180deg, #0B1026 0%, #131A33 100%)'}}>
          {[
            {l: 30, w: 90, h: 150, b: 0}, {l: 150, w: 60, h: 210, b: 0}, {l: 240, w: 110, h: 120, b: 0},
            {l: 380, w: 70, h: 190, b: 0}, {l: 480, w: 100, h: 140, b: 0}, {l: 610, w: 60, h: 230, b: 0},
            {l: 700, w: 120, h: 110, b: 0}, {l: 850, w: 80, h: 180, b: 0},
          ].map((b, i) => (
            <div key={i} style={{position: 'absolute', left: b.l, bottom: b.b, width: b.w, height: b.h, background: '#05070D', borderTop: `2px solid #1B2740`}}>
              {[0, 1, 2].map((r) => (
                <div key={r} style={{position: 'absolute', left: 12 + r * 22, top: 16 + (i % 2) * 26, width: 12, height: 16, background: (i + r) % 3 === 0 ? FX.amber : '#1E2A44', opacity: (i + r) % 3 === 0 ? 0.5 + 0.5 * Math.sin(t * 2 + i + r) : 1}} />
              ))}
            </div>
          ))}
          <div style={{position: 'absolute', top: 26, right: 40, width: 54, height: 54, borderRadius: '50%', background: 'radial-gradient(circle at 35% 35%, #F5EFE0, #C9BFA5)', opacity: 0.9}} />
        </div>
        {/* desk surface */}
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 220, background: 'linear-gradient(180deg, #141A2B 0%, #0A0D16 100%)', borderTop: `2px solid #1E2A44`}} />
        {/* monitor — slides in from the right on the whip-pan */}
        <div style={{position: 'absolute', left: 90, top: 520, width: 900, height: 580, transform: `translateX(${(1 - whip) * 1080}px) scale(${0.92 + whip * 0.08})`, opacity: whip}}>
          <div style={{background: FX.panel, border: `3px solid ${FX.panelEdge}`, borderRadius: 24, boxShadow: '0 30px 80px rgba(0,0,0,0.6)', padding: '26px 32px', boxSizing: 'border-box', height: '100%'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
              <PlayBadge size={46} />
              <span style={{fontFamily: FF, fontWeight: 900, fontSize: 30, color: FX.ink, letterSpacing: 1}}>STUDIO · DASHBOARD</span>
              <span style={{marginLeft: 'auto', fontFamily: FF, fontWeight: 700, fontSize: 22, color: FX.dim, letterSpacing: 2}}>YOUR CHANNEL</span>
            </div>
            <div style={{marginTop: 26, display: 'flex', flexDirection: 'column', gap: 22}}>
              {['WATCH PAGE', 'SHORTS', 'FAN FUNDING'].map((label, i) => (
                <div key={label} style={{opacity: (t > 2.9 ? 1 : 0) * flick * dim, transform: `translateX(${(1 - spring(f, 2.9 + i * 0.15, 0.4)) * 40}px)`}}>
                  <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
                    <span style={{fontFamily: FF, fontWeight: 800, fontSize: 26, letterSpacing: 2, color: FX.dim}}>{label}</span>
                    <span style={{fontFamily: FB, fontSize: 52, color: dim < 1 ? FX.redSoft : FX.money}}>● LIVE</span>
                  </div>
                  <div style={{marginTop: 8, height: 26, borderRadius: 13, background: '#1B2740', overflow: 'hidden'}}>
                    <div style={{width: `${[82, 64, 47][i]}%`, height: '100%', borderRadius: 13, background: dim < 1 ? FX.red : FX.money, opacity: flick}} />
                  </div>
                </div>
              ))}
            </div>
            <div style={{marginTop: 28, ...rise(f, 4.2, 30)}}>
              <span style={{fontFamily: FF, fontWeight: 900, fontSize: 30, letterSpacing: 2, color: FX.redSoft}}>REVENUE FLOW {dim < 1 ? '— PAUSED' : '— ACTIVE'}</span>
            </div>
          </div>
        </div>
        {/* calendar — hero close-up, then whips out left */}
        <div style={{position: 'absolute', left: 90, top: 520, width: 900, transform: `translateX(${-whip * 1080 + vib}px) scale(${1 - whip * 0.35})`, opacity: 1 - whip * 0.6}}>
          <div style={{position: 'relative', borderRadius: 24, overflow: 'hidden', border: `3px solid ${FX.panelEdge}`, boxShadow: '0 30px 80px rgba(0,0,0,0.65)', background: FX.paper, transform: `scaleX(${flip < 0.5 ? 1 - flip * 2 : (flip - 0.5) * 2})`}}>
            {flip < 0.5 ? (
              <Img src={staticFile('ypp/calendar_deadline.png')} alt="" style={{display: 'block', width: '100%', height: 560, objectFit: 'cover', objectPosition: 'center 52%'}} />
            ) : (
              <div style={{height: 560, background: FX.paper, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
                <div style={{background: '#B02020', color: '#fff', fontFamily: FF, fontWeight: 900, fontSize: 34, letterSpacing: 5, padding: '14px 44px', borderRadius: 12}}>FEBRUARY 2027</div>
                <div style={{fontFamily: FB, fontSize: 260, color: FX.paperInk, lineHeight: 1, marginTop: 20}}>1</div>
                <div style={{fontFamily: FF, fontWeight: 800, fontSize: 28, letterSpacing: 3, color: FX.paperDim, marginTop: 10}}>NEW RULES BEGIN</div>
              </div>
            )}
            {/* red ring drawing around the deadline — aligned with the ring baked into the calendar image, Jan side only */}
            <div style={{position: 'absolute', right: 107, bottom: 23, width: 110, height: 110, borderRadius: '50%', border: `7px solid ${FX.red}`, opacity: flip < 0.5 ? ring : 0, transform: `scale(${1.3 - 0.3 * ring}) rotate(-6deg)`, pointerEvents: 'none'}} />
            <div style={{position: 'absolute', left: 36, top: 30, opacity: flip < 0.5 ? 1 : 0}}>
              <div style={{...slam(f, 0.3)}}>
                <Stamp size={52}>JAN 31, 2027</Stamp>
              </div>
            </div>
          </div>
        </div>
        {/* desk foreground: phone + statements — kept above the caption zone */}
        <div style={{position: 'absolute', left: 90, bottom: 270, display: 'flex', gap: 24, alignItems: 'flex-end', opacity: 0.95}}>
          <div style={{width: 150, height: 230, borderRadius: 20, background: '#0C1220', border: `3px solid ${FX.panelEdge}`, padding: 14, boxSizing: 'border-box'}}>
            <div style={{height: 26, borderRadius: 6, background: '#22304A', marginBottom: 10}} />
            <div style={{height: 14, borderRadius: 6, background: '#1B2740', width: '80%', marginBottom: 8}} />
            <div style={{height: 14, borderRadius: 6, background: '#1B2740', width: '60%'}} />
            <div style={{marginTop: 16, fontFamily: FF, fontWeight: 900, fontSize: 22, color: FX.amber}}>EARNINGS</div>
          </div>
          <div style={{width: 210, height: 120, background: FX.paper, borderRadius: 8, transform: 'rotate(-4deg)', padding: '14px 16px', boxSizing: 'border-box'}}>
            <div style={{height: 12, borderRadius: 6, background: '#C9C4B8', marginBottom: 8}} />
            <div style={{height: 12, borderRadius: 6, background: '#C9C4B8', width: '70%', marginBottom: 8}} />
            <div style={{fontFamily: FF, fontWeight: 900, fontSize: 20, color: FX.paperInk}}>PAYMENT STATEMENT</div>
          </div>
        </div>
        {/* analytics printouts fill the mid-desk band */}
        <div style={{position: 'absolute', left: 560, top: 1450, width: 420, height: 170, opacity: 0.95}}>
          <div style={{position: 'absolute', inset: 0, background: '#D8D4C9', borderRadius: 10, transform: 'rotate(3deg)'}} />
          <div style={{position: 'absolute', inset: 0, background: FX.paper, borderRadius: 10, transform: 'rotate(-2deg)', padding: '18px 20px', boxSizing: 'border-box'}}>
            <div style={{fontFamily: FF, fontWeight: 900, fontSize: 20, letterSpacing: 2, color: FX.paperDim}}>ANALYTICS — LAST 28 DAYS</div>
            <div style={{display: 'flex', alignItems: 'flex-end', gap: 10, marginTop: 16, height: 70}}>
              {[40, 65, 52, 85, 70].map((h, i) => (
                <div key={i} style={{flex: 1, height: `${h}%`, borderRadius: 5, background: i === 3 ? FX.gold : '#8A8578'}} />
              ))}
            </div>
          </div>
        </div>
        {/* warning shape slides between camera and monitor */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, pointerEvents: 'none', background: `linear-gradient(90deg, transparent 30%, rgba(229,72,77,${0.16 * warn}) 100%)`, opacity: warn}} />
        {/* title lands as the indicators dim */}
        <div style={{position: 'absolute', top: 1150, width: '100%', textAlign: 'center', ...rise(f, 4.2, 40)}}>
          <Headline y={0} size={118} lines={[{text: 'YOUR EARNINGS'}, {text: 'COULD STOP', red: true}]} />
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE 02 | 8.84–15.92 | THE NEW TERMS ARRIVE =================
 * Dark control room of floating panels. Circle resolves into a YPP folder,
 * document slides out and opens, date strip locks: FEBRUARY 1, 2027. */
const Sc02: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const docIn = spring(f, 1.0, 0.5);
  const dateIn = spring(f, 2.6, 0.4);
  const track = prog(t, 2.6, 4.0); // camera tracks across the document
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #05070D 0%, #0A1120 60%, #07090F 100%)', overflow: 'hidden'}}>
      <Push dur={7.08} amt={0.04}>
        <Dots />
        {/* floating background panels, parallax drift */}
        {[
          {top: 260, left: -80, w: 420, h: 300, o: 0.5, dx: 12}, {top: 900, right: -100, w: 460, h: 340, o: 0.45, dx: -16},
          {top: 1300, left: 60, w: 380, h: 260, o: 0.4, dx: 8},
        ].map((p, i) => (
          <div key={i} style={{position: 'absolute', top: p.top, left: p.left, right: p.right, width: p.w, height: p.h, background: 'rgba(16,22,35,0.8)', border: `2px solid #1E2A44`, borderRadius: 20, opacity: p.o, transform: `translateX(${Math.sin(t * 0.4 + i * 2) * p.dx}px)`}}>
            <svg width="100%" height="100%" viewBox={`0 0 ${p.w} ${p.h}`} preserveAspectRatio="none">
              <polyline points={`0,${p.h * 0.7} ${p.w * 0.3},${p.h * 0.4} ${p.w * 0.6},${p.h * 0.55} ${p.w},${p.h * 0.25}`} fill="none" stroke={FX.cyan} strokeWidth={3} opacity={0.5} strokeDasharray="8 8" />
            </svg>
            <div style={{position: 'absolute', top: 18, left: 22, width: 10, height: 10, borderRadius: '50%', background: FX.cyan, opacity: 0.4 + 0.6 * Math.abs(Math.sin(t * 1.6 + i))}} />
          </div>
        ))}
        <div style={{position: 'absolute', top: 190, width: '100%', textAlign: 'center', ...rise(f, 0.1)}}>
          <Kicker color={FX.gold}>UPDATE 01 — NEW YPP TERMS</Kicker>
        </div>
        {/* YPP folder resolves from the circular transition */}
        <div style={{position: 'absolute', top: 330, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, 0.2)}}>
          <div style={{width: 420, background: FX.panel, border: `3px solid ${FX.gold}`, borderRadius: 22, padding: '26px 30px', boxSizing: 'border-box', boxShadow: `0 0 ${40 + 20 * Math.sin(t * 2)}px rgba(245,197,24,0.25)`, textAlign: 'center'}}>
            <div style={{fontFamily: FB, fontSize: 92, color: FX.gold, lineHeight: 1}}>YPP</div>
            <div style={{fontFamily: FF, fontWeight: 800, fontSize: 24, letterSpacing: 3, color: FX.dim, marginTop: 6}}>PARTNER PROGRAM</div>
          </div>
        </div>
        {/* document slides out and opens toward camera */}
        <div style={{position: 'absolute', top: 640, width: '100%', display: 'flex', justifyContent: 'center', transform: `translateX(${-track * 60}px) translateY(${(1 - docIn) * 120}px) scale(${0.85 + docIn * 0.15})`, opacity: docIn}}>
          <div style={{position: 'relative', width: 860, background: FX.paper, borderRadius: 20, overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,0.65)'}}>
            <div style={{position: 'absolute', top: -14, left: 40, width: 780, height: 40, background: '#D8D4C9', borderRadius: 12, opacity: 0.8}} />
            <div style={{background: '#101014', padding: '20px 34px', display: 'flex', alignItems: 'center', gap: 14}}>
              <PlayBadge size={38} radius={10} />
              <span style={{fontFamily: FF, fontWeight: 900, fontSize: 30, color: '#fff', letterSpacing: 1}}>YOUTUBE · PARTNER PROGRAM TERMS</span>
            </div>
            <div style={{padding: '28px 34px 30px'}}>
              {[96, 100, 88, 64].map((w, i) => (
                <div key={i} style={{height: 15, borderRadius: 7, width: `${w}%`, background: '#C9C4B8', marginBottom: 13, opacity: spring(f, 1.3 + i * 0.12, 0.3)}} />
              ))}
              <div style={{marginTop: 22, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                <span style={{fontFamily: FF, fontWeight: 800, fontSize: 24, letterSpacing: 2, color: FX.paperDim}}>SIGNATURE / ACCEPTANCE</span>
                <span style={{fontFamily: FF, fontWeight: 900, fontSize: 26, color: FX.paperInk, border: `3px solid ${FX.paperInk}`, borderRadius: 10, padding: '8px 18px', transform: `scale(${1 + 0.4 * (1 - dateIn)})`, opacity: dateIn}}>ACCEPT →</span>
              </div>
            </div>
          </div>
        </div>
        {/* date strip locks into place */}
        <div style={{position: 'absolute', top: 1290, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, 2.6)}}>
          <div style={{background: FX.panel, border: `3px solid ${FX.gold}`, borderRadius: 999, padding: '18px 44px', boxShadow: '0 0 44px rgba(245,197,24,0.25)'}}>
            <span style={{fontFamily: FB, fontSize: 64, color: FX.gold, letterSpacing: 3}}>FEBRUARY 1, 2027</span>
          </div>
        </div>
        <div style={{position: 'absolute', top: 1470, width: '100%', textAlign: 'center', ...rise(f, 3.4, 30)}}>
          <Label color={FX.ink} size={34}>NEW TERMS BEGIN</Label>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE 03 | 15.92–25.61 | ACCEPT OR REVENUE PAUSES =================
 * Over-the-shoulder workspace. Terms notice slides in, cursor hovers the
 * REVIEW & ACCEPT button (no click yet). Three revenue paths flow to a wallet
 * and freeze one by one as "will stop" is spoken; REVENUE PAUSED stamps. */
const Sc03: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const cursorX = mix(120, 560, easeOutCubic(clamp01((t - 1.5) / 2.0)));
  const cursorY = mix(240, 300, easeOutCubic(clamp01((t - 1.5) / 2.0)));
  const paths = [
    {label: 'WATCH PAGE', color: FX.cyan, at: 5.0, light: 7.43},
    {label: 'SHORTS', color: FX.redSoft, at: 5.6, light: 9.10},
    {label: 'FAN FUNDING', color: FX.gold, at: 6.2, light: 9.29},
  ];
  const freeze = prog(t, 9.5, 0.19); // all three freeze as "will stop" lands
  const walletOn = t >= 5.0 && t < 9.5;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #0A0E1A 0%, #0C1322 60%, #07090F 100%)', overflow: 'hidden'}}>
      <Push dur={9.69} amt={0.035}>
        <div style={{position: 'absolute', top: 190, width: '100%', textAlign: 'center', ...rise(f, 0.1)}}>
          <Kicker color={FX.gold}>UPDATE 01 — NEW YPP TERMS</Kicker>
        </div>
        {/* monitor with illustrative Studio terms notice */}
        <div style={{position: 'absolute', left: 90, top: 300, width: 900, height: 640, ...rise(f, 0.0, 40)}}>
          <div style={{background: FX.panel, border: `3px solid ${FX.panelEdge}`, borderRadius: 24, boxShadow: '0 30px 80px rgba(0,0,0,0.6)', height: '100%', padding: '24px 30px', boxSizing: 'border-box', position: 'relative', overflow: 'hidden'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
              <PlayBadge size={42} />
              <span style={{fontFamily: FF, fontWeight: 900, fontSize: 28, color: FX.ink, letterSpacing: 1}}>STUDIO · EARN</span>
            </div>
            <div style={{marginTop: 8}}><IllustTag /></div>
            <div style={{marginTop: 16, transform: `translateX(${(1 - spring(f, 0.4, 0.45)) * 60}px)`, opacity: spring(f, 0.4, 0.45)}}>
              <Img src={staticFile('ypp/studio_earn.png')} alt="" style={{display: 'block', width: '100%', height: 300, objectFit: 'cover', objectPosition: 'center 85%', borderRadius: 14, border: `2px solid ${FX.panelEdge}`}} />
            </div>
            <div style={{marginTop: 20, display: 'flex', justifyContent: 'center'}}>
              <div style={{background: FX.gold, borderRadius: 14, padding: '18px 40px', transform: `scale(${1 + 0.03 * Math.sin(t * 2)})`, boxShadow: '0 0 34px rgba(245,197,24,0.35)'}}>
                <span style={{fontFamily: FF, fontWeight: 900, fontSize: 32, letterSpacing: 2, color: '#0B0F19'}}>REVIEW &amp; ACCEPT</span>
              </div>
            </div>
            {/* cursor hovering above the button */}
            <div style={{position: 'absolute', left: cursorX, top: cursorY, opacity: t > 1.5 ? 1 : 0}}>
              <svg width={44} height={44} viewBox="0 0 40 40"><path d="M6 4 L30 20 L19 22 L14 33 Z" fill="#FFFFFF" stroke="#0B0F19" strokeWidth={2} /></svg>
            </div>
          </div>
        </div>
        {/* revenue paths flowing to the wallet — labels dimmed from t=0, flow + status land at `at` */}
        <div style={{position: 'absolute', left: 90, top: 980, width: 900}}>
          {paths.map((p, i) => {
            const on = spring(f, p.at, 0.4);
            const lit = t >= p.light;
            const frozen = freeze > 0;
            return (
              <div key={p.label} style={{display: 'flex', alignItems: 'center', gap: 18, marginBottom: 22, transform: `translateX(${(1 - on) * 60}px)`}}>
                <div style={{fontFamily: FF, fontWeight: 900, fontSize: 30, letterSpacing: 2, color: lit ? p.color : FX.dim, width: 300, opacity: 0.45 + 0.55 * on}}>{p.label}</div>
                <div style={{flex: 1, height: 10, borderRadius: 5, background: '#1B2740', overflow: 'hidden', position: 'relative', opacity: 0.4 + 0.6 * on}}>
                  <div style={{position: 'absolute', inset: 0, background: `repeating-linear-gradient(90deg, ${frozen ? '#3A4763' : p.color} 0 26px, transparent 26px 52px)`, backgroundPosition: `${frozen ? 0 : -((t * 260) % 52)}px 0`, opacity: on * (frozen ? 0.4 : 0.9)}} />
                </div>
                <span style={{fontFamily: FF, fontWeight: 900, fontSize: 28, color: frozen ? FX.redSoft : FX.money, opacity: on}}>{frozen ? '✕' : '●'}</span>
              </div>
            );
          })}
          <div style={{marginTop: 14, display: 'flex', alignItems: 'center', gap: 18, background: FX.panel2, border: `3px solid ${freeze > 0 ? FX.red : FX.money}`, borderRadius: 18, padding: '18px 26px', boxSizing: 'border-box'}}>
            <span style={{fontFamily: FF, fontWeight: 900, fontSize: 28, letterSpacing: 2, color: FX.ink}}>EARNINGS WALLET</span>
            <span style={{marginLeft: 'auto', fontFamily: FB, fontSize: 58, color: freeze > 0 ? FX.redSoft : FX.money, fontVariantNumeric: 'tabular-nums'}}>
              {walletOn ? <Counter bare to={1240} startSec={5.0} durSec={4.0} format={(v) => `$${fmtInt(v)}`} /> : freeze > 0 ? '$1,240' : '$0'}
            </span>
            <span style={{fontFamily: FF, fontWeight: 900, fontSize: 24, color: freeze > 0 ? FX.redSoft : FX.dim}}>{freeze > 0 ? 'STOPPED' : walletOn ? 'FLOWING' : 'READY'}</span>
          </div>
        </div>
        {/* desk surface + set dressing fills the lower band from t=0 */}
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 210, background: 'linear-gradient(180deg, #111827 0%, #0A0D16 100%)', borderTop: `2px solid #1E2A44`}} />
        <div style={{position: 'absolute', left: 110, bottom: 230, width: 90, height: 46, borderRadius: '50% 50% 40% 40%', background: '#0C1220', border: `3px solid ${FX.panelEdge}`, opacity: 0.85}} />
        <div style={{position: 'absolute', right: 110, bottom: 230, width: 70, height: 90, borderRadius: '12px 12px 8px 8px', background: '#0C1220', border: `3px solid ${FX.panelEdge}`, opacity: 0.85}}>
          <div style={{position: 'absolute', left: 12, top: 16, width: 40, height: 8, borderRadius: 4, background: '#22304A'}} />
          <div style={{position: 'absolute', left: 12, top: 32, width: 26, height: 8, borderRadius: 4, background: '#1B2740'}} />
        </div>
        {/* REVENUE PAUSED stamp + red status light */}
        <div style={{position: 'absolute', top: 1560, width: '100%', display: 'flex', justifyContent: 'center', gap: 24, alignItems: 'center'}}>
          <div style={{...slam(f, 9.5)}}><Stamp size={46}>REVENUE PAUSED</Stamp></div>
          <div style={{width: 26, height: 26, borderRadius: '50%', background: FX.red, opacity: t >= 9.5 ? 0.5 + 0.5 * Math.sin(t * 10) : 0.15, boxShadow: t >= 9.5 ? '0 0 26px rgba(229,72,77,0.8)' : 'none'}} />
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE 04 | 25.61–26.20 | THE ACCEPTANCE DEADLINE =================
 * 0.59 s beat: timeline NOW -> JAN 31, marker settles, hand clicks ACCEPT,
 * ACTION REQUIRED flips to ACCEPTED, green pulse expands into the portal. */
const Sc04: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const markerX = mix(62, 88, easeOutCubic(clamp01(t / 0.3))); // marker settles at the deadline
  const clicked = t >= 0.22;
  const accepted = spring(f, 0.28, 0.15);
  const pulse = prog(t, 0.42, 0.17); // green pulse expands to fill the frame
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #0A0E1A 0%, #0E1626 60%, #07090F 100%)', overflow: 'hidden'}}>
      <Push dur={0.59} amt={0.02}>
        <div style={{position: 'absolute', top: 420, width: '100%', textAlign: 'center', ...rise(f, 0.0, 30)}}>
          <Kicker color={FX.gold}>DEADLINE: JAN 31</Kicker>
        </div>
        {/* timeline NOW -> JAN 31 */}
        <div style={{position: 'absolute', left: 90, top: 700, width: 900}}>
          <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: FF, fontWeight: 800, fontSize: 26, letterSpacing: 2, color: FX.dim}}>
            <span>NOW</span><span style={{color: FX.redSoft}}>JAN 31 — DEADLINE</span>
          </div>
          <div style={{marginTop: 16, height: 16, borderRadius: 8, background: '#1B2740', position: 'relative', overflow: 'visible'}}>
            <div style={{width: `${markerX}%`, height: '100%', borderRadius: 8, background: FX.gold}} />
            <div style={{position: 'absolute', left: `${markerX}%`, top: -14, marginLeft: -16, width: 32, height: 44, borderRadius: 10, background: FX.gold, border: `3px solid #0B0F19`, boxShadow: '0 0 22px rgba(245,197,24,0.6)'}} />
          </div>
        </div>
        {/* accept button + status flip */}
        <div style={{position: 'absolute', top: 940, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26}}>
          <div style={{background: clicked ? FX.money : FX.gold, borderRadius: 16, padding: '22px 54px', transform: `scale(${clicked ? 0.94 : 1})`, boxShadow: clicked ? '0 0 40px rgba(62,217,126,0.5)' : '0 0 34px rgba(245,197,24,0.4)', border: `3px solid ${clicked ? FX.money : FX.gold}`}}>
            <span style={{fontFamily: FF, fontWeight: 900, fontSize: 36, letterSpacing: 2, color: '#0B0F19'}}>{clicked ? '✓ ACCEPTED' : 'REVIEW & ACCEPT'}</span>
          </div>
          <div style={{display: 'flex', alignItems: 'center', gap: 16, opacity: accepted, transform: `translateY(${(1 - accepted) * 20}px)`}}>
            <ShieldCheck size={54} />
            <span style={{fontFamily: FF, fontWeight: 900, fontSize: 34, letterSpacing: 2, color: FX.money}}>ACCEPTED — EARNINGS RESUME</span>
          </div>
          <div style={{opacity: 1 - accepted, fontFamily: FF, fontWeight: 800, fontSize: 28, letterSpacing: 2, color: FX.redSoft}}>ACTION REQUIRED</div>
        </div>
        {/* green confirmation pulse expands into the portal */}
        <div style={{position: 'absolute', left: '50%', top: '52%', width: 60, height: 60, marginLeft: -30, marginTop: -30, borderRadius: '50%', background: 'rgba(62,217,126,0.9)', transform: `scale(${1 + pulse * 46})`, opacity: pulse * 0.85, pointerEvents: 'none'}} />
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE 05 | 26.20–29.53 | THREE ROUTES =================
 * Operations room: central channel icon over a floor grid; three illuminated
 * pathways draw outward, each with its own visual identity; camera arcs. */
const Sc05: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const reveal = spring(f, 0.0, 0.6);
  const arc = Math.sin(prog(t, 2.2, 1.1) * Math.PI) * 3; // smooth camera arc
  const routes = [
    {title: 'WATCH TIME', sub: 'VIDEO SCREENS', color: FX.cyan, at: 1.0},
    {title: 'SHORTS', sub: 'PHONE PORTAL', color: FX.redSoft, at: 1.4},
    {title: 'UPLOADS', sub: 'PUBLISH QUEUE', color: FX.gold, at: 1.8},
  ];
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #07090F 0%, #0B1120 55%, #05070D 100%)', overflow: 'hidden'}}>
      <Push dur={3.33} amt={0.03}>
        {/* floor grid */}
        <div style={{position: 'absolute', left: -120, right: -120, bottom: 0, height: 700, background: 'repeating-linear-gradient(0deg, transparent 0 58px, rgba(44,58,85,0.55) 58px 60px), repeating-linear-gradient(90deg, transparent 0 58px, rgba(44,58,85,0.4) 58px 60px)', transform: `perspective(700px) rotateX(58deg)`, transformOrigin: 'bottom center', opacity: 0.7}} />
        <div style={{position: 'absolute', top: 200, width: '100%', textAlign: 'center', ...rise(f, 0.1)}}>
          <Kicker color={FX.amber}>UPDATE 02 — CHANNEL ACTIVITY</Kicker>
        </div>
        {/* central channel icon */}
        <div style={{position: 'absolute', top: 330, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `scale(${1.18 - reveal * 0.18})`, opacity: reveal}}>
          <div style={{width: 170, height: 170, borderRadius: '50%', background: 'linear-gradient(135deg, #35C4E8, #1B7F9E)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 60px rgba(53,196,232,0.45)'}}>
            <svg width={76} height={76} viewBox="0 0 100 100"><path d="M 34 24 L 76 50 L 34 76 Z" fill="#fff" /></svg>
          </div>
          <div style={{marginTop: 18, fontFamily: FF, fontWeight: 900, fontSize: 32, letterSpacing: 3, color: FX.ink}}>YOUR CHANNEL</div>
        </div>
        {/* route lines draw from the channel icon down to each card */}
        <svg width={1080} height={200} viewBox="0 0 1080 200" style={{position: 'absolute', top: 540, left: 0}}>
          {[
            {x1: 540, y1: 10, x2: 235, y2: 190, c: FX.cyan},
            {x1: 540, y1: 10, x2: 540, y2: 190, c: FX.redSoft},
            {x1: 540, y1: 10, x2: 845, y2: 190, c: FX.gold},
          ].map((l, i) => {
            const dp = prog(t, 0.6 + i * 0.15, 0.5);
            const len = Math.hypot(l.x2 - l.x1, l.y2 - l.y1);
            return <line key={i} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} stroke={l.c} strokeWidth={4} strokeDasharray={len} strokeDashoffset={len - dp * len} opacity={0.75} strokeLinecap="round" />;
          })}
        </svg>
        {/* three pathways */}
        <div style={{position: 'absolute', top: 700, left: 0, width: '100%', display: 'flex', justifyContent: 'center', gap: 28, transform: `rotate(${arc}deg)`}}>
          {routes.map((r, i) => {
            const on = spring(f, r.at, 0.45);
            return (
              <div key={r.title} style={{width: 290, background: FX.panel, border: `3px solid ${r.color}`, borderRadius: 20, padding: '22px 20px', boxSizing: 'border-box', opacity: on, transform: `translateY(${(1 - on) * 50}px)`}}>
                {i === 0 && (
                  <div style={{display: 'flex', gap: 8, marginBottom: 14}}>
                    {[0, 1, 2].map((k) => (<div key={k} style={{flex: 1, height: 64, borderRadius: 8, background: 'linear-gradient(135deg, #1B2740, #101623)', border: `2px solid ${FX.panelEdge}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><svg width={20} height={20} viewBox="0 0 100 100"><path d="M 34 24 L 76 50 L 34 76 Z" fill={FX.cyan} /></svg></div>))}
                  </div>
                )}
                {i === 1 && (
                  <div style={{height: 64, borderRadius: 12, border: `3px solid ${r.color}`, marginBottom: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0C1220'}}>
                    <span style={{fontFamily: FB, fontSize: 40, color: r.color}}>1M ▸</span>
                  </div>
                )}
                {i === 2 && (
                  <div style={{marginBottom: 14, display: 'flex', flexDirection: 'column', gap: 8}}>
                    {[0, 1].map((k) => (<div key={k} style={{height: 26, borderRadius: 6, background: k === 0 ? FX.gold : '#22304A', width: k === 0 ? '100%' : '70%'}} />))}
                  </div>
                )}
                <div style={{fontFamily: FF, fontWeight: 900, fontSize: 30, letterSpacing: 1, color: FX.ink, textAlign: 'center'}}>{r.title}</div>
                <div style={{fontFamily: FF, fontWeight: 700, fontSize: 21, letterSpacing: 2, color: FX.dim, textAlign: 'center', marginTop: 6}}>{r.sub}</div>
              </div>
            );
          })}
        </div>
        <div style={{position: 'absolute', top: 1150, width: '100%', textAlign: 'center', ...rise(f, 1.3, 40)}}>
          <Headline y={0} size={110} lines={[{text: 'ANY ONE'}, {text: 'OF THESE', gold: true}]} />
        </div>
        <div style={{position: 'absolute', top: 1460, width: '100%', textAlign: 'center', ...rise(f, 1.7, 30)}}>
          <Label color={FX.dim} size={28}>ALTERNATIVES — NOT CUMULATIVE</Label>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE 06 | 29.53–31.11 | ROUTE A: WATCH HOURS =================
 * Analytics observatory: curved screen wall, scrolling 365-day strip,
 * watch-time bars rise in sequence into a time meter; Counter locks 1,000. */
const Sc06: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const bars = [42, 68, 55, 88, 100];
  const locked = t >= 1.1;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #070B16 0%, #0E1A2E 55%, #07090F 100%)', overflow: 'hidden'}}>
      <Push dur={1.58} amt={0.03}>
        {/* bottom horizon glow */}
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 160, background: 'radial-gradient(ellipse at center bottom, rgba(53,196,232,0.22) 0%, transparent 70%)'}} />
        {/* curved wall of screens */}
        <div style={{position: 'absolute', top: 250, left: -60, right: -60, height: 300, display: 'flex', gap: 14, transform: `translateX(${mix(40, -40, prog(t, 0, 1.58))}px)`}}>
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} style={{flex: 1, background: FX.panel, border: `2px solid ${FX.panelEdge}`, borderRadius: 16, padding: 16, boxSizing: 'border-box', opacity: 0.9, transform: `translateY(${Math.sin(i * 1.2) * 12}px)`}}>
              <svg width="100%" height="100%" viewBox="0 0 100 120" preserveAspectRatio="none">
                <polyline points={`0,90 ${25},${70 - i * 6} ${50},${80 - i * 4} ${75},${50 - i * 5} 100,${34 - i * 3}`} fill="none" stroke={FX.cyan} strokeWidth={4} />
                <circle cx={100} cy={34 - i * 3} r={6} fill={FX.cyan} />
              </svg>
            </div>
          ))}
        </div>
        {/* 365-day strip scrolling beneath */}
        <div style={{position: 'absolute', top: 590, left: 0, width: '100%', overflow: 'hidden'}}>
          <div style={{display: 'flex', gap: 6, transform: `translateX(${-(t * 260 % 46)}px)`, width: 1400}}>
            {Array.from({length: 28}, (_, i) => (
              <div key={i} style={{minWidth: 40, height: 40, borderRadius: 8, background: i % 7 === 0 ? FX.gold : '#1B2740', border: `2px solid ${i % 7 === 0 ? FX.gold : '#22304A'}`}} />
            ))}
          </div>
          <div style={{marginTop: 10, textAlign: 'center', fontFamily: FF, fontWeight: 800, fontSize: 24, letterSpacing: 3, color: FX.dim}}>365-DAY WINDOW</div>
        </div>
        {/* watch-time bars rising into the meter */}
        <div style={{position: 'absolute', left: 90, top: 790, width: 900, height: 300, display: 'flex', alignItems: 'flex-end', gap: 26, justifyContent: 'center'}}>
          {bars.map((h, i) => {
            const p = easeOutCubic(clamp01((t - (0.35 + i * 0.14)) / 0.5));
            return (
              <div key={i} style={{width: 120, height: 300 * (h / 100) * Math.max(p, 0.06), borderRadius: '14px 14px 0 0', background: `linear-gradient(180deg, ${FX.cyan}, #1B7F9E)`, boxShadow: p > 0.8 ? '0 0 26px rgba(53,196,232,0.4)' : 'none', opacity: 0.35 + 0.65 * p}} />
            );
          })}
        </div>
        {/* time meter + counter */}
        <div style={{position: 'absolute', top: 1150, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', ...pop(f, 0.5)}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
            <ClockIcon size={72} handDeg={prog(t, 0.4, 0.7) * 300} />
            <span style={{fontFamily: FB, fontSize: 150, color: locked ? FX.gold : FX.ink, lineHeight: 1, fontVariantNumeric: 'tabular-nums'}}>
              <Counter bare to={1000} startSec={0.4} durSec={0.7} format={(v) => fmtInt(v)} />
            </span>
          </div>
          <div style={{fontFamily: FF, fontWeight: 900, fontSize: 44, letterSpacing: 3, color: locked ? FX.gold : FX.ink, marginTop: 8}}>WATCH HOURS</div>
          <div style={{fontFamily: FF, fontWeight: 800, fontSize: 28, letterSpacing: 3, color: FX.dim, marginTop: 6}}>IN THE LAST 365 DAYS {locked ? '✓ LOCKED' : ''}</div>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE 07 | 31.11–34.48 | ROUTE B: SHORTS VIEWS =================
 * Vertical-video city around a giant phone. Panels slide upward, view
 * particles flow into the counter, it lands on 1,000,000, 90-day ring locks. */
const Sc07: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const locked = t >= 2.6;
  const ringP = prog(t, 1.8, 1.2);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #0A0A14 0%, #141126 55%, #07090F 100%)', overflow: 'hidden'}}>
      <Push dur={3.37} amt={0.03}>
        {/* city backdrop */}
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 420, display: 'flex', alignItems: 'flex-end', gap: 10, padding: '0 40px', boxSizing: 'border-box', opacity: 0.55}}>
          {[150, 260, 190, 320, 210, 280, 170].map((h, i) => (
            <div key={i} style={{flex: 1, height: h, background: '#0C1020', borderTop: `2px solid #1E2A44`}}>
              {[0, 1].map((r) => (<div key={r} style={{width: 12, height: 16, background: FX.amber, opacity: 0.7, margin: `${14 + r * 40}px 0 0 12px`}} />))}
            </div>
          ))}
        </div>
        {/* sliding vertical panels at different depths */}
        {[
          {left: 90, top: 300, w: 200, h: 320, sp: 120, delay: 0}, {left: 790, top: 240, w: 200, h: 380, sp: 180, delay: 0.4},
          {left: 120, top: 900, w: 170, h: 260, sp: 90, delay: 0.8},
        ].map((p, i) => (
          <div key={i} style={{position: 'absolute', left: p.left, top: p.top + ((t * p.sp + p.delay * 100) % 260) - 130, width: p.w, height: p.h, background: 'linear-gradient(135deg, #1B2740, #101623)', border: `3px solid ${FX.panelEdge}`, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.85}}>
            <ShortsGlyph size={64} color={i === 1 ? FX.redSoft : FX.cyan} />
          </div>
        ))}
        {/* giant phone */}
        <div style={{position: 'absolute', left: 340, top: 330, width: 400, height: 700, background: '#0C1220', border: `4px solid ${FX.panelEdge}`, borderRadius: 44, boxShadow: '0 30px 80px rgba(0,0,0,0.65)', padding: '26px 24px', boxSizing: 'border-box', transform: `translateY(${mix(30, 0, prog(t, 0, 1.0))}px)`}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
            <ShortsGlyph size={44} color={FX.red} />
            <span style={{fontFamily: FF, fontWeight: 900, fontSize: 26, letterSpacing: 2, color: FX.ink}}>SHORTS</span>
          </div>
          <div style={{marginTop: 20, height: 300, borderRadius: 18, background: 'linear-gradient(135deg, #E5484D 0%, #7A1E22 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <svg width={90} height={90} viewBox="0 0 100 100"><path d="M 34 24 L 76 50 L 34 76 Z" fill="#fff" /></svg>
          </div>
          {/* view particles travelling into the counter */}
          {[0, 1, 2, 3, 4].map((i) => {
            const pp = ((t * 0.9 + i * 0.2) % 1);
            return <div key={i} style={{position: 'absolute', left: 60 + i * 60, top: 560 - pp * 120, width: 12, height: 12, borderRadius: '50%', background: FX.gold, opacity: t > 1.0 && !locked ? 1 - pp : 0}} />;
          })}
          <div style={{marginTop: 24, textAlign: 'center', fontFamily: FF, fontWeight: 800, fontSize: 22, letterSpacing: 2, color: FX.dim}}>VIEWS FLOWING IN</div>
        </div>
        {/* counter + 90-day ring */}
        <div style={{position: 'absolute', top: 1120, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
          <div style={{position: 'relative', width: 560, height: 260, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <svg width={560} height={260} viewBox="0 0 560 260" style={{position: 'absolute', inset: 0}}>
              <ellipse cx={280} cy={130} rx={262} ry={112} fill="none" stroke={FX.gold} strokeWidth={7} strokeDasharray="1222" strokeDashoffset={1222 - ringP * 1222} strokeLinecap="round" opacity={0.9} />
            </svg>
            <span style={{fontFamily: FB, fontSize: 128, color: locked ? FX.gold : FX.ink, lineHeight: 1, fontVariantNumeric: 'tabular-nums', position: 'relative'}}>
              <Counter bare to={1000000} startSec={1.0} durSec={1.6} format={(v) => fmtInt(v)} />
            </span>
          </div>
          <div style={{fontFamily: FF, fontWeight: 900, fontSize: 44, letterSpacing: 3, color: FX.ink, marginTop: 4}}>SHORTS VIEWS</div>
          <div style={{fontFamily: FF, fontWeight: 800, fontSize: 28, letterSpacing: 3, color: locked ? FX.gold : FX.dim, marginTop: 6}}>IN 90 DAYS {locked ? '✓ RING LOCKED' : ''}</div>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE 08 | 34.48–42.44 | ROUTE C: UPLOAD ACTIVITY =================
 * Production studio: editing timeline, 2 long blocks drop in, lane becomes a
 * vertical Shorts lane, 5 short blocks snap in, 90-day ring wraps both lanes. */
const Sc08: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const ringP = prog(t, 5.5, 1.5);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #0A0F14 0%, #101A20 55%, #07090F 100%)', overflow: 'hidden'}}>
      <Push dur={7.96} amt={0.03}>
        {/* studio backdrop: desk + camera rig silhouette */}
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 180, background: '#0C1119', borderTop: `2px solid #1E2A44`}} />
        <div style={{position: 'absolute', right: 90, top: 210, opacity: 0.8}}>
          <svg width={150} height={170} viewBox="0 0 150 170">
            <line x1={75} y1={60} x2={30} y2={165} stroke={FX.dim} strokeWidth={7} strokeLinecap="round" />
            <line x1={75} y1={60} x2={120} y2={165} stroke={FX.dim} strokeWidth={7} strokeLinecap="round" />
            <line x1={75} y1={60} x2={75} y2={165} stroke={FX.dim} strokeWidth={7} strokeLinecap="round" />
            <rect x={35} y={14} width={80} height={48} rx={10} fill={FX.panel} stroke={FX.panelEdge} strokeWidth={3} />
            <circle cx={95} cy={38} r={14} fill="none" stroke={FX.cyan} strokeWidth={4} />
          </svg>
        </div>
        <div style={{position: 'absolute', top: 190, width: '100%', textAlign: 'center', ...rise(f, 0.1)}}>
          <Kicker color={FX.cyan}>UPDATE 02 — UPLOAD ACTIVITY</Kicker>
        </div>
        {/* editing timeline */}
        <div style={{position: 'absolute', left: 90, top: 420, width: 900, transform: `translateX(${mix(30, 0, prog(t, 0, 1.5))}px)`}}>
          <div style={{fontFamily: FF, fontWeight: 900, fontSize: 30, letterSpacing: 2, color: FX.ink, marginBottom: 16}}>PUBLISHING TIMELINE</div>
          <div style={{background: FX.panel, border: `3px solid ${FX.panelEdge}`, borderRadius: 20, padding: '24px', boxSizing: 'border-box'}}>
            <div style={{display: 'flex', gap: 16}}>
              {[0, 1].map((i) => {
                const drop = spring(f, 1.7 + i * 0.5, 0.4);
                return (
                  <div key={i} style={{flex: 1, height: 150, borderRadius: 14, background: 'linear-gradient(135deg, #1B7F9E, #35C4E8)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: drop, transform: `translateY(${(1 - drop) * 70}px)`}}>
                    <PlayBadge size={44} />
                    <span style={{fontFamily: FF, fontWeight: 900, fontSize: 24, letterSpacing: 1, color: '#fff', marginTop: 10}}>LONG VIDEO {i + 1}</span>
                  </div>
                );
              })}
            </div>
            <div style={{display: 'flex', alignItems: 'center', gap: 16, marginTop: 20}}>
              <div style={{flex: 1, height: 2, background: '#22304A'}} />
              <span style={{fontFamily: FB, fontSize: 44, color: FX.gold, letterSpacing: 4}}>OR</span>
              <div style={{flex: 1, height: 2, background: '#22304A'}} />
            </div>
            <div style={{display: 'flex', gap: 12, marginTop: 20}}>
              {[0, 1, 2, 3, 4].map((i) => {
                const snap = spring(f, 3.9 + i * 0.15, 0.3);
                return (
                  <div key={i} style={{flex: 1, height: 170, borderRadius: 12, background: 'linear-gradient(180deg, #E5484D, #7A1E22)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: snap, transform: `translateY(${(1 - snap) * 50}px) scale(${0.7 + snap * 0.3})`}}>
                    <ShortsGlyph size={40} color="#fff" />
                  </div>
                );
              })}
            </div>
            <div style={{marginTop: 18, textAlign: 'center', fontFamily: FF, fontWeight: 800, fontSize: 24, letterSpacing: 2, color: FX.dim}}>5 SHORTS — ONE AFTER ANOTHER</div>
          </div>
        </div>
        {/* 90-day ring wrapping both lanes */}
        <div style={{position: 'absolute', left: 90, top: 400, width: 900, height: 720, pointerEvents: 'none'}}>
          <svg width={900} height={720} viewBox="0 0 900 720">
            <rect x={10} y={10} width={880} height={700} rx={30} fill="none" stroke={FX.gold} strokeWidth={6} strokeDasharray="3120" strokeDashoffset={3120 - ringP * 3120} strokeLinecap="round" opacity={0.9} />
          </svg>
        </div>
        {/* studio floor dressing — light stand + camera bag at the bottom corners, clear of the caption */}
        <div style={{position: 'absolute', left: 90, bottom: 180, opacity: 0.75}}>
          <svg width={120} height={130} viewBox="0 0 120 130">
            <line x1={60} y1={20} x2={20} y2={125} stroke={FX.dim} strokeWidth={6} strokeLinecap="round" />
            <line x1={60} y1={20} x2={100} y2={125} stroke={FX.dim} strokeWidth={6} strokeLinecap="round" />
            <line x1={60} y1={20} x2={60} y2={125} stroke={FX.dim} strokeWidth={6} strokeLinecap="round" />
            <circle cx={60} cy={14} r={12} fill={FX.gold} opacity={0.85} />
          </svg>
        </div>
        <div style={{position: 'absolute', right: 90, bottom: 180, width: 150, height: 100, background: '#101623', border: `3px solid ${FX.panelEdge}`, borderRadius: 16, opacity: 0.8}}>
          <div style={{position: 'absolute', left: 45, top: -14, width: 60, height: 20, border: `3px solid ${FX.panelEdge}`, borderBottom: 'none', borderRadius: '12px 12px 0 0'}} />
          <div style={{position: 'absolute', left: 20, top: 34, width: 110, height: 10, borderRadius: 5, background: '#22304A'}} />
          <div style={{position: 'absolute', left: 20, top: 56, width: 70, height: 10, borderRadius: 5, background: '#1B2740'}} />
        </div>
        <div style={{position: 'absolute', top: 1220, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, ...rise(f, 5.5, 40)}}>
          <div style={{display: 'flex', gap: 26, alignItems: 'center'}}>
            <span style={{fontFamily: FB, fontSize: 96, color: FX.ink}}>2 LONG VIDEOS</span>
            <span style={{fontFamily: FB, fontSize: 64, color: FX.gold}}>OR</span>
            <span style={{fontFamily: FB, fontSize: 96, color: FX.ink}}>5 SHORTS</span>
          </div>
          <div style={{fontFamily: FF, fontWeight: 900, fontSize: 36, letterSpacing: 3, color: FX.gold}}>EVERY 90 DAYS</div>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE 09 | 42.44–43.43 | PREMIUM LITE EXPANDING =================
 * 0.99 s bright beat: cream subscription world, particles settle into the
 * pass, map zones light up, PREMIUM LITE tile glides in. */
const Sc09: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const zones = [0.25, 0.45, 0.65, 0.85];
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #07090F 0%, #141210 12%, #EDEAE2 30%, #E3DED2 100%)', overflow: 'hidden'}}>
      <Push dur={0.99} amt={0.02}>
        <div style={{position: 'absolute', top: 210, width: '100%', textAlign: 'center', ...rise(f, 0.05)}}>
          <Kicker color={FX.gold}>GOOD NEWS</Kicker>
        </div>
        {/* subscription pass settles from particles */}
        <div style={{position: 'absolute', top: 330, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, 0.1)}}>
          <div style={{width: 880, background: '#FFFFFF', border: `3px solid ${FX.gold}`, borderRadius: 24, overflow: 'hidden', boxShadow: '0 30px 70px rgba(0,0,0,0.35)'}}>
            <Img src={staticFile('ypp/premium_lite.png')} alt="" style={{display: 'block', width: '100%', height: 420, objectFit: 'cover', objectPosition: 'center 30%'}} />
            <div style={{padding: '20px 30px', display: 'flex', alignItems: 'center', gap: 16}}>
              <PlayBadge size={40} />
              <span style={{fontFamily: FF, fontWeight: 900, fontSize: 30, letterSpacing: 1, color: FX.paperInk}}>PREMIUM LITE — MEMBERSHIP</span>
              <span style={{marginLeft: 'auto', fontFamily: FF, fontWeight: 800, fontSize: 24, color: FX.paperDim}}>EXPANDING</span>
            </div>
          </div>
        </div>
        {/* map zones lighting up one after another */}
        <div style={{position: 'absolute', top: 960, left: 0, width: '100%', display: 'flex', justifyContent: 'center', gap: 22}}>
          {zones.map((at, i) => (
            <div key={i} style={{width: 190, height: 150, borderRadius: 18, background: '#FFFFFF', border: `3px solid ${t >= at ? FX.gold : '#C9C4B8'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.4 + 0.6 * spring(f, at, 0.25), transform: `scale(${0.85 + 0.15 * spring(f, at, 0.25)})`, boxShadow: t >= at ? '0 0 30px rgba(245,197,24,0.4)' : 'none'}}>
              <span style={{fontFamily: FB, fontSize: 56, color: t >= at ? FX.gold : '#8A8578'}}>◆</span>
            </div>
          ))}
        </div>
        <div style={{position: 'absolute', top: 1200, width: '100%', textAlign: 'center', transform: `translateX(${(1 - spring(f, 0.25, 0.25)) * 200}px)`, opacity: spring(f, 0.25, 0.25)}}>
          <Headline y={0} size={118} lines={[{text: 'PREMIUM LITE', dark: true}, {text: 'EXPANDING', gold: true}]} />
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE 10 | 43.43–49.35 | THE 60% REVENUE POOL =================
 * Distribution chamber: tokens flow into a transparent reservoir, it fills,
 * 60% scales up in the center, streams branch to creator silhouettes. */
const Sc10: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const fill = easeOutCubic(clamp01((t - 1.2) / 1.4)); // reservoir fills 1.2–2.6
  const ringP = prog(t, 1.6, 1.2);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #07090F 0%, #0A1420 55%, #07090F 100%)', overflow: 'hidden'}}>
      <Push dur={5.92} amt={0.03}>
        <div style={{position: 'absolute', top: 190, width: '100%', textAlign: 'center', ...rise(f, 0.1)}}>
          <Kicker color={FX.gold}>UPDATE 03 — PREMIUM LITE</Kicker>
        </div>
        {/* membership tiles feeding tokens */}
        <div style={{position: 'absolute', top: 300, left: 0, width: '100%', display: 'flex', justifyContent: 'center', gap: 24}}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{width: 260, background: FX.panel, border: `3px solid ${FX.gold}`, borderRadius: 16, padding: '16px 20px', boxSizing: 'border-box', textAlign: 'center', ...pop(f, 0.3 + i * 0.25)}}>
              <span style={{fontFamily: FF, fontWeight: 900, fontSize: 26, letterSpacing: 1, color: FX.gold}}>MEMBER {i + 1}</span>
            </div>
          ))}
        </div>
        {/* connector lines from the member tiles down to the reservoir */}
        {[320, 540, 760].map((x) => (
          <div key={x} style={{position: 'absolute', left: x, top: 390, width: 4, height: 250, background: `linear-gradient(180deg, ${FX.gold} 0%, rgba(245,197,24,0.15) 100%)`, opacity: t > 0.3 ? 0.45 : 0}} />
        ))}
        {/* tokens flowing down into the reservoir */}
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const pp = ((t * 0.7 + i * 0.16) % 1);
          return <div key={i} style={{position: 'absolute', left: 300 + i * 90, top: 430 + pp * 180, width: 16, height: 16, borderRadius: '50%', background: FX.gold, opacity: t > 0.3 && t < 3.6 ? 1 - pp * 0.5 : 0, boxShadow: '0 0 14px rgba(245,197,24,0.7)'}} />;
        })}
        {/* transparent reservoir */}
        <div style={{position: 'absolute', left: 190, top: 640, width: 700, height: 420, background: 'rgba(53,196,232,0.07)', border: `3px solid rgba(53,196,232,0.5)`, borderRadius: 24, overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: `${fill * 72}%`, background: 'linear-gradient(180deg, rgba(245,197,24,0.75), rgba(240,161,60,0.85))', opacity: 0.9}} />
          <svg width={700} height={420} viewBox="0 0 700 420" style={{position: 'absolute', inset: 0}}>
            <circle cx={350} cy={210} r={180} fill="none" stroke={FX.cyan} strokeWidth={4} strokeDasharray="1130" strokeDashoffset={1130 - ringP * 1130} opacity={0.8} />
          </svg>
          <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
            <span style={{fontFamily: FB, fontSize: 190, color: FX.gold, lineHeight: 1, textShadow: '0 4px 30px rgba(0,0,0,0.6)', ...pop(f, 2.6)}}>
              <Counter bare to={60} startSec={2.6} durSec={1.0} suffix="%" />
            </span>
            <span style={{fontFamily: FF, fontWeight: 900, fontSize: 32, letterSpacing: 3, color: '#FFFFFF', marginTop: 6, textShadow: '0 2px 12px rgba(0,0,0,0.8)'}}>CREATOR REVENUE POOL</span>
          </div>
        </div>
        {/* streams branching to creator silhouettes — a shared pool, not one person */}
        <div style={{position: 'absolute', top: 1140, left: 0, width: '100%', display: 'flex', justifyContent: 'center', gap: 60}}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, ...rise(f, 3.0 + i * 0.25, 36)}}>
              <PersonIcon size={64} color={i === 1 ? FX.gold : FX.cyan} />
              <span style={{fontFamily: FF, fontWeight: 800, fontSize: 22, letterSpacing: 2, color: FX.dim}}>CREATOR {i + 1}</span>
            </div>
          ))}
        </div>
        <div style={{position: 'absolute', top: 1420, width: '100%', textAlign: 'center', ...rise(f, 3.8, 30)}}>
          <Label color={FX.ink} size={30}>SHARED POOL — EVERY CREATOR GETS A STREAM</Label>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE 11 | 49.35–53.69 | SHOPPING + BRAND CREDITS =================
 * Creator-commerce: vertical video + swinging product tag -> bonus token
 * travels to the dashboard -> collaboration table, BRAND DEAL CREDIT stamps. */
const Sc11: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const swing = Math.sin((t - 1.3) * 6) * 8 * Math.max(0, 1 - (t - 1.3) / 1.6); // tag swings, settles
  const tokenP = prog(t, 1.3, 0.9); // token travels to the dashboard
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #0A0E18 0%, #131022 55%, #07090F 100%)', overflow: 'hidden'}}>
      <Push dur={4.34} amt={0.03}>
        <div style={{position: 'absolute', top: 190, width: '100%', textAlign: 'center', ...rise(f, 0.1)}}>
          <Kicker color={FX.gold}>UPDATE 03 — NEW WAYS TO EARN</Kicker>
        </div>
        {/* vertical video frame + swinging product tag */}
        <div style={{position: 'absolute', left: 90, top: 310, width: 400, height: 560, background: '#0C1220', border: `3px solid ${FX.panelEdge}`, borderRadius: 24, overflow: 'hidden', ...rise(f, 0.1, 40)}}>
          <div style={{height: 380, background: 'linear-gradient(135deg, #1B2740, #101623)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <ShortsGlyph size={90} color={FX.red} />
          </div>
          <div style={{padding: '20px 22px'}}>
            <div style={{height: 14, borderRadius: 7, background: '#33456B', width: '85%', marginBottom: 10}} />
            <div style={{height: 14, borderRadius: 7, background: '#26334F', width: '60%'}} />
          </div>
          <div style={{position: 'absolute', right: 24, top: 320, background: FX.gold, borderRadius: 12, padding: '12px 18px', transform: `rotate(${swing}deg)`, transformOrigin: 'top right', boxShadow: '0 10px 26px rgba(0,0,0,0.5)', opacity: spring(f, 0.5, 0.3)}}>
            <span style={{fontFamily: FF, fontWeight: 900, fontSize: 24, color: '#0B0F19'}}>PRODUCT TAG</span>
          </div>
        </div>
        {/* bonus token travelling to the dashboard */}
        <div style={{position: 'absolute', left: 90 + tokenP * 480, top: 900 - tokenP * 260, width: 74, height: 74, borderRadius: '50%', background: FX.gold, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FB, fontSize: 40, color: '#0B0F19', boxShadow: '0 0 30px rgba(245,197,24,0.6)', opacity: t >= 1.3 && t < 2.4 ? 1 : 0}}>◆</div>
        {/* creator dashboard */}
        <div style={{position: 'absolute', left: 560, top: 560, width: 430, background: FX.panel, border: `3px solid ${FX.panelEdge}`, borderRadius: 20, padding: '22px', boxSizing: 'border-box', ...pop(f, 1.8)}}>
          <div style={{fontFamily: FF, fontWeight: 900, fontSize: 26, letterSpacing: 2, color: FX.ink}}>CREATOR DASHBOARD</div>
          <div style={{marginTop: 14, fontFamily: FB, fontSize: 56, color: FX.gold}}>+ BONUS</div>
          <div style={{fontFamily: FF, fontWeight: 800, fontSize: 24, letterSpacing: 2, color: FX.dim, marginTop: 4}}>SHORTS SHOPPING BONUSES</div>
        </div>
        {/* collaboration table + contract card + stamp */}
        <div style={{position: 'absolute', left: 90, top: 1020, width: 900, ...rise(f, 2.4, 40)}}>
          <div style={{display: 'flex', gap: 22, alignItems: 'center'}}>
            <div style={{flex: 1, background: FX.panel2, border: `2px solid ${FX.panelEdge}`, borderRadius: 16, padding: '18px', display: 'flex', alignItems: 'center', gap: 12}}>
              <PersonIcon size={48} color={FX.cyan} />
              <span style={{fontFamily: FF, fontWeight: 800, fontSize: 24, color: FX.ink}}>CREATOR</span>
            </div>
            <div style={{flex: 1, background: FX.paper, borderRadius: 16, padding: '18px', transform: 'rotate(-2deg)', boxShadow: '0 16px 40px rgba(0,0,0,0.5)'}}>
              <span style={{fontFamily: FF, fontWeight: 900, fontSize: 24, letterSpacing: 1, color: FX.paperInk}}>BRAND DEAL — CONTRACT</span>
            </div>
            <div style={{flex: 1, background: FX.panel2, border: `2px solid ${FX.panelEdge}`, borderRadius: 16, padding: '18px', display: 'flex', alignItems: 'center', gap: 12}}>
              <PersonIcon size={48} color={FX.gold} />
              <span style={{fontFamily: FF, fontWeight: 800, fontSize: 24, color: FX.ink}}>BRAND</span>
            </div>
          </div>
          <div style={{marginTop: 24, display: 'flex', justifyContent: 'center', ...slam(f, 3.2)}}>
            <Stamp size={44}>BRAND DEAL CREDIT</Stamp>
          </div>
        </div>
        <div style={{position: 'absolute', top: 1420, width: '100%', textAlign: 'center', ...rise(f, 3.2, 30)}}>
          <Label color={FX.ink} size={30}>SHOPPING BONUSES + BRAND DEAL CREDITS</Label>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE 12 | 53.69–57.52 | 45% TARGETED SHORTS ADS =================
 * Ad distribution: panels slide, targeting frame locks a cluster, revenue
 * flows into the split, 45% lands large and the direct path lights up. */
const Sc12: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const lockP = spring(f, 0.3, 0.35);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #070A12 0%, #0E1626 55%, #07090F 100%)', overflow: 'hidden'}}>
      <Push dur={3.83} amt={0.03}>
        <div style={{position: 'absolute', top: 190, width: '100%', textAlign: 'center', ...rise(f, 0.1)}}>
          <Kicker color={FX.gold}>UPDATE 03 — TARGETED ADS</Kicker>
        </div>
        {/* sliding ad panels */}
        <div style={{position: 'absolute', top: 300, left: 0, width: '100%', display: 'flex', gap: 18, padding: '0 90px', boxSizing: 'border-box', transform: `translateX(${mix(60, -20, prog(t, 0, 1.2))}px)`}}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{flex: 1, height: 300, borderRadius: 18, background: i === 1 ? 'linear-gradient(135deg, #E5484D, #7A1E22)' : 'linear-gradient(135deg, #1B2740, #101623)', border: `3px solid ${i === 1 ? FX.redSoft : FX.panelEdge}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.9}}>
              <span style={{fontFamily: FB, fontSize: 54, color: '#fff'}}>AD {i + 1}</span>
            </div>
          ))}
        </div>
        {/* audience cluster + targeting frame */}
        <div style={{position: 'absolute', top: 680, width: '100%', display: 'flex', justifyContent: 'center', gap: 34}}>
          {[FX.cyan, FX.gold, FX.cyan].map((c, i) => (
            <PersonIcon key={i} size={84} color={c} />
          ))}
          <div style={{position: 'absolute', top: -18, left: '50%', marginLeft: -190, width: 380, height: 130, border: `4px solid ${FX.gold}`, borderRadius: 18, opacity: lockP, transform: `scale(${1.15 - 0.15 * lockP})`}} />
        </div>
        <div style={{position: 'absolute', top: 830, width: '100%', textAlign: 'center', opacity: lockP}}>
          <Label color={FX.gold} size={28}>TARGET AUDIENCE — SELECTED</Label>
        </div>
        {/* revenue split */}
        <div style={{position: 'absolute', left: 90, top: 960, width: 900, ...rise(f, 1.4, 36)}}>
          <div style={{display: 'flex', height: 54, borderRadius: 27, overflow: 'hidden', border: `3px solid ${FX.panelEdge}`}}>
            <div style={{width: `${prog(t, 0.9, 1.0) * 45}%`, background: FX.gold, display: 'flex', alignItems: 'center', justifyContent: 'center', minWidth: prog(t, 0.9, 1.0) > 0.2 ? 90 : 0}}>
              <span style={{fontFamily: FF, fontWeight: 900, fontSize: 26, color: '#0B0F19'}}>CREATOR 45%</span>
            </div>
            <div style={{flex: 1, background: '#1B2740', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <span style={{fontFamily: FF, fontWeight: 800, fontSize: 24, color: FX.dim}}>PLATFORM 55%</span>
            </div>
          </div>
        </div>
        {/* 45% hero + direct path */}
        <div style={{position: 'absolute', top: 1100, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', ...pop(f, 0.3)}}>
          <span style={{fontFamily: FB, fontSize: 200, color: FX.gold, lineHeight: 1, textShadow: '0 0 60px rgba(245,197,24,0.35)'}}>
            <Counter bare to={45} startSec={0.9} durSec={1.0} suffix="%" />
          </span>
          <span style={{fontFamily: FF, fontWeight: 900, fontSize: 36, letterSpacing: 3, color: FX.ink, marginTop: 4}}>DIRECT REVENUE SHARE</span>
          <span style={{fontFamily: FF, fontWeight: 800, fontSize: 28, letterSpacing: 3, color: FX.dim, marginTop: 6}}>ON TARGETED SHORTS ADS</span>
          <div style={{marginTop: 18, display: 'flex', alignItems: 'center', gap: 14, opacity: spring(f, 1.8, 0.4)}}>
            <span style={{fontFamily: FF, fontWeight: 900, fontSize: 28, color: FX.money}}>DIRECT PATH →</span>
            <PersonIcon size={52} color={FX.money} />
          </div>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE 13 | 57.52–64.00 | CHECK STUDIO + COMMENT + SUBSCRIBE =================
 * Workspace returns, brighter. Terms panel on the monitor, comment bubble
 * rises, subscribe button + bell. Ends on a clean branded frame. */
const Sc13: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const bellSwing = t >= 4.2 ? Math.sin((t - 4.2) * 7) * 10 * Math.max(0, 1 - (t - 4.2) / 1.8) : 0;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #0D1322 0%, #141B2E 55%, #0A0E1A 100%)', overflow: 'hidden'}}>
      <Push dur={6.48} amt={0.03}>
        {/* speech-bubble outline dissolving into the workspace */}
        <div style={{position: 'absolute', left: '50%', top: 480, marginLeft: -260, width: 520, height: 300, border: `5px solid ${FX.gold}`, borderRadius: '50%', opacity: 1 - prog(t, 0, 1.0), transform: `scale(${1 + prog(t, 0, 1.0) * 0.6})`, pointerEvents: 'none'}} />
        {/* window + calendar in the background (ties back to Scene 01) */}
        <div style={{position: 'absolute', top: 170, left: 70, right: 70, height: 240, borderRadius: 18, overflow: 'hidden', border: `2px solid ${FX.panelEdge}`, background: 'linear-gradient(180deg, #131A33 0%, #0E1526 100%)', opacity: 0.9}}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} style={{position: 'absolute', left: 40 + i * 150, bottom: 0, width: 80, height: 110 + (i % 3) * 40, background: '#05070D', borderTop: '2px solid #1B2740'}} />
          ))}
        </div>
        {/* monitor with terms panel */}
        <div style={{position: 'absolute', left: 90, top: 470, width: 900, height: 520, ...rise(f, 1.0, 40)}}>
          <div style={{background: FX.panel, border: `3px solid ${FX.panelEdge}`, borderRadius: 24, boxShadow: '0 30px 80px rgba(0,0,0,0.6)', height: '100%', padding: '26px 30px', boxSizing: 'border-box', position: 'relative'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
              <PlayBadge size={42} />
              <span style={{fontFamily: FF, fontWeight: 900, fontSize: 28, color: FX.ink, letterSpacing: 1}}>STUDIO · TERMS</span>
            </div>
            <div style={{marginTop: 8}}><IllustTag /></div>
            <div style={{marginTop: 20, background: FX.panel2, border: `2px solid ${FX.gold}`, borderRadius: 16, padding: '22px 26px'}}>
              <div style={{fontFamily: FF, fontWeight: 900, fontSize: 30, color: FX.ink}}>NEW PARTNER PROGRAM TERMS</div>
              <div style={{fontFamily: FF, fontWeight: 700, fontSize: 24, color: FX.dim, marginTop: 6}}>Review the updated terms for February 1st, 2027</div>
            </div>
            <div style={{marginTop: 20, display: 'flex', justifyContent: 'center'}}>
              <div style={{background: 'rgba(245,197,24,0.14)', border: `2px solid ${FX.gold}`, borderRadius: 12, padding: '14px 32px'}}>
                <span style={{fontFamily: FF, fontWeight: 900, fontSize: 28, letterSpacing: 2, color: FX.gold}}>REVIEW &amp; ACCEPT →</span>
              </div>
            </div>
            <div style={{marginTop: 22, display: 'flex', flexDirection: 'column', gap: 12}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 12, ...rise(f, 2.2, 20)}}>
                <span style={{fontFamily: FF, fontWeight: 900, fontSize: 26, color: FX.money}}>✓</span>
                <span style={{fontFamily: FF, fontWeight: 800, fontSize: 24, color: FX.ink}}>Earnings resume once you accept</span>
              </div>
              <div style={{display: 'flex', alignItems: 'center', gap: 12, ...rise(f, 2.6, 20)}}>
                <span style={{fontFamily: FF, fontWeight: 900, fontSize: 26, color: FX.money}}>✓</span>
                <span style={{fontFamily: FF, fontWeight: 800, fontSize: 24, color: FX.ink}}>Deadline: January 31, 2027</span>
              </div>
            </div>
            <div style={{position: 'absolute', left: 480, top: 285, opacity: t > 1.5 ? 1 : 0}}>
              <svg width={40} height={40} viewBox="0 0 40 40"><path d="M6 4 L30 20 L19 22 L14 33 Z" fill="#FFFFFF" stroke="#0B0F19" strokeWidth={2} /></svg>
            </div>
          </div>
        </div>
        {/* comment bubble rises */}
        <div style={{position: 'absolute', left: 90, top: 1060, width: 900, ...rise(f, 2.97, 44)}}>
          <div style={{background: '#FFFFFF', borderRadius: 22, padding: '24px 30px', boxSizing: 'border-box', boxShadow: '0 20px 50px rgba(0,0,0,0.5)', position: 'relative'}}>
            <span style={{fontFamily: FF, fontWeight: 900, fontSize: 36, color: FX.paperInk, letterSpacing: 1}}>HAVE YOU CHECKED?</span>
            <span style={{color: FX.gold, fontFamily: FF, fontWeight: 900, fontSize: 36}}>{Math.floor(t * 2) % 2 === 0 ? '▌' : ' '}</span>
            <div style={{position: 'absolute', left: 60, bottom: -18, width: 30, height: 30, background: '#FFFFFF', transform: 'rotate(45deg)'}} />
          </div>
          <div style={{marginTop: 20, textAlign: 'center', fontFamily: FF, fontWeight: 800, fontSize: 26, letterSpacing: 3, color: FX.dim}}>COMMENT BELOW</div>
        </div>
        {/* subscribe button + bell */}
        <div style={{position: 'absolute', top: 1360, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, ...pop(f, 3.9)}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
            <div style={{background: FX.gold, borderRadius: 16, padding: '20px 54px', boxShadow: '0 0 40px rgba(245,197,24,0.4)'}}>
              <span style={{fontFamily: FF, fontWeight: 900, fontSize: 40, letterSpacing: 2, color: '#0B0F19'}}>SUBSCRIBE</span>
            </div>
            <svg width={58} height={58} viewBox="0 0 24 24" fill={FX.gold} style={{transform: `rotate(${bellSwing}deg)`, transformOrigin: 'top center'}}>
              <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5S10.5 3.17 10.5 4v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z" />
            </svg>
          </div>
          <span style={{fontFamily: FF, fontWeight: 800, fontSize: 26, letterSpacing: 3, color: FX.dim}}>SUBSCRIBE FOR MORE UPDATES</span>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= main composition — 1920 frames, 1080x1920, 30 fps =================
 * Sequences overlap 3 frames so transitions never empty the screen. */
const MOTES = [
  {size: 5, top: 180, left: 120}, {size: 4, top: 420, left: 880}, {size: 6, top: 700, left: 240},
  {size: 4, top: 950, left: 760}, {size: 5, top: 1200, left: 150}, {size: 4, top: 1450, left: 900},
  {size: 6, top: 1620, left: 420}, {size: 4, top: 300, left: 560}, {size: 5, top: 1080, left: 980},
  {size: 4, top: 1750, left: 700}, {size: 5, top: 560, left: 60}, {size: 4, top: 1330, left: 640},
];

export const YppBrief2027: React.FC = () => {
  const f = useCurrentFrame();
  const drift = prog(f, 0, 1920);
  return (
    <AbsoluteFill style={{background: FX.bg, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: -60, transform: `translate(${mix(-14, 14, drift)}px, ${mix(10, -12, drift)}px) scale(1.05)`}}>
        <Dots />
        <Orb size={840} color="rgba(53,196,232,0.5)" drift={{x: 54, y: 26, durSec: 27}} style={{top: -300, left: -240}} opacity={0.24} />
        <Orb size={720} color="rgba(240,161,60,0.4)" drift={{x: -44, y: -30, durSec: 33}} style={{bottom: -280, right: -200}} opacity={0.1} />
        <Motes motes={MOTES} durSec={3.6} color="rgba(53,196,232,0.5)" />
      </div>
      <Sequence from={0} durationInFrames={268}><Sc01 /></Sequence>
      <Sequence from={265} durationInFrames={215}><Sc02 /></Sequence>
      <Sequence from={477} durationInFrames={294}><Sc03 /></Sequence>
      <Sequence from={768} durationInFrames={21}><Sc04 /></Sequence>
      <Sequence from={786} durationInFrames={103}><Sc05 /></Sequence>
      <Sequence from={886} durationInFrames={50}><Sc06 /></Sequence>
      <Sequence from={933} durationInFrames={104}><Sc07 /></Sequence>
      <Sequence from={1034} durationInFrames={242}><Sc08 /></Sequence>
      <Sequence from={1273} durationInFrames={33}><Sc09 /></Sequence>
      <Sequence from={1303} durationInFrames={181}><Sc10 /></Sequence>
      <Sequence from={1481} durationInFrames={133}><Sc11 /></Sequence>
      <Sequence from={1611} durationInFrames={118}><Sc12 /></Sequence>
      <Sequence from={1726} durationInFrames={194}><Sc13 /></Sequence>
      <div style={{position: 'absolute', top: 54, left: 56, display: 'flex', alignItems: 'center', gap: 14, zIndex: 20}}>
        <Crown width={58} drawP={1} fillP={0.9} />
        <span style={{fontFamily: FF, fontWeight: 900, fontSize: 27, letterSpacing: 2, color: FX.ink}}>ON TOP DOCUMENTARY</span>
      </div>
      <div style={{position: 'absolute', top: 58, right: 100, fontFamily: FF, fontWeight: 800, fontSize: 25, letterSpacing: 3, color: FX.dim, zIndex: 20}}>YPP · 2027</div>
      <CaptionBar />
      <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', background: 'radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,0.42) 100%)'}} />
    </AbsoluteFill>
  );
};
