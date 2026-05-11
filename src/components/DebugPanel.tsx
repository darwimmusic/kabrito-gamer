'use client';

/**
 * DebugPanel — capture cinematic camera frames live from the browser.
 *
 * Press 'D' to toggle visibility. While open:
 *   1. The 'FREE CAMERA' switch puts the ScrollRig to sleep and enables
 *      OrbitControls so the operator can fly around with the mouse.
 *   2. Each POI gets a "SAVE" button that snapshots the live camera state
 *      (world position, world quaternion, fov) into the store.
 *   3. "EXPORT JSON" dumps every snapshot for baking into the codebase.
 *
 * The live camera object is exposed on window.__kabritoCamera by the
 * CameraExposer inside PCStage.
 */

import { useEffect } from 'react';
import * as THREE from 'three';
import { POIS, POIName, useScene, recordedCount, CamSnapshot } from '@/store/useScene';

export default function DebugPanel() {
  const debugOpen = useScene((s) => s.debugOpen);
  const toggleDebug = useScene((s) => s.toggleDebug);
  const cinematicMode = useScene((s) => s.cinematicMode);
  const setCinematicMode = useScene((s) => s.setCinematicMode);
  const snapshots = useScene((s) => s.snapshots);
  const saveSnapshot = useScene((s) => s.saveSnapshot);
  const clearSnapshot = useScene((s) => s.clearSnapshot);
  const clearAll = useScene((s) => s.clearAll);
  const hydrate = useScene((s) => s.hydrate);

  // Restore snapshots from localStorage once on mount
  useEffect(() => { hydrate(); }, [hydrate]);

  // Keyboard toggle — 'D' opens/closes
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Ignore when typing in an input
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      if (e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        toggleDebug();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggleDebug]);

  const captureNow = (name: POIName) => {
    const cam = (window as any).__kabritoCamera as THREE.PerspectiveCamera | undefined;
    if (!cam) return;
    cam.updateMatrixWorld(true);
    const pos = new THREE.Vector3();
    const quat = new THREE.Quaternion();
    cam.getWorldPosition(pos);
    cam.getWorldQuaternion(quat);
    const snap: CamSnapshot = {
      pos: [pos.x, pos.y, pos.z],
      quat: [quat.x, quat.y, quat.z, quat.w],
      fov: cam.fov,
    };
    saveSnapshot(name, snap);
  };

  const exportJSON = async () => {
    const json = JSON.stringify(snapshots, null, 2);
    try {
      await navigator.clipboard.writeText(json);
      alert('✓ POIs copiados pro clipboard.');
    } catch {
      // Fallback: open in a new tab
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank');
    }
  };

  const count = recordedCount(snapshots);

  // Always-visible hint chip
  const hint = (
    <button
      onClick={toggleDebug}
      style={{
        position: 'fixed',
        bottom: 24,
        right: 24,
        zIndex: 50,
        padding: '8px 14px',
        background: 'rgba(0,0,0,0.7)',
        border: '1px solid rgba(255,255,255,0.15)',
        borderRadius: 6,
        fontFamily: 'monospace',
        fontSize: 10,
        letterSpacing: '0.18em',
        color: 'rgba(255,255,255,0.65)',
        cursor: 'pointer',
        display: debugOpen ? 'none' : 'block',
      }}
    >
      D · STUDIO ({count}/{POIS.length})
    </button>
  );

  if (!debugOpen) return hint;

  return (
    <>
      {hint}
      <aside
        style={{
          position: 'fixed',
          top: 16,
          right: 16,
          zIndex: 60,
          width: 360,
          maxHeight: 'calc(100vh - 32px)',
          overflowY: 'auto',
          padding: 18,
          background: 'rgba(8, 8, 14, 0.95)',
          backdropFilter: 'blur(16px)',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: 12,
          fontFamily: 'monospace',
          color: '#fff',
          fontSize: 12,
          boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
        }}
      >
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.15em' }}>
            🎬 KABRITO STUDIO
          </div>
          <button
            onClick={toggleDebug}
            style={{
              background: 'transparent',
              border: '1px solid rgba(255,255,255,0.15)',
              color: '#fff',
              padding: '4px 8px',
              borderRadius: 4,
              fontSize: 10,
              cursor: 'pointer',
              fontFamily: 'monospace',
            }}
          >
            D · fechar
          </button>
        </header>

        <div
          style={{
            fontSize: 10,
            color: 'rgba(255,255,255,0.55)',
            lineHeight: 1.5,
            marginBottom: 14,
          }}
        >
          A câmera está <strong style={{ color: '#00ff88' }}>SEMPRE LIVRE</strong> — mouse esquerdo orbita,
          direito faz pan, scroll dá zoom. Posicione e clique{' '}
          <strong style={{ color: '#ff00aa' }}>SALVAR</strong> em cada POI.
          Quando tiver pelo menos 2, clica em <strong style={{ color: '#fff' }}>PLAY CINEMATIC</strong> pra
          rolar a página e ver a câmera viajar entre seus frames.
        </div>

        {/* Cinematic mode switch — opt-in; default OFF keeps the camera free. */}
        <button
          onClick={() => setCinematicMode(!cinematicMode)}
          style={{
            width: '100%',
            padding: '12px',
            marginBottom: 14,
            background: cinematicMode ? '#ff00aa' : 'rgba(255,255,255,0.06)',
            color: cinematicMode ? '#000' : '#fff',
            border: '1px solid ' + (cinematicMode ? '#ff00aa' : 'rgba(255,255,255,0.15)'),
            borderRadius: 6,
            fontWeight: 700,
            fontSize: 11,
            letterSpacing: '0.15em',
            cursor: 'pointer',
            fontFamily: 'monospace',
          }}
        >
          {cinematicMode ? '■ STOP CINEMATIC · volta ao livre' : '▶ PLAY CINEMATIC · scroll dirige'}
        </button>

        {/* POI list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 14 }}>
          {POIS.map((p, idx) => {
            const captured = !!snapshots[p.name];
            return (
              <div
                key={p.name}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '28px 1fr auto auto',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 10px',
                  background: captured ? 'rgba(0,255,136,0.05)' : 'rgba(255,255,255,0.03)',
                  border: '1px solid ' + (captured ? 'rgba(0,255,136,0.25)' : 'rgba(255,255,255,0.08)'),
                  borderRadius: 6,
                }}
              >
                <span
                  style={{
                    fontFamily: 'monospace',
                    fontSize: 10,
                    color: captured ? '#00ff88' : 'rgba(255,255,255,0.4)',
                  }}
                >
                  {captured ? '●' : '○'} {String(idx + 1).padStart(2, '0')}
                </span>
                <span style={{ fontSize: 11, fontWeight: 600 }}>{p.label}</span>
                <button
                  onClick={() => captureNow(p.name)}
                  style={{
                    padding: '5px 10px',
                    background: '#ff00aa',
                    border: 'none',
                    color: '#000',
                    fontWeight: 700,
                    fontSize: 9,
                    letterSpacing: '0.1em',
                    borderRadius: 4,
                    cursor: 'pointer',
                    fontFamily: 'monospace',
                  }}
                >
                  {captured ? 'REGRAVAR' : 'SALVAR'}
                </button>
                <button
                  onClick={() => clearSnapshot(p.name)}
                  disabled={!captured}
                  title="Limpar"
                  style={{
                    padding: '5px 8px',
                    background: 'transparent',
                    border: '1px solid rgba(255,255,255,0.15)',
                    color: captured ? '#fff' : 'rgba(255,255,255,0.3)',
                    fontSize: 9,
                    borderRadius: 4,
                    cursor: captured ? 'pointer' : 'not-allowed',
                    fontFamily: 'monospace',
                  }}
                >
                  ✕
                </button>
              </div>
            );
          })}
        </div>

        <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
          <button
            onClick={exportJSON}
            style={{
              flex: 1,
              padding: '10px',
              background: '#ff00aa',
              border: 'none',
              color: '#000',
              fontWeight: 700,
              fontSize: 10,
              letterSpacing: '0.15em',
              borderRadius: 6,
              cursor: 'pointer',
              fontFamily: 'monospace',
            }}
          >
            📋 EXPORTAR JSON
          </button>
          <button
            onClick={() => { if (confirm('Limpar todos os POIs?')) clearAll(); }}
            style={{
              padding: '10px 14px',
              background: 'transparent',
              border: '1px solid rgba(255,80,80,0.4)',
              color: '#ff5577',
              fontWeight: 700,
              fontSize: 10,
              letterSpacing: '0.15em',
              borderRadius: 6,
              cursor: 'pointer',
              fontFamily: 'monospace',
            }}
          >
            RESET
          </button>
        </div>

        <div
          style={{
            padding: 10,
            background: 'rgba(255,170,0,0.06)',
            border: '1px solid rgba(255,170,0,0.15)',
            borderRadius: 6,
            fontSize: 10,
            color: 'rgba(255,255,255,0.7)',
            lineHeight: 1.5,
          }}
        >
          💡 Quando todas as 6 estiverem salvas, desligue FREE CAMERA e role a página
          pra ver o cinematic em ação.
        </div>
      </aside>
    </>
  );
}
