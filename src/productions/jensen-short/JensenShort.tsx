import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import '../../fonts';
import {WORDS} from './words';

// JENSEN HUANG / NVIDIA — "From Denny's Waiter to Nvidia's $5 Trillion Empire"
// Vertical 1080x1920, 60 fps, 4898 frames (81.63 s). VO: audio/vo_full_nocoda.wav
// (80.78 s, coda spliced out — see SCRIPT.md CODA DECISION). Final word ends 80.64 s,
// cut 0.99 s later. VO + SFX only, no music. All timings are VO_TIMING.md measured
// onsets (spliced: verdict shifted -5.96 s). Hard cuts only — no crossfades.
// Rules R-1..R-20 (V2_GAP_ANALYSIS.md) apply; see build/RENDER_NOTES.md.

export const JENSEN_FPS = 60;
export const JENSEN_FRAMES = 4898; // 81.63 s

const BG = '#070B14';
const PANEL = '#0E1626';
const GOLD = '#F5C518';
const GOLD_DIM = 'rgba(245,197,24,0.55)';
const RED = '#FF5A5A';
const CARD_BORDER = 'rgba(126,156,205,0.38)';
const TEXT = '#F5EFE0';
const CYAN = '#2DE3D0';

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeOutCubic = (p: number) => 1 - Math.pow(1 - p, 3);
const easeOutBack = (p: number, s = 1.4) => 1 + (s + 1) * Math.pow(p - 1, 3) + s * Math.pow(p - 1, 2);
const fmtFull = (n: number) => Math.round(n).toLocaleString('en-US');
/** Sentence-aware: WORDS has duplicates ("waiter." in S1/S5, "Huang" in S4/S8) — a plain
 *  find() returns the FIRST occurrence, which put the WAITER row on screen 3.7 s early
 *  (QC defect, 2026-12-10) and the Huang mini at the composition start instead of on "Huang". */
const wordStart = (w: string, sent?: number) => {
  const f = WORDS.find((x) => x.w === w && (sent === undefined || x.sent === sent));
  return f ? f.start : 0;
};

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

type SceneDef = {
  key: string; img: string; brightness: number;
  glow: string; glow2?: string; accent: string;
};

/** PER-SCENE backgrounds (user correction 2026-12-10): every scene has its OWN
 *  environment designed for its story — never one repeated background.
 *  Depth (adapted R-6) still applies per scene: layered image backdrop + a glow
 *  source + vignette + accent light points; no flat void in any scene.
 *  Cohesion comes from the card system, typography and dark/gold palette — not
 *  from repeating one background. */
const SCENE_MAP: {from: number; to: number; def: SceneDef}[] = [
  {from: 0, to: 28.0, def: {key: 'diner', img: 'jensen/dennys_interior.png', brightness: 0.42,
    glow: 'radial-gradient(ellipse 80% 55% at 30% 0%, rgba(255,176,66,0.34), rgba(255,176,66,0.08) 45%, rgba(255,176,66,0) 70%)',
    accent: '#FFB042'}},
  {from: 28.15, to: 44.52, def: {key: 'booth', img: 'jensen/dennys_booth.png', brightness: 0.45,
    glow: 'radial-gradient(ellipse 70% 50% at 50% 0%, rgba(255,190,80,0.40), rgba(255,190,80,0.10) 45%, rgba(255,190,80,0) 70%)',
    accent: '#FFBE50'}},
  {from: 44.62, to: 48.92, def: {key: 'chiplab-blue', img: 'jensen/cuda_panel.png', brightness: 0.42,
    glow: 'radial-gradient(ellipse 85% 50% at 50% 0%, rgba(64,160,255,0.36), rgba(64,160,255,0.08) 45%, rgba(64,160,255,0) 70%)',
    accent: '#40A0FF'}},
  {from: 48.92, to: 54.42, def: {key: 'chiplab-green', img: 'jensen/geforce256.png', brightness: 0.42,
    glow: 'radial-gradient(ellipse 85% 50% at 50% 0%, rgba(80,220,160,0.32), rgba(80,220,160,0.08) 45%, rgba(80,220,160,0) 70%)',
    accent: '#50DCA0'}},
  {from: 54.42, to: 71.46, def: {key: 'tower', img: 'jensen/gtc_stage.png', brightness: 0.45,
    glow: 'radial-gradient(ellipse 90% 55% at 50% 0%, rgba(245,197,24,0.38), rgba(245,197,24,0.10) 45%, rgba(245,197,24,0) 70%)',
    accent: GOLD}},
  {from: 71.54, to: 81.63, def: {key: 'verdict', img: 'jensen/dennys_interior.png', brightness: 0.3,
    glow: 'radial-gradient(ellipse 90% 55% at 50% 0%, rgba(245,197,24,0.38), rgba(245,197,24,0.10) 45%, rgba(245,197,24,0) 70%)',
    glow2: 'radial-gradient(ellipse 60% 42% at 12% 100%, rgba(255,150,50,0.30), rgba(255,150,50,0) 70%)',
    accent: GOLD}},
];

const SceneBackground: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  const entry = SCENE_MAP.find((s) => t >= s.from && t < s.to) || SCENE_MAP[SCENE_MAP.length - 1];
  const sc = entry.def;
  // Booth scene builds piece-by-piece: the backdrop itself reveals top-to-bottom (28.15-30.35 s).
  const reveal = sc.key === 'booth' ? easeOutCubic(clamp01((t - 28.15) / 2.2)) : 1;
  return (
    <div style={{position: 'absolute', inset: 0, background: '#05080F'}}>
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden', clipPath: reveal < 1 ? `inset(0 0 ${(1 - reveal) * 100}% 0)` : undefined}}>
        <Img
          src={staticFile(sc.img)}
          style={{width: '100%', height: '100%', objectFit: 'cover', filter: `brightness(${sc.brightness}) saturate(1.15)`, transform: 'scale(1.06)'}}
        />
      </div>
      <div style={{position: 'absolute', inset: 0, background: sc.glow}} />
      {sc.glow2 ? <div style={{position: 'absolute', inset: 0, background: sc.glow2}} /> : null}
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

/** Land-in animation (rise + settle). Returns style for an element landing at `at`. */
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

/** One common card frame (R-8/R-18): solid backing, one border, one label-chip system. */
const Card: React.FC<{
  x: number; y: number; w: number; h: number; img: string;
  label: string; sub?: string; at: number; objectPosition?: string;
  goldBorder?: boolean; rotate?: number; imgScale?: number;
}> = ({x, y, w, h, img, label, sub, at, objectPosition = 'center center', goldBorder, rotate = 0, imgScale = 1}) => {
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
        style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition, display: 'block', transform: `scale(${imgScale})`}}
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

/** Stamp (R-12): one per punchline, rotated, never on a face. */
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

/** Hero headline (R-7): white + gold only, centre-frame, >=70% width. */
const Headline: React.FC<{lines: {text: string; gold?: boolean}[]; y: number; size?: number}> = ({lines, y, size = 150}) => (
  <div style={{position: 'absolute', top: y, width: '100%', textAlign: 'center', padding: '0 36px', boxSizing: 'border-box'}}>
    {lines.map((l, i) => (
      <div key={i} style={{fontFamily: 'Bebas Neue, sans-serif', fontSize: size, lineHeight: 0.98, color: l.gold ? GOLD : '#FFFFFF', letterSpacing: 2}}>
        {l.text}
      </div>
    ))}
  </div>
);

/** Rolling counter (R-13): never appears complete. */
const useRoll = (at: number, dur: number, from: number, to: number, hold?: [number, number]) => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  if (t < at) return from;
  if (hold && t >= hold[0] && t < hold[1]) {
    // frozen during the pause: value at pause start
    const p0 = easeOutCubic(clamp01((hold[0] - at) / dur));
    return from + (to - from) * p0;
  }
  const p = easeOutCubic(clamp01((t - at) / dur));
  return from + (to - from) * p;
};

const KEYWORDS = new Set([
  "denny's", 'fifteen', 'oregon', 'valuable', 'taiwan', '1963', 'dishwasher', 'busboy',
  'waiter', 'five', 'linkedin', 'nvidia', 'malachowsky', 'priem', '1993', 'forty',
  'thousand', 'dollars', 'geforce', '256', 'gpu', 'cuda', 'ai', 'trillion', '2023',
  '2024', '2025', 'history', 'dishes', 'subscribe', 'documentary',
]);

/** Word-by-word captions (R-14) from pause-anchored proportional timings. */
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
  return (
    <div
      style={{
        position: 'absolute', left: 44, right: 44, bottom: 64,
        background: 'rgba(5,8,15,0.82)', borderRadius: 18, padding: '20px 26px',
        fontSize: 40, lineHeight: 1.3, fontWeight: 600, textAlign: 'center',
        fontFamily: 'Inter, sans-serif', color: TEXT,
      }}
    >
      {words.map((w, i) => {
        const spoken = t >= w.start;
        const current = t >= w.start && t < w.end;
        const key = KEYWORDS.has(w.w.toLowerCase().replace(/[.,:]/g, ''));
        return (
          <span
            key={i}
            style={{
              color: current ? GOLD : key && spoken ? GOLD : spoken ? TEXT : 'rgba(245,239,224,0.35)',
              fontWeight: current || (key && spoken) ? 800 : 600,
            }}
          >
            {w.w}{' '}
          </span>
        );
      })}
    </div>
  );
};

/* ---------------- Compositions (hard cuts — each branch renders only in its window) ---------------- */

/** C1 HOOK S1 0.00–1.50 — "A Denny's waiter." + $5T counter starts rolling. */
const C1: React.FC = () => {
  const v = useRoll(0.1, 4.55, 0, 5e12);
  return (
    <>
      <Pill at={0.05}>ON TOP DOCUMENTARY</Pill>
      <div style={{position: 'absolute', top: 250, width: '100%', textAlign: 'center', ...useLand(0.1, 0.4, 40)}}>
        <Headline y={0} size={175} lines={[{text: "A DENNY'S"}, {text: 'WAITER.', gold: true}]} />
      </div>
      <div style={{position: 'absolute', top: 720, width: '100%', textAlign: 'center', ...useLand(0.1, 0.4, 30)}}>
        <div style={{fontFamily: 'Bebas Neue, sans-serif', fontSize: 92, color: GOLD, letterSpacing: 2}}>
          ${fmtFull(v)}
        </div>
        <div style={{marginTop: 10, fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 30, letterSpacing: 4, color: TEXT}}>
          COUNTING UP — THE MOST VALUABLE COMPANY ON EARTH
        </div>
      </div>
      <Card x={90} y={1020} w={900} h={560} img="jensen/dennys_sign.png" label="DINER · OPEN 24/7 · EATS" sub="OREGON · 1978" at={0.1} objectPosition="center 30%" />
    </>
  );
};

/** C2 HOOK S2 1.50–4.65 — teen card on "Fifteen years old", counter keeps rolling. */
const C2: React.FC = () => {
  const v = useRoll(0.1, 4.55, 0, 5e12);
  return (
    <>
      <Pill>ON TOP DOCUMENTARY</Pill>
      <div style={{position: 'absolute', top: 210, width: '100%', textAlign: 'center', ...useLand(1.5, 0.4, 40)}}>
        <Headline y={0} size={150} lines={[{text: 'FIFTEEN'}, {text: 'YEARS OLD', gold: true}]} />
      </div>
      <Card x={60} y={620} w={470} h={760} img="jensen/huang_teen.png" label="JENSEN HUANG · AGE 15" sub="WASHING DISHES" at={1.5} objectPosition="center 22%" />
      <Card x={570} y={620} w={450} h={450} img="jensen/oregon_pin.png" label="OREGON" at={1.9} objectPosition="center center" />
      <div style={{position: 'absolute', top: 1120, left: 570, width: 450, textAlign: 'center', ...useLand(2.3, 0.4, 30)}}>
        <Chip>DENNY'S · OREGON</Chip>
      </div>
      <div style={{position: 'absolute', top: 1440, width: '100%', textAlign: 'center'}}>
        <div style={{fontFamily: 'Bebas Neue, sans-serif', fontSize: 84, color: GOLD, letterSpacing: 2}}>${fmtFull(v)}</div>
      </div>
    </>
  );
};

/** C3 HOOK S3 4.65–8.00 — "most valuable company on Earth", counter complete, NVIDIA identified by text. */
const C3: React.FC = () => {
  const v = useRoll(0.1, 4.55, 0, 5e12);
  return (
    <>
      <Pill>ON TOP DOCUMENTARY</Pill>
      <div style={{position: 'absolute', top: 210, width: '100%', textAlign: 'center', ...useLand(4.65, 0.4, 40)}}>
        <Headline y={0} size={140} lines={[{text: 'MOST VALUABLE', gold: true}, {text: 'COMPANY ON EARTH'}]} />
      </div>
      <div style={{position: 'absolute', top: 620, width: '100%', textAlign: 'center', ...useLand(4.65, 0.5, 30)}}>
        <div style={{fontFamily: 'Bebas Neue, sans-serif', fontSize: 108, color: '#FFFFFF', letterSpacing: 2}}>
          ${fmtFull(v)}
        </div>
        <div style={{marginTop: 16}}><Chip gold>MARKET CAP · TODAY</Chip></div>
      </div>
      <div style={{position: 'absolute', top: 980, width: '100%', display: 'flex', justifyContent: 'center', ...useLand(5.4, 0.5, 40)}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 24, background: PANEL, border: `2px solid ${GOLD_DIM}`, borderRadius: 20, padding: '20px 32px'}}>
          <Img src={staticFile('jensen/nvidia_eye.png')} style={{width: 150, height: 150, objectFit: 'cover', borderRadius: 12}} />
          <div style={{textAlign: 'left'}}>
            <div style={{fontFamily: 'Bebas Neue, sans-serif', fontSize: 84, color: TEXT, letterSpacing: 3, lineHeight: 1}}>NVIDIA</div>
            <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 28, letterSpacing: 2, color: GOLD}}>RUN BY THAT WAITER</div>
          </div>
        </div>
      </div>
    </>
  );
};

/** C4 CH.1 S4 8.00–11.80 — Taiwan map + native flight arc + AGE 9 stamp. */
const C4: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  const arcP = easeOutCubic(clamp01((t - 8.0) / 2.6));
  return (
    <>
      <Pill at={8.0}>CHAPTER 1 — THE DENNY'S YEARS</Pill>
      <div style={{position: 'absolute', top: 200, width: '100%', textAlign: 'center', ...useLand(8.0, 0.4, 40)}}>
        <Headline y={0} size={130} lines={[{text: 'BORN IN TAIWAN'}, {text: '1963 · AGE 9', gold: true}]} />
      </div>
      <Card x={140} y={540} w={800} h={800} img="jensen/taiwan_map.png" label="TAIWAN" sub="BORN 17 FEB 1963" at={8.0} objectPosition="center 30%" />
      <svg style={{position: 'absolute', left: 140, top: 540, width: 800, height: 800, pointerEvents: 'none'}} viewBox="0 0 800 800">
        <path
          d="M 330 330 C 480 200, 620 180, 720 120"
          fill="none" stroke={GOLD} strokeWidth={7} strokeDasharray="16 12"
          strokeDashoffset={340 * (1 - arcP)} opacity={arcP}
        />
        <path d="M 720 120 l -28 4 l 20 20 Z" fill={GOLD} opacity={arcP} />
      </svg>
      <Stamp text="AGE 9" x={660} y={470} at={10.2} color={GOLD} size={72} />
      <div style={{position: 'absolute', top: 1400, width: '100%', display: 'flex', justifyContent: 'center', ...useLand(10.6, 0.4, 30)}}>
        <Chip>TAIWAN → USA · CAME TO AMERICA AT NINE</Chip>
      </div>
    </>
  );
};

/** C5 CH.1 S5 11.80–16.95 — job ladder: three mini-cards land on their words. */
const C5: React.FC = () => {
  const jobs = [
    {role: 'DISHWASHER', at: wordStart('dishwasher,', 5), y: 520},
    {role: 'BUSBOY', at: wordStart('busboy,', 5), y: 760},
    {role: 'WAITER', at: wordStart('waiter.', 5), y: 1000},
  ];
  return (
    <>
      <Pill>CHAPTER 1 — THE DENNY'S YEARS</Pill>
      <div style={{position: 'absolute', top: 200, width: '100%', textAlign: 'center', ...useLand(11.8, 0.4, 40)}}>
        <Headline y={0} size={120} lines={[{text: 'FIRST JOB'}, {text: 'AT FIFTEEN', gold: true}]} />
      </div>
      {jobs.map((j, i) => {
        const s = useLand(j.at, 0.4, 50);
        return (
          <div key={j.role} style={{position: 'absolute', left: 140, top: j.y, width: 800, height: 200, background: PANEL, border: `2px solid ${i === 2 ? GOLD_DIM : CARD_BORDER}`, borderRadius: 20, display: 'flex', alignItems: 'center', padding: '0 30px', gap: 28, boxSizing: 'border-box', ...s}}>
            <div style={{width: 92, height: 92, borderRadius: 16, background: i === 2 ? GOLD : 'rgba(245,197,24,0.18)', color: i === 2 ? '#0B0F19' : GOLD, fontFamily: 'Bebas Neue, sans-serif', fontSize: 64, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{i + 1}</div>
            <div>
              <div style={{fontFamily: 'Bebas Neue, sans-serif', fontSize: 76, color: TEXT, letterSpacing: 3, lineHeight: 1}}>{j.role}</div>
              <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 26, letterSpacing: 2, color: GOLD}}>DENNY'S · OREGON · 1978–1983</div>
            </div>
          </div>
        );
      })}
      <div style={{position: 'absolute', top: 1280, width: '100%', display: 'flex', justifyContent: 'center', ...useLand(16.0, 0.4, 30)}}>
        <Chip>DISHWASHER → BUSBOY → WAITER</Chip>
      </div>
    </>
  );
};

/** C6 CH.1 S6 16.95–19.95 — FIVE YEARS stamp over the diner-interior scene background (no card: the interior IS the environment). */
const C6: React.FC = () => (
  <>
    <Pill>CHAPTER 1 — THE DENNY'S YEARS</Pill>
    <div style={{position: 'absolute', left: 90, top: 420, width: 900, background: PANEL, border: `2px solid ${CARD_BORDER}`, borderRadius: 24, padding: '44px 40px', boxSizing: 'border-box', boxShadow: '0 24px 60px rgba(0,0,0,0.55)', ...useLand(16.95, 0.5, 60)}}>
      <div style={{fontFamily: 'Bebas Neue, sans-serif', fontSize: 150, color: GOLD, lineHeight: 1, textAlign: 'center'}}>1978 → 1983</div>
      <div style={{marginTop: 18, fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 30, letterSpacing: 2, color: TEXT, textAlign: 'center'}}>DENNY'S · OREGON</div>
    </div>
    <Stamp text="FIVE YEARS" x={300} y={1120} at={16.95} color={RED} size={120} />
    <div style={{position: 'absolute', top: 1360, width: '100%', display: 'flex', justifyContent: 'center', gap: 20, ...useLand(17.8, 0.4, 30)}}>
      <Chip>WEEKENDS</Chip>
      <Chip>GRAVEYARD SHIFTS</Chip>
    </div>
  </>
);

/** LinkedIn native data panel (R-9/R-11): rebuilt in render, never the linkedin_card.png image. */
const LinkedInPanel: React.FC<{row2: boolean; at: number}> = ({row2, at}) => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  // Row-2 gold glow pulses in at 26.0 s — an information event inside the long S7 hold (R-3).
  const glowPulse = row2 ? 8 + 22 * easeOutCubic(clamp01((t - 26.0) / 0.4)) : 0;
  const s = useLand(at, 0.5, 60);
  const row2s = row2 ? useLand(24.3, 0.45, 40) : {opacity: 0};
  return (
    <div style={{position: 'absolute', left: 90, top: 380, width: 900, height: 880, background: PANEL, border: `2px solid ${row2 ? GOLD_DIM : CARD_BORDER}`, borderRadius: 24, padding: '36px 40px', boxSizing: 'border-box', boxShadow: '0 24px 60px rgba(0,0,0,0.55)', ...s}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
        <div style={{width: 84, height: 84, borderRadius: 14, background: '#0A66C2', color: '#fff', fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 52, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>in</div>
        <div>
          <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 52, color: TEXT}}>Jensen Huang</div>
          <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 600, fontSize: 28, letterSpacing: 1, color: GOLD}}>LINKEDIN · 2 JOBS ONLY</div>
        </div>
      </div>
      <div style={{height: 2, background: 'rgba(126,156,205,0.3)', margin: '30px 0'}} />
      <div style={{background: 'rgba(245,197,24,0.08)', border: `2px solid ${GOLD_DIM}`, borderRadius: 16, padding: '26px 28px'}}>
        <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 42, color: TEXT, lineHeight: 1.25}}>Dishwasher · Busboy · Waiter</div>
        <div style={{marginTop: 10, fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 32, color: GOLD}}>Denny's · 1978–1983</div>
      </div>
      <div style={{textAlign: 'center', fontSize: 54, color: GOLD, margin: '18px 0', opacity: row2 ? 1 : 0.25}}>↓</div>
      <div style={{background: row2 ? 'rgba(245,197,24,0.14)' : 'rgba(255,255,255,0.03)', border: `2px solid ${row2 ? GOLD : 'rgba(126,156,205,0.25)'}`, borderRadius: 16, padding: '26px 28px', boxShadow: row2 ? `0 0 ${glowPulse}px rgba(245,197,24,0.45)` : 'none', ...row2s}}>
        <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 42, color: TEXT, lineHeight: 1.25}}>Founder &amp; CEO</div>
        <div style={{marginTop: 10, fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 32, color: GOLD}}>Nvidia</div>
      </div>
      <div style={{marginTop: 44, borderTop: '2px solid rgba(126,156,205,0.3)', paddingTop: 26}}>
        <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 26, letterSpacing: 3, color: GOLD}}>CAREER TIMELINE</div>
        <div style={{display: 'flex', gap: 18, marginTop: 18}}>
          {[
            {y: '1978', l: 'FIRST JOB · DENNY’S'},
            {y: '1993', l: 'FOUNDED NVIDIA'},
            {y: '2025', l: '$5 TRILLION'},
          ].map((it) => (
            <div key={it.y} style={{flex: 1, background: 'rgba(255,255,255,0.04)', borderRadius: 12, padding: '16px 14px'}}>
              <div style={{fontFamily: 'Bebas Neue, sans-serif', fontSize: 52, color: GOLD, lineHeight: 1}}>{it.y}</div>
              <div style={{marginTop: 8, fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 21, letterSpacing: 1, color: TEXT, lineHeight: 1.3}}>{it.l}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/** C7a CH.1 S7a 19.95–24.30 — LinkedIn row 1. */
const C7a: React.FC = () => (
  <>
    <Pill>CHAPTER 1 — THE DENNY'S YEARS</Pill>
    <div style={{position: 'absolute', top: 200, width: '100%', textAlign: 'center', ...useLand(19.95, 0.4, 40)}}>
      <Headline y={0} size={120} lines={[{text: 'HE STILL LISTS IT'}]} />
    </div>
    <LinkedInPanel row2={false} at={19.95} />
    <div style={{position: 'absolute', top: 1400, width: '100%', display: 'flex', justifyContent: 'center', ...useLand(21.0, 0.4, 30)}}>
      <Chip>ON HIS LINKEDIN — RIGHT NEXT TO FOUNDER &amp; CEO</Chip>
    </div>
  </>
);

/** C7b CH.1 S7b 24.30–28.00 — LinkedIn row 2 lands (hard cut, panel grown). */
const C7b: React.FC = () => (
  <>
    <Pill>CHAPTER 1 — THE DENNY'S YEARS</Pill>
    <div style={{position: 'absolute', top: 210, width: '100%', textAlign: 'center'}}>
      <Headline y={0} size={130} lines={[{text: 'FOUNDER & CEO', gold: true}]} />
    </div>
    <LinkedInPanel row2 at={24.3} />
    <div style={{position: 'absolute', top: 1400, width: '100%', display: 'flex', justifyContent: 'center'}}>
      <Chip gold>FOUNDER &amp; CEO — NVIDIA</Chip>
    </div>
  </>
);

/** C8a CH.2 S8a 28.15–33.74 — the booth IS the scene background (reveals top-to-bottom 28.15–30.35 s);
 *  the baked napkin sketch in the image stays visible, no drawn overlay over it; founder cards land on their names. */
const C8a: React.FC = () => (
  <>
    <Pill at={28.15}>CHAPTER 2 — THE BOOTH</Pill>
    <div style={{position: 'absolute', top: 200, width: '100%', textAlign: 'center', ...useLand(28.15, 0.4, 40)}}>
      <Headline y={0} size={120} lines={[{text: 'LATE 1992'}, {text: 'EAST SAN JOSE', gold: true}]} />
    </div>
    <FounderMini x={30} y={560} w={320} h={330} at={wordStart('Huang', 8)} kind="mono" name="JENSEN HUANG" sub="LSI LOGIC / AMD" />
    <FounderMini x={380} y={560} w={320} h={330} at={wordStart('Chris', 8)} kind="img" img="jensen/founder_malachowsky.png" name="CHRIS MALACHOWSKY" sub="SUN MICROSYSTEMS" />
    <FounderMini x={730} y={560} w={320} h={330} at={wordStart('Priem', 8)} kind="img" img="jensen/founder_priem.png" name="CURTIS PRIEM" sub="IBM / SUN" />
    <div style={{position: 'absolute', top: 1460, width: '100%', display: 'flex', justifyContent: 'center', ...useLand(33.0, 0.4, 30)}}>
      <Chip>SKETCHING A BET ON GRAPHICS CHIPS</Chip>
    </div>
  </>
);

const FounderMini: React.FC<{
  x: number; y: number; w: number; h: number; at: number;
  kind: 'mono' | 'img'; img?: string; name: string; sub: string;
}> = ({x, y, w, h, at, kind, img, name, sub}) => {
  const s = useLand(at, 0.45, 50);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, background: PANEL, border: `2px solid ${CARD_BORDER}`, borderRadius: 18, overflow: 'hidden', boxShadow: '0 16px 40px rgba(0,0,0,0.5)', ...s}}>
      {kind === 'img' && img ? (
        <Img src={staticFile(img)} style={{width: '100%', height: '62%', objectFit: 'cover', objectPosition: 'center 18%'}} />
      ) : (
        <div style={{width: '100%', height: '62%', background: 'rgba(245,197,24,0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Bebas Neue, sans-serif', fontSize: 110, color: GOLD}}>JH</div>
      )}
      <div style={{padding: '12px 14px'}}>
        <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 22, letterSpacing: 1, color: TEXT, lineHeight: 1.15}}>{name}</div>
        <div style={{marginTop: 6, fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 19, letterSpacing: 1, color: GOLD}}>{sub}</div>
      </div>
    </div>
  );
};

/** C8b CH.2 S8b 33.74–38.25 — three founder cards fanned, data strip below (booth is the scene background, not a card). */
const C8b: React.FC = () => (
  <>
    <Pill>CHAPTER 2 — THE BOOTH</Pill>
    <div style={{position: 'absolute', top: 200, width: '100%', textAlign: 'center', ...useLand(33.74, 0.4, 40)}}>
      <Headline y={0} size={120} lines={[{text: 'THREE ENGINEERS'}, {text: 'ONE BOOTH', gold: true}]} />
    </div>
    <FounderMini x={30} y={460} w={320} h={520} at={33.74} kind="mono" name="JENSEN HUANG" sub="LSI LOGIC / AMD" />
    <FounderMini x={380} y={460} w={320} h={520} at={33.9} kind="img" img="jensen/founder_malachowsky.png" name="CHRIS MALACHOWSKY" sub="SUN MICROSYSTEMS" />
    <FounderMini x={730} y={460} w={320} h={520} at={34.05} kind="img" img="jensen/founder_priem.png" name="CURTIS PRIEM" sub="IBM / SUN" />
    <div style={{position: 'absolute', left: 90, top: 1040, width: 900, display: 'flex', gap: 18, ...useLand(34.2, 0.45, 40)}}>
      {[
        {v: '1992', l: 'THE YEAR'},
        {v: '3', l: 'FOUNDERS'},
        {v: '1', l: 'NAPKIN SKETCH'},
      ].map((it) => (
        <div key={it.l} style={{flex: 1, background: PANEL, border: `2px solid ${CARD_BORDER}`, borderRadius: 16, padding: '26px 16px', textAlign: 'center', boxShadow: '0 16px 40px rgba(0,0,0,0.5)'}}>
          <div style={{fontFamily: 'Bebas Neue, sans-serif', fontSize: 84, color: GOLD, lineHeight: 1}}>{it.v}</div>
          <div style={{marginTop: 10, fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 22, letterSpacing: 2, color: TEXT}}>{it.l}</div>
        </div>
      ))}
    </div>
    <div style={{position: 'absolute', top: 1400, width: '100%', display: 'flex', justifyContent: 'center', ...useLand(36.0, 0.4, 30)}}>
      <Chip gold>LATE 1992 · THE BET ON GRAPHICS CHIPS</Chip>
    </div>
  </>
);

/** C9 CH.2 S9 38.80–44.52 — "5 APRIL 1993" stamp + $40,000 counter + NVIDIA born. */
const C9: React.FC = () => {
  const v = useRoll(41.2, 1.51, 0, 40000);
  return (
    <>
      <Pill>CHAPTER 2 — THE BOOTH</Pill>
      <div style={{position: 'absolute', top: 200, width: '100%', textAlign: 'center', ...useLand(38.8, 0.4, 40)}}>
        <Headline y={0} size={150} lines={[{text: 'NVIDIA', gold: true}, {text: 'WAS BORN'}]} />
      </div>
      <Stamp text="5 APRIL 1993" x={300} y={600} at={38.8} color={RED} size={96} />
      <div style={{position: 'absolute', top: 830, width: '100%', textAlign: 'center', ...useLand(41.2, 0.4, 30)}}>
        <div style={{fontFamily: 'Bebas Neue, sans-serif', fontSize: 150, color: GOLD, letterSpacing: 2}}>${fmtFull(v)}</div>
        <div style={{marginTop: 8}}><Chip>IN THE BANK · TO START THE COMPANY</Chip></div>
      </div>
      <div style={{position: 'absolute', top: 1180, width: '100%', display: 'flex', justifyContent: 'center', ...useLand(43.0, 0.5, 40)}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 24, background: PANEL, border: `2px solid ${GOLD_DIM}`, borderRadius: 20, padding: '18px 30px'}}>
          <Img src={staticFile('jensen/nvidia_eye.png')} style={{width: 130, height: 130, objectFit: 'cover', borderRadius: 12}} />
          <div style={{textAlign: 'left'}}>
            <div style={{fontFamily: 'Bebas Neue, sans-serif', fontSize: 72, color: TEXT, letterSpacing: 3, lineHeight: 1}}>NVIDIA</div>
            <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 26, letterSpacing: 2, color: GOLD}}>FOUNDED · SUNNYVALE, CALIFORNIA</div>
          </div>
        </div>
      </div>
    </>
  );
};

/* ---------------- Chapter 3 + verdict ---------------- */

/** C10 CH.3 S10 44.62–48.92 — GeForce 256 card + FIRST GPU stamp. */
const C10: React.FC = () => (
  <>
    <Pill at={44.62}>CHAPTER 3 — GPU TO AI EMPIRE</Pill>
    <div style={{position: 'absolute', top: 200, width: '100%', textAlign: 'center', ...useLand(44.62, 0.4, 40)}}>
      <Headline y={0} size={130} lines={[{text: 'GEFORCE 256'}, {text: '1999', gold: true}]} />
    </div>
    <Card x={190} y={430} w={700} h={980} img="jensen/geforce256.png" label="GEFORCE 256" sub="THE FIRST GPU · OCT 1999" at={44.62} objectPosition="center center" rotate={-2} goldBorder />
    <Stamp text="FIRST GPU" x={560} y={380} at={46.2} color={RED} size={80} />
  </>
);

/** C11 CH.3 S11 48.92–54.42 — CUDA panel + native typed code lines. */
const C11: React.FC = () => {
  const code = [
    {line: 'cudaMalloc(&data, size);', at: 49.5},
    {line: 'ai_kernel<<<grid, block>>>(data);', at: 50.6},
    {line: '// graphics chips → AI machines', at: 51.8},
  ];
  return (
    <>
      <Pill>CHAPTER 3 — GPU TO AI EMPIRE</Pill>
      <div style={{position: 'absolute', top: 200, width: '100%', textAlign: 'center', ...useLand(48.92, 0.4, 40)}}>
        <Headline y={0} size={110} lines={[{text: 'SOFTWARE THAT TURNED'}, {text: 'GRAPHICS INTO AI', gold: true}]} />
      </div>
      <Card x={90} y={440} w={900} h={660} img="jensen/cuda_panel.png" label="CUDA · 2006" sub="NEURAL SYNTHESIS" at={48.92} objectPosition="center center" />
      <div style={{position: 'absolute', left: 90, top: 1140, width: 900, background: '#0A0F1A', border: `2px solid ${CARD_BORDER}`, borderRadius: 16, padding: '24px 30px', boxSizing: 'border-box'}}>
        {code.map((c) => {
          const s = useLand(c.at, 0.35, 20);
          return (
            <div key={c.line} style={{fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 34, color: c.line.startsWith('//') ? GOLD : '#7BE3C8', lineHeight: 1.5, ...s}}>
              {c.line}
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', top: 1420, width: '100%', display: 'flex', justifyContent: 'center', ...useLand(52.8, 0.4, 30)}}>
        <Chip>CUDA · 2006 — GPUS BECOME AI MACHINES</Chip>
      </div>
    </>
  );
};

/** Market-cap ladder (R-11/R-13): rows light at the measured comma pauses, values roll. */
const Ladder: React.FC<{at: number}> = ({at}) => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  const rollVal = (atT: number, dur: number, from: number, to: number) => {
    if (t < atT) return from;
    return from + (to - from) * easeOutCubic(clamp01((t - atT) / dur));
  };
  const rows = [
    {val: 1, label: '$1 TRILLION', date: '2023', lightAt: 55.08},
    {val: 2, label: '$2 TRILLION', date: 'FEB 2024', lightAt: 57.24},
    {val: 3, label: '$3 TRILLION', date: 'JUN 2024', lightAt: 59.29},
    {val: 4, label: '$4 TRILLION', date: 'JUL 2025', lightAt: 61.26},
  ];
  const s = useLand(at, 0.5, 50);
  return (
    <div style={{position: 'absolute', left: 90, top: 420, width: 900, background: PANEL, border: `2px solid ${CARD_BORDER}`, borderRadius: 24, padding: '28px 32px', boxSizing: 'border-box', boxShadow: '0 24px 60px rgba(0,0,0,0.55)', ...s}}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18}}>
        <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 30, letterSpacing: 3, color: TEXT}}>MARKET CAP · THE CLIMB</div>
        <Chip size={24}>NVIDIA</Chip>
      </div>
      {rows.map((r, i) => {
        const lit = r.lightAt <= t; // lit follows the clock: a rung is unlit (static "$NT" label) until its own comma-pause moment
        const v = lit ? rollVal(r.lightAt, 1.5, i === 0 ? 0 : i, r.val) : 0;
        const barP = lit ? easeOutCubic(clamp01((t - r.lightAt) / 1.5)) : 0;
        return (
          <div key={r.label} style={{display: 'flex', alignItems: 'center', gap: 20, padding: '20px 0', borderTop: i > 0 ? '2px solid rgba(126,156,205,0.22)' : 'none', opacity: lit ? 1 : 0.45}}>
            <div style={{fontFamily: 'Bebas Neue, sans-serif', fontSize: 72, color: lit ? GOLD : '#5A6650', width: 340, letterSpacing: 1}}>
              {lit ? `$${v.toFixed(2)}T` : `$${r.val}T`}
            </div>
            <div style={{flex: 1, height: 16, background: 'rgba(126,156,205,0.2)', borderRadius: 8, overflow: 'hidden'}}>
              <div style={{width: `${barP * 100}%`, height: '100%', background: GOLD, borderRadius: 8}} />
            </div>
            <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 26, letterSpacing: 1, color: lit ? TEXT : '#5A6650', width: 170, textAlign: 'right', whiteSpace: 'nowrap'}}>{r.date}</div>
          </div>
        );
      })}
      <div style={{marginTop: 10, fontFamily: 'Inter, sans-serif', fontWeight: 600, fontSize: 26, color: GOLD}}>SOURCE: MARKET-CAP MILESTONES · 2023–2025</div>
    </div>
  );
};

/** C12a 54.42–57.24 — ladder, rung 1 lights at 55.08. */
const C12a: React.FC = () => (
  <>
    <Pill>CHAPTER 3 — GPU TO AI EMPIRE</Pill>
    <div style={{position: 'absolute', top: 200, width: '100%', textAlign: 'center', ...useLand(54.42, 0.4, 40)}}>
      <Headline y={0} size={130} lines={[{text: 'THE CLIMB'}]} />
    </div>
    <Ladder at={54.42} />
  </>
);
/** C12b 57.24–59.29 — rung 2 lights at 57.24. */
const C12b: React.FC = () => (
  <>
    <Pill>CHAPTER 3 — GPU TO AI EMPIRE</Pill>
    <div style={{position: 'absolute', top: 200, width: '100%', textAlign: 'center'}}>
      <Headline y={0} size={130} lines={[{text: 'THE CLIMB'}]} />
    </div>
    <Ladder at={57.24} />
  </>
);
/** C12c 59.29–64.95 — rungs 3 (59.29) and 4 (61.26) light. */
const C12c: React.FC = () => (
  <>
    <Pill>CHAPTER 3 — GPU TO AI EMPIRE</Pill>
    <div style={{position: 'absolute', top: 200, width: '100%', textAlign: 'center'}}>
      <Headline y={0} size={130} lines={[{text: 'THE CLIMB'}, {text: 'TO $5 TRILLION', gold: true}]} />
    </div>
    <Ladder at={59.29} />
    <div style={{position: 'absolute', top: 1330, width: '100%', display: 'flex', justifyContent: 'center', ...useLand(63.0, 0.4, 30)}}>
      <Chip gold>NEXT STOP: $5 TRILLION · 29 OCT 2025</Chip>
    </div>
  </>
);

/** C13 CH.3 S13–14 64.95–71.46 — $5T counter race (holds the 0.53 s pause) + FIRST IN HISTORY stamp. */
const C13: React.FC = () => {
  // Race: 64.95–67.39 to 85%, HOLD 67.39–67.92 (the pause — no change), 67.92–69.35 to 100%.
  const frame = useCurrentFrame();
  const t = frame / 60;
  let p: number;
  if (t < 64.95) p = 0;
  else if (t < 67.39) p = 0.85 * easeOutCubic((t - 64.95) / 2.44);
  else if (t < 67.92) p = 0.85;
  else p = Math.min(1, 0.85 + 0.15 * easeOutCubic((t - 67.92) / 1.43)); // clamp: unclamped easeOutCubic overshot past $5T (QC defect — showed $5.23T at 71.0s)
  const v = 4e12 + p * 1e12;
  return (
    <>
      <Pill>CHAPTER 3 — GPU TO AI EMPIRE</Pill>
      <div style={{position: 'absolute', top: 200, width: '100%', textAlign: 'center', ...useLand(64.95, 0.4, 40)}}>
        <Headline y={0} size={150} lines={[{text: 'FIVE TRILLION', gold: true}, {text: 'DOLLARS'}]} />
      </div>
      <div style={{position: 'absolute', top: 600, width: '100%', textAlign: 'center'}}>
        <div style={{fontFamily: 'Bebas Neue, sans-serif', fontSize: 104, color: '#FFFFFF', letterSpacing: 2}}>
          ${fmtFull(v)}
        </div>
        <div style={{marginTop: 14}}><Chip>29 OCT 2025 · MARKET CAP</Chip></div>
      </div>
      <Stamp text="FIRST IN HISTORY" x={250} y={900} at={69.7} color={RED} size={88} />
      <div style={{position: 'absolute', top: 1150, width: '100%', display: 'flex', justifyContent: 'center', ...useLand(70.2, 0.4, 30)}}>
        <Chip gold>THE FIRST COMPANY EVER — $5 TRILLION</Chip>
      </div>
    </>
  );
};

/** C14 VERDICT S16 71.54–74.44 — hard cut (morph fallback): dishwasher card → $5T card. */
const C14: React.FC = () => {
  const v = useRoll(71.54, 1.96, 4e12, 5e12);
  return (
    <>
      <Pill at={71.54}>VERDICT</Pill>
      <div style={{position: 'absolute', top: 200, width: '100%', textAlign: 'center', ...useLand(71.54, 0.4, 40)}}>
        <Headline y={0} size={110} lines={[{text: 'FROM WASHING DISHES'}, {text: 'TO FIVE TRILLION DOLLARS', gold: true}]} />
      </div>
      <Card x={60} y={480} w={450} h={700} img="jensen/huang_teen.png" label="DISHWASHER" sub="DENNY'S · 1978" at={71.54} objectPosition="center 22%" />
      <div style={{position: 'absolute', left: 505, top: 780, fontFamily: 'Bebas Neue, sans-serif', fontSize: 110, color: GOLD, ...useLand(72.2, 0.3, 20)}}>→</div>
      <div style={{position: 'absolute', left: 570, top: 480, width: 450, height: 700, background: PANEL, border: `2px solid ${GOLD_DIM}`, borderRadius: 20, padding: '30px 24px', boxSizing: 'border-box', boxShadow: '0 24px 60px rgba(0,0,0,0.55)', ...useLand(71.9, 0.5, 50)}}>
        <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 28, letterSpacing: 3, color: GOLD}}>NVIDIA · MARKET CAP</div>
        <div style={{marginTop: 26, fontFamily: 'Bebas Neue, sans-serif', fontSize: 132, color: '#FFFFFF', lineHeight: 1, letterSpacing: 1}}>${(v / 1e12).toFixed(2)}T</div>
        <div style={{marginTop: 10, fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 28, color: GOLD}}>${fmtFull(v)}</div>
        <div style={{marginTop: 18, fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 28, color: TEXT, lineHeight: 1.4}}>Five trillion dollars.<br />The first company<br />in history.</div>
        <div style={{marginTop: 26}}><Chip>29 OCT 2025</Chip></div>
        <div style={{position: 'absolute', left: 24, right: 24, bottom: 30, borderTop: '2px solid rgba(126,156,205,0.3)', paddingTop: 18, display: 'flex', justifyContent: 'space-between'}}>
          <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 22, letterSpacing: 1, color: GOLD, whiteSpace: 'nowrap'}}>NASDAQ: NVDA</div>
          <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 22, letterSpacing: 1, color: TEXT, whiteSpace: 'nowrap'}}>FOUNDED 1993</div>
        </div>
      </div>
    </>
  );
};

/** C15 VERDICT S17–18 74.44–78.04 — question types on; end card starts sliding up at 76.29. */
const C15: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  const q = 'WHAT DOES HE BUILD NEXT?';
  const n = Math.floor(clamp01((t - 74.44) / 2.6) * q.length);
  const cursor = Math.floor(t * 2) % 2 === 0 ? '▌' : ' ';
  const endY = t < 76.29 ? 1920 : 1920 - easeOutCubic(clamp01((t - 76.29) / 1.75)) * 460;
  return (
    <>
      <Pill>VERDICT</Pill>
      <div style={{position: 'absolute', left: 90, top: 460, width: 900, height: 560, background: PANEL, border: `2px solid ${GOLD_DIM}`, borderRadius: 24, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px', boxSizing: 'border-box', ...useLand(74.44, 0.5, 50)}}>
        <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 30, letterSpacing: 4, color: GOLD, marginBottom: 28}}>THE QUESTION</div>
        <div style={{fontFamily: 'Bebas Neue, sans-serif', fontSize: 118, color: TEXT, lineHeight: 1.05, textAlign: 'center', letterSpacing: 2}}>
          {q.slice(0, n)}
          <span style={{color: GOLD}}>{cursor}</span>
        </div>
      </div>
      {/* End card peeking up (native panel — channel_card.png is NOT used: its baked SUBSCRIBE would double the native button). */}
      <div style={{position: 'absolute', left: 90, top: endY, width: 900, height: 460, borderRadius: 20, overflow: 'hidden', border: `2px solid ${GOLD_DIM}`, background: PANEL, display: 'flex', alignItems: 'center', gap: 26, padding: '0 40px', boxSizing: 'border-box'}}>
        <CameraGlyph size={120} />
        <div>
          <div style={{fontFamily: 'Bebas Neue, sans-serif', fontSize: 64, color: TEXT, letterSpacing: 2, lineHeight: 1}}>ON TOP DOCUMENTARY</div>
          <div style={{marginTop: 12, display: 'inline-block', background: 'rgba(245,197,24,0.14)', border: `2px solid ${GOLD}`, borderRadius: 999, padding: '10px 22px', fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 28, letterSpacing: 3, color: GOLD}}>SUBSCRIBE</div>
        </div>
      </div>
    </>
  );
};

/** Gold camera glyph (native SVG — the channel_card.png baked SUBSCRIBE is never shown). */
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

/** C16 VERDICT S19 78.04–81.63 — end card + native SUBSCRIBE button filling gold on "Documentary". */
const C16: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  const fill = easeOutCubic(clamp01((t - 78.04) / 2.6));
  const pulse = t >= 79.0 && t < 79.5 ? 1 + 0.25 * Math.sin(((t - 79.0) / 0.5) * Math.PI) : 1;
  return (
    <>
      <Pill>VERDICT</Pill>
      <div style={{position: 'absolute', top: 190, width: '100%', textAlign: 'center', ...useLand(78.04, 0.4, 40)}}>
        <Headline y={0} size={96} lines={[{text: 'SUBSCRIBE FOR MORE STORIES'}]} />
      </div>
      <div style={{position: 'absolute', left: 90, top: 360, width: 900, height: 1080, borderRadius: 24, overflow: 'hidden', border: `2px solid ${GOLD_DIM}`, background: PANEL, boxShadow: '0 24px 60px rgba(0,0,0,0.55)', display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 90, boxSizing: 'border-box', ...useLand(78.04, 0.5, 60)}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
          <CrownGlyph size={52} />
          <span style={{fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 30, letterSpacing: 4, color: TEXT}}>ON TOP DOCUMENTARY</span>
        </div>
        <div style={{marginTop: 56}}><CameraGlyph size={210} /></div>
        <div style={{marginTop: 44, fontFamily: 'Bebas Neue, sans-serif', fontSize: 92, color: TEXT, letterSpacing: 3, lineHeight: 1, textAlign: 'center'}}>ON TOP<br />DOCUMENTARY</div>
        <div style={{marginTop: 22, fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 30, letterSpacing: 2, color: GOLD}}>MORE STORIES · EVERY CHAPTER</div>
        {/* Native animated SUBSCRIBE button (fills gold as the VO ends). */}
        <div style={{marginTop: 64, width: 600, height: 116, borderRadius: 16, overflow: 'hidden', border: `3px solid ${GOLD}`, background: 'rgba(5,8,15,0.9)', position: 'relative'}}>
          <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${fill * 100}%`, background: GOLD}} />
          <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Bebas Neue, sans-serif', fontSize: 72, letterSpacing: 4, color: fill > 0.5 ? '#0B0F19' : '#FFFFFF'}}>
            SUBSCRIBE
          </div>
        </div>
        <div style={{marginTop: 40, transform: `scale(${pulse})`, display: 'flex', alignItems: 'center', gap: 14}}>
          <svg width={54} height={54} viewBox="0 0 24 24" fill={GOLD}>
            <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5S10.5 3.17 10.5 4v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z" />
          </svg>
          <span style={{fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 30, letterSpacing: 2, color: TEXT}}>TAP THE BELL FOR THE NEXT STORY</span>
        </div>
      </div>
    </>
  );
};

export const JensenShort: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  return (
    <AbsoluteFill style={{background: BG, fontFamily: 'Inter, sans-serif'}}>
      <SceneBackground />
      {t < 1.5 ? <C1 /> :
       t < 4.65 ? <C2 /> :
       t < 8.0 ? <C3 /> :
       t < 11.8 ? <C4 /> :
       t < 16.95 ? <C5 /> :
       t < 19.95 ? <C6 /> :
       t < 24.3 ? <C7a /> :
       t < 28.0 ? <C7b /> :
       t < 33.74 ? <C8a /> :
       t < 38.25 ? <C8b /> :
       t < 44.52 ? <C9 /> :
       t < 48.92 ? <C10 /> :
       t < 54.42 ? <C11 /> :
       t < 57.24 ? <C12a /> :
       t < 59.29 ? <C12b /> :
       t < 64.95 ? <C12c /> :
       t < 71.46 ? <C13 /> :
       t < 74.44 ? <C14 /> :
       t < 78.04 ? <C15 /> : <C16 />}
      <CaptionBar />
    </AbsoluteFill>
  );
};
