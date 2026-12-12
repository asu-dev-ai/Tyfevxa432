// Momo — REALISTIC capuchin monkey (character #2, awaiting user approval).
//
// User rejected the code-built cute Momo 2026-12-12: "asli bandar jaisa
// banao"; its movement was poor and legs/arms looked broken. This is a
// ready-made realistic model:
//   "Capuchin Monkey" by vinish.dev (https://vinish.dev/free-3d-models/),
//   CC BY 4.0 — attribution REQUIRED in video description/credits.
//   License note: public/characters3d/MOMO_LICENSE.txt
// Evaluated vs Gobkit proboscis monkey (CC0, low-poly 1-material atlas):
// capuchin chosen — 22,348 tris, fur textures, Idle/Walk/Run clips,
// realistic quadruped proportions, node rig (Head/Tail/4 limbs with
// elbow/knee lower parts). Old cute code Momo kept as
// MomoCuteBackup.tsx.bak (not imported).
//
// Conventions match cast: forward +X (model faces +Z, rotated), up +Y,
// ground y=0. Animation is deterministic: mixer time is a pure function
// of the `time` prop (seconds), never a clock.
import React, {useEffect, useMemo, useState} from 'react';
import {delayRender, continueRender, cancelRender, staticFile} from 'remotion';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {useThree} from '@react-three/fiber';

export type MomoClip = 'Idle' | 'Walk' | 'Run';

export interface MomoProps {
  /** Animation clip name from the GLB. */
  clip?: MomoClip;
  /** Clip time in seconds (looped). Pure function of frame in scenes. */
  time?: number;
  /** Uniform scale. Model is 0.54 m; default matches Milo scene scale. */
  scale?: number;
  position?: [number, number, number];
  /** Extra yaw radians on top of the +Z→+X facing rotation. */
  yaw?: number;
  /** Preloaded model (load in DOM tree with delayRender, pass in). */
  loaded?: LoadedMomo | null;
}

export interface LoadedMomo {
  scene: THREE.Group;
  animations: THREE.AnimationClip[];
}

let cache: Promise<LoadedMomo> | null = null;
export const loadMomo = (): Promise<LoadedMomo> => {
  if (!cache) {
    cache = fetch(staticFile('characters3d/momo-capuchin.glb'))
      .then((r) => { if (!r.ok) throw new Error('GLB fetch ' + r.status + ' ' + r.url); return r.arrayBuffer(); })
      .then(
        (buf) =>
          new Promise<LoadedMomo>((resolve, reject) => {
            new GLTFLoader().parse(
              buf,
              '',
              (gltf) => resolve({scene: gltf.scene, animations: gltf.animations}),
              reject,
            );
          }),
      );
  }
  return cache;
};

export const MOMO_CLIPS: MomoClip[] = ['Idle', 'Walk', 'Run'];

export const Momo: React.FC<MomoProps> = ({
  clip = 'Idle',
  time = 0,
  scale = 2.4,
  position = [0, 0, 0],
  yaw = 0,
  loaded: loadedProp,
}) => {
  const [loadedState, setLoaded] = useState<LoadedMomo | null>(null);
  const loaded = loadedProp ?? loadedState;
  const [handle] = useState(() => delayRender('Loading Momo GLB'));

  useEffect(() => {
    let alive = true;
    loadMomo()
      .then((l) => {
        if (alive) setLoaded(l);
      })
      .catch((e) => cancelRender(e));
    return () => {
      alive = false;
    };
  }, [handle]);

  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    if (!loaded) return;
    invalidate();
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      invalidate();
      raf2 = requestAnimationFrame(() => { invalidate(); continueRender(handle); });
    });
    return () => { cancelAnimationFrame(raf1); cancelAnimationFrame(raf2); };
  }, [loaded, handle, invalidate]);

  const {object, mixer, actions} = useMemo(() => {
    if (!loaded) return {object: null, mixer: null, actions: null};
    const object = loaded.scene.clone(true);
    object.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
    const mixer = new THREE.AnimationMixer(object);
    const actions: Record<string, THREE.AnimationAction> = {};
    for (const c of loaded.animations) {
      const a = mixer.clipAction(c);
      a.setLoop(THREE.LoopRepeat, Infinity);
      actions[c.name] = a;
    }
    return {object, mixer, actions};
  }, [loaded]);

  // Deterministic pose: set clip + absolute time every render.
  if (mixer && actions) {
    for (const [name, action] of Object.entries(actions)) {
      if (name === clip) {
        action.enabled = true;
        action.setEffectiveWeight(1);
        action.play();
        const dur = action.getClip().duration;
        action.time = dur > 0 ? ((time % dur) + dur) % dur : 0;
      } else {
        action.stop();
      }
    }
    mixer.update(0);
  }

  if (!object) return null;
  return (
    <group position={position} rotation={[0, Math.PI / 2 + yaw, 0]} scale={scale}>
      <primitive object={object} />
    </group>
  );
};
