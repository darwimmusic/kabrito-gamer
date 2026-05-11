'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { POIDef } from '@/store/useScene';

export default function SectionText({ poi, index, total }: { poi: POIDef; index: number; total: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!ref.current) return;
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => setVisible(e.isIntersecting && e.intersectionRatio > 0.35)),
      { threshold: [0, 0.35, 0.6, 1] }
    );
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  const isRight = poi.align === 'right';
  const fromX = reduce ? 0 : (isRight ? 80 : -80);

  return (
    <section
      id={poi.section}
      ref={ref}
      style={{
        position: 'relative',
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: isRight ? 'flex-end' : 'flex-start',
        padding: '0 6vw',
        pointerEvents: 'none',
      }}
    >
      <motion.div
        initial="hidden"
        animate={visible ? 'show' : 'hidden'}
        variants={{
          hidden: { opacity: 0 },
          show: { opacity: 1, transition: { staggerChildren: reduce ? 0 : 0.1, delayChildren: 0.05 } },
        }}
        style={{
          width: 'min(42vw, 480px)',
          textAlign: 'left',
          // pointer-events: none so the text container does NOT intercept mouse
          // events going to the 3D canvas behind. Interactive children (the CTA
          // <a>) explicitly re-enable pointer-events.
          pointerEvents: 'none',
        }}
      >
        <motion.div
          variants={item(fromX, reduce)}
          style={badgeStyle}
        >
          <motion.span
            animate={{ boxShadow: ['0 0 6px #ff00aa', '0 0 16px #ff00aa', '0 0 6px #ff00aa'] }}
            transition={{ duration: 2, repeat: Infinity }}
            style={{ width: 6, height: 6, borderRadius: 999, background: '#ff00aa' }}
          />
          {poi.badge}
        </motion.div>

        <motion.h2 variants={item(fromX, reduce)} style={titleStyle}>
          {poi.title}
        </motion.h2>

        <motion.p variants={item(fromX, reduce)} style={bodyStyle}>
          {poi.body}
        </motion.p>

        <motion.a
          variants={item(fromX, reduce)}
          whileHover={reduce ? {} : { y: -2, scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          transition={{ type: 'spring', stiffness: 400, damping: 25 }}
          href={poi.ctaHref}
          target={poi.ctaHref.startsWith('http') ? '_blank' : undefined}
          rel={poi.ctaHref.startsWith('http') ? 'noopener noreferrer' : undefined}
          style={ctaStyle}
        >
          {poi.ctaLabel}
          <motion.span
            animate={{ x: [0, 4, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            style={{ fontFamily: 'monospace', fontSize: 12 }}
          >
            →
          </motion.span>
        </motion.a>

        <motion.div variants={item(fromX, reduce)} style={counterStyle}>
          <span>{String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}</span>
          <motion.span
            animate={{ scaleX: [0, 1] }}
            transition={{ duration: 1.2, delay: 0.6 }}
            style={{
              display: 'inline-block',
              width: 60,
              height: 1,
              background: 'linear-gradient(90deg, #ff00aa, transparent)',
              transformOrigin: 'left',
            }}
          />
        </motion.div>
      </motion.div>
    </section>
  );
}

function item(fromX: number, reduce: boolean | null) {
  return {
    hidden: { opacity: 0, x: fromX, filter: 'blur(8px)' },
    show: {
      opacity: 1,
      x: 0,
      filter: 'blur(0px)',
      transition: { duration: reduce ? 0 : 0.9, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
    },
  };
}

const badgeStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 8,
  padding: '6px 12px',
  background: 'rgba(0,0,0,0.4)',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: 999,
  fontFamily: 'monospace',
  fontSize: 11,
  letterSpacing: '0.15em',
  color: 'rgba(255,255,255,0.75)',
  marginBottom: 22,
  backdropFilter: 'blur(8px)',
};

const titleStyle: React.CSSProperties = {
  fontSize: 'clamp(34px, 5vw, 64px)',
  fontWeight: 800,
  lineHeight: 1.05,
  letterSpacing: '-0.03em',
  color: '#fff',
  marginBottom: 18,
  margin: 0,
  textShadow: '0 4px 30px rgba(0,0,0,0.95), 0 2px 10px rgba(0,0,0,0.7)',
};

const bodyStyle: React.CSSProperties = {
  fontSize: 'clamp(15px, 1.05vw, 17px)',
  lineHeight: 1.6,
  color: 'rgba(255,255,255,0.85)',
  marginTop: 18,
  marginBottom: 26,
  maxWidth: 480,
  textShadow: '0 2px 20px rgba(0,0,0,0.9)',
};

const ctaStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 10,
  padding: '14px 26px',
  background: 'linear-gradient(135deg, #ff00aa, #aa00ff)',
  color: '#fff',
  fontWeight: 700,
  fontSize: 14,
  borderRadius: 8,
  textDecoration: 'none',
  boxShadow: '0 8px 30px rgba(255,0,170,0.4), 0 0 0 1px rgba(255,255,255,0.1) inset',
  // The container is pointer-events:none for canvas pass-through. Re-enable here
  // so the CTA stays clickable.
  pointerEvents: 'auto',
};

const counterStyle: React.CSSProperties = {
  marginTop: 42,
  fontFamily: 'monospace',
  fontSize: 10,
  letterSpacing: '0.2em',
  color: 'rgba(255,255,255,0.4)',
  textTransform: 'uppercase',
  display: 'flex',
  alignItems: 'center',
  gap: 12,
};
