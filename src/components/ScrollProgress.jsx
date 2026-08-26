import { motion, useScroll, useSpring } from 'framer-motion';

export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });

  return (
    <motion.div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: '6px',
        transformOrigin: '0% 50%',
        scaleX,
        background: 'linear-gradient(90deg, var(--accent-terracotta), var(--accent-yellow), var(--accent-olive))',
        zIndex: 9990,
        borderRadius: '0 0 6px 6px',
        pointerEvents: 'none'
      }}
    />
  );
}
