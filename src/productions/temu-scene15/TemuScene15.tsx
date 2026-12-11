import React from 'react';
import {
  AbsoluteFill,
  useCurrentFrame,
  Easing,
} from 'remotion';
import '../../fonts';
import {
  CAST,
  CharacterSpec,
  CharacterRig,
  Camera25D,
  Plane,
  ShotList,
  evalTrack,
  reactPose,
  pointPose,
  TrackSegment,
  FlickerLight,
  VehicleOnPath,
  ConveyorBelt,
} from '../../animation-system';

// TEMU — SCENE 15 (Ch3 beats 11–12, "The False Dawn, and the Courts").
// 1218 frames @30fps = 40.60s, timed to MEASURED speech onsets in
// vo_parts/part3.mp3 (silencedetect -35dB d=0.18; fine pass -42dB
// d=0.07). Scene 15 = part3 96.255 -> 136.862 (Scene 16 opens on
// "So..." at 136.862). Sentence onsets (part3 s = scene-local s):
// false-dawn 0.00 · in-May 2.11 · handshake-Geneva 2.94 ·
// duty-cut 5.92 · from-120% 7.33 · down-to-54% 9.59 ·
// temu-shipping-again 11.19 · but-54-not-zero 14.23 ·
// old-price/magic-price 17.28 · needed-zero ~19.72 ·
// feb-2026 21.56 · supreme-court-struck-down 23.59 (gavel ~26.5) ·
// loophole-stayed-dead 28.34 · suspension-renewed 30.35 ·
// law-erases-forever-2027 32.87 · not-even-the-courts 37.16 ·
// speech ends 39.94.
// Three shots, overlapping crossfades placed in measured silence
// gaps so no impact beat sits inside a transition:
// A) Geneva — two officials shake hands over a joint-statement
// document; POSTAL DUTY 120% is crossed out and 54% written in
// (FACTS #30 VERIFIED, Geneva joint statement), the parcel tag
// on the table flips with it;
// B) shipping quietly resumes (plane + conveyor) — then a shop
// window: the gadget's tag works the +54% duty step by step
// (EXAMPLE arithmetic, labelled on the tag) while the ghost of
// the old magic price flickers and dies on "needed zero";
// C) the courthouse — the gavel strikes the emergency tariffs
// down, but behind it the customs door stays chained: a
// SUSPENSION CONTINUES notice is pinned on the renewal beat and
// the Section 321 book is stamped REPEALED — 1 JULY 2027
// (FACTS #34 VERIFIED, OBBBA). No music.

const ORANGE = '#FB7701';
const ORANGE_B = '#FF9A3D';
const BG = '#070A12';
const TEXT = '#F2F5FA';
const MUTED = '#9AA7BD';
const EDGE = '#2C425F';
const INK = '#23202A';
const PAPER = '#F3EDDD';
const LOSS = '#E8483F';
const STEEL = '#31435F';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const prog = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const EO = Easing.bezier(0.16, 1, 0.3, 1);
const EIO = Easing.inOut(Easing.cubic);
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const TOTAL = 1218;
// Slow warm light band drifting across the shot — ambient light play
// so flat document/card shots never sit frozen between beats.
const LightSheen: React.FC<{f: number; speed?: number; alpha?: number}> = ({f, speed = 9, alpha = 0.16}) => {
  const x = ((f * speed) % 3400) - 700;
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none',
      background: `linear-gradient(100deg, rgba(255,214,150,0) ${x - 360}px, rgba(255,214,150,${alpha}) ${x}px, rgba(255,214,150,0) ${x + 360}px)`}} />
  );
};


const US_OFFICIAL: CharacterSpec = {
  skin: '#E8B48C', hair: '#4A3A28', hairStyle: 'neat',
  top: '#1E2C4A', topDark: '#182440', bottom: '#101828', shoes: '#0B0F18',
  build: 'broad',
};
const CN_OFFICIAL: CharacterSpec = {
  skin: '#DCA57C', hair: '#14100C', hairStyle: 'neat',
  top: '#23232B', topDark: '#1C1C23', bottom: '#121218', shoes: '#0B0B10',
  build: 'regular',
};
const JUDGE: CharacterSpec = {
  skin: '#D9A066', hair: '#C9C9C9', hairStyle: 'buzz',
  top: '#191922', topDark: '#131319', bottom: '#101014', shoes: '#0A0A0C',
  build: 'broad',
};

// ============================ SHOT A — Geneva ============================

const FlagUS: React.FC<{x: number; y: number; f: number}> = ({x, y, f}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: `rotate(${1.1 * Math.sin(f * 0.021)}deg)`, transformOrigin: '0% 0%'}}>
    <div style={{width: 8, height: 300, backgroundColor: '#5A6B8A'}} />
    <div style={{position: 'absolute', left: 8, top: 0, width: 170, height: 96, borderRadius: 3, overflow: 'hidden', boxShadow: '0 8px 18px rgba(0,0,0,0.4)'}}>
      {Array.from({length: 7}).map((_, i) => (
        <div key={i} style={{height: 96 / 7, backgroundColor: i % 2 ? '#EDEFF4' : '#B23A48'}} />
      ))}
      <div style={{position: 'absolute', left: 0, top: 0, width: 74, height: 50, backgroundColor: '#3C3B6E'}}>
        {Array.from({length: 8}).map((_, i) => (
          <div key={i} style={{position: 'absolute', left: 8 + (i % 4) * 17, top: 7 + Math.floor(i / 4) * 20, width: 6, height: 6, borderRadius: '50%', backgroundColor: '#FFF'}} />
        ))}
      </div>
    </div>
  </div>
);

const FlagCN: React.FC<{x: number; y: number; f: number}> = ({x, y, f}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: `rotate(${1.1 * Math.sin(f * 0.019 + 2.4)}deg)`, transformOrigin: '0% 0%'}}>
    <div style={{width: 8, height: 300, backgroundColor: '#5A6B8A'}} />
    <div style={{position: 'absolute', left: 8, top: 0, width: 170, height: 114, borderRadius: 3, backgroundColor: '#DE2910', boxShadow: '0 8px 18px rgba(0,0,0,0.4)'}}>
      <div style={{position: 'absolute', left: 20, top: 16, fontSize: 34, color: '#FFDE00', lineHeight: 1}}>★</div>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{position: 'absolute', left: 58, top: 10 + i * 22, fontSize: 13, color: '#FFDE00', lineHeight: 1}}>★</div>
      ))}
    </div>
  </div>
);

const ShotA: React.FC<{f: number}> = ({f}) => {
  // handshake: arms reach f88..108, clasp f108, bob to f150, release f168..190
  const reach = EO(prog(f, 88, 108)) * (1 - EO(prog(f, 168, 190)));
  const bob = f >= 108 && f < 168 ? Math.sin((f - 108) * 0.35) * 5 * Math.min(1, (168 - f) / 20) : 0;
  const genevaHl = prog(f, 70, 105);
  const dutyHl = prog(f, 178, 212);
  const crossP = prog(f, 220, 258);
  const writeP = prog(f, 258, 288);
  const usTrack: TrackSegment[] = [
    {start: 0, end: 330, pose: () => ({headTilt: 3}), blendIn: 1, blendOut: 0},
    {start: 0, end: 330, pose: () => pointPose(reach * 0.55), blendIn: 1, blendOut: 0},
    {start: 108, end: 200, pose: () => reactPose('pleased', 0.7), blendIn: 16, blendOut: 24},
    {start: 250, end: 330, pose: () => ({headTilt: 7}), blendIn: 24, blendOut: 0},
  ];
  const cnTrack: TrackSegment[] = [
    {start: 0, end: 330, pose: () => ({headTilt: 3}), blendIn: 1, blendOut: 0},
    {start: 0, end: 330, pose: () => pointPose(reach * 0.55), blendIn: 1, blendOut: 0},
    {start: 108, end: 200, pose: () => reactPose('pleased', 0.55), blendIn: 16, blendOut: 24},
    {start: 250, end: 330, pose: () => ({headTilt: 7}), blendIn: 24, blendOut: 0},
  ];
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <Camera25D
        keys={[
          {frame: 0, x: -24, y: -8, zoom: 1.02},
          {frame: 160, x: 8, y: 8, zoom: 1.07, ease: 'io'},
          {frame: 330, x: 30, y: 18, zoom: 1.10, ease: 'io'},
        ]}
      >
        <Plane depth={0.4}>
          <div style={{position: 'absolute', left: -60, top: -60, width: 2320, height: 1360, background: 'linear-gradient(180deg, #0A1220 0%, #0D1830 55%, #0A0F1A 100%)'}} />
          {/* tall conference windows with a lake glimmer */}
          {[0, 1, 2].map((i) => (
            <div key={i} style={{position: 'absolute', left: 620 + i * 330, top: 90, width: 250, height: 430, background: 'linear-gradient(180deg, #16283F, #1D3A52 70%, #2A5A74)', border: `3px solid ${EDGE}`, borderRadius: '120px 120px 6px 6px', opacity: 0.8}}>
              <div style={{position: 'absolute', left: 30, top: 300 + 14 * Math.sin(f * 0.05 + i * 2.2), width: 190, height: 8, borderRadius: 4, backgroundColor: 'rgba(190,220,255,0.20)'}} />
            </div>
          ))}
          <FlagUS x={300} y={130} f={f} />
          <FlagCN x={1690} y={130} f={f} />
        </Plane>
        <Plane depth={1}>
          {/* the long table */}
          <div style={{position: 'absolute', left: 130, top: 800, width: 1920, height: 60, backgroundColor: '#3A2A1C', borderTop: '5px solid #5A4230', borderRadius: 6}} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 860, height: 371, background: 'linear-gradient(180deg, #17110C, #0A0806)'}} />
          {/* officials */}
          <div style={{position: 'absolute', left: 330, top: 420}}>
            <CharacterRig spec={US_OFFICIAL} pose={evalTrack(usTrack, f, 5)} height={480} />
          </div>
          <div style={{position: 'absolute', left: 1470, top: 420}}>
            <CharacterRig spec={CN_OFFICIAL} pose={evalTrack(cnTrack, f, 9)} height={480} flip />
          </div>
          {/* the joint-statement document, on the table between them */}
          <div style={{position: 'absolute', left: 700, top: 250, width: 640, height: 480, backgroundColor: PAPER, borderRadius: 8, transform: 'rotate(-1.1deg)', boxShadow: '0 26px 50px rgba(0,0,0,0.6)', padding: '38px 46px', boxSizing: 'border-box'}}>
            <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 30, letterSpacing: 2, color: INK}}>JOINT STATEMENT</div>
            <div style={{fontFamily: 'Inter', fontWeight: 700, fontSize: 16, letterSpacing: 2.4, color: '#7A7264', marginTop: 5}}>UNITED STATES · CHINA</div>
            <div style={{marginTop: 12, borderTop: '3px solid rgba(35,32,42,0.55)'}} />
            <div style={{position: 'relative', marginTop: 24, padding: '7px 10px', marginLeft: -10, width: 430}}>
              <div style={{position: 'absolute', left: 0, top: 2, width: `${genevaHl * 100}%`, height: 'calc(100% - 4px)', backgroundColor: 'rgba(245,185,63,0.35)', borderRadius: 4, opacity: genevaHl >= 1 ? 0.84 + 0.16 * Math.sin(f * 0.06) : 1}} />
              <div style={{position: 'relative', fontFamily: 'Inter', fontWeight: 700, fontSize: 24, color: INK, whiteSpace: 'nowrap'}}>GENEVA — MAY 2025</div>
            </div>
            <div style={{position: 'relative', marginTop: 14, padding: '7px 10px', marginLeft: -10, width: 520}}>
              <div style={{position: 'absolute', left: 0, top: 2, width: `${dutyHl * 100}%`, height: 'calc(100% - 4px)', backgroundColor: 'rgba(245,185,63,0.35)', borderRadius: 4, opacity: dutyHl >= 1 ? 0.84 + 0.16 * Math.sin(f * 0.06 + 2) : 1}} />
              <div style={{position: 'relative', fontFamily: 'Inter', fontWeight: 700, fontSize: 24, color: INK, whiteSpace: 'nowrap'}}>POSTAL DUTY — CHINA PARCELS</div>
            </div>
            {/* the number itself: 120% crossed out, 54% written in */}
            <div style={{marginTop: 30, display: 'flex', alignItems: 'center', gap: 34}}>
              <div style={{position: 'relative'}}>
                <span style={{fontFamily: 'Bebas Neue', fontSize: 104, color: '#5A544A', lineHeight: 1}}>120%</span>
                <div style={{position: 'absolute', left: -8, top: '46%', width: `${crossP * 112}%`, height: 9, borderRadius: 5, backgroundColor: LOSS, transform: 'rotate(-4deg)'}} />
              </div>
              {writeP > 0 && (
                <div style={{transform: `scale(${0.6 + 0.4 * EO(writeP)}) rotate(-2deg)`, opacity: writeP}}>
                  <span style={{fontFamily: 'Bebas Neue', fontSize: 118, color: ORANGE, lineHeight: 1}}>54%</span>
                </div>
              )}
            </div>
            <div style={{marginTop: 14, fontFamily: 'Inter', fontWeight: 600, fontSize: 16.5, color: '#5A544A'}}>GENEVA JOINT STATEMENT · 12 MAY 2025</div>
          </div>
          {/* the handshake itself: two forearms over the table, in front
              of the document, meeting in a clasp that bobs while held */}
          {reach > 0.05 && (
            <div style={{position: 'absolute', left: 700, top: 648, width: 640, height: 120, opacity: reach, transform: `translateY(${bob}px)`}}>
              <svg width="640" height="120">
                <line x1="52" y1="26" x2="298" y2="76" stroke="#1E2C4A" strokeWidth="34" strokeLinecap="round" />
                <line x1="588" y1="26" x2="342" y2="76" stroke="#23232B" strokeWidth="34" strokeLinecap="round" />
                <circle cx="306" cy="78" r="19" fill="#E8B48C" stroke="rgba(0,0,0,0.25)" strokeWidth="3" />
                <circle cx="334" cy="78" r="19" fill="#DCA57C" stroke="rgba(0,0,0,0.25)" strokeWidth="3" />
              </svg>
            </div>
          )}
          {/* a small parcel on the table — its duty tag flips with the document */}
          <div style={{position: 'absolute', left: 1560, top: 690, width: 120, height: 92, backgroundColor: ORANGE, borderRadius: 6, transform: `rotate(${2 + 0.8 * Math.sin(f * 0.05)}deg)`, boxShadow: '0 12px 22px rgba(0,0,0,0.45)'}}>
            <div style={{position: 'absolute', left: '50%', top: 0, width: 12, height: '100%', marginLeft: -6, backgroundColor: 'rgba(120,50,0,0.45)'}} />
            <div style={{position: 'absolute', left: 62, top: -26, backgroundColor: PAPER, borderRadius: 5, padding: '4px 10px', transform: `rotate(-6deg) scaleY(${writeP > 0.5 ? 1 : 1})`, boxShadow: '0 4px 8px rgba(0,0,0,0.3)'}}>
              <span style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 17, color: INK}}>{writeP > 0.5 ? 'DUTY 54%' : 'DUTY 120%'}</span>
            </div>
          </div>
          <FlickerLight x={1020} y={210} r={210} f={f} seed={23} intensity={0.35} />
          <LightSheen f={f} speed={8} alpha={0.13} />
        </Plane>
      </Camera25D>
    </AbsoluteFill>
  );
};

// ============================ SHOT B — shipping resumes, the price does not ============================

const ShotB: React.FC<{f: number}> = ({f}) => {
  // local: plane flies 20..115 · duty line types 111..150 · total flips
  // 150..168 · ghost flickers 202..276, dies at 276 ("needed zero")
  const dutyType = prog(f, 111, 135);
  const dutyAmt = prog(f, 135, 150);
  const totalP = prog(f, 150, 168);
  const ghostDie = prog(f, 268, 284);
  const flick = f >= 202 && f < 268 ? 0.45 + 0.4 * Math.abs(Math.sin(f * 0.85)) * (0.6 + 0.4 * rnd(Math.floor(f / 3))) : 1;
  const ghostOpacity = (f < 202 ? 0.55 : 0.55 * flick) * (1 - 0.82 * EO(ghostDie));
  const arcP = prog(f, 20, 115);
  const shopperTrack: TrackSegment[] = [
    {start: 0, end: 331, pose: (fr) => ({headTilt: 2 + 1.6 * Math.sin(fr * 0.05 + 1)}), blendIn: 1, blendOut: 0},
    {start: 20, end: 120, pose: () => reactPose('pleased', 0.65), blendIn: 20, blendOut: 20},
    {start: 111, end: 331, pose: () => reactPose('worried', 0.85), blendIn: 22, blendOut: 0},
    {start: 268, end: 331, pose: () => ({headTilt: 11}), blendIn: 20, blendOut: 0},
  ];
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <Camera25D
        keys={[
          {frame: 0, x: 0, y: -6, zoom: 1.03},
          {frame: 120, x: -14, y: 4, zoom: 1.06, ease: 'io'},
          {frame: 331, x: -30, y: 16, zoom: 1.12, ease: 'io'},
        ]}
      >
        <Plane depth={0.4}>
          <div style={{position: 'absolute', left: -60, top: -60, width: 2320, height: 1360, background: 'linear-gradient(180deg, #05080F 0%, #0A1322 60%, #080D17 100%)'}} />
          {Array.from({length: 22}).map((_, i) => (
            <div key={i} style={{position: 'absolute', left: rnd(i * 6.3) * 2100 + 20, top: rnd(i * 4.9) * 1080 + 20, width: 3.2, height: 3.2, borderRadius: '50%', backgroundColor: '#B9CBE8', opacity: 0.07 + 0.11 * Math.abs(Math.sin(f * 0.03 + i * 2.3))}} />
          ))}
        </Plane>
        <Plane depth={1}>
          {/* route band: shipping quietly resumes */}
          <div style={{position: 'absolute', left: 240, top: 150, width: 1560, height: 250, backgroundColor: '#0A1220', border: `3px solid ${EDGE}`, borderRadius: 16, overflow: 'hidden'}}>
            <svg width="1560" height="250" style={{position: 'absolute', left: 0, top: 0}}>
              <path d="M 130 185 C 500 40, 1060 40, 1430 175" fill="none" stroke={ORANGE_B} strokeWidth="4" strokeDasharray="10 12" pathLength={100} strokeDashoffset={100 * (1 - arcP) - (Math.max(0, f - 115) * 0.55) % 22} opacity={0.85} />
            </svg>
            <div style={{position: 'absolute', left: 60, top: 150, textAlign: 'center'}}>
              <div style={{width: 74, height: 52, margin: '0 auto', backgroundColor: '#1B2942', border: `2.5px solid ${EDGE}`, borderRadius: 5}} />
              <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 14, letterSpacing: 2, color: MUTED, marginTop: 7}}>CHINA</div>
            </div>
            <div style={{position: 'absolute', right: 60, top: 138, textAlign: 'center'}}>
              <div style={{width: 66, height: 58, margin: '0 auto', backgroundColor: '#22334F', border: `2.5px solid ${EDGE}`, borderRadius: '28px 28px 5px 5px'}} />
              <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 14, letterSpacing: 2, color: MUTED, marginTop: 7}}>USA</div>
            </div>
            <VehicleOnPath
              path={[{x: 130, y: 185}, {x: 500, y: 78}, {x: 1060, y: 78}, {x: 1430, y: 175}]}
              f={f}
              start={20}
              dur={95}
              kind="plane"
              color="#7E93B5"
              scale={0.6}
            />
            <div style={{position: 'absolute', left: 44, top: 22, fontFamily: 'Inter', fontWeight: 800, fontSize: 15, letterSpacing: 2.4, color: MUTED}}>
              DIRECT SHIPPING — <span style={{color: ORANGE_B}}>QUIETLY RESUMED</span>
            </div>
          </div>
          {/* the shop window */}
          <div style={{position: 'absolute', left: 520, top: 420, width: 940, height: 480, background: 'linear-gradient(180deg, #101B31, #0B1322)', border: `4px solid ${STEEL}`, borderRadius: 14, boxShadow: '0 26px 50px rgba(0,0,0,0.55)', overflow: 'hidden'}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 58, backgroundColor: '#0A0F1A', display: 'flex', alignItems: 'center', padding: '0 26px'}}>
              <span style={{fontFamily: 'Bebas Neue', fontSize: 30, letterSpacing: 3, color: TEXT}}>THE WINDOW — <span style={{color: ORANGE_B}}>TODAY</span></span>
            </div>
            {/* the gadget on its pedestal */}
            <div style={{position: 'absolute', left: 90, top: 150, width: 190, height: 250}}>
              <div style={{width: 130, height: 200, margin: '0 auto', borderRadius: 20, backgroundColor: '#22314C', border: '3px solid #42557A', position: 'relative'}}>
                <div style={{position: 'absolute', left: 16, top: 16, width: 34, height: 34, borderRadius: '50%', backgroundColor: '#0A0F1A', border: '3px solid #42557A'}} />
                <div style={{position: 'absolute', left: 16, bottom: 16, right: 16, height: 9, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.14)'}} />
              </div>
              <div style={{marginTop: 10, height: 16, borderRadius: 8, backgroundColor: '#31435F'}} />
              <div style={{textAlign: 'center', fontFamily: 'Inter', fontWeight: 700, fontSize: 15, letterSpacing: 1.6, color: MUTED, marginTop: 8}}>PHONE CASE</div>
            </div>
            {/* the working tag: the calculation happens ON the tag */}
            <div style={{position: 'absolute', left: 360, top: 130, width: 500, backgroundColor: PAPER, borderRadius: 10, transform: 'rotate(1.4deg)', boxShadow: '0 16px 30px rgba(0,0,0,0.5)', padding: '24px 30px', boxSizing: 'border-box'}}>
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
                <span style={{fontFamily: 'Inter', fontWeight: 700, fontSize: 21, color: '#5A544A'}}>PRICE</span>
                <span style={{fontFamily: 'Bebas Neue', fontSize: 46, color: INK}}>$2.00</span>
              </div>
              <div style={{height: 48, marginTop: 8, overflow: 'hidden', width: `${dutyType * 100}%`}}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: 440, height: 48}}>
                  <span style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 21, color: '#B3271E', whiteSpace: 'nowrap'}}>+ POSTAL DUTY 54%</span>
                  <span style={{fontFamily: 'Bebas Neue', fontSize: 34, color: '#B3271E', opacity: dutyAmt}}>{dutyAmt > 0 ? '+$1.08' : ''}</span>
                </div>
              </div>
              <div style={{marginTop: 10, borderTop: '3px solid rgba(35,32,42,0.5)', paddingTop: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                <span style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 21, color: INK}}>TOTAL</span>
                <span style={{fontFamily: 'Bebas Neue', fontSize: 58, color: totalP > 0.6 ? '#B3271E' : INK, transform: `scale(${1 + 0.14 * Math.sin(totalP * Math.PI)})`, display: 'inline-block'}}>
                  {totalP > 0.5 ? '$3.08' : '$2.00'}
                </span>
              </div>
              <div style={{marginTop: 6, display: 'flex', justifyContent: 'flex-end'}}>
                <span style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 12.5, letterSpacing: 1.8, color: '#7A7264', border: '2px solid rgba(35,32,42,0.35)', borderRadius: 5, padding: '3px 8px'}}>EXAMPLE — 54% OF $2.00</span>
              </div>
            </div>
            {/* glass glare, drifting */}
            <div style={{position: 'absolute', left: 120 + 90 * Math.sin(f * 0.021), top: -40, width: 130, height: 620, background: 'linear-gradient(100deg, transparent, rgba(200,225,255,0.07), transparent)', transform: 'rotate(14deg)'}} />
          </div>
          {/* the ghost of the old price, hanging beside the window */}
          <div style={{position: 'absolute', left: 1520, top: 470, transform: `rotate(${-4 + 5 * EO(ghostDie)}deg) translateY(${10 * EO(ghostDie)}px)`, opacity: ghostOpacity}}>
            <div style={{backgroundColor: 'rgba(243,237,221,0.92)', borderRadius: 10, padding: '18px 24px', boxShadow: '0 12px 24px rgba(0,0,0,0.4)', textAlign: 'center'}}>
              <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 14, letterSpacing: 2.2, color: '#7A7264'}}>WAS</div>
              <div style={{fontFamily: 'Bebas Neue', fontSize: 62, color: '#8A5A2B', lineHeight: 1.05}}>$2.00</div>
              <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 14.5, letterSpacing: 1.6, color: '#7A7264'}}>THE MAGIC PRICE</div>
            </div>
          </div>
          {/* parcels moving again below the window */}
          <ConveyorBelt x={520} y={972} w={940} f={f} speed={1.9} parcels={5} />
          {/* the shopper reads the new tag */}
          <div style={{position: 'absolute', left: 235, top: 540}}>
            <CharacterRig spec={CAST.shopper} pose={evalTrack(shopperTrack, f, 3)} height={400} />
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 1064, height: 167, background: 'linear-gradient(180deg, #131C2E, #0A0F18)'}} />
          <LightSheen f={f} speed={8} alpha={0.12} />
        </Plane>
      </Camera25D>
    </AbsoluteFill>
  );
};

// ============================ SHOT C — the courts cannot resurrect it ============================

const ShotC: React.FC<{f: number}> = ({f}) => {
  // local: date plate 14..30 · gavel winds 150..163, slams 163..168 ·
  // strike-through 163..190 · door strains + chain rattles 217..232 ·
  // notice pinned 278..295 · REPEALED stamp slams 353..364
  const gavelA = f < 150 ? -16 : f < 163 ? lerp(-16, -42, EO(prog(f, 150, 163))) : f < 168 ? lerp(-42, 8, prog(f, 163, 168)) : lerp(8, -4, EO(prog(f, 168, 190)));
  const strikeP = prog(f, 163, 190);
  const strain = f >= 217 && f < 232 ? Math.sin((f - 217) * 2.4) * 2.4 * (1 - (f - 217) / 15) : 0;
  const doorShift = f >= 217 && f < 260 ? 5 * prog(f, 217, 224) * (1 - prog(f, 238, 260)) : 0;
  const noticeP = prog(f, 278, 295);
  const stampP = prog(f, 353, 362);
  const judgeTrack: TrackSegment[] = [
    {start: 0, end: 585, pose: (fr) => ({headTilt: 5 + 1.5 * Math.sin(fr * 0.045), lean: 2 + 0.7 * Math.sin(fr * 0.045 + 1)}), blendIn: 1, blendOut: 0},
    {start: 140, end: 300, pose: () => reactPose('angry', 0.55), blendIn: 20, blendOut: 30},
    {start: 470, end: 585, pose: () => ({headTilt: 9}), blendIn: 26, blendOut: 0},
  ];
  const workerTrack: TrackSegment[] = [
    {start: 0, end: 585, pose: (fr) => ({headTilt: -4 + 1.8 * Math.sin(fr * 0.05 + 2)}), blendIn: 1, blendOut: 0},
    {start: 205, end: 585, pose: () => reactPose('worried', 0.75), blendIn: 22, blendOut: 0},
  ];
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <Camera25D
        keys={[
          {frame: 0, x: -30, y: 0, zoom: 1.0},
          {frame: 200, x: 6, y: 10, zoom: 1.03, ease: 'io'},
          {frame: 420, x: 64, y: 20, zoom: 1.07, ease: 'io'},
          {frame: 585, x: 84, y: 26, zoom: 1.09, ease: 'io'},
        ]}
      >
        <Plane depth={0.4}>
          <div style={{position: 'absolute', left: -60, top: -60, width: 2320, height: 1360, background: 'linear-gradient(180deg, #05080F, #0A1322 70%, #070B13)'}} />
        </Plane>
        <Plane depth={1}>
          {/* courthouse */}
          <div style={{position: 'absolute', left: 130, top: 80, width: 1220, height: 780, pointerEvents: 'none', opacity: 0.8 + 0.2 * Math.sin(f * 0.017 + 1), background: `radial-gradient(ellipse at ${50 + 7 * Math.sin(f * 0.011)}% 38%, rgba(130,160,210,0.13), rgba(130,160,210,0) 68%)`}} />
          <div style={{position: 'absolute', left: 250, top: 205, width: 980}}>
            <div style={{width: 0, height: 0, margin: '0 auto', borderLeft: '490px solid transparent', borderRight: '490px solid transparent', borderBottom: '110px solid #22314C'}} />
            <div style={{height: 44, backgroundColor: '#1B2942', border: `3px solid ${EDGE}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26}}>
              <span style={{fontFamily: 'Bebas Neue', fontSize: 30, letterSpacing: 5, color: TEXT}}>SUPREME COURT</span>
              <span style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 16, letterSpacing: 2, color: ORANGE_B, opacity: prog(f, 14, 30)}}>FEBRUARY 2026</span>
            </div>
            <div style={{display: 'flex', justifyContent: 'space-between', padding: '0 36px', marginTop: 14}}>
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div key={i} style={{width: 74, height: 330, backgroundColor: '#2A3C5C', borderRadius: 6, boxShadow: 'inset 0 0 0 3px rgba(44,66,95,0.8)'}} />
              ))}
            </div>
            <div style={{height: 30, backgroundColor: '#1B2942', border: `3px solid ${EDGE}`, marginTop: 12}} />
            {[0, 1, 2].map((i) => (
              <div key={i} style={{height: 24, margin: `${10 + i * 2}px ${-i * 26}px 0`, backgroundColor: '#16233A', borderRadius: 4}} />
            ))}
          </div>
          {/* the judge behind the bench */}
          <div style={{position: 'absolute', left: 640, top: 480}}>
            <CharacterRig spec={JUDGE} pose={evalTrack(judgeTrack, f, 13)} height={400} />
          </div>
          <div style={{position: 'absolute', left: 480, top: 760, width: 620, height: 90, background: 'linear-gradient(180deg, #4A3423, #2E2015)', borderTop: '6px solid #6A4C30', borderRadius: 6}} />
          {/* the tariff document on the bench, struck through at the gavel */}
          <div style={{position: 'absolute', left: 830, top: 596, width: 300, height: 180, backgroundColor: PAPER, borderRadius: 6, transform: 'rotate(2deg)', boxShadow: '0 14px 26px rgba(0,0,0,0.5)', padding: '18px 22px', boxSizing: 'border-box'}}>
            <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 19, letterSpacing: 1.4, color: INK}}>EMERGENCY TARIFFS</div>
            {[210, 240, 190].map((w, i) => (
              <div key={i} style={{marginTop: 13, width: w, height: 10, borderRadius: 5, backgroundColor: 'rgba(35,32,42,0.20)'}} />
            ))}
            <div style={{position: 'absolute', left: 8, top: '44%', width: `${strikeP * 106}%`, height: 8, borderRadius: 4, backgroundColor: LOSS, transform: 'rotate(-3deg)'}} />
          </div>
          {/* the gavel */}
          <div style={{position: 'absolute', left: 1150, top: 700, transform: `rotate(${gavelA}deg)`, transformOrigin: '12px 60px'}}>
            <div style={{width: 22, height: 120, backgroundColor: '#6A4C30', borderRadius: 10, transform: 'rotate(38deg)', transformOrigin: '50% 12px'}} />
            <div style={{position: 'absolute', left: -26, top: -16, width: 74, height: 40, backgroundColor: '#4A3423', borderRadius: 9, border: '3px solid #6A4C30'}} />
          </div>
          {f >= 166 && f < 186 && (
            <div style={{position: 'absolute', left: 1122, top: 756, width: 90, height: 26, borderRadius: '50%', border: `4px solid rgba(255,154,61,${0.75 * (1 - (f - 166) / 20)})`, transform: `scale(${0.6 + (f - 166) / 16})`}} />
          )}
          <div style={{position: 'absolute', left: 1096, top: 776, width: 130, height: 22, borderRadius: '50%', backgroundColor: '#33241A'}} />
          {/* the customs door, behind the courthouse — chained, and staying shut */}
          <div style={{position: 'absolute', left: 1420 + doorShift, top: 290, width: 350, height: 590}}>
            <div style={{position: 'absolute', inset: -16, border: `10px solid ${STEEL}`, borderRadius: 10}} />
            <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(90deg, #26334A, #31435F 50%, #22314C)', borderRadius: 4, overflow: 'hidden'}}>
              {[0, 1, 2, 3].map((i) => (
                <div key={i} style={{position: 'absolute', left: 0, right: 0, top: 110 + i * 130, height: 5, backgroundColor: 'rgba(0,0,0,0.35)'}} />
              ))}
              <div style={{position: 'absolute', left: 0, right: 0, top: 34, textAlign: 'center', fontFamily: 'Bebas Neue', fontSize: 30, letterSpacing: 5, color: 'rgba(220,232,250,0.75)', textShadow: `0 0 ${12 + 7 * Math.sin(f * 0.05)}px rgba(150,180,230,0.4)`}}>DE MINIMIS</div>
              <div style={{position: 'absolute', left: 0, right: 0, top: 72, textAlign: 'center', fontFamily: 'Inter', fontWeight: 700, fontSize: 13.5, letterSpacing: 2.2, color: 'rgba(190,205,230,0.55)'}}>UNDER $800 — NO DUTY</div>
            </div>
            {/* the chain, rattling at "stayed dead" but holding */}
            <svg width="350" height="590" style={{position: 'absolute', left: 0, top: 0}}>
              {Array.from({length: 11}).map((_, i) => {
                const cx = 26 + i * 30 + strain * (i % 2 ? 1 : -0.6);
                const cy = 150 + i * 34 + strain * 0.7;
                return <ellipse key={i} cx={cx} cy={cy} rx={17} ry={11} fill="none" stroke={`rgba(143,162,190,${0.72 + 0.28 * Math.sin(f * 0.12 - i * 0.9)})`} strokeWidth={6} transform={`rotate(48 ${cx} ${cy})`} />;
              })}
            </svg>
            <div style={{position: 'absolute', left: 146, top: 330, width: 58, height: 70, backgroundColor: '#5A6B8A', borderRadius: 10, border: '4px solid #33455F'}}>
              <div style={{position: 'absolute', left: 19, top: -26, width: 20, height: 34, borderRadius: '12px 12px 0 0', border: '7px solid #5A6B8A', borderBottom: 'none'}} />
              <div style={{position: 'absolute', left: 24, top: 28, width: 10, height: 18, borderRadius: 5, backgroundColor: '#141C2E'}} />
            </div>
            {/* the renewal notice, pinned on as the VO names it */}
            {noticeP > 0 && (
              <div style={{position: 'absolute', left: 58, top: 452, width: 234, backgroundColor: PAPER, borderRadius: 6, transform: `rotate(-3deg) scale(${0.7 + 0.3 * EO(noticeP)})`, opacity: noticeP, boxShadow: '0 12px 22px rgba(0,0,0,0.45)', padding: '13px 16px', textAlign: 'center'}}>
                <div style={{width: 14, height: 14, borderRadius: '50%', backgroundColor: LOSS, margin: '-20px auto 6px', border: '3px solid rgba(0,0,0,0.2)'}} />
                <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 19, letterSpacing: 1.2, color: INK, lineHeight: 1.25}}>SUSPENSION<br />CONTINUES</div>
              </div>
            )}
          </div>
          {/* the law book at the foot of the steps */}
          <div style={{position: 'absolute', left: 420, top: 920, width: 470, height: 118, background: 'linear-gradient(180deg, #2A2118, #1D1712)', border: '3px solid #57402A', borderRadius: '6px 14px 14px 6px', boxShadow: '0 16px 30px rgba(0,0,0,0.5)', padding: '20px 28px', boxSizing: 'border-box'}}>
            <div style={{fontFamily: 'Bebas Neue', fontSize: 32, letterSpacing: 3, color: '#E8D9B8'}}>SECTION 321 — DE MINIMIS</div>
            <div style={{fontFamily: 'Inter', fontWeight: 600, fontSize: 15, color: MUTED, marginTop: 4}}>TARIFF ACT · THE LOOPHOLE ITSELF</div>
            {stampP > 0 && (
              <div style={{position: 'absolute', left: 232, top: 56, transform: `rotate(-6deg) scale(${1.7 - 0.7 * EO(stampP)})`, opacity: stampP, border: `4px solid ${LOSS}`, borderRadius: 8, padding: '6px 14px', backgroundColor: 'rgba(20,4,2,0.45)'}}>
                <span style={{fontFamily: 'Bebas Neue', fontSize: 27, letterSpacing: 2, color: '#FF7A6E', whiteSpace: 'nowrap'}}>REPEALED · 1 JULY 2027</span>
              </div>
            )}
          </div>
          {/* a customs worker stands by the door he cannot open */}
          <div style={{position: 'absolute', left: 1308, top: 690}}>
            <CharacterRig spec={CAST.worker} pose={evalTrack(workerTrack, f, 11)} height={250} detail="low" />
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 1052, height: 179, background: 'linear-gradient(180deg, #101827, #070B12)'}} />
          <LightSheen f={f} />
        </Plane>
      </Camera25D>
    </AbsoluteFill>
  );
};

// ============================ captions ============================

type Cap = {from: number; to: number; segs: [string, boolean][]};
const CAPS: Cap[] = [
  {from: 0.0, to: 1.56, segs: [['There was one ', false], ['false dawn', true], ['.', false]]},
  {from: 2.11, to: 5.51, segs: [['In May, Washington and Beijing ', false], ['shook hands in Geneva', true], [',', false]]},
  {from: 5.92, to: 7.33, segs: [['and the postal duty was ', false], ['cut', true], [' —', false]]},
  {from: 7.33, to: 9.59, segs: [['from ', false], ['one hundred and twenty percent', true], [' down to ', false], ['fifty-four', true], ['.', false]]},
  {from: 11.19, to: 13.61, segs: [['Temu quietly began ', false], ['shipping from China again', true], ['.', false]]},
  {from: 14.23, to: 16.71, segs: [['But ', false], ['fifty-four percent is not zero', true], ['.', false]]},
  {from: 17.28, to: 20.87, segs: [['And the old price — ', false], ['the magic price — needed zero', true], ['.', false]]},
  {from: 21.56, to: 23.1, segs: [['And in ', false], ['February twenty twenty-six', true], [',', false]]},
  {from: 23.59, to: 27.91, segs: [['even when America\u2019s Supreme Court ', false], ['struck down', true], [' the emergency tariffs themselves,', false]]},
  {from: 28.34, to: 29.8, segs: [['the loophole ', false], ['stayed dead', true], [' —', false]]},
  {from: 30.35, to: 32.45, segs: [['the suspension was ', false], ['renewed within hours', true], [',', false]]},
  {from: 32.87, to: 36.55, segs: [['and the law now ', false], ['erases it forever', true], [' in ', false], ['twenty twenty-seven', true], ['.', false]]},
  {from: 37.16, to: 39.94, segs: [['Not even the courts could ', false], ['resurrect the magic price', true], ['.', false]]},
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

export const TEMU_S15_FRAMES = TOTAL;

export const TemuScene15: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const endGrade = prog(frame, 1128, 1218);
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <ShotList
        shots={[
          {from: 0, to: 330, fadeIn: 0, fadeOut: 14, render: (local) => <ShotA f={local} />},
          {from: 316, to: 647, fadeIn: 14, fadeOut: 14, render: (local) => <ShotB f={local} />},
          {from: 633, to: TOTAL, fadeIn: 14, fadeOut: 0, render: (local) => <ShotC f={local} />},
        ]}
      />
      <div style={{position: 'absolute', inset: 0, backgroundColor: `rgba(8,14,28,${0.12 * endGrade})`, pointerEvents: 'none'}} />
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,0.42) 100%)', pointerEvents: 'none'}} />
      <Captions t={t} />
    </AbsoluteFill>
  );
};
