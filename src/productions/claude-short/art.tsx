import React from 'react';
import { CL } from './theme';
import { clamp01 } from '../../components/lib';

/** Doorway with light spill. open 0..1 = door ajar amount. */
export const Doorway: React.FC<{ w?: number; h?: number; open?: number; label?: string }> = ({ w = 340, h = 520, open = 0.4, label }) => (
  <div style={{ width: w, height: h, position: 'relative' }}>
    <div style={{ position: 'absolute', inset: 0, borderRadius: '170px 170px 18px 18px', background: `rgba(240,152,114,${0.10 + open * 0.16})`, border: `4px solid ${CL.panelEdge}` }} />
    <div style={{ position: 'absolute', left: 18, right: 18, top: 18, bottom: 0, borderRadius: '150px 150px 10px 10px', background: '#0D0B0A', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: `${open * 100}%`, background: 'linear-gradient(90deg, rgba(232,179,75,0.55), rgba(232,179,75,0.06))' }} />
      <div style={{ position: 'absolute', top: 0, bottom: 0, right: 0, width: `${(1 - open) * 100}%`, background: '#241D19', borderLeft: `3px solid ${CL.coral}` }}>
        <div style={{ position: 'absolute', top: '46%', left: 14, width: 16, height: 16, borderRadius: 8, background: CL.gold }} />
      </div>
    </div>
    {label ? (
      <div style={{ position: 'absolute', top: -58, width: '100%', textAlign: 'center', fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontSize: 40, letterSpacing: 5, color: CL.ink }}>{label}</div>
    ) : null}
  </div>
);

/** Person icon (own drawing, matches house style). */
export const Person: React.FC<{ size?: number; color?: string; opacity?: number }> = ({ size = 92, color = CL.coralHi, opacity = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ opacity }}>
    <circle cx={50} cy={30} r={17} fill={color} />
    <path d="M 18 92 C 18 62 34 52 50 52 C 66 52 82 62 82 92 Z" fill={color} />
  </svg>
);

/** Shield with check. p = draw-in. */
export const Shield: React.FC<{ size?: number; p?: number }> = ({ size = 300, p = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ opacity: p, transform: `scale(${0.7 + 0.3 * p})` }}>
    <path d="M 50 4 L 88 16 V 48 C 88 72 72 88 50 97 C 28 88 12 72 12 48 V 16 Z" fill="rgba(94,200,180,0.15)" stroke={CL.teal} strokeWidth={4} strokeLinejoin="round" />
    <path d="M 32 51 L 45 64 L 70 38" fill="none" stroke={CL.teal} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** A cheque card. */
export const Cheque: React.FC<{ name: string; w?: number }> = ({ name, w = 780 }) => (
  <div style={{ width: w, background: '#F3EAD9', borderRadius: 16, padding: '26px 34px', boxSizing: 'border-box', position: 'relative', boxShadow: '0 24px 60px rgba(0,0,0,0.45)' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontSize: 44, letterSpacing: 3, color: '#2A2019' }}>{name}</div>
      <div style={{ width: 64, height: 64, borderRadius: 32, border: '3px solid #B08D4F', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontSize: 36, color: '#B08D4F' }}>$</div>
    </div>
    <div style={{ marginTop: 20, height: 12, borderRadius: 6, background: '#D8C9AC', width: '88%' }} />
    <div style={{ marginTop: 12, height: 12, borderRadius: 6, background: '#D8C9AC', width: '64%' }} />
    <div style={{ marginTop: 18, fontFamily: 'Archivo, sans-serif', fontWeight: 700, fontSize: 24, letterSpacing: 2, color: '#8A7648' }}>STRATEGIC INVESTMENT</div>
  </div>
);

/** Claude model card with node sparkles. glow 0..1. */
export const ModelCard: React.FC<{ w?: number; glow?: number; children?: React.ReactNode }> = ({ w = 620, glow = 0.6, children }) => (
  <div style={{ width: w, background: CL.panel, border: `3px solid ${CL.coral}`, borderRadius: 26, padding: '40px 30px 34px', textAlign: 'center', position: 'relative', boxShadow: `0 0 ${60 * glow}px rgba(217,119,87,${0.35 * glow})` }}>
    <div style={{ display: 'flex', justifyContent: 'center', gap: 14, marginBottom: 22 }}>
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} style={{ width: 15, height: 15, borderRadius: 8, background: i % 2 ? CL.gold : CL.coralHi, opacity: 0.55 + 0.45 * glow }} />
      ))}
    </div>
    <div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontSize: 84, letterSpacing: 8, color: CL.ink }}>CLAUDE</div>
    {children}
  </div>
);

export const clampP = clamp01;
