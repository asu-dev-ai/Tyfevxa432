// Shared engine primitives — camera arc, painter, atmosphere, text, doc card.
// PERFORMANCE BUDGET (15-min film, GitHub sliced render):
//  - blur SIRF entry/exit par (ArcScene 24f in / 18f out, BgImage focus-pull 30f),
//    2px steps mein quantized; scene ke beech mein filter: undefined (transform only)
//  - depth beech mein scale/translate/opacity se, continuous blur se NAHI
//    (v7 ka har-frame bgBlur hi 30s=22min ki bari wajah tha)
//  - koi backdrop-filter nahi, koi full-screen feTurbulence nahi,
//    smoke/fire/blob = radial-gradient (filter blur nahi), particles bina shadow
//  - will-change: transform sirf arc wrapper + bare layers par
import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {evolvePath} from '@remotion/paths';
import {brushRibbon, sampleCubic} from '../pubg-test-v7/vendor/brush';

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const ease = Easing.bezier(0.16, 1, 0.3, 1);
export const arcEase = Easing.bezier(0.45, 0.05, 0.25, 1); // lamba smooth arc
export const DISPLAY = "'Bebas Neue', sans-serif";
export const UI = "'Inter', sans-serif";
export const RED = '#E50914';
export const GOLD = '#FFD200';
export const INK = '#070708';
export const ACCENTS = ['#E50914', '#FFD200', '#C8102E', '#2e9bdc', '#ff7a1a', '#8f0a12'];
export const tornClip =
  'polygon(1% 2%, 12% 0%, 30% 1.5%, 52% 0%, 74% 1.8%, 92% 0.4%, 99% 3%, 100% 22%, 98.6% 48%, 100% 74%, 98.8% 96%, 88% 100%, 64% 98.4%, 40% 100%, 18% 98.6%, 2% 100%, 0% 82%, 1.2% 54%, 0% 28%)';
const q2 = (v: number) => Math.round(v / 2) * 2; // blur quantize: repaint steps kam

export interface Arc {
  fr: number; dur: number; dir: 1 | -1; cam: number;
  rotY: number; rotX: number; panX: number; panY: number; zoom: number;
  focusBlur: number; // sirf pehle 30f, phir 0
}
// Scene ke ANDAR breathing arc: left/right sway + zoom in/out, arc adjust hota rehta.
export const useArc = (dur: number, dir: 1 | -1 = 1, sweep = 24): Arc => {
  const fr = useCurrentFrame();
  const cam = interpolate(fr, [0, Math.max(1, dur)], [0, 1], {...clamp, easing: arcEase});
  const sway = Math.sin(cam * Math.PI * 2);
  return {
    fr, dur, dir, cam,
    rotY: dir * (interpolate(cam, [0, 1], [-sweep / 2, sweep / 2]) + sway * 2.4),
    rotX: interpolate(cam, [0, 1], [3.5, -2.5]) + Math.cos(cam * Math.PI * 2) * 1.1,
    panX: dir * (interpolate(cam, [0, 1], [56, -64]) + sway * 22),
    panY: interpolate(cam, [0, 1], [18, -20]) + Math.cos(cam * Math.PI * 2) * 10,
    zoom: 1.03 + Math.sin(cam * Math.PI) * 0.07 + cam * 0.05,
    focusBlur: q2(interpolate(fr, [0, 30], [8, 0], clamp)),
  };
};
// Layer transform: depth factor se parallax (bg 0.55, mid 0.8, fg 1.15)
export const layerT = (a: Arc, depth = 1, extraScale = 1) =>
  `perspective(1300px) rotateY(${a.rotY * depth}deg) rotateX(${a.rotX * depth}deg) ` +
  `translate(${a.panX * depth}px, ${a.panY * depth}px) scale(${(1 + (a.zoom - 1) * depth) * extraScale})`;

// ---- CAMERA ARC transition: camera scene ke andar ghus kar aata hai ----
// Enter: bara scale + blur + rotateY sweep (dir alternate) + pan, settle.
// Exit: aur andar zoom + blur + fade. Beech mein koi filter nahi.
export const ArcScene: React.FC<{
  dur: number; dir?: 1 | -1; first?: boolean; last?: boolean; children: React.ReactNode;
}> = ({dur, dir = 1, first = false, last = false, children}) => {
  const fr = useCurrentFrame();
  const enter = first ? 1 : interpolate(fr, [0, 24], [0, 1], {...clamp, easing: arcEase});
  const exit = last ? 0 : interpolate(fr, [dur - 18, dur], [0, 1], {...clamp, easing: arcEase});
  const scale = 1 + (1 - enter) * 0.8 + exit * 0.5;
  const rotY = dir * ((1 - enter) * -32 + exit * 18);
  const panX = dir * ((1 - enter) * -240 + exit * 170);
  const blur = q2((1 - enter) * 14 + exit * 12);
  const opacity = Math.min(1, enter * 1.7) * (1 - exit * 0.92);
  return (
    <AbsoluteFill style={{
      overflow: 'hidden', opacity, willChange: 'transform',
      transform: `perspective(1250px) rotateY(${rotY}deg) rotateX(${(1 - enter) * 6 - exit * 4}deg) translate(${panX}px, ${(1 - enter) * 60 - exit * 50}px) scale(${scale})`,
      filter: blur > 0 ? `blur(${blur}px)` : undefined,
    }}>{children}</AbsoluteFill>
  );
};

// ---- Background image plane: arc parallax + entry focus-pull (blur sirf shuru mein) ----
export const BgImage: React.FC<{
  src?: string; arc: Arc; depth?: number; darken?: number; pos?: string; extraScale?: number;
}> = ({src, arc, depth = 0.7, darken = 0.82, pos = '50% 50%', extraScale = 1}) => {
  if (!src) return <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 38%, #1a1216 0%, #070708 72%)'}}/>;
  const blur = arc.focusBlur;
  return (
    <div style={{position: 'absolute', inset: -120, willChange: 'transform', transform: layerT(arc, depth, extraScale)}}>
      <Img src={staticFile(src)} style={{
        width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos,
        filter: `brightness(${darken}) saturate(1.1) contrast(1.08)${blur > 0 ? ` blur(${blur}px)` : ''}`,
      }}/>
    </div>
  );
};

export const Shade: React.FC<{top?: number; bottom?: number}> = ({top = 0.5, bottom = 0.9}) => (
  <AbsoluteFill style={{pointerEvents: 'none',
    background: `linear-gradient(to top, rgba(0,0,0,${bottom}) 0%, transparent 42%), linear-gradient(to bottom, rgba(0,0,0,${top}), transparent 24%)`}}/>
);

// Cheap grain: CSS dots, 4-step jump — feTurbulence nahi.
export const Grain: React.FC = () => {
  const fr = useCurrentFrame();
  const step = Math.floor(fr / 3) % 4;
  return <AbsoluteFill style={{opacity: 0.045, pointerEvents: 'none',
    backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.9) 1px, transparent 1.6px)',
    backgroundSize: '5px 5px', transform: `translate(${step * 2}px, ${step * 3}px)`}}/>;
};
export const Grade: React.FC = () => (<>
  <AbsoluteFill style={{background: 'linear-gradient(160deg, rgba(20,60,66,0.10) 0%, transparent 45%, rgba(90,10,14,0.10) 100%)', pointerEvents: 'none'}}/>
  <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 56%, rgba(0,0,0,0.6) 100%)', pointerEvents: 'none'}}/>
</>);

export const Particles: React.FC<{n?: number; tint?: string}> = ({n = 20, tint = '255,190,120'}) => {
  const fr = useCurrentFrame();
  return <AbsoluteFill style={{pointerEvents: 'none', overflow: 'hidden'}}>
    {Array.from({length: n}, (_, i) => {
      const x0 = (i * 173) % 1920, y0 = (i * 291) % 1080, sp = 0.25 + (i % 5) * 0.16, sz = 2 + (i % 4);
      const y = ((y0 - fr * sp) % 1120 + 1120) % 1120 - 20;
      const x = x0 + Math.sin((fr + i * 40) / 46) * 24;
      return <div key={i} style={{position: 'absolute', left: x, top: y, width: sz, height: sz, borderRadius: '50%',
        background: `rgba(${tint},${0.16 + (i % 4) * 0.09})`}}/>;
    })}
  </AbsoluteFill>;
};

export const Halftone: React.FC<{opacity?: number}> = ({opacity = 0.14}) => (
  <AbsoluteFill style={{pointerEvents: 'none', opacity: opacity * 0.55,
    backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.9) 1.6px, transparent 2.2px)', backgroundSize: '14px 14px'}}/>
);

export const Smoke: React.FC<{tint?: string}> = ({tint = 'rgba(16,16,20,0.6)'}) => {
  const fr = useCurrentFrame();
  return <AbsoluteFill style={{pointerEvents: 'none', overflow: 'hidden'}}>
    {Array.from({length: 4}, (_, i) => {
      const x = ((i * 560 + fr * (0.7 + i * 0.22)) % 2700) - 560;
      const y = 600 + (i % 3) * 140 + Math.sin(fr / 44 + i * 2) * 24;
      return <div key={i} style={{position: 'absolute', left: x, top: y, width: 820, height: 340, borderRadius: '50%',
        background: `radial-gradient(ellipse, ${tint}, transparent 70%)`}}/>;
    })}
  </AbsoluteFill>;
};

export const Fire: React.FC = () => {
  const fr = useCurrentFrame();
  return <AbsoluteFill style={{pointerEvents: 'none', overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: 0, right: 0, bottom: -140, height: 430,
      background: `radial-gradient(ellipse 70% 100% at 50% 100%, rgba(255,90,10,${0.3 + Math.sin(fr / 6) * 0.07}), rgba(200,20,10,0.14) 55%, transparent 78%)`}}/>
    {Array.from({length: 26}, (_, i) => {
      const x0 = (i * 211) % 1920, sp = 1.1 + (i % 5) * 0.5;
      const y = 1120 - ((fr * sp + i * 173) % 980);
      const x = x0 + Math.sin((fr + i * 31) / 22) * 32;
      const s = 2 + (i % 4);
      return <div key={i} style={{position: 'absolute', left: x, top: y, width: s, height: s * 1.7, borderRadius: '50%',
        background: i % 3 === 0 ? GOLD : '#ff7a1a', opacity: 0.9}}/>;
    })}
  </AbsoluteFill>;
};

export const Glitch: React.FC<{at: number; dur?: number}> = ({at, dur = 12}) => {
  const fr = useCurrentFrame();
  if (fr < at || fr > at + dur) return null;
  const seed = fr * 37;
  return <AbsoluteFill style={{pointerEvents: 'none', overflow: 'hidden', mixBlendMode: 'screen', zIndex: 14}}>
    {Array.from({length: 8}, (_, i) => (
      <div key={i} style={{position: 'absolute', left: ((seed * (i + 3)) % 220) - 110, top: (seed + i * 149) % 1000,
        width: '110%', height: 8 + (i % 4) * 9,
        background: i % 3 === 0 ? 'rgba(229,9,20,0.32)' : i % 3 === 1 ? 'rgba(0,210,255,0.27)' : 'rgba(255,255,255,0.2)'}}/>
    ))}
  </AbsoluteFill>;
};

export const Shards: React.FC<{at: number; cx?: number; cy?: number}> = ({at, cx = 960, cy = 452}) => {
  const fr = useCurrentFrame();
  const p = interpolate(fr, [at, at + 44], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  if (p <= 0 || p >= 1) return null;
  return <AbsoluteFill style={{pointerEvents: 'none', overflow: 'hidden', zIndex: 13}}>
    {Array.from({length: 22}, (_, i) => {
      const ang = (i / 22) * Math.PI * 2 + (i % 5) * 0.2;
      const dist = p * (330 + ((i * 97) % 400));
      const s = 14 + ((i * 61) % 38);
      return <div key={i} style={{position: 'absolute',
        left: cx + Math.cos(ang) * dist * 1.5, top: cy + Math.sin(ang) * dist * 0.72 + p * p * 120,
        width: s, height: s * 0.6, background: i % 4 === 0 ? 'rgba(255,210,0,0.85)' : 'rgba(220,30,46,0.85)',
        clipPath: 'polygon(0 0, 100% 22%, 72% 100%, 8% 78%)',
        opacity: (1 - p) * 0.95, transform: `rotate(${p * (180 + i * 37)}deg)`}}/>;
    })}
  </AbsoluteFill>;
};

// Ink/paint wipe band — scene entry par (morph/brush wipe family)
export const PaintWipe: React.FC<{at?: number; color?: string; dir?: 1 | -1}> = ({at = 0, color = '#0a0a0c', dir = 1}) => {
  const fr = useCurrentFrame();
  const p = interpolate(fr, [at, at + 28], [0, 1], {...clamp, easing: arcEase});
  if (p <= 0 || p >= 1) return null;
  const x = dir === 1 ? interpolate(p, [0, 1], [-70, 115]) : interpolate(p, [0, 1], [115, -70]);
  return <AbsoluteFill style={{pointerEvents: 'none', overflow: 'hidden', zIndex: 15}}>
    <div style={{position: 'absolute', top: -120, bottom: -120, left: `${x}%`, width: '60%', background: color,
      transform: `skewX(${-13 * dir}deg)`, opacity: 0.95,
      clipPath: 'polygon(6% 0, 100% 0, 94% 100%, 0 100%, 3% 78%, 0 52%, 4% 26%)'}}/>
  </AbsoluteFill>;
};

// ================= PAINTER — visible brush tip + drips, har scene mein =================
// Ribbon shape hi brush feel deti hai; turbulence filter jaan-boojh kar nahi
// (full-width stroke par feTurbulence = render killer). Tip draw ke dauraan dikhta hai.
export const PaintStroke: React.FC<{
  at: number; y: number; color: string; width?: number; dur?: number;
  dir?: 1 | -1; bend?: number; opacity?: number; z?: number;
}> = ({at, y, color, width = 50, dur = 44, dir = 1, bend = 60, opacity = 0.9, z = 6}) => {
  const fr = useCurrentFrame();
  const p = interpolate(fr, [at, at + dur], [0, 1], {...clamp, easing: arcEase});
  if (p <= 0) return null;
  const x0 = dir === 1 ? -260 : 2180, x1 = dir === 1 ? 2180 : -260;
  const spine = sampleCubic({x: x0, y}, {x: 640, y: y + bend * dir}, {x: 1280, y: y - bend * dir}, {x: x1, y: y + bend * 0.4}, 48);
  const d = brushRibbon(spine, {strokeWidth: width, pressure: 0.95, release: 0.35, progress: p});
  const tip = spine[Math.min(spine.length - 1, Math.floor(p * (spine.length - 1)))];
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: z}}>
      <path d={d} fill={color} opacity={opacity}/>
      <path d={d} fill="rgba(255,255,255,0.13)" opacity={opacity} transform="translate(0,-5) scale(1,0.94)"/>
      {p < 1 && (
        <g transform={`translate(${tip.x},${tip.y}) rotate(${dir === 1 ? -32 : 212})`}>
          <rect x={-8} y={-150} width={16} height={118} rx={7} fill="#8a5a2b"/>
          <rect x={-13} y={-38} width={26} height={24} fill="#c9ccd4"/>
          <path d="M -14 -14 L 14 -14 L 4 16 Q 0 24 -4 16 Z" fill={color}/>
        </g>
      )}
      {Array.from({length: 6}, (_, i) => {
        const dp = interpolate(fr, [at + dur * 0.4 + i * 5, at + dur + 24 + i * 5], [0, 1], clamp);
        return dp > 0 ? <circle key={i} cx={280 + i * 260} cy={y + width * 0.4 + dp * (42 + i * 8)}
          r={5 + (i % 3) * 2.4} fill={color} opacity={opacity * (1 - dp * 0.5)}/> : null;
      })}
    </svg>
  );
};

export const PaintSplash: React.FC<{at: number; color: string; cx: number; cy: number; spread?: number}> =
({at, color, cx, cy, spread = 320}) => {
  const fr = useCurrentFrame();
  const p = interpolate(fr, [at, at + 28], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  if (p <= 0) return null;
  return <AbsoluteFill style={{pointerEvents: 'none', overflow: 'hidden', zIndex: 5}}>
    {Array.from({length: 18}, (_, i) => {
      const ang = (i / 18) * Math.PI * 2 + (i % 4) * 0.3;
      const r = p * (56 + ((i * 113) % spread));
      const sz = (8 + ((i * 67) % 40)) * p;
      return <div key={i} style={{position: 'absolute',
        left: cx + Math.cos(ang) * r * 1.5 - sz / 2, top: cy + Math.sin(ang) * r * 0.66 - sz / 2,
        width: sz, height: sz * 0.8, borderRadius: '58% 42% 55% 45%/48% 60% 40% 52%',
        background: color, opacity: 0.78 * (1 - p * 0.25), transform: `rotate(${i * 41}deg)`}}/>;
    })}
  </AbsoluteFill>;
};

export const PaintFrame: React.FC<{at: number; color: string}> = ({at, color}) => (<>
  <PaintStroke at={at} y={24} color={color} width={58} dur={38} bend={16} opacity={0.82}/>
  <PaintStroke at={at + 8} y={1056} color={color} width={58} dur={38} dir={-1} bend={16} opacity={0.82}/>
</>);

// Brush underline — text ke neeche painter stroke (tip ke saath)
export const BrushUnderline: React.FC<{at: number; x: number; y: number; w: number; color: string}> =
({at, x, y, w, color}) => {
  const fr = useCurrentFrame();
  const p = interpolate(fr, [at, at + 26], [0, 1], {...clamp, easing: arcEase});
  if (p <= 0) return null;
  const spine = sampleCubic({x, y}, {x: x + w * 0.33, y: y - 7}, {x: x + w * 0.66, y: y + 7}, {x: x + w, y: y - 3}, 36);
  const d = brushRibbon(spine, {strokeWidth: 14, pressure: 1, release: 0.2, progress: p});
  const tip = spine[Math.min(spine.length - 1, Math.floor(p * (spine.length - 1)))];
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 9}}>
      <path d={d} fill={color} opacity={0.95}/>
      {p < 1 && (
        <g transform={`translate(${tip.x},${tip.y}) rotate(-32)`}>
          <rect x={-6} y={-104} width={12} height={82} rx={6} fill="#8a5a2b"/>
          <rect x={-10} y={-27} width={20} height={17} fill="#c9ccd4"/>
          <path d="M -10 -10 L 10 -10 L 3 12 Q 0 18 -3 12 Z" fill={color}/>
        </g>
      )}
    </svg>
  );
};

// ================= TEXT (caption ke ilawa — in par effects chalte hain) =================
export const Kicker: React.FC<{text?: string; at?: number; align?: 'left' | 'center' | 'right'; arc?: Arc}> =
({text, at = 8, align = 'left', arc}) => {
  const fr = useCurrentFrame();
  if (!text) return null;
  const p = interpolate(fr, [at, at + 16], [0, 1], {...clamp, easing: ease});
  const line = interpolate(fr, [at, at + 20], [0, 44], {...clamp, easing: ease});
  return (
    <div style={{position: 'absolute', top: 78, left: align === 'left' ? 116 : 0, right: align === 'right' ? 116 : undefined,
      width: align === 'center' ? '100%' : undefined, display: 'flex', alignItems: 'center', gap: 16,
      justifyContent: align === 'center' ? 'center' : align === 'right' ? 'flex-end' : 'flex-start',
      opacity: p, zIndex: 10, willChange: 'transform',
      transform: `translateY(${(1 - p) * 14}px) perspective(900px) rotateY(${arc ? arc.rotY * 0.35 : Math.sin(fr / 46) * 7}deg)`}}>
      <div style={{width: line, height: 3, background: RED, boxShadow: '0 0 12px rgba(229,9,20,0.8)'}}/>
      <div style={{fontFamily: UI, fontWeight: 600, fontSize: 25, color: 'rgba(255,255,255,0.9)',
        letterSpacing: 7, textShadow: '-2px 0 rgba(229,9,20,0.45), 2px 0 rgba(0,210,255,0.35)'}}>{text}</div>
    </div>
  );
};

// Bara headline: masked rise + arc tilt. size data ke head length se auto-shrink.
export const BigHead: React.FC<{
  text?: string; at?: number; size?: number; align?: 'left' | 'center' | 'right';
  arc?: Arc; color?: string; maxWidth?: number;
}> = ({text, at = 16, size = 132, align = 'left', arc, color = '#fff', maxWidth = 1500}) => {
  const fr = useCurrentFrame();
  if (!text) return null;
  const p = interpolate(fr, [at, at + 24], [0, 1], {...clamp, easing: ease});
  const fit = text.length > 22 ? Math.min(size, Math.floor(2400 / text.length) + 34) : size;
  return (
    <div style={{overflow: 'hidden', maxWidth, marginLeft: align === 'center' ? 'auto' : undefined,
      marginRight: align === 'center' || align === 'right' ? 'auto' : undefined,
      textAlign: align, willChange: 'transform',
      transform: `perspective(1100px) rotateY(${arc ? -arc.rotY * 0.3 : 0}deg)`}}>
      <div style={{fontFamily: DISPLAY, fontSize: fit, lineHeight: 0.96, letterSpacing: 3, color,
        transform: `translateY(${(1 - p) * 108}%)`, textShadow: '0 10px 44px rgba(0,0,0,0.65)'}}>{text}</div>
    </div>
  );
};

export const SubLine: React.FC<{text?: string; at?: number; align?: 'left' | 'center' | 'right'}> =
({text, at = 40, align = 'left'}) => {
  const fr = useCurrentFrame();
  if (!text) return null;
  const p = interpolate(fr, [at, at + 18], [0, 1], {...clamp, easing: ease});
  return <div style={{fontFamily: UI, fontWeight: 600, fontSize: 30, letterSpacing: 5,
    color: 'rgba(255,255,255,0.85)', textAlign: align, opacity: p,
    transform: `translateY(${(1 - p) * 18}px)`, textShadow: '0 4px 20px rgba(0,0,0,0.7)'}}>{text}</div>;
};

// ================= SABOOT DOCUMENT + headline thin red line (VO sync) =================
// Line doc ke andar headline par left->right chalti hai; lineAt/lineDur data se
// VO word timing par set hota hai. Leading dot + halki glow, line patli (5px).
export const DocCard: React.FC<{
  src?: string; width: number; rotate?: number; delay?: number; arc?: Arc; depth?: number;
  lineY?: number; lineAt?: number; lineDur?: number; label?: string; labelRight?: boolean;
}> = ({src, width, rotate = 0, delay = 4, arc, depth = 0.9, lineY, lineAt = 30, lineDur = 36, label, labelRight}) => {
  const fr = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame: fr - delay, fps, config: {damping: 200}, durationInFrames: 36});
  const lp = interpolate(fr, [lineAt, lineAt + lineDur], [0, 1], {...clamp, easing: arcEase});
  if (!src) return null;
  return (
    <div style={{width, opacity: p, willChange: 'transform',
      transform: `perspective(1200px) rotateY(${(1 - p) * -38 + (arc ? arc.rotY * 0.4 * depth : 0)}deg) translate(${arc ? arc.panX * 0.35 * depth : 0}px, ${(1 - p) * 56}px) rotate(${rotate}deg)`}}>
      <div style={{position: 'relative', background: '#f4f1ea', padding: 13, clipPath: tornClip,
        boxShadow: '0 36px 80px rgba(0,0,0,0.78)'}}>
        <Img src={staticFile(src)} style={{width: '100%', display: 'block'}}/>
        {lineY !== undefined && lp > 0 && (
          <>
            <div style={{position: 'absolute', left: '6%', top: `${lineY * 100}%`, height: 5,
              width: `${lp * 88}%`, background: RED, borderRadius: 3,
              boxShadow: '0 0 14px rgba(229,9,20,0.85)'}}/>
            <div style={{position: 'absolute', left: `calc(6% + ${lp * 88}% - 8px)`, top: `calc(${lineY * 100}% - 6px)`,
              width: 16, height: 16, borderRadius: '50%', background: RED,
              boxShadow: '0 0 18px rgba(229,9,20,0.95)', border: '3px solid #fff'}}/>
          </>
        )}
      </div>
      {label && (
        <div style={{display: 'flex', alignItems: 'center', gap: 13, marginTop: 18,
          justifyContent: labelRight ? 'flex-end' : 'flex-start'}}>
          <div style={{width: 11, height: 11, borderRadius: '50%', background: RED}}/>
          <div style={{fontFamily: UI, fontWeight: 700, fontSize: 26, letterSpacing: 4, color: '#fff',
            textShadow: '0 3px 14px rgba(0,0,0,0.8)'}}>{label}</div>
        </div>
      )}
    </div>
  );
};

export const PushPin: React.FC<{x: number; y: number; at: number}> = ({x, y, at}) => {
  const fr = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (fr < at) return null;
  const p = spring({frame: fr - at, fps, config: {damping: 17, stiffness: 240, mass: 0.7}, durationInFrames: 16});
  return <div style={{position: 'absolute', left: x - 16, top: y - 16, width: 32, height: 32, borderRadius: '50%', zIndex: 7,
    background: 'radial-gradient(circle at 35% 30%, #ff9a8a, #c0271c 52%, #5c0e09)',
    boxShadow: '5px 9px 10px rgba(0,0,0,0.55)',
    transform: `translateY(${(1 - p) * -80}px) scale(${0.7 + 0.3 * p})`}}/>;
};

// Dhaga (red string) do points ke beech, evolvePath se draw hota hai
export const Dhaga: React.FC<{d: string; at: number; dur?: number; color?: string; width?: number}> =
({d, at, dur = 56, color = '#C8102E', width = 5}) => {
  const fr = useCurrentFrame();
  const p = interpolate(fr, [at, at + dur], [0, 1], {...clamp, easing: arcEase});
  if (p <= 0) return null;
  const ev = evolvePath(p, d);
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, zIndex: 6, pointerEvents: 'none'}}>
      <path d={d} fill="none" stroke="rgba(0,0,0,0.55)" strokeWidth={width + 2}
        strokeDasharray={ev.strokeDasharray} strokeDashoffset={ev.strokeDashoffset} transform="translate(0,6)"/>
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round"
        strokeDasharray={ev.strokeDasharray} strokeDashoffset={ev.strokeDashoffset}/>
    </svg>
  );
};

export const fmtNum = (v: number) => Math.round(v).toLocaleString('en-US');
