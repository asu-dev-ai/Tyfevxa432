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
  pointPose,
  turnPose,
  sitPose,
  TrackSegment,
  FlickerLight,
  GlowWindow,
} from '../../animation-system';

// TEMU — SCENE 7 (Ch2 beat 5, "The Casino"). 471 frames @30fps = 15.70s,
// timed to the MEASURED speech onsets in vo_parts/part2.mp3 (silencedetect
// -35dB d=0.18; fine pass -42dB d=0.07). Scene 7 = part2 59.70 -> 75.40.
// Phrase onsets (part2 s -> scene-local s): casino-line 59.73->0.03 ·
// spin 63.59->3.89 · scratch 64.70->5.00 · gift 65.99->6.29 ·
// millions 68.58->8.88 · playing 71.38->11.68 · checkout 72.92->13.22.
// Speech ends 74.56 part2 -> 14.86 local.
// One set (a night room, a counter, one big phone), two framings. The
// shopper sits beside the phone and plays it: the wheel spins on the VO's
// command and stops a millimetre short of JACKPOT, the coin scratches the
// card open on "Your free gift…", referral bubbles multiply on "Millions
// of shoppers…", and every game ends sliding into the pulsing CHECKOUT
// button. No figures anywhere: the wheel's segments are words, the cart
// counts the three games the VO just named — interface dramatisation,
// not sourced data (FACTS.md carries no casino numbers).

const ORANGE = '#FB7701';
const ORANGE_B = '#FF9A3D';
const GOLD = '#F5B93F';
const GOLD_B = '#FFD97A';
const BG = '#0A0E17';
const TEXT = '#F2F5FA';
const MUTED = '#9AA7BD';
const EDGE = '#2C425F';
const INK = '#23202A';
const PAPER = '#F3EDDD';
const SKIN = '#DCA57C';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const prog = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const EO = Easing.bezier(0.16, 1, 0.3, 1);
const EIO = Easing.inOut(Easing.cubic);
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// key frames (global, 30fps)
const CASINO_F = 72; // marquee bulbs wake on "casino"
const SWIPE1_F = 40; // an idle scroll during line 1
const SWIPE2_F = 108; // feed throws the wheel card up
const TAP_F = 132; // thumb hits SPIN on "Spin the wheel."
const SPIN_END = 184; // wheel rotation settles (wobble runs to 214)
const CLOSE_F = 216; // "SO CLOSE!" tag pops
const SCRATCH_IN = 150; // scratch card slides in on "Scratch the card."
const COIN_IN = 176;
const STROKES = [
  {a: 186, b: 204},
  {a: 208, b: 226},
  {a: 230, b: 246},
];
const GAMES_IN = 300; // games hub replaces the two cards
const SHEET_F = 388; // checkout sheet slides up
const CHING_F = 436; // cheap cha-ching on "checkout."

const PHONE = {x: 845, y: 124, w: 430, h: 760};
const SCREEN = {x: PHONE.x + 18, y: PHONE.y + 18, w: PHONE.w - 36, h: PHONE.h - 36};
const COUNTER_Y = 884;
const FLOOR_Y = 1030;

// ============================ the shopper ============================

const Shopper: React.FC<{f: number}> = ({f}) => {
  const track: TrackSegment[] = [
    {start: 0, end: 471, pose: () => sitPose(1), blendIn: 0, blendOut: 0, replace: true},
    {start: 0, end: 471, pose: () => turnPose(0.5), blendIn: 0, blendOut: 0},
    {start: 112, end: 178, pose: () => pointPose(0.92), blendIn: 8, blendOut: 10},
    {start: 184, end: 238, pose: () => reactPose('surprised', 0.9), blendIn: 5, blendOut: 10},
    {start: 246, end: 348, pose: () => reactPose('pleased', 0.8), blendIn: 10, blendOut: 10},
    {start: 398, end: 471, pose: () => reactPose('worried', 0.85), blendIn: 12, blendOut: 0},
  ];
  return (
    <div style={{position: 'absolute', left: 285, top: FLOOR_Y - 540}}>
      <CharacterRig spec={CAST.shopper} pose={evalTrack(track, f, 3)} height={540} />
    </div>
  );
};

const Stool: React.FC = () => (
  <div>
    <div style={{position: 'absolute', left: 363, top: 916, width: 132, height: 15, backgroundColor: '#4A3421', borderRadius: 6, boxShadow: '0 4px 10px rgba(0,0,0,0.5)'}} />
    <div style={{position: 'absolute', left: 379, top: 931, width: 11, height: 99, backgroundColor: '#38281A'}} />
    <div style={{position: 'absolute', left: 468, top: 931, width: 11, height: 99, backgroundColor: '#38281A'}} />
    <div style={{position: 'absolute', left: 379, top: 990, width: 100, height: 7, backgroundColor: '#38281A'}} />
  </div>
);

// ============================ phone dressing ============================

// marquee bulbs around the bezel — a casino's frame on a shop's body
const BULBS: Array<{x: number; y: number}> = (() => {
  const pts: Array<{x: number; y: number}> = [];
  const x0 = PHONE.x + 26, x1 = PHONE.x + PHONE.w - 26;
  const y0 = PHONE.y + 26, y1 = PHONE.y + PHONE.h - 26;
  for (let i = 0; i <= 10; i++) pts.push({x: lerp(x0, x1, i / 10), y: y0});
  for (let i = 1; i <= 10; i++) pts.push({x: lerp(x0, x1, i / 10), y: y1});
  for (let i = 1; i <= 6; i++) pts.push({x: x0, y: lerp(y0, y1, i / 7)});
  for (let i = 1; i <= 6; i++) pts.push({x: x1, y: lerp(y0, y1, i / 7)});
  return pts;
})();

const Marquee: React.FC<{f: number}> = ({f}) => {
  const awake = prog(f, CASINO_F, CASINO_F + 10);
  const slow = f >= SHEET_F; // the casino dims once the bill arrives
  const step = slow ? 6 : 3;
  const chase = Math.floor(Math.max(0, f - CASINO_F) / step);
  return (
    <>
      {BULBS.map((b, i) => {
        const lit = awake > 0 && (i + chase) % 3 === 0;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: b.x - 7,
              top: b.y - 7,
              width: 14,
              height: 14,
              borderRadius: '50%',
              backgroundColor: lit ? GOLD_B : 'rgba(245,185,63,0.28)',
              boxShadow: lit ? `0 0 ${16 * awake}px rgba(245,185,63,${0.85 * awake})` : 'none',
              opacity: 0.35 + 0.65 * awake,
            }}
          />
        );
      })}
    </>
  );
};

// ============================ screen pieces ============================

const PRODUCTS = [
  {label: 'PHONE CASE', price: '$2', c: '#FB7701'},
  {label: 'SHOES', price: '$6', c: '#7A5C3E'},
  {label: 'MUG', price: '$3', c: '#3E6B8A'},
  {label: 'HEADPHONES', price: '$8', c: '#4A4A55'},
  {label: 'LAMP', price: '$5', c: '#8A7A3E'},
  {label: 'PLANT', price: '$4', c: '#3E7A4C'},
  {label: 'WATCH', price: '$9', c: '#55556B'},
  {label: 'BAG', price: '$7', c: '#8A3E5C'},
];

const ProductGrid: React.FC<{f: number}> = ({f}) => {
  const s1 = EO(prog(f, SWIPE1_F, SWIPE1_F + 18));
  const s2 = EO(prog(f, SWIPE2_F, SWIPE2_F + 20));
  const y = -170 * s1 - 860 * s2;
  const op = 1 - prog(f, SWIPE2_F + 8, SWIPE2_F + 22);
  if (op <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 0, top: 64 + y, width: SCREEN.w, opacity: op}}>
      <div style={{display: 'flex', flexWrap: 'wrap', gap: 12, padding: '4px 12px'}}>
        {PRODUCTS.map((p, i) => (
          <div key={i} style={{width: 176, height: 196, backgroundColor: '#131C2E', borderRadius: 12, border: '2px solid #223350', position: 'relative', overflow: 'hidden'}}>
            <div style={{position: 'absolute', left: 22, top: 18, width: 132, height: 104, backgroundColor: p.c, borderRadius: 10, opacity: 0.85}} />
            <div style={{position: 'absolute', left: 22, bottom: 38, fontFamily: 'Inter', fontWeight: 800, fontSize: 14, letterSpacing: 1, color: TEXT}}>{p.label}</div>
            <div style={{position: 'absolute', left: 22, bottom: 10, backgroundColor: ORANGE, borderRadius: 5, padding: '1px 8px 0'}}>
              <span style={{fontFamily: 'Bebas Neue', fontSize: 19, color: '#FFFFFF'}}>{p.price}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ---- the wheel ----
// Segments are words, not figures. JACKPOT is segment 0 (centred at the
// top at rotation 0). The spin ends at rotation 1465.5deg, which puts the
// needle at wheel-angle 25.5deg — 3deg inside segment 1, a millimetre
// from the JACKPOT boundary at 22.5deg. The wobble then trembles across
// that boundary twice before settling back on the wrong side.
const SEGMENTS = ['JACKPOT', 'COUPON', 'POINTS', 'GIFT', 'TRY AGAIN', 'BONUS', 'PRIZE', 'COUPON'];
const SEG_COLORS = ['#F5B93F', '#E86A00', '#2C425F', '#D63A2F', '#3A4A63', '#E86A00', '#2C425F', '#B34A12'];
const SPIN_TOTAL = 1465.5;

const wheelRotation = (f: number): number => {
  if (f < TAP_F) return Math.sin(f * 0.05) * 1.6;
  if (f < SPIN_END) {
    const p = prog(f, TAP_F, SPIN_END);
    const ease = 1 - Math.pow(1 - p, 5);
    return SPIN_TOTAL * ease;
  }
  const w = f - SPIN_END;
  if (w < 34) return SPIN_TOTAL + Math.sin(w * 0.55) * 3.4 * Math.exp(-w / 9.5);
  return SPIN_TOTAL;
};

const Wheel: React.FC<{f: number}> = ({f}) => {
  const R = wheelRotation(f);
  const cx = 150, cy = 150, r = 146;
  return (
    <div style={{position: 'relative', width: 300, height: 300}}>
      <svg width="300" height="300" viewBox="0 0 300 300">
        <g transform={`rotate(${R} ${cx} ${cy})`}>
          {SEGMENTS.map((label, k) => {
            const a0 = ((k * 45 - 22.5) * Math.PI) / 180;
            const a1 = ((k * 45 + 22.5) * Math.PI) / 180;
            const x0 = cx + r * Math.sin(a0), y0 = cy - r * Math.cos(a0);
            const x1 = cx + r * Math.sin(a1), y1 = cy - r * Math.cos(a1);
            const mid = (k * 45 * Math.PI) / 180;
            const tx = cx + (r - 34) * Math.sin(mid), ty = cy - (r - 34) * Math.cos(mid);
            return (
              <g key={k}>
                <path d={`M${cx} ${cy} L${x0} ${y0} A${r} ${r} 0 0 1 ${x1} ${y1} Z`} fill={SEG_COLORS[k]} stroke="#0D1524" strokeWidth="3" />
                <text x={tx} y={ty} fill={k === 0 ? INK : '#FFFFFF'} fontFamily="Inter" fontWeight="800" fontSize={k === 0 ? 17 : 13.5} letterSpacing="0.5" textAnchor="middle" dominantBaseline="middle" transform={`rotate(${k * 45} ${tx} ${ty})`}>
                  {label}
                </text>
              </g>
            );
          })}
        </g>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#0D1524" strokeWidth="5" />
        <circle cx={cx} cy={cy} r={40} fill="#131C2E" stroke={ORANGE} strokeWidth="4" />
      </svg>
      {/* the needle — fixed, at the top */}
      <div style={{position: 'absolute', left: 150 - 13, top: -6, width: 0, height: 0, borderLeft: '13px solid transparent', borderRight: '13px solid transparent', borderTop: `24px solid ${'#FFFFFF'}`, filter: 'drop-shadow(0 3px 4px rgba(0,0,0,0.5))'}} />
      <div style={{position: 'absolute', left: 150 - 34, top: 150 - 20, width: 68, height: 40, backgroundColor: ORANGE, borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.45)'}}>
        <span style={{fontFamily: 'Bebas Neue', fontSize: 22, letterSpacing: 2, color: '#FFFFFF'}}>SPIN</span>
      </div>
    </div>
  );
};

const WheelCard: React.FC<{f: number}> = ({f}) => {
  const inP = EO(prog(f, SWIPE2_F, SWIPE2_F + 18));
  const shrink = EO(prog(f, SCRATCH_IN, SCRATCH_IN + 18));
  const outP = prog(f, GAMES_IN, GAMES_IN + 22);
  if (inP <= 0 || outP >= 1) return null;
  const y = lerp(600, 0, inP) - 760 * outP;
  const scale = 1 - 0.14 * shrink;
  const close = prog(f, CLOSE_F, CLOSE_F + 8);
  return (
    <div style={{position: 'absolute', left: 17, top: 74 + y, width: 360, opacity: 1 - outP, transform: `scale(${scale})`, transformOrigin: '50% 0%'}}>
      <div style={{backgroundColor: '#101A2E', border: `3px solid ${ORANGE}`, borderRadius: 16, padding: '10px 0 6px', boxShadow: '0 14px 34px rgba(0,0,0,0.5)', position: 'relative'}}>
        <div style={{textAlign: 'center', fontFamily: 'Bebas Neue', fontSize: 27, letterSpacing: 5, color: ORANGE_B}}>LUCKY WHEEL</div>
        <div style={{display: 'flex', justifyContent: 'center', marginTop: 2}}>
          <Wheel f={f} />
        </div>
        {close > 0 && (
          <div style={{position: 'absolute', right: 10, top: 44, transform: `rotate(8deg) scale(${lerp(1.7, 1, EO(close))})`, opacity: Math.min(1, close * 3), backgroundColor: '#D63A2F', borderRadius: 8, padding: '3px 12px 1px', boxShadow: '0 8px 20px rgba(0,0,0,0.5)'}}>
            <span style={{fontFamily: 'Bebas Neue', fontSize: 24, letterSpacing: 2, color: '#FFFFFF'}}>SO CLOSE!</span>
          </div>
        )}
      </div>
    </div>
  );
};

// ---- the scratch card ----

const ScratchCard: React.FC<{f: number}> = ({f}) => {
  const inP = EO(prog(f, SCRATCH_IN, SCRATCH_IN + 18));
  const outP = prog(f, GAMES_IN, GAMES_IN + 22);
  if (inP <= 0 || outP >= 1) return null;
  const y = lerp(560, 0, inP) - 760 * outP;
  // per-strip wipe progress follows the coin's strokes
  const wipes = STROKES.map((s) => EO(prog(f, s.a, s.b)));
  return (
    <div style={{position: 'absolute', left: 17, top: 388 + y, width: 360, opacity: 1 - outP}}>
      <div style={{backgroundColor: '#101A2E', border: '3px solid #8A94A8', borderRadius: 16, padding: '10px 0 12px', boxShadow: '0 14px 34px rgba(0,0,0,0.5)'}}>
        <div style={{textAlign: 'center', fontFamily: 'Bebas Neue', fontSize: 25, letterSpacing: 5, color: '#C7D0DE'}}>SCRATCH &amp; WIN</div>
        <div style={{position: 'relative', margin: '8px auto 0', width: 312, height: 128, backgroundColor: '#1B2942', borderRadius: 10, overflow: 'hidden'}}>
          {/* what's under the foil */}
          <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
            <div style={{fontFamily: 'Bebas Neue', fontSize: 31, letterSpacing: 2, color: GOLD_B}}>★ FREE GIFT ★</div>
            <div style={{fontFamily: 'Bebas Neue', fontSize: 27, letterSpacing: 3, color: TEXT, marginTop: 2}}>ONE FRIEND AWAY</div>
            <div style={{fontFamily: 'Inter', fontWeight: 700, fontSize: 12, letterSpacing: 2.5, color: MUTED, marginTop: 3}}>SHARE TO CLAIM</div>
          </div>
          {/* the foil — three strips, wiped by the coin */}
          {wipes.map((w, i) => (
            <div key={i} style={{position: 'absolute', left: 0, top: i * 43, width: 312, height: 42, overflow: 'hidden'}}>
              <div style={{position: 'absolute', left: 312 * w, top: 0, width: 312, height: 42, background: 'linear-gradient(135deg, #B9C2CF 0%, #8A94A8 45%, #C7D0DE 70%, #79839A 100%)'}}>
                {[0, 1, 2, 3, 4, 5].map((d) => (
                  <div key={d} style={{position: 'absolute', left: 22 + d * 52, top: 13, width: 15, height: 15, borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.35)'}} />
                ))}
                <div style={{position: 'absolute', left: 88, top: 9, fontFamily: 'Bebas Neue', fontSize: 21, letterSpacing: 4, color: 'rgba(35,32,42,0.4)'}}>SCRATCH HERE</div>
              </div>
            </div>
          ))}
        </div>
      </div>
      {/* the referral teaser under the card — the next hook the app sets */}
      <div style={{marginTop: 14, border: `2.5px dashed ${ORANGE}`, borderRadius: 12, padding: '9px 0 7px', textAlign: 'center', backgroundColor: 'rgba(251,119,1,0.08)'}}>
        <span style={{fontFamily: 'Bebas Neue', fontSize: 21, letterSpacing: 3, color: ORANGE_B}}>INVITE A FRIEND · SPIN AGAIN</span>
      </div>
    </div>
  );
};

// ---- the games hub ----

const GAMES = [
  {label: 'WHEEL', glyph: '◉'},
  {label: 'SCRATCH', glyph: '▦'},
  {label: 'GIFT', glyph: '★'},
  {label: 'COINS', glyph: '●'},
  {label: 'CARDS', glyph: '▤'},
  {label: 'DEALS', glyph: '%'},
];

const GamesHub: React.FC<{f: number}> = ({f}) => {
  const inP = EO(prog(f, GAMES_IN + 6, GAMES_IN + 28));
  if (inP <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 0, top: 74, width: SCREEN.w, opacity: inP, transform: `translateY(${lerp(46, 0, inP)}px)`}}>
      <div style={{textAlign: 'center', fontFamily: 'Bebas Neue', fontSize: 27, letterSpacing: 5, color: ORANGE_B}}>PLAY &amp; WIN</div>
      <div style={{display: 'flex', flexWrap: 'wrap', gap: 12, padding: '12px 12px 0'}}>
        {GAMES.map((g, i) => {
          const pop = EO(prog(f, GAMES_IN + 10 + i * 6, GAMES_IN + 24 + i * 6));
          return (
            <div key={i} style={{width: 112, height: 128, backgroundColor: '#131C2E', borderRadius: 12, border: '2px solid #223350', transform: `scale(${pop})`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
              <div style={{fontSize: 40, color: i % 2 ? GOLD_B : ORANGE_B, lineHeight: 1}}>{g.glyph}</div>
              <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 13, letterSpacing: 1.5, color: TEXT, marginTop: 7}}>{g.label}</div>
              <div style={{marginTop: 6, backgroundColor: ORANGE, borderRadius: 9, padding: '1px 10px 0'}}>
                <span style={{fontFamily: 'Bebas Neue', fontSize: 14, color: '#FFFFFF'}}>PLAY</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ---- the checkout sheet ----

const CheckoutSheet: React.FC<{f: number}> = ({f}) => {
  const inP = EO(prog(f, SHEET_F, SHEET_F + 16));
  if (inP <= 0) return null;
  const y = lerp(340, 0, inP);
  const pulse = 1 + 0.035 * Math.sin(Math.max(0, f - (SHEET_F + 16)) * 0.16) * prog(f, SHEET_F + 16, SHEET_F + 30);
  return (
    <div style={{position: 'absolute', left: 0, top: SCREEN.h - 268 + y, width: SCREEN.w, height: 268, backgroundColor: PAPER, borderRadius: '18px 18px 0 0', boxShadow: '0 -12px 34px rgba(0,0,0,0.55)', padding: '18px 22px'}}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <span style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 17, letterSpacing: 2, color: INK}}>YOUR CART</span>
        <span style={{fontFamily: 'Bebas Neue', fontSize: 21, letterSpacing: 2, color: '#D63A2F'}}>3 ITEMS</span>
      </div>
      {['LUCKY WHEEL', 'SCRATCH & WIN', 'FREE GIFT'].map((s, i) => (
        <div key={i} style={{display: 'flex', justifyContent: 'space-between', marginTop: 11, fontFamily: 'Inter', fontWeight: 700, fontSize: 15, color: 'rgba(35,32,42,0.75)'}}>
          <span>{s}</span>
          <span style={{letterSpacing: 2}}>· · ·</span>
        </div>
      ))}
      <div style={{marginTop: 18, display: 'flex', justifyContent: 'center'}}>
        <div style={{backgroundColor: ORANGE, borderRadius: 14, padding: '12px 58px 9px', transform: `scale(${pulse})`, boxShadow: '0 0 26px rgba(251,119,1,0.5)'}}>
          <span style={{fontFamily: 'Bebas Neue', fontSize: 32, letterSpacing: 4, color: '#FFFFFF'}}>CHECKOUT →</span>
        </div>
      </div>
    </div>
  );
};

// ---- the thumb & the coin ----
// A stylised fingertip that swipes the feed, taps SPIN, and drags the
// coin across the foil. Screen-local coordinates.

// foil geometry (screen-local): strips at y 436/479/522, x 41..353
const FOIL_Y = [457, 500, 543];
const coinPos = (f: number): {x: number; y: number} | null => {
  if (f < COIN_IN - 6 || f > STROKES[2].b + 12) return null;
  if (f < STROKES[0].a) {
    const p = EO(prog(f, COIN_IN - 6, STROKES[0].a));
    return {x: lerp(372, 62, p), y: lerp(580, FOIL_Y[0], p)};
  }
  for (let i = 0; i < 3; i++) {
    const s = STROKES[i];
    if (f >= s.a && f <= s.b) {
      const p = prog(f, s.a, s.b);
      return {x: lerp(62, 322, p), y: FOIL_Y[i]};
    }
    if (f > s.b && (i === 2 || f < STROKES[i + 1].a)) {
      const nx = i === 2 ? 348 : 62;
      const ny = i === 2 ? 470 : FOIL_Y[i + 1];
      const p = EO(prog(f, s.b, i === 2 ? s.b + 12 : STROKES[i + 1].a));
      return {x: lerp(322, nx, p), y: lerp(FOIL_Y[i], ny, p)};
    }
  }
  return null;
};

const Thumb: React.FC<{f: number}> = ({f}) => {
  // returns screen-local position of the fingertip centre, or null
  let pos: {x: number; y: number; press: number} | null = null;
  if (f >= SWIPE1_F - 8 && f < SWIPE1_F + 36) {
    const p = prog(f, SWIPE1_F, SWIPE1_F + 18);
    const out = prog(f, SWIPE1_F + 22, SWIPE1_F + 36);
    pos = {x: 250, y: lerp(650, 330, EO(p)) + 330 * EO(out), press: 0};
  } else if (f >= SWIPE2_F - 8 && f < TAP_F - 2) {
    const p = prog(f, SWIPE2_F, SWIPE2_F + 18);
    const mv = prog(f, SWIPE2_F + 20, TAP_F - 2);
    pos = {x: lerp(250, 197, EO(mv)), y: lerp(340, 268, EO(mv)), press: 0};
    if (mv <= 0) pos.y = lerp(640, 340, EO(p));
  } else if (f >= TAP_F - 2 && f < TAP_F + 22) {
    const press = f < TAP_F + 6 ? prog(f, TAP_F, TAP_F + 3) : 1 - prog(f, TAP_F + 8, TAP_F + 16);
    const out = prog(f, TAP_F + 14, TAP_F + 22);
    pos = {x: 197 + 190 * out, y: 268 + 60 * out, press};
  } else {
    const cp = coinPos(f);
    if (cp) pos = {x: cp.x + 30, y: cp.y - 14, press: 0.4};
  }
  if (!pos) return null;
  const s = 1 - 0.07 * pos.press;
  return (
    <div style={{position: 'absolute', left: pos.x - 34, top: pos.y - 52, width: 68, height: 118, transform: `scale(${s}) rotate(-14deg)`, transformOrigin: '50% 30%', opacity: 0.97, pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: 6, top: 0, width: 56, height: 104, backgroundColor: SKIN, borderRadius: '28px 28px 22px 22px', boxShadow: '0 10px 24px rgba(0,0,0,0.5), inset 0 -10px 18px rgba(120,60,20,0.35)'}} />
      <div style={{position: 'absolute', left: 17, top: 9, width: 34, height: 42, backgroundColor: '#EFC9A8', borderRadius: '16px 16px 12px 12px'}} />
    </div>
  );
};

const Coin: React.FC<{f: number}> = ({f}) => {
  const cp = coinPos(f);
  if (!cp) return null;
  return (
    <div style={{position: 'absolute', left: cp.x - 27, top: cp.y - 27, width: 54, height: 54, borderRadius: '50%', background: 'radial-gradient(circle at 35% 32%, #FFE9A8, #F5B93F 55%, #C78F1D)', border: '3px solid #A8741A', boxShadow: '0 8px 18px rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <span style={{fontFamily: 'Bebas Neue', fontSize: 26, color: '#7A5410'}}>★</span>
    </div>
  );
};

// ---- referral bubbles (world space) ----

const BUBBLE_SPAWNS = [246, 258, 272, 288, 306, 326, 348, 372, 398, 424];
const Bubbles: React.FC<{f: number}> = ({f}) => (
  <>
    {BUBBLE_SPAWNS.map((sp, i) => {
      const age = f - sp;
      if (age < 0 || age > 210) return null;
      const x0 = 950 + rnd(i * 7 + 2) * 240;
      const rise = age * (1.5 + rnd(i * 3) * 0.7);
      const x = x0 + Math.sin(age * 0.05 + i * 1.7) * 16;
      const y = 210 - rise;
      const fadeIn = clamp01(age / 10);
      const fadeOut = clamp01((210 - age) / 40);
      const sc = 0.8 + rnd(i * 5) * 0.45;
      return (
        <div key={i} style={{position: 'absolute', left: x - 27, top: y - 27, width: 54, height: 54, transform: `scale(${sc})`, opacity: Math.min(fadeIn, fadeOut) * 0.95}}>
          <div style={{width: 54, height: 54, borderRadius: '50%', backgroundColor: '#22334F', border: '2.5px solid #3D5A84', overflow: 'hidden', position: 'relative'}}>
            <div style={{position: 'absolute', left: 17, top: 10, width: 20, height: 20, borderRadius: '50%', backgroundColor: '#8FA6C4'}} />
            <div style={{position: 'absolute', left: 8, top: 32, width: 38, height: 26, borderRadius: '50% 50% 0 0', backgroundColor: '#8FA6C4'}} />
          </div>
          <div style={{position: 'absolute', right: -3, bottom: -3, width: 21, height: 21, borderRadius: '50%', backgroundColor: ORANGE, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <span style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 14, color: '#FFFFFF', lineHeight: 1}}>+</span>
          </div>
        </div>
      );
    })}
  </>
);

// ============================ the phone & room ============================

const Phone: React.FC<{f: number}> = ({f}) => {
  const shimmer = prog(f, CASINO_F, CASINO_F + 26);
  return (
    <div>
      {/* screen-light spill on the counter */}
      <div style={{position: 'absolute', left: PHONE.x - 130, top: COUNTER_Y - 26, width: PHONE.w + 260, height: 60, background: 'radial-gradient(ellipse at center, rgba(251,140,40,0.30), transparent 70%)', opacity: 0.7 + 0.3 * Math.sin(f * 0.11) * prog(f, SHEET_F, SHEET_F + 20)}} />
      {/* stand */}
      <div style={{position: 'absolute', left: PHONE.x + PHONE.w / 2 - 16, top: PHONE.y + PHONE.h - 6, width: 32, height: 34, backgroundColor: '#1A2438'}} />
      {/* body */}
      <div style={{position: 'absolute', left: PHONE.x, top: PHONE.y, width: PHONE.w, height: PHONE.h, backgroundColor: '#05070C', borderRadius: 44, border: '3px solid #26334D', boxShadow: '0 30px 70px rgba(0,0,0,0.65)'}} />
      <Marquee f={f} />
      {/* screen */}
      <div style={{position: 'absolute', left: SCREEN.x, top: SCREEN.y, width: SCREEN.w, height: SCREEN.h, backgroundColor: '#0B1220', borderRadius: 30, overflow: 'hidden'}}>
        {/* header */}
        <div style={{position: 'absolute', left: 0, top: 0, width: SCREEN.w, height: 54, backgroundColor: ORANGE, display: 'flex', alignItems: 'center', padding: '0 16px'}}>
          <span style={{fontFamily: 'Bebas Neue', fontSize: 28, letterSpacing: 2, color: '#FFFFFF'}}>temu</span>
          <div style={{marginLeft: 14, flex: 1, height: 28, backgroundColor: 'rgba(255,255,255,0.85)', borderRadius: 14}} />
          <span style={{marginLeft: 12, fontFamily: 'Inter', fontWeight: 800, fontSize: 15, color: '#FFFFFF'}}>CART (3)</span>
        </div>
        <ProductGrid f={f} />
        <WheelCard f={f} />
        <ScratchCard f={f} />
        <GamesHub f={f} />
        <CheckoutSheet f={f} />
        {/* casino shimmer sweep, once, on the word */}
        {shimmer > 0 && shimmer < 1 && (
          <div style={{position: 'absolute', left: -160 + shimmer * (SCREEN.w + 320), top: -60, width: 130, height: SCREEN.h + 120, background: 'linear-gradient(100deg, transparent, rgba(255,217,122,0.16), transparent)', transform: 'rotate(6deg)', pointerEvents: 'none'}} />
        )}
        <Coin f={f} />
        <Thumb f={f} />
      </div>
    </div>
  );
};

// wall dressing in the parallax planes (plane-space coords)
const WallDressing: React.FC<{f: number}> = ({f}) => {
  // neighbouring windows take up the same game on "Millions of shoppers…"
  const cityGlow = prog(f, 272, 350);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: -160, top: -140, width: 2240, height: 1360, background: 'linear-gradient(180deg, #0A0F1C 0%, #0C1322 70%, #090D16 100%)'}} />
      <FlickerLight x={330} y={215} r={270} f={f} seed={7} intensity={0.3} />
      <div style={{position: 'absolute', left: 296, top: 96, width: 68, height: 30, backgroundColor: '#1B2942', borderRadius: '0 0 14px 14px', border: '2px solid #2C425F'}} />
      {/* shelf of past parcels, left */}
      <div style={{position: 'absolute', left: 84, top: 300, width: 330, height: 12, backgroundColor: '#22314C', borderRadius: 4}} />
      {[0, 1, 2].map((i) => (
        <div key={i} style={{position: 'absolute', left: 104 + i * 106, top: 252 - (i % 2) * 8, width: 88, height: 48, backgroundColor: i === 1 ? '#9A7448' : ORANGE, borderRadius: 4, opacity: 0.9}}>
          <div style={{position: 'absolute', left: '50%', top: 0, width: 9, height: '100%', marginLeft: -4.5, backgroundColor: 'rgba(90,40,0,0.4)'}} />
        </div>
      ))}
      {/* the window — a night skyline whose windows light up with players */}
      <div style={{position: 'absolute', left: 1520, top: 104, width: 300, height: 356, backgroundColor: '#060A14', border: '5px solid #22334F', borderRadius: 8, overflow: 'hidden'}}>
        {[0, 1, 2, 3].map((b) => (
          <div key={b} style={{position: 'absolute', left: 18 + b * 74, bottom: 0, width: 58, height: 190 + ((b * 53) % 110), backgroundColor: '#0D1524'}}>
            {Array.from({length: 12}).map((_, w) => {
              const player = (w * 7 + b * 3) % 11 === 0;
              const lit = player ? cityGlow * (0.55 + 0.45 * Math.sin(f * 0.13 + w * 2.1 + b)) : 0.16 + 0.1 * rnd(w * 3 + b);
              return (
                <div key={w} style={{position: 'absolute', left: 8 + (w % 3) * 17, top: 12 + Math.floor(w / 3) * 34, width: 9, height: 12, backgroundColor: player && cityGlow > 0 ? ORANGE_B : GOLD, opacity: lit}} />
              );
            })}
          </div>
        ))}
        <div style={{position: 'absolute', left: 0, right: 0, top: '50%', height: 5, backgroundColor: '#22334F'}} />
        <div style={{position: 'absolute', left: '50%', top: 0, width: 5, height: '100%', backgroundColor: '#22334F'}} />
      </div>
    </AbsoluteFill>
  );
};

const Stage: React.FC<{f: number}> = ({f}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080}}>
    {/* floor strip */}
    <div style={{position: 'absolute', left: -140, top: FLOOR_Y, width: 2200, height: 190, backgroundColor: '#12100C'}} />
    {/* the counter the phone stands on */}
    <div style={{position: 'absolute', left: 540, top: COUNTER_Y, width: 1150, height: 196, background: 'linear-gradient(180deg, #2A2019 0%, #1C150F 30%, #140F0B 100%)', borderRadius: '6px 6px 0 0'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 6, backgroundColor: 'rgba(247,200,115,0.13)'}} />
    </div>
    <Stool />
    <Shopper f={f} />
    <Phone f={f} />
    <Bubbles f={f} />
  </div>
);

// ============================ shots ============================

const ShotA: React.FC<{g: number}> = ({g}) => (
  <Camera25D
    keys={[
      {frame: 0, x: 40, y: 0, zoom: 1.05},
      {frame: 130, x: 28, y: -2, zoom: 1.08, ease: 'io'},
      {frame: 262, x: 18, y: -3, zoom: 1.1, ease: 'io'},
    ]}
  >
    <Plane depth={0.35}>
      <WallDressing f={g} />
    </Plane>
    <Plane depth={1}>
      <Stage f={g} />
    </Plane>
  </Camera25D>
);

const ShotB: React.FC<{g: number}> = ({g}) => (
  <Camera25D
    keys={[
      {frame: 250, x: 18, y: -3, zoom: 1.1},
      {frame: 360, x: 0, y: 2, zoom: 0.98, ease: 'io'},
      {frame: 471, x: -8, y: 0, zoom: 1.01, ease: 'io'},
    ]}
  >
    <Plane depth={0.35}>
      <WallDressing f={g} />
    </Plane>
    <Plane depth={1}>
      <Stage f={g} />
    </Plane>
  </Camera25D>
);

// ============================ captions ============================
// Phrase windows from the measured phrase map (slice-relative seconds).

type Cap = {from: number; to: number; segs: Array<[string, boolean]>};
const CAPS: Cap[] = [
  {from: 0.03, to: 3.8, segs: [['And the app itself was ', false], ['a casino', true], [" wearing a shop's clothes.", false]]},
  {from: 3.89, to: 4.95, segs: [['Spin the wheel', true], ['.', false]]},
  {from: 5.0, to: 6.2, segs: [['Scratch the card', true], ['.', false]]},
  {from: 6.29, to: 8.7, segs: [['Your free gift is ', false], ['one friend away', true], ['.', false]]},
  {from: 8.88, to: 13.1, segs: [['Millions of shoppers were not just buying — they were ', false], ['playing', true], [',', false]]},
  {from: 13.22, to: 15.3, segs: [['and every game ended at ', false], ['the checkout', true], ['.', false]]},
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

export const TEMU_S7_FRAMES = 471;

export const TemuScene7: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const shots: ShotDef[] = [
    {from: 0, to: 262, fadeIn: 0, fadeOut: 12, render: (_local, g) => <ShotA g={g} />},
    {from: 250, to: 471, fadeIn: 12, fadeOut: 0, render: (_local, g) => <ShotB g={g} />},
  ];
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <ShotList shots={shots} />
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,0.42) 100%)', pointerEvents: 'none'}} />
      <Captions t={t} />
    </AbsoluteFill>
  );
};
