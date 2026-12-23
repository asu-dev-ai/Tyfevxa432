import React from 'react';
import {AbsoluteFill, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Caption, B, R} from '../../components/Caption';
import {Counter} from '../../components/Counter';
import {Dots, Motes, Orb, EASE, clamp01, easeOutCubic, lerp, prog} from '../../components/lib';
import {Crown, PhoneGlyph} from '../nokia-short/art';
import {C, BEBAS, INTER} from './theme';
import {BottleGlyph, CanGlyph, DotGlobe, WarChart} from './art';

// COCA-COLA SHORT — "The Blunder That Saved Coca-Cola" — 39.80s vertical
// (1080x1920, 30fps, 1194 frames). Hook type: CONTRADICTION.
// VO generated FIRST (ronan, beats conformed to channel pace); visuals timed
// to silencedetect-measured speech windows (see VISUAL_PLAN.md in the
// production folder). Audio is NOT in this composition: the silent render is
// mixed with VO + hand-built SFX map by tools/sfx/mix-sfx.mjs (target shorts).

export const COKE_SHORT_FRAMES = 1194; // 39.80s

const useT = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {frame, fps, t: frame / fps};
};

const Chip: React.FC<{children: React.ReactNode; at: number; top: number; color?: string}> = ({children, at, top, color = C.amber}) => {
  const {frame, fps} = useT();
  const s = spring({frame: frame - Math.round(at * fps), fps, config: {damping: 14, stiffness: 220, mass: 0.9}});
  if (s <= 0) return null;
  return (
    <div style={{position: 'absolute', top, width: '100%', textAlign: 'center', zIndex: 8}}>
      <span style={{
        display: 'inline-block', fontFamily: INTER, fontWeight: 700, fontSize: 34,
        letterSpacing: 5, color, background: 'rgba(16,6,8,0.78)', border: `2px solid ${C.line}`,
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

// ---------------- S1 — contradiction hook (0.00–6.63) ----------------
const Scene1: React.FC = () => {
  const {frame, fps, t} = useT();
  const year = spring({frame: frame - Math.round(0.35 * fps), fps, config: {damping: 13, stiffness: 190}});
  const flip1 = prog(t, 1.45, 0.55); // can card flips in
  const flip2 = prog(t, 4.55, 0.55); // contradiction flip
  const blunder = spring({frame: frame - Math.round(2.2 * fps), fps, config: {damping: 12, stiffness: 210}});
  const smart = spring({frame: frame - Math.round(4.78 * fps), fps, config: {damping: 14, stiffness: 200}});
  const cardRot = flip2 < 0.5 ? easeOutCubic(flip1) * 90 - 90 + flip2 * 180 : -90 + 90 + (flip2 - 0.5) * 2 * 90 - 90 + 90;
  const rotY = flip2 <= 0 ? -90 + 90 * easeOutCubic(flip1) : flip2 < 0.5 ? -180 * flip2 : -180 + 180 * (flip2 - 0.5) * 2;
  void cardRot;
  const showBack = flip2 >= 0.5;
  return (
    <AbsoluteFill>
      {/* can-tile backdrop — fix pass: rows respaced so the bottom row clears the
          blunder text, the top row is dimmed behind the year, and dark radial
          plates sit behind both text zones so nothing collides with the cans */}
      {Array.from({length: 20}).map((_, i) => {
        const r = Math.floor(i / 5), c = i % 5;
        const lit = prog(t, 0.25 + ((i * 13) % 20) * 0.09, 0.5);
        const zoneDim = r === 0 ? 0.5 : r === 3 ? 0.6 : 1;
        return (
          <div key={i} style={{position: 'absolute', left: 66 + c * 196, top: 120 + r * 425, opacity: (0.16 + 0.3 * lit) * zoneDim}}>
            <CanGlyph width={92} dim={1 - lit} />
          </div>
        );
      })}
      <div style={{position: 'absolute', top: 110, left: 0, width: '100%', height: 230, zIndex: 6,
        background: 'radial-gradient(ellipse 62% 100% at 50% 50%, rgba(8,3,5,0.74), rgba(8,3,5,0) 72%)'}} />
      <div style={{position: 'absolute', top: 1010, left: 0, width: '100%', height: 430, zIndex: 8,
        background: 'radial-gradient(ellipse 68% 100% at 50% 50%, rgba(8,3,5,0.72), rgba(8,3,5,0) 74%)'}} />
      {year > 0 && (
        <div style={{position: 'absolute', top: 150, width: '100%', textAlign: 'center', zIndex: 7,
          fontFamily: BEBAS, fontSize: 150, color: C.ink, letterSpacing: 14,
          opacity: Math.min(1, year * 1.7), transform: `translateY(${interpolate(year, [0, 1], [50, 0])}px)`}}>
          1985
        </div>
      )}
      <div style={{position: 'absolute', left: '50%', top: 400, marginLeft: -140, perspective: 900, zIndex: 6}}>
        <div style={{transform: `rotateY(${rotY}deg)`, transformStyle: 'preserve-3d'}}>
          {showBack ? (
            <div style={{width: 280, height: 532, borderRadius: 30, background: C.card, border: `3px solid ${C.gold}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <span style={{fontFamily: BEBAS, fontSize: 300, color: C.gold}}>?</span>
            </div>
          ) : (
            <CanGlyph width={280} />
          )}
        </div>
      </div>
      {blunder > 0 && flip2 < 0.5 && (
        <div style={{position: 'absolute', top: 1055, width: '100%', textAlign: 'center', zIndex: 9,
          opacity: Math.min(1, blunder * 1.8) * (1 - flip2 * 2),
          transform: `scale(${interpolate(blunder, [0, 1], [1.7, 1])})`}}>
          <div style={{fontFamily: BEBAS, fontSize: 118, color: C.ink, lineHeight: 1}}>THE BIGGEST</div>
          <div style={{fontFamily: BEBAS, fontSize: 150, color: C.redBright, lineHeight: 1}}>BLUNDER</div>
          <div style={{fontFamily: INTER, fontWeight: 700, fontSize: 34, letterSpacing: 6, color: C.muted, marginTop: 10}}>
            IN BUSINESS HISTORY
          </div>
        </div>
      )}
      {smart > 0 && (
        <div style={{position: 'absolute', top: 1055, width: '100%', textAlign: 'center', zIndex: 9,
          opacity: Math.min(1, smart * 1.7), transform: `translateY(${interpolate(smart, [0, 1], [44, 0])}px)`}}>
          <div style={{fontFamily: BEBAS, fontSize: 110, color: C.ink, lineHeight: 1.02}}>OR ITS</div>
          <div style={{fontFamily: BEBAS, fontSize: 128, color: C.gold, lineHeight: 1.02}}>SMARTEST MOVE</div>
          <div style={{fontFamily: BEBAS, fontSize: 110, color: C.ink, lineHeight: 1.02}}>EVER?</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------------- S2 — cola wars chart (6.63–11.14, local 0–4.51) ----------------
const Scene2: React.FC = () => {
  const {t} = useT();
  const p1 = prog(t, 0.4, 2.2);
  const p2 = prog(t, 0.65, 2.2);
  return (
    <AbsoluteFill>
      <Kicker at={0.15} top={130}>THE COLA WARS · BLIND TASTE TESTS</Kicker>
      <div style={{position: 'absolute', left: '50%', top: 460, marginLeft: -450, zIndex: 5}}>
        <WarChart width={900} p1={easeOutCubic(p1)} p2={easeOutCubic(p2)} />
      </div>
      <div style={{position: 'absolute', top: 1080, width: '100%', textAlign: 'center', zIndex: 7}}>
        <div style={{fontFamily: BEBAS, fontSize: 92, color: C.ink}}>PEPSI KEPT <span style={{color: C.blue}}>WINNING</span></div>
        <div style={{fontFamily: BEBAS, fontSize: 92, color: C.ink}}>COKE KEPT <span style={{color: C.redBright}}>SLIPPING</span></div>
      </div>
      <Chip at={2.77} top={1420} color={C.amber}>15 STRAIGHT YEARS</Chip>
    </AbsoluteFill>
  );
};

// ---------------- S3 — the gamble (11.14–17.26, local 0–6.12) ----------------
const Scene3: React.FC = () => {
  const {frame, fps, t} = useT();
  const card = spring({frame: frame - Math.round(0.05 * fps), fps, config: {damping: 15, stiffness: 170, mass: 1.1}}); // G6: portrait card enters on the cut
  const strip = lerp(frame, [0.75 * fps, 1.15 * fps], [0, 1], EASE.power2Out);
  const stamp = spring({frame: frame - Math.round(0.9 * fps), fps, config: {damping: 11, stiffness: 230}});
  const kb = prog(t, 0.3, 5.6); // Ken Burns push inside the portrait card
  return (
    <AbsoluteFill>
      <Kicker at={0} top={120}>THE GAMBLE · PROJECT KANSAS</Kicker>
      {card > 0 && (
        <div style={{position: 'absolute', left: '50%', top: 250, marginLeft: -225, width: 450, zIndex: 6,
          background: C.cream, borderRadius: 18, padding: '16px 16px 0', transform: `rotate(-3deg) translateY(${70 * (1 - card)}px) scale(${interpolate(card, [0, 1], [0.8, 1])})`,
          opacity: Math.min(1, card * 1.6), boxShadow: '0 30px 60px rgba(0,0,0,0.55)'}}>
          <div style={{width: 418, height: 470, overflow: 'hidden', borderRadius: 8, position: 'relative'}}>
            <Img src={staticFile('coke/goizueta.png')} style={{width: '100%', height: '100%', objectFit: 'cover',
              objectPosition: '50% 18%', transform: `scale(${1.04 + 0.09 * kb}) translateY(${-8 * kb}px)`}} />
          </div>
          <div style={{fontFamily: INTER, fontWeight: 800, fontSize: 30, letterSpacing: 3, color: '#33231F',
            textAlign: 'center', padding: '14px 0 16px'}}>ROBERTO GOIZUETA · CEO</div>
          <div style={{position: 'absolute', top: -16, left: '50%', marginLeft: -16, width: 32, height: 32, borderRadius: '50%',
            background: 'radial-gradient(circle at 35% 30%, #FF8A80, #B71C1C)', boxShadow: '0 4px 8px rgba(0,0,0,0.5)'}} />
        </div>
      )}
      {strip > 0 && (
        <div style={{position: 'absolute', left: '50%', top: 1010, marginLeft: -430, width: 860, zIndex: 6,
          background: C.card, border: `2px solid ${C.line}`, borderRadius: 24, padding: '22px 30px',
          display: 'flex', alignItems: 'center', gap: 26, opacity: strip,
          transform: `translateY(${36 * (1 - strip)}px)`}}>
          <BottleGlyph width={44} />
          <div>
            <div style={{fontFamily: BEBAS, fontSize: 56, color: C.ink, lineHeight: 1}}>THE 99-YEAR-OLD FORMULA</div>
            <div style={{fontFamily: INTER, fontWeight: 600, fontSize: 28, letterSpacing: 4, color: C.muted, marginTop: 6}}>
              UNTOUCHED SINCE 1886
            </div>
          </div>
          {stamp > 0 && (
            <div style={{position: 'absolute', right: 36, top: 26, fontFamily: BEBAS, fontSize: 54, color: C.redBright,
              border: `4px solid ${C.redBright}`, borderRadius: 10, padding: '2px 16px',
              transform: `rotate(-11deg) scale(${interpolate(stamp, [0, 1], [1.9, 1])})`,
              opacity: Math.min(1, stamp * 1.8), background: 'rgba(20,5,8,0.55)'}}>SCRAPPED</div>
          )}
        </div>
      )}
      {t >= 3.3 && (
        <div style={{position: 'absolute', top: 1250, width: '100%', textAlign: 'center', zIndex: 8}}>
          <span style={{fontFamily: BEBAS, fontSize: 150, color: C.ink}}>
            <Counter bare to={200000} from={0} startSec={3.37} durSec={2.1} />
          </span>
          <div style={{fontFamily: BEBAS, fontSize: 62, color: C.amber, letterSpacing: 10, marginTop: 2}}>TASTE TESTS LOVED IT</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------------- S4 — backlash (17.26–22.33, local 0–5.07) ----------------
const Scene4: React.FC = () => {
  const {t} = useT();
  const beats = [0.35, 1.0, 1.65, 2.3];
  let vibe = 0;
  for (const b of beats) if (t >= b) vibe += Math.exp(-(t - b) * 5);
  const rot = 0.9 * Math.sin(t * 54) * Math.min(1, vibe);
  const sign = (at: number) => prog(t, at, 0.35);
  return (
    <AbsoluteFill>
      <Kicker at={0.12} top={120} color={C.redBright}>AMERICA REVOLTS</Kicker>
      {[0, 1, 2].map((k) => {
        const ph = (t * 0.8 + k / 3) % 1;
        return (
          <div key={k} style={{position: 'absolute', left: '50%', top: 560, width: 340, height: 590,
            marginLeft: -170, marginTop: -295, borderRadius: 84, border: `4px solid ${C.red}`,
            opacity: (1 - ph) * 0.38, transform: `scale(${0.62 + 0.85 * ph})`}} />
        );
      })}
      <div style={{position: 'absolute', left: '50%', top: 560, marginLeft: -132, marginTop: -255,
        transform: `rotate(${rot}deg)`, zIndex: 6}}>
        <PhoneGlyph width={264} lit={0.9} body="#3A1520" />
      </div>
      {[{at: 2.63, x: 60, y: 300, txt: 'BRING BACK\nREAL COKE!', rot: -6},
        {at: 3.33, x: 640, y: 330, txt: 'OLD COKE\nNOW!', rot: 5}].map((s, i) => {
        const p = sign(s.at);
        if (p <= 0) return null;
        return (
          <div key={i} style={{position: 'absolute', left: s.x, top: s.y, zIndex: 7, width: 380,
            background: C.cream, borderRadius: 14, padding: '20px 10px', textAlign: 'center',
            transform: `rotate(${s.rot}deg) scale(${0.6 + 0.4 * easeOutCubic(p)}) translateY(${30 * (1 - p)}px)`,
            opacity: p, boxShadow: '0 18px 34px rgba(0,0,0,0.5)'}}>
            <span style={{fontFamily: BEBAS, fontSize: 52, color: '#33231F', lineHeight: 1.05, whiteSpace: 'pre-line'}}>{s.txt}</span>
          </div>
        );
      })}
      {t >= 1.25 && (
        <div style={{position: 'absolute', top: 1010, width: '100%', textAlign: 'center', zIndex: 8}}>
          <div style={{fontFamily: INTER, fontWeight: 700, fontSize: 32, letterSpacing: 6, color: C.muted}}>PROTEST CALLS PER DAY</div>
          <span style={{fontFamily: BEBAS, fontSize: 185, color: C.redBright}}>
            <Counter bare to={1500} from={400} startSec={1.33} durSec={2.7} />
          </span>
        </div>
      )}
      <Chip at={4.35} top={1420} color={C.redBright}>THE HOTLINE MELTED</Chip>
    </AbsoluteFill>
  );
};

// ---------------- S5 — the return (22.33–28.46, local 0–6.13) ----------------
const Scene5: React.FC = () => {
  const {frame, fps, t} = useT();
  const flip = prog(t, 0.45, 0.5);
  // Fix pass: bottle and crown arrive much earlier (bottle right after the 79
  // counter lands, crown on "retook the crown") so the scene never sits bare.
  const bottle = spring({frame: frame - Math.round(1.95 * fps), fps, config: {damping: 14, stiffness: 180}});
  const crownIn = spring({frame: frame - Math.round(4.3 * fps), fps, config: {damping: 12, stiffness: 200}});
  const glow = prog(t, 2.6, 1.6);
  return (
    <AbsoluteFill>
      <Kicker at={0.1} top={175}>THE SURRENDER</Kicker>
      <div style={{position: 'absolute', top: 255, width: '100%', textAlign: 'center', perspective: 800, zIndex: 8}}>
        <span style={{display: 'inline-block', fontFamily: BEBAS, fontSize: 72, letterSpacing: 6,
          color: flip < 0.5 ? C.muted : C.gold,
          transform: `rotateX(${flip < 0.5 ? flip * 180 : (flip - 1) * 180}deg)`}}>
          {flip < 0.5 ? 'APRIL 1985' : 'JULY 1985'}
        </span>
      </div>
      {t >= 0.6 && (
        <div style={{position: 'absolute', top: 385, width: '100%', textAlign: 'center', zIndex: 7}}>
          <span style={{fontFamily: BEBAS, fontSize: 210, color: C.ink}}>
            <Counter bare to={79} from={0} startSec={0.67} durSec={1.2} />
          </span>
          <span style={{fontFamily: BEBAS, fontSize: 88, color: C.gold}}> DAYS</span>
        </div>
      )}
      {bottle > 0 && (
        <div style={{position: 'absolute', left: '50%', top: 700, marginLeft: -105, zIndex: 6,
          opacity: Math.min(1, bottle * 1.6), transform: `translateY(${60 * (1 - bottle)}px)`,
          filter: `drop-shadow(0 0 ${30 * glow}px rgba(255,75,85,${0.55 * glow}))`}}>
          <BottleGlyph width={210} glow={glow} />
        </div>
      )}
      {bottle > 0 && (
        <div style={{position: 'absolute', top: 1400, width: '100%', textAlign: 'center', zIndex: 8,
          fontFamily: BEBAS, fontSize: 84, color: C.ink, opacity: Math.min(1, bottle * 1.6)}}>
          COCA-COLA <span style={{color: C.gold}}>CLASSIC</span>
        </div>
      )}
      {crownIn > 0 && (
        <div style={{position: 'absolute', left: '50%', top: 600, marginLeft: -110, zIndex: 9,
          opacity: Math.min(1, crownIn * 1.7),
          transform: `translateY(${-160 * (1 - crownIn)}px) scale(${interpolate(crownIn, [0, 1], [0.7, 1])})`,
          filter: 'drop-shadow(0 0 22px rgba(245,197,24,0.55))'}}>
          <Crown width={220} drawP={1} fillP={0.95} />
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------------- S6 — today (28.46–32.77, local 0–4.31) ----------------
const Scene6: React.FC = () => {
  const {t} = useT();
  const gp = prog(t, 0.3, 2.4);
  return (
    <AbsoluteFill>
      <Kicker at={0.12} top={120}>TODAY · MORE THAN 200 COUNTRIES</Kicker>
      <div style={{position: 'absolute', left: '50%', top: 300, marginLeft: -330, opacity: 0.9}}>
        <DotGlobe size={660} p={gp} />
      </div>
      {t >= 0.3 && (
        <div style={{position: 'absolute', top: 1030, width: '100%', textAlign: 'center', zIndex: 8}}>
          <span style={{fontFamily: BEBAS, fontSize: 215, color: C.ink}}>
            <Counter bare to={1.9} from={0} startSec={0.33} durSec={2.2} decimals={1} />
          </span>
          <div style={{fontFamily: BEBAS, fontSize: 70, color: C.amber, letterSpacing: 8}}>BILLION SERVINGS A DAY</div>
        </div>
      )}
      <Chip at={2.73} top={1420}>EVERY SINGLE DAY</Chip>
    </AbsoluteFill>
  );
};

// ---------------- S7 — question + spoken outro + end plate (32.77–39.80, local 0–7.03) ----------------
const Scene7: React.FC = () => {
  const {frame, fps} = useT();
  const l1 = spring({frame: frame - Math.round(0.13 * fps), fps, config: {damping: 13, stiffness: 200}});
  const l2 = spring({frame: frame - Math.round(0.83 * fps), fps, config: {damping: 13, stiffness: 200}});
  const qOut = lerp(frame, [3.75 * fps, 4.1 * fps], [1, 0], EASE.sineIn);
  const plate = lerp(frame, [3.93 * fps, 4.4 * fps], [0, 1], EASE.sineOut);
  return (
    <AbsoluteFill>
      {/* G5 fill: rising soda bubbles + a soft crown watermark keep the question
          scene alive through its lower half */}
      {Array.from({length: 11}).map((_, i) => {
        const bx = 90 + ((i * 173) % 900);
        const sp = 0.05 + (i % 4) * 0.016;
        const ph = ((frame * sp + i * 0.37) % 1 + 1) % 1;
        const by = 1780 - ph * 1180;
        const sz = 9 + (i % 4) * 6;
        return (
          <div key={i} style={{position: 'absolute', left: bx + Math.sin(frame / 22 + i * 2.1) * 12, top: by, width: sz, height: sz,
            borderRadius: sz / 2, border: '2px solid rgba(255,120,130,0.5)', opacity: 0.16 + 0.3 * Math.sin(ph * Math.PI)}} />
        );
      })}
      <div style={{position: 'absolute', left: '50%', top: 1065, marginLeft: -160, opacity: 0.13 * qOut,
        filter: 'drop-shadow(0 0 26px rgba(245,197,24,0.5))'}}>
        <Crown width={320} drawP={1} fillP={0.9} />
      </div>
      <div style={{opacity: qOut}}>
        <Chip at={0.1} top={430}>YOU DECIDE</Chip>
        {l1 > 0 && (
          <div style={{position: 'absolute', top: 570, width: '100%', textAlign: 'center', fontFamily: BEBAS,
            fontSize: 170, color: C.redBright, opacity: Math.min(1, l1 * 1.7),
            transform: `translateY(${interpolate(l1, [0, 1], [46, 0])}px)`}}>BLUNDER?</div>
        )}
        {l2 > 0 && (
          <div style={{position: 'absolute', top: 750, width: '100%', textAlign: 'center', fontFamily: BEBAS,
            fontSize: 104, color: C.ink, lineHeight: 1.08, opacity: Math.min(1, l2 * 1.7),
            transform: `translateY(${interpolate(l2, [0, 1], [46, 0])}px)`}}>
            {/* Fix pass: reflowed to two lines — the single line ran off both frame edges */}
            <div>OR THE <span style={{color: C.gold}}>LUCKIEST</span></div>
            <div><span style={{color: C.gold}}>ACCIDENT</span> EVER?</div>
          </div>
        )}
        <Chip at={3.18} top={1180} color={C.amber}>TELL US IN THE COMMENTS</Chip>
      </div>
      {plate > 0 && (
        <div style={{position: 'absolute', inset: 0, opacity: plate, transform: `translateY(${26 * (1 - plate)}px)`}}>
          <div style={{position: 'absolute', left: '50%', top: 560, marginLeft: -65}}>
            <Crown width={130} drawP={1} fillP={0.9} />
          </div>
          <div style={{position: 'absolute', top: 720, width: '100%', textAlign: 'center',
            fontFamily: BEBAS, fontSize: 72, letterSpacing: 8, color: C.ink}}>ON TOP DOCUMENTARY</div>
          <div style={{position: 'absolute', top: 845, left: '50%', marginLeft: -180, width: 360, height: 3, background: C.line}} />
          <div style={{position: 'absolute', top: 890, width: '100%', textAlign: 'center',
            fontFamily: INTER, fontWeight: 700, fontSize: 34, letterSpacing: 5, color: C.amber}}>
            SUBSCRIBE FOR MORE STORIES
          </div>
          <div style={{position: 'absolute', top: 960, width: '100%', textAlign: 'center', boxSizing: 'border-box',
            padding: '0 46px', fontFamily: BEBAS, fontSize: 58, lineHeight: 1.12, color: C.redBright}}>NEW COKE — THE BLUNDER THAT SAVED COKE</div>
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

export const CokeShort: React.FC = () => {
  const frame = useCurrentFrame();
  const driftP = lerp(frame, [0, COKE_SHORT_FRAMES], [0, 1], EASE.sineInOut);
  const cam = `translate(${(-9 + 18 * driftP).toFixed(2)}px, ${(5 - 10 * driftP).toFixed(2)}px) scale(${(1.05 + 0.028 * driftP).toFixed(4)})`;
  return (
    <AbsoluteFill style={{backgroundColor: C.bg, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: -46, transform: cam}}>
        <Dots />
        <Orb size={820} color="rgba(160,18,28,0.65)" drift={{x: 54, y: 26, durSec: 27}} style={{top: -300, left: -240}} opacity={0.34} />
        <Orb size={700} color="rgba(245,197,24,0.4)" drift={{x: -44, y: -30, durSec: 33}} style={{bottom: -280, right: -200}} opacity={0.12} />
        <Motes motes={MOTES} durSec={3.6} />
        <Sequence from={0} durationInFrames={199}><Scene1 /></Sequence>
        <Sequence from={199} durationInFrames={135}><Scene2 /></Sequence>
        <Sequence from={334} durationInFrames={184}><Scene3 /></Sequence>
        <Sequence from={518} durationInFrames={152}><Scene4 /></Sequence>
        <Sequence from={670} durationInFrames={184}><Scene5 /></Sequence>
        <Sequence from={854} durationInFrames={129}><Scene6 /></Sequence>
        <Sequence from={983} durationInFrames={211}><Scene7 /></Sequence>
      </div>
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none'}}>
        <div style={{position: 'absolute', top: '-20%', height: '140%', width: 520,
          left: `${-32 + 150 * driftP}%`, transform: 'rotate(14deg)',
          background: 'linear-gradient(90deg, rgba(255,240,214,0) 0%, rgba(255,240,214,0.05) 50%, rgba(255,240,214,0) 100%)'}} />
      </div>
      <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 60}}>
        <Caption startSec={0.22} endSec={4.1}>
          In <B>1985</B>, Coke made the <R>biggest blunder</R> in business history…
        </Caption>
        <Caption startSec={4.62} endSec={6.33}>
          …or its <B>smartest move</B> ever.
        </Caption>
        <Caption startSec={6.67} endSec={10.76}>
          Pepsi had beaten Coke in <B>taste tests</B> for fifteen straight years.
        </Caption>
        <Caption startSec={11.2} endSec={14.05}>
          So Coke <R>scrapped</R> its ninety-nine-year-old formula.
        </Caption>
        <Caption startSec={14.47} endSec={16.86}>
          <B>Two hundred thousand</B> taste tests loved it.
        </Caption>
        <Caption startSec={17.36} endSec={18.34}>
          America <R>revolted</R>.
        </Caption>
        <Caption startSec={18.56} endSec={21.91}>
          Protest calls jumped from <B>four hundred</B> a day to <B>fifteen hundred</B>.
        </Caption>
        <Caption startSec={22.41} endSec={28.03}>
          <B>Seventy-nine days</B> later, the original returned as Coca-Cola Classic — and retook the crown.
        </Caption>
        <Caption startSec={28.63} endSec={32.39}>
          Today Coke pours <B>1.9 billion</B> servings a day.
        </Caption>
        <Caption startSec={32.85} endSec={35.42}>
          Blunder, or the <B>luckiest accident</B> ever?
        </Caption>
        <Caption startSec={36.69} endSec={39.39}>
          <B>Subscribe</B> for more stories with On Top Documentary.
        </Caption>
      </div>
    </AbsoluteFill>
  );
};
