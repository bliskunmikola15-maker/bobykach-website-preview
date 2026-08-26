import { useState, useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { LineSticker } from './LineStickers';

const HEART_LOOP = 'M400 92 C 428 86, 444 66, 444 48 C 444 30, 430 22, 416 26 C 406 29, 402 36, 400 46 C 398 36, 394 29, 384 26 C 370 22, 356 30, 356 48 C 356 66, 372 86, 400 92';

const BURST_COLORS = ['#D98364', '#E8C374', '#9EAC7C'];

export default function DrawDivider({ id, flip = false, from = '#D98364', to = '#E8C374', heart = false, replayKey = 0 }) {
  const wrapRef = useRef(null);
  const [played, setPlayed] = useState(false);
  const [lastReplay, setLastReplay] = useState(replayKey);
  const [bursts, setBursts] = useState([]);
  const reduceMotion = useReducedMotion();

  if (replayKey !== lastReplay) {
    setLastReplay(replayKey);
    setPlayed(false);
  }

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || played) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setPlayed(true);
          observer.disconnect();
        }
      },
      { rootMargin: '-80px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [played]);

  const popHearts = () => {
    if (reduceMotion || bursts.length > 30) return;
    const batch = Array.from({ length: 10 }, (_, i) => ({
      id: `${Date.now()}-${i}`,
      dx: (Math.random() - 0.5) * 130,
      dy: -(70 + Math.random() * 90),
      rot: (Math.random() - 0.5) * 60,
      sc: 0.5 + Math.random() * 0.7,
      size: 14 + Math.random() * 16,
      dur: 1.1 + Math.random() * 0.5,
      delay: Math.random() * 0.18,
      color: BURST_COLORS[i % BURST_COLORS.length]
    }));
    setBursts((c) => [...c, ...batch]);
  };

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      style={{
        maxWidth: '900px',
        margin: '-2rem auto',
        padding: '0 2rem',
        pointerEvents: 'none',
        position: 'relative',
        zIndex: 1
      }}
    >
      <svg
        viewBox="0 0 800 120"
        style={{
          width: '100%',
          height: 'auto',
          display: 'block',
          transform: flip ? 'scaleX(-1)' : 'none',
          overflow: 'visible'
        }}
      >
        <defs>
          <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="800" y2="0">
            <stop offset="0%" stopColor={from} />
            <stop offset="100%" stopColor={to} />
          </linearGradient>
        </defs>
        <motion.path
          d={heart
            ? 'M4 66 C 90 18, 168 106, 258 64 C 303 44, 368 96, 400 92 C 428 86, 444 66, 444 48 C 444 30, 430 22, 416 26 C 406 29, 402 36, 400 46 C 398 36, 394 29, 384 26 C 370 22, 356 30, 356 48 C 356 66, 372 86, 400 92 C 428 98, 462 88, 500 64 C 538 40, 578 100, 652 62 C 708 34, 762 80, 796 56'
            : 'M4 66 C 90 18, 168 106, 258 64 C 328 31, 384 98, 452 64 C 522 29, 574 102, 652 62 C 708 34, 762 80, 796 56'}
          fill="none"
          stroke={`url(#${id})`}
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={false}
          animate={{ pathLength: played ? 1 : 0 }}
          transition={{ duration: played ? (heart ? 2.6 : 1.5) : 0.12, ease: 'easeInOut' }}
        />
        {heart && !reduceMotion && (
          <motion.path
            d={HEART_LOOP}
            fill="none"
            stroke={`url(#${id})`}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={false}
            animate={played ? { opacity: 1, strokeWidth: [4, 7, 4, 5.5, 4] } : { opacity: 0, strokeWidth: 4 }}
            transition={{
              opacity: { delay: played ? 2.55 : 0, duration: played ? 0.5 : 0.15 },
              strokeWidth: { delay: played ? 2.9 : 0, duration: 1.8, times: [0, 0.12, 0.28, 0.42, 0.6], repeat: Infinity, repeatDelay: 0.4, ease: 'easeInOut' }
            }}
          />
        )}
        <motion.circle
          cx="796" cy="56" r="6" fill={to}
          initial={false}
          animate={{ opacity: played ? 1 : 0 }}
          transition={{ delay: played ? (heart ? 2.3 : 1.2) : 0, duration: 0.4 }}
        />
        <motion.circle
          cx="4" cy="66" r="6" fill={from}
          initial={false}
          animate={{ opacity: played ? 1 : 0 }}
          transition={{ delay: played ? 0.2 : 0, duration: 0.4 }}
        />
      </svg>
      {heart && (
        <div
          onClick={popHearts}
          className="interactive"
          style={{
            position: 'absolute',
            left: '50%',
            top: '47%',
            transform: 'translate(-50%, -50%)',
            width: '15%',
            height: '72%',
            borderRadius: '50%',
            pointerEvents: 'auto'
          }}
        />
      )}
      {bursts.map((b) => (
        <motion.div
          key={b.id}
          initial={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 0.3 }}
          animate={{ opacity: 0, x: b.dx, y: b.dy, rotate: b.rot, scale: b.sc }}
          transition={{ duration: b.dur, delay: b.delay, ease: 'easeOut' }}
          onAnimationComplete={() => setBursts((c) => c.filter((q) => q.id !== b.id))}
          style={{ position: 'absolute', left: '50%', top: '46%', pointerEvents: 'none' }}
        >
          <LineSticker name="heart" size={b.size} color={b.color} strokeWidth={3.5} duration={0.5} />
        </motion.div>
      ))}
    </div>
  );
}
