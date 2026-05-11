'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  { href: '/',         label: 'Início' },
  { href: '/servicos', label: 'Serviços' },
  { href: '/blog',     label: 'Blog' },
  { href: '/contato',  label: 'Contato' },
];

export default function Nav() {
  const pathname = usePathname();
  return (
    <nav
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        padding: '20px 32px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: 'linear-gradient(180deg, rgba(5,5,7,0.85), rgba(5,5,7,0))',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
      }}
    >
      <Link
        href="/"
        style={{
          fontFamily: 'monospace',
          fontSize: 18,
          fontWeight: 800,
          letterSpacing: '0.15em',
          color: '#fff',
          textDecoration: 'none',
        }}
      >
        <span style={{ color: '#ff00aa' }}>K</span>ABRITO
        <span style={{ opacity: 0.5, marginLeft: 6 }}>/ pc gamer</span>
      </Link>

      <div style={{ display: 'flex', gap: 28 }}>
        {links.map((l) => {
          const active = pathname === l.href;
          return (
            <Link
              key={l.href}
              href={l.href}
              style={{
                color: active ? '#fff' : 'rgba(255,255,255,0.5)',
                fontSize: 13,
                fontWeight: 500,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                textDecoration: 'none',
                position: 'relative',
                transition: 'color 0.2s',
              }}
            >
              {l.label}
              {active && (
                <span
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    bottom: -6,
                    height: 2,
                    background: 'linear-gradient(90deg, #ff00aa, #00aaff)',
                  }}
                />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
