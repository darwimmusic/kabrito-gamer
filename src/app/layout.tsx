import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import Nav from '@/components/Nav';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const mono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Kabrito PC Gamer — Montagem, Formatação e Suporte em São Paulo',
  description:
    'Kabrito monta o PC gamer do jeito certo. Montagem, formatação, instalação de programas e jogos. Atendimento em São Paulo via WhatsApp.',
  openGraph: {
    title: 'Kabrito PC Gamer',
    description: 'Montagem de PC gamer e suporte técnico em São Paulo.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${mono.variable}`}>
      <body style={{ fontFamily: 'var(--font-inter)' }}>
        <Nav />
        {children}
      </body>
    </html>
  );
}
