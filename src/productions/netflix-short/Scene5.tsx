import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {Counter} from '../../components/Counter';
import {CrownFinale} from '../../components/CrownFinale';
import {Dots, Leak, Motes, Orb, Sweep, lerp, EASE, yoyo} from '../../components/lib';

// S5 — THE CROWN (23.37–31.00s): studio skyline, WARNER BROS ITSELF, the $82.7B
// deal counter on its billboard plate, the crown, the envelope, the end line.
// Camera: slow push-in 1 -> 1.07 toward the crown; gold leak over the cut in.

const MOTES = [
  {size: 8, top: 260, left: 110},
  {size: 6, top: 580, left: 940},
  {size: 7, top: 1020, left: 160},
  {size: 5, top: 1300, left: 880},
  {size: 9, top: 1560, left: 340},
  {size: 6, top: 840, left: 700},
];
const BUILDINGS: Array<[number, number, number, number]> = [
  [30, 180, 150, 250], [205, 110, 130, 320], [360, 200, 170, 230],
  [555, 80, 140, 350], [720, 160, 150, 270], [895, 120, 140, 310],
];
const WINDOWS: Array<[number, number]> = [
  [60, 220], [110, 290], [235, 160], [290, 250], [400, 250],
  [590, 140], [640, 230], [760, 210], [930, 180],
];

const Skyline: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const inn = lerp(frame, [0.05 * fps, 0.75 * fps], [0, 1], EASE.sineOut);
  const panX = 14 * yoyo(t, 0.2, 5.6);
  const winO = 0.85 - 0.35 * yoyo(t, 0.5, 1.5);
  return (
    <svg
      width={1080}
      height={430}
      viewBox="0 0 1080 430"
      style={{
        position: 'absolute',
        top: 170,
        left: 0,
        opacity: inn,
        transform: `translate(${panX}px, ${-60 * (1 - inn)}px)`,
      }}
    >
      <g fill="#131c2e" stroke="rgba(157,180,216,.35)" strokeWidth={3}>
        {BUILDINGS.map(([x, y, w, h], i) => (
          <rect key={i} x={x} y={y} width={w} height={h} />
        ))}
      </g>
      <g fill="#F5C518" opacity={winO}>
        {WINDOWS.map(([x, y], i) => (
          <rect key={i} x={x} y={y} width={18} height={24} />
        ))}
      </g>
      <path
        d="M 762 160 L 762 60 M 730 60 L 794 60 L 786 108 L 738 108 Z"
        fill="#131c2e"
        stroke="rgba(157,180,216,.35)"
        strokeWidth={3}
      />
    </svg>
  );
};

export const Scene5: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const camScale = lerp(frame, [0, 229], [1, 1.07], EASE.sineInOut);
  // WARNER BROS ITSELF: in at 0.3 (0.5s expo.out, y 50, fade)
  const wbP = lerp(frame, [0.3 * fps, 0.8 * fps], [0, 1], EASE.expoOut);
  // billboard plate fades in at 0.35; the counter with it (never a $0.0B placeholder)
  const plateO = lerp(frame, [0.35 * fps, 0.95 * fps], [0, 1], EASE.sineOut);
  const countO = lerp(frame, [0.5 * fps, 0.85 * fps], [0, 1], EASE.sineOut);
  const countScale = lerp(frame, [3.6 * fps, 5.8 * fps], [1, 1.03], EASE.sineInOut);
  // glow behind the plate breathes 0.45 -> 0.85
  const glowO = 0.45 + 0.4 * yoyo(t, 0.4, 1.4);

  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', backgroundColor: '#0B0F19'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${camScale})`}}>
        <Dots />
        <Orb size={820} color="#3d2a05" style={{top: -300, left: 130}} opacity={0.3} drift={{x: -70, y: 50, durSec: 7.4}} />
        <Motes motes={MOTES} dx={-32} dy={-185} durSec={3.4} />
        <div
          style={{
            position: 'absolute',
            top: 760,
            left: '50%',
            marginLeft: -480,
            width: 960,
            height: 250,
            borderRadius: 24,
            background:
              'radial-gradient(ellipse at center,rgba(245,197,24,.4),transparent 70%)',
            opacity: glowO,
            pointerEvents: 'none',
          }}
        />
        <Skyline />
        <Leak peak={0.22} durSec={0.7} zIndex={2} />
        <Sweep passes={[0.55, 1.1, 3.9, 5.6, 6.7]} durSec={1.6} top={130} height={500} width={340} />
        <div
          style={{
            position: 'absolute',
            top: 660,
            width: '100%',
            textAlign: 'center',
            fontSize: 92,
            letterSpacing: 6,
            color: '#fff',
            fontFamily: '"Bebas Neue", sans-serif',
            opacity: wbP,
            transform: `translateY(${50 * (1 - wbP)}px)`,
          }}
        >
          WARNER <span style={{color: '#F5C518'}}>BROS</span> ITSELF
        </div>
        <div
          style={{
            position: 'absolute',
            top: 788,
            left: '50%',
            marginLeft: -460,
            width: 920,
            height: 196,
            background: 'rgba(5,8,15,.55)',
            border: '3px solid rgba(245,197,24,.5)',
            borderRadius: 20,
            opacity: plateO,
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: 800,
            width: '100%',
            textAlign: 'center',
            fontSize: 158,
            color: '#E50914',
            fontFamily: '"Bebas Neue", sans-serif',
            fontVariantNumeric: 'tabular-nums',
            textShadow: '0 10px 0 rgba(0,0,0,0.55)',
            opacity: countO,
            transform: `scale(${countScale})`,
          }}
        >
          <Counter
            bare
            to={82.7}
            startSec={0.55}
            durSec={3.0}
            decimals={1}
            prefix="$"
            suffix="B"
          />
        </div>
        <CrownFinale />
      </div>
    </div>
  );
};
