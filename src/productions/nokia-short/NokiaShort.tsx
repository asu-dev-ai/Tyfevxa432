import React from 'react';
import {AbsoluteFill, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Caption, B, R} from '../../components/Caption';
import {Counter} from '../../components/Counter';
import {ProgressTimeline} from '../../components/ProgressTimeline';
import {Dots, Motes, Orb, Sweep, EASE, clamp01, easeOutCubic, lerp, prog} from '../../components/lib';
import {C, BEBAS, INTER} from './theme';
import {Coin, Cracks, Crown, FinlandMap, PhoneGlyph} from './art';

// NOKIA CH1 — 36s vertical Short (1080x1920, 30fps, 1080 frames).
// VO = the film's own Ch1 audio 0:00–31.05 (LOCKED, extracted, padded with
// silence to 36s for the question tail). Visuals are timed to the measured
// word timings of that audio (vo_words.json in the production folder).
// Audio is NOT in this composition: the silent render is mixed with the VO +
// hand-built SFX map by tools/sfx/mix-sfx.mjs (target shorts, -14 LUFS).

export const NOKIA_SHORT_FRAMES = 1080; // 36.0s

const useT = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {frame, fps, t: frame / fps};
};

const mixHex = (a: string, b: string, p: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * p)).join(',')})`;
};

const Chip: React.FC<{children: React.ReactNode; at: number; top: number; color?: string}> = ({children, at, top, color = C.amber}) => {
  const {frame, fps} = useT();
  const s = spring({frame: frame - Math.round(at * fps), fps, config: {damping: 14, stiffness: 220, mass: 0.9}});
  if (s <= 0) return null;
  return (
    <div style={{position: 'absolute', top, width: '100%', textAlign: 'center', zIndex: 8}}>
      <span style={{
        display: 'inline-block', fontFamily: INTER, fontWeight: 700, fontSize: 34,
        letterSpacing: 5, color, background: 'rgba(10,15,28,0.72)', border: `2px solid ${C.line}`,
        borderRadius: 999, padding: '12px 30px',
        opacity: Math.min(1, s * 1.6), transform: `scale(${interpolate(s, [0, 1], [0.6, 1])})`,
      }}>{children}</span>
    </div>
  );
};

const Kicker: React.FC<{children: React.ReactNode; at: number; top: number; color?: string}> = ({children, at, top, color = C.muted}) => {
  const {frame, fps} = useT();
  const o = lerp(frame, [at * fps, (at + 0.4) * fps], [0, 1], EASE.sineOut);
  if (o <= 0) return null;
  return (
    <div style={{position: 'absolute', top, width: '100%', textAlign: 'center', fontFamily: INTER,
      fontWeight: 700, fontSize: 36, letterSpacing: 7, color, opacity: o, zIndex: 8}}>{children}</div>
  );
};

// ---------------- Scene A — phone-tile wall hook (film 0.0–5.5) ----------------
const SceneA: React.FC = () => {
  const {frame, fps, t} = useT();
  const cols = 6, rows = 5, tw = 118, th = 227, gx = 20, gy = 16;
  const wallW = cols * tw + (cols - 1) * gx;
  const left0 = (1080 - wallW) / 2, top0 = 118;
  const flareP = prog(t, 3.86, 0.7);
  const flare = Math.sin(Math.min(1, flareP) * Math.PI);
  const h1 = spring({frame: frame - Math.round(2.5 * fps), fps, config: {damping: 15, stiffness: 200}});
  const h2 = spring({frame: frame - Math.round(3.05 * fps), fps, config: {damping: 15, stiffness: 200}});
  const breathe = 1 + 0.018 * Math.sin(t * 1.7);
  return (
    <AbsoluteFill>
      <Chip at={0.3} top={96} color={C.gold}>2007 · THE PEAK</Chip>
      {Array.from({length: cols * rows}).map((_, i) => {
        const r = Math.floor(i / cols), c = i % cols;
        const ord = (i * 29) % (cols * rows);
        const lit = prog(t, 0.35 + (ord / (cols * rows)) * 2.9, 0.4);
        const parity = (r + c) % 2 === 0;
        const glow = lit * (parity ? 0.75 + 0.6 * flare : 0.75);
        return (
          <div key={i} style={{
            position: 'absolute', left: left0 + c * (tw + gx), top: top0 + r * (th + gy),
            transform: `scale(${parity ? 1 + 0.09 * flare : 1})`,
            filter: glow > 0.05 ? `drop-shadow(0 0 ${18 * glow}px rgba(74,144,217,${0.55 * glow}))` : undefined,
          }}>
            <PhoneGlyph width={tw} lit={glow} body={lit > 0.03 ? '#22355A' : C.tileOff} />
          </div>
        );
      })}
      <div style={{position: 'absolute', top: 1406, width: '100%', textAlign: 'center', zIndex: 9, transform: `scale(${breathe})`}}>
        {h1 > 0 && (
          <div style={{fontFamily: BEBAS, fontSize: 98, color: C.ink, lineHeight: 1.02,
            opacity: Math.min(1, h1 * 1.6), transform: `translateY(${interpolate(h1, [0, 1], [46, 0])}px)`}}>
            ALMOST <span style={{color: C.gold}}>1 IN 2</span>
          </div>
        )}
        {h2 > 0 && (
          <div style={{fontFamily: BEBAS, fontSize: 92, color: C.blueBright, lineHeight: 1.02,
            opacity: Math.min(1, h2 * 1.6), transform: `translateY(${interpolate(h2, [0, 1], [46, 0])}px)`}}>
            PHONES ON EARTH
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

// ---------------- Scene B — the ringtone (film 5.5–9.7, local 0–4.2) ----------------
const SceneB: React.FC = () => {
  const {t} = useT();
  const beats = [0.7, 1.4, 2.1, 2.8];
  let vibe = 0;
  for (const b of beats) if (t >= b) vibe += Math.exp(-(t - b) * 6);
  const rot = 0.85 * Math.sin(t * 56) * Math.min(1, vibe);
  const showCount = t >= 1.15;
  return (
    <AbsoluteFill>
      <Kicker at={0.15} top={120}>THE RINGTONE</Kicker>
      {/* waveform ribbon behind the phone */}
      <div style={{position: 'absolute', top: 560, left: 0, width: 1080, height: 260, display: 'flex', alignItems: 'center', gap: 12, opacity: 0.5}}>
        {Array.from({length: 30}).map((_, i) => {
          const h = 60 + 95 * Math.abs(Math.sin(t * 2.3 + i * 0.55)) * (0.65 + 0.35 * Math.sin(t * 1.3 + i * 0.2));
          return <div key={i} style={{width: 24, height: h, borderRadius: 12, background: C.blue}} />;
        })}
      </div>
      {/* expanding rings */}
      {[0, 1, 2].map((k) => {
        const ph = ((t * 0.75 + k / 3) % 1);
        return (
          <div key={k} style={{position: 'absolute', left: '50%', top: 620, width: 380, height: 660,
            marginLeft: -190, marginTop: -330, borderRadius: 90, border: `4px solid ${C.blue}`,
            opacity: (1 - ph) * 0.4, transform: `scale(${0.62 + 0.85 * ph})`}} />
        );
      })}
      <div style={{position: 'absolute', left: '50%', top: 620, marginLeft: -150, marginTop: -290, transform: `rotate(${rot}deg)`, zIndex: 6}}>
        <PhoneGlyph width={300} lit={0.9} body="#22355A" />
      </div>
      {showCount && (
        <div style={{position: 'absolute', top: 1170, width: '100%', textAlign: 'center', zIndex: 8}}>
          <span style={{fontFamily: BEBAS, fontSize: 190, color: C.ink}}>
            <Counter bare to={1.8} from={0} startSec={1.2} durSec={1.25} decimals={1} />
          </span>
          <span style={{fontFamily: BEBAS, fontSize: 84, color: C.gold}}> BILLION</span>
        </div>
      )}
      <Chip at={2.88} top={1470}>TIMES A DAY</Chip>
    </AbsoluteFill>
  );
};

// ---------------- Scene C — €303B carries a country (film 9.7–15.6, local 0–5.9) ----------------
const SceneC: React.FC = () => {
  const {frame, fps, t} = useT();
  const mapP = lerp(frame, [3.48 * fps, 4.3 * fps], [0, 1], EASE.power2Out);
  return (
    <AbsoluteFill>
      <Kicker at={0.3} top={150}>PEAK MARKET VALUE · MAY 2000</Kicker>
      <div style={{position: 'absolute', left: '50%', top: 560, width: 900, height: 480, marginLeft: -450, marginTop: -240,
        borderRadius: '50%', background: C.deepBlue, filter: 'blur(110px)', opacity: 0.55}} />
      {t >= 0.75 && (
        <div style={{position: 'absolute', top: 400, width: '100%', textAlign: 'center', zIndex: 7}}>
          <div style={{fontFamily: BEBAS, fontSize: 218, lineHeight: 1, color: C.ink}}>
            <span style={{color: C.gold}}>€</span>
            <Counter bare to={303} from={0} startSec={0.8} durSec={1.5} />
          </div>
          <div style={{fontFamily: BEBAS, fontSize: 76, color: C.gold, letterSpacing: 10, marginTop: 6}}>BILLION</div>
        </div>
      )}
      <div style={{position: 'absolute', left: '50%', top: 836, marginLeft: -200, zIndex: 5,
        opacity: mapP, transform: `translateY(${560 * (1 - mapP)}px)`}}>
        <FinlandMap width={400} />
      </div>
      <Chip at={3.95} top={1470}>AN ENTIRE COUNTRY ON ITS BACK</Chip>
    </AbsoluteFill>
  );
};

// ---------------- Scene D — the name (film 15.6–17.9, local 0–2.3) ----------------
const SceneD: React.FC = () => {
  const {frame, fps, t} = useT();
  const drawP = 0.5 - 0.5 * Math.cos(Math.PI * prog(t, 0.1, 0.95));
  const s = spring({frame: frame - Math.round(1.12 * fps), fps, config: {damping: 13, stiffness: 190}});
  const sub = lerp(frame, [1.5 * fps, 1.95 * fps], [0, 1], EASE.sineOut);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: '50%', top: 400, marginLeft: -200}}>
        <Crown width={400} drawP={drawP} fillP={drawP * 0.25} />
      </div>
      {s > 0 && (
        <div style={{position: 'absolute', top: 800, width: '100%', textAlign: 'center',
          fontFamily: BEBAS, fontSize: 190, letterSpacing: 30, color: C.ink, zIndex: 7,
          opacity: Math.min(1, s * 1.7), transform: `scale(${interpolate(s, [0, 1], [0.55, 1])})`}}>
          NOKIA
        </div>
      )}
      <Sweep passes={[1.18]} durSec={0.6} top={760} height={260} width={300} />
      {sub > 0 && (
        <div style={{position: 'absolute', top: 1050, width: '100%', textAlign: 'center',
          fontFamily: INTER, fontWeight: 600, fontSize: 36, letterSpacing: 9, color: C.muted, opacity: sub}}>
          THE KING OF PHONES
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------------- Scene E — the fall (film 17.9–24.4, local 0–6.5) ----------------
const SceneE: React.FC = () => {
  const {frame, fps, t} = useT();
  const downP = easeOutCubic(prog(t, 1.8, 2.8));
  const value = Math.round(303 + (5 - 303) * downP);
  const col = mixHex(C.blue, C.red, downP);
  const crackP = prog(t, 1.5, 0.55);
  const slam = spring({frame: frame - Math.round(3.28 * fps), fps, config: {damping: 11, stiffness: 200}});
  const flip = prog(t, 0.15, 0.5);
  const cardIn = lerp(frame, [0.12 * fps, 0.5 * fps], [0, 1], EASE.power2Out);
  return (
    <AbsoluteFill>
      <Kicker at={0.08} top={120}>FIVE YEARS LATER</Kicker>
      <div style={{position: 'absolute', top: 190, width: '100%', textAlign: 'center', perspective: 800, zIndex: 8}}>
        <span style={{display: 'inline-block', fontFamily: BEBAS, fontSize: 74, color: flip < 0.5 ? C.gold : C.red,
          transform: `rotateX(${flip < 0.5 ? flip * 180 : (flip - 1) * 180}deg)`}}>
          {flip < 0.5 ? '2007' : '2012'}
        </span>
      </div>
      <div style={{position: 'absolute', left: '50%', top: 520, width: 900, marginLeft: -450, zIndex: 6,
        background: C.card, border: `2px solid ${C.line}`, borderRadius: 28, padding: '54px 0 44px',
        textAlign: 'center', opacity: cardIn, transform: `translateY(${44 * (1 - cardIn)}px)`}}>
        <div style={{fontFamily: BEBAS, fontSize: 196, lineHeight: 1, color: col, fontVariantNumeric: 'tabular-nums'}}>
          €{value}
          <span style={{fontSize: 84, color: col}}> BILLION</span>
        </div>
        <div style={{fontFamily: INTER, fontWeight: 600, fontSize: 32, letterSpacing: 6, color: C.muted, marginTop: 14}}>
          MARKET VALUE
        </div>
      </div>
      <Cracks p={crackP} />
      {slam > 0 && (
        <div style={{position: 'absolute', top: 1000, width: '100%', textAlign: 'center', zIndex: 9,
          fontFamily: BEBAS, fontSize: 230, color: C.loss,
          opacity: Math.min(1, slam * 1.8), transform: `scale(${interpolate(slam, [0, 1], [1.8, 1])})`,
          textShadow: '0 14px 0 rgba(0,0,0,0.55)'}}>−98%</div>
      )}
      {[5.24, 5.5, 5.76].map((b, i) => {
        const p = prog(t, b, 0.5);
        if (p <= 0) return null;
        const y = -330 * (1 - easeOutCubic(p)) + (p >= 1 ? Math.abs(Math.sin((t - b - 0.5) * 9)) * 10 * Math.exp(-(t - b - 0.5) * 4) : 0);
        return (
          <div key={i} style={{position: 'absolute', left: [352, 486, 620][i], top: 1300, transform: `translateY(${y}px)`, zIndex: 7}}>
            <Coin size={[92, 112, 92][i]} />
          </div>
        );
      })}
      <Chip at={5.42} top={1470} color={C.loss}>SOLD FOR SPARE CHANGE</Chip>
    </AbsoluteFill>
  );
};

// ---------------- Scene F — empire rises, laughs, falls (film 24.4–31.07, local 0–6.67) ----------------
const SceneF: React.FC = () => {
  const {frame, fps, t} = useT();
  const rise = lerp(frame, [1.5 * fps, 3.3 * fps], [0, 1], EASE.sineInOut);
  const fillP = prog(t, 1.6, 1.3);
  const tiltP = prog(t, 4.32, 0.3);
  const shake = t > 4.32 ? 2.4 * Math.sin((t - 4.32) * 42) * Math.exp(-(t - 4.32) * 3.2) : 0;
  const fallP = lerp(frame, [6.06 * fps, 6.62 * fps], [0, 1], EASE.power2In);
  const crownY = 250 * (1 - rise) + 320 * fallP * fallP;
  const crownRot = -15 * tiltP + shake - 40 * fallP;
  const line1 = spring({frame: frame - Math.round(5.35 * fps), fps, config: {damping: 14, stiffness: 200}});
  const line2 = spring({frame: frame - Math.round(6.06 * fps), fps, config: {damping: 12, stiffness: 210}});
  const kick = lerp(frame, [5.2 * fps, 5.6 * fps], [0, 1], EASE.sineOut);
  const tl = prog(t, 0.3, 2.2);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: '50%', top: 520, marginLeft: -175, zIndex: 6,
        transform: `translateY(${crownY}px) rotate(${crownRot}deg)`,
        opacity: 1 - 0.68 * fallP, filter: `grayscale(${fallP}) drop-shadow(0 0 ${26 * fillP}px rgba(245,197,24,${0.5 * fillP * (1 - fallP)}))`}}>
        <Crown width={350} drawP={1} fillP={fillP} />
      </div>
      {kick > 0 && (
        <div style={{position: 'absolute', top: 1210, width: '100%', textAlign: 'center',
          fontFamily: INTER, fontWeight: 700, fontSize: 36, letterSpacing: 12, color: C.gold, opacity: kick}}>NOKIA</div>
      )}
      {line1 > 0 && (
        <div style={{position: 'absolute', top: 1270, width: '100%', textAlign: 'center', fontFamily: BEBAS,
          fontSize: 124, color: C.ink, opacity: Math.min(1, line1 * 1.7),
          transform: `translateY(${interpolate(line1, [0, 1], [40, 0])}px)`}}>THE KING</div>
      )}
      {line2 > 0 && (
        <div style={{position: 'absolute', top: 1400, width: '100%', textAlign: 'center', fontFamily: BEBAS,
          fontSize: 124, opacity: Math.min(1, line2 * 1.7),
          transform: `translateY(${interpolate(line2, [0, 1], [40, 0])}px)`}}>
          <span style={{color: C.ink}}>WHO </span><span style={{color: C.loss}}>FELL</span>
        </div>
      )}
      {/* era timeline strip */}
      <div style={{position: 'absolute', top: 1560, left: 90, width: 900, zIndex: 5}}>
        <div style={{position: 'relative', height: 6, background: C.line, borderRadius: 3}}>
          <div style={{position: 'absolute', left: 0, top: 0, height: 6, width: `${tl * 100}%`, background: C.blue, borderRadius: 3}} />
          <div style={{position: 'absolute', left: `${0.882 * tl * 100}%`, top: -9, width: 24, height: 24, borderRadius: '50%',
            background: C.gold, boxShadow: `0 0 ${14 + 8 * Math.sin(t * 3)}px rgba(245,197,24,0.8)`}} />
        </div>
        <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 14,
          fontFamily: INTER, fontWeight: 600, fontSize: 28, color: C.muted}}>
          <span>1865</span><span style={{color: C.gold}}>2007</span><span>TODAY</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------- Tail — closing question + end plate (film 31.07–36.0, local 0–4.93) ----------------
const Tail: React.FC = () => {
  const {frame, fps, t} = useT();
  const qOut = lerp(frame, [2.95 * fps, 3.3 * fps], [1, 0], EASE.sineIn);
  const plate = lerp(frame, [3.15 * fps, 3.6 * fps], [0, 1], EASE.sineOut);
  const l1 = spring({frame: frame - Math.round(0.35 * fps), fps, config: {damping: 14, stiffness: 200}});
  const l2 = spring({frame: frame - Math.round(0.85 * fps), fps, config: {damping: 14, stiffness: 200}});
  const sub = lerp(frame, [1.55 * fps, 1.95 * fps], [0, 1], EASE.sineOut);
  return (
    <AbsoluteFill>
      <div style={{opacity: qOut}}>
        <Chip at={0.25} top={520}>BE HONEST</Chip>
        {l1 > 0 && (
          <div style={{position: 'absolute', top: 660, width: '100%', textAlign: 'center', fontFamily: BEBAS,
            fontSize: 104, color: C.ink, opacity: Math.min(1, l1 * 1.7),
            transform: `translateY(${interpolate(l1, [0, 1], [44, 0])}px)`}}>COULD NOKIA HAVE</div>
        )}
        {l2 > 0 && (
          <div style={{position: 'absolute', top: 776, width: '100%', textAlign: 'center', fontFamily: BEBAS,
            fontSize: 104, opacity: Math.min(1, l2 * 1.7),
            transform: `translateY(${interpolate(l2, [0, 1], [44, 0])}px)`}}>
            <span style={{color: C.ink}}>BEATEN THE </span><span style={{color: C.blueBright}}>iPHONE?</span>
          </div>
        )}
        {sub > 0 && (
          <div style={{position: 'absolute', top: 930, width: '100%', textAlign: 'center',
            fontFamily: INTER, fontWeight: 600, fontSize: 40, color: C.amber, opacity: sub}}>
            Drop your answer in the comments.
          </div>
        )}
      </div>
      {plate > 0 && (
        <div style={{position: 'absolute', inset: 0, opacity: plate, transform: `translateY(${26 * (1 - plate)}px)`}}>
          <div style={{position: 'absolute', left: '50%', top: 600, marginLeft: -65}}>
            <Crown width={130} drawP={1} fillP={0.9} />
          </div>
          <div style={{position: 'absolute', top: 760, width: '100%', textAlign: 'center',
            fontFamily: BEBAS, fontSize: 68, letterSpacing: 8, color: C.ink}}>ON TOP DOCUMENTARY</div>
          <div style={{position: 'absolute', top: 880, left: '50%', marginLeft: -180, width: 360, height: 3, background: C.line}} />
          <div style={{position: 'absolute', top: 930, width: '100%', textAlign: 'center',
            fontFamily: INTER, fontWeight: 600, fontSize: 31, letterSpacing: 5, color: C.muted}}>
            FULL STORY ON THIS CHANNEL
          </div>
          <div style={{position: 'absolute', top: 990, width: '100%', textAlign: 'center',
            fontFamily: BEBAS, fontSize: 76, color: C.gold}}>NOKIA — THE KING WHO FELL</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------------- Shell ----------------
const MOTES = [
  {size: 5, top: 240, left: 140}, {size: 4, top: 420, left: 920}, {size: 6, top: 1050, left: 200},
  {size: 4, top: 900, left: 880}, {size: 5, top: 1500, left: 520}, {size: 3, top: 300, left: 640},
  {size: 4, top: 1700, left: 120}, {size: 5, top: 1250, left: 950},
];

export const NokiaShort: React.FC = () => {
  const frame = useCurrentFrame();
  const driftP = lerp(frame, [0, NOKIA_SHORT_FRAMES], [0, 1], EASE.sineInOut);
  const cam = `translate(${(-9 + 18 * driftP).toFixed(2)}px, ${(5 - 10 * driftP).toFixed(2)}px) scale(${(1.05 + 0.028 * driftP).toFixed(4)})`;
  return (
    <AbsoluteFill style={{backgroundColor: C.bg, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: -46, transform: cam}}>
        <Dots />
        <Orb size={820} color="rgba(18,65,145,0.65)" drift={{x: 54, y: 26, durSec: 27}} style={{top: -300, left: -240}} opacity={0.34} />
        <Orb size={700} color="rgba(229,72,77,0.5)" drift={{x: -44, y: -30, durSec: 33}} style={{bottom: -280, right: -200}} opacity={0.13} />
        <Motes motes={MOTES} durSec={3.6} />
        <Sequence from={0} durationInFrames={165}><SceneA /></Sequence>
        <Sequence from={165} durationInFrames={126}><SceneB /></Sequence>
        <Sequence from={291} durationInFrames={177}><SceneC /></Sequence>
        <Sequence from={468} durationInFrames={69}><SceneD /></Sequence>
        <Sequence from={537} durationInFrames={195}><SceneE /></Sequence>
        <Sequence from={732} durationInFrames={200}><SceneF /></Sequence>
        <Sequence from={932} durationInFrames={148}><Tail /></Sequence>
      </div>
      {/* cinematic light pass — one slow sheen across the whole Short */}
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none'}}>
        <div style={{position: 'absolute', top: '-20%', height: '140%', width: 520,
          left: `${-32 + 150 * driftP}%`, transform: 'rotate(14deg)',
          background: 'linear-gradient(90deg, rgba(255,240,214,0) 0%, rgba(255,240,214,0.05) 50%, rgba(255,240,214,0) 100%)'}} />
      </div>
      {/* ---- overlay (never camera-moved) ---- */}
      <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 60}}>
        <Caption startSec={0.0} endSec={5.24}>
          In <B>2007</B>, one company sold almost <B>every second phone</B> on Earth.
        </Caption>
        <Caption startSec={5.54} endSec={9.52}>
          Its ringtone was heard <B>1.8 billion</B> times a day.
        </Caption>
        <Caption startSec={9.74} endSec={15.36}>
          It was worth more than <B>300 billion euros</B> — and it carried an <B>entire country</B> on its back.
        </Caption>
        <Caption startSec={15.7} endSec={17.06}>
          Its name was <B>Nokia</B>.
        </Caption>
        <Caption startSec={17.92} endSec={24.38}>
          Five years later, <R>98% of that value was gone</R> — and the king of phones was sold for <B>spare change</B>.
        </Caption>
        <Caption startSec={24.38} endSec={30.8}>
          This is how the <B>greatest empire</B> in mobile history rose, laughed at the future — and <R>fell</R>.
        </Caption>
        <ProgressTimeline variant="short" startSec={0.2} endSec={35.8}
          years={[
            {label: '1865', left: 56},
            {label: '2000', left: '37%', center: true},
            {label: '2007', left: '66%', center: true},
            {label: '2012', right: 56},
          ]} />
      </div>
    </AbsoluteFill>
  );
};
