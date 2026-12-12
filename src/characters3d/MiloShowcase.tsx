// Approval showcase for Milo v2: still poses + expressions (via props) and
// 8s movement test. Clean light studio background — character approval only,
// scene backgrounds are decided separately per video.
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useFrame, useThree} from '@react-three/fiber';
import {Milo, MiloPose, miloWalkSpeed} from './Milo';

// Keeps the camera aimed every frame (onCreated lookAt is not enough when
// the camera dollies).
const CameraRig: React.FC<{pos: [number, number, number]; look: [number, number, number]}> = ({pos, look}) => {
  const camera = useThree((s) => s.camera);
  useFrame(() => {
    camera.position.set(...pos);
    camera.lookAt(...look);
  });
  return null;
};

export type MiloShot = {
  pose: MiloPose;
  cam: [number, number, number];
  look: [number, number, number];
  fov?: number;
};

const FACE_CAM: [number, number, number] = [3.4, 1.75, 1.35];
const FACE_LOOK: [number, number, number] = [0.55, 1.2, 0];

export const MILO_SHOTS: Record<string, MiloShot> = {
  front: {
    pose: {earFlap: 0.3, trunkCurl: 0.15, expressions: {happy: 0.85}},
    cam: [4.9, 1.55, 0],
    look: [0.15, 1.0, 0],
  },
  walk: {
    pose: {walkPhase: 0.9, walkAmp: 1, earFlap: 0.2, trunkCurl: 0.18, tailWag: 0.5, expressions: {happy: 0.6}},
    cam: [0.5, 1.45, 5.3],
    look: [0.05, 0.95, 0],
  },
  hero: {
    pose: {earFlap: 0.55, trunkRaise: 0.72, trunkCurl: 0.25, headPitch: 0.14, expressions: {happy: 1}, bounce: 0.03},
    cam: [3.7, 1.9, 3.7],
    look: [0.15, 1.1, 0],
  },
  face: {
    pose: {earFlap: 0.45, trunkCurl: 0.22, headYaw: 0.18, expressions: {happy: 1}},
    cam: FACE_CAM,
    look: FACE_LOOK,
    fov: 38,
  },
  sit: {
    pose: {sit: 1, earFlap: 0.4, trunkCurl: 0.38, expressions: {happy: 0.9}, tailWag: -0.4},
    cam: [3.5, 1.6, 3.3],
    look: [0.05, 0.9, 0],
  },
  back: {
    pose: {earFlap: 0.5, trunkCurl: 0.15, tailWag: 0.7, headYaw: -0.45},
    cam: [-4.0, 2.0, 3.1],
    look: [0, 1.0, 0],
  },
  neutral: {
    pose: {earFlap: 0.3},
    cam: [4.9, 1.55, 0],
    look: [0.15, 1.0, 0],
  },
  expr_happy: {pose: {expressions: {happy: 1}, earFlap: 0.35}, cam: FACE_CAM, look: FACE_LOOK, fov: 38},
  expr_surprised: {pose: {expressions: {surprised: 1}, earFlap: 0.3}, cam: FACE_CAM, look: FACE_LOOK, fov: 38},
  expr_sad: {pose: {expressions: {sad: 1}, earFlap: 0.2, trunkCurl: 0.05}, cam: FACE_CAM, look: FACE_LOOK, fov: 38},
  expr_laughing: {pose: {expressions: {laughing: 1}, earFlap: 0.45, bounce: 0.05}, cam: FACE_CAM, look: FACE_LOOK, fov: 38},
  expr_sleepy: {pose: {expressions: {sleepy: 1}, earFlap: 0.15, headTilt: 0.12}, cam: FACE_CAM, look: FACE_LOOK, fov: 38},
  expr_determined: {pose: {expressions: {determined: 1}, earFlap: 0.3}, cam: FACE_CAM, look: FACE_LOOK, fov: 38},
};

const Stage: React.FC<{children: React.ReactNode; stripes?: boolean}> = ({children, stripes}) => (
  <>
    <color attach="background" args={['#f2f5ee']} />
    <fog attach="fog" args={['#f2f5ee', 16, 34]} />
    <hemisphereLight args={['#ffffff', '#c2d4b2', 1.05]} />
    <directionalLight
      position={[5, 8, 4]}
      intensity={2.1}
      color="#fff3df"
      castShadow
      shadow-mapSize-width={1024}
      shadow-mapSize-height={1024}
      shadow-camera-left={-6}
      shadow-camera-right={6}
      shadow-camera-top={6}
      shadow-camera-bottom={-6}
      shadow-bias={-0.0004}
    />
    <directionalLight position={[-6, 4, -5]} intensity={1.15} color="#cfe4ff" />
    <directionalLight position={[2, 3, -6]} intensity={0.55} color="#ffffff" />
    {/* soft front fill so the face reads */}
    <pointLight position={[4, 2.2, 0]} intensity={6} color="#fff8ee" distance={14} decay={1.6} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
      <circleGeometry args={[18, 64]} />
      <meshStandardMaterial color="#e3ecd8" roughness={1} />
    </mesh>
    {stripes &&
      Array.from({length: 25}, (_, i) => (
        <mesh
          key={i}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[-8 + i * 0.75, 0.001, 0]}
          receiveShadow
        >
          <planeGeometry args={[0.14, 7]} />
          <meshStandardMaterial color={i % 2 ? '#cfdec0' : '#bccfa9'} roughness={1} />
        </mesh>
      ))}
    {children}
  </>
);

export const MiloStill: React.FC<{shot?: string}> = ({shot = 'hero'}) => {
  const {width, height} = useVideoConfig();
  const s = MILO_SHOTS[shot] ?? MILO_SHOTS.hero;
  return (
    <AbsoluteFill>
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{position: s.cam, fov: s.fov ?? 40, near: 0.1, far: 100}}
        gl={{antialias: true}}
      >
        <CameraRig pos={s.cam} look={s.look} />
        <Stage>
          <Milo pose={s.pose} />
        </Stage>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

// 6s movement proof (v3 face check):
//  0.0–2.4s walk toward camera (waddle, ground stripes prove no foot sliding)
//  2.4–3.4s stop, happy smile + trunk raise + ear flap
//  3.4–4.4s surprised
//  4.4–6.0s laughing bounce + ear flap + trunk raise
const ramp = (t: number, a: number, b: number) =>
  Math.max(0, Math.min(1, (t - a) / (b - a)));
const smooth = (x: number) => x * x * (3 - 2 * x);

export const MiloTest: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  const t = frame / fps;

  const freq = 0.95; // stride cycles/sec
  const walkEnd = 2.4;
  const walkAmp = t < walkEnd ? smooth(ramp(t, 0, 0.5)) : 1 - smooth(ramp(t, walkEnd, walkEnd + 0.45));
  // Phase integrates amp so feet never slide while starting/stopping.
  const phaseAt = (tt: number) => {
    const steps = 240;
    let p = 0;
    for (let i = 0; i < steps; i++) {
      const s = (tt * i) / steps;
      const a = s < walkEnd ? smooth(ramp(s, 0, 0.5)) : 1 - smooth(ramp(s, walkEnd, walkEnd + 0.45));
      p += (a * freq * 2 * Math.PI * tt) / steps;
    }
    return p;
  };
  const walkPhase = phaseAt(t);
  // Forward travel matched to stride (no sliding), same integration.
  const travelAt = (tt: number) => {
    const steps = 240;
    let d = 0;
    for (let i = 0; i < steps; i++) {
      const s = (tt * i) / steps;
      const a = s < walkEnd ? smooth(ramp(s, 0, 0.5)) : 1 - smooth(ramp(s, walkEnd, walkEnd + 0.45));
      d += (miloWalkSpeed(freq, a) * tt) / steps;
    }
    return d;
  };
  const travel = travelAt(t);
  const startX = -1.55;
  const miloX = startX + travel;

  const happy = smooth(ramp(t, 2.5, 3.0)) * (1 - smooth(ramp(t, 3.35, 3.65)));
  const surprised = smooth(ramp(t, 3.45, 3.75)) * (1 - smooth(ramp(t, 4.3, 4.6)));
  const laughing = smooth(ramp(t, 4.45, 4.85));
  const blinkPulse = (c: number) => Math.max(0, 1 - Math.abs(t - c) / 0.09);
  const blink = Math.max(blinkPulse(1.2), blinkPulse(2.3), blinkPulse(5.7));

  const pose: MiloPose = {
    walkPhase,
    walkAmp,
    earFlap:
      0.3 +
      walkAmp * 0.1 +
      happy * 0.45 * Math.sin(t * Math.PI * 3.2) +
      laughing * 0.4 * Math.sin(t * Math.PI * 4.4),
    trunkCurl: 0.15 + happy * 0.1,
    trunkRaise: happy * (0.55 + 0.45 * Math.sin(Math.min(1, (t - 2.5) / 0.9) * Math.PI)) + laughing * 0.35,
    headYaw: Math.sin(t * 0.8) * 0.14 * (1 - laughing),
    headPitch: laughing * 0.1,
    headTilt: laughing * Math.sin(t * Math.PI * 2.2) * 0.09,
    blink,
    bounce: laughing * Math.abs(Math.sin((t - 4.5) * Math.PI * 2.2)) * 0.09,
    tailWag: Math.sin(t * Math.PI * 2.6),
    expressions: {
      happy: Math.max(walkAmp * 0.55, happy),
      surprised,
      laughing,
    },
  };

  // Camera dollies back with Milo while walking, then settles front 3/4.
  const camX = miloX + 4.35;
  const cam: [number, number, number] = [camX, 1.62, 2.55 - ramp(t, 2.4, 3.2) * 0.55];
  return (
    <AbsoluteFill>
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{position: cam, fov: 40, near: 0.1, far: 100}}
        gl={{antialias: true}}
      >
        <CameraRig pos={cam} look={[miloX + 0.1, 1.02, 0]} />
        <Stage stripes>
          <group position={[miloX, 0, 0]} rotation={[0, 0, 0]}>
            <Milo pose={pose} />
          </group>
        </Stage>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
