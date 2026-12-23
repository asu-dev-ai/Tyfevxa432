import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {
  Caption,
  B,
  R,
  ChapterCard,
  ChartLine,
  Counter,
  Dots,
  KineticType,
  Leak,
  Motes,
  Orb,
  Stamp,
  Sweep,
  SheenPass,
  cameraDriftTransform,
} from './motion';

// ============================================================================
// PRESET GALLERY — the picker. Open this composition in Remotion Studio to
// see every named motion preset applied live, with the sound preset it
// pairs with noted under each swatch. The TEST SCENE panel at the bottom is
// the proof scene: it applies counterCount + chartDraw + captionCrossfade
// together, by import from ./motion — the way a new production will.
//
// Sound presets are not audible here (a gallery frame has no mix); they are
// indexed in the SOUND panel and applied at mix time from presets/sound.ts.
// ============================================================================

const BG = '#0B0F19';
const INK = '#F5EFE0';
const MUTED = '#9AA3B5';
const CARD = '#111A2C';
const LINE = '#2A3852';
const GOLD = '#F5C518';

const MOTES = [
  {size: 5, top: 140, left: 220},
  {size: 4, top: 300, left: 1620},
  {size: 6, top: 820, left: 340},
  {size: 4, top: 700, left: 1500},
  {size: 5, top: 480, left: 900},
  {size: 3, top: 200, left: 1150},
];

const Panel: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  pair?: string;
  children: React.ReactNode;
}> = ({x, y, w, h, label, pair, children}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      width: w,
      height: h,
      backgroundColor: CARD,
      border: `1px solid ${LINE}`,
      borderRadius: 18,
      overflow: 'hidden',
    }}
  >
    <div
      style={{
        position: 'absolute',
        top: 14,
        left: 18,
        fontFamily: 'Inter, sans-serif',
        fontSize: 19,
        fontWeight: 700,
        letterSpacing: 2,
        color: MUTED,
        zIndex: 8,
      }}
    >
      {label}
    </div>
    {children}
    {pair ? (
      <div
        style={{
          position: 'absolute',
          bottom: 12,
          left: 18,
          fontFamily: 'Inter, sans-serif',
          fontSize: 18,
          color: GOLD,
          opacity: 0.9,
          zIndex: 8,
        }}
      >
        {pair}
      </div>
    ) : null}
  </div>
);

const Chip: React.FC<{children: React.ReactNode}> = ({children}) => (
  <span
    style={{
      display: 'inline-block',
      fontFamily: 'Inter, sans-serif',
      fontSize: 19,
      color: INK,
      backgroundColor: 'rgba(245,239,224,0.07)',
      border: `1px solid ${LINE}`,
      borderRadius: 999,
      padding: '5px 13px',
      margin: '0 8px 10px 0',
    }}
  >
    {children}
  </span>
);

export const PresetGallery: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{backgroundColor: BG, overflow: 'hidden'}}>
      {/* atmosphere presets, live over the whole gallery */}
      <Dots />
      <Orb
        size={900}
        color="rgba(229,9,20,0.5)"
        drift={{x: 60, y: 30, durSec: 26}}
        style={{top: -320, left: -260}}
        opacity={0.16}
      />
      <Orb
        size={760}
        color="rgba(38,84,180,0.55)"
        drift={{x: -50, y: -36, durSec: 31}}
        style={{bottom: -300, right: -220}}
        opacity={0.15}
      />
      <Motes motes={MOTES} durSec={3.4} />
      <Leak peak={0.28} />
      <Sweep passes={[1.0, 5.5]} />
      <SheenPass durationInFrames={300} peakAlpha={0.04} />

      {/* header */}
      <div
        style={{
          position: 'absolute',
          top: 40,
          left: 60,
          fontFamily: '"Bebas Neue", sans-serif',
          fontSize: 62,
          letterSpacing: 4,
          color: INK,
        }}
      >
        PRESET <span style={{color: GOLD}}>GALLERY</span>
      </div>
      <div
        style={{
          position: 'absolute',
          top: 52,
          right: 60,
          textAlign: 'right',
          fontFamily: 'Inter, sans-serif',
          fontSize: 21,
          color: MUTED,
          lineHeight: 1.45,
        }}
      >
        Every named preset, applied by import.
        <br />
        Chapter-card demo plays at 7.7s.
      </div>

      {/* counterCount */}
      <Panel
        x={60}
        y={150}
        w={560}
        h={290}
        label="counterCount · COUNTER_COUNT"
        pair="sound pair: countUpV6"
      >
        <Counter
          to={3.79}
          decimals={2}
          prefix="$"
          suffix="B"
          fontSize={118}
          top={100}
          color={INK}
        />
      </Panel>

      {/* chartDraw */}
      <Panel
        x={660}
        y={150}
        w={560}
        h={290}
        label="chartDraw · CHART_DRAW"
        pair="sound pair: chartUpV6"
      >
        <ChartLine
          d="M 16 168 C 120 158, 210 118, 300 84 C 380 54, 450 30, 504 18"
          fillD="M 16 168 C 120 158, 210 118, 300 84 C 380 54, 450 30, 504 18 L 504 190 L 16 190 Z"
          width={520}
          height={190}
          drawStartSec={0.5}
          drawDurSec={3.2}
          dotPulse
          style={{position: 'absolute', top: 62, left: 20}}
        />
      </Panel>

      {/* kineticWords */}
      <Panel
        x={1260}
        y={150}
        w={600}
        h={290}
        label="kineticWords · KINETIC_WORDS"
        pair="finale line · float after landing"
      >
        <div
          style={{
            position: 'absolute',
            top: 104,
            left: 0,
            width: '100%',
            textAlign: 'center',
          }}
        >
          <KineticType
            words={[
              {text: 'EVERY'},
              {text: 'EMPIRE', color: GOLD},
              {text: 'FALLS', color: '#FF5B4A'},
            ]}
            startSec={0.5}
            fontSize={62}
            float={{startSec: 5.5}}
          />
        </div>
      </Panel>

      {/* stampImpact */}
      <Panel
        x={60}
        y={470}
        w={560}
        h={300}
        label="stampImpact · STAMP_IMPACT"
        pair="sound pair: stamp + error"
      >
        <Stamp
          text="REJECTED"
          fallStartFrame={140}
          landFrame={148}
          top={92}
          width={400}
          fontSize={72}
        />
      </Panel>

      {/* camera & exits index, with a live cameraDrift demo */}
      <Panel x={660} y={470} w={560} h={300} label="camera & exits · index">
        <div
          style={{
            position: 'absolute',
            top: 56,
            left: 18,
            right: 18,
            bottom: 48,
            border: `1px dashed ${LINE}`,
            borderRadius: 12,
            transform: cameraDriftTransform(frame, 300),
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 12,
              left: 14,
              fontFamily: 'Inter, sans-serif',
              fontSize: 18,
              color: MUTED,
            }}
          >
            this inner frame is drifting — cameraDrift
          </div>
        </div>
        <div style={{position: 'absolute', bottom: 10, left: 18, right: 10}}>
          <Chip>CAMERA_DRIFT</Chip>
          <Chip>CHAPTER_EXITS push·whip·shrink</Chip>
          <Chip>GTA_SHOT_CAMERAS</Chip>
        </div>
      </Panel>

      {/* sound index */}
      <Panel x={1260} y={470} w={600} h={300} label="sound · SFX presets">
        <div style={{position: 'absolute', top: 58, left: 18, right: 10}}>
          <Chip>countUpV6</Chip>
          <Chip>countDownV6</Chip>
          <Chip>chartUpV6</Chip>
          <Chip>chartDownV6</Chip>
          <Chip>trendUp / Down</Chip>
          <Chip>whoosh · whooshUp · sweepDown</Chip>
          <Chip>cardIn</Chip>
          <Chip>pop</Chip>
          <Chip>stamp</Chip>
          <Chip>error</Chip>
          <Chip>done</Chip>
          <Chip>notification</Chip>
          <Chip>sparkle</Chip>
          <Chip>tap · coin · phoneRing · ringtone · fireWhoosh</Chip>
        </div>
        <div
          style={{
            position: 'absolute',
            bottom: 12,
            left: 18,
            fontFamily: 'Inter, sans-serif',
            fontSize: 18,
            color: GOLD,
            opacity: 0.9,
          }}
        >
          ducking −6..−10 dB under VO · VO + SFX only — no music
        </div>
      </Panel>

      {/* TEST SCENE — presets combined, by import */}
      <Panel
        x={60}
        y={800}
        w={1800}
        h={230}
        label="TEST SCENE · counterCount + chartDraw + captionCrossfade"
      >
        <div
          style={{position: 'absolute', left: 0, top: 0, width: 620, height: '100%'}}
        >
          <Counter
            to={82.7}
            decimals={1}
            prefix="$"
            suffix="B"
            fontSize={88}
            top={58}
            startSec={0.8}
            durSec={2.6}
            color={INK}
          />
        </div>
        <ChartLine
          d="M 14 118 C 110 108, 190 76, 270 50 C 340 28, 410 16, 466 10"
          width={480}
          height={140}
          drawStartSec={0.9}
          drawDurSec={3.0}
          dotPulse
          style={{position: 'absolute', top: 44, right: 36}}
        />
        <Caption startSec={1.2} endSec={5.6} bottom={16} fontSize={26}>
          The counter <B>climbs</B> while the line draws on.
        </Caption>
        <Caption startSec={5.6} endSec={9.8} bottom={16} fontSize={26}>
          Captions crossfade — <R>no gap</R> at the join.
        </Caption>
      </Panel>

      {/* chapterCard demo — full-frame, at the end of the gallery */}
      <Sequence from={232} durationInFrames={68}>
        <ChapterCard
          number="07"
          kick="CHAPTER 07 · THE PICKER"
          title={[{text: 'PRESET'}, {text: 'CARD', accent: true}, {text: 'ENTRANCE'}]}
          era="WIPE VARIANT · CHAPTER_CARD"
          variant="wipe"
        />
      </Sequence>
    </AbsoluteFill>
  );
};
