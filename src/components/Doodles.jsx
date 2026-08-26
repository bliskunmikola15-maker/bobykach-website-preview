import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

function useDrawOnView(margin = '-30px', replayKey = 0) {
  const ref = useRef(null);
  const [played, setPlayed] = useState(false);
  const [lastReplay, setLastReplay] = useState(replayKey);

  if (replayKey !== lastReplay) {
    setLastReplay(replayKey);
    setPlayed(false);
  }

  useEffect(() => {
    const el = ref.current;
    if (!el || played) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setPlayed(true);
          observer.disconnect();
        }
      },
      { rootMargin: margin }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [margin, played]);

  return [ref, played];
}

export function Sparkle({ size = 40, color = 'var(--accent-yellow)', delay = 0, style, replayKey }) {
  const [ref, played] = useDrawOnView('-40px', replayKey);

  return (
    <svg ref={ref} viewBox="0 0 40 40" width={size} height={size} style={style} aria-hidden="true">
      <motion.path
        className="doodle-path"
        d="M20 2 C21.5 12 24 15 34 17 C24 19 21.5 22 20 38 C18.5 22 16 19 6 17 C16 15 18.5 12 20 2 Z"
        stroke={color}
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={false}
        animate={{ pathLength: played ? 1 : 0, opacity: played ? 1 : 0 }}
        transition={{
          pathLength: { delay: played ? delay : 0, duration: played ? 1 : 0.12, ease: 'easeInOut' },
          opacity: { delay: played ? delay : 0, duration: played ? 0.3 : 0.12 }
        }}
      />
    </svg>
  );
}

export function Squiggle({ width = 160, color = 'var(--accent-terracotta)', replayKey }) {
  const [ref, played] = useDrawOnView('-30px', replayKey);

  return (
    <svg
      ref={ref}
      viewBox="0 0 160 12"
      width={width}
      height="12"
      aria-hidden="true"
      style={{ display: 'block' }}
    >
      <motion.path
        className="doodle-path"
        d="M2 8 Q 12 2 22 8 T 42 8 T 62 8 T 82 8 T 102 8 T 122 8 T 142 8 T 158 8"
        stroke={color}
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={false}
        animate={{ pathLength: played ? 1 : 0 }}
        transition={{ duration: played ? 0.9 : 0.12, ease: 'easeInOut' }}
      />
    </svg>
  );
}
