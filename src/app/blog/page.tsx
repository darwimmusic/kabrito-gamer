import Link from 'next/link';

interface Post {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  tag: string;
}

const posts: Post[] = [
  // Placeholder estrutural — Kabrito popula depois.
  // Para adicionar um post: crie um item neste array.
];

const tagColors: Record<string, string> = {
  HARDWARE: '#ff00aa',
  GAMES:    '#00ff88',
  TUTORIAL: '#00aaff',
  REVIEW:   '#aa00ff',
};

export default function Blog() {
  return (
    <main
      style={{
        paddingTop: 120,
        paddingBottom: 120,
        paddingLeft: '8vw',
        paddingRight: '8vw',
        maxWidth: 1100,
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
          <span style={{ width: 6, height: 6, borderRadius: 999, background: '#00ff88', boxShadow: '0 0 10px #00ff88' }} />
          BLOG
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
          Hardware, jogos <br />e bugs honestos.
        </h1>
        <p style={{ fontSize: 18, lineHeight: 1.6, color: 'rgba(255,255,255,0.65)' }}>
          Reviews sem pé no saco. Tutoriais que funcionam. Builds reais que a galera do grupo montou.
        </p>
      </header>

      {posts.length === 0 ? (
        <div
          style={{
            padding: 64,
            background: 'rgba(14,14,20,0.6)',
            border: '1px dashed rgba(255,255,255,0.1)',
            borderRadius: 16,
            textAlign: 'center',
          }}
        >
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 12,
              letterSpacing: '0.2em',
              color: 'rgba(255,255,255,0.4)',
              marginBottom: 16,
            }}
          >
            ESTRUTURA PRONTA · POSTS EM BREVE
          </div>
          <h2 style={{ fontSize: 28, fontWeight: 700, marginBottom: 12 }}>
            O primeiro post tá sendo escrito.
          </h2>
          <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.6)', maxWidth: 480, margin: '0 auto 32px' }}>
            Enquanto isso, a conversa rola no grupo do WhatsApp. Lá tem build, dúvida e meme em tempo real.
          </p>
          <a
            href="https://wa.me/5511991874193?text=Oi%20Kabrito%2C%20quero%20entrar%20no%20grupo"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex',
              padding: '12px 24px',
              background: 'linear-gradient(135deg, #ff00aa, #aa00ff)',
              color: '#fff',
              fontWeight: 700,
              fontSize: 14,
              borderRadius: 8,
              textDecoration: 'none',
            }}
          >
            Entrar no grupo do WhatsApp
          </a>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20 }}>
          {posts.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              style={{
                padding: 28,
                background: 'rgba(14,14,20,0.6)',
                border: '1px solid rgba(255,255,255,0.06)',
                borderRadius: 12,
                textDecoration: 'none',
                color: '#fff',
                transition: 'border-color 0.2s, transform 0.2s',
                display: 'block',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: 10,
                    letterSpacing: '0.15em',
                    color: tagColors[post.tag] ?? '#fff',
                  }}
                >
                  {post.tag}
                </span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'rgba(255,255,255,0.4)' }}>
                  {post.date}
                </span>
              </div>
              <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 12, letterSpacing: '-0.01em' }}>
                {post.title}
              </h3>
              <p style={{ fontSize: 14, lineHeight: 1.5, color: 'rgba(255,255,255,0.6)' }}>
                {post.excerpt}
              </p>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
