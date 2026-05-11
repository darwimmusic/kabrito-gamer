'use client';

/**
 * PCStage — 3D scene with dual-mode camera:
 *   FREE MODE: operator flies around with OrbitControls. The debug panel
 *              captures the current camera state as POI snapshots.
 *   SCROLL MODE: camera position/orientation/fov is driven by scrollProgress,
 *                interpolating linearly between consecutive POI snapshots.
 *
 *   The two modes are mutually exclusive (toggle via the store).
 *
 *   The drei <Bounds> primitive auto-frames the model on first load, so the
 *   operator always starts with a usable view regardless of GLB internals.
 */

import { Canvas, useThree } from '@react-three/fiber';
import {
  useGLTF,
  OrbitControls,
  Environment,
  ContactShadows,
  Bounds,
  useBounds,
  Html,
} from '@react-three/drei';
import { Suspense, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { POIS, useScene } from '@/store/useScene';
import ScrollRig from './ScrollRig';

const PC_URL = '/3d/pc/pc.glb';
const DRACO_PATH = 'https://www.gstatic.com/draco/versioned/decoders/1.5.7/';

useGLTF.preload(PC_URL, DRACO_PATH);

const HIDE_REGEX = /^poi[\s_-]?\d+|^kabrito[_\s-]|^pivot$|^camera\d+$/i;

/* -------------------------------------------------------------------------- */
/*                            The model + cleanup                             */
/* -------------------------------------------------------------------------- */

function PC() {
  const { scene } = useGLTF(PC_URL, DRACO_PATH);

  useEffect(() => {
    let meshes = 0;
    let hidden = 0;
    scene.traverse((obj) => {
      let cur: THREE.Object3D | null = obj;
      while (cur) {
        if (HIDE_REGEX.test(cur.name) || (cur as any).isCamera) {
          obj.visible = false;
          hidden++;
          break;
        }
        cur = cur.parent;
      }
      const m = obj as THREE.Mesh;
      if (m.isMesh) {
        m.castShadow = true;
        m.receiveShadow = true;
        if (m.visible) meshes++;
      }
    });
    console.log(`[PC] meshes visible=${meshes} hidden=${hidden}`);
  }, [scene]);

  return <primitive object={scene} />;
}

/* -------------------------------------------------------------------------- */
/*                  Auto-fit on first load (drei <Bounds>)                    */
/* -------------------------------------------------------------------------- */

function AutoFit() {
  const bounds = useBounds();
  const fitted = useRef(false);

  useEffect(() => {
    if (fitted.current) return;
    const id = requestAnimationFrame(() => {
      try {
        bounds.refresh().clip().fit();
        fitted.current = true;
        console.log('[AutoFit] camera fitted');
      } catch (e) {
        console.warn('[AutoFit] failed', e);
      }
    });
    return () => cancelAnimationFrame(id);
  }, [bounds]);

  return null;
}

/* -------------------------------------------------------------------------- */
/*                  Bridge — expose the live camera to the store              */
/* -------------------------------------------------------------------------- */

function CameraExposer() {
  const { camera } = useThree();
  useEffect(() => {
    // Expose the camera on window so the debug panel can call .position/.quaternion
    (window as any).__kabritoCamera = camera;
    return () => {
      delete (window as any).__kabritoCamera;
    };
  }, [camera]);
  return null;
}

/* -------------------------------------------------------------------------- */
/*                                  Loading                                    */
/* -------------------------------------------------------------------------- */

function Loading() {
  return (
    <Html center>
      <div
        style={{
          padding: '14px 22px',
          background: 'rgba(0,0,0,0.75)',
          border: '1px solid rgba(255,0,170,0.5)',
          borderRadius: 10,
          color: '#fff',
          fontFamily: 'monospace',
          fontSize: 12,
          letterSpacing: '0.15em',
          whiteSpace: 'nowrap',
        }}
      >
        ⟳ Carregando o PC...
      </div>
    </Html>
  );
}

/* -------------------------------------------------------------------------- */
/*                                   Stage                                    */
/* -------------------------------------------------------------------------- */

export default function PCStage() {
  const cinematicMode = useScene((s) => s.cinematicMode);

  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      camera={{ position: [3, 2, 3], fov: 45, near: 0.001, far: 10000 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      style={{ position: 'fixed', inset: 0, zIndex: 0, background: '#050507' }}
    >
      <color attach="background" args={['#050507']} />

      <ambientLight intensity={0.6} />
      <directionalLight
        position={[5, 8, 4]}
        intensity={1.6}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0005}
      />
      <pointLight position={[-4, 2, 4]} intensity={1.4} color="#ff00aa" distance={20} />
      <pointLight position={[4, 2, -2]} intensity={1.2} color="#00aaff" distance={20} />
      <pointLight position={[0, 5, 2]} intensity={0.8} color="#ffffff" distance={20} />

      <Environment preset="night" />

      <Suspense fallback={<Loading />}>
        <Bounds fit clip observe margin={1.4}>
          <PC />
          <AutoFit />
        </Bounds>
      </Suspense>

      <ContactShadows position={[0, -0.01, 0]} opacity={0.55} scale={20} blur={2.4} far={5} />

      <CameraExposer />

      {/* ScrollRig drives the camera ONLY when cinematic mode is on. When OFF,
          it doesn't mount — the camera is 100% owned by OrbitControls. */}
      {cinematicMode && <ScrollRig />}

      {/* OrbitControls — disabled while the scroll rig is driving so they
          don't fight. Press 'D' to open the studio panel and toggle. */}
      <OrbitControls
        makeDefault
        enabled={!cinematicMode}
        enableDamping
        dampingFactor={0.08}
        minDistance={0.05}
        maxDistance={5000}
      />
    </Canvas>
  );
}
