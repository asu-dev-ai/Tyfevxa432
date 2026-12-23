import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {
  Face, Camera, project, clamp, lerp, smooth, seg, pingpong, ellipsoid, limb, cone, box, quad,
} from './engine';
import {milo, momo, kiki, tula} from './characters';
import {
  ground, river, forest, hills, clouds, mist, rock, butterflies, splash, spray,
  fallenTree, damRocks, lake, tree,
} from './environment';
import {WORDS} from './words';

export const INTRO = 2.5;
export const SCENE_STARTS = [2.5, 29.84, 52.96, 80.76, 105.12, 127.71, 151.92, 181.79, 206.79, 231.68, 254.06, 278.25];
export const TOTAL_SEC = 303.89;

const blink = (t: number, off: number) => {
  const m = (t + off) % 3.7;
  return m < 0.13 ? Math.sin((m / 0.13) * Math.PI) : 0;
};
const talk = (t: number, a: number, b: number) =>
  t > a && t < b ? Math.abs(Math.sin(t * 8.5)) * 0.85 : 0;

// walk from A to B between times a..b (smooth ease), gait phase from distance
function move(t: number, a: number, b: number, x0: number, z0: number, x1: number, z1: number, stride = 0.62) {
  const u = seg(t, a, b);
  const dist = Math.hypot(x1 - x0, z1 - z0);
  const speed = dist / Math.max(0.1, b - a);
  return {
    x: lerp(x0, x1, u), z: lerp(z0, z1, u),
    heading: Math.atan2(z1 - z0, x1 - x0),
    walk: (u * dist / stride) * Math.PI + t * 0.001,
    walkAmp: u > 0 && u < 1 ? clamp(speed * 0.85, 0.35, 1) : 0,
    u,
  };
}
const idle = (t: number, ph = 0) => Math.sin(t * 1.6 + ph) * 0.02; // breathing bob

type SceneOut = {faces: Face[]; cam: Camera; sky: [string, string]; sun?: [number, number, string]};

function scene(idx: number, lt: number, dur: number, t: number): SceneOut {
  const u = lt / dur;
  switch (idx) {
    case 0: { // S1 dawn, Milo runs to river, Momo swings above
      const m = move(lt, 2, 19, -7.5, 0.6, 0.6, 0.6, 0.7);
      const hop = Math.abs(Math.sin(lt * 1.55)) * 1.15;
      const moX = lerp(-7.2, 1.6, seg(lt, 2.5, 19.5));
      const faces: Face[] = [
        ...hills({t, camX: -2}), ...ground({t, camX: -2}), ...river({t, camX: -2}),
        ...forest({t, camX: -2, seed: 11}), ...mist({t, camX: -2, mist: 1}), ...clouds({t, camX: -2, clouds: 4}),
        ...butterflies(t, -1, 3),
        ...milo({...m, blink: blink(t, 0), earFlap: Math.sin(t * 2.2) * 0.16, trunkCurl: 0.5 + Math.sin(t * 1.8) * 0.2,
          headYaw: Math.sin(t * 0.6) * 0.15, mouth: talk(lt, 20, 24)}),
        ...momo({x: moX, z: -0.6, y: 2.15 + hop, heading: 0.15, walk: lt * 3.1, walkAmp: 0.25,
          armL: 2.5 + Math.sin(lt * 3.1) * 0.5, armR: 2.5 - Math.sin(lt * 3.1) * 0.5,
          blink: blink(t, 1.2), mouth: talk(lt, 21, 26), tailCurl: 1.1}),
      ];
      const camX = lerp(-5.5, -0.6, seg(lt, 0, 22));
      return {faces, sky: ['#ffd9a0', '#bfe8f5'], sun: [16, 17, '#ffdf8a'],
        cam: {pos: [camX, 2.9, 9.2], look: [camX + 1.2, 1.25, -2], fov: 46}};
    }
    case 1: { // S2 river play, all four friends
      const kAng = lt * 0.55;
      const kx = Math.cos(kAng) * 4.2, kz = -2.6 + Math.sin(kAng) * 2.0;
      const sprayOn = lt > 9 && lt < 17;
      const faces: Face[] = [
        ...hills({t}), ...ground({t}), ...river({t}), ...forest({t, seed: 23}),
        ...clouds({t}), ...butterflies(t, 0, 5),
        ...rock(3.4, -2.2, 1.15),
        ...milo({x: -1.4, z: -2.9, heading: 0.5, walk: lt * 2.4, walkAmp: lt < 6 ? 0.5 : 0.12,
          blink: blink(t, 0.4), trunkRaise: sprayOn ? 0.85 : 0.1, trunkCurl: sprayOn ? 0.15 : 0.45,
          earFlap: Math.sin(t * 2.6) * 0.2, mouth: talk(lt, 12, 16), bounce: Math.abs(Math.sin(lt * 2.4)) * 0.05}),
        ...(sprayOn ? spray(-0.35, 2.35, -2.55, 0.75, t) : []),
        ...splash(-1.4, 0.15, -2.9, t, 14, '#7fd4f2', 0.8),
        ...momo({x: 1.5, z: -1.7, y: Math.abs(Math.sin(lt * 2.1)) * 0.55, heading: -0.5,
          walk: lt * 4.2, walkAmp: 0.4, armL: 2.2 + Math.sin(lt * 4.2) * 0.6, armR: 2.2 - Math.sin(lt * 4.2) * 0.6,
          blink: blink(t, 2), mouth: talk(lt, 15, 20)}),
        ...tula({x: 3.4, z: -2.2, y: 0.72, heading: -2.6, blink: blink(t, 0.9), neck: 0.85,
          headYaw: Math.sin(t * 0.5) * 0.3, mouth: talk(lt, 5, 9)}),
        ...kiki({x: kx, z: kz, y: 3.6 + Math.sin(lt * 1.3) * 0.35, heading: Math.atan2(Math.cos(kAng) * 2.0, -Math.sin(kAng) * 4.2) + Math.PI,
          flap: lt * 9, flapAmp: 1, blink: blink(t, 1.7), mouth: talk(lt, 1, 5)}),
      ];
      return {faces, sky: ['#8fd8f7', '#dff6e9'], sun: [82, 14, '#fff3b0'],
        cam: {pos: [lerp(-1.6, 0.6, u), 2.85, 9.4], look: [0.4, 1.3, -2], fov: 46}};
    }
    case 2: { // S3 drought, river shrunk, worry
      const level = lerp(0.55, 0.10, seg(lt, 0, 9));
      const faces: Face[] = [
        ...hills({t, hillCol: '#7d9a4a'}), ...ground({t, dry: 1, groundCol: '#8aa653'}),
        ...river({t, river: level}), ...forest({t, seed: 31, dry: 1, flowers: 16}),
        ...clouds({t, clouds: 2}),
        ...rock(3.4, -2.2, 1.15),
        ...milo({x: -1.2, z: -1.6, heading: 0.9, walk: lt * 1.2, walkAmp: lt < 7 ? 0.35 : 0,
          blink: blink(t, 0.2), headPitch: -0.38 * seg(lt, 8, 13), trunkCurl: 0.08, trunkRaise: -0.25,
          earFlap: -0.12, mouth: 0}),
        ...momo({x: 0.9, z: -0.9, heading: 2.4, sit: seg(lt, 10, 13), blink: blink(t, 1.4),
          headPitch: -0.3 * seg(lt, 10, 14), armL: 0.25, armR: 0.25, tailCurl: 0.5}),
        ...tula({x: 3.4, z: -2.2, y: 0.72, heading: -2.7, blink: blink(t, 0.8), neck: 0.55,
          headPitch: -0.12, mouth: talk(lt, 19, 26)}),
        ...kiki({x: 2.2, z: -3.4, y: 1.15, heading: -2.2, perch: 1, flap: lt * 2, flapAmp: 0.06,
          blink: blink(t, 2.2), headPitch: -0.35 * seg(lt, 9, 13)}),
        ...rock(2.2, -3.4, 0.85),
        // gasping fish in puddle
        ...ellipsoid([-2.6, 0.16 + Math.abs(Math.sin(lt * 3.2)) * 0.10, -3.5], [0.30, 0.11, 0.10], '#f2994a', 8, 6),
        ...cone([-2.92, 0.16, -3.5], [-3.18, 0.30, -3.5], 0.11, '#e07f2e', 6),
      ];
      return {faces, sky: ['#f7d9a8', '#e8e3c8'], sun: [78, 12, '#ffd27a'],
        cam: {pos: [lerp(0.8, -0.4, u), 2.6, 9.0], look: [0.2, 1.1, -2], fov: 46}};
    }
    case 3: { // S4 Kiki scouts, dam reveal
      const kx = lerp(-9, 4.6, seg(lt, 1, 15));
      const ky = lerp(5.2, 4.4, seg(lt, 1, 15)) + Math.sin(lt * 1.6) * 0.3;
      const camX = lerp(-6.5, 2.6, seg(lt, 1, 16));
      const faces: Face[] = [
        ...hills({t, camX}), ...ground({t, camX, dry: 0.4}), ...river({t, camX, river: 0.12}),
        ...forest({t, camX, seed: 47, trees: 20}), ...clouds({t, camX}),
        ...lake(5.6, -3.6, t, 10, 12),
        ...fallenTree(4.6, -3.6, 0), ...damRocks(4.6, -3.6),
        ...kiki({x: kx, z: -2.2 + Math.sin(lt * 0.8) * 0.8, y: ky, heading: Math.sin(lt * 0.8) * 0.25,
          flap: lt * 9.5, flapAmp: lt > 17 ? 1 : 0.9, blink: blink(t, 1.1), mouth: talk(lt, 19, 23),
          headPitch: -0.3}),
      ];
      // Kiki races back at the end
      if (lt > 17) {
        const bx = lerp(4.6, -7, seg(lt, 17, 23.5));
        faces[faces.length - 1] = faces[faces.length - 1]; // keep
        faces.push(...kiki({x: bx, z: 0.5, y: 3.4, heading: Math.PI, flap: lt * 11, flapAmp: 1, mouth: talk(lt, 19, 23)}));
      }
      return {faces, sky: ['#8fd8f7', '#dff6e9'], sun: [84, 13, '#fff3b0'],
        cam: {pos: [camX, lerp(4.6, 3.6, u), 11.2], look: [camX + 1.6, 1.6, -3], fov: 48}};
    }
    case 4: { // S5 plan circle, then set off
      const setOff = seg(lt, 16.5, 22.4);
      const faces: Face[] = [
        ...hills({t}), ...ground({t, dry: 0.5}), ...river({t, river: 0.12}),
        ...forest({t, seed: 53, dry: 0.5}), ...clouds({t, clouds: 3}), ...butterflies(t, 0, 3),
        ...milo({x: -1.9 + setOff * 5.5, z: 0.7, heading: lerp(0.25, 0, setOff),
          walk: lt * 3.4, walkAmp: lt > 16.5 ? 0.8 : 0, blink: blink(t, 0.3),
          bounce: lt > 1 && lt < 2.2 ? Math.abs(Math.sin((lt - 1) * 5.2)) * 0.16 : idle(t),
          trunkRaise: lt > 1 && lt < 4 ? 0.7 : 0.15, earFlap: Math.sin(t * 2.4) * 0.14,
          mouth: talk(lt, 1.5, 5)}),
        ...momo({x: 0.4 + setOff * 6.2, z: -0.7, heading: lerp(2.8, 0, setOff),
          walk: lt * 5, walkAmp: lt > 16.5 ? 0.85 : 0, blink: blink(t, 1.5),
          armL: lt > 5 && lt < 9 ? 1.6 : 0.3, armR: 0.3, headYaw: Math.sin(t * 0.8) * 0.25,
          mouth: talk(lt, 5.5, 9.5)}),
        ...tula({x: 1.9 + setOff * 5.2, z: 0.9, heading: lerp(2.9, 0, setOff),
          walk: lt * 3.2, walkAmp: lt > 16.5 ? 0.7 : 0, blink: blink(t, 0.7), neck: 0.9,
          mouth: talk(lt, 10, 16), headPitch: 0.12}),
        ...kiki({x: 0.2 + setOff * 7, z: -2.4, y: lerp(1.5, 3.4, setOff), heading: lerp(2.6, 0, setOff),
          perch: 1 - setOff, flap: lt * 9, flapAmp: setOff, blink: blink(t, 2.1)}),
        ...rock(0.2, -2.4, 1.0),
      ];
      return {faces, sky: ['#8fd8f7', '#dff6e9'], sun: [80, 14, '#fff3b0'],
        cam: {pos: [lerp(-0.6, 1.8, u), 2.85, 9.3], look: [lerp(0, 2.2, u), 1.25, -1.6], fov: 46}};
    }
    case 5: { // S6 journey, tracking shot, mango shake
      const travel = lt * 0.92;
      const cx = travel;
      const ride = lt > 6 && lt < 14;
      const shake = lt > 17.5 && lt < 20;
      const faces: Face[] = [
        ...hills({t, camX: cx}), ...ground({t, camX: cx}), ...river({t, camX: cx, river: 0.35, riverZ: -5.2}),
        ...forest({t, camX: cx, seed: 61, trees: 18}), ...clouds({t, camX: cx}),
        ...butterflies(t, cx, 6),
        ...tree(cx + 4.6, -1.6, 1.25, t, 777),
        ...milo({x: cx - 0.6, z: 0.6, heading: 0, walk: lt * 3.6, walkAmp: shake ? 0.15 : 0.85,
          blink: blink(t, 0.5), earFlap: Math.sin(t * 2.8) * 0.2,
          headPitch: shake ? Math.sin(lt * 14) * 0.14 : 0, trunkCurl: 0.5,
          mouth: talk(lt, 19, 22)}),
        ...momo(ride
          ? {x: cx - 0.75, z: 0.6, y: 1.62 + Math.abs(Math.sin(lt * 3.6)) * 0.05, heading: 0,
             sit: 0.85, armL: 2.4, armR: 0.6, blink: blink(t, 1.3), mouth: talk(lt, 7, 11)}
          : {x: cx + 1.7, z: -0.5, heading: 0, walk: lt * 5.4, walkAmp: 0.9,
             armL: Math.sin(lt * 5.4) * 0.5, armR: -Math.sin(lt * 5.4) * 0.5,
             blink: blink(t, 1.3), mouth: talk(lt, 14, 17)}),
        ...tula({x: cx - 3.1, z: 1.15, heading: 0, walk: lt * 3.4, walkAmp: 0.75,
          blink: blink(t, 0.9), neck: 0.8, mouth: 0}),
        ...kiki({x: cx + 2.6 + Math.sin(lt * 0.9) * 1.2, z: -2.2, y: 3.5 + Math.sin(lt * 1.7) * 0.4,
          heading: Math.cos(lt * 0.9) * 0.4, flap: lt * 9.5, flapAmp: 1, blink: blink(t, 2),
          mouth: talk(lt, 10, 13)}),
      ];
      if (lt > 18) { // mangoes fall
        for (let i = 0; i < 6; i++) {
          const fall = clamp((lt - 18 - i * 0.22) / 0.85);
          const my = lerp(3.6, 0.16, fall * fall);
          faces.push(...ellipsoid([cx + 3.9 + (i % 3) * 0.55, my, -1.1 + Math.floor(i / 3) * 0.7],
            [0.15, 0.17, 0.15], i % 2 ? '#f7a83c' : '#f7c948', 8, 6));
        }
      }
      return {faces, sky: ['#8fd8f7', '#dff6e9'], sun: [82, 13, '#fff3b0'],
        cam: {pos: [cx - 0.4, 2.9, 9.3], look: [cx + 0.4, 1.3, -1.8], fov: 46}};
    }
    case 6: { // S7 gorge log bridge
      const mo = move(lt, 6, 9.5, -4.6, 0.4, 4.8, 0.4, 0.5);
      const mi = move(lt, 10, 18, -5.2, 0.4, 3.4, 0.4, 0.55);
      const tu = move(lt, 17, 28.5, -5.6, 0.4, 2.2, 0.4, 0.4);
      const onLog = (x: number) => clamp(1 - Math.abs(x) / 4.6) * 0.55;
      const faces: Face[] = [
        ...hills({t}), ...clouds({t}),
        // cliffs + gorge
        ...box([-8.5, -1.6, 0], [11, 3.4, 15], '#8a6a4a'),
        ...box([8.5, -1.6, 0], [11, 3.4, 15], '#8a6a4a'),
        ...box([-8.5, 0.06, 0], [11, 0.14, 15], '#57a047'),
        ...box([8.5, 0.06, 0], [11, 0.14, 15], '#57a047'),
        quad([-3, -7.5, -7.5], [3, -7.5, -7.5], [3, -7.5, 3], [-3, -7.5, 3], '#1f7fc4'),
        ...forest({t, seed: 71, trees: 10}),
        // log bridge with slight wobble
        ...limb([-4.4, 0.42 + Math.sin(lt * 2.2) * 0.02, 0.4], [4.4, 0.42 - Math.sin(lt * 2.2) * 0.02, 0.4], 0.30, 0.30, '#7a5230', 10),
        ...ellipsoid([-4.4, 0.42, 0.4], [0.12, 0.30, 0.30], '#c9a86a', 9, 7),
        ...ellipsoid([4.4, 0.42, 0.4], [0.12, 0.30, 0.30], '#c9a86a', 9, 7),
        ...momo({...mo, y: onLog(mo.x) + Math.abs(Math.sin(lt * 4.5)) * (mo.u > 0 && mo.u < 1 ? 0.35 : 0.02),
          armL: 1.5, armR: 1.5, blink: blink(t, 1.2), mouth: talk(lt, 20, 24)}),
        ...kiki({x: lerp(-4, 4.6, seg(lt, 7, 11)) + Math.sin(lt * 1.1) * 0.7, z: -1.8,
          y: 3.3 + Math.sin(lt * 1.8) * 0.35, heading: Math.cos(lt * 1.1) * 0.5,
          flap: lt * 9.5, flapAmp: 1, blink: blink(t, 2), mouth: talk(lt, 8, 11)}),
        ...milo({...mi, y: onLog(mi.x), earFlap: 0.55, blink: blink(t, 0.4),
          headPitch: -0.25, trunkCurl: 0.9, mouth: talk(lt, 23, 27)}),
        ...tula({...tu, y: onLog(tu.x), blink: blink(t, 0.8), neck: lt > 15 && lt < 19 ? 0.25 : 0.75,
          headPitch: lt > 15 && lt < 19 ? -0.4 : 0, mouth: talk(lt, 19, 22)}),
      ];
      return {faces, sky: ['#8fd8f7', '#dff6e9'], sun: [82, 13, '#fff3b0'],
        cam: {pos: [lerp(-2.2, 1.6, u), 3.2, 10.9], look: [lerp(-1, 1.4, u), 0.9, -1], fov: 48}};
    }
    case 7: { // S8 dam, Milo pushes alone and slips
      const push = seg(lt, 7, 10) - seg(lt, 15.5, 17);
      const slip = seg(lt, 15.5, 16.6);
      const faces: Face[] = [
        ...hills({t, camX: 1}), ...ground({t, camX: 1, dry: 0.35}),
        ...river({t, camX: 1, river: 0.10}), ...forest({t, camX: 1, seed: 83, trees: 13}),
        ...clouds({t, camX: 1}),
        ...lake(5.4, -3.6, t, 10, 12),
        ...fallenTree(4.4, -3.6, Math.sin(lt * 9) * 0.006 * push),
        ...damRocks(4.4, -3.6),
        ...milo({x: lerp(0.6, 2.55, seg(lt, 3, 7)) - slip * 0.9, z: -1.4, heading: 0.25,
          walk: lt * 3.2, walkAmp: lt > 3 && lt < 7 ? 0.8 : push * 0.25,
          lean: -0.34 * push + slip * 0.30, blink: blink(t, 0.3),
          headPitch: -0.3 * push, trunkCurl: 0.15, earFlap: Math.sin(t * 3) * 0.18,
          bounce: -slip * 0.34, mouth: talk(lt, 20, 24)}),
        ...(slip > 0.1 && lt < 19 ? splash(1.7, 0.25, -1.4, t, 18, '#c9a86a', 1.1) : []),
        ...momo({x: -0.9, z: 0.9, heading: 0.5, sit: seg(lt, 17, 19), blink: blink(t, 1.4),
          armL: lt > 8 && lt < 15 ? 2.3 : 0.4, armR: lt > 8 && lt < 15 ? 2.3 : 0.4,
          mouth: talk(lt, 9, 14)}),
        ...tula({x: -2.3, z: 1.5, heading: 0.35, walk: lt * 2.6, walkAmp: lt < 6 ? 0.6 : 0,
          blink: blink(t, 0.8), neck: 0.85, mouth: talk(lt, 24, 27)}),
        ...kiki({x: 1.8 + Math.sin(lt * 0.8) * 1.4, z: -3.2, y: 4.1 + Math.sin(lt * 1.5) * 0.3,
          heading: Math.cos(lt * 0.8) * 0.6, flap: lt * 9.5, flapAmp: 1, blink: blink(t, 2.1)}),
      ];
      return {faces, sky: ['#8fd8f7', '#dff6e9'], sun: [82, 13, '#fff3b0'],
        cam: {pos: [lerp(-1, 0.6, u), 2.95, 9.9], look: [1.6, 1.4, -2.2], fov: 47}};
    }
    case 8: { // S9 teamwork plan in action
      const push = seg(lt, 16, 22);
      const trickle = seg(lt, 11, 17);
      const faces: Face[] = [
        ...hills({t, camX: 1}), ...ground({t, camX: 1, dry: 0.3}),
        ...river({t, camX: 1, river: 0.10 + trickle * 0.25}), ...forest({t, camX: 1, seed: 83, trees: 13}),
        ...clouds({t, camX: 1}),
        ...lake(5.4, -3.6, t, 10, 12),
        ...fallenTree(4.4, -3.6, Math.sin(lt * 7) * 0.01 * push + push * 0.05),
        ...damRocks(4.4, -3.6),
        // Momo in the branches untying vines
        ...momo({x: 4.15, z: -2.6, y: 2.55 + Math.sin(lt * 2.4) * 0.06, heading: 2.6,
          armL: 2.6 + Math.sin(lt * 5.2) * 0.55, armR: 2.6 - Math.sin(lt * 5.2) * 0.55,
          blink: blink(t, 1.2), mouth: talk(lt, 5, 9), tailCurl: 1.2}),
        // Tula digging channel
        ...tula({x: 2.7, z: 0.6, heading: 0.5, walk: lt * 4.6, walkAmp: 0.3, dig: seg(lt, 9, 11),
          blink: blink(t, 0.8), neck: 0.7, headPitch: -0.35, mouth: talk(lt, 1, 4)}),
        ...(lt > 10 ? splash(3.35, 0.18, 0.85, t, 12, '#a97e4f', 0.65) : []),
        // Kiki guiding from above
        ...kiki({x: 2.4 + Math.sin(lt * 0.7) * 1.1, z: -2.6, y: 4.5 + Math.sin(lt * 1.6) * 0.3,
          heading: Math.cos(lt * 0.7) * 0.5, flap: lt * 9.5, flapAmp: 1, blink: blink(t, 2),
          mouth: talk(lt, 14, 20)}),
        // Milo pushing where told
        ...milo({x: lerp(0.4, 2.6, seg(lt, 13, 16.5)), z: -1.5, heading: 0.22,
          walk: lt * 3.4, walkAmp: lt > 13 && lt < 16.5 ? 0.8 : push * 0.3,
          lean: -0.36 * push, blink: blink(t, 0.3), headPitch: -0.32 * push,
          earFlap: Math.sin(t * 3.2) * 0.2, trunkCurl: 0.2, mouth: talk(lt, 20, 24)}),
      ];
      return {faces, sky: ['#8fd8f7', '#dff6e9'], sun: [82, 13, '#fff3b0'],
        cam: {pos: [lerp(-0.6, 0.9, u), 3.0, 10.0], look: [1.9, 1.5, -2.2], fov: 47}};
    }
    case 9: { // S10 tree rolls, river bursts, ride home
      const roll = seg(lt, 2.5, 6.5);
      const ride = seg(lt, 7, 19);
      const cx = lerp(1, -13, ride);
      const waveX = lerp(4.4, -16, seg(lt, 5, 19));
      const faces: Face[] = [
        ...hills({t, camX: cx}), ...ground({t, camX: cx}),
        ...river({t, camX: cx, river: lerp(0.35, 1, seg(lt, 5, 10)), flow: t * 2.4}),
        ...forest({t, camX: cx, seed: 97, trees: 16}), ...clouds({t, camX: cx}),
        ...butterflies(t, cx, 4),
      ];
      if (lt < 12) {
        faces.push(...lake(5.4, -3.6, t, 10, 12));
        faces.push(...fallenTree(4.4 + roll * 2.2, -3.6, roll * 1.15, roll * 0.4));
        faces.push(...damRocks(4.4, -3.6));
      }
      // foam wave front
      if (lt > 4.5 && lt < 20) {
        for (let i = 0; i < 9; i++) {
          const wz = -5.6 + i * 0.55;
          faces.push(...ellipsoid([waveX + Math.sin(t * 6 + i) * 0.25, 0.55 + Math.sin(t * 7 + i * 1.7) * 0.16, wz],
            [0.75, 0.5, 0.42], i % 2 ? '#aee6fa' : '#e2f7fe', 8, 6));
        }
        faces.push(...splash(waveX, 0.7, -3.6, t, 20, '#aee6fa', 1.5));
      }
      const bobR = Math.sin(lt * 5.2) * 0.13 * ride;
      faces.push(
        ...milo({x: cx + 0.4, z: -2.7, y: 0.35 + bobR, heading: Math.PI, walk: lt * 4, walkAmp: 0.35,
          blink: blink(t, 0.3), trunkRaise: lt > 15 ? 0.9 : 0.3, trunkCurl: 0.2,
          earFlap: Math.sin(t * 3.4) * 0.25, mouth: talk(lt, 9, 14)}),
        ...(lt > 15.5 ? spray(cx - 0.7, 2.6 + bobR, -2.7, -0.8, t, 26) : []),
        ...momo({x: cx + 2.2, z: -3.9, y: 0.55 + Math.sin(lt * 5.2 + 1) * 0.15 * ride, heading: Math.PI,
          armL: 2.7, armR: 2.7, blink: blink(t, 1.3), mouth: talk(lt, 10, 15)}),
        ...tula({x: cx + 3.6, z: -2.9, y: 0.30 + Math.sin(lt * 5.2 + 2) * 0.12 * ride, heading: Math.PI,
          walk: lt * 5, walkAmp: 0.6, blink: blink(t, 0.8), neck: 0.95, mouth: talk(lt, 12, 16)}),
        ...kiki({x: cx + 0.6 + Math.sin(lt * 1.1) * 1.3, z: -2.4, y: 3.8 + Math.sin(lt * 1.9) * 0.35,
          heading: Math.PI + Math.cos(lt * 1.1) * 0.4, flap: lt * 10, flapAmp: 1,
          blink: blink(t, 2.1), mouth: talk(lt, 8, 12)}),
      );
      return {faces, sky: ['#8fd8f7', '#dff6e9'], sun: [82, 13, '#fff3b0'],
        cam: {pos: [cx + 0.8, 3.0, 9.8], look: [cx + 0.6, 1.35, -2.4], fov: 47}};
    }
    case 10: { // S11 sunset, river singing again
      const fishPh = (lt * 0.4) % 1;
      const faces: Face[] = [
        ...hills({t, hillCol: '#4a7d4f'}), ...ground({t}), ...river({t, river: 1}),
        ...forest({t, seed: 23}), ...clouds({t, clouds: 4}), ...butterflies(t, 0, 5),
        ...rock(2.6, -1.4, 1.5),
        // leaping fish
        ...ellipsoid([-3.4 + fishPh * 2.2, 0.25 + Math.sin(fishPh * Math.PI) * 0.85, -3.8],
          [0.34, 0.13, 0.11], '#f2994a', 8, 6),
        ...splash(-3.4, 0.12, -3.8, t, 10, '#aee6fa', 0.7),
        ...splash(-1.2, 0.12, -3.8, t + 0.5, 10, '#aee6fa', 0.7),
        // background animals drinking (simple deer + zebra silhouettes as low-poly)
        ...ellipsoid([-6.4, 1.05, -4.6], [0.72, 0.46, 0.38], '#c98d5a', 10, 7),
        ...limb([-5.85, 1.25, -4.6], [-5.45, 1.85, -4.6], 0.16, 0.12, '#c98d5a', 7),
        ...ellipsoid([-5.35, 1.95, -4.6], [0.26, 0.20, 0.18], '#d9a06a', 8, 6),
        ...cone([-5.45, 2.1, -4.72], [-5.7, 2.55, -4.85], 0.045, '#8a6238', 6),
        ...cone([-5.45, 2.1, -4.48], [-5.7, 2.55, -4.35], 0.045, '#8a6238', 6),
        ...limb([-6.9, 0.75, -4.4], [-6.9, 0.05, -4.4], 0.09, 0.06, '#b57e4e', 7),
        ...limb([-6.0, 0.75, -4.4], [-6.0, 0.05, -4.4], 0.09, 0.06, '#b57e4e', 7),
        ...limb([-6.9, 0.75, -4.85], [-6.9, 0.05, -4.85], 0.09, 0.06, '#b57e4e', 7),
        ...limb([-6.0, 0.75, -4.85], [-6.0, 0.05, -4.85], 0.09, 0.06, '#b57e4e', 7),
        ...milo({x: 0.4, z: -0.6, heading: -0.35, blink: blink(t, 0.4), trunkCurl: 0.55,
          earFlap: Math.sin(t * 1.8) * 0.12, mouth: talk(lt, 13, 17), bounce: idle(t)}),
        ...momo({x: 2.15, z: -1.15, y: 0.95, heading: -0.7, sit: 0.9, blink: blink(t, 1.4),
          armL: 0.5, armR: lt > 12 && lt < 15 ? 2.4 : 0.5, mouth: talk(lt, 12.5, 15)}),
        ...tula({x: 3.15, z: -1.7, y: 0.92, heading: -0.9, blink: blink(t, 0.8), neck: 0.9,
          mouth: talk(lt, 15.5, 22), headPitch: 0.1}),
        ...kiki({x: 1.35, z: -2.5, y: 1.65, heading: -0.8, perch: 1, flap: lt * 2, flapAmp: 0.05,
          blink: blink(t, 2), mouth: talk(lt, 6, 10)}),
        ...limb([1.35, 0, -2.5], [1.35, 1.62, -2.5], 0.09, 0.06, '#7a5230', 7),
      ];
      return {faces, sky: ['#ffb36b', '#ffe3b3'], sun: [50, 34, '#ff9e57'],
        cam: {pos: [lerp(-1.4, 0.4, u), 2.8, 9.4], look: [0.9, 1.3, -2], fov: 46}};
    }
    default: { // S12 moral + group portrait + wave
      const wave = lt > 16;
      const faces: Face[] = [
        ...hills({t}), ...ground({t}), ...river({t, river: 1}),
        ...forest({t, seed: 23}), ...clouds({t}), ...butterflies(t, 0, 6),
        ...rock(3.3, -2.0, 1.1),
        ...milo({x: -2.1, z: 0.3, heading: 1.25, blink: blink(t, 0.3),
          trunkRaise: wave ? 0.95 + Math.sin(lt * 5) * 0.12 : 0.25, trunkCurl: 0.3,
          earFlap: Math.sin(t * 2.2) * 0.18, mouth: talk(lt, 17, 21),
          bounce: wave ? Math.abs(Math.sin(lt * 3.4)) * 0.07 : idle(t)}),
        ...momo({x: -0.35, z: 0.75, heading: 1.45, blink: blink(t, 1.3),
          armL: wave ? 2.8 + Math.sin(lt * 7) * 0.45 : 0.4, armR: 0.4,
          bounce: wave ? Math.abs(Math.sin(lt * 4.4)) * 0.14 : 0, mouth: talk(lt, 18, 22)}),
        ...tula({x: 1.35, z: 0.55, heading: 1.75, blink: blink(t, 0.8), neck: 0.95,
          headYaw: wave ? Math.sin(lt * 2.6) * 0.35 : 0, mouth: talk(lt, 10, 15)}),
        ...kiki({x: 3.3, z: -2.0, y: 0.72, heading: 2.2, perch: 1,
          flap: lt * (wave ? 7 : 2), flapAmp: wave ? 0.55 : 0.05, blink: blink(t, 2),
          mouth: talk(lt, 19, 23)}),
      ];
      return {faces, sky: ['#ffb36b', '#cdeffd'], sun: [46, 26, '#ffb36b'],
        cam: {pos: [lerp(0.2, 0.1, u), 2.75, lerp(9.6, 8.0, u)], look: [0.2, 1.25, -1.2], fov: 46}};
    }
  }
}

const KEYWORDS = new Set(['milo', 'momo', 'kiki', 'tula', 'river', 'jungle', 'tree', 'water',
  'together', 'friends', 'friend', 'alone', 'small', 'mighty', 'silent', 'adventure', 'subscribe']);

function Captions({t}: {t: number}) {
  const vt = t - INTRO;
  // chunk words into 2-3 per caption within a sentence
  let cur: typeof WORDS = [];
  let sent = -1;
  const chunks: (typeof WORDS)[] = [];
  for (const w of WORDS) {
    if (w.sent !== sent || cur.length === 3) {
      if (cur.length) chunks.push(cur);
      cur = []; sent = w.sent;
    }
    cur.push(w);
  }
  if (cur.length) chunks.push(cur);
  const chunk = chunks.find((c) => vt >= c[0].start - 0.06 && vt <= c[c.length - 1].end + 0.14);
  if (!chunk) return null;
  return (
    <div style={{
      position: 'absolute', left: 0, right: 0, bottom: 54, display: 'flex',
      justifyContent: 'center', pointerEvents: 'none',
    }}>
      <div style={{
        background: 'rgba(8,26,18,0.72)', borderRadius: 20, padding: '14px 30px',
        display: 'flex', gap: 14, alignItems: 'center',
      }}>
        {chunk.map((w, i) => {
          const active = vt >= w.start && vt <= w.end;
          const key = KEYWORDS.has(w.w.toLowerCase().replace(/[^a-z]/g, ''));
          return (
            <span key={i} style={{
              fontFamily: 'Inter, system-ui, sans-serif', fontSize: 47, fontWeight: 800,
              color: key ? '#ffd83d' : '#ffffff',
              background: active ? '#ffffff' : 'transparent',
              ...(active ? {color: '#123524'} : {}),
              borderRadius: 12, padding: '2px 12px',
              textShadow: active ? 'none' : '0 2px 8px rgba(0,0,0,0.45)',
              transform: active ? 'scale(1.07)' : 'scale(1)',
            }}>{w.w}</span>
          );
        })}
      </div>
    </div>
  );
}

export const JungleMovie: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  let idx = 0;
  for (let i = 0; i < SCENE_STARTS.length; i++) if (t >= SCENE_STARTS[i]) idx = i;
  const start = SCENE_STARTS[idx];
  const end = idx + 1 < SCENE_STARTS.length ? SCENE_STARTS[idx + 1] : TOTAL_SEC;
  const lt = t - start + (idx === 0 ? INTRO : 0); // scene 1 visuals run under title
  const dur = end - start + (idx === 0 ? INTRO : 0);
  const out = scene(idx, lt, dur, t);
  const polys = project(out.faces, out.cam, width, height);
  // fade at scene boundaries (not at very start/end)
  let fade = 0;
  for (let i = 1; i < SCENE_STARTS.length; i++) {
    const d = Math.abs(t - SCENE_STARTS[i]);
    if (d < 0.32) fade = Math.max(fade, 1 - d / 0.32);
  }
  const titleU = seg(t, 0.25, 1.1) * (1 - seg(t, 3.6, 4.5));
  const endU = seg(t, TOTAL_SEC - 6.5, TOTAL_SEC - 5.2);
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${out.sky[0]} 0%, ${out.sky[1]} 62%)`}}>
      {out.sun && (
        <div style={{
          position: 'absolute', left: `${out.sun[0]}%`, top: `${out.sun[1]}%`,
          width: 150, height: 150, borderRadius: '50%', background: out.sun[2],
          boxShadow: `0 0 90px 45px ${out.sun[2]}66`, transform: 'translate(-50%,-50%)',
        }} />
      )}
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}
        style={{position: 'absolute', inset: 0}}>
        {polys.map((p, i) => (
          <polygon key={i} points={p.points} fill={p.fill} stroke={p.fill} strokeWidth={1.1} strokeLinejoin="round" />
        ))}
      </svg>
      {titleU > 0.01 && (
        <div style={{
          position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'flex-start', paddingTop: 105,
          opacity: titleU, pointerEvents: 'none',
        }}>
          <div style={{
            fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 900, fontSize: 96,
            color: '#ffffff', letterSpacing: 1, textAlign: 'center', lineHeight: 1.08,
            textShadow: '0 6px 0 #1d6b3c, 0 14px 34px rgba(0,0,0,0.4)',
            transform: `translateY(${(1 - titleU) * -36}px) scale(${0.92 + titleU * 0.08})`,
          }}>THE RIVER THAT<br />WENT SILENT</div>
          <div style={{
            marginTop: 22, fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 700,
            fontSize: 38, color: '#123524', background: '#ffd83d', borderRadius: 999,
            padding: '8px 30px', boxShadow: '0 8px 22px rgba(0,0,0,0.3)',
          }}>Milo · Momo · Kiki · Tula</div>
        </div>
      )}
      {endU > 0.01 && (
        <div style={{
          position: 'absolute', left: 0, right: 0, top: 64, display: 'flex',
          flexDirection: 'column', alignItems: 'center', gap: 18, opacity: endU,
          pointerEvents: 'none',
        }}>
          <div style={{
            fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 900, fontSize: 58,
            color: '#ffffff', textShadow: '0 4px 0 #1d6b3c, 0 10px 26px rgba(0,0,0,0.45)',
            textAlign: 'center',
          }}>Nobody is too small to help.</div>
          <div style={{
            fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 800, fontSize: 36,
            color: '#ffffff', background: '#e23b3b', borderRadius: 999, padding: '10px 36px',
            boxShadow: '0 10px 26px rgba(0,0,0,0.35)',
          }}>SUBSCRIBE for more stories</div>
        </div>
      )}
      <Captions t={t} />
      {fade > 0.01 && (
        <AbsoluteFill style={{background: '#0d2b1a', opacity: fade * 0.92, pointerEvents: 'none'}} />
      )}
    </AbsoluteFill>
  );
};
