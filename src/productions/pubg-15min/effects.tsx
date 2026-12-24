// 15 scene treatments — har scene alag effect/composition, repeat rotation
// system rokta hai (Pubg15.tsx resolveScenes). Har treatment mein:
//  camera arc layers (depth parallax) + painter brush tip/drips/splash +
//  text par effect (caption alag, bina effect, ek jagah neeche).
import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {evolvePath} from '@remotion/paths';
import {brushRibbon, sampleCubic} from '../pubg-test-v7/vendor/brush';
import type {Composition, EffectId, SceneData} from './data';
import {
  Arc, BgImage, BigHead, BrushUnderline, Dhaga, DISPLAY, DocCard, Fire, Glitch,
  GOLD, Halftone, INK, Kicker, PaintFrame, PaintSplash, PaintStroke, PaintWipe,
  Particles, PushPin, RED, Shade, Shards, Smoke, SubLine, UI, clamp, ease,
  arcEase, fmtNum, layerT, tornClip, useArc,
} from './fx';

export interface ResolvedScene extends SceneData {
  effect: EffectId;
  composition: Composition;
  dir: 1 | -1;
  accent: string;
  dur: number;
}
interface P {s: ResolvedScene; arc: Arc}
const mirror = (s: ResolvedScene) => s.composition === 'right';
const alignOf = (s: ResolvedScene): 'left' | 'center' | 'right' =>
  s.composition === 'center' || s.composition === 'full' ? 'center' : s.composition;

// 1) PAINTING REVEAL — brush rows se image paint hokar khulti hai
const PaintingReveal: React.FC<P> = ({s, arc}) => {
  const fr = arc.fr;
  const rows = 7;
  const paths = Array.from({length: rows}, (_, i) => {
    const y = 60 + i * 152;
    const p = interpolate(fr, [4 + i * 6, 4 + i * 6 + 50], [0, 1], {...clamp, easing: ease});
    const bend = (i % 2 === 0 ? -1 : 1) * (24 + (i * 13) % 28);
    const spine = sampleCubic({x: -320, y}, {x: 520, y: y + bend}, {x: 1400, y: y - bend}, {x: 2260, y: y + bend * 0.4}, 44);
    return brushRibbon(spine, {strokeWidth: 310, pressure: 0.92, release: 1, progress: p});
  });
  const right = mirror(s);
  return (
    <AbsoluteFill style={{background: INK, overflow: 'hidden'}}>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <defs><mask id={`brush-${s.id}`}>{paths.map((d, i) => <path key={i} d={d} fill="#fff"/>)}</mask></defs>
      </svg>
      <div style={{position: 'absolute', inset: 0, mask: `url(#brush-${s.id})` as React.CSSProperties['mask']}}>
        <BgImage src={s.img} arc={arc} depth={0.75} darken={0.88}/>
      </div>
      {s.img2 && (
        <div style={{position: 'absolute', inset: -80, mixBlendMode: 'screen', opacity: 0.3,
          transform: layerT(arc, -0.6, 1.06)}}>
          <Img src={staticFile(s.img2)} style={{width: '100%', height: '100%', objectFit: 'cover'}}/>
        </div>
      )}
      <Smoke/><Shade/>
      <Particles/>
      <PaintStroke at={6} y={148} color={s.accent} width={54} dur={50} dir={s.dir} bend={66}/>
      <PaintSplash at={66} color={s.accent} cx={right ? 260 : 1660} cy={200} spread={240}/>
      <Kicker text={s.chapter} arc={arc} align={right ? 'right' : 'left'}/>
      <div style={{position: 'absolute', bottom: 192, left: right ? undefined : 116, right: right ? 116 : undefined, zIndex: 10}}>
        <BigHead text={s.head} at={30} size={150} arc={arc} align={right ? 'right' : 'left'}/>
        <div style={{marginTop: 14}}><SubLine text={s.sub} at={58} align={right ? 'right' : 'left'}/></div>
      </div>
      <BrushUnderline at={64} x={right ? 1180 : 122} y={918} w={560} color={GOLD}/>
    </AbsoluteFill>
  );
};

// 2) EVIDENCE BOARD — do saboot cards, laal dhaga, pins (investigation)
const EvidenceBoard: React.FC<P> = ({s, arc}) => {
  const labels = s.splitLabels ?? ['SABOOT 01', 'SABOOT 02'];
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 36%, #1c1216 0%, #070708 72%)', overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, transform: layerT(arc, 0.28, 0.99), willChange: 'transform'}}>
        <div style={{position: 'absolute', left: 152, top: 238}}>
          <DocCard src={s.doc ?? s.img} width={656} rotate={-1.1} delay={2} arc={arc} label={labels[0]}
            lineY={s.docLineY} lineAt={s.lineAt ?? 70} lineDur={s.lineDur ?? 36}/>
        </div>
        <div style={{position: 'absolute', right: 152, top: 238}}>
          <DocCard src={s.img2 ?? s.doc} width={656} rotate={1} delay={14} arc={arc} label={labels[1]} labelRight/>
        </div>
      </div>
      <Dhaga d="M 454 430 C 760 640, 1160 640, 1466 430" at={40} dur={58}/>
      <PushPin x={454} y={430} at={34}/><PushPin x={1466} y={430} at={94}/>
      <Smoke/><Halftone opacity={0.1}/>
      <PaintFrame at={8} color="#7a0810"/>
      <PaintSplash at={100} color={RED} cx={960} cy={640} spread={340}/>
      <Kicker text={s.chapter} at={6} align="center" arc={arc}/>
      <div style={{position: 'absolute', bottom: 150, width: '100%', zIndex: 10}}>
        <BigHead text={s.head} at={104} size={88} align="center" arc={arc}/>
      </div>
    </AbsoluteFill>
  );
};

// 3) INK SPLASH LOGO — ink phatta hai, logo, orbital rings, shards, glitch
const InkSplashLogo: React.FC<P> = ({s, arc}) => {
  const fr = arc.fr;
  const {fps} = useVideoConfig();
  const splash = interpolate(fr, [2, 32], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const logo = spring({frame: fr - 24, fps, config: {damping: 16, stiffness: 170, mass: 0.9}, durationInFrames: 26});
  const sweep = interpolate(fr, [44, 72], [-30, 130], {...clamp, easing: arcEase});
  return (
    <AbsoluteFill style={{background: INK, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, transform: layerT(arc, 0.55), willChange: 'transform'}}>
        <div style={{position: 'absolute', left: 960 - 560 * splash, top: 440 - 320 * splash,
          width: 1120 * splash, height: 640 * splash, borderRadius: '54% 46% 58% 42%/46% 54% 46% 54%',
          background: `radial-gradient(ellipse at 42% 36%, ${s.accent}, #5c060d 76%)`, opacity: 0.96}}/>
        {Array.from({length: 24}, (_, i) => {
          const ang = (i / 24) * Math.PI * 2;
          const r = 190 + ((i * 137) % 430);
          const sz = (12 + ((i * 89) % 52)) * splash;
          const drip = i % 6 === 0 ? splash * (26 + (i * 29) % 60) : 0;
          return <div key={i} style={{position: 'absolute',
            left: 960 + Math.cos(ang) * r * 1.58 - sz / 2, top: 440 + Math.sin(ang) * r * 0.68 - sz / 2,
            width: sz, height: sz * 0.84 + drip, borderRadius: '58% 42% 55% 45%/48% 60% 40% 52%',
            background: i % 5 === 0 ? '#8f0a12' : s.accent, opacity: 0.72, transform: `rotate(${i * 37}deg)`}}/>;
        })}
      </div>
      <div style={{position: 'absolute', left: '50%', top: 440, width: 0, height: 0, perspective: 1200}}>
        {[0, 1, 2].map((k) => (
          <div key={k} style={{position: 'absolute', left: -540 - k * 86, top: -288 - k * 50,
            width: 1080 + k * 172, height: 576 + k * 100, borderRadius: '50%',
            border: `${k === 1 ? 3 : 5}px solid ${k === 1 ? 'rgba(255,210,0,0.7)' : 'rgba(229,9,20,0.75)'}`,
            transform: `rotateX(${62 + k * 9}deg) rotateZ(${fr * (0.5 + k * 0.26) * (k % 2 ? -1 : 1)}deg)`, opacity: 0.9}}/>
        ))}
      </div>
      {s.img && (
        <div style={{position: 'absolute', left: '50%', top: 440, width: 920, zIndex: 8,
          transform: `translate(-50%,-50%) perspective(1100px) rotateY(${arc.rotY}deg) rotateX(${arc.rotX}deg) scale(${0.62 + 0.38 * logo})`,
          opacity: Math.min(1, logo * 1.7)}}>
          <Img src={staticFile(s.img)} style={{position: 'absolute', width: '100%', left: -6, top: 0, opacity: 0.5,
            filter: 'sepia(1) saturate(6) hue-rotate(-48deg)', mixBlendMode: 'screen'}}/>
          <Img src={staticFile(s.img)} style={{position: 'absolute', width: '100%', left: 6, top: 0, opacity: 0.5,
            filter: 'sepia(1) saturate(6) hue-rotate(150deg)', mixBlendMode: 'screen'}}/>
          <Img src={staticFile(s.img)} style={{width: '100%', position: 'relative',
            filter: 'drop-shadow(0 26px 54px rgba(0,0,0,0.85))'}}/>
          <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
            <div style={{position: 'absolute', top: -40, bottom: -40, left: `${sweep}%`, width: 180,
              background: 'linear-gradient(100deg, transparent, rgba(255,255,255,0.28), transparent)',
              transform: 'skewX(-18deg)', mixBlendMode: 'screen'}}/>
          </div>
        </div>
      )}
      <Shards at={24} cy={440}/><Glitch at={24}/>
      <PaintStroke at={4} y={116} color={GOLD} width={44} dur={36} dir={s.dir} bend={56}/>
      <PaintStroke at={14} y={918} color={s.accent} width={48} dur={36} dir={s.dir === 1 ? -1 : 1} bend={56}/>
      <Smoke tint="rgba(40,4,8,0.5)"/>
      <div style={{position: 'absolute', top: 788, width: '100%', zIndex: 10}}>
        <BigHead text={s.head} at={50} size={64} align="center" arc={arc}/>
        {s.sub && <div style={{marginTop: 8}}><SubLine text={s.sub} at={66} align="center"/></div>}
      </div>
    </AbsoluteFill>
  );
};

// 4) SPOTLIGHT — circle reveal portrait, ring, naam badge
const Spotlight: React.FC<P> = ({s, arc}) => {
  const fr = arc.fr;
  const {fps} = useVideoConfig();
  const p = spring({frame: fr - 4, fps, config: {damping: 200}, durationInFrames: 58});
  const r = 90 + p * 390;
  const badge = interpolate(fr, [70, 90], [0, 1], {...clamp, easing: ease});
  return (
    <AbsoluteFill style={{background: '#050506', overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: -60, transform: layerT(arc, 0.8, 1.04), willChange: 'transform'}}>
        {s.img && <Img src={staticFile(s.img)} style={{width: '100%', height: '100%', objectFit: 'cover',
          objectPosition: '62% 30%',
          filter: `brightness(0.96) contrast(1.07) saturate(0.92)${arc.focusBlur > 0 ? ` blur(${arc.focusBlur}px)` : ''}`,
          clipPath: `circle(${r}px at 50% 41%)`}}/>}
      </div>
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 41%, transparent ${r * 0.68}px, rgba(0,0,0,0.94) ${r * 1.3}px)`}}/>
      <div style={{position: 'absolute', left: '50%', top: '41%', width: r * 2, height: r * 2,
        transform: 'translate(-50%,-50%)', borderRadius: '50%',
        border: `4px solid ${s.accent}aa`, boxShadow: `0 0 44px ${s.accent}66`, pointerEvents: 'none'}}/>
      <Smoke/><Particles n={18} tint="255,120,120"/>
      <PaintStroke at={10} y={90} color={s.accent} width={36} dur={48} dir={s.dir === 1 ? -1 : 1} bend={20}/>
      <PaintSplash at={56} color="#8f0a12" cx={250} cy={860} spread={260}/>
      <Kicker text={s.chapter} at={12} arc={arc}/>
      <div style={{position: 'absolute', bottom: 192, width: '100%', textAlign: 'center', opacity: badge, zIndex: 10,
        transform: `translateY(${(1 - badge) * 24}px) perspective(1100px) rotateY(${-arc.rotY * 0.3}deg)`}}>
        <BigHead text={s.head} at={70} size={112} align="center" arc={arc}/>
        <div style={{marginTop: 10}}><SubLine text={s.sub} at={88} align="center"/></div>
      </div>
      <BrushUnderline at={92} x={700} y={918} w={520} color={s.accent}/>
    </AbsoluteFill>
  );
};

// 5) PAPER TEAR — kagaz phat kar card reveal, saath mein text panel
const PaperTearFx: React.FC<P> = ({s, arc}) => {
  const fr = arc.fr;
  const {fps} = useVideoConfig();
  const right = mirror(s);
  const cardP = spring({frame: fr - 10, fps, config: {damping: 200}, durationInFrames: 42});
  const tear = interpolate(fr, [6, 44], [0, 1], {...clamp, easing: arcEase});
  const cardX = right ? 1920 - 150 - 540 : 150;
  const jagL = 'polygon(0 0, 100% 0, 96% 12%, 100% 26%, 94% 40%, 100% 55%, 95% 70%, 100% 84%, 96% 100%, 0 100%)';
  const jagR = 'polygon(4% 0, 100% 0, 100% 100%, 5% 100%, 0 84%, 6% 70%, 0 55%, 5% 40%, 0 26%, 4% 12%)';
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 30% 40%, #10161c 0%, #070708 72%)', overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: right ? -180 : 1180, top: 70, width: 680, height: 560, borderRadius: '50%',
        background: `radial-gradient(ellipse, ${s.accent}40, transparent 70%)`,
        transform: `scale(${1 + Math.sin(fr / 40) * 0.08}) rotate(${fr * 0.14}deg)`}}/>
      <div style={{position: 'absolute', left: cardX, top: 196, width: 540, opacity: cardP, zIndex: 4, willChange: 'transform',
        transform: `perspective(1200px) rotateY(${(1 - cardP) * (right ? 44 : -44) + arc.rotY * 0.4}deg) translate(${arc.panX * 0.4}px, ${(1 - cardP) * 54}px) rotate(${right ? 2 : -2}deg)`}}>
        <div style={{background: '#f4f1ea', padding: 14, clipPath: tornClip, boxShadow: '0 44px 96px rgba(0,0,0,0.85)'}}>
          {s.img && <Img src={staticFile(s.img)} style={{width: '100%', height: 540, objectFit: 'cover', display: 'block'}}/>}
        </div>
        {s.sub && <div style={{fontFamily: UI, fontWeight: 700, fontSize: 23, letterSpacing: 3, color: '#fff', marginTop: 18, whiteSpace: 'nowrap', overflow: 'hidden'}}>{s.sub}</div>}
      </div>
      {tear < 1 && (<>
        <div style={{position: 'absolute', left: cardX - 6, top: 186, width: 276, height: 600, background: '#e9e2d2', zIndex: 12,
          clipPath: jagL, transform: `translateX(${-tear * 430}px) rotate(${-tear * 9}deg)`, opacity: 1 - tear * 0.35,
          boxShadow: '20px 30px 60px rgba(0,0,0,0.6)'}}/>
        <div style={{position: 'absolute', left: cardX + 270, top: 186, width: 276, height: 600, background: '#e9e2d2', zIndex: 12,
          clipPath: jagR, transform: `translateX(${tear * 430}px) rotate(${tear * 9}deg)`, opacity: 1 - tear * 0.35,
          boxShadow: '-20px 30px 60px rgba(0,0,0,0.6)'}}/>
      </>)}
      <div style={{position: 'absolute', top: 330, left: right ? 130 : 830, width: 960, zIndex: 10}}>
        <BigHead text={s.head} at={34} size={128} arc={arc} align={right ? 'left' : 'left'}/>
        <div style={{marginTop: 72, width: 820}}>
          {[0, 1, 2].map((i) => {
            const lp = interpolate(fr, [62 + i * 16, 80 + i * 16], [0, 1], {...clamp, easing: ease});
            return <div key={i} style={{height: 16, borderRadius: 8, marginBottom: 20, opacity: lp,
              width: `${[92, 74, 56][i] * lp}%`,
              background: i === 0 ? s.accent : 'rgba(255,255,255,0.28)'}}/>;
          })}
        </div>
      </div>
      <BrushUnderline at={56} x={right ? 136 : 836} y={492} w={620} color={GOLD}/>
      <PaintStroke at={16} y={120} color={s.accent} width={46} dur={46} dir={s.dir} bend={62}/>
      <PaintSplash at={80} color={s.accent} cx={right ? 240 : 1680} cy={880} spread={260}/>
      <Kicker text={s.chapter} at={6} arc={arc} align={right ? 'right' : 'left'}/>
      <Particles n={16}/>
    </AbsoluteFill>
  );
};

// 6) COUNTER — bara number count-up, zone ring, image background
const CounterFx: React.FC<P> = ({s, arc}) => {
  const fr = arc.fr;
  const stat = s.stat ?? {value: 100, label: s.head ?? ''};
  const count = interpolate(fr, [26, 104], [stat.from ?? 0, stat.value], {...clamp, easing: arcEase});
  const shown = fmtNum(count) + (stat.suffix ?? '');
  const size = shown.length > 9 ? 196 : shown.length > 6 ? 248 : 320;
  const ring = interpolate(fr, [92, 140], [0, 1], {...clamp, easing: ease});
  const right = mirror(s);
  return (
    <AbsoluteFill style={{background: INK, overflow: 'hidden'}}>
      <BgImage src={s.img} arc={arc} depth={0.7} darken={0.8}/>
      <Shade/>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, zIndex: 4}}>
        <circle cx={right ? 480 : 1440} cy={420} r={290 - ring * 120} fill="none" stroke={RED} strokeWidth={6}
          strokeDasharray="18 14" opacity={0.9} transform={`rotate(${fr * 0.4} ${right ? 480 : 1440} 420)`}/>
        <circle cx={right ? 480 : 1440} cy={420} r={10} fill={GOLD}/>
      </svg>
      <Smoke/><Particles/>
      <PaintStroke at={8} y={146} color={GOLD} width={50} dur={52} dir={s.dir} bend={72}/>
      <PaintSplash at={102} color={GOLD} cx={right ? 1400 : 520} cy={760} spread={330}/>
      <Glitch at={104} dur={10}/>
      <Kicker text={s.chapter} at={8} arc={arc} align={right ? 'right' : 'left'}/>
      {s.head && (
        <div style={{position: 'absolute', top: 150, left: right ? undefined : 116, right: right ? 116 : undefined, zIndex: 10}}>
          <BigHead text={s.head} at={14} size={84} arc={arc} align={right ? 'right' : 'left'}/>
        </div>
      )}
      <div style={{position: 'absolute', left: right ? undefined : 116, right: right ? 116 : undefined, bottom: 196, zIndex: 10,
        transform: `perspective(1100px) rotateY(${-arc.rotY * 0.32}deg) translate(${arc.panX * 0.45}px, 0) scale(${1 + Math.max(0, 1 - Math.abs(fr - 106) / 9) * 0.1})`}}>
        <div style={{fontFamily: DISPLAY, fontSize: size, lineHeight: 0.9, color: '#fff', textAlign: right ? 'right' : 'left',
          textShadow: '-6px 0 rgba(229,9,20,0.6), 6px 0 rgba(0,210,255,0.5), 0 14px 54px rgba(0,0,0,0.7)'}}>{shown}</div>
        <div style={{fontFamily: UI, fontWeight: 600, fontSize: 31, letterSpacing: 5, marginTop: 18,
          color: 'rgba(255,255,255,0.88)', textAlign: right ? 'right' : 'left',
          opacity: interpolate(fr, [98, 120], [0, 1], clamp)}}>{stat.label}</div>
      </div>
    </AbsoluteFill>
  );
};

// 7) MAP ZOOM — camera map ke andar ghusta hai, zone shrink, route dhaga
const MapZoom: React.FC<P> = ({s, arc}) => {
  const fr = arc.fr;
  const zone = interpolate(fr, [22, 118], [1, 0.34], {...clamp, easing: arcEase});
  const pulse = 1 + Math.sin(fr / 7) * 0.03;
  const dive = interpolate(fr, [56, s.dur], [0, 0.36], {...clamp, easing: arcEase});
  return (
    <AbsoluteFill style={{background: '#06090c', overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: -110, transformOrigin: '58% 46%', willChange: 'transform',
        transform: `perspective(1350px) rotateY(${arc.rotY}deg) rotateX(${arc.rotX + 6}deg) translate(${arc.panX}px, ${arc.panY}px) scale(${arc.zoom + dive})`}}>
        {s.img && <Img src={staticFile(s.img)} style={{width: '100%', height: '100%', objectFit: 'cover',
          filter: `brightness(0.74) saturate(0.95) contrast(1.1)${arc.focusBlur > 0 ? ` blur(${arc.focusBlur}px)` : ''}`}}/>}
      </div>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 42%, rgba(0,0,0,0.78) 100%)'}}/>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, zIndex: 5}}>
        <circle cx={1120} cy={486} r={420 * zone * pulse} fill="rgba(229,9,20,0.1)" stroke={RED} strokeWidth={7}/>
        <circle cx={1120} cy={486} r={420 * zone * pulse + 26} fill="none" stroke="rgba(255,210,0,0.55)"
          strokeWidth={3} strokeDasharray="10 16"/>
        <g stroke="#fff" strokeWidth={4} opacity={0.92}>
          <line x1={1066} y1={486} x2={1102} y2={486}/><line x1={1138} y1={486} x2={1174} y2={486}/>
          <line x1={1120} y1={432} x2={1120} y2={468}/><line x1={1120} y1={504} x2={1120} y2={540}/>
        </g>
        <circle cx={1120} cy={486} r={9} fill={RED}/>
      </svg>
      <Dhaga d="M 300 820 C 640 560, 900 680, 1120 486" at={34} dur={76} color={GOLD} width={6}/>
      <Smoke/><Halftone opacity={0.09}/><Glitch at={120} dur={10}/>
      <PaintFrame at={6} color="#8f0a12"/>
      <PaintStroke at={38} y={902} color={s.accent} width={42} dur={50} dir={s.dir} bend={80} opacity={0.82}/>
      <PaintSplash at={112} color={RED} cx={1120} cy={486} spread={400}/>
      <Kicker text={s.chapter} at={8} arc={arc}/>
      <div style={{position: 'absolute', left: 116, bottom: 168, zIndex: 10}}>
        <BigHead text={s.head} at={26} size={104} arc={arc}/>
        <div style={{marginTop: 10}}><SubLine text={s.sub} at={52}/></div>
      </div>
      <Particles n={18} tint="255,120,120"/>
    </AbsoluteFill>
  );
};

// 8) NEWSPAPER COLLAGE — akhbaar cuttings, tape, halftone, headline line
const NewspaperCollage: React.FC<P> = ({s, arc}) => {
  const fr = arc.fr;
  const tape = (x: number, y: number, rot: number, at: number) => {
    const p = interpolate(fr, [at, at + 14], [0, 1], {...clamp, easing: ease});
    return <div style={{position: 'absolute', left: x, top: y, width: 170, height: 44, zIndex: 9,
      background: 'rgba(233,220,180,0.82)', opacity: p * 0.9,
      transform: `rotate(${rot}deg) scale(${0.7 + p * 0.3})`, boxShadow: '0 6px 16px rgba(0,0,0,0.4)'}}/>;
  };
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 34%, #191318 0%, #070708 74%)', overflow: 'hidden'}}>
      <Halftone opacity={0.16}/>
      <div style={{position: 'absolute', inset: 0, transform: layerT(arc, 0.5, 1.02), willChange: 'transform'}}>
        <div style={{position: 'absolute', left: 128, top: 232}}>
          <DocCard src={s.doc ?? s.img} width={740} rotate={-1.6} delay={4} arc={arc}
            lineY={s.docLineY ?? 0.3} lineAt={s.lineAt ?? 44} lineDur={s.lineDur ?? 38}/>
        </div>
        <div style={{position: 'absolute', left: 1020, top: 286}}>
          <DocCard src={s.img2 ?? s.img ?? s.doc} width={600} rotate={2.6} delay={18} arc={arc} depth={1.1}/>
        </div>
        <div style={{position: 'absolute', left: 1150, top: 716, transform: `rotate(-3deg) perspective(900px) rotateY(${arc.rotY * 0.4}deg)`,
          background: RED, color: '#fff', fontFamily: DISPLAY, fontSize: 54, letterSpacing: 4,
          padding: '6px 34px 12px', boxShadow: '0 18px 44px rgba(0,0,0,0.65)',
          opacity: interpolate(fr, [76, 92], [0, 1], clamp)}}>BREAKING</div>
      </div>
      {tape(360, 208, -8, 20)}{tape(1250, 262, 10, 34)}
      <Smoke/>
      <PaintStroke at={10} y={132} color={s.accent} width={46} dur={46} dir={s.dir} bend={60}/>
      <PaintSplash at={88} color={s.accent} cx={1700} cy={180} spread={240}/>
      <Kicker text={s.chapter} at={6} align="center" arc={arc}/>
      <div style={{position: 'absolute', bottom: 148, width: '100%', zIndex: 10}}>
        <BigHead text={s.head} at={58} size={86} align="center" arc={arc}/>
      </div>
    </AbsoluteFill>
  );
};

// 9) SPLIT COMPARISON — diagonal morph divider, VS pop, glitch
const SplitComparison: React.FC<P> = ({s, arc}) => {
  const fr = arc.fr;
  const {fps} = useVideoConfig();
  const labels = s.splitLabels ?? ['PEHLA', 'DOOSRA'];
  const div = interpolate(fr, [10, s.dur - 10], [40, 60], {...clamp, easing: arcEase})
    + Math.sin(fr / 30) * 1.6;
  const vs = spring({frame: fr - 44, fps, config: {damping: 14, stiffness: 220, mass: 0.8}, durationInFrames: 22});
  const labelP = (at: number) => interpolate(fr, [at, at + 18], [0, 1], {...clamp, easing: ease});
  return (
    <AbsoluteFill style={{background: INK, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: -60, transform: layerT(arc, 0.6), willChange: 'transform',
        clipPath: `polygon(0 0, ${div + 4}% 0, ${div - 4}% 100%, 0 100%)`}}>
        {s.img && <Img src={staticFile(s.img)} style={{width: '100%', height: '100%', objectFit: 'cover',
          filter: `brightness(0.86) saturate(1.12) contrast(1.08)${arc.focusBlur > 0 ? ` blur(${arc.focusBlur}px)` : ''}`}}/>}
      </div>
      <div style={{position: 'absolute', inset: -60, transform: layerT(arc, -0.6), willChange: 'transform',
        clipPath: `polygon(${div + 4}% 0, 100% 0, 100% 100%, ${div - 4}% 100%)`}}>
        {(s.img2 ?? s.img) && <Img src={staticFile(s.img2 ?? s.img!)} style={{width: '100%', height: '100%', objectFit: 'cover',
          filter: `brightness(0.8) saturate(0.72) contrast(1.1)${arc.focusBlur > 0 ? ` blur(${arc.focusBlur}px)` : ''}`}}/>}
      </div>
      <Shade top={0.62} bottom={0.86}/>
      <div style={{position: 'absolute', left: `${div}%`, top: -80, bottom: -80, width: 7, zIndex: 7,
        background: GOLD, transform: 'translateX(-50%) skewX(-4.5deg)',
        boxShadow: '0 0 26px rgba(255,210,0,0.75)'}}/>
      <div style={{position: 'absolute', left: `${div}%`, top: '46%', zIndex: 9,
        transform: `translate(-50%,-50%) scale(${vs}) rotate(${(1 - vs) * -18}deg)`,
        width: 168, height: 168, borderRadius: '50%', background: RED,
        border: '7px solid #fff', boxShadow: '0 24px 60px rgba(0,0,0,0.7)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: DISPLAY, fontSize: 84, color: '#fff', paddingTop: 10}}>VS</div>
      <Glitch at={44} dur={10}/>
      <PaintStroke at={12} y={88} color={s.accent} width={36} dur={44} dir={s.dir} bend={22}/>
      <PaintSplash at={46} color={GOLD} cx={960} cy={496} spread={300}/>
      <Kicker text={s.chapter} at={6} align="center" arc={arc}/>
      <div style={{position: 'absolute', top: 138, width: '100%', zIndex: 10}}>
        <BigHead text={s.head} at={18} size={92} align="center" arc={arc}/>
      </div>
      <div style={{position: 'absolute', left: 116, bottom: 176, zIndex: 10, opacity: labelP(30),
        transform: `translateY(${(1 - labelP(30)) * 22}px) perspective(900px) rotateY(${arc.rotY * 0.3}deg)`,
        fontFamily: DISPLAY, fontSize: 76, letterSpacing: 3, color: '#fff',
        textShadow: '0 8px 32px rgba(0,0,0,0.75)'}}>{labels[0]}</div>
      <div style={{position: 'absolute', right: 116, bottom: 176, zIndex: 10, opacity: labelP(42), textAlign: 'right',
        transform: `translateY(${(1 - labelP(42)) * 22}px) perspective(900px) rotateY(${-arc.rotY * 0.3}deg)`,
        fontFamily: DISPLAY, fontSize: 76, letterSpacing: 3, color: GOLD,
        textShadow: '0 8px 32px rgba(0,0,0,0.75)'}}>{labels[1]}</div>
    </AbsoluteFill>
  );
};

// 10) TIMELINE — saal nodes pop, line draw, alternating labels
const TimelineFx: React.FC<P> = ({s, arc}) => {
  const fr = arc.fr;
  const {fps} = useVideoConfig();
  const items = s.timeline ?? [
    {year: '2017', label: 'EARLY ACCESS'}, {year: '2018', label: 'PEAK RECORD'},
    {year: '2020', label: 'BAN'}, {year: '2021', label: 'BGMI'},
    {year: '2023', label: 'WAPSI?'},
  ];
  const n = items.length;
  const xAt = (i: number) => 270 + (i * (1920 - 540)) / Math.max(1, n - 1);
  return (
    <AbsoluteFill style={{background: INK, overflow: 'hidden'}}>
      <BgImage src={s.img} arc={arc} depth={0.55} darken={0.42}/>
      <Shade top={0.55} bottom={0.82}/>
      <div style={{position: 'absolute', inset: 0, transform: layerT(arc, 0.5, 1.01), willChange: 'transform'}}>
        <Dhaga d={`M ${xAt(0)} 560 L ${xAt(n - 1)} 560`} at={24} dur={72} color={GOLD} width={6}/>
        {items.map((it, i) => {
          const at = 30 + i * 15;
          const p = spring({frame: fr - at, fps, config: {damping: 15, stiffness: 210, mass: 0.8}, durationInFrames: 20});
          const up = i % 2 === 0;
          return (
            <div key={i} style={{position: 'absolute', left: xAt(i), top: 560, zIndex: 8,
              transform: `translate(-50%,-50%) scale(${p})`, opacity: Math.min(1, p * 1.6)}}>
              <div style={{width: 34, height: 34, borderRadius: '50%', margin: '0 auto',
                background: i === n - 1 ? RED : GOLD, border: '5px solid #fff',
                boxShadow: '0 10px 28px rgba(0,0,0,0.65)'}}/>
              <div style={{position: 'absolute', left: '50%', transform: 'translateX(-50%)',
                top: up ? -168 : 64, width: 320, textAlign: 'center'}}>
                <div style={{fontFamily: DISPLAY, fontSize: 84, lineHeight: 1, color: '#fff',
                  textShadow: '0 8px 30px rgba(0,0,0,0.75)'}}>{it.year}</div>
                <div style={{fontFamily: UI, fontWeight: 700, fontSize: 24, letterSpacing: 3,
                  color: 'rgba(255,255,255,0.85)', marginTop: 6}}>{it.label}</div>
              </div>
            </div>
          );
        })}
      </div>
      <Smoke/><Particles n={16}/>
      <PaintStroke at={10} y={104} color={s.accent} width={38} dur={46} dir={s.dir} bend={24}/>
      <PaintSplash at={96} color={s.accent} cx={1680} cy={860} spread={250}/>
      <Kicker text={s.chapter} at={6} arc={arc}/>
      <div style={{position: 'absolute', top: 150, left: 116, zIndex: 10}}>
        <BigHead text={s.head} at={14} size={96} arc={arc}/>
        <div style={{marginTop: 8}}><SubLine text={s.sub} at={40}/></div>
      </div>
    </AbsoluteFill>
  );
};

// 11) CHART — line/bar draw + side counter
const ChartFx: React.FC<P> = ({s, arc}) => {
  const fr = arc.fr;
  const chart = s.chart ?? {kind: 'line' as const, points: [10, 34, 62, 100, 78, 55, 44], labels: []};
  const pts = chart.points;
  const max = Math.max(...pts, 1);
  const W = 1020, H = 430, X0 = 70, Y0 = 60;
  const px = (i: number) => X0 + (i * W) / Math.max(1, pts.length - 1);
  const py = (v: number) => Y0 + H - (v / max) * H;
  const d = pts.map((v, i) => `${i === 0 ? 'M' : 'L'} ${px(i)} ${py(v)}`).join(' ');
  const draw = interpolate(fr, [30, 96], [0, 1], {...clamp, easing: arcEase});
  const ev = evolvePath(draw, d);
  const stat = s.stat;
  const count = stat ? interpolate(fr, [30, 96], [stat.from ?? 0, stat.value], {...clamp, easing: arcEase}) : 0;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 34% 38%, #10161c 0%, #070708 74%)', overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 104, top: 286, width: 1160, height: 600, zIndex: 5, willChange: 'transform',
        transform: `perspective(1250px) rotateY(${arc.rotY * 0.42}deg) translate(${arc.panX * 0.35}px, ${arc.panY * 0.5}px)`,
        background: 'rgba(9,12,16,0.92)', border: '1px solid rgba(255,255,255,0.14)', borderRadius: 18,
        boxShadow: '0 42px 96px rgba(0,0,0,0.82)', opacity: interpolate(fr, [8, 26], [0, 1], clamp)}}>
        <svg width={1160} height={600} style={{position: 'absolute', inset: 0}}>
          {[0, 1, 2, 3].map((g) => (
            <line key={g} x1={X0} x2={X0 + W} y1={Y0 + (g * H) / 3} y2={Y0 + (g * H) / 3}
              stroke="rgba(255,255,255,0.1)" strokeWidth={2}/>
          ))}
          {chart.kind === 'bar' ? pts.map((v, i) => {
            const bp = interpolate(fr, [30 + i * 9, 58 + i * 9], [0, 1], {...clamp, easing: ease});
            const bw = (W / pts.length) * 0.52;
            return <rect key={i} x={px(i) - bw / 2} y={Y0 + H - (v / max) * H * bp} width={bw}
              height={(v / max) * H * bp} rx={7} fill={v === max ? GOLD : s.accent} opacity={0.92}/>;
          }) : (<>
            <path d={`${d} L ${px(pts.length - 1)} ${Y0 + H} L ${X0} ${Y0 + H} Z`}
              fill={s.accent} opacity={0.16 * draw}/>
            <path d={d} fill="none" stroke={s.accent} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round"
              strokeDasharray={ev.strokeDasharray} strokeDashoffset={ev.strokeDashoffset}/>
            {pts.map((v, i) => draw > i / Math.max(1, pts.length - 1) ? (
              <circle key={i} cx={px(i)} cy={py(v)} r={v === max ? 13 : 8}
                fill={v === max ? GOLD : '#fff'} stroke={s.accent} strokeWidth={4}/>
            ) : null)}
          </>)}
          {chart.labels.map((lb, i) => lb ? (
            <text key={i} x={px(i)} y={Y0 + H + 46} textAnchor="middle" fill="rgba(255,255,255,0.78)"
              fontFamily={UI} fontWeight={600} fontSize={25} letterSpacing={2}>{lb}</text>
          ) : null)}
        </svg>
      </div>
      {stat && (
        <div style={{position: 'absolute', right: 110, top: 420, width: 500, textAlign: 'center', zIndex: 8,
          transform: `perspective(1100px) rotateY(${-arc.rotY * 0.35}deg) translate(${-arc.panX * 0.4}px, 0)`}}>
          <div style={{fontFamily: DISPLAY, fontSize: 210, lineHeight: 0.92, color: GOLD,
            textShadow: '0 14px 50px rgba(0,0,0,0.7)'}}>{fmtNum(count)}{stat.suffix ?? ''}</div>
          <div style={{fontFamily: UI, fontWeight: 600, fontSize: 27, letterSpacing: 4,
            color: 'rgba(255,255,255,0.85)', marginTop: 14}}>{stat.label}</div>
        </div>
      )}
      <Smoke/><Particles n={14}/>
      <PaintStroke at={10} y={106} color={s.accent} width={38} dur={44} dir={s.dir} bend={26}/>
      <PaintSplash at={92} color={s.accent} cx={1700} cy={240} spread={230}/>
      <Kicker text={s.chapter} at={6} arc={arc}/>
      <div style={{position: 'absolute', top: 146, left: 116, zIndex: 10}}>
        <BigHead text={s.head} at={12} size={92} arc={arc}/>
      </div>
      <BrushUnderline at={44} x={122} y={268} w={520} color={GOLD}/>
    </AbsoluteFill>
  );
};

// 12) PHONE UI — phone mockup, notifications pop, text panel
const PhoneUi: React.FC<P> = ({s, arc}) => {
  const fr = arc.fr;
  const {fps} = useVideoConfig();
  const phone = s.phone ?? {title: 'PUBG MOBILE', notes: ['Server band ho raha hai', 'App store se hata diya gaya', 'Lakhon khiladi pareshan']};
  const right = mirror(s);
  const phoneX = right ? 210 : 1920 - 210 - 410;
  const rise = spring({frame: fr - 8, fps, config: {damping: 200}, durationInFrames: 44});
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 72% 36%, #131a20 0%, #070708 74%)', overflow: 'hidden'}}>
      <BgImage src={s.img2} arc={arc} depth={0.4} darken={0.34}/>
      <div style={{position: 'absolute', left: phoneX, top: 128, width: 410, height: 792, zIndex: 7, willChange: 'transform',
        opacity: rise,
        transform: `perspective(1200px) rotateY(${(1 - rise) * (right ? -40 : 40) + arc.rotY * 0.45}deg) translate(${arc.panX * 0.4}px, ${(1 - rise) * 90}px) rotate(${right ? -2 : 2}deg)`,
        background: '#0b0d10', border: '3px solid rgba(255,255,255,0.28)', borderRadius: 52,
        boxShadow: '0 48px 110px rgba(0,0,0,0.88)', overflow: 'hidden'}}>
        {s.img && <Img src={staticFile(s.img)} style={{width: '100%', height: '100%', objectFit: 'cover',
          filter: 'brightness(0.72) saturate(1.05)'}}/>}
        <div style={{position: 'absolute', top: 18, left: '50%', transform: 'translateX(-50%)',
          width: 150, height: 30, borderRadius: 16, background: '#000'}}/>
        <div style={{position: 'absolute', top: 78, width: '100%', textAlign: 'center',
          fontFamily: UI, fontWeight: 700, fontSize: 27, letterSpacing: 4, color: '#fff',
          textShadow: '0 3px 14px rgba(0,0,0,0.8)'}}>{phone.title}</div>
        <div style={{position: 'absolute', top: 150, left: 26, right: 26}}>
          {phone.notes.map((note, i) => {
            const at = 40 + i * 24;
            const p = spring({frame: fr - at, fps, config: {damping: 16, stiffness: 200, mass: 0.8}, durationInFrames: 20});
            return (
              <div key={i} style={{background: 'rgba(18,20,24,0.92)', border: '1px solid rgba(255,255,255,0.16)',
                borderRadius: 20, padding: '18px 22px', marginBottom: 18, opacity: Math.min(1, p * 1.7),
                transform: `translateY(${(1 - p) * -34}px) scale(${0.92 + p * 0.08})`,
                boxShadow: '0 18px 40px rgba(0,0,0,0.55)'}}>
                <div style={{display: 'flex', alignItems: 'center', gap: 11, marginBottom: 7}}>
                  <div style={{width: 13, height: 13, borderRadius: '50%', background: i === 0 ? RED : GOLD}}/>
                  <div style={{fontFamily: UI, fontWeight: 700, fontSize: 19, letterSpacing: 3,
                    color: 'rgba(255,255,255,0.62)'}}>ALERT</div>
                </div>
                <div style={{fontFamily: UI, fontWeight: 600, fontSize: 27, lineHeight: 1.3, color: '#fff'}}>{note}</div>
              </div>
            );
          })}
        </div>
      </div>
      <div style={{position: 'absolute', top: 330, left: right ? 830 : 130, width: 960, zIndex: 10}}>
        <BigHead text={s.head} at={20} size={124} arc={arc}/>
        <div style={{marginTop: 18}}><SubLine text={s.sub} at={48}/></div>
      </div>
      <BrushUnderline at={52} x={right ? 836 : 136} y={560} w={600} color={s.accent}/>
      <PaintStroke at={12} y={124} color={s.accent} width={46} dur={46} dir={s.dir} bend={60}/>
      <PaintSplash at={84} color={s.accent} cx={right ? 1700 : 240} cy={880} spread={250}/>
      <Kicker text={s.chapter} at={6} arc={arc} align={right ? 'right' : 'left'}/>
      <Particles n={14}/>
    </AbsoluteFill>
  );
};

// 13) STAMP BAN — document + headline line + BANNED stamp slam + fire
const StampBan: React.FC<P> = ({s, arc}) => {
  const fr = arc.fr;
  const {fps} = useVideoConfig();
  const stampAt = 62;
  const stampP = spring({frame: fr - stampAt, fps, config: {damping: 15, stiffness: 300, mass: 0.75}, durationInFrames: 16});
  const shake = fr >= stampAt + 4 && fr < stampAt + 11 ? Math.sin((fr - stampAt - 4) * 2.4) * (stampAt + 11 - fr) * 0.9 : 0;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 34%, #1d1013 0%, #070708 74%)', overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: '50%', top: 206, transform: `translateX(-50%) translateY(${shake}px)`, zIndex: 5}}>
        <DocCard src={s.doc ?? s.img} width={840} rotate={-1} delay={4} arc={arc}
          lineY={s.docLineY ?? 0.3} lineAt={s.lineAt ?? 22} lineDur={s.lineDur ?? 36}/>
      </div>
      <Fire/><Smoke/><Halftone opacity={0.1}/><Glitch at={stampAt} dur={12}/>
      <PaintFrame at={8} color="#7a0810"/>
      <PaintSplash at={stampAt} color={RED} cx={960} cy={520} spread={420}/>
      {fr >= stampAt && (
        <div style={{position: 'absolute', left: '50%', top: 512, zIndex: 11,
          transform: `translate(-50%,-50%) perspective(900px) rotateX(${(1 - stampP) * 52}deg) rotate(-8deg) scale(${2.3 - 1.3 * stampP})`,
          opacity: Math.min(1, stampP * 2.2), border: `9px solid ${RED}`, outline: `2px solid ${RED}`, outlineOffset: 7,
          borderRadius: 10, padding: '2px 58px 12px', fontFamily: DISPLAY, fontSize: 140, letterSpacing: 14,
          color: RED, background: 'rgba(12,0,0,0.34)', whiteSpace: 'nowrap'}}>{s.stamp ?? 'BANNED'}</div>
      )}
      <Kicker text={s.chapter} at={6} align="center" arc={arc}/>
      <div style={{position: 'absolute', bottom: 148, width: '100%', zIndex: 10}}>
        <BigHead text={s.head} at={86} size={86} align="center" arc={arc}/>
      </div>
    </AbsoluteFill>
  );
};

// 14) CHAPTER CARD — bara chapter title, paint frame, morph glow
const ChapterCardFx: React.FC<P> = ({s, arc}) => {
  const fr = arc.fr;
  const num = (s.chapter ?? '').match(/\d+/)?.[0];
  const eyebrow = interpolate(fr, [10, 28], [0, 1], {...clamp, easing: ease});
  return (
    <AbsoluteFill style={{background: INK, overflow: 'hidden'}}>
      <BgImage src={s.img} arc={arc} depth={0.6} darken={0.5}/>
      <Shade top={0.62} bottom={0.88}/>
      <div style={{position: 'absolute', left: '50%', top: '44%', width: 980, height: 620, zIndex: 3,
        transform: `translate(-50%,-50%) scale(${1 + Math.sin(fr / 38) * 0.09}) rotate(${Math.sin(fr / 52) * 7}deg)`,
        borderRadius: `${52 + Math.sin(fr / 30) * 12}% ${48 + Math.cos(fr / 34) * 12}% ${55 + Math.sin(fr / 27) * 10}% ${45 + Math.cos(fr / 31) * 10}% / 50% 54% 46% 52%`,
        background: `radial-gradient(ellipse, ${s.accent}38, transparent 70%)`}}/>
      {num && (
        <div style={{position: 'absolute', left: '50%', top: '42%', zIndex: 4,
          transform: `translate(-50%,-50%) perspective(1100px) rotateY(${arc.rotY * 0.5}deg)`,
          fontFamily: DISPLAY, fontSize: 560, lineHeight: 1, color: 'transparent',
          WebkitTextStroke: `3px ${s.accent}55`}}>{num}</div>
      )}
      <Smoke/><Particles n={18}/>
      <PaintFrame at={6} color={s.accent}/>
      <PaintSplash at={40} color={s.accent} cx={300} cy={840} spread={270}/>
      <PaintSplash at={52} color={GOLD} cx={1640} cy={240} spread={270}/>
      <div style={{position: 'absolute', top: 300, width: '100%', textAlign: 'center', zIndex: 10}}>
        <div style={{fontFamily: UI, fontWeight: 700, fontSize: 30, letterSpacing: 14, color: GOLD,
          opacity: eyebrow, transform: `translateY(${(1 - eyebrow) * 16}px)`,
          textShadow: '0 4px 20px rgba(0,0,0,0.8)'}}>{s.chapter}</div>
        <div style={{marginTop: 26}}>
          <BigHead text={s.head} at={24} size={196} align="center" arc={arc}/>
        </div>
        <div style={{marginTop: 22}}><SubLine text={s.sub} at={54} align="center"/></div>
      </div>
      <BrushUnderline at={58} x={660} y={742} w={600} color={s.accent}/>
      <PaintWipe at={s.dur - 34} color="#0a0508" dir={s.dir}/>
    </AbsoluteFill>
  );
};

// 15) DOCUMENT — saboot bara, headline thin red line VO-sync + magnifier pointer
const DocumentFx: React.FC<P> = ({s, arc}) => {
  const fr = arc.fr;
  const {fps} = useVideoConfig();
  const right = mirror(s);
  const lineY = s.docLineY ?? 0.3;
  const lineAt = s.lineAt ?? 30;
  const lp = interpolate(fr, [lineAt, lineAt + (s.lineDur ?? 38)], [0, 1], {...clamp, easing: arcEase});
  const p = spring({frame: fr - 4, fps, config: {damping: 200}, durationInFrames: 38});
  const docW = 900, docH = Math.round((docW - 26) * 0.703) + 26;
  const magX = 13 + (0.06 + lp * 0.88) * (docW - 26);
  const magY = 13 + lineY * (docH - 26);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 36% 36%, #181116 0%, #070708 74%)', overflow: 'hidden'}}>
      <Halftone opacity={0.1}/>
      <div style={{position: 'absolute', left: right ? 1920 - 110 - docW : 110, top: 224, width: docW, zIndex: 5,
        opacity: p, willChange: 'transform',
        transform: `perspective(1250px) rotateY(${(1 - p) * (right ? 38 : -38) + arc.rotY * 0.38}deg) translate(${arc.panX * 0.32}px, ${(1 - p) * 56}px) rotate(${right ? 1 : -1}deg)`}}>
        <div style={{position: 'relative', background: '#f4f1ea', padding: 13, clipPath: tornClip,
          boxShadow: '0 40px 92px rgba(0,0,0,0.82)'}}>
          {(s.doc ?? s.img) && <Img src={staticFile(s.doc ?? s.img!)} style={{width: '100%', display: 'block'}}/>}
          {lp > 0 && (
            <div style={{position: 'absolute', left: '6%', top: `${lineY * 100}%`, height: 5,
              width: `${lp * 88}%`, background: RED, borderRadius: 3,
              boxShadow: '0 0 14px rgba(229,9,20,0.85)'}}/>
          )}
        </div>
        {/* magnifier clipped card ke BAHAR hai taake torn clip use kaate nahi */}
        {lp > 0 && (
          <div style={{position: 'absolute', left: magX - 62, top: magY - 62, width: 124, height: 124, zIndex: 8,
            borderRadius: '50%', border: `6px solid ${RED}`, background: 'rgba(255,255,255,0.08)',
            boxShadow: '0 16px 40px rgba(0,0,0,0.5), inset 0 0 30px rgba(229,9,20,0.18)'}}>
            <div style={{position: 'absolute', right: -34, bottom: -30, width: 62, height: 15, borderRadius: 8,
              background: '#2a2a2e', transform: 'rotate(45deg)', transformOrigin: 'left center'}}/>
          </div>
        )}
        <div style={{display: 'flex', alignItems: 'center', gap: 13, marginTop: 18,
          justifyContent: right ? 'flex-end' : 'flex-start'}}>
          <div style={{width: 11, height: 11, borderRadius: '50%', background: RED}}/>
          <div style={{fontFamily: UI, fontWeight: 700, fontSize: 26, letterSpacing: 4, color: '#fff'}}>SABOOT — ASAL DOCUMENT</div>
        </div>
      </div>
      <div style={{position: 'absolute', top: 340, left: right ? 120 : 1130, width: 700, zIndex: 10}}>
        <BigHead text={s.head} at={26} size={104} arc={arc}/>
        <div style={{marginTop: 16}}><SubLine text={s.sub} at={54}/></div>
      </div>
      <BrushUnderline at={60} x={right ? 126 : 1136} y={552} w={520} color={GOLD}/>
      <Smoke/>
      <PaintStroke at={10} y={128} color={s.accent} width={46} dur={46} dir={s.dir} bend={60}/>
      <PaintSplash at={lineAt + 40} color={RED} cx={right ? 420 : 1520} cy={860} spread={260}/>
      <Kicker text={s.chapter} at={6} arc={arc} align={right ? 'right' : 'left'}/>
      <Particles n={14}/>
    </AbsoluteFill>
  );
};

export const EFFECT_RENDERERS: Record<EffectId, React.FC<P>> = {
  'painting-reveal': PaintingReveal,
  'evidence-board': EvidenceBoard,
  'ink-splash-logo': InkSplashLogo,
  'spotlight': Spotlight,
  'paper-tear': PaperTearFx,
  'counter': CounterFx,
  'map-zoom': MapZoom,
  'newspaper-collage': NewspaperCollage,
  'split-comparison': SplitComparison,
  'timeline': TimelineFx,
  'chart': ChartFx,
  'phone-ui': PhoneUi,
  'stamp-ban': StampBan,
  'chapter-card': ChapterCardFx,
  'document': DocumentFx,
};

// Har effect ka apna SFX (motion se match, subtle). Brush/painting par KOI SFX
// nahi (user order) — painting-reveal + ink-splash-logo khaali hain.
// at = scene-local frame jahan motion land hota hai.
export const EFFECT_SFX: Record<EffectId, {src: string; at: number; volume: number} | null> = {
  'painting-reveal': null,
  'evidence-board': {src: 'sfx/earshot/click__soft.wav', at: 36, volume: 0.3},
  'ink-splash-logo': null,
  'spotlight': {src: 'sfx/earshot/fit__whoosh.short__bamboo_swish.wav', at: 8, volume: 0.16},
  'paper-tear': {src: 'sfx/earshot/swipe__paper.wav', at: 10, volume: 0.32},
  'counter': {src: 'sfx/chart_up.wav', at: 28, volume: 0.16},
  'map-zoom': {src: 'sfx/earshot/fit__whoosh.short__bamboo_swish.wav', at: 20, volume: 0.15},
  'newspaper-collage': {src: 'sfx/earshot/swipe__paper.wav', at: 18, volume: 0.26},
  'split-comparison': {src: 'sfx/earshot/glitch__burst.wav', at: 44, volume: 0.2},
  'timeline': {src: 'sfx/earshot/hover_tick__ping.wav', at: 34, volume: 0.22},
  'chart': {src: 'sfx/chart_up.wav', at: 30, volume: 0.15},
  'phone-ui': {src: 'sfx/earshot/notify__m1.wav', at: 42, volume: 0.3},
  'stamp-ban': {src: 'sfx/earshot/impact__deep.wav', at: 66, volume: 0.45},
  'chapter-card': {src: 'sfx/earshot/logo_sting__whoosh_glass.wav', at: 22, volume: 0.22},
  'document': {src: 'sfx/earshot/shutter__snap.wav', at: 30, volume: 0.24},
};

export {useArc, alignOf};
