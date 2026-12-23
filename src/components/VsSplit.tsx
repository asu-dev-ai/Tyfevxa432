import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

// Port of givemotion S1's two brand halves.
// Design (from the givemotion composition, verbatim):
//   bbHalf: top 120, h 660, linear-gradient(160deg,#16407f,#0a1f47), 6px #FFD400 bottom border,
//           wordmark Bebas 120px #FFD400 at top 200, sub Inter 700 38px ls6 at top 350.
//   nfHalf: top 780, h 660, radial-gradient(ellipse at 50% 30%, #3d0a12, #14060a 80%),
//           wordmark #E50914 at top 210, same sub style.
// Motion (Remotion way): critically-damped springs instead of GSAP expo.out tweens.
//   givemotion: bbHalf from y:-680 at 0.05s/0.7s; nfHalf from y:+700 at 0.18s/0.7s.

const Sub: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div
    style={{
      position: 'absolute',
      top: 350,
      width: '100%',
      textAlign: 'center',
      fontSize: 38,
      letterSpacing: 6,
      color: 'rgba(245,239,224,0.75)',
      fontWeight: 700,
      fontFamily: 'Inter, sans-serif',
    }}
  >
    {children}
  </div>
);

const Wordmark: React.FC<{top: number; color: string; children: React.ReactNode}> = ({
  top,
  color,
  children,
}) => (
  <div
    style={{
      position: 'absolute',
      top,
      width: '100%',
      textAlign: 'center',
      fontSize: 120,
      letterSpacing: 4,
      color,
      fontFamily: '"Bebas Neue", sans-serif',
    }}
  >
    {children}
  </div>
);

export const VsSplit: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const bbP = spring({frame: frame - 2, fps, config: {damping: 200}});
  const nfP = spring({frame: frame - 5, fps, config: {damping: 200}});
  const bbY = interpolate(bbP, [0, 1], [-680, 0]);
  const nfY = interpolate(nfP, [0, 1], [700, 0]);

  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 120,
          width: 1080,
          height: 660,
          background: 'linear-gradient(160deg,#16407f,#0a1f47)',
          borderBottom: '6px solid #FFD400',
          transform: `translateY(${bbY}px)`,
        }}
      >
        <Wordmark top={200} color="#FFD400">
          BLOCKBUSTER
        </Wordmark>
        <Sub>9,000 STORES · THE KING OF RENTALS</Sub>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 780,
          width: 1080,
          height: 660,
          background: 'radial-gradient(ellipse at 50% 30%,#3d0a12,#14060a 80%)',
          transform: `translateY(${nfY}px)`,
        }}
      >
        <Wordmark top={210} color="#E50914">
          NETFLIX
        </Wordmark>
        <Sub>A LITTLE WEBSITE · 1997</Sub>
      </div>
    </>
  );
};
