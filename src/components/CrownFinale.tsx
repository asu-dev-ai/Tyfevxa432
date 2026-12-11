import React from 'react';
import {Easing, useCurrentFrame, useVideoConfig} from 'remotion';
import {KineticType} from './KineticType';
import {EASE, lerp, yoyo} from './lib';

// The crown finale (Netflix Short S5): a crown draws itself on (fill tied to the
// draw — the fill never precedes the stroke), its jewels pop in with stagger, the
// glow breathes, the red envelope flies in, and the end line lands word by word and
// then floats. Design/timings = the Short's S5. The skyline and the deal counter
// are the scene's own layers; this component is the crown + envelope + end line.

export const CROWN_D =
  'M 25 165 L 12 55 L 95 105 L 150 25 L 205 105 L 288 55 L 275 165 Z';

const JEWELS: Array<{cx: number; cy: number; r: number}> = [
  {cx: 12, cy: 48, r: 13},
  {cx: 150, cy: 18, r: 15},
  {cx: 288, cy: 48, r: 13},
];

export type CrownFinaleProps = {
  drawAtSec?: number;
  drawDurSec?: number;
  jewelsAtSec?: number;
  envelopeAtSec?: number;
  endLineAtSec?: number;
  endWords?: Array<{text: string; color?: string}>;
};

export const CrownFinale: React.FC<CrownFinaleProps> = ({
  drawAtSec = 4.35,
  drawDurSec = 0.85,
  jewelsAtSec = 5.1,
  envelopeAtSec = 5.85,
  endLineAtSec = 6.05,
  endWords = [
    {text: 'NEVER'},
    {text: 'BET'},
    {text: 'AGAINST'},
    {text: 'THE'},
    {text: 'RED', color: '#E50914'},
    {text: 'ENVELOPE', color: '#E50914'},
  ],
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  // crown draw-on (sine.inOut), fill follows the same progress
  const drawRaw = Math.min(1, Math.max(0, (t - drawAtSec) / drawDurSec));
  const drawP = EASE.sineInOut(drawRaw);

  // crown scale: -> 1.05 at draw+0.95 (0.4s), back to 1 (0.5s)
  const crownScale =
    t < drawAtSec + 0.95
      ? 1
      : t < drawAtSec + 1.35
        ? lerp(frame, [(drawAtSec + 0.95) * fps, (drawAtSec + 1.35) * fps], [1, 1.05], EASE.sineInOut)
        : lerp(frame, [(drawAtSec + 1.35) * fps, (drawAtSec + 1.85) * fps], [1.05, 1], EASE.sineInOut);

  // glow: 0 -> .6 at draw+0.95, -> .3 over 0.8s, then breathing 0.3..0.55
  const glowAt = drawAtSec + 0.95;
  const glowO =
    t < glowAt
      ? 0
      : t < glowAt + 0.45
        ? lerp(frame, [glowAt * fps, (glowAt + 0.45) * fps], [0, 0.6], EASE.sineOut)
        : t < glowAt + 1.25
          ? lerp(frame, [(glowAt + 0.45) * fps, (glowAt + 1.25) * fps], [0.6, 0.3], EASE.sineInOut)
          : 0.3 + 0.25 * yoyo(t, glowAt + 1.3, 0.9);

  // jewels: opacity 0 / scale .4 -> in, back.out(2), stagger 0.07
  const jewel = (i: number) => {
    const start = (jewelsAtSec + i * 0.07) * fps;
    const p = lerp(frame, [start, start + 0.4 * fps], [0, 1], Easing.out(Easing.back(2)));
    return {opacity: p, transform: `scale(${0.4 + 0.6 * p})`};
  };

  // envelope: fly in from x -560 / rotate -14, settle at rotate -4; then bob
  const envP = lerp(frame, [envelopeAtSec * fps, (envelopeAtSec + 0.55) * fps], [0, 1], EASE.expoOut);
  const envX = -560 * (1 - envP);
  const envRot = -14 + 10 * envP;
  const envO = envP;
  const envY = 9 * yoyo(t, envelopeAtSec + 0.65, 1.8);

  return (
    <>
      <div
        style={{
          position: 'absolute',
          top: 400,
          left: '50%',
          marginLeft: -260,
          width: 520,
          height: 320,
          borderRadius: '50%',
          background:
            'radial-gradient(ellipse at center,rgba(245,197,24,.5),transparent 65%)',
          opacity: glowO,
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: 462,
          left: '50%',
          marginLeft: -150,
          transform: `scale(${crownScale})`,
        }}
      >
        <svg width={300} height={190} viewBox="0 0 300 190">
          <path
            d={CROWN_D}
            fill="rgba(245,197,24,1)"
            fillOpacity={0.16 * drawP}
            stroke="#F5C518"
            strokeWidth={9}
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - drawP}
          />
          {JEWELS.map((j, i) => (
            <circle
              key={i}
              cx={j.cx}
              cy={j.cy}
              r={j.r}
              fill="#F5C518"
              style={{transformBox: 'fill-box', transformOrigin: 'center', ...jewel(i)}}
            />
          ))}
          <rect
            x={25}
            y={150}
            width={250}
            height={18}
            fill="#F5C518"
            style={{transformBox: 'fill-box', transformOrigin: 'center', ...jewel(3)}}
          />
        </svg>
      </div>
      <svg
        width={430}
        height={280}
        viewBox="0 0 430 280"
        style={{
          position: 'absolute',
          top: 1150,
          left: '50%',
          marginLeft: -215,
          opacity: envO,
          transform: `translate(${envX}px, ${envY}px) rotate(${envRot}deg)`,
        }}
      >
        <rect x={6} y={6} width={418} height={268} rx={16} fill="#E50914" />
        <path d="M 6 6 L 215 150 L 424 6" fill="none" stroke="#8f060d" strokeWidth={12} />
        <path d="M 6 274 L 150 130 M 424 274 L 280 130" stroke="#8f060d" strokeWidth={10} fill="none" />
      </svg>
      <KineticType
        words={endWords}
        startSec={endLineAtSec}
        staggerSec={0.09}
        risePx={56}
        fontSize={66}
        letterSpacing={2}
        float={{startSec: endLineAtSec + 0.95, ampPx: 7, durSec: 1.6, staggerSec: 0.1}}
        style={{
          position: 'absolute',
          top: 1470,
          width: '100%',
          textAlign: 'center',
          padding: '0 60px',
        }}
      />
    </>
  );
};
