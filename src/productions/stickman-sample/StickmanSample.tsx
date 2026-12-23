import React from 'react';
import {
  AbsoluteFill,
  Sequence,
  Img,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  Easing,
  spring,
} from 'remotion';
import {Caption, B, R} from '../../components/Caption';
import {clamp01, easeOutCubic, fmtInt} from '../../components/lib';
import {Stickman, StickPose, StickExpr} from './Stickman';

// THE GREAT EMU WAR — stickman-history SAMPLE (StickOrbit format study).
// Painterly stills + slow Ken Burns, ONE code-drawn stickman composited over
// them with light parallax, sentence captions in the film-level overlay.
// Audio is NOT in this composition: silent render -> mix-sfx (VO + SFX, no music).
// Scene windows are the measured VO beat windows (0.35 s gaps between beats).

const FPS = 30;
export const SAMPLE_SECONDS = 83;

type SceneCfg = {
  img: string;
  from: number; // seconds
  to: number;
  kb: {s0: number; s1: number; x0: number; x1: number; y0: number; y1: number};
  stick: {left: number; bottom: number; height: number; pose: StickPose; expr: StickExpr; flip?: boolean};
};

const SCENES: SceneCfg[] = [
  {
    img: 'scene1.webp', from: 0, to: 5.95,
    kb: {s0: 1.07, s1: 1.16, x0: -16, x1: 12, y0: 0, y1: -8},
    stick: {left: 1330, bottom: 64, height: 400, pose: 'point', expr: {eyes: 'wide', mouth: 'o'}},
  },
  {
    img: 'scene2.webp', from: 5.95, to: 16.74,
    kb: {s0: 1.14, s1: 1.08, x0: 20, x1: -22, y0: -6, y1: 0},
    stick: {left: 300, bottom: 58, height: 430, pose: 'walk', expr: {eyes: 'dots', mouth: 'flat'}},
  },
  {
    img: 'scene3.webp', from: 16.74, to: 25.97,
    kb: {s0: 1.07, s1: 1.15, x0: -12, x1: 14, y0: 0, y1: -6},
    stick: {left: 430, bottom: 60, height: 430, pose: 'march', expr: {eyes: 'worried', mouth: 'wavy'}},
  },
  {
    img: 'scene4.webp', from: 25.97, to: 35.72,
    kb: {s0: 1.15, s1: 1.08, x0: 14, x1: -12, y0: -4, y1: 2},
    stick: {left: 1360, bottom: 62, height: 420, pose: 'salute', expr: {eyes: 'dots', mouth: 'smile'}},
  },
  {
    img: 'scene5.webp', from: 35.72, to: 47.35,
    kb: {s0: 1.07, s1: 1.16, x0: -18, x1: 10, y0: 0, y1: -8},
    stick: {left: 850, bottom: 60, height: 440, pose: 'shrug', expr: {eyes: 'worried', mouth: 'wavy'}},
  },
  {
    img: 'scene6.webp', from: 47.35, to: 59.42,
    kb: {s0: 1.13, s1: 1.08, x0: 10, x1: -14, y0: -4, y1: 0},
    stick: {left: 1470, bottom: 56, height: 400, pose: 'facepalm', expr: {eyes: 'worried', mouth: 'wavy'}},
  },
  {
    img: 'scene7.webp', from: 59.42, to: 71.97,
    kb: {s0: 1.07, s1: 1.15, x0: -14, x1: 12, y0: 0, y1: -6},
    stick: {left: 320, bottom: 60, height: 440, pose: 'proud', expr: {eyes: 'happy', mouth: 'grin'}},
  },
  {
    img: 'scene8.webp', from: 71.97, to: SAMPLE_SECONDS,
    kb: {s0: 1.14, s1: 1.08, x0: 16, x1: -10, y0: -6, y1: 0},
    stick: {left: 300, bottom: 58, height: 420, pose: 'wave', expr: {eyes: 'dots', mouth: 'smile'}},
  },
];

// Warm dust motes drifting over the still — the micro-motion layer that keeps
// a near-still frame alive (deterministic: pure functions of the frame).
const Motes: React.FC = () => {
  const frame = useCurrentFrame();
  const motes = Array.from({length: 16}, (_, i) => {
    const seed = (i * 137.5) % 1;
    const x0 = ((i * 389) % 1920) + Math.sin((frame + i * 40) / 90 + i) * 22;
    const y = 1080 - (((frame * (0.55 + seed * 0.7) + i * 173) % 1180) - 60);
    const size = 3 + ((i * 7) % 5);
    return (
      <div
        key={i}
        style={{
          position: 'absolute',
          left: x0,
          top: y,
          width: size,
          height: size,
          borderRadius: '50%',
          background: 'rgba(255,236,190,0.55)',
          opacity: 0.16 + seed * 0.14,
        }}
      />
    );
  });
  return <AbsoluteFill style={{pointerEvents: 'none'}}>{motes}</AbsoluteFill>;
};

const SceneView: React.FC<{cfg: SceneCfg}> = ({cfg}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const durFrames = (cfg.to - cfg.from) * fps;
  const p = clamp01(frame / durFrames);
  const e = Easing.inOut(Easing.sin)(p);
  const scale = cfg.kb.s0 + (cfg.kb.s1 - cfg.kb.s0) * e;
  const tx = cfg.kb.x0 + (cfg.kb.x1 - cfg.kb.x0) * e;
  const ty = cfg.kb.y0 + (cfg.kb.y1 - cfg.kb.y0) * e;
  // parallax: the stickman drifts at a fraction of the camera move
  const stickTx = -tx * 0.45;
  const fadeIn = interpolate(frame, [0, 7], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  return (
    <AbsoluteFill style={{backgroundColor: '#1a120a', opacity: cfg.from === 0 ? 1 : fadeIn}}>
      <Img
        src={staticFile(`stickman/${cfg.img}`)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: `scale(${scale}) translate(${tx}px, ${ty}px)`,
        }}
      />
      {/* gentle warm vignette */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 58%, rgba(24,12,2,0.32) 100%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: cfg.stick.left,
          bottom: cfg.stick.bottom,
          transform: `translateX(${stickTx}px)`,
        }}
      >
        <Stickman pose={cfg.stick.pose} expr={cfg.stick.expr} height={cfg.stick.height} flip={cfg.stick.flip} />
      </div>
      <Motes />
    </AbsoluteFill>
  );
};

// Small dark plate used for data chips — pops in at a global second.
const Chip: React.FC<{
  atSec: number;
  untilSec: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({atSec, untilSec, style, children}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  if (t < atSec - 0.05 || t > untilSec) return null;
  const s = spring({frame: frame - atSec * fps, fps, config: {damping: 15, stiffness: 190, mass: 0.9}});
  const out = interpolate(t, [untilSec - 0.3, untilSec], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <div
      style={{
        position: 'absolute',
        background: 'rgba(18,12,6,0.85)',
        border: '2px solid rgba(245,197,24,0.6)',
        borderRadius: 16,
        padding: '16px 28px',
        fontFamily: 'Inter, sans-serif',
        fontWeight: 800,
        fontSize: 40,
        color: '#F5EFE0',
        letterSpacing: 0.5,
        transform: `scale(${0.7 + 0.3 * s})`,
        opacity: Math.min(s * 1.6, 1) * out,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

const EmuCounter: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const start = 18.3 * fps;
  const p = clamp01((frame - start) / (1.1 * fps));
  const v = Math.round(20000 * easeOutCubic(p));
  return <span>{fmtInt(v)} EMUS</span>;
};

const HookText: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const lineIn = (at: number) => {
    const s = spring({frame: frame - at * fps, fps, config: {damping: 16, stiffness: 170, mass: 1}});
    return {opacity: Math.min(1, s * 1.8), transform: `translateY(${(1 - s) * 34}px)`};
  };
  // "...AND LOST." lands like a stamp at 4.75 s, on the VO's last two words
  const stampP = interpolate(t, [4.75, 5.05], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const stampScale = 2.3 - 1.3 * Easing.out(Easing.exp)(stampP);
  const fadeAll = interpolate(t, [5.7, 5.95], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  if (t > 5.95) return null;
  return (
    <div
      style={{
        position: 'absolute',
        top: 74,
        left: 0,
        right: 0,
        textAlign: 'center',
        opacity: fadeAll,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          display: 'inline-block',
          background: 'rgba(14,9,4,0.62)',
          borderRadius: 22,
          padding: '26px 46px 30px',
        }}
      >
        <div
          style={{
            fontFamily: 'Bebas Neue, sans-serif',
            fontSize: 52,
            letterSpacing: 8,
            color: '#F5C518',
            ...lineIn(0.25),
          }}
        >
          DID YOU KNOW?
        </div>
        <div
          style={{
            fontFamily: 'Bebas Neue, sans-serif',
            fontSize: 104,
            lineHeight: 1.02,
            color: '#FFFDF4',
            ...lineIn(0.55),
          }}
        >
          AUSTRALIA DECLARED WAR
        </div>
        <div
          style={{
            fontFamily: 'Bebas Neue, sans-serif',
            fontSize: 104,
            lineHeight: 1.02,
            color: '#FFFDF4',
            ...lineIn(1.15),
          }}
        >
          ON 20,000 BIRDS
        </div>
        {stampP > 0 && (
          <div
            style={{
              fontFamily: 'Bebas Neue, sans-serif',
              fontSize: 118,
              lineHeight: 1.05,
              color: '#ff5b63',
              opacity: stampP,
              transform: `scale(${stampScale}) rotate(-2.5deg)`,
            }}
          >
            …AND LOST.
          </div>
        )}
      </div>
    </div>
  );
};

const QuestionCard: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const at = 77.6;
  const t = frame / fps;
  if (t < at) return null;
  const s = spring({frame: frame - at * fps, fps, config: {damping: 14, stiffness: 160, mass: 1}});
  return (
    <div
      style={{
        position: 'absolute',
        top: 250,
        left: 0,
        right: 0,
        textAlign: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          display: 'inline-block',
          background: 'rgba(13,9,4,0.88)',
          border: '3px solid rgba(245,197,24,0.75)',
          borderRadius: 26,
          padding: '42px 64px 46px',
          transform: `scale(${0.75 + 0.25 * s})`,
          opacity: Math.min(1, s * 1.7),
        }}
      >
        <div style={{fontFamily: 'Bebas Neue, sans-serif', fontSize: 100, lineHeight: 1.04, color: '#FFFDF4'}}>
          WHICH ANIMAL COULD
        </div>
        <div style={{fontFamily: 'Bebas Neue, sans-serif', fontSize: 100, lineHeight: 1.04, color: '#F5C518'}}>
          DEFEAT AN ARMY?
        </div>
        <div
          style={{
            fontFamily: 'Inter, sans-serif',
            fontWeight: 700,
            fontSize: 36,
            color: '#F5EFE0',
            marginTop: 18,
          }}
        >
          Tell us in the comments below!
        </div>
      </div>
    </div>
  );
};

export const StickmanSample: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: '#1a120a'}}>
      {SCENES.map((cfg, i) => (
        <Sequence key={i} from={Math.round(cfg.from * FPS)} durationInFrames={Math.round((cfg.to - cfg.from) * FPS)}>
          <SceneView cfg={cfg} />
        </Sequence>
      ))}

      {/* ---- film-level overlay (never camera-moved) ---- */}
      <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 60}}>
        <HookText />
        <QuestionCard />
        <Chip atSec={6.15} untilSec={16.5} style={{top: 56, left: 56, fontSize: 36}}>
          1932 · WESTERN AUSTRALIA
        </Chip>
        <Chip atSec={18.25} untilSec={25.7} style={{top: 56, right: 56, color: '#F5C518'}}>
          <EmuCounter />
        </Chip>
        <Chip atSec={30.2} untilSec={35.5} style={{top: 56, left: 56, fontSize: 36}}>
          2 LEWIS GUNS · 10,000 ROUNDS
        </Chip>
        <Chip atSec={68.2} untilSec={71.8} style={{top: 56, left: 560, fontSize: 38}}>
          FINAL SCORE — EMUS <span style={{color: '#F5C518'}}>20,000</span> · ARMY <span style={{color: '#ff5b63'}}>0</span>
        </Chip>

        {/* captions — sentence windows measured from the VO (char-proportional) */}
        <Caption startSec={0.0} endSec={5.6} bottom={54} fontSize={37} style={{left: 300, right: 300}}>
          Did you know <B>Australia</B> once declared war on <B>twenty thousand birds</B>... and <R>lost?</R>
        </Caption>
        <Caption startSec={5.95} endSec={7.97} bottom={54} fontSize={37} style={{left: 300, right: 300}}>
          The year is <B>nineteen thirty-two</B>.
        </Caption>
        <Caption startSec={7.97} endSec={16.39} bottom={54} fontSize={37} style={{left: 300, right: 300}}>
          In <B>Western Australia</B>, soldiers who had survived the Great War were given dry, stubborn
          farmland near Campion, and told to grow wheat.
        </Caption>
        <Caption startSec={16.74} endSec={18.11} bottom={54} fontSize={37} style={{left: 300, right: 300}}>
          Then the <R>enemy</R> arrived.
        </Caption>
        <Caption startSec={18.11} endSec={25.62} bottom={54} fontSize={37} style={{left: 300, right: 300}}>
          <B>Twenty thousand emus</B>, marching in after their breeding season, trampling the wheat flat
          and smashing holes through the fences.
        </Caption>
        <Caption startSec={25.97} endSec={29.64} bottom={54} fontSize={37} style={{left: 300, right: 300}}>
          The farmers demanded help, so the government sent the <B>army</B>.
        </Caption>
        <Caption startSec={29.64} endSec={35.37} bottom={54} fontSize={37} style={{left: 300, right: 300}}>
          Major Meredith, two soldiers, two <B>Lewis machine guns</B>, and <B>ten thousand rounds</B> of
          ammunition.
        </Caption>
        <Caption startSec={35.72} endSec={36.82} bottom={54} fontSize={37} style={{left: 300, right: 300}}>
          It sounded easy.
        </Caption>
        <Caption startSec={36.82} endSec={39.23} bottom={54} fontSize={37} style={{left: 300, right: 300}}>
          But the emus <R>refused</R> to fight fair.
        </Caption>
        <Caption startSec={39.23} endSec={47.0} bottom={54} fontSize={37} style={{left: 300, right: 300}}>
          The moment the guns opened fire, the flocks split into tiny groups and sprinted away at{' '}
          <B>fifty kilometres an hour</B>.
        </Caption>
        <Caption startSec={47.35} endSec={54.44} bottom={54} fontSize={37} style={{left: 300, right: 300}}>
          At one ambush, a thousand emus wandered into range... and the machine gun <R>jammed</R> after a
          dozen shots.
        </Caption>
        <Caption startSec={54.44} endSec={57.81} bottom={54} fontSize={37} style={{left: 300, right: 300}}>
          A gun was mounted on a truck to chase them down.
        </Caption>
        <Caption startSec={57.81} endSec={59.07} bottom={54} fontSize={37} style={{left: 300, right: 300}}>
          The truck <R>crashed</R>.
        </Caption>
        <Caption startSec={59.42} endSec={65.97} bottom={54} fontSize={37} style={{left: 300, right: 300}}>
          Meredith himself admitted the birds could face machine guns with the{' '}
          <B>invulnerability of tanks</B>.
        </Caption>
        <Caption startSec={65.97} endSec={68.13} bottom={54} fontSize={37} style={{left: 300, right: 300}}>
          In December, the army <R>withdrew</R>.
        </Caption>
        <Caption startSec={68.13} endSec={71.62} bottom={54} fontSize={37} style={{left: 300, right: 300}}>
          Final score: <B>twenty thousand emus</B>, still standing.
        </Caption>
        <Caption startSec={71.97} endSec={76.95} bottom={54} fontSize={37} style={{left: 300, right: 300}}>
          The farmers finally solved it the simple way: not with guns, but with a <B>fence</B>.
        </Caption>
        <Caption startSec={76.95} endSec={80.84} bottom={54} fontSize={37} style={{left: 300, right: 300}}>
          So tell me... which animal do <B>you</B> think could defeat an army?
        </Caption>
        <Caption startSec={80.84} endSec={81.73} bottom={54} fontSize={37} style={{left: 300, right: 300}}>
          <B>Comment below!</B>
        </Caption>
      </div>
    </AbsoluteFill>
  );
};
