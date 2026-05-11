import Link from 'next/link';

const WPP = 'https://wa.me/5511991874193?text=Oi%20Kabrito%2C%20vim%20pelo%20site';

const servicos = [
  {
    n: '01',
    title: 'Montagem de PC Gamer',
    desc: 'Build completa do zero: peças escolhidas pra rodar exatamente o que você joga, montagem com cable management, testes de stress, BIOS atualizada e Windows pronto.',
    items: [
      'Consultoria de peças por orçamento',
      'Montagem física + cable management',
      'Stress test (CPU, GPU, RAM, temperaturas)',
      'BIOS atualizada e XMP/EXPO ativado',
      'Windows + drivers + utilitários instalados',
    ],
    accent: '#ff00aa',
  },
  {
    n: '02',
    title: 'Formatação de Computador',
    desc: 'Windows novo, sem o lixo de fábrica. Backup dos seus arquivos antes, instalação limpa e configuração otimizada pra performance.',
    items: [
      'Backup completo dos seus arquivos',
      'Instalação limpa do Windows 10/11',
      'Drivers oficiais pela placa-mãe',
      'Remoção de bloatware',
      'Otimização de boot e serviços',
    ],
    accent: '#00aaff',
  },
  {
    n: '03',
    title: 'Instalação de Programas',
    desc: 'Tudo que você usa, instalado e configurado. Sem aquele "depois eu vejo isso". PC entregue pronto pra trabalhar e jogar.',
    items: [
      'Office (Word, Excel, PowerPoint)',
      'Adobe Creative Suite ou alternativas',
      'Navegadores + extensões essenciais',
      'Antivírus configurado',
      'Utilitários (WinRAR, VLC, Discord, etc.)',
    ],
    accent: '#00ff88',
  },
  {
    n: '04',
    title: 'Instalação de Jogos',
    desc: 'Plataformas, contas, biblioteca, mods e otimização gráfica feita pra rodar liso no seu hardware. Login feito, jogos atualizados.',
    items: [
      'Steam, Epic, GOG, Riot, Battle.net, Ubisoft',
      'Emuladores (RetroArch, Dolphin, PCSX2)',
      'Mods e patches por pedido',
      'Otimização gráfica por jogo',
      'Configuração de controles e periféricos',
    ],
    accent: '#aa00ff',
  },
];

export default function Servicos() {
  return (
    <main
      style={{
        paddingTop: 120,
        paddingBottom: 120,
        paddingLeft: '8vw',
        paddingRight: '8vw',
        maxWidth: 1200,
        margin: '0 auto',
        minHeight: '100vh',
      }}
    >
      <header style={{ marginBottom: 80, maxWidth: 720 }}>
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
          <span style={{ width: 6, height: 6, borderRadius: 999, background: '#ff00aa', boxShadow: '0 0 10px #ff00aa' }} />
          SERVIÇOS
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
          Quatro coisas. <br />
          Feitas direito.
        </h1>
        <p style={{ fontSize: 18, lineHeight: 1.6, color: 'rgba(255,255,255,0.65)' }}>
          O Kabrito não promete fazer tudo. Promete fazer essas quatro coisas melhor que ninguém na zona.
          Atendimento em São Paulo e suporte remoto pro Brasil todo.
        </p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', gap: 24 }}>
        {servicos.map((s) => (
          <article
            key={s.n}
            style={{
              padding: 36,
              background: 'rgba(14,14,20,0.6)',
              border: '1px solid rgba(255,255,255,0.06)',
              borderRadius: 16,
              backdropFilter: 'blur(8px)',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: 2,
                background: `linear-gradient(90deg, ${s.accent}, transparent)`,
              }}
            />
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 56,
                fontWeight: 700,
                color: s.accent,
                opacity: 0.4,
                marginBottom: 12,
                lineHeight: 1,
              }}
            >
              {s.n}
            </div>
            <h2 style={{ fontSize: 28, fontWeight: 700, marginBottom: 12, letterSpacing: '-0.02em' }}>
              {s.title}
            </h2>
            <p style={{ fontSize: 15, lineHeight: 1.6, color: 'rgba(255,255,255,0.65)', marginBottom: 24 }}>
              {s.desc}
            </p>
            <ul style={{ listStyle: 'none', padding: 0, marginBottom: 28 }}>
              {s.items.map((it) => (
                <li
                  key={it}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 12,
                    padding: '8px 0',
                    fontSize: 14,
                    color: 'rgba(255,255,255,0.75)',
                    borderBottom: '1px solid rgba(255,255,255,0.04)',
                  }}
                >
                  <span style={{ color: s.accent, fontFamily: 'var(--font-mono)', fontSize: 12, marginTop: 2 }}>
                    ▸
                  </span>
                  {it}
                </li>
              ))}
            </ul>
            <a
              href={WPP}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '12px 20px',
                background: 'rgba(255,255,255,0.05)',
                border: `1px solid ${s.accent}40`,
                color: '#fff',
                fontWeight: 600,
                fontSize: 14,
                borderRadius: 8,
                textDecoration: 'none',
                transition: 'background 0.2s',
              }}
            >
              Pedir orçamento → WhatsApp
            </a>
          </article>
        ))}
      </div>

      <div
        style={{
          marginTop: 80,
          padding: 48,
          background: 'linear-gradient(135deg, rgba(255,0,170,0.1), rgba(0,170,255,0.1))',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: 16,
          textAlign: 'center',
        }}
      >
        <h3 style={{ fontSize: 28, fontWeight: 700, marginBottom: 12 }}>
          Não sabe o que precisa? Pergunta.
        </h3>
        <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.7)', marginBottom: 24 }}>
          Manda mensagem no WhatsApp explicando seu uso e seu orçamento. O Kabrito responde com o que faz sentido.
        </p>
        <a
          href={WPP}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'inline-flex',
            padding: '14px 28px',
            background: 'linear-gradient(135deg, #ff00aa, #aa00ff)',
            color: '#fff',
            fontWeight: 700,
            fontSize: 15,
            borderRadius: 8,
            textDecoration: 'none',
          }}
        >
          Falar com o Kabrito agora
        </a>
      </div>
    </main>
  );
}
