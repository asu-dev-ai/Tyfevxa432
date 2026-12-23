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
  TrackSegment,
  FlickerLight,
} from '../../animation-system';

// TEMU — SCENE 8 (Ch2 beats 6-8, "Shop Like a Billionaire"). 1650 frames
// @30fps = 55.00s, timed to the MEASURED speech onsets in
// vo_parts/part2.mp3 (silencedetect -35dB d=0.18; fine pass -42dB
// d=0.07). Scene 8 = part2 75.40 -> 130.40. Phrase onsets (part2 s ->
// scene-local s): noise 75.39->0.00 · february 76.92->1.52 · five-months
// 78.61->3.21 · bought 80.61->5.21 · twice 84.11->8.71 · fourteen
// 86.30->10.90 · jingle 89.85->14.45 · downloads 93.10->17.70 ·
// 250-million 97.08->21.68 (number lands 100.19->24.79) · most-downloaded
// 103.89->28.49 · think 107.89->32.49 · knocked 110.33->34.93 ·
// 2024-again 118.76->43.36 · analysts 123.55->48.15 · speech ends
// 129.92->54.52.
// Two sets. A: a night stadium whose giant screen plays OUR recreation
// of the ad — a rig shopper dancing with parcels while the jingle lands
// as kinetic type; the price ribbon and the next-morning +45% stamp are
// physical objects on the screen. B: the App Store chart as a physical
// leaderboard the shopper stands beside — Temu's row races to #1 with
// the dot riding the bar's tip, the board flips to its 2024 face, and
// the billboard above carries the GMV counter. Figures per FACTS.md:
// #13 Super Bowl cost = reported rate (tagged on the ribbon), #17 250M
// downloads REPORTED (tagged), #15/#16 chart crowns VERIFIED, #18 GMV
// ~$70.8B ESTIMATE (tagged ANALYSTS' ESTIMATE, spoken "seventy billion").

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
const RED = '#D63A2F';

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
const FEB_F = 46; // date plaque lights on "February twenty twenty-three"
const FIVE_F = 96; // "5 MONTHS OLD" tag on "five months old"
const BOUGHT_F = 157; // screen flares, the ad starts, on "bought the Super Bowl"
const TWICE_F = 261; // second flash + x2 badge on "Twice in one game"
const MONEY_F = 327; // price ribbon unfurls on "Fourteen million dollars"
const JINGLE_F = 434; // "shop like a billionaire" — kinetic type from here
const STAMP45_F = 544; // +45% stamp slams on "forty-five percent"
const DL_ROLL = 652; // downloads counter starts on "Within fifteen months"
const DL_LAND = 744; // counter lands on "two hundred and fifty million times"
const RACE_F = 854; // the climb starts on "most downloaded app"
const PASS_F = 922; // Temu's bar passes the TikTok row
const PLAQUE_F = 963; // #1 plaque lights as the sentence lands
const THINK_F = 975; // shopper reacts on "Think about that."
const KNOCK_F = 1048; // TikTok row drops on "knocked TikTok off"
const FLIP_F = 1301; // board flips to 2024 on "In twenty twenty-four"
const FLIP_END = 1368;
const GMV_ROLL = 1450; // billboard counter wakes on "Analysts estimate"
const GMV_LAND = 1558; // lands across "seventy billion dollars"

// ============================ SHOT A — the stadium ============================

const SCREEN = {x: 470, y: 192, w: 980, h: 484};

// the ad's dancer — a rig shopper bouncing on the screen's stage, arms
// full of parcels, grin on. Pure pose function of the frame.
const dancePose = (f: number) => {
  const b = Math.sin(f * 0.23);
  const b2 = Math.sin(f * 0.23 + Math.PI);
  return {
    rootY: -Math.abs(b) * 11,
    lean: b * 3.2,
    headTilt: Math.sin(f * 0.115) * 3.5,
    headTurn: 0.25 * Math.sin(f * 0.07),
    browRaise: 0.55,
    mouth: 'smile' as const,
    mouthOpen: 0.25 + 0.2 * Math.abs(Math.sin(f * 0.115)),
    armNear: {sh: -158 + 13 * b, el: -14},
    armFar: {sh: -34 + 18 * b2, el: -38},
    legNear: {hip: 11 * b, knee: 9 * Math.max(0, b)},
    legFar: {hip: 11 * b2, knee: 9 * Math.max(0, b2)},
  };
};

const Dancer: React.FC<{f: number}> = ({f}) => {
  const track: TrackSegment[] = [
    {start: BOUGHT_F, end: 632, pose: (fr) => dancePose(fr), blendIn: 6, blendOut: 10, replace: true},
    {start: JINGLE_F, end: 590, pose: () => reactPose('pleased', 0.65), blendIn: 8, blendOut: 12},
  ];
  return (
    <div style={{position: 'absolute', left: 196, top: 98}}>
      <CharacterRig spec={CAST.shopper} pose={evalTrack(track, f, 5)} height={330} />
    </div>
  );
};

// parcels stacked on the ad's stage, bouncing on their own phases
const AdParcels: React.FC<{f: number}> = ({f}) => (
  <>
    {[
      {x: 618, y: 356, w: 108, h: 76, ph: 0.0},
      {x: 736, y: 372, w: 92, h: 60, ph: 1.7},
      {x: 664, y: 282, w: 96, h: 66, ph: 3.1},
      {x: 806, y: 378, w: 74, h: 50, ph: 4.4},
    ].map((p, i) => {
      const bob = Math.sin(f * 0.23 + p.ph) * 5;
      return (
        <div key={i} style={{position: 'absolute', left: p.x, top: p.y + bob, width: p.w, height: p.h, backgroundColor: i % 2 ? '#C75B00' : ORANGE, borderRadius: 6, boxShadow: '0 10px 22px rgba(90,30,0,0.45)'}}>
          <div style={{position: 'absolute', left: '50%', top: 0, width: 10, marginLeft: -5, height: '100%', backgroundColor: 'rgba(120,45,0,0.5)'}} />
          <div style={{position: 'absolute', top: '50%', left: 0, height: 8, marginTop: -4, width: '100%', backgroundColor: 'rgba(120,45,0,0.35)'}} />
        </div>
      );
    })}
    {/* floating $2 price bubbles */}
    {[0, 1, 2].map((i) => {
      const x = 120 + i * 330 + Math.sin(f * 0.05 + i * 2.2) * 14;
      const y = 66 + Math.sin(f * 0.09 + i * 1.9) * 12;
      return (
        <div key={i} style={{position: 'absolute', left: x, top: y, width: 62, height: 62, borderRadius: '50%', backgroundColor: '#FFFFFF', border: `4px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 18px rgba(90,30,0,0.4)'}}>
          <span style={{fontFamily: 'Bebas Neue', fontSize: 28, color: INK}}>$2</span>
        </div>
      );
    })}
  </>
);

const JINGLE_WORDS = [
  {w: 'SHOP', at: JINGLE_F},
  {w: 'LIKE', at: JINGLE_F + 17},
  {w: 'A', at: JINGLE_F + 32},
  {w: 'BILLIONAIRE', at: JINGLE_F + 54},
];

const JingleType: React.FC<{f: number}> = ({f}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: 396, display: 'flex', justifyContent: 'center', gap: 26}}>
    {JINGLE_WORDS.map((jw, i) => {
      const p = prog(f, jw.at, jw.at + 9);
      if (p <= 0) return null;
      const bounce = Math.sin(Math.min(1, (f - jw.at) / 16) * Math.PI) * -14 * (1 - p * 0.4);
      return (
        <span
          key={i}
          style={{
            fontFamily: 'Bebas Neue',
            fontSize: 63,
            letterSpacing: 3,
            color: '#FFFFFF',
            opacity: p,
            transform: `scale(${lerp(1.9, 1, EO(p))}) translateY(${bounce}px)`,
            textShadow: '0 4px 0 rgba(120,40,0,0.55), 0 10px 24px rgba(90,30,0,0.5)',
          }}
        >
          {jw.w}
        </span>
      );
    })}
  </div>
);

const ScreenAd: React.FC<{f: number}> = ({f}) => {
  const adOn = f >= BOUGHT_F;
  const flare1 = f < BOUGHT_F ? 0 : 1 - prog(f, BOUGHT_F, BOUGHT_F + 14);
  const flare2 = f < TWICE_F ? 0 : 1 - prog(f, TWICE_F, TWICE_F + 12);
  const x2 = prog(f, TWICE_F, TWICE_F + 8);
  const five = prog(f, FIVE_F, FIVE_F + 8);
  return (
    <div style={{position: 'absolute', left: SCREEN.x, top: SCREEN.y, width: SCREEN.w, height: SCREEN.h, borderRadius: 18, overflow: 'hidden', backgroundColor: '#0B1410', border: '4px solid #26334D', boxShadow: '0 34px 80px rgba(0,0,0,0.7)'}}>
      {!adOn && (
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #0A1A12 0%, #0D2417 62%, #123420 100%)'}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: '54%', height: 3, backgroundColor: 'rgba(255,255,255,0.20)'}} />
          <div style={{position: 'absolute', left: '50%', top: '30%', width: 150, height: 150, marginLeft: -75, border: '3px solid rgba(255,255,255,0.20)', borderRadius: '50%'}} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 168, textAlign: 'center', fontFamily: 'Bebas Neue', fontSize: 74, letterSpacing: 14, color: 'rgba(242,245,250,0.5)'}}>SUPER BOWL</div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 256, textAlign: 'center', fontFamily: 'Inter', fontWeight: 700, fontSize: 17, letterSpacing: 6, color: 'rgba(154,167,189,0.75)'}}>THE BIG GAME · ONE NIGHT ONLY</div>
        </div>
      )}
      {adOn && (
        <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 30%, #FFA03D 0%, #FB7701 52%, #D95D00 100%)'}}>
          {/* awning stripes */}
          <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 34, display: 'flex'}}>
            {Array.from({length: 14}).map((_, i) => (
              <div key={i} style={{flex: 1, backgroundColor: i % 2 ? '#FFFFFF' : '#E85D00', opacity: 0.9}} />
            ))}
          </div>
          {/* stage floor */}
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 56, backgroundColor: 'rgba(120,45,0,0.35)'}} />
          <Dancer f={f} />
          <AdParcels f={f} />
          <JingleType f={f} />
        </div>
      )}
      {/* the five-months tag */}
      {five > 0 && (
        <div style={{position: 'absolute', left: 22, top: 52, transform: `scale(${lerp(1.7, 1, EO(five))}) rotate(-4deg)`, backgroundColor: INK, borderRadius: 9, padding: '5px 14px 3px', boxShadow: '0 8px 20px rgba(0,0,0,0.5)'}}>
          <span style={{fontFamily: 'Bebas Neue', fontSize: 24, letterSpacing: 2, color: GOLD_B}}>5 MONTHS OLD</span>
        </div>
      )}
      {/* the second-spot badge */}
      {x2 > 0 && (
        <div style={{position: 'absolute', right: 24, top: 50, width: 74, height: 74, borderRadius: '50%', transform: `scale(${lerp(2, 1, EO(x2))})`, backgroundColor: RED, border: '4px solid #FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 24px rgba(0,0,0,0.5)'}}>
          <span style={{fontFamily: 'Bebas Neue', fontSize: 36, color: '#FFFFFF'}}>×2</span>
        </div>
      )}
      {/* screen flares on the two spots */}
      {(flare1 > 0 || flare2 > 0) && (
        <div style={{position: 'absolute', inset: 0, backgroundColor: '#FFF3D6', opacity: Math.max(flare1, flare2) * 0.55, pointerEvents: 'none'}} />
      )}
      {/* the next-morning stamp */}
      {f >= STAMP45_F && (
        <div style={{position: 'absolute', right: 24, top: 150, transform: `rotate(-7deg) scale(${lerp(2.1, 1, EO(prog(f, STAMP45_F, STAMP45_F + 7)))})`, opacity: Math.min(1, prog(f, STAMP45_F, STAMP45_F + 4) * 2), border: `4px solid ${GOLD_B}`, borderRadius: 10, padding: '7px 16px 5px', backgroundColor: 'rgba(20,14,4,0.55)', textAlign: 'center'}}>
          <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 13, letterSpacing: 3.5, color: GOLD_B}}>NEXT MORNING</div>
          <div style={{fontFamily: 'Bebas Neue', fontSize: 37, letterSpacing: 1.5, color: '#FFFFFF', lineHeight: 1.05}}>DOWNLOADS +45%</div>
        </div>
      )}
    </div>
  );
};

const StadiumSet: React.FC<{f: number}> = ({f}) => {
  const plaque = prog(f, FEB_F, FEB_F + 12);
  const ribbon = EO(prog(f, MONEY_F, MONEY_F + 18));
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080}}>
      {/* fascia board + date plaque */}
      <div style={{position: 'absolute', left: 430, top: 108, width: 1060, height: 66, backgroundColor: '#101A2E', border: `3px solid ${EDGE}`, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22}}>
        <span style={{fontFamily: 'Bebas Neue', fontSize: 34, letterSpacing: 6, color: MUTED}}>THE BIG GAME</span>
        {plaque > 0 && (
          <span style={{fontFamily: 'Bebas Neue', fontSize: 34, letterSpacing: 4, color: GOLD_B, opacity: plaque, textShadow: `0 0 ${18 * plaque}px rgba(245,185,63,0.7)`}}>· FEBRUARY 2023 ·</span>
        )}
      </div>
      <ScreenAd f={f} />
      {/* screen stand */}
      <div style={{position: 'absolute', left: 660, top: 676, width: 26, height: 190, backgroundColor: '#1A2438'}} />
      <div style={{position: 'absolute', left: 1234, top: 676, width: 26, height: 190, backgroundColor: '#1A2438'}} />
      <div style={{position: 'absolute', left: 600, top: 854, width: 720, height: 16, backgroundColor: '#141E30', borderRadius: 4}} />
      {/* the price ribbon under the screen */}
      {ribbon > 0 && (
        <div style={{position: 'absolute', left: 470, top: 702, width: SCREEN.w, display: 'flex', justifyContent: 'center'}}>
          <div style={{transform: `scaleX(${ribbon})`, background: `linear-gradient(90deg, ${INK}, #352F1E, ${INK})`, border: `2.5px solid ${GOLD}`, borderRadius: 10, padding: '9px 30px 7px', display: 'flex', alignItems: 'baseline', gap: 20, boxShadow: '0 14px 34px rgba(0,0,0,0.55)'}}>
            <span style={{fontFamily: 'Bebas Neue', fontSize: 36, letterSpacing: 3, color: GOLD_B}}>2 SPOTS · ~$14 MILLION</span>
            <span style={{fontFamily: 'Inter', fontWeight: 700, fontSize: 14.5, letterSpacing: 2, color: MUTED}}>AT THE REPORTED RATE</span>
          </div>
        </div>
      )}
    </div>
  );
};

// the crowd — three rows of silhouetted fans, every one on its own
// phase; a few hold parcels, a few wave an arm
const Crowd: React.FC<{f: number}> = ({f}) => {
  const rows = [
    {base: 852, n: 21, s: 0.82, c: '#182238'},
    {base: 946, n: 19, s: 0.95, c: '#111A2E'},
    {base: 1052, n: 17, s: 1.1, c: '#0C1322'},
  ];
  return (
    <>
      {rows.map((row, ri) =>
        Array.from({length: row.n}).map((_, i) => {
          const seed = ri * 57 + i * 13 + 3;
          const x = -30 + i * (1980 / row.n) + rnd(seed) * 30;
          const bob = Math.sin(f * (0.07 + rnd(seed + 1) * 0.05) + rnd(seed + 2) * 6.28) * 4.5;
          const r = 24 * row.s;
          const holdsParcel = rnd(seed + 3) > 0.78;
          const waves = rnd(seed + 4) > 0.86;
          const armA = waves ? Math.sin(f * 0.16 + seed) * 0.5 - 2.4 : 0;
          return (
            <div key={`${ri}-${i}`} style={{position: 'absolute', left: x, top: row.base + bob, width: r * 2.6, height: r * 3.4}}>
              <div style={{position: 'absolute', left: r * 0.8, top: 0, width: r * 1.05, height: r * 1.05, borderRadius: '50%', backgroundColor: row.c, boxShadow: 'inset 0 5px 0 rgba(140,170,220,0.20)'}} />
              <div style={{position: 'absolute', left: 0, top: r * 0.92, width: r * 2.6, height: r * 2.2, borderRadius: `${r * 1.3}px ${r * 1.3}px 0 0`, backgroundColor: row.c, boxShadow: 'inset 0 6px 0 rgba(140,170,220,0.13)'}} />
              {holdsParcel && (
                <div style={{position: 'absolute', left: r * 0.82, top: r * 0.42, width: r * 1.1, height: r * 0.85, backgroundColor: ORANGE, borderRadius: 3, opacity: 0.92}}>
                  <div style={{position: 'absolute', left: '50%', top: 0, width: 4, marginLeft: -2, height: '100%', backgroundColor: 'rgba(120,45,0,0.5)'}} />
                </div>
              )}
              {waves && (
                <div style={{position: 'absolute', left: r * 2.15, top: r * 0.5, width: 7 * row.s, height: r * 1.5, backgroundColor: row.c, borderRadius: 4, transform: `rotate(${armA}rad)`, transformOrigin: '50% 92%'}} />
              )}
            </div>
          );
        }),
      )}
    </>
  );
};

const StadiumBG: React.FC<{f: number}> = ({f}) => (
  <AbsoluteFill>
    <div style={{position: 'absolute', left: -160, top: -140, width: 2240, height: 1360, background: 'linear-gradient(180deg, #070B16 0%, #0A1220 55%, #0A0E17 100%)'}} />
    {/* stadium rim silhouette */}
    <div style={{position: 'absolute', left: -120, top: 30, width: 2160, height: 210, backgroundColor: '#0D1524', borderRadius: '0 0 50% 50% / 0 0 90px 90px', opacity: 0.9}} />
    <FlickerLight x={210} y={150} r={300} f={f} seed={11} intensity={0.5} />
    <FlickerLight x={1710} y={150} r={300} f={f} seed={23} intensity={0.5} />
    {/* light towers */}
    {[150, 1690].map((x, i) => (
      <div key={i} style={{position: 'absolute', left: x, top: 66, width: 120, height: 54, backgroundColor: '#131E33', border: `2.5px solid ${EDGE}`, borderRadius: 8, display: 'flex', justifyContent: 'space-around', alignItems: 'center', padding: '0 8px'}}>
        {[0, 1, 2].map((d) => (
          <div key={d} style={{width: 24, height: 24, borderRadius: '50%', backgroundColor: '#FFF3D6', boxShadow: '0 0 22px rgba(255,243,214,0.85)', opacity: 0.92}} />
        ))}
      </div>
    ))}
  </AbsoluteFill>
);

const ShotA: React.FC<{g: number}> = ({g}) => (
  <Camera25D
    keys={[
      {frame: 0, x: 30, y: 0, zoom: 1.04},
      {frame: 300, x: 16, y: -2, zoom: 1.09, ease: 'io'},
      {frame: 632, x: 8, y: -3, zoom: 1.12, ease: 'io'},
    ]}
  >
    <Plane depth={0.35}>
      <StadiumBG f={g} />
    </Plane>
    <Plane depth={0.65}>
      <StadiumSet f={g} />
    </Plane>
    <Plane depth={1}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080}}>
        <Crowd f={g} />
      </div>
    </Plane>
  </Camera25D>
);

// ============================ SHOT B — the chart ============================

const BOARD = {x: 250, y: 252, w: 1000, h: 700};
const ROW_H = 104;
const ROW_GAP = 16;
const ROW_Y0 = 330; // slot 0 top (board-local abs coords below use abs)
const slotY = (slot: number) => 386 + slot * (ROW_H + ROW_GAP); // absolute; board faces subtract BOARD.y

// row slot positions as functions of the frame — the 2023 race
const rowSlots = (f: number): Record<string, number> => {
  // slots are continuous: 0 = top row
  const passChat = EO(prog(f, RACE_F, RACE_F + 62)); // temu passes CHAT APP
  const passTok = EO(prog(f, PASS_F - 38, PASS_F + 34)); // temu passes TIKTOK
  return {
    temu: 2 - passChat - passTok,
    chat: 1 + passChat,
    tiktok: 0 + passTok,
    video: 3,
  };
};

const Chip: React.FC<{kind: string}> = ({kind}) => {
  if (kind === 'temu')
    return (
      <div style={{width: 64, height: 64, borderRadius: 14, backgroundColor: ORANGE, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 16px rgba(0,0,0,0.45)'}}>
        <span style={{fontFamily: 'Bebas Neue', fontSize: 24, color: '#FFFFFF', letterSpacing: 0.5}}>temu</span>
      </div>
    );
  if (kind === 'tiktok')
    return (
      <div style={{width: 64, height: 64, borderRadius: 14, backgroundColor: '#05070C', border: '2px solid #3A4356', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <span style={{fontSize: 36, color: '#FFFFFF', lineHeight: 1}}>♪</span>
      </div>
    );
  return (
    <div style={{width: 64, height: 64, borderRadius: 14, backgroundColor: '#22314C', border: '2px solid #2C425F', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <span style={{fontSize: 30, color: MUTED, lineHeight: 1}}>{kind === 'chat' ? '✦' : kind === 'music' ? '♪' : '▶'}</span>
    </div>
  );
};

const ROW_DEFS = [
  {id: 'tiktok', name: 'TIKTOK', sub: 'the app that eats the world’s spare hours'},
  {id: 'chat', name: 'CHAT APP', sub: 'everyone’s messages, in one place'},
  {id: 'temu', name: 'TEMU', sub: 'a shop selling two dollar phone cases'},
  {id: 'video', name: 'VIDEO APP', sub: 'endless clips, endless scroll'},
];

const ChartRow: React.FC<{f: number; id: string; name: string; sub: string}> = ({f, id, name, sub}) => {
  const slots = rowSlots(f);
  const slot = slots[id];
  const y = slotY(slot) - BOARD.y;
  const isTemu = id === 'temu';
  const knocked = id === 'tiktok' ? prog(f, KNOCK_F, KNOCK_F + 16) : 0;
  const tilt = id === 'tiktok' ? knocked * 7 : 0;
  const grey = id === 'tiktok' ? knocked * 0.55 : 0;
  const raceP = EO(prog(f, RACE_F, PASS_F + 34));
  const barW = isTemu ? 300 * raceP : 0;
  const crown = isTemu ? prog(f, PLAQUE_F, PLAQUE_F + 12) : 0;
  return (
    <div style={{position: 'absolute', left: 36, top: y, width: BOARD.w - 72, height: ROW_H, transform: `rotate(${tilt}deg)`, transformOrigin: '12% 50%', zIndex: isTemu ? 5 : Math.round(4 - slot)}}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: isTemu ? '#2A1A08' : '#101A2E',
          border: `${isTemu ? 3.5 : 2.5}px solid ${isTemu ? ORANGE : EDGE}`,
          borderRadius: 14,
          boxShadow: isTemu ? '0 16px 38px rgba(0,0,0,0.55), 0 0 26px rgba(251,119,1,0.25)' : '0 10px 26px rgba(0,0,0,0.45)',
          display: 'flex',
          alignItems: 'center',
          padding: '0 22px',
          gap: 18,
        }}
      >
        <span style={{fontFamily: 'Bebas Neue', fontSize: 40, color: isTemu ? GOLD_B : MUTED, width: 44, textAlign: 'center'}}>{Math.round(slot) + 1}</span>
        <div style={{filter: `grayscale(${grey})`, opacity: 1 - grey * 0.45}}>
          <Chip kind={id} />
        </div>
        <div style={{display: 'flex', flexDirection: 'column'}}>
          <span style={{fontFamily: 'Bebas Neue', fontSize: 33, letterSpacing: 2.5, color: isTemu ? '#FFFFFF' : TEXT}}>{name}</span>
          <span style={{fontFamily: 'Inter', fontWeight: 600, fontSize: 15.5, color: MUTED}}>{sub}</span>
        </div>
        {isTemu && (
          <div style={{marginLeft: 'auto', position: 'relative', width: 308, height: 26}}>
            <div style={{position: 'absolute', left: 0, top: 9, width: 300, height: 9, backgroundColor: 'rgba(251,119,1,0.22)', borderRadius: 5}} />
            {barW > 0 && (
              <>
                <div style={{position: 'absolute', left: 0, top: 9, width: barW, height: 9, background: `linear-gradient(90deg, ${ORANGE}, ${GOLD})`, borderRadius: 5}} />
                <div style={{position: 'absolute', left: barW - 11, top: 2, width: 22, height: 22, borderRadius: '50%', backgroundColor: GOLD_B, border: `3.5px solid ${INK}`, boxShadow: '0 0 14px rgba(255,217,122,0.8)'}} />
              </>
            )}
          </div>
        )}
      </div>
      {crown > 0 && (
        <div style={{position: 'absolute', left: 108, top: -30, fontSize: 34, opacity: crown, transform: `translateY(${lerp(-12, 0, EO(crown))}) rotate(-8deg)`, filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.5))'}}>♛</div>
      )}
    </div>
  );
};

const DownloadsBand: React.FC<{f: number}> = ({f}) => {
  const roll = EO(prog(f, DL_ROLL, DL_LAND - 6));
  const landed = prog(f, DL_LAND, DL_LAND + 6);
  const n = Math.round(250 * roll);
  return (
    <div style={{position: 'absolute', left: 36, top: 642, width: BOARD.w - 72, display: 'flex', alignItems: 'baseline', gap: 18}}>
      <span style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 16, letterSpacing: 2.5, color: MUTED}}>DOWNLOADS BY END OF 2023</span>
      <span style={{fontFamily: 'Bebas Neue', fontSize: 46, letterSpacing: 2, color: landed > 0 ? GOLD_B : TEXT, textShadow: landed > 0 ? '0 0 16px rgba(245,185,63,0.55)' : 'none'}}>{n} MILLION{roll >= 1 ? '+' : ''}</span>
      <span style={{fontFamily: 'Inter', fontWeight: 700, fontSize: 13, letterSpacing: 2, color: MUTED, border: `1.5px solid ${EDGE}`, borderRadius: 5, padding: '2px 8px'}}>REPORTED</span>
    </div>
  );
};

const BoardFront: React.FC<{f: number}> = ({f}) => {
  const plaque = prog(f, PLAQUE_F, PLAQUE_F + 12);
  return (
    <div style={{position: 'absolute', inset: 0, backgroundColor: '#0D1524', border: `3.5px solid ${EDGE}`, borderRadius: 20, overflow: 'hidden', boxShadow: '0 30px 70px rgba(0,0,0,0.6)'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 76, backgroundColor: '#131E33', display: 'flex', alignItems: 'center', padding: '0 30px', gap: 16}}>
        <span style={{fontFamily: 'Bebas Neue', fontSize: 32, letterSpacing: 4, color: TEXT}}>US APP STORE</span>
        <span style={{fontFamily: 'Bebas Neue', fontSize: 32, letterSpacing: 4, color: GOLD_B}}>· 2023</span>
        {/* the +45% stamp, carried over from the stadium screen */}
        <div style={{marginLeft: 'auto', transform: 'rotate(-6deg)', border: `3px solid ${GOLD_B}`, borderRadius: 8, padding: '3px 12px 1px'}}>
          <span style={{fontFamily: 'Bebas Neue', fontSize: 22, color: GOLD_B}}>DOWNLOADS +45%</span>
        </div>
      </div>
      {plaque > 0 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 88, display: 'flex', justifyContent: 'center', opacity: plaque}}>
          <div style={{transform: `scale(${lerp(1.5, 1, EO(plaque))})`, background: `linear-gradient(90deg, #8A5E10, ${GOLD}, #8A5E10)`, borderRadius: 9, padding: '6px 26px 4px', boxShadow: '0 10px 26px rgba(0,0,0,0.5)'}}>
            <span style={{fontFamily: 'Bebas Neue', fontSize: 29, letterSpacing: 3, color: INK}}>♛ #1 · MOST DOWNLOADED APP IN AMERICA</span>
          </div>
        </div>
      )}
      {ROW_DEFS.map((r) => (
        <ChartRow key={r.id} f={f} id={r.id} name={r.name} sub={r.sub} />
      ))}
      <DownloadsBand f={f} />
    </div>
  );
};

const BoardBack: React.FC<{f: number}> = ({f}) => {
  const lit = prog(f, FLIP_END, FLIP_END + 14);
  const rows = [
    {id: 'temu', name: 'TEMU', sub: 'the two dollar shop, worldwide'},
    {id: 'video', name: 'VIDEO APP', sub: 'endless clips, endless scroll'},
    {id: 'chat', name: 'CHAT APP', sub: 'everyone’s messages, in one place'},
    {id: 'music', name: 'MUSIC APP', sub: 'every song, on tap'},
  ];
  return (
    <div style={{position: 'absolute', inset: 0, backgroundColor: '#0D1524', border: `3.5px solid ${EDGE}`, borderRadius: 20, overflow: 'hidden', boxShadow: '0 30px 70px rgba(0,0,0,0.6)'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 76, backgroundColor: '#131E33', display: 'flex', alignItems: 'center', padding: '0 30px', gap: 16}}>
        <span style={{fontFamily: 'Bebas Neue', fontSize: 32, letterSpacing: 4, color: TEXT}}>SHOPPING APPS · WORLDWIDE</span>
        <span style={{fontFamily: 'Bebas Neue', fontSize: 32, letterSpacing: 4, color: GOLD_B}}>· 2024</span>
      </div>
      {lit > 0 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 88, display: 'flex', justifyContent: 'center', opacity: lit}}>
          <div style={{transform: `scale(${lerp(1.5, 1, EO(lit))})`, background: `linear-gradient(90deg, #8A5E10, ${GOLD}, #8A5E10)`, borderRadius: 9, padding: '6px 26px 4px', boxShadow: '0 10px 26px rgba(0,0,0,0.5)'}}>
            <span style={{fontFamily: 'Bebas Neue', fontSize: 29, letterSpacing: 3, color: INK}}>♛ #1 SHOPPING APP ON EARTH</span>
          </div>
        </div>
      )}
      {rows.map((r, i) => {
        const isTemu = r.id === 'temu';
        return (
          <div key={r.id} style={{position: 'absolute', left: 36, top: slotY(i) - BOARD.y, width: BOARD.w - 72, height: ROW_H}}>
            <div style={{position: 'absolute', inset: 0, backgroundColor: isTemu ? '#2A1A08' : '#101A2E', border: `${isTemu ? 3.5 : 2.5}px solid ${isTemu ? ORANGE : EDGE}`, borderRadius: 14, display: 'flex', alignItems: 'center', padding: '0 22px', gap: 18, boxShadow: '0 10px 26px rgba(0,0,0,0.45)'}}>
              <span style={{fontFamily: 'Bebas Neue', fontSize: 40, color: isTemu ? GOLD_B : MUTED, width: 44, textAlign: 'center'}}>{i + 1}</span>
              <Chip kind={r.id} />
              <div style={{display: 'flex', flexDirection: 'column'}}>
                <span style={{fontFamily: 'Bebas Neue', fontSize: 33, letterSpacing: 2.5, color: isTemu ? '#FFFFFF' : TEXT}}>{r.name}</span>
                <span style={{fontFamily: 'Inter', fontWeight: 600, fontSize: 15.5, color: MUTED}}>{r.sub}</span>
              </div>
              {isTemu && <span style={{marginLeft: 'auto', fontSize: 32, transform: 'rotate(-8deg)'}}>♛</span>}
            </div>
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 36, top: 642, width: BOARD.w - 72, display: 'flex', alignItems: 'baseline', gap: 18}}>
        <span style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 16, letterSpacing: 2.5, color: MUTED}}>DOWNLOAD CHARTS LED IN</span>
        <span style={{fontFamily: 'Bebas Neue', fontSize: 46, letterSpacing: 2, color: GOLD_B}}>15 MARKETS</span>
      </div>
    </div>
  );
};

const ChartBoard: React.FC<{f: number}> = ({f}) => {
  const flip = EIO(prog(f, FLIP_F, FLIP_END));
  const ang = flip * 180;
  return (
    <div style={{position: 'absolute', left: BOARD.x, top: BOARD.y, width: BOARD.w, height: BOARD.h, perspective: 2400}}>
      <div style={{position: 'absolute', inset: 0, transform: `rotateY(${ang}deg)`, transformStyle: 'preserve-3d'}}>
        <div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden'}}>
          <BoardFront f={f} />
        </div>
        <div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: 'rotateY(180deg)'}}>
          <BoardBack f={f} />
        </div>
      </div>
      {/* stand legs */}
      <div style={{position: 'absolute', left: 130, top: BOARD.h - 4, width: 24, height: 108, backgroundColor: '#1A2438'}} />
      <div style={{position: 'absolute', left: BOARD.w - 154, top: BOARD.h - 4, width: 24, height: 108, backgroundColor: '#1A2438'}} />
    </div>
  );
};

const Billboard: React.FC<{f: number}> = ({f}) => {
  const awake = prog(f, GMV_ROLL, GMV_ROLL + 16);
  const roll = EO(prog(f, GMV_ROLL + 4, GMV_LAND - 4));
  const landed = prog(f, GMV_LAND, GMV_LAND + 8);
  const n = (70.8 * roll).toFixed(1);
  return (
    <div style={{position: 'absolute', left: 250, top: 128, width: 1420, height: 108, backgroundColor: '#0D1524', border: `3px solid ${EDGE}`, borderRadius: 14, display: 'flex', alignItems: 'center', padding: '0 34px', gap: 26, opacity: 0.45 + 0.55 * awake, boxShadow: awake > 0 ? `0 0 ${44 * awake}px rgba(245,185,63,0.20)` : 'none'}}>
      <div style={{display: 'flex', flexDirection: 'column'}}>
        <span style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 15, letterSpacing: 3, color: MUTED}}>GOODS SOLD IN 2024</span>
        <span style={{fontFamily: 'Inter', fontWeight: 700, fontSize: 12.5, letterSpacing: 2, color: MUTED}}>TEMU · GROSS MERCHANDISE VOLUME</span>
      </div>
      <span style={{marginLeft: 'auto', fontFamily: 'Bebas Neue', fontSize: 64, letterSpacing: 2, color: landed > 0 ? GOLD_B : TEXT, textShadow: landed > 0 ? '0 0 20px rgba(245,185,63,0.6)' : 'none'}}>
        {roll >= 1 ? '~$70 BILLION' : `$${n} BILLION`}
      </span>
      {landed > 0 && (
        <span style={{fontFamily: 'Inter', fontWeight: 700, fontSize: 13, letterSpacing: 2, color: INK, backgroundColor: GOLD, borderRadius: 5, padding: '4px 10px', opacity: landed}}>ANALYSTS’ ESTIMATE</span>
      )}
    </div>
  );
};

// the shopper beside the board — pointing at the climb, startled by
// "Think about that.", pleased by the repeat, pointing up at the money
const BoardShopper: React.FC<{f: number}> = ({f}) => {
  const track: TrackSegment[] = [
    {start: 602, end: 1650, pose: () => turnPose(-0.45), blendIn: 0, blendOut: 0},
    {start: RACE_F - 10, end: PASS_F + 60, pose: () => pointPose(0.95, true), blendIn: 8, blendOut: 12},
    {start: THINK_F, end: 1140, pose: () => reactPose('surprised', 0.9), blendIn: 5, blendOut: 12},
    {start: 1140, end: FLIP_END + 60, pose: () => reactPose('pleased', 0.8), blendIn: 10, blendOut: 10},
    {start: GMV_ROLL, end: 1590, pose: () => pointPose(0.8, true), blendIn: 8, blendOut: 12},
    {start: 1590, end: 1650, pose: () => reactPose('pleased', 0.7), blendIn: 10, blendOut: 0},
  ];
  return (
    <div style={{position: 'absolute', left: 1330, top: 1010 - 560}}>
      <CharacterRig spec={CAST.shopper} pose={evalTrack(track, f, 7)} height={560} flip />
    </div>
  );
};

const ChartSet: React.FC<{f: number}> = ({f}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080}}>
    {/* floor */}
    <div style={{position: 'absolute', left: -140, top: 1004, width: 2200, height: 190, backgroundColor: '#101623'}} />
    <div style={{position: 'absolute', left: -140, top: 1004, width: 2200, height: 5, backgroundColor: 'rgba(140,170,220,0.14)'}} />
    <Billboard f={f} />
    <ChartBoard f={f} />
    <BoardShopper f={f} />
  </div>
);

const ChartBG: React.FC<{f: number}> = ({f}) => (
  <AbsoluteFill>
    <div style={{position: 'absolute', left: -160, top: -140, width: 2240, height: 1360, background: 'linear-gradient(180deg, #080C15 0%, #0B1220 60%, #0A0E17 100%)'}} />
    <FlickerLight x={420} y={300} r={430} f={f} seed={31} intensity={0.22} />
    <FlickerLight x={1560} y={240} r={380} f={f} seed={47} intensity={0.18} />
  </AbsoluteFill>
);

const ShotB: React.FC<{g: number}> = ({g}) => (
  <Camera25D
    keys={[
      {frame: 602, x: 14, y: 0, zoom: 1.03},
      {frame: 1000, x: 2, y: -2, zoom: 1.07, ease: 'io'},
      {frame: 1300, x: 0, y: -2, zoom: 1.07, ease: 'io'},
      {frame: 1650, x: -4, y: -10, zoom: 1.08, ease: 'io'},
    ]}
  >
    <Plane depth={0.35}>
      <ChartBG f={g} />
    </Plane>
    <Plane depth={1}>
      <ChartSet f={g} />
    </Plane>
  </Camera25D>
);

// ============================ captions ============================
// Phrase windows from the measured phrase map (slice-relative seconds).

type Cap = {from: number; to: number; segs: Array<[string, boolean]>};
const CAPS: Cap[] = [
  {from: 0.0, to: 1.3, segs: [['Then came ', false], ['the noise', true], ['.', false]]},
  {from: 1.52, to: 5.21, segs: [['February 2023 — Temu was ', false], ['five months old', true], [',', false]]},
  {from: 5.21, to: 8.35, segs: [['and it bought ', false], ['the Super Bowl', true], ['.', false]]},
  {from: 8.71, to: 10.75, segs: [['Twice', true], [' in one game.', false]]},
  {from: 10.9, to: 14.45, segs: [['Fourteen million dollars', true], [' to sing four words at America:', false]]},
  {from: 14.45, to: 17.2, segs: [['shop like a billionaire', true], ['.', false]]},
  {from: 17.69, to: 21.5, segs: [['Downloads jumped ', false], ['forty-five percent', true], [' overnight.', false]]},
  {from: 21.68, to: 24.79, segs: [['Within fifteen months it had been downloaded', false]]},
  {from: 24.79, to: 28.2, segs: [['more than ', false], ['two hundred and fifty million times', true], ['.', false]]},
  {from: 28.48, to: 32.15, segs: [['By the end of that year, Temu was ', false], ['the most downloaded app in America', true], ['.', false]]},
  {from: 32.49, to: 34.65, segs: [['Think about that.', false]]},
  {from: 34.93, to: 38.24, segs: [['It had ', false], ['knocked TikTok off the top', true], [' of Apple’s chart —', false]]},
  {from: 38.24, to: 42.9, segs: [['the app that eats the world’s spare hours, beaten by a shop selling ', false], ['two dollar phone cases', true], ['.', false]]},
  {from: 43.36, to: 47.55, segs: [['In twenty twenty-four, it did it again — ', false], ['the most downloaded shopping app on Earth', true], ['.', false]]},
  {from: 48.15, to: 54.55, segs: [['Analysts estimate it sold ', false], ['seventy billion dollars', true], [' of goods that year.', false]]},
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

export const TEMU_S8_FRAMES = 1650;

export const TemuScene8: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const shots: ShotDef[] = [
    {from: 0, to: 632, fadeIn: 0, fadeOut: 30, render: (_local, g) => <ShotA g={g} />},
    {from: 602, to: 1650, fadeIn: 30, fadeOut: 0, render: (_local, g) => <ShotB g={g} />},
  ];
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <ShotList shots={shots} />
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,0.42) 100%)', pointerEvents: 'none'}} />
      <Captions t={t} />
    </AbsoluteFill>
  );
};
