import { useRef } from 'react';
import { flushSync } from 'react-dom';
import { motion } from 'framer-motion';
import { Moon, Sun, Sparkles } from 'lucide-react';
import { useTheme } from './useTheme';

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const holdTimer = useRef(null);
  const heldRef = useRef(false);

  const toggleTheme = (e) => {
    if (heldRef.current) {
      heldRef.current = false;
      return;
    }

    const next = theme === 'dark' ? 'light' : 'dark';
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!document.startViewTransition || reduceMotion) {
      setTheme(next);
      return;
    }

    const x = e.clientX || window.innerWidth / 2;
    const y = e.clientY || window.innerHeight / 2;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

    const transition = document.startViewTransition(() => {
      flushSync(() => setTheme(next));
    });

    transition.ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 650, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' }
      );
    });
  };

  const startHold = () => {
    heldRef.current = false;
    holdTimer.current = setTimeout(() => {
      heldRef.current = true;
      // Read current theme from DOM to avoid stale closure issues
      const currentTheme = document.documentElement.getAttribute('data-theme') === 'night' ? 'night' : 'dark';
      const next = currentTheme === 'night' ? 'dark' : 'night';
      setTheme(next);
      if (next === 'night') {
        // Dispatch after the state update is applied
        setTimeout(() => window.dispatchEvent(new CustomEvent('night-mode-armed')), 50);
      }
    }, 700);
  };

  const cancelHold = () => {
    clearTimeout(holdTimer.current);
  };

  return (
    <motion.button
      className="interactive theme-toggle-btn"
      onClick={toggleTheme}
      onPointerDown={startHold}
      onPointerUp={cancelHold}
      onPointerLeave={cancelHold}
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.1, rotate: theme === 'dark' ? 15 : -15 }}
      whileTap={{ scale: 0.9 }}
      aria-label="Перемикач теми"
    >
      {theme === 'dark' ? (
        <motion.span
          key="sun"
          initial={{ rotate: -120, opacity: 0 }}
          animate={{ rotate: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 18 }}
          style={{ display: 'flex' }}
        >
          <Sun size={24} color="var(--accent-yellow)" />
        </motion.span>
      ) : theme === 'night' ? (
        <motion.span
          key="stars"
          initial={{ rotate: -120, opacity: 0 }}
          animate={{ rotate: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 18 }}
          style={{ display: 'flex' }}
        >
          <Sparkles size={24} color="var(--accent-blue)" />
        </motion.span>
      ) : (
        <motion.span
          key="moon"
          initial={{ rotate: 120, opacity: 0 }}
          animate={{ rotate: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 18 }}
          style={{ display: 'flex' }}
        >
          <Moon size={24} color="var(--accent-blue)" />
        </motion.span>
      )}
    </motion.button>
  );
}
