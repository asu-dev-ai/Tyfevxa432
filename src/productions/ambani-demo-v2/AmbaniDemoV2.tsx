import React from 'react';
import {
  AbsoluteFill,
  Img,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  Sequence,
  spring,
} from 'remotion';
import '../../fonts';
import {Caption, B} from '../../components/Caption';
import {KineticType} from '../../components/KineticType';
import {Counter} from '../../components/Counter';
import {EASE, lerp, Dots, Motes, Orb, Sweep} from '../../components/lib';

// AMBANI — DEMO CLIP v2, HOOK H1. 20.0 s, 1920x1080, 60 fps (1200f).
// REBUILT after user rejection of v1 ("bekar", does not match references,
// SFX far too loud). See demo/GAP_ANALYSIS_V2.md for the measured gaps.
//
// What changed vs v1:
//  - FLAT dark dotted background — the photographic skyline backdrop is GONE.
//  - Kinetic headlines per VO segment (BIGGEST AUDIENCE / IPL / DISNEY'S
//    LIBRARY / CHEAPEST DATA / SHOULD HAVE WON), word-by-word spring.
//  - Real count-up: 0 -> 300,000,000 in a big data panel at 9.32 s.
//  - One stamp: "INDIA'S BIGGEST" slams at 1.6 s (from the VO line).
//  - Two beats with a crossfade cut at 9.32 s: THE GIANT -> THE NUMBER.
//  - Dense continuous motion everywhere (stronger camera push, per-card
//    bobbing, sweeps, orb drift, counter breathe + glow pulse in the tail).
//  - SFX rebuilt subtle (see audio_v2): 5 soft ticks only, no shimmer,
//    no thuds. VO + SFX only, no music.
//
// VO: SAME ronan Hook audio as v1 (vo_demo_ronan.wav, trimmed 20.00 s,
// speech ends 14.56 s). Do NOT regenerate. Measured onsets (silencedetect):
//   0.00-2.48  biggest streaming audience in India
//   2.97-4.63  The Indian Premier League.
//   5.05-6.63  Disney's entire library.
//   6.96-8.69  The cheapest mobile data on Earth.
//   9.32-10.63 By every measure,
//   10.97-14.56 Mukesh Ambani should have won the streaming war years ago.
// All timings in seconds. Inside a <Sequence>, useCurrentFrame() is LOCAL
// to that sequence — every component below takes LOCAL seconds.

const DURATION_SEC = 20;
const FPS = 60;
const TOTAL = DURATION_SEC * FPS; // 1200
const CUT_LOCAL_S1 = 559; // global frame where S1 starts fading (9.32 s)
const CUT_END = 577; // global frame where S1 is gone (9.62 s)

const BG = '#070B14';
const PANEL = '#0E1626';
const GOLD = '#F5C518';
const GOLD_DIM = 'rgba(245,197,24,0.55)';
const RED = '#FF5A5A';
const CARD_BORDER = 'rgba(126,156,205,0.38)';
const TEXT = '#F5EFE0';
const MUTED = '#9DB0CC';

/** Crown mark — inline SVG (never a unicode glyph). */
const Crown: React.FC<{size?: number}> = ({size = 34}) => (
  <svg
    width={size}
    height={size * 0.72}
    viewBox="0 0 40 29"
    style={{display: 'block', flexShrink: 0}}
  >
    <path
      d="M2 24 L5 8 L13 16 L20 4 L27 16 L35 8 L38 24 Z M4 26.5 h32 v2.5 H4 Z"
      fill={GOLD}
    />
    <circle cx="20" cy="2.5" r="1.8" fill={GOLD} />
    <circle cx="5" cy="6.5" r="1.8" fill={GOLD} />
    <circle cx="35" cy="6.5" r="1.8" fill={GOLD} />
  </svg>
);

type CardProps = {
  landSec: number; // LOCAL seconds
  exitSec?: number; // LOCAL seconds: start of 0.3 s slide-down exit
  x: number;
  y: number;
  w: number;
  h: number;
  img: string;
  label: string;
  labelTop?: boolean;
  objectPosition?: string;
  goldBorder?: boolean;
  bobPhase?: number; // seconds, staggers the idle bob
  bobAmp?: number;
  imgScale?: (frame: number) => number;
  zIndex?: number;
};

const Card: React.FC<CardProps> = ({
  landSec,
  exitSec,
  x,
  y,
  w,
  h,
  img,
  label,
  labelTop,
  objectPosition = 'center center',
  goldBorder,
  bobPhase = 0,
  bobAmp = 4,
  imgScale,
  zIndex,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const F = (sec: number) => Math.round(sec * fps);
  const landFrame = F(landSec);
  const startFrame = landFrame - Math.round(0.5 * fps);
  if (frame < startFrame) return null;

  const approach = lerp(frame, [startFrame, landFrame], [0, 1], EASE.expoOut);
  const rise = lerp(frame, [startFrame, landFrame], [96, 0], EASE.expoOut);
  const scaleIn = lerp(frame, [startFrame, landFrame], [0.93, 1], EASE.expoOut);
  const settle =
    frame >= landFrame
      ? spring({frame: frame - landFrame, fps, config: {damping: 11, mass: 0.6}})
      : 0;
  const bounce = frame >= landFrame ? (settle - 1) * 0.018 : 0;
  // idle bob after landing: gentle sine, staggered per card
  const bobY =
    frame >= landFrame
      ? Math.sin(((frame - landFrame) / fps + bobPhase) * ((2 * Math.PI) / 3.0)) * bobAmp
      : 0;
  // exit: slide down + fade over 0.3 s
  let exitOpacity = 1;
  let exitY = 0;
  if (exitSec !== undefined && frame >= F(exitSec)) {
    exitOpacity = lerp(frame, [F(exitSec), F(exitSec + 0.3)], [1, 0], EASE.sineIn);
    exitY = lerp(frame, [F(exitSec), F(exitSec + 0.3)], [0, 44], EASE.sineIn);
  }
  const scale = scaleIn + bounce;
  const opacity = approach * exitOpacity;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        borderRadius: 20,
        overflow: 'hidden',
        border: goldBorder ? `2px solid ${GOLD_DIM}` : `2px solid ${CARD_BORDER}`,
        boxShadow: '0 24px 60px rgba(0,0,0,0.55), 0 0 0 1px rgba(0,0,0,0.4)',
        background: PANEL,
        opacity,
        transform: `translateY(${rise + bobY + exitY}px) scale(${scale})`,
        zIndex,
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: imgScale ? `scale(${imgScale(frame)})` : undefined,
        }}
      >
        <Img
          src={staticFile(img)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition,
            display: 'block',
          }}
        />
      </div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 92,
          background:
            'linear-gradient(to top, rgba(4,7,14,0.85), rgba(4,7,14,0))',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 16,
          ...(labelTop ? {top: 16} : {bottom: 14}),
          background: 'rgba(5,8,15,0.86)',
          borderLeft: `3px solid ${GOLD}`,
          borderRadius: 8,
          padding: '9px 14px',
          fontFamily: 'Inter, sans-serif',
          fontSize: 21,
          fontWeight: 800,
          letterSpacing: 2.2,
          color: TEXT,
          whiteSpace: 'nowrap',
        }}
      >
        {label}
      </div>
    </div>
  );
};

/** Kinetic headline window: fades in fast, holds, fades out in last 0.25 s. */
const Headline: React.FC<{
  startSec: number;
  endSec: number;
  x: number;
  y: number;
  w: number;
  children: React.ReactNode;
}> = ({startSec, endSec, x, y, w, children}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const F = (sec: number) => Math.round(sec * fps);
  if (frame < F(startSec) || frame > F(endSec)) return null;
  const opIn = lerp(frame, [F(startSec), F(startSec + 0.15)], [0, 1], EASE.sineOut);
  const opOut = lerp(frame, [F(endSec - 0.25), F(endSec)], [1, 0], EASE.sineIn);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        opacity: opIn * opOut,
      }}
    >
      {children}
    </div>
  );
};

/** Rotated stamp: spring slam with overshoot, stays put. */
const Stamp: React.FC<{atSec: number; x: number; y: number; text: string}> = ({
  atSec,
  x,
  y,
  text,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const F = (sec: number) => Math.round(sec * fps);
  if (frame < F(atSec)) return null;
  const s = spring({
    frame: frame - F(atSec),
    fps,
    config: {damping: 9, stiffness: 220, mass: 0.9},
  });
  const scale = 1.7 - 0.7 * s; // overshoots to ~0.9, settles at 1.0
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `rotate(-8deg) scale(${scale})`,
        border: `3px solid ${GOLD}`,
        borderRadius: 10,
        background: 'rgba(20,14,4,0.72)',
        boxShadow: '0 10px 30px rgba(0,0,0,0.6)',
        padding: '10px 22px',
        fontFamily: 'Inter, sans-serif',
        fontSize: 30,
        fontWeight: 900,
        letterSpacing: 3,
        color: GOLD,
        whiteSpace: 'nowrap',
        zIndex: 20,
      }}
    >
      {text}
    </div>
  );
};

const MOTES = [
  {size: 5, top: 210, left: 130},
  {size: 4, top: 320, left: 660},
  {size: 6, top: 180, left: 1240},
  {size: 4, top: 420, left: 1780},
  {size: 5, top: 640, left: 90},
  {size: 3, top: 720, left: 700},
  {size: 5, top: 250, left: 900},
  {size: 4, top: 780, left: 1500},
  {size: 6, top: 560, left: 1180},
  {size: 3, top: 150, left: 420},
  {size: 4, top: 840, left: 340},
  {size: 5, top: 480, left: 1860},
  {size: 3, top: 700, left: 980},
  {size: 4, top: 340, left: 1560},
];

/** BEAT 1 — "THE GIANT" (local 0-9.63 s). Portrait + kinetic headlines +
 *  one subject card per segment, swapping in the same slot. */
const SceneGiant: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const F = (sec: number) => Math.round(sec * fps);
  const LOCAL_TOTAL = F(9.63);

  const camScale = lerp(frame, [0, LOCAL_TOTAL - 1], [1.0, 1.035], EASE.sineInOut);
  const camX = lerp(frame, [0, LOCAL_TOTAL - 1], [0, -10], EASE.sineInOut);
  const camY = lerp(frame, [0, LOCAL_TOTAL - 1], [0, -5], EASE.sineInOut);
  const fadeOut = lerp(frame, [CUT_LOCAL_S1, CUT_END], [1, 0], EASE.sineIn);
  const portraitPush = (f: number) =>
    lerp(f, [0, LOCAL_TOTAL - 1], [1.0, 1.07], EASE.sineInOut);

  return (
    <div style={{position: 'absolute', inset: 0, opacity: fadeOut}}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translate(${camX}px, ${camY}px) scale(${camScale})`,
        }}
      >
        <Dots />
        <Orb
          size={520}
          color="rgba(245,197,24,0.16)"
          style={{left: 620, top: 90}}
          drift={{x: 60, y: 30, durSec: 9.6}}
          opacity={0.5}
        />
        <Orb
          size={420}
          color="rgba(38,90,180,0.22)"
          style={{right: -40, top: 420}}
          drift={{x: -50, y: -24, durSec: 9.6}}
          opacity={0.5}
        />

        {/* portrait hero — right, rises at 0.5 s */}
        <Card
          landSec={0.5}
          x={1230}
          y={150}
          w={420}
          h={700}
          img="ambani/portrait.webp"
          label="MUKESH AMBANI"
          labelTop
          objectPosition="60% 12%"
          goldBorder
          bobPhase={0}
          imgScale={portraitPush}
        />

        {/* stamp from the VO line — slams at 1.6 s on the portrait's
            bottom-left corner (clear of the name plate and the pill) */}
        <Stamp atSec={1.6} x={1130} y={790} text="INDIA'S BIGGEST" />

        {/* kinetic headlines — one per VO segment, left zone.
            SINGLE-LINE only: two-line headlines at 150-170px ran into the
            card slot (y 480) and were clipped by the cards (QC v2). */}
        <Headline startSec={0.15} endSec={2.85} x={80} y={210} w={1100}>
          <KineticType
            words={[
              {text: 'BIGGEST', color: GOLD},
              {text: 'AUDIENCE'},
            ]}
            startSec={0.15}
            fontSize={140}
            letterSpacing={4}
          />
        </Headline>
        <Headline startSec={2.97} endSec={4.9} x={80} y={190} w={1100}>
          <KineticType
            words={[{text: 'IPL', color: GOLD}]}
            startSec={2.97}
            fontSize={200}
            letterSpacing={6}
          />
        </Headline>
        <Headline startSec={5.05} endSec={6.85} x={80} y={230} w={1100}>
          <KineticType
            words={[
              {text: "DISNEY'S"},
              {text: 'LIBRARY', color: GOLD},
            ]}
            startSec={5.05}
            fontSize={125}
            letterSpacing={3}
          />
        </Headline>
        <Headline startSec={6.96} endSec={9.3} x={80} y={230} w={1100}>
          <KineticType
            words={[
              {text: 'CHEAPEST', color: GOLD},
              {text: 'DATA'},
            ]}
            startSec={6.96}
            fontSize={140}
            letterSpacing={3}
          />
        </Headline>

        {/* one subject card per segment, same slot, swapping */}
        <Card
          landSec={0.99}
          exitSec={2.67}
          x={80}
          y={480}
          w={700}
          h={370}
          img="ambani/app.webp"
          label="JIOHOTSTAR"
          objectPosition="center 42%"
          bobPhase={0}
        />
        <Card
          landSec={2.97}
          exitSec={4.75}
          x={80}
          y={480}
          w={700}
          h={370}
          img="ambani/trophy.webp"
          label="THE INDIAN PREMIER LEAGUE"
          objectPosition="center 42%"
          bobPhase={0.7}
        />
        <Card
          landSec={5.05}
          exitSec={6.66}
          x={80}
          y={480}
          w={700}
          h={370}
          img="ambani/library.webp"
          label="DISNEY'S LIBRARY"
          objectPosition="center 45%"
          bobPhase={1.4}
        />
        <Card
          landSec={6.96}
          x={80}
          y={480}
          w={700}
          h={370}
          img="ambani/tower.webp"
          label="JIO · CHEAPEST DATA"
          objectPosition="center 40%"
          bobPhase={2.1}
        />

        <Motes motes={MOTES} dx={30} dy={-120} durSec={3.2} color="rgba(245,197,24,0.55)" />
        <Sweep passes={[2, 6]} durSec={1.4} zIndex={5} />
      </div>
    </div>
  );
};

/** BEAT 2 — "THE NUMBER" (local 0-10.68 s = global 9.32-20 s).
 *  Big count-up data panel + portrait + kinetic line, living tail. */
const SceneNumber: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const F = (sec: number) => Math.round(sec * fps);
  const LOCAL_TOTAL = F(10.68);

  const fadeIn = lerp(frame, [0, F(0.3)], [0, 1], EASE.sineOut);
  const camScale = lerp(frame, [0, LOCAL_TOTAL - 1], [1.0, 1.05], EASE.sineInOut);
  const camX = lerp(frame, [0, LOCAL_TOTAL - 1], [0, 8], EASE.sineInOut);
  const portraitPush = (f: number) =>
    lerp(f, [0, LOCAL_TOTAL - 1], [1.0, 1.1], EASE.sineInOut);

  // counter panel entrance + breathe after the count lands (~1.6 s)
  const panelOp = lerp(frame, [0, F(0.4)], [0, 1], EASE.sineOut);
  const panelY = lerp(frame, [0, F(0.4)], [36, 0], EASE.expoOut);
  const breathe =
    frame >= F(2.0)
      ? 1 + 0.02 * (0.5 - 0.5 * Math.cos(((frame - F(2.0)) / fps / 3.0) * 2 * Math.PI))
      : 1;
  // gold glow behind the panel pulses through the tail
  const glow =
    frame >= F(2.0)
      ? 0.22 + 0.2 * (0.5 - 0.5 * Math.cos(((frame - F(2.0)) / fps / 3.0) * 2 * Math.PI))
      : 0.22;

  // kinetic line "SHOULD HAVE WON": local 1.65-6.5 s (global 10.97-15.82 s)
  const lineOp =
    lerp(frame, [F(1.65), F(1.8)], [0, 1], EASE.sineOut) *
    lerp(frame, [F(5.9), F(6.5)], [1, 0], EASE.sineIn);

  return (
    <div style={{position: 'absolute', inset: 0, opacity: fadeIn}}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translate(${camX}px, 0px) scale(${camScale})`,
        }}
      >
        <Dots />
        <Orb
          size={560}
          color="rgba(245,197,24,0.18)"
          style={{left: 560, top: 260}}
          drift={{x: 70, y: -30, durSec: 10.7}}
          opacity={glow}
        />
        <Orb
          size={380}
          color="rgba(38,90,180,0.20)"
          style={{right: 60, top: 120}}
          drift={{x: -40, y: 30, durSec: 10.7}}
          opacity={0.5}
        />

        {/* portrait — left, smaller, keeps pushing */}
        <Card
          landSec={0}
          x={90}
          y={230}
          w={300}
          h={520}
          img="ambani/portrait.webp"
          label="MUKESH AMBANI"
          labelTop
          objectPosition="60% 12%"
          goldBorder
          bobPhase={0.4}
          imgScale={portraitPush}
        />

        {/* counter data panel — centre, counts 0 -> 300,000,000 */}
        <div
          style={{
            position: 'absolute',
            left: 520,
            top: 330,
            width: 880,
            borderRadius: 24,
            background: PANEL,
            border: `2px solid ${GOLD_DIM}`,
            boxShadow: '0 24px 60px rgba(0,0,0,0.6)',
            padding: '26px 36px 22px',
            textAlign: 'center',
            opacity: panelOp,
            transform: `translateY(${panelY}px) scale(${breathe})`,
          }}
        >
          <div
            style={{
              fontFamily: 'Inter, sans-serif',
              fontSize: 26,
              fontWeight: 800,
              letterSpacing: 4,
              color: MUTED,
            }}
          >
            JIOSTAR · SUBSCRIBERS
          </div>
          <div
            style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: 148,
              lineHeight: 1.05,
              letterSpacing: 1,
              color: GOLD,
              fontVariantNumeric: 'tabular-nums',
              marginTop: 6,
            }}
          >
            <Counter
              bare
              to={300000000}
              from={0}
              startSec={0}
              durSec={1.6}
              format={(v) => Math.round(v).toLocaleString('en-US')}
            />
          </div>
          <div
            style={{
              fontFamily: 'Inter, sans-serif',
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: 2,
              color: MUTED,
              marginTop: 4,
            }}
          >
            END OF IPL 2025 · COMPANY-REPORTED
          </div>
        </div>

        {/* JioHotstar app card — the app behind the number */}
        <Card
          landSec={0.3}
          x={1470}
          y={330}
          w={380}
          h={290}
          img="ambani/app.webp"
          label="JIOHOTSTAR"
          objectPosition="center 42%"
          bobPhase={1.1}
        />

        {/* kinetic line on "Mukesh Ambani should have won..." */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 700,
            width: '100%',
            textAlign: 'center',
            opacity: lineOp,
          }}
        >
          <KineticType
            words={[
              {text: 'SHOULD'},
              {text: 'HAVE'},
              {text: 'WON', color: GOLD},
            ]}
            startSec={1.65}
            staggerSec={0.16}
            fontSize={110}
            letterSpacing={5}
          />
        </div>

        <Motes motes={MOTES} dx={30} dy={-120} durSec={3.2} color="rgba(245,197,24,0.55)" />
        <Sweep passes={[6.2, 9.5]} durSec={1.4} zIndex={5} />
      </div>
    </div>
  );
};

export const AmbaniDemoV2: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const F = (sec: number) => Math.round(sec * fps);
  const TOTAL_FRAMES = Math.round(DURATION_SEC * fps);

  const blackOut = lerp(frame, [F(19.5), TOTAL_FRAMES - 1], [0, 1], EASE.sineIn);

  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      {/* crossfade cut at 9.32 s: S1 0-577, S2 559-1199 */}
      <Sequence from={0} durationInFrames={578} name="The Giant">
        <SceneGiant />
      </Sequence>
      <Sequence from={559} durationInFrames={641} name="The Number">
        <SceneNumber />
      </Sequence>

      {/* ================= overlay: top bar, pill, captions ================= */}
      <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 60}}>
        <div
          style={{
            position: 'absolute',
            left: 60,
            top: 30,
            display: 'flex',
            alignItems: 'center',
            gap: 14,
          }}
        >
          <Crown size={36} />
          <span
            style={{
              fontFamily: 'Inter, sans-serif',
              fontSize: 30,
              fontWeight: 800,
              letterSpacing: 3,
              color: TEXT,
            }}
          >
            ON TOP DOCUMENTARY
          </span>
        </div>
        <div
          style={{
            position: 'absolute',
            right: 60,
            top: 34,
            fontFamily: 'Inter, sans-serif',
            fontSize: 28,
            fontWeight: 800,
            letterSpacing: 4,
            color: MUTED,
          }}
        >
          AMBANI
        </div>

        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 92,
            transform: 'translateX(-50%)',
            border: `2px solid ${GOLD}`,
            borderRadius: 999,
            padding: '10px 28px',
            fontFamily: 'Inter, sans-serif',
            fontSize: 26,
            fontWeight: 800,
            letterSpacing: 3.5,
            color: TEXT,
            background: 'rgba(7,11,20,0.72)',
            whiteSpace: 'nowrap',
          }}
        >
          THE STREAMING WAR
        </div>

        <Caption startSec={0.0} endSec={2.48}>
          He owns the <B>biggest streaming audience</B> in India.
        </Caption>
        <Caption startSec={2.97} endSec={4.63}>
          The <B>Indian Premier League</B>.
        </Caption>
        <Caption startSec={5.05} endSec={6.63}>
          <B>Disney&apos;s entire library</B>.
        </Caption>
        <Caption startSec={6.96} endSec={8.69}>
          The <B>cheapest mobile data</B> on Earth.
        </Caption>
        <Caption startSec={9.32} endSec={10.63}>
          By every measure,
        </Caption>
        <Caption startSec={10.97} endSec={14.56}>
          <B>Mukesh Ambani</B> should have won the streaming war years ago.
        </Caption>
      </div>

      {blackOut > 0 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: '#000',
            opacity: blackOut,
            zIndex: 80,
            pointerEvents: 'none',
          }}
        />
      )}
    </AbsoluteFill>
  );
};

export const AMBANI_DEMO_V2_FRAMES = 1200; // 60 fps
