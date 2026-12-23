import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {EASE, easeInOutQuad, easeOutBack, pathPointAt, prog} from './lib';

// The mail route: a dotted route draws on, a red envelope rides it to a house, and
// after the ride a glow pulse keeps travelling the route so the journey stays alive.
// One component owns the path's dash state AND the envelope's position/opacity (the
// dash-switch and ghosted-arrival lessons): draw-on state until the draw completes,
// then the authored dot pattern with the offset flowing in matching units.
// Design/timings = the Netflix Short S2 (route svg 1080x420 at top 560).

export const ROUTE_D = 'M 122 330 C 340 130, 560 380, 800 190';

export type EnvelopeRouteProps = {
  top?: number;
  drawStartSec?: number;
  drawDurSec?: number;
  travelStartSec?: number;
  travelDurSec?: number;
  /** second at which the dash pattern switches from draw-on to flowing dots */
  flowStartSec?: number;
  style?: React.CSSProperties;
};

export const EnvelopeRoute: React.FC<EnvelopeRouteProps> = ({
  top = 560,
  drawStartSec = 0.8,
  drawDurSec = 2.4,
  travelStartSec = 0.85,
  travelDurSec = 2.3,
  flowStartSec = 3.25,
  style,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  // --- route dash state: one owner, switched on a frame threshold ---
  const drawRaw = prog(t, drawStartSec, drawDurSec);
  const drawP = EASE.sineInOut(drawRaw);
  const flowing = t >= flowStartSec;
  const routeProps = flowing
    ? {
        strokeDasharray: '2 18',
        strokeDashoffset: -(((t - flowStartSec) * 26) % 20),
        pathLength: undefined,
      }
    : {
        strokeDasharray: 1,
        strokeDashoffset: 1 - drawP,
        pathLength: 1,
      };

  // --- envelope ride (this callback owns position, rotation, scale AND opacity) ---
  const p = prog(t, travelStartSec, travelDurSec);
  const e = easeInOutQuad(p);
  const pt = pathPointAt(ROUTE_D, e * 0.93);
  const sc = 0.9 + 0.1 * easeOutBack(p);
  const bobY = p >= 1 ? Math.sin((t - (travelStartSec + travelDurSec)) * 2.1) * 5 : 0;
  const bobR = p >= 1 ? Math.sin((t - (travelStartSec + travelDurSec)) * 1.7) * 1.6 : 0;
  const rotate = -8 + 16 * Math.sin(p * Math.PI) + bobR;

  // --- glow pulse travelling the route on a loop, the whole scene ---
  const glowPt = pathPointAt(ROUTE_D, (t * 0.16) % 1 * 0.93);

  return (
    <svg
      width={1080}
      height={420}
      viewBox="0 0 1080 420"
      style={{position: 'absolute', top, left: 0, ...style}}
    >
      <path
        d={ROUTE_D}
        fill="none"
        stroke="#F5C518"
        strokeWidth={7}
        strokeLinecap="round"
        {...routeProps}
      />
      <g transform="translate(816 196)">
        <rect x={-64} y={0} width={128} height={96} rx={6} fill="#1b2740" stroke="#9db4d8" strokeWidth={4} />
        <path d="M -80 6 L 0 -58 L 80 6 Z" fill="#E50914" />
        <rect x={-18} y={38} width={36} height={58} fill="#F5C518" />
      </g>
      <circle r={27} cx={glowPt.x} cy={glowPt.y} fill="rgba(245,197,24,.55)" />
      <circle r={8} cx={glowPt.x} cy={glowPt.y} fill="rgba(245,197,24,.95)" />
      <g
        transform={`translate(${pt.x} ${pt.y + bobY}) rotate(${rotate}) scale(${sc})`}
        opacity={1}
      >
        <rect x={-86} y={-56} width={172} height={112} rx={12} fill="#E50914" />
        <path d="M -86 -56 L 0 22 L 86 -56" fill="none" stroke="#8f060d" strokeWidth={9} />
        <path d="M -86 56 L -14 -8 M 86 56 L 14 -8" stroke="#8f060d" strokeWidth={7} fill="none" />
      </g>
    </svg>
  );
};
