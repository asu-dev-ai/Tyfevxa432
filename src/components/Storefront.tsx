import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {Counter} from './Counter';
import {EASE, lerp, yoyo} from './lib';

// The Blockbuster storefront (Netflix Short S3, first panel): sign, striped awning,
// window, and the 9,000 STORES counter on its marquee plate — data embedded in the
// world (cinematic rule 4), not a floating panel. The store drops in; the awning
// sways and the sign breathes for the whole hold. The whip that carries this panel
// out is the SCENE's job (it transforms a wrapper around this component).

export type StorefrontProps = {
  countTo?: number;
  countStartSec?: number;
  countDurSec?: number;
  signText?: string;
  windowText?: string;
  countLabel?: string;
};

export const Storefront: React.FC<StorefrontProps> = ({
  countTo = 9000,
  countStartSec = 0.3,
  countDurSec = 1.7,
  signText = 'BLOCKBUSTER',
  windowText = 'RENT · RETURN · REPEAT',
  countLabel = 'STORES WORLDWIDE',
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  // store drop-in: y -560 + opacity, 0.6s expo.out at 0.05
  const storeY = lerp(frame, [0.05 * fps, 0.65 * fps], [-560, 0], EASE.expoOut);
  const storeO = lerp(frame, [0.05 * fps, 0.65 * fps], [0, 1]);
  // plate in: y 40 + opacity, 0.4s sine.out at 0.25
  const plateY = lerp(frame, [0.25 * fps, 0.65 * fps], [40, 0], EASE.sineOut);
  const plateO = lerp(frame, [0.25 * fps, 0.65 * fps], [0, 1]);
  // awning sway (0.7deg, 1.1s yoyo legs from 0.3) + sign breathe (scale 1.012, 1.6s legs from 0.4)
  const swayDeg = 0.7 * yoyo(t, 0.3, 1.1);
  const breatheScale = 1 + 0.012 * yoyo(t, 0.4, 1.6);

  return (
    <>
      <div
        style={{
          position: 'absolute',
          top: 230,
          left: 90,
          width: 900,
          transform: `translateY(${storeY}px)`,
          opacity: storeO,
        }}
      >
        <div
          style={{
            background: '#10316E',
            border: '8px solid #FFD400',
            borderRadius: 14,
            padding: '26px 0',
            textAlign: 'center',
            color: '#FFD400',
            fontSize: 118,
            letterSpacing: 4,
            fontFamily: '"Bebas Neue", sans-serif',
            transform: `scale(${breatheScale})`,
          }}
        >
          {signText}
        </div>
        <div
          style={{
            height: 74,
            marginTop: 18,
            background:
              'repeating-linear-gradient(90deg,#16407f 0 64px,#f5efe0 64px 128px)',
            borderRadius: '0 0 12px 12px',
            transform: `rotate(${swayDeg}deg)`,
            transformOrigin: '50% 0%',
          }}
        />
        <div
          style={{
            height: 330,
            marginTop: 16,
            background: 'linear-gradient(180deg,#1a2a47,#0d1626)',
            border: '3px solid rgba(245,239,224,.22)',
            borderRadius: 10,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'rgba(245,239,224,.5)',
            fontSize: 36,
            letterSpacing: 5,
            fontWeight: 700,
            fontFamily: 'Inter, sans-serif',
          }}
        >
          {windowText}
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          top: 1078,
          left: '50%',
          marginLeft: -400,
          width: 800,
          textAlign: 'center',
          background: 'rgba(9,14,26,.78)',
          border: '4px solid rgba(255,212,0,.55)',
          borderRadius: 16,
          padding: '20px 0 16px',
          transform: `translateY(${plateY}px)`,
          opacity: plateO,
        }}
      >
        <div
          style={{
            fontSize: 170,
            color: '#fff',
            lineHeight: 1,
            fontFamily: '"Bebas Neue", sans-serif',
          }}
        >
          <Counter bare to={countTo} startSec={countStartSec} durSec={countDurSec} />
        </div>
        <div
          style={{
            fontSize: 44,
            letterSpacing: 8,
            color: '#FFD400',
            fontWeight: 800,
            marginTop: 8,
            fontFamily: 'Inter, sans-serif',
          }}
        >
          {countLabel}
        </div>
      </div>
    </>
  );
};
