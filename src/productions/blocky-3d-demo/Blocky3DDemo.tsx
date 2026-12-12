import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useFrame, useThree} from '@react-three/fiber';
import '../../fonts';

/* Original code-built 3D blocky story demo (10s). No images, no copied
 * characters/story. Real articulated walk cycle, moving vehicle with
 * spinning wheels, camera tracking. VO timings match blocky-demo. */
const FF = 'Inter, sans-serif';
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const ramp = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const smooth = (x: number) => x * x * (3 - 2 * x);
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

type W = {w: string; start: number; end: number; sent: number; key?: boolean};
const mk = (sent: number, start: number, dur: number, text: string, keys: string[]): W[] => {
  const ws = text.split(' ');
  return ws.map((w, i) => ({w, sent, start: start + (dur * i) / ws.length, end: start + (dur * (i + 1)) / ws.length, key: keys.includes(w.toLowerCase().replace(/[.,]/g, ''))}));
};
const WORDS: W[] = [
  ...mk(1, 0.05, 2.7, 'In my town, every shadow points north.', ['shadow', 'north']),
  ...mk(2, 3.06, 0.85, 'Except mine.', ['except', 'mine']),
  ...mk(3, 4.2, 3.0, 'This morning, it pointed at the old blue door.', ['pointed', 'blue', 'door']),
  ...mk(4, 7.55, 1.9, 'And then... it waved at me.', ['waved', 'me']),
];
const Captions: React.FC = () => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const t = f / fps;
  const cur = WORDS.findIndex((w) => t >= w.start && t < w.end);
  const idx = cur >= 0 ? cur : WORDS.filter((w) => t >= w.end).length - 1;
  if (idx < 0) return null;
  const sent = WORDS[idx].sent;
  const ws = WORDS.filter((w) => w.sent === sent);
  const local = ws.indexOf(WORDS[idx]);
  const chunk = Math.floor(local / 3) * 3;
  const show = ws.slice(chunk, chunk + 3);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 140, display: 'flex', justifyContent: 'center', zIndex: 40, padding: '0 40px'}}>
      <div style={{fontFamily: FF, fontWeight: 900, fontSize: 84, lineHeight: 1.12, textAlign: 'center', textTransform: 'uppercase', textShadow: '0 6px 0 rgba(0,0,0,0.85), 0 14px 44px rgba(0,0,0,0.7)'}}>
        {show.map((w, i) => {
          const isCur = chunk + i === local;
          return <span key={i} style={{color: isCur ? '#FFE600' : w.key ? '#FFD23F' : '#FFFFFF', margin: '0 16px', display: 'inline-block', transform: isCur ? 'scale(1.12)' : 'scale(1)'}}>{w.w}</span>;
        })}
      </div>
    </div>
  );
};
const PopText: React.FC<{text: string; at: number; color?: string; size?: number; top?: number}> = ({text, at, color = '#FFE600', size = 110, top = 190}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const t = f / fps;
  const p = clamp01((t - at) / 0.28);
  if (p <= 0 || t > at + 1.55) return null;
  const s = p < 0.7 ? 0.5 + (1 - Math.pow(1 - p / 0.7, 3)) * 0.68 : 1.18 - 0.18 * ((p - 0.7) / 0.3);
  return (
    <div style={{position: 'absolute', top, left: 0, right: 0, textAlign: 'center', zIndex: 35, transform: `scale(${s}) rotate(-3deg)`, opacity: p}}>
      <span style={{fontFamily: FF, fontWeight: 900, fontSize: size, color, letterSpacing: 2, textTransform: 'uppercase', textShadow: '0 7px 0 rgba(0,0,0,0.9)', WebkitTextStroke: '3px rgba(0,0,0,0.85)'}}>{text}</span>
    </div>
  );
};

/* ---------- 3D pieces ---------- */
const Box: React.FC<{p: [number, number, number]; s: [number, number, number]; c: string; r?: [number, number, number]; rough?: number}> = ({p, s, c, r, rough = 0.85}) => (
  <mesh position={p} rotation={r} castShadow receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} roughness={rough} />
  </mesh>
);

/* Blocky kid, built facing +Z. Arms/legs pivot at shoulder/hip. */
const Kid: React.FC<{t: number; walkAmp: number; phase: number; armUp: number; wave: number; headDown: number}> = ({t, walkAmp, phase, armUp, wave, headDown}) => {
  const swing = Math.sin(phase) * 0.75 * walkAmp;
  const bob = Math.abs(Math.cos(phase)) * 0.07 * walkAmp;
  const waveRot = wave > 0 ? -2.95 + Math.sin(t * 14) * 0.45 * wave : 0;
  return (
    <group position={[0, bob, 0]}>
      {/* legs */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.17, 0.78, 0]} rotation={[side * swing, 0, 0]}>
          <Box p={[0, -0.32, 0]} s={[0.26, 0.64, 0.3]} c="#2b3a67" />
          <Box p={[0, -0.72, 0.07]} s={[0.28, 0.14, 0.44]} c="#e63946" />
        </group>
      ))}
      {/* torso */}
      <Box p={[0, 1.18, 0]} s={[0.72, 0.82, 0.42]} c="#12b5a5" />
      <Box p={[0, 1.18, 0.22]} s={[0.4, 0.5, 0.03]} c="#0e9488" />
      {/* arms */}
      <group position={[-0.47, 1.5, 0]} rotation={[swing - armUp * 2.4, 0, 0.12 + armUp * 0.5]}>
        <Box p={[0, -0.3, 0]} s={[0.24, 0.62, 0.28]} c="#12b5a5" />
        <Box p={[0, -0.68, 0]} s={[0.24, 0.18, 0.26]} c="#f2c094" />
      </group>
      <group position={[0.47, 1.5, 0]} rotation={wave > 0 ? [0, 0, waveRot] : [-swing - armUp * 2.4, 0, -0.12 - armUp * 0.5]}>
        <Box p={[0, -0.3, 0]} s={[0.24, 0.62, 0.28]} c="#12b5a5" />
        <Box p={[0, -0.68, 0]} s={[0.24, 0.18, 0.26]} c="#f2c094" />
      </group>
      {/* head */}
      <group position={[0, 1.62, 0]} rotation={[headDown * 0.55, Math.sin(t * 0.9) * 0.08, 0]}>
        <Box p={[0, 0.34, 0]} s={[0.66, 0.62, 0.6]} c="#f2c094" />
        <Box p={[0, 0.68, -0.03]} s={[0.72, 0.2, 0.66]} c="#5b3a1e" />
        <Box p={[0, 0.52, 0.28]} s={[0.72, 0.16, 0.08]} c="#5b3a1e" />
        <Box p={[-0.16, 0.36, 0.31]} s={[0.09, 0.14, 0.03]} c="#1a1a1a" />
        <Box p={[0.16, 0.36, 0.31]} s={[0.09, 0.14, 0.03]} c="#1a1a1a" />
        <Box p={[0, 0.14, 0.31]} s={[0.2, 0.05, 0.03]} c="#8a4b2a" />
        <Box p={[-0.26, 0.2, 0.31]} s={[0.11, 0.08, 0.02]} c="#f4a6a0" />
        <Box p={[0.26, 0.2, 0.31]} s={[0.11, 0.08, 0.02]} c="#f4a6a0" />
      </group>
    </group>
  );
};

const House: React.FC<{x: number; z: number; wall: string; roof: string; door?: string; s?: number}> = ({x, z, wall, roof, door = '#7a4a21', s = 1}) => (
  <group position={[x, 0, z]} scale={s}>
    <Box p={[0, 1.1, 0]} s={[2.4, 2.2, 2]} c={wall} />
    <mesh position={[0, 2.75, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
      <coneGeometry args={[2.05, 1.15, 4]} />
      <meshStandardMaterial color={roof} roughness={0.9} flatShading />
    </mesh>
    <Box p={[0, 0.65, 1.02]} s={[0.62, 1.3, 0.08]} c={door} />
    <Box p={[0.2, 0.65, 1.08]} s={[0.09, 0.09, 0.06]} c="#ffd23f" />
    <Box p={[-0.72, 1.45, 1.02]} s={[0.55, 0.55, 0.06]} c="#bfe8ff" rough={0.25} />
    <Box p={[0.72, 1.45, 1.02]} s={[0.55, 0.55, 0.06]} c="#bfe8ff" rough={0.25} />
  </group>
);
const Tree: React.FC<{x: number; z: number; s?: number}> = ({x, z, s = 1}) => (
  <group position={[x, 0, z]} scale={s}>
    <mesh position={[0, 0.55, 0]} castShadow><cylinderGeometry args={[0.14, 0.18, 1.1, 10]} /><meshStandardMaterial color="#7a4a21" roughness={1} /></mesh>
    <Box p={[0, 1.55, 0]} s={[1.05, 1.05, 1.05]} c="#2e9e4f" />
    <Box p={[0.3, 2.15, 0.15]} s={[0.7, 0.7, 0.7]} c="#37b85c" />
  </group>
);
const Car: React.FC<{x: number; z: number; dir: number; t: number; c: string}> = ({x, z, dir, t, c}) => {
  const wheelRot = -dir * t * 9;
  return (
    <group position={[x, 0, z]} rotation={[0, dir > 0 ? 0 : Math.PI, 0]}>
      <Box p={[0, 0.52, 0]} s={[2.3, 0.55, 1.05]} c={c} rough={0.4} />
      <Box p={[-0.1, 0.98, 0]} s={[1.25, 0.5, 0.95]} c={c} rough={0.4} />
      <Box p={[-0.1, 1.0, 0.49]} s={[1.1, 0.38, 0.04]} c="#bfe8ff" rough={0.2} />
      <Box p={[-0.1, 1.0, -0.49]} s={[1.1, 0.38, 0.04]} c="#bfe8ff" rough={0.2} />
      <Box p={[1.16, 0.55, 0.32]} s={[0.06, 0.18, 0.24]} c="#ffe98a" />
      <Box p={[1.16, 0.55, -0.32]} s={[0.06, 0.18, 0.24]} c="#ffe98a" />
      {[[0.78, 0.55], [0.78, -0.55], [-0.78, 0.55], [-0.78, -0.55]].map(([wx, wz], i) => (
        <group key={i} position={[wx, 0.3, wz]} rotation={[0, 0, wheelRot]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.3, 0.3, 0.22, 20]} />
            <meshStandardMaterial color="#1c1c22" roughness={0.9} />
          </mesh>
          <Box p={[0, 0, wz > 0 ? 0.12 : -0.12]} s={[0.42, 0.1, 0.03]} c="#cfd6dd" />
          <Box p={[0, 0, wz > 0 ? 0.12 : -0.12]} s={[0.1, 0.42, 0.03]} c="#cfd6dd" />
        </group>
      ))}
    </group>
  );
};

const CameraRig: React.FC<{t: number; kidX: number}> = ({t, kidX}) => {
  const camera = useThree((s) => s.camera);
  useFrame(() => {
    let px: number, py: number, pz: number, lx: number, ly: number;
    if (t < 3.0) { const p = smooth(ramp(t, 0, 3)); px = lerp(-5.2, -1.6, p); py = lerp(2.6, 2.0, p); pz = 9.2; lx = kidX; ly = 1.35; }
    else if (t < 4.15) { const p = smooth(ramp(t, 3, 4.15)); px = lerp(-1.6, 0.2, p); py = lerp(2.0, 1.8, p); pz = lerp(9.2, 7.6, p); lx = kidX + 0.3; ly = lerp(1.35, 1.0, p); }
    else if (t < 7.48) { const p = smooth(ramp(t, 4.15, 7.48)); px = lerp(0.2, 2.4, p); py = lerp(1.8, 2.2, p); pz = lerp(7.6, 9.0, p); lx = lerp(kidX, 3.4, p * 0.55); ly = 1.3; }
    else { const p = smooth(ramp(t, 7.48, 10)); px = lerp(2.4, 1.4, p); py = lerp(2.2, 1.9, p); pz = lerp(9.0, 7.2, p); lx = kidX + 0.4; ly = 1.25; }
    camera.position.set(px, py, pz);
    camera.lookAt(lx, ly, 0);
  });
  return null;
};

const Scene: React.FC<{t: number}> = ({t}) => {
  // kid path: walk 0-3, stop 3-4.15, walk 4.15-7.48, stop+wave after
  const walk1 = smooth(ramp(t, 0, 3));
  const walk2 = smooth(ramp(t, 4.15, 7.48));
  const kidX = lerp(-3.4, -0.6, walk1) + walk2 * 2.9;
  const walking = (t < 3 ? ramp(t, 0, 0.4) * (1 - ramp(t, 2.6, 3)) : t < 4.15 ? 0 : t < 7.48 ? ramp(t, 4.15, 4.55) * (1 - ramp(t, 7.1, 7.48)) : 0);
  const phase = (walk1 * 2.8 + walk2 * 2.9) * 2.6;
  const armUp = smooth(ramp(t, 3.15, 3.45)) * (1 - smooth(ramp(t, 3.95, 4.2)));
  const headDown = smooth(ramp(t, 3.05, 3.4)) * (1 - smooth(ramp(t, 4.0, 4.3))) + smooth(ramp(t, 7.6, 8.0)) * 0.6;
  const wave = smooth(ramp(t, 8.55, 8.85));
  const facing = t < 7.48 ? Math.PI / 2 - 0.35 : lerp(Math.PI / 2 - 0.35, 0.25, smooth(ramp(t, 7.48, 8.0)));
  // shadow: points north (-z) normally; kid's points +x toward door, then waves
  const shadowArmRot = t > 7.9 ? Math.sin(t * 10) * 0.55 * smooth(ramp(t, 7.9, 8.3)) : 0;
  const car1X = lerp(9, -9, ramp(t, 0.4, 3.4));
  const car2X = lerp(-10, 10, ramp(t, 4.5, 7.6));
  return (
    <>
      <color attach="background" args={['#8fd3f4']} />
      <fog attach="fog" args={['#8fd3f4', 18, 38]} />
      <hemisphereLight args={['#ffffff', '#7fae6a', 1.0]} />
      <directionalLight position={[6, 10, 5]} intensity={2.2} color="#fff3df" castShadow
        shadow-mapSize-width={1024} shadow-mapSize-height={1024}
        shadow-camera-left={-10} shadow-camera-right={10}
        shadow-camera-top={10} shadow-camera-bottom={-10} shadow-bias={-0.0004} />
      <directionalLight position={[-6, 4, -4]} intensity={0.7} color="#cfe4ff" />
      <CameraRig t={t} kidX={kidX} />
      {/* ground + road */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[46, 30]} /><meshStandardMaterial color="#58b368" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0, 2.6]} receiveShadow>
        <planeGeometry args={[46, 2.6]} /><meshStandardMaterial color="#3c4048" roughness={1} />
      </mesh>
      {Array.from({length: 16}, (_, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-15 + i * 2, 0.012, 2.6]} receiveShadow>
          <planeGeometry args={[1.1, 0.14]} /><meshStandardMaterial color="#ffd23f" roughness={1} />
        </mesh>
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0.95]} receiveShadow>
        <planeGeometry args={[46, 0.85]} /><meshStandardMaterial color="#d8d3c3" roughness={1} />
      </mesh>
      {/* town */}
      <House x={-5.6} z={-3.4} wall="#ffe3b3" roof="#c94f4f" />
      <House x={-2.6} z={-3.8} wall="#cde7ff" roof="#4f6dc9" s={0.92} />
      <House x={0.6} z={-3.6} wall="#ffd6e0" roof="#8a4f9e" s={1.05} />
      <House x={4.6} z={-3.3} wall="#fff6e5" roof="#3f7d5a" door="#1450c8" s={1.18} />
      <House x={8.2} z={-3.8} wall="#e6ffd6" roof="#c97b4f" s={0.95} />
      <Tree x={-4.1} z={-1.6} /><Tree x={-1.1} z={-1.9} s={0.85} /><Tree x={2.2} z={-1.7} s={1.1} /><Tree x={6.6} z={-1.8} />
      {/* clouds + sun */}
      {[[-6, 6.4, -8], [0, 7.2, -9], [6.5, 6.6, -8]].map(([cx, cy, cz], i) => (
        <group key={i} position={[cx + Math.sin(t * 0.25 + i) * 0.5, cy, cz]}>
          <Box p={[0, 0, 0]} s={[2.2, 0.7, 1]} c="#ffffff" rough={1} />
          <Box p={[0.7, 0.4, 0]} s={[1.3, 0.7, 0.9]} c="#ffffff" rough={1} />
        </group>
      ))}
      <mesh position={[-8.5, 7.6, -9]}><sphereGeometry args={[0.85, 24, 18]} /><meshBasicMaterial color="#ffd23f" /></mesh>
      {/* vehicles */}
      <Car x={car1X} z={3.25} dir={-1} t={t} c="#e63946" />
      <Car x={car2X} z={1.95} dir={1} t={t} c="#ffb703" />
      {/* kid shadow (the odd one: stretched toward +x / door) */}
      <group position={[kidX, 0.02, 0.35]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.55, 0, 0]} scale={[1.9, 0.62, 1]}>
          <circleGeometry args={[0.55, 28]} />
          <meshBasicMaterial color="#14301f" transparent opacity={0.42} />
        </mesh>
        <group position={[1.15, 0.01, 0]} rotation={[0, shadowArmRot, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.42, 0, 0]}>
            <planeGeometry args={[0.85, 0.17]} />
            <meshBasicMaterial color="#14301f" transparent opacity={0.42} />
          </mesh>
        </group>
      </group>
      {/* kid */}
      <group position={[kidX, 0, 0.35]} rotation={[0, facing, 0]}>
        <Kid t={t} walkAmp={walking} phase={phase} armUp={armUp} wave={wave} headDown={headDown} />
      </group>
    </>
  );
};

export const Blocky3DDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  const t = frame / fps;
  const hus = [9.55, 9.7, 9.85].filter((x) => t >= x).length;
  return (
    <AbsoluteFill style={{background: '#8fd3f4'}}>
      <ThreeCanvas width={width} height={height} shadows camera={{position: [-4.6, 3.4, 7.6], fov: 46, near: 0.1, far: 100}} gl={{antialias: true}}>
        <Scene t={t} />
      </ThreeCanvas>
      <PopText text="Every shadow" at={0.7} size={92} />
      <PopText text="points NORTH" at={1.9} size={100} top={330} color="#7CFC00" />
      <PopText text="EXCEPT MINE!" at={3.1} size={124} color="#FF3B30" />
      <PopText text="the old BLUE DOOR" at={6.3} size={88} color="#38B6FF" />
      <PopText text="it WAVED at me..." at={8.6} size={96} />
      {hus > 0 ? (
        <div style={{position: 'absolute', bottom: 430, left: 0, right: 0, textAlign: 'center', zIndex: 36, fontFamily: FF, fontWeight: 900, fontSize: 76, letterSpacing: 12, color: '#FFFFFF', textShadow: '0 5px 0 rgba(0,0,0,0.9)'}}>
          {Array.from({length: hus}, () => 'HUS').join('  ')}
        </div>
      ) : null}
      <Captions />
    </AbsoluteFill>
  );
};
