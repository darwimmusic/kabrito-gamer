const WPP = 'https://wa.me/5511991874193?text=Oi%20Kabrito%2C%20vim%20pelo%20site';

const canais = [
  {
    label: 'WhatsApp',
    value: '(11) 99187-4193',
    href: WPP,
    desc: 'Resposta mais rápida. Manda foto da peça, do erro, do que for.',
    accent: '#00ff88',
    icon: '💬',
  },
  {
    label: 'Email',
    value: 'tensy007@hotmail.com',
    href: 'mailto:tensy007@hotmail.com?subject=Contato%20pelo%20site',
    desc: 'Pra orçamento detalhado, anexos, comprovantes.',
    accent: '#00aaff',
    icon: '✉',
  },
  {
    label: 'Facebook',
    value: 'kabrito_flash',
    href: 'https://www.facebook.com/kabrito_flash',
    desc: 'Tudo que o Kabrito publica sobre builds e dicas.',
    accent: '#aa00ff',
    icon: 'f',
  },
];

export default function Contato() {
  return (
    <main
      style={{
        paddingTop: 120,
        paddingBottom: 120,
        paddingLeft: '8vw',
        paddingRight: '8vw',
        maxWidth: 1000,
        margin: '0 auto',
        minHeight: '100vh',
      }}
    >
      <header style={{ marginBottom: 64, maxWidth: 720 }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '6px 12px',
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 999,
            fontFamily: 'var(--font-mono)',
            fontSize: 11,
            letterSpacing: '0.15em',
            color: 'rgba(255,255,255,0.7)',
            marginBottom: 24,
          }}
        >
          <span style={{ width: 6, height: 6, borderRadius: 999, background: '#00aaff', boxShadow: '0 0 10px #00aaff' }} />
          CONTATO
        </div>
        <h1
          style={{
            fontSize: 'clamp(40px, 6vw, 80px)',
            fontWeight: 800,
            lineHeight: 1.05,
            letterSpacing: '-0.03em',
            marginBottom: 24,
          }}
        >
          Chama o Kabrito.
        </h1>
        <p style={{ fontSize: 18, lineHeight: 1.6, color: 'rgba(255,255,255,0.65)' }}>
          Atendimento na zona de São Paulo (capital). Suporte remoto pro Brasil todo via AnyDesk/TeamViewer.
          Resposta entre 9h e 22h, todo dia.
        </p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20, marginBottom: 64 }}>
        {canais.map((c) => (
          <a
            key={c.label}
            href={c.href}
            target={c.href.startsWith('http') ? '_blank' : undefined}
            rel={c.href.startsWith('http') ? 'noopener noreferrer' : undefined}
            style={{
              padding: 32,
              background: 'rgba(14,14,20,0.6)',
              border: '1px solid rgba(255,255,255,0.06)',
              borderRadius: 16,
              textDecoration: 'none',
              color: '#fff',
              position: 'relative',
              overflow: 'hidden',
              display: 'block',
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: 2,
                background: `linear-gradient(90deg, ${c.accent}, transparent)`,
              }}
            />
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                background: `${c.accent}20`,
                border: `1px solid ${c.accent}40`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 22,
                marginBottom: 20,
                color: c.accent,
                fontFamily: 'var(--font-mono)',
                fontWeight: 700,
              }}
            >
              {c.icon}
            </div>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 11,
                letterSpacing: '0.15em',
                color: 'rgba(255,255,255,0.5)',
                marginBottom: 8,
              }}
            >
              {c.label.toUpperCase()}
            </div>
            <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 12, letterSpacing: '-0.01em' }}>
              {c.value}
            </div>
            <p style={{ fontSize: 14, lineHeight: 1.5, color: 'rgba(255,255,255,0.6)' }}>{c.desc}</p>
          </a>
        ))}
      </div>

      <div
        style={{
          padding: 48,
          background: 'linear-gradient(135deg, rgba(255,0,170,0.1), rgba(0,170,255,0.1))',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: 16,
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 12,
            letterSpacing: '0.2em',
            color: 'rgba(255,255,255,0.5)',
            marginBottom: 16,
          }}
        >
          HORÁRIO DE ATENDIMENTO
        </div>
        <div style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>Todo dia, das 9h às 22h</div>
        <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.7)' }}>
          Fora desse horário também respondo, mas pode demorar mais.
        </p>
      </div>
    </main>
  );
}
