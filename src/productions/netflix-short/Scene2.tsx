import React from 'react';
import {Easing, useCurrentFrame, useVideoConfig} from 'remotion';
import {EnvelopeRoute} from '../../components/EnvelopeRoute';
import {Dots, Motes, Orb, Sweep, lerp, EASE, prog, yoyo} from '../../components/lib';

// S2 — 1997 (5.83–12.34s): calendar card flips in, the envelope rides the route to
// the house, the $40 late-fee receipt pops, a browser types netflix.com.
// Camera: pull-back reveal 1.045 -> 1 across the scene.

const MOTES = [
  {size: 8, top: 240, left: 90},
  {size: 6, top: 520, left: 950},
  {size: 7, top: 880, left: 140},
  {size: 5, top: 1180, left: 620},
  {size: 9, top: 1460, left: 220},
  {size: 6, top: 1620, left: 900},
  {size: 5, top: 720, left: 480},
  {size: 7, top: 1330, left: 760},
];

const CalCard: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const flip = lerp(frame, [0.07 * fps, 0.67 * fps], [0, 1], Easing.out(Easing.back(1.3)));
  const rotateX = 92 * (1 - flip);
  const sway = 0.8 * yoyo(t, 0.75, 2.3);
  return (
    <div
      style={{
        position: 'absolute',
        top: 150,
        left: '50%',
        marginLeft: -260,
        width: 520,
        background: '#101828',
        border: '3px solid rgba(245,239,224,.25)',
        borderRadius: 26,
        padding: '34px 0 26px',
        textAlign: 'center',
        boxShadow: '0 30px 80px rgba(0,0,0,.5)',
        opacity: flip,
        transform: `perspective(900px) rotateX(${rotateX}deg) rotate(${sway}deg)`,
        fontFamily: 'Inter, sans-serif',
      }}
    >
      <div style={{fontSize: 40, letterSpacing: 10, color: '#F5C518', fontWeight: 800}}>AUGUST</div>
      <div style={{fontSize: 170, lineHeight: 1, color: '#fff', fontFamily: '"Bebas Neue", sans-serif'}}>1997</div>
      <div style={{fontSize: 34, color: '#9db4d8', letterSpacing: 3, marginTop: 6}}>SCOTTS VALLEY, CALIFORNIA</div>
    </div>
  );
};

const Receipt: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const inn = lerp(frame, [2.15 * fps, 2.65 * fps], [0, 1], Easing.out(Easing.back(1.7)));
  const y = 70 * (1 - inn);
  let rot = -5 + 3 * inn;
  if (t >= 2.68) rot = lerp(frame, [2.68 * fps, 3.03 * fps], [-2, -1.1], EASE.sineInOut);
  if (t >= 3.03) rot = lerp(frame, [3.03 * fps, 3.53 * fps], [-1.1, -2], EASE.sineOut);
  const swayY = 8 * yoyo(t, 3.6, 1.9);
  const row: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: 36,
    marginTop: 14,
    fontWeight: 600,
  };
  return (
    <div
      style={{
        position: 'absolute',
        top: 1080,
        left: 90,
        width: 400,
        background: '#f3ecd9',
        color: '#20242e',
        borderRadius: 10,
        padding: '26px 30px',
        boxShadow: '0 24px 60px rgba(0,0,0,.5)',
        opacity: inn,
        transform: `translateY(${y + swayY}px) rotate(${rot}deg)`,
        fontFamily: 'Inter, sans-serif',
      }}
    >
      <div style={{fontSize: 34, fontWeight: 800, letterSpacing: 2, borderBottom: '3px dashed #9a937e', paddingBottom: 10}}>
        BLOCKBUSTER RECEIPT
      </div>
      <div style={row}>
        <span>APOLLO 13</span>
        <span>VHS</span>
      </div>
      <div style={row}>
        <span>DAYS LATE</span>
        <span>3</span>
      </div>
      <div style={row}>
        <span>LATE FEE</span>
        <span style={{color: '#c1121f', fontWeight: 900, fontSize: 44}}>$40</span>
      </div>
    </div>
  );
};

const Browser: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const inn = lerp(frame, [3.6 * fps, 4.1 * fps], [0, 1], EASE.expoOut);
  const breathe = 1 + 0.015 * yoyo(t, 5.0, 1.3);
  const word = 'netflix.com';
  const n = Math.floor(prog(t, 3.85, 1.15) * word.length);
  const caret =
    (n < word.length && t > 3.8) || (n >= word.length && Math.floor(t * 2.4) % 2 === 0)
      ? '|'
      : '';
  return (
    <div
      style={{
        position: 'absolute',
        top: 1096,
        right: 70,
        width: 430,
        background: '#131c2e',
        border: '2px solid rgba(157,180,216,.4)',
        borderRadius: 16,
        overflow: 'hidden',
        opacity: inn,
        transform: `translateY(${70 * (1 - inn)}px) rotate(${2.5 * (1 - inn)}deg) scale(${breathe})`,
        fontFamily: 'Inter, sans-serif',
      }}
    >
      <div style={{background: '#0d1424', padding: '14px 18px', display: 'flex', gap: 9, alignItems: 'center'}}>
        <span style={{width: 16, height: 16, borderRadius: '50%', background: '#ff5b63'}} />
        <span style={{width: 16, height: 16, borderRadius: '50%', background: '#F5C518'}} />
        <span style={{width: 16, height: 16, borderRadius: '50%', background: '#37d67a'}} />
        <span
          style={{
            marginLeft: 8,
            background: '#1b2740',
            borderRadius: 8,
            padding: '8px 14px',
            fontSize: 31,
            color: '#cfe0ff',
            minWidth: 250,
            fontWeight: 600,
          }}
        >
          {word.slice(0, n)}
          {caret}
        </span>
      </div>
      <div style={{padding: '26px 22px 30px'}}>
        <div style={{color: '#E50914', fontSize: 56, letterSpacing: 3, fontFamily: '"Bebas Neue", sans-serif'}}>NETFLIX</div>
        <div style={{color: '#9db4d8', fontSize: 27, marginTop: 6, fontWeight: 600}}>
          Movies by mail. No late fees. Ever.
        </div>
      </div>
    </div>
  );
};

export const Scene2: React.FC = () => {
  const frame = useCurrentFrame();
  const camScale = lerp(frame, [0, 195], [1.045, 1], EASE.sineInOut);
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', backgroundColor: '#0B0F19'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${camScale})`}}>
        <Dots />
        <Orb size={760} color="#3d2a05" style={{top: -260, right: -240}} drift={{x: -56, y: 38, durSec: 6.4}} />
        <Sweep passes={[0.35, 5.0]} durSec={1.15} />
        <Motes motes={MOTES} dx={-38} dy={-175} durSec={3.1} />
        <CalCard />
        <EnvelopeRoute />
        <Receipt />
        <Browser />
      </div>
    </div>
  );
};
