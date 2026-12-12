// Approval showcase for REALISTIC Momo (capuchin GLB): stills + 6s test.
// Limb articulation is the top check (user: cute Momo's legs/arms looked
// broken) — walk/run clips must show natural elbow/knee bends.
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig, delayRender, continueRender, cancelRender} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useFrame, useThree} from '@react-three/fiber';
import {Momo, MomoClip, loadMomo, LoadedMomo} from './Momo';

const CameraRig: React.FC<{pos: [number, number, number]; look: [number, number, number]}> = ({pos, look}) => {
  const camera = useThree((s) => s.camera);
  useFrame(() => { camera.position.set(...pos); camera.lookAt(...look); });
  return null;
};

interface Shot {clip: MomoClip; time: number; cam: [number, number, number]; look: [number, number, number]; fov?: number}

export const MOMO_SHOTS: Record<string, Shot> = {
  front: {clip: 'Idle', time: 0.4, cam: [2.9, 0.95, 0], look: [0, 0.65, 0]},
  walk: {clip: 'Walk', time: 0.35, cam: [0.2, 0.9, 3.2], look: [0, 0.6, 0]},
  hero: {clip: 'Walk', time: 0.7, cam: [2.3, 1.25, 2.3], look: [0, 0.65, 0]},
  face: {clip: 'Idle', time: 0.4, cam: [1.9, 0.95, 0.85], look: [0.55, 0.75, 0], fov: 36},
  sit: {clip: 'Idle', time: 1.2, cam: [2.2, 1.1, 2.0], look: [0, 0.6, 0]},
  back: {clip: 'Walk', time: 0.2, cam: [-2.5, 1.35, 1.9], look: [0, 0.65, 0]},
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

const useLoadedMomo = (): LoadedMomo | null => {
  const [loaded, setLoaded] = React.useState<LoadedMomo | null>(null);
  const [handle] = React.useState(() => delayRender('Loading Momo GLB (DOM)'));
  React.useEffect(() => {
    loadMomo().then((l) => { setLoaded(l); }).catch((e) => cancelRender(e));
  }, []);
  React.useEffect(() => {
    if (!loaded) return;
    const id = requestAnimationFrame(() =>
      requestAnimationFrame(() => continueRender(handle)));
    return () => cancelAnimationFrame(id);
  }, [loaded, handle]);
  return loaded;
};

export const MomoStill: React.FC<{shot?: string}> = ({shot = 'hero'}) => {
  const loaded = useLoadedMomo();
  const {width, height} = useVideoConfig();
  const s = MOMO_SHOTS[shot] ?? MOMO_SHOTS.hero;
  return (
    <AbsoluteFill>
      <ThreeCanvas width={width} height={height} shadows
        camera={{position: s.cam, fov: s.fov ?? 40, near: 0.1, far: 100}} gl={{antialias: true}}>
        <CameraRig pos={s.cam} look={s.look} />
        <Stage><Momo clip={s.clip} time={s.time} loaded={loaded} /></Stage>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

// 6s: Walk across stripes (limb bends + ground contact), Idle, then Run.
export const MomoTest: React.FC = () => {
  const loaded = useLoadedMomo();
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  const t = frame / fps;
  let clip: MomoClip = 'Walk';
  let clipTime = t;
  let x = -2.2 + t * 0.85;
  if (t >= 3 && t < 4.2) { clip = 'Idle'; clipTime = t - 3; x = 0.35; }
  if (t >= 4.2) { clip = 'Run'; clipTime = t - 4.2; x = 0.35 + (t - 4.2) * 1.5; }
  const cam: [number, number, number] = [x + 1.9, 1.15, 2.7];
  return (
    <AbsoluteFill>
      <ThreeCanvas width={width} height={height} shadows
        camera={{position: cam, fov: 40, near: 0.1, far: 100}} gl={{antialias: true}}>
        <CameraRig pos={cam} look={[x, 0.6, 0]} />
        <Stage stripes>
          <Momo clip={clip} time={clipTime} position={[x, 0, 0]} loaded={loaded} />
        </Stage>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
