import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import '../../fonts';
import {WORDS} from './words';

// YPP 2027 Short — "YouTube's Hidden 2027 Rules: Don't Miss This Deadline!"
// Vertical 1080x1920, 60 fps, 3300 frames (55.0 s). VO: audio/vo_full.wav
// (54.16 s, final word ends 53.98 s, cut 1.02 s later). VO + SFX only, no music.
// All timings are VO_TIMING.md measured onsets. Hard cuts only — no crossfades.
// Style: reference YPP/FTX Shorts, simplified per user delegation (fewer, cleaner
// visuals). BACKGROUNDS ARE REACT CODE ONLY (user rule 2026-12-10): gradients,
// dot patterns, shapes and animated layers — NEVER image-generated. Every scene
// has its OWN code background matched to that moment (calendar grid + clock ring,
// floating dashboard panels, animated analytics bars, floating gold coins,
// concentric rings) — never one copied background. Named subjects appear as
// generated images inside cards on top (calendar card, Studio Earn card,
// Premium Lite card). NOT Jensen (keeps image backgrounds, already rendering).
// Corrections applied: terms non-acceptance pauses feature earnings only (YPP
// status stays); Premium Lite 60% is a shared pool. Thresholds deliberately
// NOT added — already covered in the previous YPP Short.
// SKILLS READ before render (global rule 2026-12-10): multi_clip_shorts_production
// + batch_short_video_production. Applied: script→VO→measured timings→build order;
// full hook point in first 5 s; closing question + full channel outro line spoken
// ("Subscribe for more stories with On Top Documentary"); restrained SFX (one cue
// per major data moment, no repeated ticks); text safe-area audit; no empty scenes;
// hard cuts never empty the screen; per-scene environments (Nokia house style).

export const YPP_FPS = 60;
export const YPP_FRAMES = 3300; // 55.0 s

const BG = '#070B14';
const PANEL = '#0E1626';
const GOLD = '#F5C518';
const GOLD_DIM = 'rgba(245,197,24,0.55)';
const RED = '#FF5A5A';
const CARD_BORDER = 'rgba(126,156,205,0.38)';
const TEXT = '#F5EFE0';

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeOutCubic = (p: number) => 1 - Math.pow(1 - p, 3);
const easeOutBack = (p: number, s = 1.4) => 1 + (s + 1) * Math.pow(p - 1, 3) + s * Math.pow(p - 1, 2);

const ACCENT_DOTS = [
  {left: 90, top: 320, size: 7, ph: 0},
  {left: 980, top: 420, size: 5, ph: 1.1},
  {left: 60, top: 980, size: 6, ph: 2.2},
  {left: 1010, top: 1080, size: 7, ph: 0.6},
  {left: 200, top: 1560, size: 5, ph: 1.7},
  {left: 880, top: 1620, size: 6, ph: 2.8},
  {left: 540, top: 180, size: 5, ph: 0.3},
  {left: 420, top: 1330, size: 4, ph: 1.9},
];

type SceneDef = {key: string; base: string; glow: string; accent: string; dotGap: number; dotOpacity: number};

const SCENE_MAP: {from: number; to: number; def: SceneDef}[] = [
  {from: 0, to: 9.04, def: {key: 'calendar', base: 'linear-gradient(180deg, #120608 0%, #07080F 55%, #0A0A12 100%)',
    glow: 'radial-gradient(ellipse 80% 55% at 50% 0%, rgba(255,90,90,0.32), rgba(255,90,90,0.08) 45%, rgba(255,90,90,0) 70%)',
    accent: '#FF5A5A', dotGap: 34, dotOpacity: 0.5}},
  {from: 9.04, to: 22.0, def: {key: 'studio', base: 'linear-gradient(180deg, #070B14 0%, #0A1428 60%, #070B14 100%)',
    glow: 'radial-gradient(ellipse 85% 50% at 50% 0%, rgba(245,197,24,0.34), rgba(245,197,24,0.08) 45%, rgba(245,197,24,0) 70%)',
    accent: GOLD, dotGap: 30, dotOpacity: 0.6}},
  {from: 22.0, to: 35.16, def: {key: 'desk', base: 'linear-gradient(180deg, #0B0E14 0%, #191204 70%, #0B0E14 100%)',
    glow: 'radial-gradient(ellipse 80% 50% at 20% 0%, rgba(255,176,66,0.34), rgba(255,176,66,0.08) 45%, rgba(255,176,66,0) 70%)',
    accent: '#FFB042', dotGap: 40, dotOpacity: 0.4}},
  {from: 35.16, to: 47.76, def: {key: 'premium', base: 'linear-gradient(180deg, #0A0A12 0%, #1A1405 55%, #0A0A12 100%)',
    glow: 'radial-gradient(ellipse 85% 50% at 50% 0%, rgba(245,197,24,0.38), rgba(245,197,24,0.10) 45%, rgba(245,197,24,0) 70%)',
    accent: GOLD, dotGap: 32, dotOpacity: 0.5}},
  {from: 47.76, to: 55.0, def: {key: 'bookend', base: 'linear-gradient(180deg, #070B14 0%, #0D0A08 100%)',
    glow: 'radial-gradient(ellipse 90% 55% at 50% 0%, rgba(245,197,24,0.36), rgba(245,197,24,0.10) 45%, rgba(245,197,24,0) 70%)',
    accent: GOLD, dotGap: 44, dotOpacity: 0.35}},
];

const SceneBackground: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  const entry = SCENE_MAP.find((s) => t >= s.from && t < s.to) || SCENE_MAP[SCENE_MAP.length - 1];
  const sc = entry.def;
  const key = sc.key;
  return (
    <div style={{position: 'absolute', inset: 0, background: sc.base}}>
      {/* Code dot pattern — density varies per scene. */}
      <div
        style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'radial-gradient(circle, rgba(245,239,224,0.14) 1.6px, transparent 2.2px)',
          backgroundSize: `${sc.dotGap}px ${sc.dotGap}px`,
          opacity: sc.dotOpacity,
        }}
      />
      <div style={{position: 'absolute', inset: 0, background: sc.glow}} />
      {/* Scene-specific animated shapes — every scene has its OWN layout. */}
      {key === 'calendar' && (
        <>
          {/* Faint calendar grid: 7x5 cells, the 31st cell pulses red. */}
          <svg style={{position: 'absolute', left: 119, top: 480, opacity: 0.5}} width={842} height={498} viewBox="0 0 842 498">
            {Array.from({length: 5}).map((_, r) =>
              Array.from({length: 7}).map((_, c) => {
                const is31 = r === 4 && c === 6;
                return (
                  <rect
                    key={`${r}-${c}`}
                    x={c * 122} y={r * 102} width={110} height={90} rx={10}
                    fill={is31 ? `rgba(255,90,90,${0.35 + 0.25 * Math.sin(t * 2)})` : 'rgba(245,239,224,0.05)'}
                    stroke={is31 ? '#FF5A5A' : 'rgba(245,239,224,0.16)'}
                    strokeWidth={is31 ? 3 : 1.5}
                  />
                );
              })
            )}
          </svg>
          {/* Clock ring with a rotating hand, faint, behind the headline. */}
          <svg style={{position: 'absolute', left: 390, top: 130, opacity: 0.28}} width={300} height={300} viewBox="0 0 300 300">
            <circle cx={150} cy={150} r={140} fill="none" stroke="#FF5A5A" strokeWidth={4} />
            <circle cx={150} cy={150} r={110} fill="none" stroke="rgba(255,90,90,0.5)" strokeWidth={2} strokeDasharray="4 10" />
            {Array.from({length: 12}).map((_, i) => {
              const a = (i * 30 * Math.PI) / 180;
              return (
                <line key={i} x1={150 + 128 * Math.sin(a)} y1={150 - 128 * Math.cos(a)} x2={150 + 140 * Math.sin(a)} y2={150 - 140 * Math.cos(a)} stroke="#FF5A5A" strokeWidth={4} />
              );
            })}
            <line x1={150} y1={150} x2={150 + 100 * Math.sin(t * 0.5)} y2={150 - 100 * Math.cos(t * 0.5)} stroke="#FF5A5A" strokeWidth={5} strokeLinecap="round" />
            <circle cx={150} cy={150} r={8} fill="#FF5A5A" />
          </svg>
        </>
      )}
      {key === 'studio' && (
        <>
          {/* Floating dashboard panels, slow drift. */}
          {[
            {x: 60, y: 300, w: 300, h: 180, ph: 0},
            {x: 720, y: 480, w: 260, h: 160, ph: 1.4},
            {x: 110, y: 1180, w: 340, h: 200, ph: 2.6},
            {x: 700, y: 1300, w: 280, h: 150, ph: 0.8},
          ].map((p, i) => (
            <div
              key={i}
              style={{
                position: 'absolute', left: p.x, top: p.y + Math.sin(t * 0.5 + p.ph) * 14, width: p.w, height: p.h,
                borderRadius: 16, border: '2px solid rgba(245,197,24,0.28)',
                background: 'rgba(14,22,38,0.55)',
                boxShadow: '0 0 30px rgba(245,197,24,0.08)',
                padding: 18, boxSizing: 'border-box',
              }}
            >
              {/* Mini dashboard content so panels read as UI, not empty boxes. */}
              <div style={{height: 10, width: '45%', borderRadius: 5, background: 'rgba(245,197,24,0.55)'}} />
              <div style={{marginTop: 14, height: 8, width: '80%', borderRadius: 4, background: 'rgba(245,239,224,0.28)'}} />
              <div style={{marginTop: 10, height: 8, width: '60%', borderRadius: 4, background: 'rgba(245,239,224,0.18)'}} />
              <div style={{marginTop: 16, display: 'flex', gap: 8}}>
                {[0, 1, 2].map((d) => (
                  <div key={d} style={{width: 12, height: 12, borderRadius: '50%', background: d === 0 ? 'rgba(245,197,24,0.7)' : 'rgba(245,239,224,0.3)'}} />
                ))}
              </div>
            </div>
          ))}
          {/* Gold sweep line drifting down slowly. */}
          <div style={{position: 'absolute', left: 0, right: 0, top: 200 + ((t * 24) % 1400), height: 3, background: 'linear-gradient(90deg, transparent, rgba(245,197,24,0.5), transparent)'}} />
        </>
      )}
      {key === 'desk' && (
        <>
          {/* Animated analytics bars rising/falling gently. */}
          <div style={{position: 'absolute', left: 90, right: 90, bottom: 210, display: 'flex', alignItems: 'flex-end', gap: 40, height: 320, opacity: 0.4}}>
            {[0, 1, 2, 3, 4, 5, 6].map((i) => {
              const h = 130 + 90 * Math.sin(t * 0.8 + i * 1.1);
              return (
                <div key={i} style={{flex: 1, height: h, borderRadius: '10px 10px 0 0', background: i % 2 === 0 ? 'linear-gradient(180deg, #FFB042, rgba(255,176,66,0.25))' : 'linear-gradient(180deg, #F5C518, rgba(245,197,24,0.25))'}} />
              );
            })}
          </div>
          {/* Warm lamp cone from the left. */}
          <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 45% 40% at 0% 45%, rgba(255,176,66,0.22), rgba(255,176,66,0) 70%)'}} />
        </>
      )}
      {key === 'premium' && (
        <>
          {/* Floating gold coins. */}
          {[
            {x: 90, y: 260, s: 110, ph: 0},
            {x: 860, y: 320, s: 80, ph: 1.2},
            {x: 120, y: 1250, s: 90, ph: 2.1},
            {x: 880, y: 1180, s: 120, ph: 0.6},
            {x: 470, y: 150, s: 64, ph: 2.9},
          ].map((c, i) => (
            <div
              key={i}
              style={{
                position: 'absolute', left: c.x, top: c.y + Math.sin(t * 0.6 + c.ph) * 18,
                width: c.s, height: c.s, borderRadius: '50%',
                border: '4px solid rgba(245,197,24,0.55)',
                background: 'radial-gradient(circle at 35% 35%, rgba(245,197,24,0.35), rgba(245,197,24,0.08))',
                boxShadow: '0 0 34px rgba(245,197,24,0.25)',
                transform: `rotate(${Math.sin(t * 0.4 + c.ph) * 10}deg)`,
              }}
            />
          ))}
          {/* Diagonal red ribbon band. */}
          <div style={{position: 'absolute', left: -160, top: 1250, width: 1400, height: 90, background: 'linear-gradient(90deg, transparent, rgba(255,60,60,0.30), transparent)', transform: 'rotate(-18deg)'}} />
        </>
      )}
      {key === 'bookend' && (
        <>
          {/* Concentric rings, one gently pulsing. */}
          <svg style={{position: 'absolute', left: 90, top: 220, opacity: 0.5}} width={900} height={900} viewBox="0 0 900 900">
            <circle cx={450} cy={450} r={180} fill="none" stroke="rgba(245,197,24,0.28)" strokeWidth={3} />
            <circle cx={450} cy={450} r={300 + 18 * Math.sin(t * 1.2)} fill="none" stroke="rgba(245,197,24,0.20)" strokeWidth={2} />
            <circle cx={450} cy={450} r={420} fill="none" stroke="rgba(245,197,24,0.12)" strokeWidth={2} strokeDasharray="6 14" />
          </svg>
        </>
      )}
      {ACCENT_DOTS.map((d, i) => (
        <div
          key={i}
          style={{
            position: 'absolute', left: d.left, top: d.top, width: d.size, height: d.size,
            borderRadius: '50%', background: sc.accent,
            opacity: 0.4 + 0.3 * Math.sin(t * 1.4 + d.ph),
            boxShadow: `0 0 ${d.size * 2}px ${sc.accent}`,
          }}
        />
      ))}
      <div
        style={{
          position: 'absolute', inset: 0,
          background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 52%, rgba(0,0,0,0.55) 100%)',
        }}
      />
    </div>
  );
};

const useLand = (at: number, dur = 0.45, risePx = 56) => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  const p = easeOutCubic(clamp01((t - at) / dur));
  return {opacity: p, transform: `translateY(${(1 - p) * risePx}px) scale(${0.96 + 0.04 * p})`};
};

const Pill: React.FC<{children: React.ReactNode; at?: number; color?: string}> = ({children, at = -1, color = GOLD}) => {
  const s = at >= 0 ? useLand(at, 0.4, 30) : {opacity: 1};
  return (
    <div style={{position: 'absolute', top: 64, width: '100%', display: 'flex', justifyContent: 'center', ...s}}>
      <div
        style={{
          background: 'rgba(5,8,15,0.85)', border: `2px solid ${color}`, color: TEXT,
          fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 30, letterSpacing: 4,
          padding: '12px 28px', borderRadius: 999,
        }}
      >
        {children}
      </div>
    </div>
  );
};

const Chip: React.FC<{children: React.ReactNode; gold?: boolean; red?: boolean; size?: number}> = ({
  children, gold, red, size = 30,
}) => (
  <div
    style={{
      display: 'inline-block', background: 'rgba(5,8,15,0.88)',
      borderLeft: `4px solid ${red ? RED : GOLD}`,
      borderRadius: 8, padding: '10px 16px', fontFamily: 'Inter, sans-serif',
      fontWeight: 800, fontSize: size, letterSpacing: 2, color: TEXT,
    }}
  >
    {children}
  </div>
);

/** One common card frame: solid backing, one border, one label-chip system.
 *  Named subjects appear as generated images inside these cards — the
 *  background itself is always code (user rule 2026-12-10). */
const Card: React.FC<{
  x: number; y: number; w: number; h: number; img: string;
  label: string; sub?: string; at: number; objectPosition?: string;
  goldBorder?: boolean; rotate?: number;
}> = ({x, y, w, h, img, label, sub, at, objectPosition = 'center center', goldBorder, rotate = 0}) => {
  const s = useLand(at, 0.5, 64);
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 20,
        overflow: 'hidden', border: goldBorder ? `2px solid ${GOLD_DIM}` : `2px solid ${CARD_BORDER}`,
        boxShadow: '0 24px 60px rgba(0,0,0,0.55)', background: PANEL,
        ...s, transform: `${s.transform} rotate(${rotate}deg)`,
      }}
    >
      <Img
        src={staticFile(img)}
        style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition, display: 'block'}}
      />
      <div
        style={{
          position: 'absolute', left: 0, right: 0, bottom: 0, height: 120,
          background: 'linear-gradient(to top, rgba(4,7,14,0.9), rgba(4,7,14,0))',
        }}
      />
      <div style={{position: 'absolute', left: 16, bottom: 14}}>
        <Chip size={26}>{label}</Chip>
        {sub ? <div style={{marginTop: 8, marginLeft: 4, fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 24, letterSpacing: 2, color: GOLD}}>{sub}</div> : null}
      </div>
    </div>
  );
};

const Stamp: React.FC<{text: string; x: number; y: number; at: number; color?: string; size?: number}> = ({
  text, x, y, at, color = RED, size = 84,
}) => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  const p = clamp01((t - at) / 0.28);
  if (p <= 0) return null;
  const sc = 1 + (1 - easeOutBack(p)) * 1.1;
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, opacity: p,
        transform: `rotate(-7deg) scale(${sc})`,
        background: 'rgba(0,0,0,0.3)', border: `5px solid ${color}`, color,
        fontFamily: 'Bebas Neue, sans-serif', fontSize: size, letterSpacing: 4,
        padding: '10px 30px', borderRadius: 14, whiteSpace: 'nowrap',
      }}
    >
      {text}
    </div>
  );
};

const Headline: React.FC<{lines: {text: string; gold?: boolean}[]; y: number; size?: number}> = ({lines, y, size = 150}) => (
  <div style={{position: 'absolute', top: y, width: '100%', textAlign: 'center', padding: '0 36px', boxSizing: 'border-box'}}>
    {lines.map((l, i) => (
      <div key={i} style={{fontFamily: 'Bebas Neue, sans-serif', fontSize: size, lineHeight: 0.98, color: l.gold ? GOLD : '#FFFFFF', letterSpacing: 2}}>
        {l.text}
      </div>
    ))}
  </div>
);

const KEYWORDS = new Set([
  'january', '2027', 'deadline', 'studio', 'february', 'earnings', 'stop', 'update',
  'terms', 'accept', 'pause', 'channel', 'stays', 'program', 'active', 'thousand',
  'hours', 'million', 'views', 'videos', 'shorts', 'premium', 'lite', 'sixty-percent',
  'pool', 'shopping', 'brand-deal', 'forty-five', 'percent', 'checked', 'subscribe',
  'stories', 'one', 'two', 'three', 'good', 'news',
]);

/** Captions — NEW STYLE (user decision 2026-12-10, from this Short onward):
 *  No long multi-line captions. Only 2–3 words on screen at a time (chunked
 *  per sentence, 3 words per chunk), the currently spoken word in a WHITE
 *  badge, important words in YELLOW (as before). Compact centered pill so
 *  the screen stays free for the visuals. NOT applied to the Jensen Short,
 *  which keeps the old full-sentence captions. */
const CaptionBar: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  const sent = WORDS.reduce<{n: number; start: number; end: number} | null>((acc, w) => {
    if (t >= w.start - 0.1 && t <= w.end + 0.3) {
      if (!acc || w.sent !== acc.n) return {n: w.sent, start: w.start, end: w.end};
      return {n: acc.n, start: acc.start, end: w.end};
    }
    return acc;
  }, null);
  if (!sent) return null;
  const words = WORDS.filter((w) => w.sent === sent.n);
  // Current word index within the sentence; in a gap, hold the last spoken word.
  let cur = words.findIndex((w) => t >= w.start && t < w.end);
  if (cur < 0) {
    const spokenIdx = words.map((w, i) => (t >= w.end ? i : -1)).filter((i) => i >= 0);
    cur = spokenIdx.length ? spokenIdx[spokenIdx.length - 1] : words.findIndex((w) => t < w.start);
    if (cur < 0) cur = 0;
  }
  const chunk = Math.floor(cur / 3) * 3;
  const show = words.slice(chunk, chunk + 3);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 64, display: 'flex', justifyContent: 'center'}}>
      <div
        style={{
          background: 'rgba(5,8,15,0.82)', borderRadius: 999, padding: '16px 30px',
          fontSize: 44, lineHeight: 1.2, fontWeight: 600, textAlign: 'center',
          fontFamily: 'Inter, sans-serif', color: TEXT,
        }}
      >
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
                  : {color: key && spoken ? GOLD : spoken ? TEXT : 'rgba(245,239,224,0.4)', fontWeight: key && spoken ? 800 : 600, margin: '0 4px'}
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

/* ---------------- Compositions (hard cuts) ---------------- */

/** C1 HOOK S1 0.00–2.88 — "January 31st, 2027." */
const C1: React.FC = () => (
  <>
    <Pill at={0.05}>ON TOP DOCUMENTARY</Pill>
    <div style={{position: 'absolute', top: 260, width: '100%', textAlign: 'center', ...useLand(0.05, 0.4, 40)}}>
      <Headline y={0} size={170} lines={[{text: '31 JANUARY'}, {text: '2027', gold: true}]} />
    </div>
    <Stamp text="DEADLINE" x={360} y={760} at={1.5} color={RED} size={110} />
    <Card x={90} y={1000} w={900} h={560} img="ypp/calendar_deadline.png" label="JANUARY 2027" sub="31 — THE DEADLINE" at={0.4} objectPosition="center 30%" />
  </>
);

/** C2 HOOK S2 2.88–9.04 — "Miss this one deadline in YouTube Studio — and from February 1st, your earnings can stop." */
const C2: React.FC = () => (
  <>
    <Pill>ON TOP DOCUMENTARY</Pill>
    <div style={{position: 'absolute', top: 240, width: '100%', textAlign: 'center', ...useLand(2.88, 0.4, 40)}}>
      <Headline y={0} size={150} lines={[{text: 'MISS THIS'}, {text: 'DEADLINE', gold: true}]} />
    </div>
    <div style={{position: 'absolute', left: 90, top: 700, width: 900, background: PANEL, border: `2px solid ${RED}`, borderRadius: 24, padding: '44px 40px', boxSizing: 'border-box', boxShadow: '0 24px 60px rgba(0,0,0,0.55)', ...useLand(4.5, 0.5, 60)}}>
      <div style={{fontFamily: 'Bebas Neue, sans-serif', fontSize: 108, color: RED, lineHeight: 1, textAlign: 'center'}}>EARNINGS CAN STOP</div>
      <div style={{marginTop: 18, fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 30, letterSpacing: 2, color: TEXT, textAlign: 'center'}}>FROM 1 FEBRUARY 2027</div>
    </div>
    <div style={{position: 'absolute', top: 1120, width: '100%', display: 'flex', justifyContent: 'center', ...useLand(6.34, 0.4, 30)}}>
      <Chip>YOUTUBE STUDIO · EARN TAB</Chip>
    </div>
  </>
);

/** C3 U1 S3 9.04–13.23 — "Update one: new Partner Program terms start February 1st." */
const C3: React.FC = () => (
  <>
    <Pill at={9.04}>UPDATE 1 — NEW TERMS</Pill>
    <div style={{position: 'absolute', top: 220, width: '100%', textAlign: 'center', ...useLand(9.04, 0.4, 40)}}>
      <Headline y={0} size={140} lines={[{text: 'NEW TERMS'}, {text: '1 FEBRUARY 2027', gold: true}]} />
    </div>
    <div style={{position: 'absolute', top: 700, width: '100%', display: 'flex', justifyContent: 'center', ...useLand(10.5, 0.4, 30)}}>
      <Chip gold>PARTNER PROGRAM · YPP</Chip>
    </div>
    <Card x={90} y={860} w={900} h={560} img="ypp/studio_earn.png" label="YOUTUBE STUDIO · EARN TAB" sub="REVIEW & ACCEPT TERMS" at={11.8} objectPosition="center 85%" goldBorder />
  </>
);

/** C4 U1 S4 13.23–20.17 — "Don't accept them in Studio by January 31st, and earnings from those features pause — until you accept." */
const C4: React.FC = () => {
  const mods = [
    {label: 'WATCH PAGE', at: 13.62},
    {label: 'SHORTS', at: 15.5},
    {label: 'COMMERCE', at: 17.5},
  ];
  return (
    <>
      <Pill>UPDATE 1 — NEW TERMS</Pill>
      <div style={{position: 'absolute', top: 200, width: '100%', textAlign: 'center', ...useLand(13.23, 0.4, 40)}}>
        <Headline y={0} size={120} lines={[{text: 'THREE MODULES'}, {text: 'TO ACCEPT', gold: true}]} />
      </div>
      {mods.map((m) => {
        const s = useLand(m.at, 0.4, 40);
        return (
          <div key={m.label} style={{position: 'absolute', left: 140, top: 520 + mods.indexOf(m) * 200, width: 800, height: 170, background: PANEL, border: `2px solid ${CARD_BORDER}`, borderRadius: 18, display: 'flex', alignItems: 'center', padding: '0 34px', gap: 24, boxSizing: 'border-box', ...s}}>
            <div style={{width: 84, height: 84, borderRadius: 14, background: 'rgba(245,197,24,0.16)', color: GOLD, fontFamily: 'Bebas Neue, sans-serif', fontSize: 58, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>✓</div>
            <div style={{fontFamily: 'Bebas Neue, sans-serif', fontSize: 72, color: TEXT, letterSpacing: 3, lineHeight: 1}}>{m.label}</div>
          </div>
        );
      })}
      <div style={{position: 'absolute', top: 1180, width: '100%', display: 'flex', justifyContent: 'center', gap: 20, ...useLand(18.25, 0.4, 30)}}>
        <Chip red>EARNINGS PAUSE</Chip>
        <Chip gold>UNTIL YOU ACCEPT</Chip>
      </div>
    </>
  );
};

/** C5 U1 S5 20.17–22.00 — "Your channel stays in the program." */
const C5: React.FC = () => (
  <>
    <Pill>UPDATE 1 — NEW TERMS</Pill>
    <div style={{position: 'absolute', top: 300, width: '100%', textAlign: 'center', ...useLand(20.17, 0.4, 40)}}>
      <Headline y={0} size={130} lines={[{text: 'CHANNEL STAYS'}, {text: 'IN THE PROGRAM', gold: true}]} />
    </div>
    <div style={{position: 'absolute', top: 760, width: '100%', display: 'flex', justifyContent: 'center', ...useLand(20.81, 0.4, 30)}}>
      <Chip gold>NO REMOVAL · NO RE-APPLICATION</Chip>
    </div>
  </>
);

/** C6 U2 S6 22.00–35.16 — "Update two: to stay active, meet any one of these — a thousand watch hours in a year, a million Shorts views in ninety days, or two long videos or five Shorts every ninety days." */
const C6: React.FC = () => {
  const cards = [
    {big: '1,000', label: 'WATCH HOURS', sub: 'IN A YEAR', at: 24.44},
    {big: '1M', label: 'SHORTS VIEWS', sub: 'IN 90 DAYS', at: 25.71},
    {big: '2 OR 5', label: 'LONG VIDEOS OR SHORTS', sub: 'EVERY 90 DAYS', at: 26.33},
  ];
  return (
    <>
      <Pill at={22.0}>UPDATE 2 — ACTIVITY RULES</Pill>
      <div style={{position: 'absolute', top: 190, width: '100%', textAlign: 'center', ...useLand(22.0, 0.4, 40)}}>
        <Headline y={0} size={120} lines={[{text: 'STAY ACTIVE'}, {text: 'ANY ONE OF THESE', gold: true}]} />
      </div>
      {cards.map((c, i) => {
        const s = useLand(c.at, 0.45, 50);
        return (
          <div key={c.label} style={{position: 'absolute', left: 90, top: 460 + i * 260, width: 900, height: 240, background: PANEL, border: `2px solid ${i === 0 ? GOLD_DIM : CARD_BORDER}`, borderRadius: 20, display: 'flex', alignItems: 'center', padding: '0 36px', gap: 30, boxSizing: 'border-box', boxShadow: '0 16px 40px rgba(0,0,0,0.5)', ...s}}>
            <div style={{width: 280, fontFamily: 'Bebas Neue, sans-serif', fontSize: 96, color: GOLD, lineHeight: 1, textAlign: 'center'}}>{c.big}</div>
            <div>
              <div style={{fontFamily: 'Bebas Neue, sans-serif', fontSize: 56, color: TEXT, letterSpacing: 2, lineHeight: 1}}>{c.label}</div>
              <div style={{marginTop: 8, fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 28, letterSpacing: 2, color: GOLD}}>{c.sub}</div>
            </div>
          </div>
        );
      })}
      <div style={{position: 'absolute', top: 1440, width: '100%', display: 'flex', justifyContent: 'center', ...useLand(33.0, 0.4, 30)}}>
        <Chip>MEET ANY ONE — YOU STAY ACTIVE</Chip>
      </div>
    </>
  );
};

/** C7 U3 S7 35.16–47.57 — "And the good news: Premium Lite expands everywhere, sharing a sixty-percent pool of its subscription revenue — plus new Shopping bonuses, brand-deal credits, and forty-five percent on targeted Shorts ads." */
const C7: React.FC = () => {
  const chips = [
    {label: 'SHOPPING BONUSES', at: 37.86},
    {label: 'BRAND-DEAL CREDITS', at: 38.45},
    {label: '45% ON TARGETED ADS', at: 42.28},
  ];
  return (
    <>
      <Pill at={35.16}>UPDATE 3 — PREMIUM LITE</Pill>
      <div style={{position: 'absolute', top: 200, width: '100%', textAlign: 'center', ...useLand(35.16, 0.4, 40)}}>
        <Headline y={0} size={120} lines={[{text: 'PREMIUM LITE'}, {text: 'EXPANDS EVERYWHERE', gold: true}]} />
      </div>
      <Card x={90} y={520} w={900} h={480} img="ypp/premium_lite.png" label="PREMIUM LITE" sub="SHARED POOL" at={36.44} objectPosition="center 30%" goldBorder />
      {/* 60% figure overlaid on the membership card image. */}
      <div style={{position: 'absolute', left: 90, top: 520, width: 900, height: 480, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', ...useLand(36.44, 0.5, 30)}}>
        <div style={{fontFamily: 'Bebas Neue, sans-serif', fontSize: 170, color: GOLD, lineHeight: 1, textAlign: 'center', textShadow: '0 4px 24px rgba(0,0,0,0.85), 0 2px 8px rgba(0,0,0,0.9)'}}>60%</div>
        <div style={{marginTop: 12, fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 30, letterSpacing: 2, color: '#FFFFFF', textAlign: 'center', textShadow: '0 2px 10px rgba(0,0,0,0.9)'}}>SHARED POOL OF SUBSCRIPTION REVENUE</div>
      </div>
      {chips.map((c, i) => {
        const s = useLand(c.at, 0.4, 40);
        return (
          <div key={c.label} style={{position: 'absolute', left: 140, top: 1020 + i * 130, width: 800, display: 'flex', justifyContent: 'center', ...s}}>
            <Chip gold>{c.label}</Chip>
          </div>
        );
      })}
      <div style={{position: 'absolute', top: 1460, width: '100%', display: 'flex', justifyContent: 'center', ...useLand(44.5, 0.4, 30)}}>
        <Chip>NEW WAYS TO EARN FROM SHORTS</Chip>
      </div>
    </>
  );
};

/** C8 OUTRO S8 47.76–50.04 — "Have you checked your terms in Studio?" */
const C8: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  const q = 'HAVE YOU CHECKED YOUR TERMS IN STUDIO?';
  const n = Math.floor(clamp01((t - 47.76) / 1.7) * q.length);
  const cursor = Math.floor(t * 2) % 2 === 0 ? '▌' : ' ';
  return (
    <>
      <Pill at={47.76}>YOUR TURN</Pill>
      <div style={{position: 'absolute', left: 90, top: 480, width: 900, height: 560, background: PANEL, border: `2px solid ${GOLD_DIM}`, borderRadius: 24, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px', boxSizing: 'border-box', ...useLand(47.76, 0.5, 50)}}>
        <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 30, letterSpacing: 4, color: GOLD, marginBottom: 28}}>THE QUESTION</div>
        <div style={{fontFamily: 'Bebas Neue, sans-serif', fontSize: 104, color: TEXT, lineHeight: 1.05, textAlign: 'center', letterSpacing: 2}}>
          {q.slice(0, n)}
          <span style={{color: GOLD}}>{cursor}</span>
        </div>
      </div>
    </>
  );
};

const CameraGlyph: React.FC<{size?: number}> = ({size = 150}) => (
  <svg width={size} height={size * 0.78} viewBox="0 0 150 117" style={{flexShrink: 0}}>
    <rect x={52} y={6} width={46} height={20} rx={7} fill={GOLD} />
    <rect x={6} y={26} width={138} height={84} rx={20} fill={GOLD} />
    <circle cx={75} cy={68} r={28} fill="#0B0F19" />
    <circle cx={75} cy={68} r={15} fill={RED} />
    <circle cx={66} cy={59} r={5} fill="#fff" opacity={0.85} />
  </svg>
);

const CrownGlyph: React.FC<{size?: number}> = ({size = 46}) => (
  <svg width={size} height={size * 0.72} viewBox="0 0 40 29" style={{display: 'block', flexShrink: 0}}>
    <path d="M2 24 L5 8 L13 16 L20 4 L27 16 L35 8 L38 24 Z M4 26.5 h32 v2.5 H4 Z" fill={GOLD} />
    <circle cx="20" cy="2.5" r="1.8" fill={GOLD} />
    <circle cx="5" cy="6.5" r="1.8" fill={GOLD} />
    <circle cx="35" cy="6.5" r="1.8" fill={GOLD} />
  </svg>
);

/** C9 OUTRO S9 50.11–55.0 — "Tell me below — and subscribe for more stories with On Top Documentary." */
const C9: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  const fill = easeOutCubic(clamp01((t - 51.19) / 2.79));
  return (
    <>
      <Pill>YOUR TURN</Pill>
      <div style={{position: 'absolute', top: 190, width: '100%', textAlign: 'center', ...useLand(50.11, 0.4, 40)}}>
        <Headline y={0} size={96} lines={[{text: 'SUBSCRIBE FOR MORE STORIES'}]} />
      </div>
      <div style={{position: 'absolute', left: 90, top: 360, width: 900, height: 1080, borderRadius: 24, overflow: 'hidden', border: `2px solid ${GOLD_DIM}`, background: PANEL, boxShadow: '0 24px 60px rgba(0,0,0,0.55)', display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 90, boxSizing: 'border-box', ...useLand(50.11, 0.5, 60)}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
          <CrownGlyph size={52} />
          <span style={{fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 30, letterSpacing: 4, color: TEXT}}>ON TOP DOCUMENTARY</span>
        </div>
        <div style={{marginTop: 56}}><CameraGlyph size={210} /></div>
        <div style={{marginTop: 44, fontFamily: 'Bebas Neue, sans-serif', fontSize: 92, color: TEXT, letterSpacing: 3, lineHeight: 1, textAlign: 'center'}}>ON TOP<br />DOCUMENTARY</div>
        <div style={{marginTop: 22, fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 30, letterSpacing: 2, color: GOLD}}>MORE STORIES · EVERY CHAPTER</div>
        {/* SUBSCRIBE button: white text underneath, dark text clipped to the
            gold fill — the label stays readable at every fill level. */}
        <div style={{marginTop: 64, width: 600, height: 116, borderRadius: 16, overflow: 'hidden', border: `3px solid ${GOLD}`, background: 'rgba(5,8,15,0.9)', position: 'relative'}}>
          <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Bebas Neue, sans-serif', fontSize: 72, letterSpacing: 4, color: '#FFFFFF'}}>
            SUBSCRIBE
          </div>
          <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${fill * 100}%`, background: GOLD}} />
          <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${fill * 100}%`, overflow: 'hidden'}}>
            <div style={{width: 600, height: 116, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Bebas Neue, sans-serif', fontSize: 72, letterSpacing: 4, color: '#0B0F19'}}>
              SUBSCRIBE
            </div>
          </div>
        </div>
        <div style={{marginTop: 40, display: 'flex', alignItems: 'center', gap: 14}}>
          <svg width={54} height={54} viewBox="0 0 24 24" fill={GOLD}>
            <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5S10.5 3.17 10.5 4v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z" />
          </svg>
          <span style={{fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 30, letterSpacing: 2, color: TEXT}}>TAP THE BELL FOR THE NEXT STORY</span>
        </div>
      </div>
    </>
  );
};

export const YppShort2027: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  return (
    <AbsoluteFill style={{background: BG, fontFamily: 'Inter, sans-serif'}}>
      <SceneBackground />
      {t < 2.88 ? <C1 /> :
       t < 9.04 ? <C2 /> :
       t < 13.23 ? <C3 /> :
       t < 20.17 ? <C4 /> :
       t < 22.0 ? <C5 /> :
       t < 35.16 ? <C6 /> :
       t < 47.57 ? <C7 /> :
       t < 50.11 ? <C8 /> : <C9 />}
      <CaptionBar />
    </AbsoluteFill>
  );
};
