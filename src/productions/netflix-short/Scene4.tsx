import React from 'react';
import {Easing, useCurrentFrame, useVideoConfig} from 'remotion';
import {Counter} from '../../components/Counter';
import {DeckMap} from '../../components/DeckMap';
import {Leak, Motes, Sweep, lerp, EASE, yoyo} from '../../components/lib';

// S4 — THE WORLD (17.11–23.37s): the deck.gl hero. Same parameters as the
// givemotion V4 gm-include: values for 20 markets (every other country on the
// base), hub Los Angeles, 12 arcs, 8 labels at size 28 WITH plates, SYDNEY
// anchored inward (139.5,-34.5), drift 8, zoom 1.05 -> 1.45, rise 1.6.
// HUD + counters are DOM above the canvas; the map carries the geography.

const VALUES: Record<string, number> = {
  USA: 100, BRA: 62, MEX: 55, GBR: 48, DEU: 44, FRA: 42, IND: 58, JPN: 40, KOR: 38,
  CAN: 36, AUS: 34, ESP: 33, ITA: 31, ARG: 28, POL: 24, NLD: 22, TUR: 26, IDN: 30,
  PHL: 27, ZAF: 20,
};
const ARCS: Array<[number, number]> = [
  [-0.12, 51.5], [13.4, 52.52], [2.35, 48.86], [-3.7, 40.42], [139.69, 35.69],
  [126.98, 37.57], [72.88, 19.08], [151.21, -33.87], [-46.63, -23.55],
  [-99.13, 19.43], [-79.38, 43.65], [106.85, -6.21],
];
const LABELS: Array<{n: string; p: [number, number]}> = [
  {n: 'LONDON', p: [-0.12, 51.5]},
  {n: 'TOKYO', p: [139.69, 35.69]},
  {n: 'MUMBAI', p: [72.88, 19.08]},
  {n: 'SYDNEY', p: [139.5, -34.5]},
  {n: 'SAO PAULO', p: [-46.63, -23.55]},
  {n: 'MEXICO CITY', p: [-99.13, 19.43]},
  {n: 'TORONTO', p: [-79.38, 43.65]},
  {n: 'JAKARTA', p: [106.85, -6.21]},
];
const MOTES = [
  {size: 9, top: 300, left: 130, zIndex: 5},
  {size: 6, top: 700, left: 930, zIndex: 5},
  {size: 7, top: 1150, left: 200, zIndex: 5},
  {size: 6, top: 1500, left: 820, zIndex: 5},
  {size: 8, top: 480, left: 600, zIndex: 5},
];

const MapCount: React.FC<{
  top: number;
  atSec: number;
  children: React.ReactNode;
  label: string;
}> = ({top, atSec, children, label}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = lerp(frame, [atSec * fps, (atSec + 0.4) * fps], [0, 1], Easing.out(Easing.back(1.7)));
  return (
    <div
      style={{
        position: 'absolute',
        top,
        width: '100%',
        textAlign: 'center',
        zIndex: 4,
        pointerEvents: 'none',
        opacity: p,
        transform: `translateY(${44 * (1 - p)}px)`,
      }}
    >
      <div
        style={{
          fontSize: 118,
          color: '#fff',
          lineHeight: 1,
          fontFamily: '"Bebas Neue", sans-serif',
          fontVariantNumeric: 'tabular-nums',
          textShadow: '0 8px 0 rgba(0,0,0,0.55)',
        }}
      >
        {children}
      </div>
      <div
        style={{
          fontSize: 38,
          letterSpacing: 6,
          color: '#F5C518',
          fontWeight: 800,
          fontFamily: 'Inter, sans-serif',
        }}
      >
        {label}
      </div>
    </div>
  );
};

export const Scene4: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  // HUD: fade-up enter (0.7s at 0.3), then a gentle breathe from 4.6
  const hudIn = lerp(frame, [0.3 * fps, 1.0 * fps], [0, 1], EASE.sineOut);
  const hudY = 30 * (1 - hudIn);
  const hudScale = 1 + 0.03 * yoyo(t, 4.6, 1.05);

  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', backgroundColor: '#0B0F19'}}>
      <DeckMap
        values={VALUES}
        hub={[-118.24, 34.05]}
        arcs={ARCS}
        labels={LABELS}
        labelSize={28}
        labelPlate
        lon={10}
        lat={24}
        zoom={1.05}
        zoomEnd={1.45}
        pitch={42}
        drift={8}
        rise={1.6}
        arcDelay={0.6}
        arcDraw={1.8}
        durationInFrames={188}
      />
      <Sweep passes={[0.5, 3.6]} durSec={1.3} />
      <Leak peak={0.28} durSec={0.8} zIndex={3} />
      <Motes motes={MOTES} dx={30} dy={-160} durSec={3.0} />
      <div
        style={{
          position: 'absolute',
          top: 120,
          left: 0,
          width: '100%',
          textAlign: 'center',
          zIndex: 4,
          pointerEvents: 'none',
          opacity: hudIn,
          transform: `translateY(${hudY}px) scale(${hudScale})`,
        }}
      >
        <div
          style={{
            fontSize: 104,
            color: '#fff',
            textShadow: '0 6px 0 rgba(0,0,0,0.5)',
            fontFamily: '"Bebas Neue", sans-serif',
          }}
        >
          190+ <span style={{color: '#E50914'}}>COUNTRIES</span>
        </div>
        <div
          style={{
            fontSize: 36,
            letterSpacing: 6,
            color: '#F5C518',
            fontWeight: 800,
            marginTop: 4,
            fontFamily: 'Inter, sans-serif',
          }}
        >
          ONE SERVICE · EVERY SCREEN
        </div>
      </div>
      <MapCount top={1280} atSec={2.6} label="MEMBERS WORLDWIDE">
        <Counter bare to={302} startSec={2.6} durSec={1.1} suffix="M" />
      </MapCount>
      <MapCount top={1455} atSec={4.15} label="REVENUE A YEAR">
        <Counter bare to={39} startSec={4.15} durSec={1.0} prefix="$" suffix="B" />
      </MapCount>
    </div>
  );
};
