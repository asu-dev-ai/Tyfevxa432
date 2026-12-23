import React from 'react';
import {FX} from '../ftx-short/theme';

// Our own drawn recreations — no copied assets. Simple geometric SVG marks
// in the house style (flat fills, round caps), used inside animated cards.

/** Red rounded play badge (drawn, not the YouTube logo asset). */
export const PlayBadge: React.FC<{size?: number; radius?: number}> = ({size = 54, radius = 14}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <rect x={4} y={10} width={92} height={80} rx={radius} fill="#E62117" />
    <path d="M 40 32 L 70 50 L 40 68 Z" fill="#FFFFFF" />
  </svg>
);

/** Shorts-style play glyph: rounded rect with a lightning-ish play notch. */
export const ShortsGlyph: React.FC<{size?: number; color?: string}> = ({size = 46, color = FX.red}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <rect x={22} y={6} width={56} height={88} rx={16} fill="none" stroke={color} strokeWidth={8} />
    <path d="M 42 36 L 64 50 L 42 64 Z" fill={color} />
  </svg>
);

export const PersonIcon: React.FC<{size?: number; color?: string}> = ({size = 44, color = FX.cyan}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <circle cx={50} cy={32} r={17} fill={color} />
    <path d="M 22 88 C 22 62 36 54 50 54 C 64 54 78 62 78 88 Z" fill={color} />
  </svg>
);

export const ClockIcon: React.FC<{size?: number; color?: string; handDeg?: number}> = ({size = 44, color = FX.gold, handDeg = 0}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <circle cx={50} cy={50} r={42} fill="none" stroke={color} strokeWidth={8} />
    <line x1={50} y1={50} x2={50} y2={28} stroke={color} strokeWidth={8} strokeLinecap="round" transform={`rotate(${handDeg} 50 50)`} />
    <line x1={50} y1={50} x2={66} y2={58} stroke={color} strokeWidth={8} strokeLinecap="round" transform={`rotate(${handDeg} 50 50)`} />
  </svg>
);

export const ShieldCheck: React.FC<{size?: number; color?: string}> = ({size = 54, color = FX.money}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M 50 6 L 86 18 V 48 C 86 72 70 86 50 95 C 30 86 14 72 14 48 V 18 Z" fill={color} opacity={0.22} />
    <path d="M 50 6 L 86 18 V 48 C 86 72 70 86 50 95 C 30 86 14 72 14 48 V 18 Z" fill="none" stroke={color} strokeWidth={6} />
    <path d="M 33 51 L 45 63 L 68 38" fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const FlagIcon: React.FC<{size?: number; color?: string}> = ({size = 44, color = FX.red}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <line x1={24} y1={8} x2={24} y2={94} stroke={FX.dim} strokeWidth={7} strokeLinecap="round" />
    <path d="M 24 12 L 80 24 L 24 40 Z" fill={color} />
  </svg>
);

/** Stick-figure runner — two leg/arm poses crossfaded by phase (0..1). */
export const Runner: React.FC<{size?: number; color?: string; phase?: number}> = ({size = 120, color = FX.ink, phase = 0}) => {
  const swing = Math.sin(phase * Math.PI * 2);
  const bob = Math.abs(Math.cos(phase * Math.PI * 2)) * -5;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      <g transform={`translate(0 ${bob})`}>
        <circle cx={58} cy={16} r={9} fill={color} />
        <line x1={54} y1={26} x2={44} y2={52} stroke={color} strokeWidth={8} strokeLinecap="round" />
        {/* arms */}
        <line x1={50} y1={34} x2={50 + swing * 16} y2={50} stroke={color} strokeWidth={7} strokeLinecap="round" />
        <line x1={50} y1={34} x2={50 - swing * 16} y2={48} stroke={color} strokeWidth={7} strokeLinecap="round" />
        {/* legs */}
        <line x1={44} y1={52} x2={44 - swing * 18} y2={72} stroke={color} strokeWidth={8} strokeLinecap="round" />
        <line x1={44 - swing * 18} y1={72} x2={44 - swing * 24} y2={88} stroke={color} strokeWidth={8} strokeLinecap="round" />
        <line x1={44} y1={52} x2={44 + swing * 18} y2={70} stroke={color} strokeWidth={8} strokeLinecap="round" />
        <line x1={44 + swing * 18} y1={70} x2={44 + swing * 26} y2={84} stroke={color} strokeWidth={8} strokeLinecap="round" />
      </g>
    </svg>
  );
};

/** A generic video-thumbnail card (our own drawing) — the "template" clone. */
export const CloneCard: React.FC<{w?: number; h?: number; dim?: boolean; badge?: string}> = ({w = 300, h = 300, dim = false, badge}) => (
  <div style={{width: w, height: h, borderRadius: 18, overflow: 'hidden', background: FX.panel2, border: `3px solid ${FX.panelEdge}`, boxSizing: 'border-box', opacity: dim ? 0.55 : 1}}>
    <div style={{height: '58%', background: 'linear-gradient(135deg, #1B2740, #101623)', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative'}}>
      <div style={{width: 74, height: 74, borderRadius: '50%', background: 'rgba(244,241,232,0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <svg width={34} height={34} viewBox="0 0 100 100"><path d="M 34 24 L 76 50 L 34 76 Z" fill={FX.ink} /></svg>
      </div>
      <div style={{position: 'absolute', bottom: 10, right: 12, background: 'rgba(0,0,0,0.65)', color: FX.ink, fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 19, padding: '3px 9px', borderRadius: 6}}>12:48</div>
    </div>
    <div style={{padding: '16px 18px'}}>
      <div style={{height: 17, borderRadius: 8, background: '#33456B', width: '92%'}} />
      <div style={{height: 17, borderRadius: 8, background: '#26334F', width: '64%', marginTop: 11}} />
      {badge ? (
        <div style={{marginTop: 14, display: 'inline-block', background: 'rgba(240,161,60,0.14)', border: `2px solid ${FX.amber}`, color: FX.amber, fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 18, letterSpacing: 2, padding: '5px 12px', borderRadius: 8}}>{badge}</div>
      ) : null}
    </div>
  </div>
);

/** AI processor-chip glyph — our own drawing for the "AI is not banned" beat. */
export const AiChip: React.FC<{size?: number; color?: string}> = ({size = 40, color = FX.money}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    {[26, 50, 74].map((p) => (
      <React.Fragment key={p}>
        <line x1={p} y1={4} x2={p} y2={20} stroke={color} strokeWidth={6} strokeLinecap="round" />
        <line x1={p} y1={80} x2={p} y2={96} stroke={color} strokeWidth={6} strokeLinecap="round" />
        <line x1={4} y1={p} x2={20} y2={p} stroke={color} strokeWidth={6} strokeLinecap="round" />
        <line x1={80} y1={p} x2={96} y2={p} stroke={color} strokeWidth={6} strokeLinecap="round" />
      </React.Fragment>
    ))}
    <rect x={20} y={20} width={60} height={60} rx={12} fill="none" stroke={color} strokeWidth={6} />
    <text x={50} y={63} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={900} fontSize={30} fill={color}>AI</text>
  </svg>
);

/** On/off toggle switch. */
export const Toggle: React.FC<{on: boolean; w?: number}> = ({on, w = 128}) => {
  const h = w * 0.52;
  return (
    <div style={{width: w, height: h, borderRadius: 999, background: on ? 'rgba(62,217,126,0.25)' : 'rgba(229,72,77,0.22)', border: `3px solid ${on ? FX.money : FX.red}`, position: 'relative', boxSizing: 'border-box'}}>
      <div style={{position: 'absolute', top: '50%', marginTop: -(h - 18) / 2, left: on ? w - (h - 12) - 6 : 6, width: h - 18, height: h - 18, borderRadius: '50%', background: on ? FX.money : FX.redSoft, transition: 'none'}} />
    </div>
  );
};
