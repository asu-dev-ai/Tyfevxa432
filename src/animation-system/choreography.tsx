import React from 'react';
import {useCurrentFrame} from 'remotion';

// SCENE CHOREOGRAPHY — the shot-list pattern. A scene is a sequence of shots;
// each shot owns its frame range, its own camera track and its action cues.
// Shots overlap: a shot fades in over the previous shot's last frames and the
// next shot enters before this one ends, so the screen never empties and
// never cuts dead (house transition rule). Action cues inside a shot are
// timed to MEASURED VO onsets — the shot's `render` receives the shot-local
// frame so cue tables stay readable.

export interface ShotDef {
  from: number; // first frame of the shot's window (fade-in ramps inside it)
  to: number; // last frame of the window (fade-out ramps inside it)
  fadeIn?: number; // frames of entry ramp, inside the window (default 10)
  fadeOut?: number; // frames of exit ramp, inside the window (default 10)
  render: (localFrame: number, shotFrame: number) => React.ReactNode;
}

export const shotOpacity = (shot: ShotDef, f: number): number => {
  const fi = shot.fadeIn ?? 10;
  const fo = shot.fadeOut ?? 10;
  // Crossfades live INSIDE the overlap of consecutive windows: the incoming
  // shot ramps 0->1 over [from, from+fadeIn] while the outgoing shot ramps
  // 1->0 over [to-fadeOut, to]. Nothing renders outside a shot's own window,
  // so a shot's climax is never polluted by its neighbour fading in early.
  const inP = fi <= 0 ? 1 : Math.max(0, Math.min(1, (f - shot.from) / fi));
  const outP = fo <= 0 ? 1 : Math.max(0, Math.min(1, (shot.to - f) / fo));
  return Math.min(inP, outP);
};

export const ShotList: React.FC<{shots: ShotDef[]}> = ({shots}) => {
  const f = useCurrentFrame();
  return (
    <>
      {shots.map((s, i) => {
        const o = shotOpacity(s, f);
        if (o <= 0) return null;
        return (
          <div key={i} style={{position: 'absolute', inset: 0, opacity: o}}>
            {s.render(f - s.from, f)}
          </div>
        );
      })}
    </>
  );
};

/** Frames → seconds, for cue tables written against a VO timing map. */
export const sec = (s: number) => Math.round(s * 30);
