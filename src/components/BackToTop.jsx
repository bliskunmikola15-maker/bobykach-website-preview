import { useState } from 'react';
import { motion, useScroll, useSpring, useTransform, useMotionValueEvent } from 'framer-motion';
import { ArrowUp } from 'lucide-react';

const RADIUS = 22;
const CIRC = 2 * Math.PI * RADIUS;

export default function BackToTop({ onResetDoodles, onResetFlow }) {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 26 });
  const dashoffset = useTransform(progress, [0, 1], [CIRC, 0]);
  const [visible, setVisible] = useState(false);

  useMotionValueEvent(scrollYProgress, 'change', (v) => setVisible(v > 0.06));

  return (
    <motion.button
      className="interactive back-to-top"
      onClick={() => {
        onResetDoodles();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        let done = false;
        const fire = () => {
          if (done) return;
          done = true;
          window.removeEventListener('scroll', onScroll);
          onResetFlow();
        };
        const onScroll = () => {
          if (window.scrollY <= 1) fire();
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        setTimeout(fire, 1600);
      }}
      initial={false}
      animate={{ opacity: visible ? 1 : 0, scale: visible ? 1 : 0.5, y: visible ? 0 : 16 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      whileHover={{ scale: 1.1 }}
      aria-label="Догори"
      style={{ pointerEvents: visible ? 'auto' : 'none' }}
    >
      <svg viewBox="0 0 48 48" width="56" height="56" className="back-to-top-ring" aria-hidden="true">
        <circle cx="24" cy="24" r={RADIUS} fill="none" stroke="var(--bg-secondary)" strokeWidth="3" />
        <motion.circle
          cx="24"
          cy="24"
          r={RADIUS}
          fill="none"
          stroke="var(--accent-terracotta)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={CIRC}
          style={{ strokeDashoffset: dashoffset }}
        />
      </svg>
      <ArrowUp size={22} className="back-to-top-arrow" />
    </motion.button>
  );
}
