'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { POIS, useScene } from '@/store/useScene';
import ScrollController from '@/components/ScrollController';
import SectionText from '@/components/SectionText';

const PCStage = dynamic(() => import('@/components/PCStage'), { ssr: false });
const DebugPanel = dynamic(() => import('@/components/DebugPanel'), { ssr: false });

function ProgressBar() {
  const p = useScene((s) => s.scrollProgress);
  return (
    <div
      style={{
        position: 'fixed', top: 0, left: 0, right: 0, height: 2,
        background: 'rgba(255,255,255,0.05)', zIndex: 40,
      }}
    >
      <div
        style={{
          width: `${p * 100}%`,
          height: '100%',
          background: 'linear-gradient(90deg, #ff00aa, #00aaff, #00ff88)',
          transition: 'width 60ms linear',
        }}
      />
    </div>
  );
}

export default function Home() {
  return (
    <>
      <ScrollController />
      <PCStage />
      <ProgressBar />
      <DebugPanel />

      {/* Top brand chip — always visible */}
      <header
        style={{
          position: 'fixed', top: 20, left: 24, zIndex: 30,
          fontFamily: 'monospace', color: '#fff', pointerEvents: 'none',
        }}
      >
        <div style={{ fontSize: 16, fontWeight: 700, letterSpacing: '0.15em' }}>
          <span style={{ color: '#ff00aa' }}>K</span>ABRITO
          <span style={{ opacity: 0.5, marginLeft: 6 }}>/ pc gamer</span>
        </div>
      </header>

      <nav
        style={{
          position: 'fixed', top: 20, right: 24, zIndex: 30,
          display: 'flex', gap: 18,
          fontFamily: 'monospace', fontSize: 12, letterSpacing: '0.1em',
        }}
      >
        <Link href="/servicos" style={navLink}>SERVIÇOS</Link>
        <Link href="/blog" style={navLink}>BLOG</Link>
        <Link href="/contato" style={navLink}>CONTATO</Link>
      </nav>

      {/* Side dots — current section indicator */}
      <aside
        style={{
          position: 'fixed', right: 24, top: '50%', transform: 'translateY(-50%)',
          zIndex: 30, display: 'flex', flexDirection: 'column', gap: 12,
          pointerEvents: 'none',
        }}
      >
        {POIS.map((p, i) => (
          <SectionDot key={p.name} index={i} total={POIS.length} label={p.label} />
        ))}
      </aside>

      <main
        style={{
          position: 'relative',
          zIndex: 10,
          // Crucial: let mouse clicks pass through to the 3D canvas behind.
          // Interactive children (CTAs, links) re-enable pointer-events: auto.
          pointerEvents: 'none',
        }}
      >
        {POIS.map((poi, i) => (
          <SectionText key={poi.name} poi={poi} index={i} total={POIS.length} />
        ))}

        <footer
          style={{
            position: 'relative', zIndex: 10,
            padding: '36px 8vw',
            background: 'rgba(5,5,7,0.92)',
            borderTop: '1px solid rgba(255,255,255,0.05)',
            backdropFilter: 'blur(12px)',
            textAlign: 'center',
            fontFamily: 'monospace',
            fontSize: 11,
            letterSpacing: '0.15em',
            color: 'rgba(255,255,255,0.4)',
            pointerEvents: 'auto',
          }}
        >
          © {new Date().getFullYear()} KABRITO PC GAMER · SÃO PAULO ·
          <Link href="/contato" style={{ color: 'rgba(255,255,255,0.65)', marginLeft: 10, textDecoration: 'none' }}>
            CONTATO
          </Link>
        </footer>
      </main>
    </>
  );
}

function SectionDot({ index, total, label }: { index: number; total: number; label: string }) {
  const p = useScene((s) => s.scrollProgress);
  const segments = total - 1;
  const seg = p * segments;
  const dist = Math.abs(seg - index);
  const active = dist < 0.5;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, opacity: active ? 1 : 0.35, transition: 'opacity 0.3s' }}>
      <span
        style={{
          fontFamily: 'monospace', fontSize: 10, letterSpacing: '0.15em',
          color: '#fff', textTransform: 'uppercase', width: 64, textAlign: 'right',
        }}
      >
        {label}
      </span>
      <span
        style={{
          display: 'inline-block',
          width: active ? 22 : 6,
          height: 2,
          background: active ? 'linear-gradient(90deg, #ff00aa, #00aaff)' : 'rgba(255,255,255,0.4)',
          transition: 'width 0.3s',
        }}
      />
    </div>
  );
}

const navLink: React.CSSProperties = {
  color: 'rgba(255,255,255,0.7)',
  textDecoration: 'none',
  pointerEvents: 'auto',
};
