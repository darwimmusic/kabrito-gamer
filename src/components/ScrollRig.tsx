'use client';

/**
 * ScrollRig — Bézier-smooth scroll-driven camera.
 *
 * Math:
 *   Position: CatmullRomCurve3 through all POI positions (centripetal type
 *             for natural pacing, no kinks at sharp angles).
 *   Rotation: Per-segment slerp with cosine ease-in-out — so the camera
 *             accelerates leaving a POI and decelerates arriving at the next.
 *   FOV:      Same per-segment easing as rotation.
 *
 * Scroll progress 0..1 maps to the full path. Each segment of length 1/(N-1)
 * is independently eased, giving the operator the feeling of "stops" at each
 * POI before continuing.
 *
 * The rig mounts only when cinematicMode is true. While unmounted, it doesn't
 * touch the camera and OrbitControls owns it.
 */

import { useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { POIS, useScene } from '@/store/useScene';

// Cosine ease-in-out: 0 → 0, 1 → 1, smooth at both ends.
function easeInOutCosine(t: number): number {
  return 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, t)));
}

export default function ScrollRig() {
  const { camera } = useThree();
  const scrollProgress = useScene((s) => s.scrollProgress);
  const snapshots = useScene((s) => s.snapshots);

  // Build the spline + quaternion list once per snapshot change.
  const path = useMemo(() => {
    const ordered = POIS.map((p) => snapshots[p.name]).filter(
      (s): s is NonNullable<typeof s> => !!s,
    );
    if (ordered.length < 2) return null;

    const positions = ordered.map((s) => new THREE.Vector3(...s.pos));
    const quats = ordered.map((s) => new THREE.Quaternion(...s.quat));
    const fovs = ordered.map((s) => s.fov);

    // CatmullRomCurve3 — centripetal tension gives natural pacing.
    // `closed: false` because the path doesn't loop back.
    const curve = new THREE.CatmullRomCurve3(positions, false, 'centripetal', 0.5);

    return { curve, quats, fovs, count: ordered.length };
  }, [snapshots]);

  const tmpPos = useRef(new THREE.Vector3());
  const tmpQuat = useRef(new THREE.Quaternion());

  useFrame(() => {
    if (!path) return;
    const persp = camera as THREE.PerspectiveCamera;

    const segments = path.count - 1;
    const rawSeg = scrollProgress * segments;
    const i = Math.max(0, Math.min(segments - 1, Math.floor(rawSeg)));
    const localT = rawSeg - i; // 0..1 within the current segment
    const easedLocal = easeInOutCosine(localT);

    // Position: sample the spline at the eased global progress, so the camera
    // accelerates/decelerates between POIs but never overshoots a snapshot
    // (the curve passes exactly through each one at i/segments).
    const globalProgress = (i + easedLocal) / segments;
    path.curve.getPointAt(Math.min(1, Math.max(0, globalProgress)), tmpPos.current);
    persp.position.copy(tmpPos.current);

    // Rotation: per-segment slerp with same easing.
    const qa = path.quats[i];
    const qb = path.quats[Math.min(path.count - 1, i + 1)];
    tmpQuat.current.copy(qa).slerp(qb, easedLocal);
    persp.quaternion.copy(tmpQuat.current);

    // FOV: per-segment lerp with same easing.
    const fa = path.fovs[i];
    const fb = path.fovs[Math.min(path.count - 1, i + 1)];
    const targetFov = fa + (fb - fa) * easedLocal;
    if (Math.abs(persp.fov - targetFov) > 0.05) {
      persp.fov = targetFov;
      persp.updateProjectionMatrix();
    }
  });

  return null;
}
