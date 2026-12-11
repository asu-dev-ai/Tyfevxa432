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
  evalTrack,
  reactPose,
  pointPose,
  TrackSegment,
  FlickerLight,
  GlowWindow,
} from '../../animation-system';

// TEMU — SCENE 20 (Ch4 beats 9–11, "The Verdict + Closing
// Question"). THE FINAL SCENE. 870 frames @30fps = 29.00s,
// timed to MEASURED speech onsets in vo_parts/part4.mp3
// (no-seek full-file silencedetect -35dB d=0.18; fine pass
// -42dB d=0.07 as ground truth). Scene 20 = part4 110.36 ->
// 138.04 (the end of the VO; Scenes 1–19 consumed part4
// through 110.20, "Here is the verdict" onsets 110.36), plus
// a 1.32s silent tail holding the end plate. Sentence onsets
// (scene s): verdict 0.00 (ends 0.57) · never-sold-phone-cases
// 1.24 (ends 3.25) · gap-in-the-law 3.61 (ends 6.19) ·
// law-caught-up 6.67 (ends 8.05) · magic-price-died 8.44
// (ends 9.94) · company-survived 10.59 (ends 11.51) ·
// trick-did-not 11.79 (ends 12.70) · question-for-you 13.27
// (ends 14.71) · costs-five 15.25 (ends 17.28; "five" ~16.9)
// · tap-buy 17.72 (ends 19.04; "tap buy" ~18.5) ·
// loophole-only-product 19.52–23.15 · comments 23.75
// (ends 24.62) · subscribe 24.81 (ends 27.42).
// Three shots; crossfades sit inside measured silence gaps
// (12.70–13.27 and 23.15–23.75) so no impact beat is inside
// a transition:
// A) the customs door from Scenes 1/13/15, closed and
// chained, fills the frame, parcels piled against it; the
// orange gap-light at its base dies on "the magic price
// died with it"; kinetic type slams the two verdict lines
// over the door on their measured onsets, then clears.
// B) in front of the door, a phone shows the app: the
// gadget's price tag flips $2 -> $5 timed to "costs five"
// (f505), and the BUY button pulses once, unanswered, on
// "tap buy" (f558). A shopper watches, finger hovering —
// he never taps.
// C) end plate over the quiet street from Scene 19: the
// channel name and the closing question held while the
// subscribe line is spoken. No SFX anywhere in C —
// silence, per the visual script. No music.

const ORANGE = '#FB7701';
const ORANGE_B = '#FF9A3D';
const BG = '#070A12';
const TEXT = '#F2F5FA';
const MUTED = '#9AA7BD';
const EDGE = '#2C425F';
const STEEL = '#31435F';
const GOLD = '#E9C46A';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const prog = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const EO = Easing.bezier(0.16, 1, 0.3, 1);
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const TOTAL = 870;
// Slow cool light band drifting across the shot — night light play
// so the verdict shots never sit frozen between the slams.
const LightSheen: React.FC<{f: number; speed?: number; alpha?: number}> = ({f, speed = 8, alpha = 0.08}) => {
  const x = ((f * speed) % 3400) - 700;
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none',
      background: `linear-gradient(100deg, rgba(205,220,255,0) ${x - 360}px, rgba(205,220,255,${alpha}) ${x}px, rgba(205,220,255,0) ${x + 360}px)`}} />
  );
};


// ============================ the customs door ============================

// The Scene 1/13/15 door, rebuilt at verdict scale: steel
// panels, DE MINIMIS header, diagonal chain, padlock, and
// the orange gap-light at its base (alive in A until the
// magic price dies, dead thereafter).
const CustomsDoor: React.FC<{w: number; h: number; gapAlive: number; f: number; dim?: number}> = ({w, h, gapAlive, f, dim = 1}) => (
  <div style={{position: 'relative', width: w, height: h, opacity: dim}}>
    <div style={{position: 'absolute', inset: -18, border: `12px solid ${STEEL}`, borderRadius: 12}} />
    <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(90deg, #26334A, #31435F 50%, #22314C)', borderRadius: 5, overflow: 'hidden'}}>
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} style={{position: 'absolute', left: 0, right: 0, top: h * 0.16 + i * h * 0.17, height: 6, backgroundColor: 'rgba(0,0,0,0.35)'}} />
      ))}
      <div style={{position: 'absolute', left: w * 0.46, top: 0, width: 7, height: '100%', backgroundColor: 'rgba(0,0,0,0.4)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: h * 0.045, textAlign: 'center', fontFamily: 'Bebas Neue', fontSize: w * 0.062, letterSpacing: 8, color: 'rgba(220,232,250,0.78)'}}>DE MINIMIS</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: h * 0.115, textAlign: 'center', fontFamily: 'Inter', fontWeight: 700, fontSize: w * 0.026, letterSpacing: 3, color: 'rgba(190,205,230,0.55)'}}>UNDER $800 — NO DUTY</div>
      {/* the gap at the base: orange light while the loophole lived */}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: h * 0.035, background: `linear-gradient(180deg, rgba(251,119,1,0) 0%, rgba(251,119,1,${0.85 * gapAlive * (0.88 + 0.12 * Math.sin(f * 0.33 + 1.3))}) 100%)`, boxShadow: gapAlive > 0.02 ? `0 -6px 26px rgba(251,119,1,${0.5 * gapAlive})` : 'none'}} />
    </div>
    {/* the chain, diagonal, links staggered — it holds */}
    <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0}}>
      {Array.from({length: 17}).map((_, i) => {
        const cx = w * 0.06 + i * (w * 0.88 / 16) + Math.sin(f * 0.03 + i) * 2.2;
        const cy = h * 0.30 + i * (h * 0.42 / 16);
        return <ellipse key={i} cx={cx} cy={cy} rx={w * 0.032} ry={w * 0.02} fill="none" stroke="#8FA2BE" strokeWidth={w * 0.011} transform={`rotate(48 ${cx} ${cy})`} />;
      })}
    </svg>
    <div style={{position: 'absolute', left: w / 2 - w * 0.055, top: h * 0.47, width: w * 0.11, height: h * 0.115, backgroundColor: '#5A6B8A', borderRadius: 12, border: '5px solid #33455F'}}>
      <div style={{position: 'absolute', left: '50%', top: -h * 0.045, width: w * 0.038, height: h * 0.055, marginLeft: -w * 0.019, borderRadius: '14px 14px 0 0', border: `${w * 0.013}px solid #5A6B8A`, borderBottom: 'none', boxSizing: 'border-box'}} />
      <div style={{position: 'absolute', left: '50%', top: h * 0.045, width: w * 0.018, height: h * 0.032, marginLeft: -w * 0.009, borderRadius: 6, backgroundColor: '#141C2E'}} />
    </div>
  </div>
);

const ParcelPile: React.FC<{f: number}> = ({f}) => (
  <>
    {Array.from({length: 9}).map((_, i) => {
      const wdt = 120 + rnd(i * 3 + 1) * 130;
      const hgt = wdt * 0.68;
      const x = 480 + i * 118 + rnd(i * 7) * 40;
      const y = 1006 - hgt - (i % 3) * 26 - rnd(i * 11) * 14;
      const rot = (rnd(i * 13) - 0.5) * 9;
      const bob = Math.sin(f * 0.045 + i * 1.9) * 3;
      return (
        <div key={i} style={{position: 'absolute', left: x, top: y + bob, width: wdt, height: hgt, backgroundColor: ORANGE, borderRadius: 6, transform: `rotate(${rot}deg)`, boxShadow: '0 10px 22px rgba(0,0,0,0.5)', opacity: 0.92}}>
          <div style={{position: 'absolute', left: '50%', top: 0, width: 5, height: '100%', marginLeft: -2.5, backgroundColor: 'rgba(120,50,0,0.55)'}} />
          <div style={{position: 'absolute', left: 0, top: '50%', width: '100%', height: 5, marginTop: -2.5, backgroundColor: 'rgba(120,50,0,0.4)'}} />
        </div>
      );
    })}
  </>
);

// kinetic verdict line: slams in on its measured onset,
// holds, then clears before the question
const VerdictLine: React.FC<{at: number; clearAt: number; f: number; y: number; children: React.ReactNode; size?: number}> = ({at, clearAt, f, y, children, size = 92}) => {
  if (f < at) return null;
  const p = prog(f, at, at + 9);
  const scale = lerp(1.65, 1, EO(p));
  const shake = p < 1 ? Math.sin(f * 2.4) * (1 - p) * 5 : 0;
  const out = 1 - prog(f, clearAt, clearAt + 14);
  if (out <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', opacity: out, transform: `scale(${scale}) translateX(${shake}px)`, pointerEvents: 'none'}}>
      <span style={{fontFamily: 'Bebas Neue', fontSize: size, letterSpacing: 3, color: TEXT, textShadow: '0 10px 34px rgba(0,0,0,0.85)', whiteSpace: 'nowrap'}}>{children}</span>
      <div style={{width: 340 * EO(p), height: 7, backgroundColor: ORANGE, margin: '14px auto 0', borderRadius: 3}} />
    </div>
  );
};

// ============================ SHOT A — the verdict ============================

const ShotA: React.FC<{f: number}> = ({f}) => {
  // gap light dies f253→298 ("the magic price died with
  // it"); verdict slams f37 and f108; lines clear f318→360.
  const gapAlive = 1 - prog(f, 253, 298);
  const workerTrack: TrackSegment[] = [
    {start: 0, end: 398, pose: () => reactPose('worried', 0.4), blendIn: 1, blendOut: 0},
    {start: 240, end: 398, pose: () => reactPose('neutral', 0.6), blendIn: 26, blendOut: 0},
  ];
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <Camera25D
        keys={[
          {frame: 0, x: -18, y: -8, zoom: 1.0},
          {frame: 200, x: 0, y: 0, zoom: 1.045, ease: 'io'},
          {frame: 398, x: 14, y: 6, zoom: 1.075, ease: 'io'},
        ]}
      >
        <Plane depth={0.35}>
          <div style={{position: 'absolute', left: -60, top: -60, width: 2320, height: 1360, background: 'linear-gradient(180deg, #04060C 0%, #0A1220 60%, #070B13 100%)'}} />
          {Array.from({length: 18}).map((_, i) => (
            <div key={i} style={{position: 'absolute', left: rnd(i + 71) * 2100, top: rnd(i + 97) * 240, width: 3, height: 3, borderRadius: '50%', backgroundColor: 'rgba(242,245,250,0.4)'}} />
          ))}
          <div style={{position: 'absolute', left: 1470, top: 130, width: 560, fontFamily: 'Inter', fontWeight: 800, fontSize: 17, letterSpacing: 4, color: '#54677F'}}>US CUSTOMS — THE DOOR, TONIGHT</div>
        </Plane>
        <Plane depth={0.7}>
          <div style={{position: 'absolute', left: 500, top: 96}}>
            <CustomsDoor w={920} h={880} gapAlive={gapAlive} f={f} />
          </div>
          {/* dust motes in the door light, each on its own phase */}
          {Array.from({length: 10}).map((_, i) => (
            <div key={i} style={{position: 'absolute', left: 560 + rnd(i * 3 + 5) * 800 + Math.sin(f * 0.021 + i * 1.7) * 42, top: 240 + rnd(i * 7 + 2) * 560 + Math.cos(f * 0.017 + i * 2.3) * 30, width: 5, height: 5, borderRadius: '50%', backgroundColor: 'rgba(233,196,106,0.5)'}} />
          ))}
        </Plane>
        <Plane depth={1}>
          <ParcelPile f={f} />
          <div style={{position: 'absolute', left: 196, top: 700, transform: `translateY(${Math.sin(f * 0.05 + 1.1) * 3}px)`}}>
            <CharacterRig spec={CAST.worker} pose={evalTrack(workerTrack, f, 11)} height={330} detail="low" />
          </div>
          <LightSheen f={f} speed={8} alpha={0.18} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 1024, height: 207, background: 'linear-gradient(180deg, #101827, #070B12)'}} />
        </Plane>
      </Camera25D>
      {/* the verdict, kinetic, over the door */}
      <VerdictLine at={37} clearAt={318} f={f} y={330}>TEMU NEVER SOLD <span style={{color: ORANGE_B}}>PHONE CASES.</span></VerdictLine>
      <VerdictLine at={108} clearAt={332} f={f} y={486}>IT SOLD A <span style={{color: ORANGE_B}}>GAP IN THE LAW.</span></VerdictLine>
    </AbsoluteFill>
  );
};

// ============================ SHOT B — the question ============================

// the price tag on the phone: $2.00 flips to $5.00 on
// "costs five" (global f505 = local 121)
const FlipPrice: React.FC<{f: number}> = ({f}) => {
  const p = prog(f, 121, 133);
  const firstHalf = p < 0.5;
  const rot = firstHalf ? lerp(0, 88, EO(p * 2)) : lerp(-88, 0, EO((p - 0.5) * 2));
  const price = firstHalf ? '$2.00' : '$5.00';
  return (
    <div style={{transform: `perspective(600px) rotateX(${rot}deg) scale(${(p > 0 && p < 1) ? 1 : 1 + 0.02 * Math.sin(f * 0.06)})`, transformOrigin: '50% 50%'}}>
      <div style={{
        backgroundColor: ORANGE, borderRadius: 8, padding: '10px 26px', textAlign: 'center',
        fontFamily: 'Bebas Neue', fontSize: 58, letterSpacing: 2, color: '#1A0E02',
        boxShadow: '0 10px 22px rgba(0,0,0,0.5)', whiteSpace: 'nowrap',
      }}>{price}</div>
    </div>
  );
};

const ShotB: React.FC<{f: number}> = ({f}) => {
  // local f = global - 384. Flip local 121 (global 505,
  // "costs five"); BUY pulse local 174 (global 558, "tap
  // buy") — one pulse, unanswered: the button glows, rings
  // once, and settles back a little greyer. Nobody taps.
  const pulse = prog(f, 174, 192);
  const pulseScale = pulse <= 0 ? 1 : 1 + Math.sin(pulse * Math.PI) * 0.13;
  const grey = prog(f, 196, 240);
  const shopperTrack: TrackSegment[] = [
    {start: 0, end: 330, pose: () => pointPose(0.55), blendIn: 1, blendOut: 0, replace: true},
    {start: 100, end: 330, pose: () => reactPose('worried', 0.5), blendIn: 20, blendOut: 0},
    {start: 210, end: 330, pose: () => reactPose('neutral', 0.65), blendIn: 26, blendOut: 0},
  ];
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <Camera25D
        keys={[
          {frame: 0, x: -16, y: -6, zoom: 1.01},
          {frame: 170, x: 4, y: 2, zoom: 1.05, ease: 'io'},
          {frame: 330, x: 14, y: 6, zoom: 1.07, ease: 'io'},
        ]}
      >
        <Plane depth={0.35}>
          <div style={{position: 'absolute', left: -60, top: -60, width: 2320, height: 1360, background: 'linear-gradient(180deg, #04060C 0%, #0A1220 60%, #070B13 100%)'}} />
          {/* the door behind, smaller now, gap dead */}
          <div style={{position: 'absolute', left: 1180, top: 130, opacity: 0.55}}>
            <CustomsDoor w={560} h={620} gapAlive={0} f={f} dim={0.8} />
          </div>
        </Plane>
        <Plane depth={0.7}>
          {/* the phone, in front of the door */}
          <div style={{position: 'absolute', left: 660, top: 96, width: 470, height: 900, backgroundColor: '#0B1322', border: `4px solid ${STEEL}`, borderRadius: 44, overflow: 'hidden', boxShadow: '0 30px 60px rgba(0,0,0,0.6)'}}>
            <div style={{position: 'absolute', left: '50%', top: 16, width: 120, height: 22, marginLeft: -60, backgroundColor: '#05080F', borderRadius: 11}} />
            <div style={{position: 'absolute', left: 0, right: 0, top: 58, height: 64, backgroundColor: ORANGE, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <span style={{fontFamily: 'Bebas Neue', fontSize: 36, letterSpacing: 7, color: '#1A0E02'}}>TEMU</span>
            </div>
            {/* the gadget */}
            <div style={{position: 'absolute', left: 55, top: 156, width: 360, height: 330, backgroundColor: '#101B31', border: `2.5px solid ${EDGE}`, borderRadius: 16}}>
              <div style={{position: 'absolute', left: 96, top: 52, width: 168, height: 210, backgroundColor: '#1B2A44', border: `3px solid ${STEEL}`, borderRadius: 20, transform: `translateY(${Math.sin(f * 0.05) * 6.5}px)`}}>
                <div style={{position: 'absolute', left: 22, top: 22, width: 52, height: 52, borderRadius: '50%', border: `4px solid ${MUTED}`}} />
                <div style={{position: 'absolute', left: 88, top: 22, width: 52, height: 52, borderRadius: '50%', border: `4px solid ${MUTED}`}} />
                <div style={{position: 'absolute', left: 22, bottom: 24, right: 22, height: 12, borderRadius: 6, backgroundColor: 'rgba(154,167,189,0.5)'}} />
              </div>
              <div style={{position: 'absolute', left: 0, right: 0, bottom: 18, textAlign: 'center', fontFamily: 'Inter', fontWeight: 800, fontSize: 16, letterSpacing: 3, color: MUTED}}>THE TWO-DOLLAR GADGET</div>
            </div>
            <div style={{position: 'absolute', top: 122, bottom: 0, width: 150, left: ((f * 3.4) % 460) - 200, background: 'linear-gradient(100deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.09) 50%, rgba(255,255,255,0) 100%)', pointerEvents: 'none'}} />
            {/* the price tag that flips */}
            <div style={{position: 'absolute', left: 0, right: 0, top: 522, display: 'flex', justifyContent: 'center'}}>
              <FlipPrice f={f} />
            </div>
            <div style={{position: 'absolute', left: 0, right: 0, top: 622, textAlign: 'center', fontFamily: 'Inter', fontWeight: 700, fontSize: 15, letterSpacing: 2, color: '#5F718C'}}>FREE SHIPPING — ENDED</div>
            {/* the BUY button: pulses once, unanswered */}
            <div style={{position: 'absolute', left: 55, right: 55, top: 692, display: 'flex', justifyContent: 'center'}}>
              {pulse > 0 && pulse < 1 && (
                <div style={{position: 'absolute', top: '50%', left: '50%', width: 360, height: 96, marginLeft: -180, marginTop: -48, borderRadius: 48, border: `4px solid rgba(255,154,61,${0.8 * (1 - pulse)})`, transform: `scale(${1 + pulse * 0.35})`}} />
              )}
              <div style={{
                width: 360, height: 96, borderRadius: 48, textAlign: 'center', lineHeight: '96px',
                backgroundColor: grey > 0 ? '#8A5A28' : ORANGE, transform: `scale(${pulseScale})`,
                fontFamily: 'Bebas Neue', fontSize: 44, letterSpacing: 5, color: '#1A0E02',
                boxShadow: pulse > 0 && pulse < 1 ? '0 0 44px rgba(251,119,1,0.65)' : grey > 0 ? `0 0 ${26 + 10 * Math.sin(f * 0.055)}px rgba(251,119,1,0.28)` : '0 10px 22px rgba(0,0,0,0.45)',
              }}>BUY NOW</div>
            </div>
            <div style={{position: 'absolute', left: 0, right: 0, top: 816, textAlign: 'center', fontFamily: 'Inter', fontWeight: 700, fontSize: 14, letterSpacing: 2.2, color: '#5F718C', opacity: grey}}>
              NO TAP. NO SALE.
            </div>
          </div>
        </Plane>
        <Plane depth={1}>
          <div style={{position: 'absolute', left: 300, top: 596, transform: `translateY(${Math.sin(f * 0.05 + 2.9) * 3}px)`}}>
            <CharacterRig spec={CAST.shopper} pose={evalTrack(shopperTrack, f, 5)} height={400} />
          </div>
          <FlickerLight x={895} y={420} r={250} f={f} seed={41} intensity={0.16} />
          <LightSheen f={f} speed={8} alpha={0.18} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 1024, height: 207, background: 'linear-gradient(180deg, #101827, #070B12)'}} />
        </Plane>
      </Camera25D>
    </AbsoluteFill>
  );
};

// ============================ SHOT C — the end plate ============================

const ShelfRow: React.FC<{x: number; y: number; w: number; seed: number}> = ({x, y, w, seed}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w}}>
    {[0, 1].map((r) => (
      <div key={r} style={{position: 'relative', height: 52}}>
        {Array.from({length: 6}).map((_, i) => (
          <div key={i} style={{
            position: 'absolute', bottom: 8, left: 8 + i * ((w - 30) / 6) + rnd(seed + r * 13 + i * 7) * 8,
            width: 26 + rnd(seed + i * 3 + r) * 16, height: 24 + rnd(seed + i * 5 + r * 3) * 13,
            backgroundColor: ['#31435F', '#3D4E68', '#2A3B56', '#46586F'][Math.floor(rnd(seed + i + r * 7) * 4)],
            borderRadius: 3, border: '1.5px solid rgba(44,66,95,0.8)',
          }} />
        ))}
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 7, backgroundColor: '#1B2A44', borderRadius: 2}} />
      </div>
    ))}
  </div>
);

const ShotC: React.FC<{f: number}> = ({f}) => {
  // local f = global - 700. The plate elements settle in
  // during "Tell me in the comments" (local 12→44) and hold
  // under the spoken subscribe line (local 44→123) and the
  // silent tail. Nothing moves fast; the street is quiet.
  const plateIn = prog(f, 14, 44);
  const shopperTrack: TrackSegment[] = [
    {start: 0, end: 170, pose: () => reactPose('neutral', 0.5), blendIn: 1, blendOut: 0},
  ];
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <Camera25D
        keys={[
          {frame: 0, x: -10, y: -4, zoom: 1.01},
          {frame: 170, x: 8, y: 4, zoom: 1.055, ease: 'io'},
        ]}
      >
        <Plane depth={0.35}>
          <div style={{position: 'absolute', left: -60, top: -60, width: 2320, height: 1360, background: 'linear-gradient(180deg, #04060C 0%, #0A1220 55%, #070B13 100%)'}} />
          {Array.from({length: 22}).map((_, i) => (
            <div key={i} style={{position: 'absolute', left: rnd(i + 3) * 2100, top: rnd(i + 31) * 280, width: 3, height: 3, borderRadius: '50%', backgroundColor: 'rgba(242,245,250,0.45)', opacity: 0.55 + 0.45 * Math.sin(f * 0.08 + i * 2.13)}} />
          ))}
          <div style={{position: 'absolute', left: 1620, top: 60, width: 76, height: 76, borderRadius: '50%', backgroundColor: 'rgba(233,196,106,0.14)'}} />
          <div style={{position: 'absolute', left: 1636, top: 76, width: 44, height: 44, borderRadius: '50%', backgroundColor: 'rgba(233,196,106,0.7)'}} />
          {/* the parent tower, dark now, one window lit */}
          <div style={{position: 'absolute', left: 1420, top: 150, width: 380, height: 620, backgroundColor: '#0B1526', border: `3px solid ${EDGE}`, borderRadius: 8}}>
            <GlowWindow x={150} y={210} w={80} h={88} lit={1} f={f} seed={113} />
          </div>
        </Plane>
        <Plane depth={0.65}>
          {[{x: 150, n: 'BAKERY'}, {x: 410, n: 'BOOKS'}].map((s, i) => (
            <div key={i} style={{position: 'absolute', left: s.x, top: 500, width: 230, height: 300, backgroundColor: '#0D1728', border: `2.5px solid ${EDGE}`, borderRadius: 6}}>
              <div style={{position: 'absolute', left: 0, right: 0, top: 16, textAlign: 'center', fontFamily: 'Inter', fontWeight: 800, fontSize: 15, letterSpacing: 3.2, color: '#54677F'}}>{s.n}</div>
              <GlowWindow x={32} y={64} w={166} h={160} lit={1} f={f} seed={60 + i * 13} />
            </div>
          ))}
          {/* the Temu storefront, ordinary now */}
          <div style={{position: 'absolute', left: 620, top: 452, width: 600, height: 348, backgroundColor: '#101B31', border: `3px solid ${EDGE}`, borderRadius: 8}}>
            <div style={{position: 'absolute', left: -12, top: -44, width: 624, height: 40, backgroundColor: '#1B2A44', border: `3px solid ${EDGE}`, borderRadius: 5, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <span style={{fontFamily: 'Bebas Neue', fontSize: 28, letterSpacing: 6, color: ORANGE_B}}>TEMU</span>
            </div>
            <div style={{position: 'absolute', left: 28, top: 24, width: 380, height: 290, backgroundColor: 'rgba(233,196,106,0.07)', border: `2.5px solid ${STEEL}`, borderRadius: 5, overflow: 'hidden'}}>
              <ShelfRow x={16} y={22} w={348} seed={21} />
              {/* the faded $2 tag from Scene 1, in the corner */}
              <div style={{position: 'absolute', left: 252, top: 196, opacity: 0.55, transform: `rotate(${Math.sin(f * 0.045 + 18.9) * 2.2}deg)`, transformOrigin: '50% -8px'}}>
                <div style={{width: 2.5, height: 13, backgroundColor: 'rgba(154,167,189,0.7)', margin: '0 auto'}} />
                <div style={{backgroundColor: '#8A7A5E', borderRadius: 6, padding: '6px 14px', fontFamily: 'Bebas Neue', fontSize: 27, letterSpacing: 1.5, color: '#3A3226'}}>$2.00</div>
                <div style={{marginTop: 4, textAlign: 'center', fontFamily: 'Inter', fontWeight: 800, fontSize: 12, letterSpacing: 3, color: '#8A7A5E'}}>— WAS —</div>
              </div>
            </div>
            <div style={{position: 'absolute', left: 436, top: 56, width: 132, height: 258, backgroundColor: '#0A1424', border: `2.5px solid ${STEEL}`, borderRadius: 5}} />
          </div>
        </Plane>
        <Plane depth={1}>
          <div style={{position: 'absolute', left: 1330, top: 712, transform: `translateY(${Math.sin(f * 0.05 + 0.6) * 3}px)`}}>
            <CharacterRig spec={CAST.shopper} pose={evalTrack(shopperTrack, f, 9)} height={300} />
          </div>
          <FlickerLight x={920} y={560} r={220} f={f} seed={17} intensity={0.15} />
          <LightSheen f={f} speed={7} alpha={0.15} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 1010, height: 221, background: 'linear-gradient(180deg, #101827, #070B12)'}} />
          <div style={{position: 'absolute', left: 40, top: 986, width: 1880, height: 5, backgroundColor: 'rgba(84,103,127,0.55)'}} />
        </Plane>
      </Camera25D>
      {/* the end plate, held over the quiet street */}
      <div style={{position: 'absolute', inset: 0, backgroundColor: 'rgba(4,6,12,0.46)', opacity: plateIn}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 112, textAlign: 'center', opacity: plateIn, transform: `translateY(${lerp(16, 0, EO(plateIn))}px) scale(${1 + 0.018 * prog(f, 44, 208)})`, transformOrigin: '50% 0'}}>
        <div style={{width: 120, height: 6, backgroundColor: ORANGE, margin: '0 auto 26px', borderRadius: 3}} />
        <div style={{fontFamily: 'Bebas Neue', fontSize: 96, letterSpacing: 10, color: TEXT, textShadow: '0 8px 30px rgba(0,0,0,0.9)'}}>ON TOP <span style={{color: ORANGE_B}}>DOCUMENTARY</span></div>
        <div style={{marginTop: 44, fontFamily: 'Inter', fontWeight: 700, fontSize: 43, lineHeight: 1.35, color: TEXT, textShadow: '0 6px 24px rgba(0,0,0,0.95)'}}>
          When the two dollar gadget costs five…<br />do you still tap buy?
        </div>
        <div style={{marginTop: 40, fontFamily: 'Inter', fontWeight: 800, fontSize: 21, letterSpacing: 3.4, color: MUTED}}>TELL ME IN THE COMMENTS</div>
        <div style={{marginTop: 14, fontFamily: 'Inter', fontWeight: 800, fontSize: 21, letterSpacing: 3.4, color: ORANGE_B, textShadow: `0 0 ${14 + 8 * Math.sin(f * 0.06)}px rgba(255,154,61,0.55)`}}>SUBSCRIBE FOR MORE STORIES</div>
      </div>
    </AbsoluteFill>
  );
};

// ============================ captions ============================

// The subscribe line carries no caption: the end plate
// itself carries the channel name and the subscribe line.
type Cap = {from: number; to: number; segs: [string, boolean][]};
const CAPS: Cap[] = [
  {from: 0.00, to: 0.57, segs: [['Here is the ', false], ['verdict', true], ['.', false]]},
  {from: 1.24, to: 3.25, segs: [['Temu ', false], ['never sold phone cases', true], ['.', false]]},
  {from: 3.61, to: 6.19, segs: [['It sold a ', false], ['gap in the law', true], [', wrapped in an app', false]]},
  {from: 6.67, to: 8.05, segs: [['— and the day the ', false], ['law caught up', true], [',', false]]},
  {from: 8.44, to: 9.94, segs: [['the ', false], ['magic price died', true], [' with it.', false]]},
  {from: 10.59, to: 11.51, segs: [['The company ', false], ['survived', true], ['.', false]]},
  {from: 11.79, to: 12.70, segs: [['The ', false], ['trick did not', true], ['.', false]]},
  {from: 13.27, to: 14.71, segs: [['So here is ', false], ['my question for you', true], ['.', false]]},
  {from: 15.25, to: 17.28, segs: [['When the ', false], ['two dollar gadget costs five', true], ['...', false]]},
  {from: 17.72, to: 19.04, segs: [['do you still ', false], ['tap buy', true], ['?', false]]},
  {from: 19.52, to: 23.15, segs: [['Or was the ', false], ['loophole', true], [' the only product Temu ever really sold?', false]]},
  {from: 23.75, to: 24.62, segs: [['Tell me in the ', false], ['comments', true], ['.', false]]},
];

const Captions: React.FC<{t: number}> = ({t}) => {
  const cap = CAPS.find((c) => t >= c.from && t < c.to);
  if (!cap) return null;
  const fadeIn = clamp01((t - cap.from) / 0.1);
  const fadeOut = clamp01((cap.to - t) / 0.1);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 44, display: 'flex', justifyContent: 'center', opacity: Math.min(fadeIn, fadeOut)}}>
      <div style={{maxWidth: 1420, backgroundColor: 'rgba(6,9,16,0.78)', borderRadius: 12, padding: '12px 26px', fontFamily: 'Inter', fontWeight: 700, fontSize: 33, lineHeight: 1.3, textAlign: 'center', color: TEXT}}>
        {cap.segs.map(([s, hot], i) => (
          <span key={i} style={hot ? {color: ORANGE_B} : undefined}>{s}</span>
        ))}
      </div>
    </div>
  );
};

// ============================ composition ============================

export const TEMU_S20_FRAMES = TOTAL;

export const TemuScene20: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <ShotList
        shots={[
          {from: 0, to: 398, fadeIn: 0, fadeOut: 14, render: (local) => <ShotA f={local} />},
          {from: 384, to: 714, fadeIn: 14, fadeOut: 14, render: (local) => <ShotB f={local} />},
          {from: 700, to: TOTAL, fadeIn: 14, fadeOut: 0, render: (local) => <ShotC f={local} />},
        ]}
      />
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,0.42) 100%)', pointerEvents: 'none'}} />
      <Captions t={t} />
    </AbsoluteFill>
  );
};
