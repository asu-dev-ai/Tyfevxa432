import React from 'react';
import {
  AbsoluteFill, Img, interpolate, spring, staticFile,
  useCurrentFrame, useVideoConfig,
} from 'remotion';
import {SCENES, TOTAL_FRAMES, type DoomScene, type MotionKind} from './scenes-data';

export {TOTAL_FRAMES};

// Avengers Doomsday long — DISTINCT template from solo-ragnarok-long:
// no manhwa chip, no contained portrait panel. Full-bleed landscape still +
// concentric multiverse rings around a focal point that moves per layout
// (ring-left / ring-right / timeline-map / orbit-center), a persistent
// horizontal TIMELINE RAIL near the bottom with one node per scene (played
// nodes filled, current node flares with its node id + label tag), orbiting
// timeline shards, TVA file-card alert, circular DOOM seal. Data-driven from
// scenes-data.ts (generated: ~/workspace/avengers_doomsday/PIPELINE.md).
// Captions: GLOBAL_RULES §5 — 2-3 words, yellow keywords, white badge on the
// spoken word. Safe margins 72x54/52, nothing cut, no dead space (§16/§24).
// Deterministic only (seeded index math) for sliced rendering.

const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const SAFE_X = 72;
const SAFE_TOP = 54;
const SAFE_BOTTOM = 52;
const RAIL_Y = 1080 - 196; // timeline rail sits above the caption block

const KEYWORDS = new Set(
  ['doom', 'doomsday', 'avengers', 'multiverse', 'timeline', 'timelines',
   'iron', 'man', 'tony', 'stark', 'robert', 'downey', 'latveria', 'kang',
   'loki', 'thor', 'hulk', 'captain', 'america', 'fantastic', 'four',
   'x-men', 'mutants', 'incursion', 'incursions', 'galactus', 'sentry',
   'thunderbolts', 'secret', 'wars', 'earth-616', 'tva', 'khatra',
   'khatarnak', 'duniya', 'heroes', 'villain', 'mask', 'armor', 'magic',
   'science', 'portal', 'universe', 'battleworld'].map((w) => w.toLowerCase()),
);

const motionsOf = (s: DoomScene): MotionKind[] =>
  Array.isArray(s.motion) ? s.motion : [s.motion];
const has = (s: DoomScene, k: MotionKind): boolean => motionsOf(s).includes(k);

const sceneIndexAt = (frame: number): number => {
  let idx = 0;
  for (let i = 0; i < SCENES.length; i++) if (frame >= SCENES[i].startFrame) idx = i;
  return idx;
};

/** Focal point of the rings per layout — the template's moving anchor. */
const focal = (scene: DoomScene): {x: number; y: number} => {
  switch (scene.layout) {
    case 'ring-left': return {x: 470, y: 470};
    case 'ring-right': return {x: 1450, y: 470};
    case 'orbit-center': return {x: 960, y: 440};
    default: return {x: 960, y: 400}; // timeline-map: rings high, rail is hero
  }
};

/** Concentric multiverse rings: baseline 3 slow rings always; `rings`
 *  motion adds fast expanding pulse rings; `portal` adds a rotating
 *  dashed ring + counter-rotating inner ring. */
const Rings: React.FC<{scene: DoomScene; index: number}> = ({scene, index}) => {
  const f = useCurrentFrame();
  const local = f - scene.startFrame;
  const {x, y} = focal(scene);
  const base = [0, 1, 2].map((k) => {
    const r = 190 + k * 150 + Math.sin((f + k * 40) / 55) * 14;
    return (
      <circle key={`b${k}`} cx={x} cy={y} r={r} fill="none"
        stroke={scene.color} strokeWidth={k === 0 ? 4 : 2}
        strokeDasharray={k === 1 ? '3 14' : undefined}
        opacity={0.34 - k * 0.09} />
    );
  });
  const pulses = has(scene, 'rings')
    ? [0, 1, 2].map((k) => {
        const t = ((local + k * 34) % 102) / 102;
        return (
          <circle key={`p${k}`} cx={x} cy={y} r={90 + t * 620} fill="none"
            stroke={scene.color} strokeWidth={5 - t * 3.4}
            opacity={(1 - t) * 0.75} />
        );
      })
    : null;
  const portal = has(scene, 'portal') ? (
    <g>
      <circle cx={x} cy={y} r={265} fill="none" stroke={scene.color}
        strokeWidth={10} strokeDasharray="46 30"
        strokeDashoffset={-f * 2.6} opacity={0.9}
        style={{filter: `drop-shadow(0 0 22px ${scene.color})`}} />
      <circle cx={x} cy={y} r={228} fill="none" stroke="#ffffff"
        strokeWidth={3} strokeDasharray="8 18"
        strokeDashoffset={f * 3.4} opacity={0.65} />
      <circle cx={x} cy={y} r={300} fill="none" stroke={scene.color}
        strokeWidth={2} strokeDasharray="2 10"
        strokeDashoffset={f * 1.2} opacity={0.5} />
    </g>
  ) : null;
  // Timeline-map layout: faint branch lines fanning from focal to rail nodes.
  const branches = scene.layout === 'timeline-map'
    ? [-640, -380, -130, 130, 380, 640].map((dx, k) => (
        <path key={`br${k}`}
          d={`M ${x} ${y} Q ${x + dx * 0.5} ${y + 240} ${x + dx} ${RAIL_Y}`}
          fill="none" stroke={scene.color} strokeWidth={2}
          strokeDasharray="6 12" strokeDashoffset={-f * 1.6}
          opacity={0.28 + 0.2 * Math.abs(Math.sin((f + k * 31) / 30))} />
      ))
    : null;
  return (
    <svg width={1920} height={1080}
      style={{position: 'absolute', inset: 0,
        opacity: interpolate(local, [0, 16], [0, 1], clamp)}}>
      {branches}{base}{pulses}{portal}
      <circle cx={x} cy={y} r={10 + Math.sin(f / 9) * 3} fill={scene.color}
        style={{filter: `drop-shadow(0 0 18px ${scene.color})`}} />
    </svg>
  );
};

/** Orbiting timeline shards around the focal point (`orbit` = dense). */
const Orbit: React.FC<{scene: DoomScene; index: number}> = ({scene, index}) => {
  const f = useCurrentFrame();
  const {x, y} = focal(scene);
  const dense = has(scene, 'orbit');
  const count = dense ? 22 : 9;
  return (
    <AbsoluteFill>
      {Array.from({length: count}, (_, k) => {
        const radius = 240 + (k % 4) * 105;
        const speed = (dense ? 0.011 : 0.006) * (k % 2 === 0 ? 1 : -0.7);
        const ang = k * 2.399 + index + f * speed;
        const px = x + Math.cos(ang) * radius;
        const py = y + Math.sin(ang) * radius * 0.62;
        const s = 5 + (k % 3) * 4;
        return (
          <div key={k} style={{
            position: 'absolute', left: px - s / 2, top: py - s / 2,
            width: s, height: s, transform: `rotate(${45 + f * (k % 2 ? 1.4 : -1.4)}deg)`,
            background: k % 4 === 0 ? '#fff' : scene.color,
            opacity: 0.35 + 0.55 * Math.abs(Math.sin((f + k * 27) / 26)),
            boxShadow: `0 0 ${s * 2.4}px ${scene.color}`,
          }} />
        );
      })}
    </AbsoluteFill>
  );
};

/** Persistent timeline rail: one node per scene, progress fill, current
 *  node flares and carries the node-id + label tag (replaces the chip). */
const TimelineRail: React.FC<{scene: DoomScene; index: number}> = ({scene, index}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const local = f - scene.startFrame;
  const dur = Math.max(1, scene.endFrame - scene.startFrame);
  const n = SCENES.length;
  const x0 = SAFE_X + 30;
  const x1 = 1920 - SAFE_X - 30;
  const nodeX = (i: number) => (n <= 1 ? (x0 + x1) / 2 : x0 + ((x1 - x0) * i) / (n - 1));
  const progress = nodeX(index) + (nodeX(Math.min(n - 1, index + 1)) - nodeX(index)) *
    Math.min(1, Math.max(0, local / dur));
  const tag = spring({frame: local - 8, fps, config: {damping: 13, stiffness: 160}});
  const flare = has(scene, 'timeline')
    ? 1 + 0.35 * Math.abs(Math.sin(local / 7)) : 1;
  const cx = nodeX(index);
  const tagW = 820;
  const tagLeft = Math.max(SAFE_X, Math.min(1920 - SAFE_X - tagW, cx - tagW / 2));
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <line x1={x0} y1={RAIL_Y} x2={x1} y2={RAIL_Y}
          stroke="rgba(255,255,255,0.28)" strokeWidth={3} />
        <line x1={x0} y1={RAIL_Y} x2={progress} y2={RAIL_Y}
          stroke={scene.color} strokeWidth={5}
          style={{filter: `drop-shadow(0 0 10px ${scene.color})`}} />
        {SCENES.map((s, i) => (
          <circle key={i} cx={nodeX(i)} cy={RAIL_Y}
            r={i === index ? 13 * flare : i < index ? 7 : 5}
            fill={i === index ? '#fff' : i < index ? scene.color : 'rgba(255,255,255,0.45)'}
            stroke={i === index ? scene.color : 'none'} strokeWidth={5} />
        ))}
        <line x1={cx} y1={RAIL_Y - 16} x2={cx} y2={RAIL_Y - 58}
          stroke={scene.color} strokeWidth={3} opacity={tag} />
      </svg>
      {/* Node tag above the rail — label lives on the timeline, not a chip. */}
      <div style={{
        position: 'absolute', left: tagLeft, top: RAIL_Y - 168, width: tagW,
        textAlign: 'center', opacity: tag,
        transform: `translateY(${(1 - tag) * 26}px)`,
      }}>
        <div style={{
          display: 'inline-block', background: 'rgba(4,10,8,0.82)',
          border: `2px solid ${scene.color}`, borderRadius: 999,
          padding: '9px 30px 11px', boxShadow: `0 0 30px ${scene.color}66`,
          maxWidth: '100%', boxSizing: 'border-box',
        }}>
          <span style={{fontFamily: 'Arial, sans-serif', fontSize: 24,
            letterSpacing: 4, color: scene.color, fontWeight: 800}}>
            {scene.node}
          </span>
          <span style={{fontFamily: 'Arial, sans-serif', fontSize: scene.label.length > 34 ? 22 : 27,
            letterSpacing: 2, color: '#fff', fontWeight: 800, marginLeft: 16}}>
            {scene.label}
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const SceneView: React.FC<{scene: DoomScene; index: number}> = ({scene, index}) => {
  const f = useCurrentFrame();
  const local = f - scene.startFrame;
  const dur = Math.max(1, scene.endFrame - scene.startFrame);
  const p = Math.max(0, Math.min(1, local / dur));
  const fadeIn = index === 0
    ? interpolate(local, [0, 14], [0, 1], clamp)
    : interpolate(local, [-6, 10], [0, 1], clamp);
  // Full-bleed still: push-in / pull-out alternates, pan toward focal side.
  const zoom = index % 2 === 0 ? 1.05 + p * 0.13 : 1.18 - p * 0.13;
  const panX = (p - 0.5) * (scene.layout === 'ring-left' ? 52
    : scene.layout === 'ring-right' ? -52 : index % 2 === 0 ? -40 : 40);
  const panY = (p - 0.5) * (index % 3 === 0 ? 22 : -22);
  const shake = has(scene, 'shake')
    ? interpolate(local, [0, 7, 34], [0, 13, 0], clamp) : 0;
  const flash = has(scene, 'flash')
    ? interpolate(local, [0, 3, 14], [0.7, 0.38, 0], clamp) : 0;
  // Glitch slices on portal scenes: two offset colour bands at scene start.
  const glitch = has(scene, 'portal')
    ? interpolate(local, [0, 4, 9, 16], [0.5, 0.15, 0.4, 0], clamp) : 0;
  return (
    <AbsoluteFill style={{opacity: fadeIn, overflow: 'hidden', background: '#030806'}}>
      <Img src={staticFile(`avengers-doomsday-long/${scene.image}`)}
        style={{width: '100%', height: '100%', objectFit: 'cover',
          objectPosition: scene.pos,
          transform: `scale(${zoom}) translate(${panX + Math.sin(local * 2.4) * shake}px, ${panY + Math.cos(local * 3.1) * shake * 0.7}px)`}} />
      <AbsoluteFill style={{background:
        'linear-gradient(180deg, rgba(0,0,0,0.46), transparent 26%, transparent 52%, rgba(0,0,0,0.78))'}} />
      <div style={{position: 'absolute', inset: 0,
        background: `radial-gradient(circle at ${focal(scene).x}px ${focal(scene).y}px, ${scene.color}30, transparent 52%)`,
        boxShadow: `inset 0 0 170px ${scene.color}44`}} />
      <Rings scene={scene} index={index} />
      <Orbit scene={scene} index={index} />
      {glitch > 0 && (
        <>
          <div style={{position: 'absolute', left: 0, right: 0, top: 300 + (index % 5) * 90,
            height: 26, background: scene.color, opacity: glitch * 0.55,
            transform: `translateX(${(index % 2 ? -1 : 1) * 34}px)`}} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 560 + (index % 4) * 70,
            height: 14, background: '#fff', opacity: glitch * 0.4,
            transform: `translateX(${(index % 2 ? 1 : -1) * 48}px)`}} />
        </>
      )}
      {flash > 0 && <AbsoluteFill style={{background: '#eafff2', opacity: flash}} />}
    </AbsoluteFill>
  );
};

/** Overlays sit top-side opposite the focal point, inside safe margins. */
const overlaySide = (scene: DoomScene): React.CSSProperties => ({
  position: 'absolute', top: SAFE_TOP,
  ...(scene.layout === 'ring-left' ? {right: SAFE_X} : {left: SAFE_X}),
  maxWidth: 660,
});

/** TVA-style file card (replaces Solo's SYSTEM window). */
const AlertCard: React.FC<{scene: DoomScene; index: number}> = ({scene, index}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const local = f - scene.startFrame;
  const dur = scene.endFrame - scene.startFrame;
  const s = spring({frame: local - 18, fps, config: {damping: 12, stiffness: 170}});
  const out = interpolate(local, [dur - 26, dur - 4], [1, 0], clamp);
  const bar = interpolate(local, [30, Math.max(60, dur - 40)], [4, 100], clamp);
  return (
    <div style={{...overlaySide(scene), opacity: s * out,
      transform: `rotate(-1.2deg) scale(${0.7 + s * 0.3})`,
      transformOrigin: scene.layout === 'ring-left' ? 'top right' : 'top left'}}>
      <div style={{width: 540, maxWidth: '100%', boxSizing: 'border-box',
        background: 'rgba(8,14,10,0.9)', border: `3px solid ${scene.color}`,
        borderTop: `14px solid ${scene.color}`, borderRadius: 10,
        padding: '20px 34px 24px', boxShadow: `0 18px 54px rgba(0,0,0,0.7), 0 0 44px ${scene.color}55`}}>
        <div style={{fontFamily: 'Courier New, monospace', fontSize: 24,
          letterSpacing: 5, color: scene.color, fontWeight: 700}}>
          {`TIMELINE FILE — ${scene.node}`}
        </div>
        <div style={{fontFamily: 'Arial Black, Arial, sans-serif', fontSize: 50,
          color: '#fff', fontWeight: 900, marginTop: 6, lineHeight: 1.12}}>
          {scene.overlayText ?? scene.label}
        </div>
        <div style={{height: 12, background: 'rgba(255,255,255,0.16)',
          borderRadius: 6, marginTop: 18, overflow: 'hidden'}}>
          <div style={{height: '100%', width: `${bar}%`,
            background: `linear-gradient(90deg, ${scene.color}, #ffd34d)`}} />
        </div>
      </div>
    </div>
  );
};

const Counter: React.FC<{scene: DoomScene; index: number}> = ({scene, index}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const local = f - scene.startFrame;
  const dur = scene.endFrame - scene.startFrame;
  const s = spring({frame: local - 18, fps, config: {damping: 12, stiffness: 170}});
  const out = interpolate(local, [dur - 26, dur - 4], [1, 0], clamp);
  const from = scene.counterFrom ?? 1;
  const to = scene.counterTo ?? 30;
  const rollEnd = Math.min(dur - 40, 18 + Math.max(60, Math.abs(to - from) * 5));
  const val = Math.round(interpolate(local, [24, Math.max(48, rollEnd)], [from, to], clamp));
  return (
    <div style={{...overlaySide(scene), opacity: s * out,
      transform: `scale(${0.7 + s * 0.3})`,
      transformOrigin: scene.layout === 'ring-left' ? 'top right' : 'top left',
      textAlign: 'center'}}>
      <div style={{display: 'inline-block', width: 300, height: 300,
        borderRadius: '50%', border: `5px solid ${scene.color}`,
        background: 'rgba(3,10,7,0.86)', boxShadow: `0 0 54px ${scene.color}88`,
        boxSizing: 'border-box', paddingTop: 52}}>
        <div style={{fontFamily: 'Arial, sans-serif', fontSize: 25,
          letterSpacing: 5, color: scene.color, fontWeight: 800}}>
          {scene.counterLabel ?? 'HEROES'}
        </div>
        <div style={{fontFamily: 'Arial Black, Arial, sans-serif', fontSize: 96,
          color: '#fff', fontWeight: 900, lineHeight: 1.05}}>{val}</div>
      </div>
    </div>
  );
};

/** Circular DOOM seal (replaces Solo's rectangular stamp). */
const Seal: React.FC<{scene: DoomScene; index: number}> = ({scene, index}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const local = f - scene.startFrame;
  const dur = scene.endFrame - scene.startFrame;
  const s = spring({frame: local - 30, fps, config: {damping: 11, stiffness: 140}});
  const out = interpolate(local, [dur - 22, dur - 2], [1, 0], clamp);
  const text = scene.stampText ?? scene.overlayText ?? scene.label;
  return (
    <div style={{...overlaySide(scene), opacity: s * out,
      transform: `scale(${1.5 - s * 0.5}) rotate(${-8 + s * 8}deg)`,
      transformOrigin: scene.layout === 'ring-left' ? 'top right' : 'top left'}}>
      <div style={{width: 330, height: 330, borderRadius: '50%',
        border: '7px solid #e8f5ec', outline: `4px solid ${scene.color}`,
        outlineOffset: -22, background: `${scene.color}dd`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        textAlign: 'center', padding: 42, boxSizing: 'border-box',
        boxShadow: '0 18px 50px rgba(0,0,0,0.7)'}}>
        <span style={{fontFamily: 'Arial Black, Arial, sans-serif',
          fontWeight: 900, fontSize: text.length > 12 ? 38 : 48,
          lineHeight: 1.12, color: '#fff', letterSpacing: 2}}>{text}</span>
      </div>
    </div>
  );
};

const Captions: React.FC<{scene: DoomScene; index: number}> = ({scene, index}) => {
  const f = useCurrentFrame();
  const words = scene.line.split(/\s+/).filter(Boolean);
  if (words.length === 0) return null;
  const start = scene.startFrame + 9;
  const dur = Math.max(60, scene.endFrame - start - 14);
  const per = dur / words.length;
  const idx = Math.min(words.length - 1,
    Math.max(0, Math.floor((f - start) / per)));
  const variant = index % 3; // 0: 3-word badges, 1: 2-word pill, 2: 3-word + underline
  const groupSize = variant === 1 ? 2 : 3;
  const gs = Math.floor(idx / groupSize) * groupSize;
  const group = words.slice(gs, gs + groupSize);
  const a = start + gs * per;
  const pop = interpolate(f, [a, a + 6], [0.85, 1], clamp);
  const extra = new Set((scene.keywords ?? []).map((w) => w.toLowerCase()));
  const chars = group.join(' ').length;
  const fontSize = chars > 26 ? 44 : chars > 20 ? 52 : 60;
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center',
      paddingBottom: SAFE_BOTTOM, paddingLeft: SAFE_X, paddingRight: SAFE_X,
      boxSizing: 'border-box'}}>
      <div style={{display: 'flex', gap: 14, flexWrap: 'wrap',
        justifyContent: 'center', maxWidth: 1920 - SAFE_X * 2,
        transform: `scale(${pop})`,
        ...(variant === 1
          ? {background: 'rgba(0,0,0,0.55)', border: `2px solid ${scene.color}88`,
             borderRadius: 26, padding: '12px 18px'}
          : variant === 2
            ? {borderBottom: `6px solid ${scene.color}`, paddingBottom: 12}
            : {})}}>
        {group.map((w, j) => {
          const active = gs + j === idx;
          const clean = w.replace(/[,.?!:;"]/g, '').toLowerCase();
          const key = KEYWORDS.has(clean) || extra.has(clean);
          return (
            <span key={j} style={{
              fontFamily: 'Arial Black, Arial, sans-serif', fontWeight: 900,
              fontSize, lineHeight: 1.15, padding: '7px 24px',
              borderRadius: variant === 1 ? 12 : 17,
              color: active ? (key ? '#b97a00' : '#111') : key ? '#ffd34d' : '#fff',
              background: active ? 'rgba(255,255,255,0.97)' : 'rgba(0,0,0,0.66)',
              textShadow: active ? 'none' : '0 3px 14px rgba(0,0,0,0.9)',
            }}>{w}</span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const AvengersDoomsdayLong: React.FC = () => {
  const f = useCurrentFrame();
  if (SCENES.length === 0) return <AbsoluteFill style={{background: '#000'}} />;
  const current = sceneIndexAt(f);
  const visible = SCENES.map((scene, i) => ({scene, i})).filter(
    ({scene}) => f >= scene.startFrame - 6 && f <= scene.endFrame + 18);
  const scene = SCENES[current];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {visible.map(({scene: s, i}) => (
        <SceneView key={i} scene={s} index={i} />
      ))}
      {has(scene, 'alert') && <AlertCard scene={scene} index={current} />}
      {has(scene, 'counter') && <Counter scene={scene} index={current} />}
      {has(scene, 'seal') && <Seal scene={scene} index={current} />}
      <TimelineRail scene={scene} index={current} />
      <Captions scene={scene} index={current} />
    </AbsoluteFill>
  );
};
