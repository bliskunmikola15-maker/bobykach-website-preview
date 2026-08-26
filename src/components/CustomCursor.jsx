import { useEffect, useState } from 'react';
import { motion, useSpring, useMotionValue } from 'framer-motion';
import { IS_MOBILE } from '../device';

const CURSOR_BLOB =
  'M24 1 C 29.5 1, 34.5 5.5, 34.5 12 C 34.5 16.5, 34 19.5, 32.6 22.2 C 39.5 23, 43.5 27.5, 43.5 33.5 C 43.5 38.2, 40.2 41.3, 35.8 41.3 C 30 41.3, 26.5 39.5, 24 36.8 C 21.5 39.5, 18 41.3, 12.2 41.3 C 7.8 41.3, 4.5 38.2, 4.5 33.5 C 4.5 27.5, 8.5 23, 15.4 22.2 C 14 19.5, 13.5 16.5, 13.5 12 C 13.5 5.5, 18.5 1, 24 1 Z';

export default function CustomCursor() {
  const [isHovered, setIsHovered] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [active, setActive] = useState(false);
  const [ripples, setRipples] = useState([]);

  const springConfig = { damping: 25, stiffness: 300, mass: 0.5 };
  const cursorX = useSpring(0, springConfig);
  const cursorY = useSpring(0, springConfig);

  const dotX = useMotionValue(-100);
  const dotY = useMotionValue(-100);

  useEffect(() => {
    if (IS_MOBILE) return undefined;

    const moveCursor = (e) => {
      cursorX.set(e.clientX - 16);
      cursorY.set(e.clientY - 16);
      dotX.set(e.clientX - 11);
      dotY.set(e.clientY - 11);
      setActive(true);
    };

    const handleMouseOver = (e) => {
      const target = e.target;
      if (
        target.tagName.toLowerCase() === 'button' ||
        target.tagName.toLowerCase() === 'a' ||
        target.closest('button') ||
        target.closest('a') ||
        target.classList.contains('interactive')
      ) {
        setIsHovered(true);
      } else {
        setIsHovered(false);
      }
    };

    const onPress = (e) => {
      if (e.pointerType === 'touch') return;
      setPressed(true);
      const id = `${Date.now()}-${Math.random()}`;
      setRipples((r) => [...r.slice(-5), { id, x: e.clientX, y: e.clientY }]);
    };

    const onRelease = () => setPressed(false);

    window.addEventListener('mousemove', moveCursor);
    window.addEventListener('mouseover', handleMouseOver);
    window.addEventListener('pointerdown', onPress);
    window.addEventListener('pointerup', onRelease);

    return () => {
      window.removeEventListener('mousemove', moveCursor);
      window.removeEventListener('mouseover', handleMouseOver);
      window.removeEventListener('pointerdown', onPress);
      window.removeEventListener('pointerup', onRelease);
    };
  }, [cursorX, cursorY, dotX, dotY]);

  if (IS_MOBILE) return null;

  return (
    <>
      <motion.div
        style={{
          x: cursorX,
          y: cursorY,
          position: 'fixed',
          top: 0,
          left: 0,
          width: '32px',
          height: '32px',
          borderRadius: '50%',
          pointerEvents: 'none',
          zIndex: 9999,
          backgroundColor: 'var(--accent-terracotta)',
          opacity: 0.6,
          mixBlendMode: 'multiply'
        }}
        animate={{
          scale: isHovered ? 2.5 : 1,
          backgroundColor: isHovered ? 'var(--accent-olive)' : 'var(--accent-terracotta)',
          opacity: isHovered ? 0.4 : 0.6
        }}
        transition={{
          scale: { type: 'spring', stiffness: 300, damping: 20 },
          backgroundColor: { duration: 0.3 }
        }}
      />

      {active && (
        <motion.div
          style={{
            x: dotX,
            y: dotY,
            position: 'fixed',
            top: 0,
            left: 0,
            width: '22px',
            height: '22px',
            pointerEvents: 'none',
            zIndex: 10000
          }}
        >
          <motion.svg
            viewBox="0 0 48 48"
            width="22"
            height="22"
            animate={pressed ? { scale: [1, 0.68, 1.12, 1], rotate: [0, -6, 5, 0] } : { scale: 1, rotate: 0 }}
            transition={{ duration: 0.38, ease: 'easeOut' }}
          >
            <motion.path
              d={CURSOR_BLOB}
              fill="none"
              stroke="var(--accent-terracotta)"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.9, ease: 'easeInOut' }}
            />
          </motion.svg>
        </motion.div>
      )}

      {ripples.map((r) => (
        <motion.span
          key={r.id}
          initial={{ opacity: 0.7, scale: 0.25 }}
          animate={{ opacity: 0, scale: 1.7 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          onAnimationComplete={() => setRipples((c) => c.filter((q) => q.id !== r.id))}
          style={{
            position: 'fixed',
            left: r.x - 21,
            top: r.y - 21,
            width: 42,
            height: 42,
            borderRadius: '50%',
            border: '2px solid var(--accent-terracotta)',
            pointerEvents: 'none',
            zIndex: 9998
          }}
        />
      ))}
    </>
  );
}
