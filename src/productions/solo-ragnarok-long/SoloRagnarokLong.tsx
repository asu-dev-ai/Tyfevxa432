import React from 'react';
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {SCENES, TOTAL_FRAMES, type MotionKind, type SoloScene} from './scenes-data';

export {TOTAL_FRAMES};

// Data-driven long-form adaptation of the approved solo-ragnarok-v2 style.
// All scene content/timing comes from ./scenes-data.ts (generated from
// scenes.json + VO durations — see ~/workspace/solo_ragnarok_long/PIPELINE.md).
// Template varies per scene so a long video never looks copy-paste:
// zoom/pan direction, chip side, caption variant and corner glow all rotate
// with the scene index; overlays (system/counter/stamp) sit opposite the chip.
// Rules honoured: GLOBAL_RULES §5 captions (2-3 words, yellow keywords, white
// badge on the spoken word), §16/§24 layout (safe margins, nothing cut off,
// no dead space — full-screen panel + gradient + glow + particles every scene).
// Deterministic only: seeded index math, no Math.random/Date.now (sliced render).

const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
// Safe margins: no text/overlay ever crosses these (1920x1080).
const SAFE_X = 72;
const SAFE_TOP = 54;
const SAFE_BOTTOM = 52;

const KEYWORDS = new Set(
  [
    'shadow', 'monarch', 'monarchs', 'jin-woo', 'su-ho', 'power', 'gate', 'gates',
    'system', 'player', 'soldiers', 'arise', 'jung', 'level', 'taakat',
    'khatarnak', 'dushman', 'dungeon', 'hunter', 'hunters', 'boss', 'quest',
    'skill', 'skills', 'rank', 's-rank', 'awakened', 'mana', 'portal',
  ].map((w) => w.toLowerCase()),
);

const motionsOf = (scene: SoloScene): MotionKind[] =>
  Array.isArray(scene.motion) ? scene.motion : [scene.motion];
const has = (scene: SoloScene, kind: MotionKind): boolean =>
  motionsOf(scene).includes(kind);

/** Index of the scene whose [startFrame, endFrame) contains `frame`. */
const sceneIndexAt = (frame: number): number => {
  let idx = 0;
  for (let i = 0; i < SCENES.length; i++) {
    if (frame >= SCENES[i].startFrame) idx = i;
  }
  return idx;
};

const SpeedLines: React.FC<{scene: SoloScene; index: number}> = ({scene, index}) => {
  const f = useCurrentFrame();
  const local = f - scene.startFrame;
  const lines = Array.from({length: 46}, (_, k) => {
    const ang = (k / 46) * Math.PI * 2 + ((k * 37 + index * 13) % 10) / 40;
    const r0 = 480 + ((k * 131 + f * 26) % 300);
    const len = 150 + ((k * 71) % 210);
    return (
      <line
        key={k}
        x1={960 + Math.cos(ang) * r0}
        y1={500 + Math.sin(ang) * r0 * 0.6}
        x2={960 + Math.cos(ang) * (r0 + len)}
        y2={500 + Math.sin(ang) * (r0 + len) * 0.6}
        stroke={scene.color}
        strokeWidth={k % 5 === 0 ? 5 : 2.5}
        opacity={0.12 + 0.42 * Math.abs(Math.sin((f + k * 17) / 8))}
      />
    );
  });
  return (
    <svg
      width={1920}
      height={1080}
      style={{
        position: 'absolute',
        inset: 0,
        opacity: interpolate(local, [0, 18, 150], [0, 0.9, 0.5], clamp),
      }}
    >
      {lines}
    </svg>
  );
};

const Particles: React.FC<{scene: SoloScene; index: number; dense: boolean}> = ({
  scene,
  index,
  dense,
}) => {
  const f = useCurrentFrame();
  const count = dense ? 36 : 14; // sparse baseline keeps every scene alive
  return (
    <AbsoluteFill>
      {Array.from({length: count}, (_, k) => {
        const x = ((k * 173 + index * 97) % 1920) + Math.sin((f + k * 40) / 36) * 34;
        const y = 1080 - (((k * 211 + index * 61) + f * (1.4 + (k % 5) * 0.35)) % 1180);
        const r = 2 + (k % 4);
        return (
          <div
            key={k}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: r * 2,
              height: r * 2,
              borderRadius: '50%',
              background: scene.color,
              opacity: 0.3 + 0.6 * Math.abs(Math.sin((f + k * 23) / 24)),
              boxShadow: `0 0 ${r * 7}px ${scene.color}`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Chip side alternates per scene; overlays take the opposite side. */
const chipOnLeft = (index: number): boolean => index % 2 === 0;

const SceneView: React.FC<{scene: SoloScene; index: number}> = ({scene, index}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const local = f - scene.startFrame;
  const dur = Math.max(1, scene.endFrame - scene.startFrame);
  const p = Math.max(0, Math.min(1, local / dur));
  const fadeIn =
    index === 0
      ? interpolate(local, [0, 14], [0, 1], clamp)
      : interpolate(local, [-6, 10], [0, 1], clamp);
  // Zoom/pan direction alternates: even scenes push in L->R, odd pull out R->L.
  const zoom = index % 2 === 0 ? 1.06 + p * 0.16 : 1.22 - p * 0.16;
  const panX = (p - 0.5) * (index % 2 === 0 ? -64 : 64);
  const panY = (p - 0.5) * (index % 3 === 0 ? 26 : -26);
  const shake = has(scene, 'shake')
    ? interpolate(local, [0, 7, 34], [0, 13, 0], clamp)
    : 0;
  const flash = has(scene, 'flash')
    ? interpolate(local, [0, 3, 14], [0.75, 0.4, 0], clamp)
    : 0;
  const chip = spring({frame: local - 8, fps, config: {damping: 13, stiffness: 160}});
  const left = chipOnLeft(index);
  // Corner glow rotates so consecutive scenes never share the same template.
  const glowPos = ['0% 0%', '100% 0%', '100% 100%', '0% 100%'][index % 4];

  return (
    <AbsoluteFill style={{opacity: fadeIn, overflow: 'hidden', background: '#050208'}}>
      {/* v2 template: blurred backdrop + FULL panel contained (portrait manhwa
          panels never cropped/cut), slow push-in on the panel itself. */}
      <Img
        src={staticFile(`solo-ragnarok-long-v2/${scene.image}`)}
        style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: scene.pos, filter: 'blur(46px) brightness(0.55) saturate(1.25)', transform: 'scale(1.25)'}}
      />
      <div style={{position: 'absolute', inset: 0, display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
        <Img
          src={staticFile(`solo-ragnarok-long-v2/${scene.image}`)}
          style={{
            height: '100%',
            maxWidth: '72%',
            objectFit: 'contain',
            transform: `scale(${0.97 + p * 0.06}) translate(${panX * 0.35 + Math.sin(local * 2.4) * shake}px, ${panY * 0.35 + Math.cos(local * 3.1) * shake * 0.7}px)`,
            boxShadow: `0 0 90px rgba(0,0,0,0.85), 0 0 46px ${scene.color}66`,
          }}
        />
      </div>
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(0,0,0,0.42), transparent 30%, transparent 58%, rgba(0,0,0,0.72))',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          boxShadow: `inset 0 0 180px ${scene.color}55`,
          background: `radial-gradient(circle at ${glowPos}, ${scene.color}33, transparent 55%)`,
        }}
      />
      {has(scene, 'speedlines') && <SpeedLines scene={scene} index={index} />}
      <Particles scene={scene} index={index} dense={has(scene, 'particles')} />
      <div
        style={{
          position: 'absolute',
          top: SAFE_TOP,
          ...(left ? {left: SAFE_X} : {right: SAFE_X}),
          maxWidth: 780,
          opacity: chip,
          transform: `translateX(${(1 - chip) * (left ? -70 : 70)}px)`,
          background: 'rgba(0,0,0,0.72)',
          border: `3px solid ${scene.color}`,
          borderRadius: 16,
          padding: '13px 28px',
          boxShadow: `0 0 34px ${scene.color}66`,
        }}
      >
        <span
          style={{
            fontFamily: 'Arial, sans-serif',
            fontSize: 31,
            letterSpacing: 3,
            color: '#fff',
            fontWeight: 800,
            lineHeight: 1.25,
          }}
        >
          {scene.label}
        </span>
      </div>
      {flash > 0 && <AbsoluteFill style={{background: '#fff3cf', opacity: flash}} />}
    </AbsoluteFill>
  );
};

/** Shared overlay frame: opposite side from the chip, inside safe margins. */
const overlayStyle = (index: number): React.CSSProperties => ({
  position: 'absolute',
  top: SAFE_TOP + 96, // below chip height even when sides ever coincide
  ...(chipOnLeft(index) ? {right: SAFE_X} : {left: SAFE_X}),
  maxWidth: 640,
});

const SystemWindow: React.FC<{scene: SoloScene; index: number}> = ({scene, index}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const local = f - scene.startFrame;
  const dur = scene.endFrame - scene.startFrame;
  const s = spring({frame: local - 18, fps, config: {damping: 12, stiffness: 170}});
  const out = interpolate(local, [dur - 26, dur - 4], [1, 0], clamp);
  const bar = interpolate(local, [30, Math.max(60, dur - 40)], [4, 100], clamp);
  return (
    <div
      style={{
        ...overlayStyle(index),
        opacity: s * out,
        transform: `scale(${0.65 + s * 0.35})`,
        transformOrigin: chipOnLeft(index) ? 'top right' : 'top left',
      }}
    >
      <div
        style={{
          width: 520,
          maxWidth: '100%',
          boxSizing: 'border-box',
          background: 'rgba(16,10,2,0.88)',
          border: '4px solid #ffc428',
          borderRadius: 22,
          padding: '24px 36px',
          boxShadow: '0 0 64px rgba(255,196,40,0.8)',
        }}
      >
        <div
          style={{
            fontFamily: 'Arial, sans-serif',
            fontSize: 27,
            letterSpacing: 6,
            color: '#ffd34d',
            fontWeight: 700,
          }}
        >
          SYSTEM
        </div>
        <div
          style={{
            fontFamily: 'Arial Black, Arial, sans-serif',
            fontSize: 52,
            color: '#fff',
            fontWeight: 900,
            marginTop: 4,
            lineHeight: 1.12,
          }}
        >
          {scene.overlayText ?? scene.label}
        </div>
        <div
          style={{
            height: 14,
            background: 'rgba(255,255,255,0.18)',
            borderRadius: 7,
            marginTop: 18,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${bar}%`,
              background: 'linear-gradient(90deg,#ff9d00,#ffd34d)',
            }}
          />
        </div>
      </div>
    </div>
  );
};

const LevelCounter: React.FC<{scene: SoloScene; index: number}> = ({scene, index}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const local = f - scene.startFrame;
  const dur = scene.endFrame - scene.startFrame;
  const s = spring({frame: local - 18, fps, config: {damping: 12, stiffness: 170}});
  const out = interpolate(local, [dur - 26, dur - 4], [1, 0], clamp);
  const from = scene.counterFrom ?? 1;
  const to = scene.counterTo ?? 25;
  // Brisk roll (GLOBAL_RULES counting rules): done well before scene end.
  const rollEnd = Math.min(dur - 40, 18 + Math.max(60, Math.abs(to - from) * 5));
  const lvl = Math.round(interpolate(local, [24, Math.max(48, rollEnd)], [from, to], clamp));
  return (
    <div
      style={{
        ...overlayStyle(index),
        opacity: s * out,
        transform: `scale(${0.65 + s * 0.35})`,
        transformOrigin: chipOnLeft(index) ? 'top right' : 'top left',
        background: 'rgba(2,20,14,0.88)',
        border: `4px solid ${scene.color}`,
        borderRadius: 22,
        padding: '20px 44px',
        boxShadow: `0 0 54px ${scene.color}b3`,
        textAlign: 'center',
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          fontFamily: 'Arial, sans-serif',
          fontSize: 26,
          letterSpacing: 6,
          color: scene.color,
          fontWeight: 700,
        }}
      >
        LEVEL
      </div>
      <div
        style={{
          fontFamily: 'Arial Black, Arial, sans-serif',
          fontSize: 84,
          color: '#fff',
          fontWeight: 900,
          lineHeight: 1.05,
          minWidth: 150,
        }}
      >
        {lvl}
      </div>
    </div>
  );
};

const Stamp: React.FC<{scene: SoloScene; index: number}> = ({scene, index}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const local = f - scene.startFrame;
  const dur = scene.endFrame - scene.startFrame;
  const s = spring({frame: local - 30, fps, config: {damping: 11, stiffness: 140}});
  const out = interpolate(local, [dur - 22, dur - 2], [1, 0], clamp);
  return (
    <div
      style={{
        ...overlayStyle(index),
        opacity: s * out,
        transform: `scale(${0.65 + s * 0.35}) rotate(${chipOnLeft(index) ? 2 : -2}deg)`,
        transformOrigin: chipOnLeft(index) ? 'top right' : 'top left',
        background: '#c8102e',
        color: '#fff',
        fontFamily: 'Arial Black, Arial, sans-serif',
        fontWeight: 900,
        fontSize: 46,
        lineHeight: 1.15,
        textAlign: 'center',
        padding: '16px 36px',
        borderRadius: 18,
        border: '5px solid #fff',
        boxShadow: '0 14px 44px rgba(0,0,0,0.65)',
        boxSizing: 'border-box',
      }}
    >
      {scene.stampText ?? scene.overlayText ?? scene.label}
    </div>
  );
};

const Captions: React.FC<{scene: SoloScene; index: number}> = ({scene, index}) => {
  const f = useCurrentFrame();
  const words = scene.line.split(/\s+/).filter(Boolean);
  if (words.length === 0) return null;
  const start = scene.startFrame + 9;
  const dur = Math.max(60, scene.endFrame - start - 14);
  const per = dur / words.length;
  const idx = Math.min(
    words.length - 1,
    Math.max(0, Math.floor((f - start) / per)),
  );
  // Caption variant rotates: 0 = 3-word badges centred, 1 = 2-word badges
  // centred in a dark pill, 2 = 3-word badges with scene-colour underline.
  const variant = index % 3;
  const groupSize = variant === 1 ? 2 : 3;
  const gs = Math.floor(idx / groupSize) * groupSize;
  const group = words.slice(gs, gs + groupSize);
  const a = start + gs * per;
  const pop = interpolate(f, [a, a + 6], [0.85, 1], clamp);
  const extra = new Set((scene.keywords ?? []).map((w) => w.toLowerCase()));
  const chars = group.join(' ').length;
  const fontSize = chars > 26 ? 44 : chars > 20 ? 52 : 60;

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'flex-end',
        alignItems: 'center',
        paddingBottom: SAFE_BOTTOM,
        paddingLeft: SAFE_X,
        paddingRight: SAFE_X,
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          display: 'flex',
          gap: 14,
          flexWrap: 'wrap',
          justifyContent: 'center',
          maxWidth: 1920 - SAFE_X * 2,
          transform: `scale(${pop})`,
          ...(variant === 1
            ? {
                background: 'rgba(0,0,0,0.55)',
                border: `2px solid ${scene.color}88`,
                borderRadius: 26,
                padding: '12px 18px',
              }
            : variant === 2
              ? {borderBottom: `6px solid ${scene.color}`, paddingBottom: 12}
              : {}),
        }}
      >
        {group.map((w, j) => {
          const active = gs + j === idx;
          const clean = w.replace(/[,.?!:;"]/g, '').toLowerCase();
          const key = KEYWORDS.has(clean) || extra.has(clean);
          return (
            <span
              key={j}
              style={{
                fontFamily: 'Arial Black, Arial, sans-serif',
                fontWeight: 900,
                fontSize,
                lineHeight: 1.15,
                padding: '7px 24px',
                borderRadius: variant === 1 ? 12 : 17,
                color: active ? (key ? '#b97a00' : '#111') : key ? '#ffd34d' : '#fff',
                background: active ? 'rgba(255,255,255,0.97)' : 'rgba(0,0,0,0.66)',
                textShadow: active ? 'none' : '0 3px 14px rgba(0,0,0,0.9)',
              }}
            >
              {w}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const SoloRagnarokLong: React.FC = () => {
  const f = useCurrentFrame();
  if (SCENES.length === 0) {
    return <AbsoluteFill style={{background: '#000'}} />;
  }
  const current = sceneIndexAt(f);
  // Mount only scenes in/near their window (prev scene under the crossfade),
  // so a 100+ scene long stays cheap to render.
  const visible = SCENES.map((scene, i) => ({scene, i})).filter(
    ({scene}) => f >= scene.startFrame - 6 && f <= scene.endFrame + 18,
  );
  const scene = SCENES[current];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {visible.map(({scene: s, i}) => (
        <SceneView key={i} scene={s} index={i} />
      ))}
      {has(scene, 'system') && <SystemWindow scene={scene} index={current} />}
      {has(scene, 'counter') && <LevelCounter scene={scene} index={current} />}
      {has(scene, 'stamp') && <Stamp scene={scene} index={current} />}
      <Captions scene={scene} index={current} />
    </AbsoluteFill>
  );
};
