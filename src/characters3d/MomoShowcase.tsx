// Approval showcase for Momo: stills + 6s movement test.
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useFrame, useThree} from '@react-three/fiber';
import {Momo, MomoPose, momoWalkSpeed} from './Momo';

const CameraRig: React.FC<{pos: [number, number, number]; look: [number, number, number]}> = ({pos, look}) => {
  const camera = useThree((s) => s.camera);
  useFrame(() => { camera.position.set(...pos); camera.lookAt(...look); });
  return null;
};

const FACE_CAM: [number, number, number] = [3.1, 1.85, 1.25];
const FACE_LOOK: [number, number, number] = [0.15, 1.42, 0];

export const MOMO_SHOTS: Record<string, {pose: MomoPose; cam: [number, number, number]; look: [number, number, number]; fov?: number}> = {
  front: {pose: {expressions: {happy: 0.85}, wave: 0.6, walkPhase: 1.2}, cam: [4.6, 1.5, 0], look: [0, 1.0, 0]},
  neutral: {pose: {}, cam: [4.6, 1.5, 0], look: [0, 1.0, 0]},
  walk: {pose: {walkPhase: 0.9, walkAmp: 1, expressions: {happy: 0.6}}, cam: [0.4, 1.35, 5.0], look: [0, 0.95, 0]},
  hero: {pose: {armRaise: 1, expressions: {laughing: 0.85}, bounce: 0.06, walkPhase: 2.0}, cam: [3.5, 1.8, 3.5], look: [0, 1.05, 0]},
  face: {pose: {expressions: {happy: 1}, headYaw: 0.18}, cam: FACE_CAM, look: FACE_LOOK, fov: 38},
  sit: {pose: {sit: 1, expressions: {happy: 0.9}, wave: 0.5, walkPhase: 1.0}, cam: [3.3, 1.5, 3.1], look: [0, 0.85, 0]},
  back: {pose: {headYaw: -0.5, tailCurl: 0.6}, cam: [-3.8, 1.9, 3.0], look: [0, 1.0, 0]},
  expr_happy: {pose: {expressions: {happy: 1}}, cam: FACE_CAM, look: FACE_LOOK, fov: 38},
  expr_surprised: {pose: {expressions: {surprised: 1}, armRaise: 0.5}, cam: FACE_CAM, look: FACE_LOOK, fov: 38},
  expr_sad: {pose: {expressions: {sad: 1}}, cam: FACE_CAM, look: FACE_LOOK, fov: 38},
  expr_laughing: {pose: {expressions: {laughing: 1}, bounce: 0.05}, cam: FACE_CAM, look: FACE_LOOK, fov: 38},
  expr_sleepy: {pose: {expressions: {sleepy: 1}, headTilt: 0.14}, cam: FACE_CAM, look: FACE_LOOK, fov: 38},
  expr_determined: {pose: {expressions: {determined: 1}}, cam: FACE_CAM, look: FACE_LOOK, fov: 38},
};

const Stage: React.FC<{children: React.ReactNode; stripes?: boolean}> = ({children, stripes}) => (
  <>
    <color attach="background" args={['#f2f5ee']} />
    <fog attach="fog" args={['#f2f5ee', 16, 34]} />
    <hemisphereLight args={['#ffffff', '#c2d4b2', 1.05]} />
    <directionalLight position={[5, 8, 4]} intensity={2.1} color="#fff3df" castShadow
      shadow-mapSize-width={1024} shadow-mapSize-height={1024}
      shadow-camera-left={-6} shadow-camera-right={6}
      shadow-camera-top={6} shadow-camera-bottom={-6} shadow-bias={-0.0004} />
    <directionalLight position={[-6, 4, -5]} intensity={1.15} color="#cfe4ff" />
    <directionalLight position={[2, 3, -6]} intensity={0.55} color="#ffffff" />
    <pointLight position={[4, 2.2, 0]} intensity={6} color="#fff8ee" distance={14} decay={1.6} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
      <circleGeometry args={[18, 64]} />
      <meshStandardMaterial color="#e3ecd8" roughness={1} />
    </mesh>
    {stripes && Array.from({length: 25}, (_, i) => (
      <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-8 + i * 0.75, 0.001, 0]} receiveShadow>
        <planeGeometry args={[0.14, 7]} />
        <meshStandardMaterial color={i % 2 ? '#cfdec0' : '#bccfa9'} roughness={1} />
      </mesh>
    ))}
    {children}
  </>
);

export const MomoStill: React.FC<{shot?: string}> = ({shot = 'hero'}) => {
  const {width, height} = useVideoConfig();
  const s = MOMO_SHOTS[shot] ?? MOMO_SHOTS.hero;
  return (
    <AbsoluteFill>
      <ThreeCanvas width={width} height={height} shadows
        camera={{position: s.cam, fov: s.fov ?? 40, near: 0.1, far: 100}} gl={{antialias: true}}>
        <CameraRig pos={s.cam} look={s.look} />
        <Stage><Momo pose={s.pose} /></Stage>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

// 6s: walk toward camera (stripes prove no sliding), stop + wave happy,
// surprised arms up, laughing bounce.
const ramp = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const smooth = (x: number) => x * x * (3 - 2 * x);

export const MomoTest: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  const t = frame / fps;
  const freq = 1.05;
  const walkEnd = 2.4;
  const ampAt = (s: number) =>
    s < walkEnd ? smooth(ramp(s, 0, 0.5)) : 1 - smooth(ramp(s, walkEnd, walkEnd + 0.45));
  const walkAmp = ampAt(t);
  const integrate = (fn: (a: number) => number) => {
    const steps = 240; let v = 0;
    for (let i = 0; i < steps; i++) v += (fn(ampAt((t * i) / steps)) * t) / steps;
    return v;
  };
  const walkPhase = integrate((a) => a * freq * 2 * Math.PI);
  const travel = integrate((a) => momoWalkSpeed(freq, a));
  const momoX = -1.5 + travel;

  const happy = smooth(ramp(t, 2.5, 3.0)) * (1 - smooth(ramp(t, 3.35, 3.65)));
  const surprised = smooth(ramp(t, 3.45, 3.75)) * (1 - smooth(ramp(t, 4.3, 4.6)));
  const laughing = smooth(ramp(t, 4.45, 4.85));
  const blinkPulse = (c: number) => Math.max(0, 1 - Math.abs(t - c) / 0.09);
  const blink = Math.max(blinkPulse(1.2), blinkPulse(2.3), blinkPulse(5.7));

  const pose: MomoPose = {
    walkPhase, walkAmp, blink,
    wave: happy,
    armRaise: surprised * 0.9 + laughing * (0.7 + 0.3 * Math.sin(t * Math.PI * 4.4)),
    earWiggle: Math.sin(t * Math.PI * 3) * (happy + laughing) * 0.7,
    headYaw: Math.sin(t * 0.8) * 0.14 * (1 - laughing),
    headTilt: laughing * Math.sin(t * Math.PI * 2.2) * 0.1,
    bounce: laughing * Math.abs(Math.sin((t - 4.5) * Math.PI * 2.2)) * 0.1,
    expressions: {happy: Math.max(walkAmp * 0.55, happy), surprised, laughing},
  };
  const cam: [number, number, number] = [momoX + 4.2, 1.6, 2.5 - ramp(t, 2.4, 3.2) * 0.55];
  return (
    <AbsoluteFill>
      <ThreeCanvas width={width} height={height} shadows
        camera={{position: cam, fov: 40, near: 0.1, far: 100}} gl={{antialias: true}}>
        <CameraRig pos={cam} look={[momoX + 0.05, 1.0, 0]} />
        <Stage stripes>
          <group position={[momoX, 0, 0]}><Momo pose={pose} /></group>
        </Stage>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
