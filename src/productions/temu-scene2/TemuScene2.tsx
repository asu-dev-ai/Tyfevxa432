import React from 'react';
import {
  AbsoluteFill,
  useCurrentFrame,
  interpolate,
  Easing,
} from 'remotion';
import '../../fonts';

// TEMU — SCENE 2 (Ch1 beats 1-3, "The Factory Child"). 897 frames @30fps =
// 29.90s, timed to the MEASURED speech onsets in vo_parts/part1.mp3
// (silencedetect -35dB, d=0.18). Scene 2 = part1 0.00 -> 29.90 (speech ends
// 29.54 "...counted every coin."; next phrase "It was not his first company"
// onsets at 30.04 and belongs to Scene 3). Two mid-phrase caption splits
// (8.07 and 16.85) are word-proportional inside continuous phrases — no
// impact events hang on them. All art is procedural recreation (no assets).
// One continuous scene: dusk Hangzhou factory town, lateral dolly, portrait
// card anchored right (camera-fixed), boy -> young man match-dissolve at the
// Google beat, return arc, shop lights, town windows light in VO order.

const ORANGE = '#FB7701';
const ORANGE_B = '#FF9A3D';
const BG = '#0A0E17';
const PANEL = '#131C30';
const PAPER = '#F5EFE2';
const INK = '#191919';
const TEXT = '#F2F5FA';
const MUTED = '#9AA7BD';
const EDGE = '#2C425F';
const BRICK = '#4A2E26';
const BRICK_D = '#3A241E';
const WARM = '#FFC978';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const prog = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const EO = Easing.bezier(0.16, 1, 0.3, 1);
const EIO = Easing.inOut(Easing.cubic);
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---------- portrait of young Colin Huang (our illustrated recreation) ----------
const PortraitSVG: React.FC = () => (
  <svg width="452" height="470" viewBox="0 0 452 470">
    {/* shoulders / sweater */}
    <path d="M66 470 L66 402 Q66 348 150 330 L302 330 Q386 348 386 402 L386 470 Z" fill="#22334F" />
    {/* collar shirt */}
    <path d="M196 332 L226 372 L256 332 L242 326 L226 344 L210 326 Z" fill="#C7D3E6" />
    {/* neck */}
    <rect x="204" y="286" width="44" height="52" rx="10" fill="#C98F5F" />
    {/* face */}
    <rect x="138" y="58" width="176" height="248" rx="76" fill="#DCA57C" />
    {/* ears */}
    <rect x="126" y="168" width="20" height="52" rx="9" fill="#DCA57C" />
    <rect x="306" y="168" width="20" height="52" rx="9" fill="#DCA57C" />
    {/* hair — neat black, side part */}
    <path
      d="M132 150 Q124 52 226 46 Q330 52 320 150 Q318 96 268 84 Q206 70 168 92 Q138 108 132 150 Z"
      fill="#16120F"
    />
    {/* brows */}
    <rect x="168" y="176" width="52" height="8" rx="4" fill="#16120F" opacity="0.75" />
    <rect x="234" y="176" width="52" height="8" rx="4" fill="#16120F" opacity="0.75" />
    {/* glasses */}
    <rect x="158" y="192" width="64" height="50" rx="14" fill="rgba(255,255,255,0.06)" stroke="#101418" strokeWidth="6" />
    <rect x="230" y="192" width="64" height="50" rx="14" fill="rgba(255,255,255,0.06)" stroke="#101418" strokeWidth="6" />
    <line x1="222" y1="205" x2="230" y2="205" stroke="#101418" strokeWidth="6" />
    <line x1="158" y1="204" x2="138" y2="196" stroke="#101418" strokeWidth="5" />
    <line x1="294" y1="204" x2="314" y2="196" stroke="#101418" strokeWidth="5" />
    {/* eyes */}
    <circle cx="195" cy="218" r="6.5" fill="#191410" />
    <circle cx="259" cy="218" r="6.5" fill="#191410" />
    {/* nose + quiet mouth */}
    <path d="M226 224 L220 252 Q226 258 234 254" fill="none" stroke="#B97F4E" strokeWidth="5" strokeLinecap="round" />
    <line x1="198" y1="282" x2="254" y2="282" stroke="#A96F42" strokeWidth="6" strokeLinecap="round" />
  </svg>
);

// ---------- small boy with schoolbag ----------
const BoySVG: React.FC = () => (
  <svg width="110" height="168" viewBox="0 0 110 168">
    {/* schoolbag behind */}
    <rect x="58" y="62" width="40" height="56" rx="10" fill="#8A4B38" />
    <rect x="58" y="62" width="40" height="16" rx="8" fill="#74402F" />
    {/* legs */}
    <rect x="34" y="118" width="13" height="42" rx="5" fill="#141C2E" />
    <rect x="54" y="118" width="13" height="42" rx="5" fill="#141C2E" />
    <rect x="30" y="156" width="19" height="9" rx="4" fill="#0B0F18" />
    <rect x="52" y="156" width="19" height="9" rx="4" fill="#0B0F18" />
    {/* body */}
    <rect x="28" y="58" width="46" height="64" rx="12" fill="#26395C" />
    {/* bag strap */}
    <path d="M34 62 L66 112" stroke="#8A4B38" strokeWidth="7" />
    {/* arms */}
    <rect x="16" y="64" width="13" height="46" rx="6" fill="#22334F" />
    <rect x="72" y="64" width="13" height="46" rx="6" fill="#22334F" />
    {/* head */}
    <circle cx="51" cy="34" r="25" fill="#DCA57C" />
    <path d="M24 36 Q23 4 51 4 Q79 4 78 36 L69 36 Q69 19 51 18 Q33 19 33 36 Z" fill="#16120F" />
  </svg>
);

// ---------- young man figure (matches the portrait, full body) ----------
const YoungManSVG: React.FC = () => (
  <svg width="120" height="216" viewBox="0 0 120 216">
    {/* legs + shoes */}
    <rect x="44" y="140" width="14" height="62" rx="5" fill="#141C2E" />
    <rect x="64" y="140" width="14" height="62" rx="5" fill="#141C2E" />
    <rect x="40" y="198" width="21" height="10" rx="4" fill="#0B0F18" />
    <rect x="62" y="198" width="21" height="10" rx="4" fill="#0B0F18" />
    {/* torso (sweater) + arms */}
    <rect x="28" y="58" width="66" height="90" rx="14" fill="#22334F" />
    <rect x="15" y="66" width="13" height="54" rx="6" fill="#1E2C47" />
    <rect x="94" y="66" width="13" height="54" rx="6" fill="#1E2C47" />
    {/* neck + head */}
    <rect x="48" y="42" width="26" height="22" rx="7" fill="#C98F5F" />
    <rect x="30" y="0" width="62" height="62" rx="26" fill="#DCA57C" />
    <path d="M28 30 Q25 0 61 0 Q97 0 94 30 Q92 10 61 9 Q30 10 28 30 Z" fill="#16120F" />
    {/* glasses */}
    <rect x="36" y="25" width="24" height="18" rx="6" fill="rgba(255,255,255,0.06)" stroke="#101418" strokeWidth="3.4" />
    <rect x="64" y="25" width="24" height="18" rx="6" fill="rgba(255,255,255,0.06)" stroke="#101418" strokeWidth="3.4" />
    <line x1="60" y1="31" x2="64" y2="31" stroke="#101418" strokeWidth="3.4" />
    <circle cx="48" cy="35" r="2.6" fill="#191410" />
    <circle cx="76" cy="35" r="2.6" fill="#191410" />
    <line x1="52" y1="52" x2="70" y2="52" stroke="#A96F42" strokeWidth="3.4" strokeLinecap="round" />
  </svg>
);

// ---------- bicycle + rider silhouette ----------
const BikeRider: React.FC<{t: number; flip?: boolean}> = ({t, flip}) => {
  const spin = (t * 340) % 360;
  return (
    <svg
      width="230"
      height="160"
      viewBox="0 0 230 160"
      style={flip ? {transform: 'scaleX(-1)'} : undefined}
    >
      <g stroke="#0C1220" fill="none" strokeWidth="7">
        <circle cx="52" cy="118" r="34" strokeDasharray="10 8" transform={`rotate(${spin} 52 118)`} />
        <circle cx="178" cy="118" r="34" strokeDasharray="10 8" transform={`rotate(${spin} 178 118)`} />
        <path d="M52 118 L104 74 L178 118 L92 118 L126 70" strokeLinejoin="round" />
        <path d="M126 70 L132 58 M104 74 L100 62" />
      </g>
      <g fill="#0C1220">
        {/* rider: leaning torso, head, arms to bars, legs pedalling */}
        <circle cx="98" cy="18" r="13" />
        <path d="M96 30 L118 62 L104 66 L86 38 Z" />
        <path d="M112 58 L136 62 L134 70 L110 68 Z" />
        <path d="M104 64 L92 96 L104 116 L112 100 L106 82 L116 68 Z" />
        <path d="M98 66 L118 84 L112 118 L122 120 L130 84 L112 60 Z" opacity="0.85" />
        <rect x="88" y="56" width="26" height="9" rx="4" />
      </g>
    </svg>
  );
};

// ---------- factory worker (the parents' generation) ----------
const WorkerSVG: React.FC = () => (
  <svg width="92" height="178" viewBox="0 0 92 178">
    {/* legs mid-stride */}
    <path d="M38 108 L30 160 L40 162 L48 118 Z" fill="#141C2E" />
    <path d="M52 108 L64 156 L74 152 L60 112 Z" fill="#10182A" />
    <rect x="24" y="158" width="18" height="8" rx="4" fill="#0B0F18" />
    <rect x="62" y="150" width="18" height="8" rx="4" fill="#0B0F18" transform="rotate(-14 62 150)" />
    {/* jacket body */}
    <rect x="26" y="44" width="42" height="68" rx="10" fill="#2E4057" />
    <rect x="44" y="44" width="5" height="68" fill="#22334F" />
    {/* arms: one swinging, one carrying a lunch bag */}
    <rect x="14" y="50" width="12" height="48" rx="6" fill="#283A52" transform="rotate(9 20 54)" />
    <rect x="66" y="50" width="12" height="46" rx="6" fill="#283A52" transform="rotate(-12 72 54)" />
    <rect x="76" y="92" width="15" height="19" rx="3" fill="#8A4B38" />
    {/* head + cap */}
    <rect x="38" y="30" width="18" height="16" rx="6" fill="#C98F5F" />
    <circle cx="47" cy="22" r="17" fill="#DCA57C" />
    <path d="M29 20 Q30 4 47 4 Q64 4 65 20 L65 23 L29 23 Z" fill="#1B2947" />
    <rect x="27" y="21" width="40" height="5" rx="2" fill="#1B2947" />
  </svg>
);

// ---------- one dormitory window that lights up ----------
const TownWindow: React.FC<{
  x: number;
  lit: number; // 0..1
  label: string;
  labelAt: number;
  t: number;
  family?: boolean;
}> = ({x, lit, label, labelAt, t, family}) => {
  const lp = EO(prog(t, labelAt, labelAt + 0.55));
  return (
    <div style={{position: 'absolute', left: x - 25, top: 706, width: 200}}>
      <div
        style={{
          width: 150,
          height: 118,
          marginLeft: 25,
          borderRadius: 6,
          border: '3px solid #0E1626',
          backgroundColor: lit > 0.03 ? '#F7C873' : '#131D31',
          boxShadow:
            lit > 0.03
              ? `0 0 ${
                  34 * lit +
                  // the family window's glow breathes through the coin beat
                  (family
                    ? Math.max(0, Math.sin((t - 27.8) * 3.2)) * 7 * prog(t, 27.8, 28.2) * (1 - prog(t, 29.6, 29.95))
                    : 0)
                }px ${8 * lit}px rgba(247,200,115,0.35)`
              : 'none',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        <div style={{position: 'absolute', left: '50%', top: 0, width: 3, height: '100%', backgroundColor: '#0E1626', opacity: 0.6}} />
        <div style={{position: 'absolute', top: '50%', left: 0, width: '100%', height: 3, backgroundColor: '#0E1626', opacity: 0.6}} />
        {family && lit > 0.4 && (
          <svg width="150" height="118" viewBox="0 0 150 118" style={{position: 'absolute', inset: 0, opacity: (lit - 0.4) / 0.6}}>
            <circle cx="46" cy="50" r="13" fill="#3A2415" />
            <path d="M28 118 L30 72 Q46 60 62 72 L64 118 Z" fill="#3A2415" />
            <circle cx="102" cy="54" r="11" fill="#3A2415" />
            <path d="M86 118 L88 78 Q102 68 116 78 L118 118 Z" fill="#3A2415" />
            <circle cx="76" cy="70" r="8" fill="#3A2415" />
            <path d="M66 118 L68 90 Q76 84 86 90 L88 118 Z" fill="#3A2415" />
          </svg>
        )}
        {/* coin jar on the family window's sill — coins land on the VO's words */}
        {family && (
          <div style={{position: 'absolute', left: 47, top: 76, width: 56, height: 40}}>
            <div
              style={{
                position: 'absolute',
                inset: 0,
                border: '3px solid rgba(58,36,21,0.75)',
                borderTop: 'none',
                borderRadius: '4px 4px 10px 10px',
                backgroundColor: 'rgba(255,255,255,0.13)',
              }}
            />
            {[28.25, 28.85, 29.25].map((ct, i) => {
              const fall = prog(t, ct - 0.25, ct);
              if (fall <= 0) return null;
              return (
                <div
                  key={i}
                  style={{
                    position: 'absolute',
                    left: 20,
                    top: lerp(-30, 21 - i * 8, Easing.in(Easing.quad)(fall)),
                    width: 15,
                    height: 15,
                    borderRadius: '50%',
                    backgroundColor: '#E9C46A',
                    border: '2px solid #8A6420',
                    opacity: prog(t, ct - 0.25, ct - 0.18),
                  }}
                />
              );
            })}
          </div>
        )}
      </div>
      <div
        style={{
          marginTop: 12,
          textAlign: 'center',
          fontFamily: 'Inter',
          fontWeight: 700,
          fontSize: 17,
          letterSpacing: 2,
          color: TEXT,
          whiteSpace: 'nowrap',
          opacity: lp,
          transform: `translateY(${lerp(6, 0, lp)}px)`,
        }}
      >
        {label}
      </div>
    </div>
  );
};

// ---------- the world (dolly layer) ----------
const World: React.FC<{t: number}> = ({t}) => {
  const campusIn = EO(prog(t, 11.9, 13.3));
  const campusOut = prog(t, 17.8, 20.6);
  const campusOpacity = campusIn * (1 - campusOut);
  const campusX = lerp(70, 0, campusIn) + campusOut * 190;
  const boyOut = prog(t, 11.85, 13.1);
  const manIn = EO(prog(t, 12.2, 13.3));
  const manOut = 1 - prog(t, 18.6, 20.4);
  const boyStep = EO(prog(t, 7.3, 8.2));
  const warmGlow = 0.5 - 0.35 * prog(t, 11.9, 13.3) + 0.4 * prog(t, 17.8, 19.6);
  const shopLit = EO(prog(t, 19.95, 20.65));
  const arcP = prog(t, 17.9, 19.3);
  const w1 = EO(prog(t, 24.5, 25.1));
  const w2 = EO(prog(t, 25.55, 26.15));
  const w3 = EO(prog(t, 27.15, 27.8));
  const codeScroll = (t * 26) % 120;

  const riders: Array<{lane: number; start: number; speed: number; flip?: boolean; seed: number}> = [
    {lane: 0, start: -320, speed: 64, seed: 1},
    {lane: 0, start: -1080, speed: 72, seed: 2},
    {lane: 0, start: 2180, speed: -53, flip: true, seed: 3},
    {lane: 1, start: -520, speed: 97, seed: 4},
    {lane: 1, start: -1650, speed: 88, seed: 5},
    {lane: 1, start: -2600, speed: 104, seed: 6},
    // far lane (upgrade pass): smaller, slower, dimmer — a third depth of traffic
    {lane: 2, start: -700, speed: 41, seed: 7},
    {lane: 2, start: -1900, speed: 47, flip: true, seed: 8},
    // in frame from the first second — the scene must open alive, not empty
    {lane: 2, start: 550, speed: 38, seed: 10},
    // one more near rider, the fastest of the stream
    {lane: 1, start: -3150, speed: 112, seed: 9},
  ];

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {/* sky */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, #0A0E17 0%, #101A2E 46%, #33241C 78%, #453023 100%)',
        }}
      />
      {/* far skyline (parallax counter-move) */}
      <div style={{position: 'absolute', inset: 0, transform: `translateX(${60 * prog(t, 0, 29.9)}px)`}}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 60 + i * 330,
              top: 470 - (i % 3) * 36,
              width: 190,
              height: 410,
              backgroundColor: '#0D1524',
              opacity: 0.8,
            }}
          >
            <div style={{position: 'absolute', left: 74, top: -52, width: 26, height: 52, backgroundColor: '#0D1524'}} />
          </div>
        ))}
      </div>
      {/* warm town glow */}
      <div
        style={{
          position: 'absolute',
          left: -200,
          top: 260,
          width: 1250,
          height: 800,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,180,90,0.20) 0%, rgba(255,180,90,0) 65%)',
          opacity: warmGlow,
        }}
      />

      {/* ---- factory building + gates ---- */}
      <div style={{position: 'absolute', left: 120, top: 206, width: 590, height: 674}}>
        <div style={{position: 'absolute', left: 30, top: 0, width: 500, height: 400, backgroundColor: BRICK_D, border: `3px solid ${EDGE}`}}>
          {/* brick courses */}
          {[0, 1, 2, 3, 4, 5, 6, 7].map((r) => (
            <div key={r} style={{position: 'absolute', left: 0, right: 0, top: 44 + r * 46, height: 2, backgroundColor: 'rgba(0,0,0,0.28)'}} />
          ))}
          {/* window grid */}
          {[0, 1, 2, 3].map((r) =>
            [0, 1, 2, 3, 4].map((c) => {
              const flick = (r * 5 + c) % 7 === 3 ? 0.55 + 0.45 * Math.sin(t * 2.1 + r * 3 + c) : 1;
              return (
                <div
                  key={`${r}-${c}`}
                  style={{
                    position: 'absolute',
                    left: 34 + c * 92,
                    top: 36 + r * 88,
                    width: 52,
                    height: 58,
                    backgroundColor: (r * 5 + c) % 3 === 2 ? '#182540' : '#F7C873',
                    opacity: ((r * 5 + c) % 3 === 2 ? 0.25 : 0.82) * flick,
                    borderRadius: 3,
                  }}
                />
              );
            })
          )}
          {/* chimney + smoke */}
          <div style={{position: 'absolute', left: 66, top: -118, width: 40, height: 118, backgroundColor: BRICK_D, border: `3px solid ${EDGE}`, borderBottom: 'none'}}>
            {[0, 1, 2, 3, 4].map((i) => {
              const ph = (t * 0.24 + i * 0.21) % 1;
              return (
                <div
                  key={i}
                  style={{
                    position: 'absolute',
                    left: 6 - ph * 18,
                    top: -16 - ph * 66,
                    width: 26 + ph * 30,
                    height: 26 + ph * 30,
                    borderRadius: '50%',
                    backgroundColor: '#8FA3BF',
                    opacity: 0.30 * (1 - ph),
                  }}
                />
              );
            })}
          </div>
        </div>
        {/* gate pillars + lintel */}
        <div style={{position: 'absolute', left: 196, top: 318, width: 44, height: 364, backgroundColor: BRICK, border: `3px solid ${EDGE}`}} />
        <div style={{position: 'absolute', left: 452, top: 318, width: 44, height: 364, backgroundColor: BRICK, border: `3px solid ${EDGE}`}} />
        <div
          style={{
            position: 'absolute',
            left: 176,
            top: 272,
            width: 340,
            height: 52,
            backgroundColor: BRICK,
            border: `3px solid ${EDGE}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#E8D9B0',
            fontFamily: 'Inter',
            fontWeight: 800,
            fontSize: 21,
            letterSpacing: 6,
          }}
        >
          HANGZHOU WORKS
        </div>
        {/* notice board */}
        <div
          style={{
            position: 'absolute',
            left: 500,
            top: 336,
            width: 196,
            backgroundColor: PANEL,
            border: `2px solid ${EDGE}`,
            borderRadius: 8,
            padding: '12px 16px',
          }}
        >
          <div style={{fontFamily: 'Bebas Neue', fontSize: 30, letterSpacing: 3, color: TEXT}}>HANGZHOU</div>
          <div style={{fontFamily: 'Inter', fontWeight: 600, fontSize: 19, color: MUTED, letterSpacing: 2}}>· 1980s</div>
        </div>
      </div>

      {/* ---- Google-era campus card ---- */}
      <div
        style={{
          position: 'absolute',
          left: 800,
          top: 238,
          width: 610,
          height: 486,
          backgroundColor: PANEL,
          border: `2px solid ${EDGE}`,
          borderRadius: 16,
          opacity: campusOpacity,
          transform: `translateX(${campusX}px)`,
          overflow: 'hidden',
          boxShadow: '0 26px 60px rgba(0,0,0,0.5)',
        }}
      >
        {/* glass facade strips */}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 348 + i * 44,
              top: 0,
              width: 34,
              height: '100%',
              background: 'linear-gradient(180deg, rgba(160,195,235,0.20), rgba(120,160,210,0.07))',
            }}
          />
        ))}
        <div
          style={{
            position: 'absolute',
            left: 330,
            top: -60,
            width: 120,
            height: 620,
            background: 'linear-gradient(100deg, transparent, rgba(255,255,255,0.10), transparent)',
            transform: 'rotate(8deg)',
          }}
        />
        {/* code screen */}
        <div
          style={{
            position: 'absolute',
            left: 30,
            top: 34,
            width: 300,
            height: 300,
            backgroundColor: '#070C16',
            borderRadius: 10,
            border: '2px solid #22334F',
            overflow: 'hidden',
            padding: '16px 18px',
            boxSizing: 'border-box',
          }}
        >
          <div style={{transform: `translateY(${-codeScroll}px)`}}>
            {[0, 1].map((rep) => (
              <div key={rep}>
                {Array.from({length: 9}).map((_, i) => (
                  <div key={i} style={{display: 'flex', gap: 8, marginBottom: 13, marginLeft: (i % 3) * 16}}>
                    <div style={{width: 40 + rnd(i * 3 + rep) * 60, height: 11, borderRadius: 3, backgroundColor: i % 4 === 1 ? ORANGE_B : '#3D5A80'}} />
                    <div style={{width: 30 + rnd(i * 7 + rep) * 80, height: 11, borderRadius: 3, backgroundColor: i % 3 === 2 ? '#57A773' : '#2C425F'}} />
                    <div style={{width: 24 + rnd(i * 11 + rep) * 44, height: 11, borderRadius: 3, backgroundColor: '#22334F'}} />
                  </div>
                ))}
              </div>
            ))}
          </div>
          {/* the terminal cursor keeps blinking over the scrolling code */}
          <div
            style={{
              position: 'absolute',
              left: 18,
              bottom: 12,
              width: 12,
              height: 17,
              backgroundColor: ORANGE_B,
              opacity: t * 1.4 % 1 < 0.55 ? 0.9 : 0.08,
            }}
          />
        </div>
        {/* a small line chart draws itself on the glass side of the card */}
        <div
          style={{
            position: 'absolute',
            left: 356,
            top: 236,
            width: 224,
            height: 150,
            backgroundColor: '#0A1120',
            border: '2px solid #22334F',
            borderRadius: 10,
            padding: '10px 12px',
            boxSizing: 'border-box',
          }}
        >
          <div style={{fontFamily: 'Inter', fontWeight: 700, fontSize: 13, letterSpacing: 3, color: MUTED}}>SEARCHES</div>
          <svg width="196" height="100" viewBox="0 0 196 100" style={{marginTop: 6}}>
            <path d="M4 88 L44 80 L84 62 L124 40 L164 22 L192 10" fill="none" stroke={EDGE} strokeWidth="1" opacity="0.6" />
            <path
              d="M4 88 L44 80 L84 62 L124 40 L164 22 L192 10"
              fill="none"
              stroke={ORANGE_B}
              strokeWidth="3"
              pathLength={100}
              strokeDasharray="100"
              strokeDashoffset={100 - 100 * EIO(prog(t, 14.2, 17.6))}
            />
            {(() => {
              const p = EIO(prog(t, 14.2, 17.6));
              const pts: Array<[number, number]> = [[4, 88], [44, 80], [84, 62], [124, 40], [164, 22], [192, 10]];
              const seg = Math.min(4, Math.floor(p * 5));
              const fr = p * 5 - seg;
              const [x1, y1] = pts[seg];
              const [x2, y2] = pts[seg + 1];
              return <circle cx={x1 + (x2 - x1) * fr} cy={y1 + (y2 - y1) * fr} r="4.5" fill={ORANGE_B} />;
            })()}
          </svg>
        </div>
        <div
          style={{
            position: 'absolute',
            left: 30,
            top: 344,
            fontFamily: 'Inter',
            fontWeight: 700,
            fontSize: 20,
            letterSpacing: 4,
            color: MUTED,
          }}
        >
          CALIFORNIA · c. 2004
        </div>
        <div
          style={{
            position: 'absolute',
            left: 30,
            bottom: 60,
            fontFamily: 'Bebas Neue',
            fontSize: 40,
            letterSpacing: 4,
            color: TEXT,
          }}
        >
          SEARCH CAMPUS
        </div>
      </div>

      {/* return arc (campus -> home), drawn as the VO says he went home */}
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <path
          d="M1080 210 Q700 60 400 260"
          fill="none"
          stroke={ORANGE}
          strokeWidth="3.5"
          pathLength={1000}
          strokeDasharray="1000"
          strokeDashoffset={1000 - arcP * 1000}
          opacity={0.85 * (1 - prog(t, 21.5, 23.5))}
        />
        {arcP > 0 && arcP < 1 &&
          (() => {
            const q = arcP;
            const cx = (1 - q) * (1 - q) * 1080 + 2 * (1 - q) * q * 700 + q * q * 400;
            const cy = (1 - q) * (1 - q) * 210 + 2 * (1 - q) * q * 60 + q * q * 260;
            const dx = 2 * (1 - q) * (700 - 1080) + 2 * q * (400 - 700);
            const dy = 2 * (1 - q) * (60 - 210) + 2 * q * (260 - 60);
            const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
            return (
              <g transform={`translate(${cx} ${cy}) rotate(${ang}) scale(0.62)`}>
                <g transform="translate(-75 -40)">
                  <path
                    d="M6 44 L60 40 L96 14 L110 14 L96 40 L144 38 L148 44 L148 48 L96 48 L108 68 L96 68 L78 48 L20 52 Z"
                    fill="#C7D3E6"
                  />
                  <rect x="118" y="40" width="16" height="7" fill={ORANGE} />
                </g>
              </g>
            );
          })()}
      </svg>

      {/* ---- dormitory / town block with the shop ---- */}
      <div style={{position: 'absolute', left: 90, top: 668, width: 1130, height: 212}}>
        <div style={{position: 'absolute', inset: 0, backgroundColor: '#1A1410', border: `3px solid ${EDGE}`, borderBottom: 'none'}} />
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => {
          // dormitory windows wake one by one as the town comes home (upgrade)
          const litAt = [0, 21.8, 0, 0, 23.4, 0, 0, 26.6, 0, 0][i];
          const lit = litAt ? EO(prog(t, litAt, litAt + 0.5)) : 0;
          const flick = i === 5 ? 0.55 + 0.45 * Math.sin(t * 2.3 + 2) : 1;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: 26 + i * 82,
                top: 26,
                width: 46,
                height: 56,
                backgroundColor: lit > 0.03 ? '#F7C873' : '#131D31',
                borderRadius: 3,
                opacity: (lit > 0.03 ? 0.3 + 0.7 * lit : 0.9) * flick,
                boxShadow: lit > 0.03 ? '0 0 14px 3px rgba(247,200,115,0.35)' : undefined,
              }}
            />
          );
        })}
        {/* a cooking-fire pipe on the dormitory roof breathes its own smoke */}
        <div style={{position: 'absolute', left: 906, top: -34, width: 16, height: 36, backgroundColor: '#22334F', borderRadius: 3}} />
        {[0, 1, 2].map((i) => {
          const ph = (t * 0.2 + i * 0.33) % 1;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: 898 + ph * 26,
                top: -44 - ph * 64,
                width: 22 + ph * 30,
                height: 22 + ph * 30,
                borderRadius: '50%',
                backgroundColor: '#5A6E8C',
                opacity: 0.16 * (1 - ph),
              }}
            />
          );
        })}
        {/* delivery crates stack up beside the storefront just before it lights */}
        {[0, 1].map((i) => {
          const pop = EO(prog(t, 18.9 + i * 0.5, 19.25 + i * 0.5));
          if (pop <= 0) return null;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: 314 + i * 8,
                top: 128 - i * 42,
                width: 56 - i * 10,
                height: 42,
                backgroundColor: i ? '#31435F' : ORANGE,
                borderRadius: 4,
                transform: `scale(${pop})`,
                transformOrigin: '50% 100%',
                opacity: 0.95,
              }}
            >
              <div style={{position: 'absolute', left: '50%', top: 0, width: 5, height: '100%', backgroundColor: 'rgba(0,0,0,0.22)'}} />
            </div>
          );
        })}
        {/* storefront (left end of the block) */}
        <div style={{position: 'absolute', left: 0, top: -6, width: 300, height: 218}}>
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: 300,
              height: 40,
              background: `repeating-linear-gradient(90deg, ${ORANGE} 0 30px, ${PAPER} 30px 60px)`,
              opacity: 0.25 + shopLit * 0.75,
              borderRadius: '0 0 8px 8px',
            }}
          />
          {/* fascia plaque — the shop's name, lit with the shop */}
          <div
            style={{
              position: 'absolute',
              left: 22,
              top: 48,
              backgroundColor: '#0E1626',
              color: TEXT,
              fontFamily: 'Inter',
              fontWeight: 700,
              fontSize: 16,
              letterSpacing: 2,
              padding: '6px 12px',
              borderRadius: 4,
              whiteSpace: 'nowrap',
              opacity: shopLit,
              // the plaque settles with a decaying swing once the shop lights
              transform:
                t > 20.25
                  ? `rotate(${2.4 * Math.sin((t - 20.25) * 6) * Math.exp(-(t - 20.25) * 1.7)}deg)`
                  : undefined,
              transformOrigin: '50% 0',
            }}
          >
            ONLINE SHOP · 2015
          </div>
          <div
            style={{
              position: 'absolute',
              left: 22,
              top: 88,
              width: 168,
              height: 94,
              borderRadius: 6,
              border: '3px solid #0E1626',
              backgroundColor: shopLit > 0.03 ? '#F7C873' : '#131D31',
              boxShadow: shopLit > 0.03 ? `0 0 ${36 * shopLit}px ${10 * shopLit}px rgba(247,200,115,0.4)` : 'none',
              overflow: 'hidden',
            }}
          >
            {shopLit > 0.1 && (
              <div style={{display: 'flex', gap: 9, padding: '12px 12px 8px', opacity: shopLit}}>
                {[0, 1, 2].map((i) => (
                  <div key={i} style={{width: 36, height: 36, backgroundColor: i === 1 ? ORANGE : '#31435F', borderRadius: 5}}>
                    <div style={{width: 22, height: 6, backgroundColor: PAPER, margin: '22px auto 0', borderRadius: 2, opacity: 0.85}} />
                  </div>
                ))}
              </div>
            )}
            {shopLit > 0.1 && (
              <div style={{padding: '0 12px', fontFamily: 'Inter', fontWeight: 800, fontSize: 13, color: INK, opacity: shopLit}}>
                OPEN · ONLINE
              </div>
            )}
          </div>
          <div style={{position: 'absolute', left: 214, top: 88, width: 62, height: 94, backgroundColor: '#0E1626', borderRadius: 6}} />
        </div>
      </div>

      {/* the three windows of the ignored (foreground cards on the pavement line) */}
      <div style={{position: 'absolute', left: 0, top: 0, width: '100%', height: '100%'}}>
        <TownWindow x={470} lit={w1} label="SMALL CITIES" labelAt={24.5} t={t} />
        <TownWindow x={700} lit={w2} label="FACTORY TOWNS" labelAt={25.55} t={t} />
        <TownWindow x={930} lit={w3} label="FAMILIES" labelAt={27.15} t={t} family />
      </div>

      {/* ---- the parents' generation: workers walk through the gates as the
          VO says "His parents worked in a factory" (onset 5.41) ---- */}
      {[0, 1].map((i) => {
        const start = 5.5 + i * 0.85;
        const wt = t - start;
        if (wt < 0) return null;
        const wx = 706 + i * 48 - 54 * wt;
        const fade = 1 - prog(t, 9.2 + i * 0.8, 9.9 + i * 0.8);
        if (fade <= 0) return null;
        const bob = -Math.abs(Math.sin(wt * 5.4)) * 3.5;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: wx,
              top: 702 + bob,
              opacity: fade * 0.96,
              transform: `scale(${1 - i * 0.06}) rotate(${Math.sin(wt * 5.4) * 1.8}deg)`,
              transformOrigin: '50% 100%',
            }}
          >
            <WorkerSVG />
          </div>
        );
      })}
      {/* a third worker crosses the other way, against the factory flow */}
      {(() => {
        const wt = t - 8.7;
        if (wt < 0) return null;
        const fade = prog(t, 8.7, 9.3) * (1 - prog(t, 13.6, 14.6));
        if (fade <= 0) return null;
        const wx = 330 + 46 * wt;
        const bob = -Math.abs(Math.sin(wt * 5.1)) * 3.5;
        return (
          <div
            style={{
              position: 'absolute',
              left: wx,
              top: 706 + bob,
              opacity: fade * 0.92,
              transform: `scaleX(-1) rotate(${-Math.sin(wt * 5.1) * 1.8}deg) scale(0.94)`,
              transformOrigin: '50% 100%',
            }}
          >
            <WorkerSVG />
          </div>
        );
      })()}
      {/* two customers drift to the lit shop door and linger */}
      {[0, 1].map((i) => {
        const arriveAt = 21.6 + i * 1.6;
        const walkP = EO(prog(t, arriveAt, arriveAt + 1.8));
        const fade = prog(t, arriveAt, arriveAt + 0.4) * (1 - prog(t, 27.4, 28.4));
        if (fade <= 0) return null;
        const cx = lerp(120 - i * 60, 252 - i * 44, walkP);
        const bob = walkP < 1 ? -Math.abs(Math.sin((t - arriveAt) * 5.2)) * 3 : 0;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: cx,
              top: 752 + bob,
              opacity: fade * 0.9,
              transform: 'scale(0.72)',
              transformOrigin: '50% 100%',
            }}
          >
            <WorkerSVG />
          </div>
        );
      })}

      {/* ---- boy (fades out at the dissolve) ---- */}
      <div
        style={{
          position: 'absolute',
          left: 636 - boyStep * 16 - EO(prog(t, 6.3, 7.1)) * 12,
          top:
            712 +
            Math.abs(Math.sin(prog(t, 7.3, 8.2) * Math.PI)) * -4 +
            Math.abs(Math.sin(prog(t, 6.3, 7.1) * Math.PI)) * -3,
          opacity: 1 - boyOut,
          transform: `rotate(${Math.sin(t * 0.8) * 0.7}deg) scale(${1 - boyOut * 0.12})`,
          transformOrigin: '50% 100%',
        }}
      >
        <BoySVG />
      </div>
      {/* ---- young man at the campus (fades in) ---- */}
      <div
        style={{
          position: 'absolute',
          left: 1012,
          top: 664,
          opacity: manIn * manOut,
          transform: `translateX(${campusOut * 190}px)`,
        }}
      >
        <YoungManSVG />
      </div>

      {/* ---- street + bicycle streams (staggered, varied, never a clean loop) ---- */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 880, height: 200, backgroundColor: '#11182A'}}>
        <div style={{height: 5, backgroundColor: '#2C425F'}} />
        <div style={{position: 'absolute', top: 96, left: 0, right: 0, height: 3, background: 'repeating-linear-gradient(90deg, #33486B 0 60px, transparent 60px 120px)', opacity: 0.5}} />
      </div>
      {riders.map((r, i) => {
        const range = 2450;
        let x = r.start + r.speed * t;
        const wrapped = ((x + 350) % range + range) % range - 350;
        const pass = Math.floor((x + 350) / range);
        const laneCfg = [
          {y: 838, s: 0.8, o: 0.75},
          {y: 902, s: 1.08, o: 0.95},
          {y: 798, s: 0.58, o: 0.45},
        ][r.lane];
        const y = laneCfg.y + Math.sin(t * 6.4 + i * 2.1) * 2.5 + (rnd(r.seed * 31 + pass) - 0.5) * 8;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: wrapped,
              top: y,
              transform: `scale(${laneCfg.s})`,
              transformOrigin: '0 100%',
              opacity: laneCfg.o,
            }}
          >
            <BikeRider t={t + r.seed * 1.7} flip={r.flip} />
            {/* headlamps on two riders — a bright moving point in the dark street */}
            {(r.seed === 9 || r.seed === 10) && (
              <>
                <div
                  style={{
                    position: 'absolute',
                    left: r.flip ? 4 : 198,
                    top: 92,
                    width: 15,
                    height: 15,
                    borderRadius: '50%',
                    backgroundColor: '#F7C873',
                    boxShadow: '0 0 18px 8px rgba(247,200,115,0.45)',
                    opacity: 0.85 + 0.15 * Math.sin(t * 7 + r.seed),
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    left: r.flip ? -16 : 168,
                    top: 128,
                    width: 92,
                    height: 20,
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(247,200,115,0.20) 0%, transparent 70%)',
                  }}
                />
              </>
            )}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- portrait card (camera-fixed, right third) ----------
const PortraitCard: React.FC<{t: number}> = ({t}) => {
  const labelIn = EO(prog(t, 2.89, 3.4));
  const gleam = prog(t, 13.5, 14.7);
  const breathe = 1 + 0.008 * Math.sin(t * 0.9);
  return (
    <div
      style={{
        position: 'absolute',
        left: 1330,
        top: 92,
        width: 470,
        height: 700,
        backgroundColor: PANEL,
        border: `2px solid ${EDGE}`,
        borderRadius: 16,
        overflow: 'hidden',
        boxShadow: '0 30px 70px rgba(0,0,0,0.55)',
      }}
    >
      <div style={{transform: `scale(${breathe})`, transformOrigin: '50% 30%'}}>
        <PortraitSVG />
      </div>
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          width: 170,
          left: lerp(-200, 520, gleam),
          background: 'linear-gradient(100deg, transparent, rgba(255,255,255,0.13), transparent)',
          opacity: gleam > 0 && gleam < 1 ? 1 : 0,
        }}
      />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, padding: '20px 30px 24px', background: 'linear-gradient(180deg, rgba(19,28,48,0) 0%, rgba(19,28,48,0.94) 30%)'}}>
        <div
          style={{
            fontFamily: 'Bebas Neue',
            fontSize: 54,
            letterSpacing: 5,
            color: TEXT,
            opacity: labelIn,
            transform: `translateY(${lerp(14, 0, labelIn)}px)`,
          }}
        >
          COLIN HUANG
        </div>
        <div
          style={{
            fontFamily: 'Inter',
            fontWeight: 600,
            fontSize: 20,
            letterSpacing: 3,
            color: MUTED,
            opacity: labelIn,
            marginTop: 2,
          }}
        >
          THE MAN BEHIND THE EMPIRE
        </div>
        <div style={{height: 3, backgroundColor: ORANGE, width: 120 * labelIn, marginTop: 14, borderRadius: 2}} />
      </div>
    </div>
  );
};

// ---------- captions (measured onsets; splits at 8.07 / 16.85 proportional) ----------
type Cap = {from: number; to: number; segs: Array<[string, boolean]>};
const CAPS: Cap[] = [
  {from: 0.0, to: 2.44, segs: [['Every empire has a ', false], ['man', true], [' behind it.', false]]},
  {from: 2.89, to: 4.85, segs: [['This one\u2019s name is ', false], ['Colin Huang', true], ['.', false]]},
  {from: 5.41, to: 8.07, segs: [['His parents worked in a ', false], ['factory', true], ['.', false]]},
  {from: 8.07, to: 11.61, segs: [['He was a brilliant kid from ', false], ['Hangzhou', true], ['', false]]},
  {from: 12.01, to: 13.48, segs: [['who talked his way into a job at ', false], ['Google', true], [',', false]]},
  {from: 14.04, to: 16.85, segs: [['writing ', false], ['code', true], [' in ', false], ['California', true], ['\u2026', false]]},
  {from: 16.85, to: 19.23, segs: [['and then, in ', false], ['twenty fifteen', true], [', he went home to ', false], ['China', true], ['', false]]},
  {from: 19.61, to: 21.13, segs: [['and started an ', false], ['online shop', true], ['', false]]},
  {from: 21.52, to: 23.92, segs: [['for the people everyone else ', false], ['ignored', true], [' \u2014', false]]},
  {from: 24.35, to: 26.39, segs: [['the ', false], ['small cities', true], [', the ', false], ['factory towns', true], [',', false]]},
  {from: 27.07, to: 29.54, segs: [['the families who ', false], ['counted every coin', true], ['.', false]]},
];

const Captions: React.FC<{t: number}> = ({t}) => {
  const cap = CAPS.find((c) => t >= c.from && t < c.to);
  if (!cap) return null;
  const fadeIn = clamp01((t - cap.from) / 0.1);
  const fadeOut = clamp01((cap.to - t) / 0.1);
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 44,
        display: 'flex',
        justifyContent: 'center',
        opacity: Math.min(fadeIn, fadeOut),
      }}
    >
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

// ---------- composition ----------
export const TEMU_S2_FRAMES = 897;

export const TemuScene2: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const dolly = EIO(prog(t, 0, 29.9));
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translateX(${lerp(30, -95, dolly)}px) scale(${1 + 0.045 * dolly})`,
          transformOrigin: '42% 58%',
        }}
      >
        <World t={t} />
      </div>
      <PortraitCard t={t} />
      {/* vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,0.42) 100%)',
          pointerEvents: 'none',
        }}
      />
      <Captions t={t} />
    </AbsoluteFill>
  );
};
