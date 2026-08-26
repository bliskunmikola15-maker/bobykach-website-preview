import { useEffect } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

const DOODLES = [
  { id: 1, left: '10%', top: '25%', rotate: -15, scale: 1, color: '#D98364', path: "M5 20 Q 20 5, 40 20 T 75 20", delay: Math.random() * 0.3 },
  { id: 2, left: '85%', top: '15%', rotate: 20, scale: 0.8, color: '#9EAC7C', path: "M10 40 Q 25 10, 50 30 T 90 20", hideMobile: true, delay: Math.random() * 0.3 },
  { id: 3, left: '20%', top: '45%', rotate: 5, scale: 1.2, color: '#E8C374', path: "M0 10 C 20 30, 40 0, 60 20", delay: Math.random() * 0.3 },
  { id: 4, left: '80%', top: '60%', rotate: -10, scale: 0.9, color: '#648299', path: "M10 20 Q 30 50, 60 20 T 110 30", hideMobile: true, delay: Math.random() * 0.3 },
  { id: 5, left: '15%', top: '75%', rotate: 25, scale: 1.1, color: '#D98364', path: "M5 10 Q 20 30, 40 10 T 80 15", delay: Math.random() * 0.3 },
  { id: 6, left: '88%', top: '85%', rotate: -20, scale: 1, color: '#9EAC7C', path: "M0 30 Q 20 0, 40 30 T 80 20", delay: Math.random() * 0.3 }
];

export default function ScrollDoodles({ resetSignal = 0 }) {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 50, damping: 20 });
  const smy = useSpring(my, { stiffness: 50, damping: 20 });

  useEffect(() => {
    const handleMove = (e) => {
      mx.set(e.clientX / window.innerWidth - 0.5);
      my.set(e.clientY / window.innerHeight - 0.5);
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMove);
  }, [mx, my]);

  return (
    <div
      key={resetSignal}
      aria-hidden="true"
      style={{
        position: 'absolute',
        top: 0, left: 0, right: 0, bottom: 0,
        pointerEvents: 'none',
        zIndex: -1,
        overflow: 'hidden'
      }}
    >
      {DOODLES.map((d) => (
        <DoodleLine key={d.id} {...d} mx={smx} my={smy} />
      ))}
    </div>
  );
}

function DoodleLine({ left, top, rotate, scale, color, path, hideMobile, delay, mx, my }) {
  const x = useTransform(mx, (v) => v * -36 * scale);
  const y = useTransform(my, (v) => v * -24 * scale);

  return (
    <motion.div
      className={hideMobile ? 'hide-mobile' : undefined}
      style={{
        position: 'fixed',
        left,
        top,
        x,
        y,
        opacity: 0.6
      }}
    >
      <div style={{ transform: `rotate(${rotate}deg) scale(${scale})` }}>
        <svg width="120" height="60" viewBox="0 0 120 60" style={{ overflow: 'visible' }}>
          <motion.path
            d={path}
            fill="none"
            stroke={color}
            strokeWidth="4"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 1.2, ease: "easeOut", delay }}
          />
        </svg>
      </div>
    </motion.div>
  );
}
