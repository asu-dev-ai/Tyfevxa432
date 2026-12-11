import React from 'react';
import {
  AbsoluteFill,
  Img,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  spring,
} from 'remotion';
import '../../fonts';
import {Caption, B} from '../../components/Caption';
import {EASE, lerp, Dots, Motes, Orb, Sweep} from '../../components/lib';

// AMBANI — DEMO CLIP, HOOK H1. 20.0 s, 1920x1080, 30 fps (600f) or 60 fps (1200f).
// RONAN VERSION — re-timed to the MEASURED speech onsets in
// vo_hook_ronan.mp3 (voice avocado_v2:ronan, silencedetect -40dB):
//   0.00-2.48  biggest streaming audience in India
//   2.97-4.63  The Indian Premier League.
//   5.05-6.63  Disney's entire library.
//   6.96-8.69  The cheapest mobile data on Earth.
//   9.32-10.63 By every measure,
//   10.97-14.56 Mukesh Ambani should have won the streaming war years ago.
// (App card lands 0.99 s = same relative position of "biggest" as 1.16 s was
// in the default-voice VO: 1.16/2.92 x 2.48. No word-level pause exists in
// sentence 1 to pin it more exactly.)
// VO track: vo_hook_ronan.mp3 trimmed at 14.90 s (mid-pause; speech ends
// 14.56 s, next sentence starts 15.22 s), padded to 20.00 s.
// House style: dark navy dotted bg, gold + red accents, card panels, chapter
// pill, bottom captions with gold key words (YPP 2027 + FTX reference Shorts).
// All art is generated original illustrated recreations, shown ONLY inside
// animated cards (rise/slide + scale-settle, camera push/parallax) — never
// flat static stills.

const DURATION_SEC = 20;
// FPS/TOTAL are derived per-composition from useVideoConfig(), so the same
// component renders at 30 fps (600 frames) and 60 fps (1200 frames).
// All timings are in seconds; each component defines F(sec) = frames at its fps.

const BG = '#070B14';
const PANEL = '#0E1626';
const GOLD = '#F5C518';
const GOLD_DIM = 'rgba(245,197,24,0.55)';
const CARD_BORDER = 'rgba(126,156,205,0.38)';
const TEXT = '#F5EFE0';
const MUTED = '#9DB0CC';

/** Crown mark — inline SVG (never a unicode glyph; bundled fonts may render it blank). */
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
  /** seconds at which the card LANDS (SFX thud is keyed to this frame) */
  landSec: number;
  x: number;
  y: number;
  w: number;
  h: number;
  img: string;
  label: string;
  labelTop?: boolean;
  objectPosition?: string;
  goldBorder?: boolean;
  /** extra inner-image scale push, e.g. the portrait hero push 10.27-20s */
  imgScale?: (frame: number) => number;
};

/**
 * Card entrance (doctrine hybrid): interpolate + expo-out approach over 0.5 s
 * so the landing frame is exact by construction, then a spring settle/squash
 * afterwards. Gated — invisible before the approach starts.
 */
const Card: React.FC<CardProps> = ({
  landSec,
  x,
  y,
  w,
  h,
  img,
  label,
  labelTop,
  objectPosition = 'center center',
  goldBorder,
  imgScale,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const F = (sec: number) => Math.round(sec * fps);
  const landFrame = F(landSec);
  const startFrame = landFrame - Math.round(0.5 * fps); // 0.5 s approach
  if (frame < startFrame) return null;

  const approach = lerp(frame, [startFrame, landFrame], [0, 1], EASE.expoOut);
  const rise = lerp(frame, [startFrame, landFrame], [96, 0], EASE.expoOut);
  const scaleIn = lerp(frame, [startFrame, landFrame], [0.93, 1], EASE.expoOut);
  // spring settle after landing: small overshoot that decays to 1
  const settle =
    frame >= landFrame
      ? spring({frame: frame - landFrame, fps, config: {damping: 11, mass: 0.6}})
      : 0;
  const bounce = frame >= landFrame ? (settle - 1) * 0.018 : 0;
  const scale = scaleIn + bounce;
  const opacity = approach;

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
        transform: `translateY(${rise}px) scale(${scale})`,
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
      {/* bottom shade so the label plate always reads */}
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

/** Data chip: rises at 9.32 s ("By every measure,"), lands docked on the portrait. */
const DataChip: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const F = (sec: number) => Math.round(sec * fps);
  const landFrame = F(9.82);
  const startFrame = F(9.32);
  if (frame < startFrame) return null;
  const approach = lerp(frame, [startFrame, landFrame], [0, 1], EASE.expoOut);
  const rise = lerp(frame, [startFrame, landFrame], [44, 0], EASE.expoOut);
  return (
    <div
      style={{
        position: 'absolute',
        left: 670,
        top: 750,
        width: 580,
        borderRadius: 16,
        background: 'rgba(7,11,20,0.92)',
        border: `2px solid ${GOLD_DIM}`,
        boxShadow: '0 18px 44px rgba(0,0,0,0.6)',
        padding: '12px 20px 10px',
        textAlign: 'center',
        opacity: approach,
        transform: `translateY(${rise}px)`,
      }}
    >
      <div
        style={{
          fontFamily: "'Bebas Neue', sans-serif",
          fontSize: 46,
          lineHeight: 1,
          letterSpacing: 1.5,
          color: GOLD,
        }}
      >
        300,000,000 SUBSCRIBERS
      </div>
      <div
        style={{
          fontFamily: 'Inter, sans-serif',
          fontSize: 15,
          fontWeight: 700,
          letterSpacing: 1.6,
          color: MUTED,
          marginTop: 6,
          whiteSpace: 'nowrap',
        }}
      >
        JIOSTAR — END OF IPL 2025 · COMPANY-REPORTED
      </div>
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

export const AmbaniDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const F = (sec: number) => Math.round(sec * fps);
  const TOTAL = Math.round(DURATION_SEC * fps);

  // ---- continuous camera: slow push-in + lateral drift, eased, never still ----
  // Camera wrapper is inset:0 so children use true frame coords; the skyline
  // backdrop carries its own -60 oversize so the push-in never shows a seam.
  const camScale = lerp(frame, [0, TOTAL - 1], [1.0, 1.04], EASE.sineInOut);
  const camX = lerp(frame, [0, TOTAL - 1], [0, -8], EASE.sineInOut);
  const camY = lerp(frame, [0, TOTAL - 1], [0, -4], EASE.sineInOut);

  // skyline fade/push at open
  const skyOpacity = lerp(frame, [0, F(0.8)], [0, 1], EASE.sineOut);
  const skyScale = lerp(frame, [0, TOTAL - 1], [1.12, 1.18], EASE.sineInOut);

  // chapter pill fades in at ~0.3 s
  const pillOpacity = lerp(frame, [F(0.3), F(0.7)], [0, 1], EASE.sineOut);
  const pillY = lerp(frame, [F(0.3), F(0.7)], [-10, 0], EASE.sineOut);

  // portrait hero push 9.32-20 s (inner image scale, separate owner from card entrance)
  const portraitPush = (f: number) =>
    lerp(f, [F(9.32), TOTAL - 1], [1.0, 1.08], EASE.sineInOut);

  // gentle fade to black in the last 0.5 s
  const blackOut = lerp(frame, [F(19.5), TOTAL - 1], [0, 1], EASE.sineIn);

  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      {/* ================= camera layer: skyline + cards + atmosphere ================= */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translate(${camX}px, ${camY}px) scale(${camScale})`,
        }}
      >
        {/* skyline environment — oversized so the push-in never shows an edge seam */}
        <div
          style={{
            position: 'absolute',
            inset: -60,
            opacity: skyOpacity,
            transform: `scale(${skyScale})`,
          }}
        >
          <Img
            src={staticFile('ambani/skyline.webp')}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center 62%',
              display: 'block',
            }}
          />
        </div>
        {/* darkening gradients for legibility */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(to bottom, rgba(7,11,20,0.62) 0%, rgba(7,11,20,0.18) 26%, rgba(7,11,20,0.30) 62%, rgba(7,11,20,0.78) 100%)',
          }}
        />
        <Dots />
        <Orb
          size={520}
          color="rgba(245,197,24,0.16)"
          style={{left: 620, top: 90}}
          drift={{x: 60, y: 30, durSec: 20}}
          opacity={0.5}
        />
        <Orb
          size={420}
          color="rgba(38,90,180,0.22)"
          style={{right: -40, top: 420}}
          drift={{x: -50, y: -24, durSec: 20}}
          opacity={0.5}
        />

        {/* portrait — centre hero, rises as the hook opens (lands 0.5 s) */}
        <Card
          landSec={0.5}
          x={770}
          y={170}
          w={380}
          h={640}
          img="ambani/portrait.webp"
          label="MUKESH AMBANI"
          labelTop
          objectPosition="60% 12%"
          goldBorder
          imgScale={portraitPush}
        />

        {/* IPL trophy — left, lands 2.97 s on "The Indian Premier League." */}
        <Card
          landSec={2.97}
          x={70}
          y={170}
          w={550}
          h={330}
          img="ambani/trophy.webp"
          label="THE INDIAN PREMIER LEAGUE"
          objectPosition="center 42%"
        />

        {/* Disney library — right, lands 5.05 s on "Disney's entire library." */}
        <Card
          landSec={5.05}
          x={1300}
          y={170}
          w={550}
          h={330}
          img="ambani/library.webp"
          label="DISNEY'S LIBRARY"
          objectPosition="center 45%"
        />

        {/* JioHotstar app — lower left, lands 0.99 s on "biggest streaming audience" */}
        <Card
          landSec={0.99}
          x={70}
          y={530}
          w={550}
          h={280}
          img="ambani/app.webp"
          label="JIOHOTSTAR"
          objectPosition="center 42%"
        />

        {/* Jio data tower — lower right, lands 6.96 s on "The cheapest mobile data" */}
        <Card
          landSec={6.96}
          x={1300}
          y={530}
          w={550}
          h={280}
          img="ambani/tower.webp"
          label="JIO · CHEAPEST DATA"
          objectPosition="center 40%"
        />

        {/* subscriber data chip — rises 10.27 s */}
        <DataChip />

        <Motes motes={MOTES} dx={30} dy={-120} durSec={3.2} color="rgba(245,197,24,0.55)" />
        <Sweep passes={[2, 9, 15]} durSec={1.4} zIndex={5} />
      </div>

      {/* ================= overlay: top bar, pill, captions (never camera-moved) ================= */}
      <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 60}}>
        {/* top bar */}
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

        {/* chapter pill */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 92,
            transform: `translateX(-50%) translateY(${pillY}px)`,
            opacity: pillOpacity,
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

        {/* captions — one plate per unit, plate + words fade as ONE unit */}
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

      {/* resolve fade to black, last 0.5 s */}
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

export const AMBANI_DEMO_FRAMES = 600; // 30 fps
export const AMBANI_DEMO_FRAMES_60 = 1200; // 60 fps
