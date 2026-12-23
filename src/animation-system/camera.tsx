import React from 'react';
import {useCurrentFrame, Easing} from 'remotion';

// 2.5D CAMERA ENGINE — a wrapper that moves stacked planes at independent
// parallax rates under one camera track. A track is a list of keyframes
// {frame, x, y, zoom}; between keys the state eases. Each <Plane depth>
// scales by zoom^depth and translates by −cam × depth, so near planes move
// more than far ones. A built-in micro-drift keeps the camera alive even on
// a "static" track — the camera is never fully still (house rule).
// Planes are oversized by the bleed (default 6%) so moves never show edges;
// scenes should draw their art slightly past the frame on every side.

export interface CamKey {
  frame: number;
  x?: number;
  y?: number;
  zoom?: number;
  ease?: 'io' | 'out' | 'in' | 'linear';
}

export interface CamState {
  x: number;
  y: number;
  zoom: number;
}

const EASES = {
  io: Easing.inOut(Easing.cubic),
  out: Easing.bezier(0.16, 1, 0.3, 1),
  in: Easing.in(Easing.cubic),
  linear: (t: number) => t,
};

export const camStateAt = (keys: CamKey[], f: number): CamState => {
  const ks = [...keys].sort((a, b) => a.frame - b.frame);
  const fill = (k: CamKey, prev: CamState): CamState => ({
    x: k.x ?? prev.x,
    y: k.y ?? prev.y,
    zoom: k.zoom ?? prev.zoom,
  });
  let state: CamState = {x: 0, y: 0, zoom: 1};
  for (let i = 0; i < ks.length; i++) {
    const from = fill(ks[i], state);
    if (f <= ks[i].frame) return from;
    if (i === ks.length - 1) return from;
    const to = fill(ks[i + 1], from);
    if (f < ks[i + 1].frame) {
      const p = (f - ks[i].frame) / (ks[i + 1].frame - ks[i].frame);
      const e = EASES[ks[i + 1].ease ?? 'io'](p);
      return {
        x: from.x + (to.x - from.x) * e,
        y: from.y + (to.y - from.y) * e,
        zoom: from.zoom + (to.zoom - from.zoom) * e,
      };
    }
    state = from;
  }
  return state;
};

// ----- track helpers (return key lists to spread into a track) -----

/** Slow push-in toward a point. */
export const pushIn = (
  f0: number,
  f1: number,
  zoom: number,
  x = 0,
  y = 0
): CamKey[] => [
  {frame: f0},
  {frame: f1, zoom, x, y, ease: 'io'},
];

/** Horizontal pan. */
export const panX = (f0: number, f1: number, from: number, to: number): CamKey[] => [
  {frame: f0, x: from},
  {frame: f1, x: to, ease: 'io'},
];

/** Whip pan: fast move with an ease-in snap and a slight zoom punch. */
export const whip = (f0: number, f1: number, toX: number, toY = 0): CamKey[] => [
  {frame: f0},
  {frame: Math.round(f0 + (f1 - f0) * 0.55), zoom: 1.05, ease: 'in'},
  {frame: f1, x: toX, y: toY, zoom: 1.0, ease: 'out'},
];

const PlaneCtx = React.createContext<{cam: CamState; frame: number; drift: number}>({
  cam: {x: 0, y: 0, zoom: 1},
  frame: 0,
  drift: 1,
});

export const Plane: React.FC<{
  depth: number; // 0 = infinitely far, 1 = camera plane, >1 = foreground
  children: React.ReactNode;
  bleed?: number; // oversize fraction (default from camera)
}> = ({depth, children, bleed}) => {
  const {cam, frame, drift} = React.useContext(PlaneCtx);
  const s = Math.pow(cam.zoom, depth);
  const driftX = Math.sin(frame * 0.011 + depth * 3.1) * 3.2 * drift * depth;
  const driftY = Math.cos(frame * 0.009 + depth * 1.7) * 2.4 * drift * depth;
  const tx = -cam.x * depth * s + driftX;
  const ty = -cam.y * depth * s + driftY;
  const b = bleed ?? 0.07;
  return (
    <div
      style={{
        position: 'absolute',
        left: `${-b * 100}%`,
        top: `${-b * 100}%`,
        width: `${(1 + 2 * b) * 100}%`,
        height: `${(1 + 2 * b) * 100}%`,
        transform: `translate(${tx}px, ${ty}px) scale(${s})`,
        transformOrigin: '50% 50%',
      }}
    >
      {children}
    </div>
  );
};

export const Camera25D: React.FC<{
  keys: CamKey[];
  drift?: number; // micro-drift strength (default 1; 0 = off)
  children: React.ReactNode;
}> = ({keys, drift = 1, children}) => {
  const frame = useCurrentFrame();
  const cam = camStateAt(keys, frame);
  return (
    <PlaneCtx.Provider value={{cam, frame, drift}}>
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>{children}</div>
    </PlaneCtx.Provider>
  );
};
