import React from 'react';
import {
  AbsoluteFill,
  useCurrentFrame,
  Easing,
} from 'remotion';
import '../../fonts';
import {
  CAST,
  CharacterRig,
  Camera25D,
  Plane,
  ShotList,
  ShotDef,
  evalTrack,
  reactPose,
  raiseArmPose,
  sitPose,
  type as typeAction,
  TrackSegment,
  SmokeEmitter,
  FlickerLight,
} from '../../animation-system';

// TEMU — SCENE 5 (Ch2 beats 1-2, "We Set The Price"). 609 frames @30fps =
// 20.30s, timed to the MEASURED speech onsets in vo_parts/part2.mp3
// (silencedetect -35dB d=0.18; fine passes -42dB d=0.07 and -28dB d=0.04
// resolved the closing burst group). Scene 5 = part2 0.00 -> 20.30.
// Phrase onsets (s): machine 0.00 · did-not-buy 1.80 · factories 4.49 ·
// we-set-the-price 7.34 · Not you 8.66 · sellers-bid 9.75 · your-screen
// 12.94 · controlled 15.02 · shipping 16.29 · refunds 17.44 · rules 18.63
// (the word "rules" lands ~19.06; speech ends 19.68).
// One set, two framings: a factory office whose giant orange screen IS
// the stage. The screen's content follows the narration — buy/sell struck
// through, a factory skyline, the headline typed, then seller bid cards
// undercutting each other step by step, and the three things Temu kept
// for itself (shipping / refunds / rules) lighting and getting stamped
// TEMU one per spoken beat. Below the screen, sellers type at their
// desks; one stands, tries to speak on "Not you", and his price is struck.

const ORANGE = '#FB7701';
const ORANGE_B = '#FF9A3D';
const BG = '#0A0E17';
const TEXT = '#F2F5FA';
const MUTED = '#9AA7BD';
const EDGE = '#2C425F';
const WARM = '#F7C873';
const INK = '#191919';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const prog = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const EO = Easing.bezier(0.16, 1, 0.3, 1);
const EIO = Easing.inOut(Easing.cubic);
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ============================ the giant screen ============================
// Internal stage: 1120x560. Content state is a pure function of the GLOBAL
// frame so the wide shot and the close shot show the same living screen.

const HEADLINE = 'WE SET THE PRICE.';
const BID_F = [296, 338, 368, 398, 428, 452];
const BIDS = [
  {who: 'FACTORY 01', what: 'PHONE CASES', price: '$8.00'},
  {who: 'FACTORY 02', what: 'LED LAMPS', price: '$6.40'},
  {who: 'FACTORY 03', what: 'USB CABLES', price: '$5.10'},
  {who: 'FACTORY 04', what: 'KITCHEN GADGET', price: '$4.20'},
  {who: 'FACTORY 05', what: 'PET TOY', price: '$3.55'},
  {who: 'FACTORY 06', what: 'TOY SET', price: '$2.90'},
];
const ICON_F = [489, 523, 559]; // glyph fills on the spoken beats
const GLOW_F = [451, 465, 479]; // slots wake in sequence on "controlled…"
const STAMP_F = [498, 533, 573]; // TEMU stamps as each noun lands

const TruckGlyph: React.FC<{on: boolean}> = ({on}) => (
  <svg width="86" height="60" viewBox="0 0 86 60">
    <path
      d="M4 12 h44 v26 H4 Z M48 20 h16 l12 10 v8 H48 Z"
      fill={on ? ORANGE : 'none'}
      stroke={on ? ORANGE_B : '#5A6B88'}
      strokeWidth="3.5"
      strokeLinejoin="round"
    />
    <circle cx="18" cy="44" r="6.5" fill={on ? '#FFE1C2' : '#22334F'} stroke={on ? ORANGE_B : '#5A6B88'} strokeWidth="3" />
    <circle cx="60" cy="44" r="6.5" fill={on ? '#FFE1C2' : '#22334F'} stroke={on ? ORANGE_B : '#5A6B88'} strokeWidth="3" />
  </svg>
);
const RefundGlyph: React.FC<{on: boolean}> = ({on}) => (
  <svg width="72" height="64" viewBox="0 0 72 64">
    <path
      d="M58 32 a22 22 0 1 1 -6.4 -15.6"
      fill="none"
      stroke={on ? ORANGE_B : '#5A6B88'}
      strokeWidth="6"
      strokeLinecap="round"
    />
    <path d="M52 2 L54 18 L38 12 Z" fill={on ? ORANGE : '#5A6B88'} />
  </svg>
);
const RulesGlyph: React.FC<{on: boolean}> = ({on}) => (
  <svg width="58" height="68" viewBox="0 0 58 68">
    <path
      d="M8 4 h34 a8 8 0 0 1 8 8 v52 H16 a8 8 0 0 1 -8 -8 Z"
      fill={on ? ORANGE : 'none'}
      stroke={on ? ORANGE_B : '#5A6B88'}
      strokeWidth="3.5"
      strokeLinejoin="round"
    />
    {[22, 34, 46].map((y) => (
      <line key={y} x1="17" y1={y} x2="41" y2={y} stroke={on ? '#FFFFFF' : '#5A6B88'} strokeWidth="3.5" strokeLinecap="round" />
    ))}
  </svg>
);

const Stamp: React.FC<{f: number; at: number}> = ({f, at}) => {
  const p = prog(f, at, at + 5);
  if (p <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        right: -14,
        bottom: -13,
        transform: `rotate(-9deg) scale(${lerp(1.7, 1, EO(p))})`,
        opacity: Math.min(1, p * 3),
        border: `4px solid ${ORANGE}`,
        borderRadius: 8,
        padding: '2px 12px 0',
        backgroundColor: 'rgba(20,10,2,0.55)',
        boxShadow: '0 6px 18px rgba(0,0,0,0.5)',
      }}
    >
      <span style={{fontFamily: 'Bebas Neue', fontSize: 30, letterSpacing: 4, color: ORANGE_B}}>TEMU</span>
    </div>
  );
};

const IconSlot: React.FC<{f: number; i: number}> = ({f, i}) => {
  const on = f >= ICON_F[i];
  const glow = prog(f, GLOW_F[i], GLOW_F[i] + 10);
  const labels = ['SHIPPING', 'REFUNDS', 'THE RULES'];
  return (
    <div
      style={{
        position: 'absolute',
        left: 716,
        top: 118 + i * 136,
        width: 368,
        height: 118,
        borderRadius: 14,
        border: `3px solid ${on ? ORANGE : `rgba(120,140,175,${0.35 + 0.45 * glow})`}`,
        backgroundColor: on ? 'rgba(251,119,1,0.13)' : `rgba(30,42,66,${0.25 + 0.3 * glow})`,
        boxShadow: on ? `0 0 34px rgba(251,119,1,0.35)` : glow > 0 ? `0 0 ${20 * glow}px rgba(255,154,61,0.25)` : 'none',
      }}
    >
      <div style={{position: 'absolute', left: 26, top: 29}}>
        {i === 0 ? <TruckGlyph on={on} /> : i === 1 ? <RefundGlyph on={on} /> : <RulesGlyph on={on} />}
      </div>
      <div
        style={{
          position: 'absolute',
          left: 140,
          top: 40,
          fontFamily: 'Inter',
          fontWeight: 800,
          fontSize: 27,
          letterSpacing: 3,
          color: on ? TEXT : MUTED,
        }}
      >
        {labels[i]}
      </div>
      <Stamp f={f} at={STAMP_F[i]} />
    </div>
  );
};

const BidCard: React.FC<{f: number; i: number}> = ({f, i}) => {
  const land = BID_F[i];
  const inn = EO(prog(f, land - 9, land));
  if (inn <= 0) return null;
  const squash = 1 - 0.07 * Math.sin(prog(f, land, land + 6) * Math.PI);
  const isLowest = BID_F.every((b, j) => j <= i || f < b) && f >= land;
  const dimmed = !isLowest && BID_F.some((b, j) => j > i && f >= b);
  const pulse = isLowest && f > 455 ? 1 + 0.018 * Math.sin((f - 455) * 0.11) : 1;
  const b = BIDS[i];
  return (
    <div
      style={{
        position: 'absolute',
        left: 36,
        top: 118 + i * 66,
        width: 624,
        height: 58,
        opacity: inn * (dimmed ? 0.62 : 1),
        transform: `translateY(${lerp(-52, 0, inn)}px) scale(${pulse}) scaleY(${squash})`,
        transformOrigin: '50% 100%',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 10,
          backgroundColor: isLowest ? '#2A1A08' : '#16233C',
          border: `3px solid ${isLowest ? ORANGE : '#33456B'}`,
          boxShadow: isLowest ? '0 0 26px rgba(251,119,1,0.30)' : '0 8px 18px rgba(0,0,0,0.35)',
        }}
      />
      {/* parcel glyph */}
      <div style={{position: 'absolute', left: 16, top: 12, width: 34, height: 34, backgroundColor: '#8A6A42', borderRadius: 4}}>
        <div style={{position: 'absolute', left: 15, top: 0, width: 4, height: 34, backgroundColor: '#6E5433'}} />
        <div style={{position: 'absolute', left: 0, top: 15, width: 34, height: 4, backgroundColor: '#6E5433'}} />
      </div>
      <div style={{position: 'absolute', left: 66, top: 7, fontFamily: 'Inter', fontWeight: 800, fontSize: 19, letterSpacing: 2, color: TEXT}}>
        {b.who}
      </div>
      <div style={{position: 'absolute', left: 66, top: 31, fontFamily: 'Inter', fontWeight: 600, fontSize: 13, letterSpacing: 2.5, color: MUTED}}>
        {b.what}
      </div>
      <div
        style={{
          position: 'absolute',
          right: 14,
          top: 10,
          fontFamily: 'Bebas Neue',
          fontSize: 34,
          letterSpacing: 1,
          color: isLowest ? ORANGE_B : '#C8D4E8',
        }}
      >
        {b.price}
      </div>
    </div>
  );
};

// phase 1: the old way — buy, then sell — struck through
const BuySell: React.FC<{f: number}> = ({f}) => {
  const inn = prog(f, 20, 42);
  const slash = prog(f, 62, 88);
  const grey = prog(f, 92, 120);
  if (f >= 140) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 150, height: 300, opacity: inn * (1 - prog(f, 128, 140))}}>
      <svg width="1120" height="300" viewBox="0 0 1120 300">
        <g opacity={1 - 0.55 * grey}>
          {/* warehouse */}
          <path d="M190 210 v-95 l70 -38 70 38 v95 Z" fill="#22334F" stroke="#3D5578" strokeWidth="4" strokeLinejoin="round" />
          <rect x="238" y="150" width="44" height="60" fill="#101A2E" />
          {/* arrow */}
          <path d="M400 150 h240 M610 128 l34 22 -34 22" fill="none" stroke={ORANGE_B} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          {/* shopfront */}
          <path d="M716 210 v-88 h150 v88 Z" fill="#22334F" stroke="#3D5578" strokeWidth="4" strokeLinejoin="round" />
          <path d="M706 122 h170 l-12 -30 H718 Z" fill={ORANGE} opacity={0.85} />
          <rect x="772" y="158" width="38" height="52" fill="#101A2E" />
        </g>
        {slash > 0 && (
          <line
            x1="150"
            y1="238"
            x2={150 + slash * 760}
            y2={238 - slash * 176}
            stroke="#E5484D"
            strokeWidth="11"
            strokeLinecap="round"
          />
        )}
      </svg>
      <div style={{position: 'absolute', left: 196, top: 232, width: 150, textAlign: 'center', fontFamily: 'Bebas Neue', fontSize: 30, letterSpacing: 5, color: MUTED}}>BUY</div>
      <div style={{position: 'absolute', left: 716, top: 232, width: 150, textAlign: 'center', fontFamily: 'Bebas Neue', fontSize: 30, letterSpacing: 5, color: MUTED}}>SELL</div>
    </div>
  );
};

// phase 2: the factories themselves light the screen
const Skyline: React.FC<{f: number}> = ({f}) => {
  if (f < 132) return null;
  const fade = prog(f, 296, 322);
  const op = prog(f, 132, 150) * (1 - 0.78 * fade);
  const B = [
    {x: 60, w: 190, h: 120},
    {x: 300, w: 260, h: 170},
    {x: 610, w: 210, h: 140},
    {x: 870, w: 190, h: 185},
  ];
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 118, height: 380, opacity: op}}>
      {B.map((b, i) => {
        const rise = EO(prog(f, 140 + i * 9, 172 + i * 9));
        return (
          <div key={i} style={{position: 'absolute', left: b.x, bottom: 0, width: b.w, height: b.h * rise, backgroundColor: '#1B2A47', borderTop: '4px solid #31497A'}}>
            {Array.from({length: 6}).map((_, j) => (
              <div
                key={j}
                style={{
                  position: 'absolute',
                  left: 18 + (j % 3) * (b.w / 3.4),
                  top: 16 + Math.floor(j / 3) * 44,
                  width: 26,
                  height: 18,
                  backgroundColor: WARM,
                  opacity: rise * (0.35 + 0.55 * rnd(i * 17 + j * 5 + Math.floor(f / 26))),
                }}
              />
            ))}
          </div>
        );
      })}
      {/* chimneys + smoke */}
      {[{x: 392, h: 218}, {x: 940, h: 232}].map((c, i) => (
        <div key={i}>
          <div style={{position: 'absolute', left: c.x, bottom: 0, width: 30, height: c.h * EO(prog(f, 146 + i * 9, 178 + i * 9)), backgroundColor: '#16233C'}} />
          {f > 185 && <SmokeEmitter x={c.x + 15} y={380 - c.h} f={f} count={4} scale={0.8} rate={0.010 + i * 0.002} />}
        </div>
      ))}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 5, backgroundColor: '#31497A'}} />
    </div>
  );
};

const BigScreen: React.FC<{f: number}> = ({f}) => {
  const headChars = Math.floor(prog(f, 220, 248) * HEADLINE.length + 0.0001);
  const lit = prog(f, 8, 30);
  return (
    <div
      style={{
        position: 'relative',
        width: 1120,
        height: 560,
        borderRadius: 22,
        background: 'linear-gradient(165deg, #101B31 0%, #0A1120 100%)',
        border: `6px solid ${ORANGE}`,
        boxShadow: `0 0 ${60 * lit}px rgba(251,119,1,${0.16 * lit}), 0 30px 70px rgba(0,0,0,0.55)`,
        overflow: 'hidden',
      }}
    >
      {/* header */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 96, borderBottom: '3px solid rgba(251,119,1,0.35)', backgroundColor: 'rgba(251,119,1,0.06)'}}>
        <div style={{position: 'absolute', left: 26, top: 22, backgroundColor: ORANGE, borderRadius: 9, padding: '4px 16px 1px'}}>
          <span style={{fontFamily: 'Bebas Neue', fontSize: 40, letterSpacing: 5, color: '#FFFFFF'}}>TEMU</span>
        </div>
        <div style={{position: 'absolute', left: 250, top: 26, fontFamily: 'Bebas Neue', fontSize: 47, letterSpacing: 4, color: '#FFFFFF', whiteSpace: 'nowrap'}}>
          {HEADLINE.slice(0, headChars)}
          {headChars > 0 && headChars < HEADLINE.length && <span style={{color: ORANGE_B}}>|</span>}
        </div>
        {/* live dots */}
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              right: 30 + i * 30,
              top: 40,
              width: 13,
              height: 13,
              borderRadius: '50%',
              backgroundColor: ORANGE_B,
              opacity: 0.35 + 0.65 * Math.abs(Math.sin(f * 0.06 + i * 1.3)),
            }}
          />
        ))}
      </div>
      <BuySell f={f} />
      <Skyline f={f} />
      {BIDS.map((_, i) => (
        <BidCard key={i} f={f} i={i} />
      ))}
      {/* the three things Temu kept — revealed only as the VO reaches them */}
      <div style={{opacity: prog(f, 438, 452)}}>
        {[0, 1, 2].map((i) => (
          <IconSlot key={i} f={f} i={i} />
        ))}
      </div>
      {/* glass sheen */}
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(115deg, rgba(255,255,255,0.05) 0%, transparent 42%)', pointerEvents: 'none'}} />
    </div>
  );
};

// ============================ desks & sellers ============================

const ChairBack: React.FC<{x: number}> = ({x}) => (
  <div style={{position: 'absolute', left: x + 118, top: 636, width: 150, height: 190, backgroundColor: '#101725', border: '3px solid #1D2A44', borderRadius: '14px 14px 0 0'}} />
);

const Desk: React.FC<{x: number; lamp?: boolean; f: number}> = ({x, lamp, f}) => (
  <div style={{position: 'absolute', left: x, top: 0, width: 380, height: 1080}}>
    {/* monitor — offset to the desk's left so the seller's face stays visible */}
    <div style={{position: 'absolute', left: 14, top: 684, width: 112, height: 82, backgroundColor: '#0B0F18', border: '3px solid #2A3448', borderRadius: 6}}>
      <svg width="106" height="76" viewBox="0 0 122 86">
        <polyline points="8,64 34,48 56,56 82,30 112,20" fill="none" stroke={ORANGE} strokeWidth="3.5" />
        {[0, 1, 2].map((i) => (
          <rect key={i} x={10 + i * 36} y={12} width={24} height={7} fill="#22334F" />
        ))}
      </svg>
    </div>
    <div style={{position: 'absolute', left: 60, top: 766, width: 18, height: 30, backgroundColor: '#141B29'}} />
    {/* desk */}
    <div style={{position: 'absolute', left: 0, top: 800, width: 380, height: 30, backgroundColor: '#2A2019', borderTop: '3px solid #4A3626'}} />
    <div style={{position: 'absolute', left: 0, top: 830, width: 380, height: 96, backgroundColor: '#1D150F'}}>
      <div style={{height: 4, backgroundColor: 'rgba(247,200,115,0.12)'}} />
    </div>
    {lamp && <FlickerLight x={330} y={760} r={130} f={f} seed={5} intensity={0.5} />}
  </div>
);

const SeatedSeller: React.FC<{x: number; f: number; spec: keyof typeof CAST; phase: number; rate: number}> = ({x, f, spec, phase, rate}) => {
  const track: TrackSegment[] = [
    {start: 0, end: 609, replace: true, pose: () => sitPose(1), blendIn: 0, blendOut: 0},
    {start: 0, end: 609, pose: typeAction({rate, phase}), blendIn: 0, blendOut: 0},
  ];
  return (
    <div style={{position: 'absolute', left: x, top: 520}}>
      <CharacterRig spec={CAST[spec]} pose={evalTrack(track, f, phase)} height={412} />
    </div>
  );
};

// the one who stands — and learns whose price it is
const StandingSeller: React.FC<{f: number}> = ({f}) => {
  const track: TrackSegment[] = [
    {start: 250, end: 276, pose: () => raiseArmPose(EO(prog(f, 250, 262)) * (1 - prog(f, 266, 276))), blendIn: 0, blendOut: 0},
    {start: 258, end: 284, pose: () => reactPose('surprised', 0.9), blendIn: 5, blendOut: 6},
    {start: 282, end: 330, pose: () => reactPose('worried', 0.85), blendIn: 8, blendOut: 6},
    {start: 286, end: 330, pose: () => ({headTilt: 8}), blendIn: 8, blendOut: 6},
  ];
  const tagSlash = prog(f, 266, 282);
  const tagDrop = EO(prog(f, 282, 300));
  return (
    <div>
      <div style={{position: 'absolute', left: 1548, top: 498}}>
        <CharacterRig spec={CAST.seller} pose={evalTrack(track, f, 3)} height={452} />
      </div>
      {/* his price tag on its stand — struck through on "Not you." */}
      <div style={{position: 'absolute', left: 1746, top: 690, transform: `rotate(${tagDrop * 7}deg) translateY(${tagDrop * 10}px)`, transformOrigin: '50% 100%'}}>
        <div style={{width: 138, height: 92, backgroundColor: '#F5EFE2', borderRadius: 7, boxShadow: '0 12px 26px rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative'}}>
          <span style={{fontFamily: 'Bebas Neue', fontSize: 42, color: INK}}>$8.00</span>
          {tagSlash > 0 && (
            <svg width="138" height="92" style={{position: 'absolute', inset: 0}}>
              <line x1="8" y1="78" x2={8 + tagSlash * 122} y2={78 - tagSlash * 62} stroke="#E5484D" strokeWidth="7" strokeLinecap="round" />
            </svg>
          )}
        </div>
        <div style={{margin: '0 auto', width: 12, height: 58, backgroundColor: '#3A2C1C'}} />
      </div>
    </div>
  );
};

// ============================ SHOT A — the office, wide ============================

const ShotA: React.FC<{local: number}> = ({local}) => {
  const f = local;
  return (
    <Camera25D
      keys={[
        {frame: 0, x: 0, y: 0, zoom: 1.05},
        {frame: 200, x: 34, y: 2, zoom: 1.07, ease: 'io'},
        {frame: 330, x: 66, y: 4, zoom: 1.1, ease: 'io'},
      ]}
    >
      <Plane depth={0.35}>
        <AbsoluteFill>
          <div style={{position: 'absolute', left: -160, top: -140, width: 2240, height: 1360, background: 'linear-gradient(180deg, #0B1322 0%, #0E1830 60%, #0A0F1C 100%)'}} />
          {/* tall windows onto a night factory skyline */}
          {[120, 760, 1400].map((wx, i) => (
            <div key={i} style={{position: 'absolute', left: wx, top: 90, width: 520, height: 470, backgroundColor: '#0A1220', border: '5px solid #1B2942', overflow: 'hidden'}}>
              {[0, 1, 2, 3, 4].map((j) => (
                <div key={j} style={{position: 'absolute', left: 30 + j * 98, bottom: 0, width: 74, height: 120 + rnd(i * 31 + j * 7) * 150, backgroundColor: '#060B16'}} />
              ))}
              <SmokeEmitter x={150 + i * 40} y={210} f={f} count={4} scale={0.9} rate={0.007 + i * 0.0016} />
              <div style={{position: 'absolute', right: 40, top: 34, width: 40, height: 40, borderRadius: '50%', backgroundColor: '#DCE6F5', opacity: 0.5}} />
            </div>
          ))}
        </AbsoluteFill>
      </Plane>
      <Plane depth={0.65}>
        <AbsoluteFill>
          <div style={{position: 'absolute', left: 400, top: 108}}>
            <BigScreen f={f} />
          </div>
          {/* console ledge under the screen */}
          <div style={{position: 'absolute', left: 360, top: 684, width: 1200, height: 20, backgroundColor: '#141B29', borderRadius: 4}} />
        </AbsoluteFill>
      </Plane>
      <Plane depth={1}>
        <AbsoluteFill>
          <div style={{position: 'absolute', left: -160, top: 856, width: 2240, height: 370, backgroundColor: '#17110C'}}>
            {[0, 1, 2].map((i) => (
              <div key={i} style={{position: 'absolute', left: 0, right: 0, top: 62 + i * 88, height: 3, backgroundColor: 'rgba(0,0,0,0.4)'}} />
            ))}
          </div>
          <ChairBack x={150} />
          <ChairBack x={600} />
          <ChairBack x={1050} />
          <SeatedSeller x={238} f={f} spec="seller" phase={0} rate={0.72} />
          <SeatedSeller x={688} f={f} spec="shopper" phase={2.1} rate={0.88} />
          <SeatedSeller x={1138} f={f} spec="worker" phase={4.2} rate={0.64} />
          <Desk x={150} f={f} />
          <Desk x={600} lamp f={f} />
          <Desk x={1050} f={f} />
          <StandingSeller f={f} />
        </AbsoluteFill>
      </Plane>
    </Camera25D>
  );
};

// ============================ SHOT B — the screen, close ============================

const ShotB: React.FC<{local: number}> = ({local}) => {
  const f = local + 312; // global frame — the screen's state is global
  return (
    <Camera25D
      keys={[
        {frame: 0, x: 0, y: 0, zoom: 1.02},
        {frame: 297, x: 14, y: -6, zoom: 1.07, ease: 'io'},
      ]}
    >
      <Plane depth={0.35}>
        <AbsoluteFill>
          <div style={{position: 'absolute', left: -160, top: -140, width: 2240, height: 1360, background: 'linear-gradient(180deg, #080D18 0%, #0B1322 100%)'}} />
          <FlickerLight x={250} y={200} r={300} f={f} seed={9} intensity={0.35} />
          <FlickerLight x={1720} y={240} r={280} f={f} seed={14} intensity={0.3} />
        </AbsoluteFill>
      </Plane>
      <Plane depth={0.7}>
        <AbsoluteFill>
          <div style={{position: 'absolute', left: 150, top: 56, transform: 'scale(1.55)', transformOrigin: '0 0'}}>
            <BigScreen f={f} />
          </div>
        </AbsoluteFill>
      </Plane>
      <Plane depth={1}>
        <AbsoluteFill>
          {/* the sellers, silhouetted below their own screen */}
          <div style={{position: 'absolute', left: -160, top: 962, width: 2240, height: 264, backgroundColor: '#0C0906'}} />
          <div style={{position: 'absolute', left: 300, top: 786, opacity: 0.9}}>
            <CharacterRig spec={CAST.shopper} pose={evalTrack([
              {start: 0, end: 609, replace: true, pose: () => sitPose(1), blendIn: 0, blendOut: 0},
              {start: 0, end: 609, pose: typeAction({rate: 0.8, phase: 1.2}), blendIn: 0, blendOut: 0},
            ], f, 5)} height={340} />
          </div>
          <div style={{position: 'absolute', left: 1180, top: 786, opacity: 0.9}}>
            <CharacterRig spec={CAST.seller} pose={evalTrack([
              {start: 0, end: 609, replace: true, pose: () => sitPose(1), blendIn: 0, blendOut: 0},
              {start: 0, end: 609, pose: typeAction({rate: 0.66, phase: 3.6}), blendIn: 0, blendOut: 0},
            ], f, 8)} height={340} />
          </div>
          <div style={{position: 'absolute', left: 180, top: 1006, width: 560, height: 26, backgroundColor: '#120D08'}} />
          <div style={{position: 'absolute', left: 1060, top: 1006, width: 560, height: 26, backgroundColor: '#120D08'}} />
          <div style={{position: 'absolute', left: 180, top: 1032, width: 560, height: 130, backgroundColor: '#0D0906'}} />
          <div style={{position: 'absolute', left: 1060, top: 1032, width: 560, height: 130, backgroundColor: '#0D0906'}} />
          <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 78%, rgba(3,5,9,0.55) 100%)'}} />
        </AbsoluteFill>
      </Plane>
    </Camera25D>
  );
};

// ============================ captions ============================
// Phrase windows from the measured phrase map (slice-relative seconds).

type Cap = {from: number; to: number; segs: Array<[string, boolean]>};
const CAPS: Cap[] = [
  {from: 0.02, to: 1.78, segs: [['Here is how the ', false], ['machine', true], [' worked.', false]]},
  {from: 1.8, to: 4.47, segs: [['Temu did ', false], ['not', true], [' buy products and sell them.', false]]},
  {from: 4.49, to: 7.32, segs: [['It went straight to the ', false], ['factories of China', true], [' and said:', false]]},
  {from: 7.34, to: 8.64, segs: [['we set the price', true], ['. Not you.', false]]},
  {from: 8.66, to: 9.73, segs: [['Not you', true], ['.', false]]},
  {from: 9.75, to: 12.92, segs: [['Sellers bid against each other, ', false], ['lower and lower', true], [',', false]]},
  {from: 12.94, to: 15.0, segs: [['for the right to appear on ', false], ['your screen', true], [' —', false]]},
  {from: 15.02, to: 16.27, segs: [['and Temu ', false], ['controlled everything else', true], ['.', false]]},
  {from: 16.29, to: 17.42, segs: [['The ', false], ['shipping', true], ['.', false]]},
  {from: 17.44, to: 18.61, segs: [['The ', false], ['refunds', true], ['.', false]]},
  {from: 18.63, to: 20.3, segs: [['The ', false], ['rules', true], ['.', false]]},
];

const Captions: React.FC<{t: number}> = ({t}) => {
  const cap = CAPS.find((c) => t >= c.from && t < c.to);
  if (!cap) return null;
  const fadeIn = clamp01((t - cap.from) / 0.1);
  const fadeOut = clamp01((cap.to - t) / 0.1);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 44, display: 'flex', justifyContent: 'center', opacity: Math.min(fadeIn, fadeOut)}}>
      <div
        style={{
          maxWidth: 1420,
          backgroundColor: 'rgba(6,9,16,0.78)',
          borderRadius: 12,
          padding: '12px 26px',
          fontFamily: 'Inter',
          fontWeight: 700,
          fontSize: 33,
          lineHeight: 1.3,
          textAlign: 'center',
          color: TEXT,
        }}
      >
        {cap.segs.map(([s, hot], i) => (
          <span key={i} style={hot ? {color: ORANGE_B} : undefined}>
            {s}
          </span>
        ))}
      </div>
    </div>
  );
};

// ============================ composition ============================

export const TEMU_S5_FRAMES = 609;

export const TemuScene5: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const shots: ShotDef[] = [
    {from: 0, to: 330, fadeIn: 0, fadeOut: 18, render: (local) => <ShotA local={local} />},
    {from: 312, to: 609, fadeIn: 18, fadeOut: 0, render: (local) => <ShotB local={local} />},
  ];
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <ShotList shots={shots} />
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,0.42) 100%)', pointerEvents: 'none'}} />
      <Captions t={t} />
    </AbsoluteFill>
  );
};
