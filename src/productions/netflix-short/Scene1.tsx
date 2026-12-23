import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Counter} from '../../components/Counter';
import {Stamp} from '../../components/Stamp';
import {KineticType} from '../../components/KineticType';
import {VsSplit} from '../../components/VsSplit';
import {Dots, Motes, Orb, Sweep, lerp, EASE} from '../../components/lib';

// S1 — THE HOOK (0.00–5.83s): VS split, $50M counter, REJECTED stamp, THEY SAID NO.
// Ported from the givemotion V4 composition via the pilot's verified Scene1; now
// assembled entirely from library components.

const MOTES = [
  {size: 9, top: 300, left: 120},
  {size: 6, top: 640, left: 880},
  {size: 7, top: 980, left: 180},
  {size: 5, top: 1240, left: 920},
  {size: 8, top: 1520, left: 300},
  {size: 6, top: 420, left: 560},
];

export const Scene1: React.FC = () => {
  const frame = useCurrentFrame();
  // camera: slow push-in 1 -> 1.05 across the scene + the stamp-impact shake
  const camScale = lerp(frame, [0, 175], [1, 1.05], EASE.sineInOut);
  // impact shake at the stamp landing: x 0 -> 9 -> -7 -> 0 over frames 150..156
  const shake = (() => {
    if (frame < 150 || frame > 156) return 0;
    if (frame <= 152) return ((frame - 150) / 2) * 9;
    if (frame <= 154) return 9 - ((frame - 152) / 2) * 16;
    return -7 + ((frame - 154) / 2) * 7;
  })();

  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', backgroundColor: '#0B0F19'}}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `scale(${camScale}) translateX(${shake}px)`,
        }}
      >
        <Dots />
        <Orb size={700} color="#16407f" style={{top: -200, left: -200}} drift={{x: 60, y: 40, durSec: 5.6}} />
        <Orb size={700} color="#5c0a10" style={{bottom: 60, right: -220}} drift={{x: 60, y: 40, durSec: 5.6}} />
        <Motes motes={MOTES} dx={34} dy={-150} durSec={2.6} />
        <VsSplit />
        <Sweep passes={[3.35, 4.9]} durSec={1.15} />
        <Counter to={50000000} prefix="$" />
        <Stamp text="REJECTED" />
        <KineticType
          words={[
            {text: 'THEY'},
            {text: 'SAID'},
            {text: 'NO.', color: '#E50914'},
          ]}
          startSec={4.95}
          staggerSec={0.13}
          risePx={60}
          fontSize={88}
          style={{position: 'absolute', top: 1352, width: '100%', textAlign: 'center', zIndex: 5}}
        />
      </div>
    </div>
  );
};
