import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useAnimationControls,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform
} from 'framer-motion';
import { LineSticker } from './LineStickers';

const IDLE_MS = 30000;
const FLEE_DISTANCE = 250;
const FLEE_SPEED = 1.5;
const HEART_COLORS = ['#D98364', '#E8C374', '#9EAC7C'];

const BODY_BLOB =
  'M24 1 C 29.5 1, 34.5 5.5, 34.5 12 C 34.5 16.5, 34 19.5, 32.6 22.2 C 39.5 23, 43.5 27.5, 43.5 33.5 C 43.5 38.2, 40.2 41.3, 35.8 41.3 C 30 41.3, 26.5 39.5, 24 36.8 C 21.5 39.5, 18 41.3, 12.2 41.3 C 7.8 41.3, 4.5 38.2, 4.5 33.5 C 4.5 27.5, 8.5 23, 15.4 22.2 C 14 19.5, 13.5 16.5, 13.5 12 C 13.5 5.5, 18.5 1, 24 1 Z';

export default function Mascot() {
  const reduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const [scared, setScared] = useState(false);
  const [blinking, setBlinking] = useState(false);
  const [hearts, setHearts] = useState([]);
  const [fleeing, setFleeing] = useState(false);
  const [leftPx, setLeftPx] = useState(20);
  const [bubbleSide, setBubbleSide] = useState('right');

  const visibleRef = useRef(false);
  const fleeingRef = useRef(false);
  const btnRef = useRef(null);
  const leftRef = useRef(20);
  const lastMoveRef = useRef(null);
  const velocityRef = useRef(0);

  const jumper = useAnimationControls();
  const hopper = useAnimationControls();

  const pupilX = useMotionValue(0);
  const pupilY = useMotionValue(0);
  const lookX = useSpring(pupilX, { stiffness: 140, damping: 14 });
  const lookY = useSpring(pupilY, { stiffness: 140, damping: 14 });

  const leanDir = useMotionValue(0);
  const leanSmooth = useSpring(leanDir, { stiffness: 90, damping: 16 });
  const leanRotate = useTransform(leanSmooth, [-1, 1], [-9, 9]);
  const leanShift = useTransform(leanSmooth, [-1, 1], [-5, 5]);

  useEffect(() => {
    let idleTimer = null;
    let fleeResetTimer = null;

    const pickSpot = () => {
      const minX = 10;
      const maxX = Math.max(minX + 80, window.innerWidth - 170);
      const lx = minX + Math.random() * (maxX - minX);
      leftRef.current = lx;
      setLeftPx(lx);
      setBubbleSide(lx + 65 < window.innerWidth / 2 ? 'right' : 'left');
    };

    const showUp = () => {
      setScared(false);
      pickSpot();
      visibleRef.current = true;
      setVisible(true);
    };

    const arm = () => {
      clearTimeout(idleTimer);
      idleTimer = setTimeout(showUp, IDLE_MS);
    };

    const dismiss = () => {
      if (!visibleRef.current) {
        arm();
        return;
      }
      setScared(true);
      leanDir.set(0);
      clearTimeout(fleeResetTimer);
      setFleeing(false);
      fleeingRef.current = false;
      visibleRef.current = false;
      setVisible(false);
      arm();
    };

    const handleActivity = () => dismiss();

    const handlePointerDown = (e) => {
      if (btnRef.current && e.target instanceof Node && btnRef.current.contains(e.target)) return;
      dismiss();
    };

    const handleMove = (e) => {
      pupilX.set((e.clientX / window.innerWidth - 0.5) * 3.2);
      pupilY.set((e.clientY / window.innerHeight - 0.5) * 2.2);

      const dx = e.clientX - (leftRef.current + 65);
      leanDir.set(Math.max(-1, Math.min(1, dx / (window.innerWidth * 0.22))));

      const now = performance.now();
      const prev = lastMoveRef.current;
      if (prev) {
        const dt = now - prev.t;
        if (dt > 0 && dt < 200) {
          const step = Math.hypot(e.clientX - prev.x, e.clientY - prev.y);
          velocityRef.current = velocityRef.current * 0.65 + (step / dt) * 0.35;
        }
      }
      lastMoveRef.current = { x: e.clientX, y: e.clientY, t: now };

      if (!visibleRef.current || fleeingRef.current) return;

      const rect = btnRef.current?.getBoundingClientRect();
      if (!rect) return;

      const mx = rect.left + rect.width / 2;
      const my = rect.top + rect.height * 0.55;
      const dist = Math.hypot(e.clientX - mx, e.clientY - my);

      if (dist < FLEE_DISTANCE && velocityRef.current > FLEE_SPEED) {
        fleeingRef.current = true;
        setFleeing(true);
        setScared(true);
        leanDir.set(0);
        visibleRef.current = false;
        setVisible(false);
        arm();
        fleeResetTimer = setTimeout(() => {
          setFleeing(false);
          fleeingRef.current = false;
        }, 650);
      }
    };

    const onVisibility = () => {
      if (document.hidden) {
        clearTimeout(idleTimer);
        visibleRef.current = false;
        setVisible(false);
      } else {
        arm();
      }
    };

    const moves = ['mousemove'];
    const activities = ['keydown', 'wheel', 'touchstart', 'scroll'];
    moves.forEach((name) => window.addEventListener(name, handleMove, { passive: true }));
    activities.forEach((name) => window.addEventListener(name, handleActivity, { passive: true }));
    window.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('visibilitychange', onVisibility);

    arm();
    return () => {
      clearTimeout(idleTimer);
      clearTimeout(fleeResetTimer);
      moves.forEach((name) => window.removeEventListener(name, handleMove));
      activities.forEach((name) => window.removeEventListener(name, handleActivity));
      window.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [pupilX, pupilY, leanDir]);

  useEffect(() => {
    if (!fleeing || reduceMotion) return undefined;
    jumper.start({
      x: [0, -5, 5, -4, 4, -2, 0],
      transition: { duration: 0.3 }
    });
    return undefined;
  }, [fleeing, reduceMotion, jumper]);

  useEffect(() => {
    if (!visible || reduceMotion) return undefined;
    let t = null;
    const schedule = () => {
      t = setTimeout(() => {
        hopper.start({
          y: [0, -9, 0],
          scaleY: [1, 0.92, 1],
          transition: { duration: 0.42, ease: 'easeOut' }
        });
        schedule();
      }, 3400 + Math.random() * 3800);
    };
    schedule();
    return () => clearTimeout(t);
  }, [visible, reduceMotion, hopper]);

  useEffect(() => {
    if (reduceMotion) return undefined;
    let nextTimer = null;
    let offTimer = null;
    const schedule = () => {
      nextTimer = setTimeout(() => {
        setBlinking(true);
        offTimer = setTimeout(() => setBlinking(false), 150);
        schedule();
      }, 2600 + Math.random() * 3200);
    };
    schedule();
    return () => {
      clearTimeout(nextTimer);
      clearTimeout(offTimer);
    };
  }, [reduceMotion]);

  const celebrate = () => {
    const batch = Array.from({ length: 5 }, (_, i) => ({
      id: `${Date.now()}-${i}`,
      dx: (Math.random() - 0.5) * 90,
      dy: -(50 + Math.random() * 55),
      rot: (Math.random() - 0.5) * 90,
      size: 14 + Math.random() * 12,
      color: HEART_COLORS[i % HEART_COLORS.length]
    }));
    setHearts((cur) => [...cur.slice(-15), ...batch]);

    if (!reduceMotion) {
      jumper.start({
        y: [0, -22, 0],
        scaleY: [1, 0.86, 1.06, 1],
        transition: { duration: 0.6, ease: 'easeOut' }
      });
    }
  };

  return (
    <div className="mascot" style={{ left: `${leftPx}px` }}>
      <AnimatePresence>
        {(visible || hearts.length > 0) && (
          <motion.div
            key="buddy"
            className="mascot-inner"
            initial={reduceMotion ? { opacity: 0 } : { y: 165, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={
              fleeing
                ? { y: 185, rotate: 9, opacity: 0, transition: { duration: 0.3, ease: 'easeIn' } }
                : { y: 165, rotate: -6, opacity: 0, transition: { duration: 0.45, ease: 'easeIn' } }
            }
            transition={{ type: 'spring', stiffness: 190, damping: 17 }}
          >
            <AnimatePresence>
              {visible && (
                <motion.div
                  key={`bubble-${bubbleSide}`}
                  className={`mascot-bubble mascot-bubble--${bubbleSide}`}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{
                    delay: reduceMotion ? 0 : 0.45,
                    type: 'spring',
                    stiffness: 320,
                    damping: 20
                  }}
                >
                  Ти ще тут?
                </motion.div>
              )}
            </AnimatePresence>

            <button type="button" ref={btnRef} className="mascot-btn interactive" onClick={celebrate} aria-label="Бобик — маскот сайту">
              <motion.div animate={jumper} style={{ originY: 1 }}>
                <motion.div
                  animate={reduceMotion
                    ? undefined
                    : { scaleX: [1, 1.03, 1], scaleY: [1, 0.955, 1] }}
                  transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <motion.div animate={hopper}>
                    <svg viewBox="0 0 48 52" className="mascot-svg" aria-hidden="true">
                      <ellipse cx="24" cy="47.5" rx="14" ry="2.6" fill="rgba(61, 53, 47, 0.16)" />

                      <motion.g
                        style={{
                          rotate: leanRotate,
                          x: leanShift,
                          transformBox: 'fill-box',
                          transformOrigin: '50% 92%'
                        }}
                      >
                        <path d={BODY_BLOB} fill="var(--accent-terracotta)" />
                        <ellipse
                          cx="16"
                          cy="11"
                          rx="4.6"
                          ry="2.6"
                          fill="#FAF6ED"
                          opacity="0.18"
                          transform="rotate(-24 16 11)"
                        />

                        <motion.g
                          animate={reduceMotion ? undefined : { y: [0, -1.2, 0] }}
                          transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
                        >
                          {[17.5, 30.5].map((cx) => (
                            <motion.g
                              key={cx}
                              animate={{
                                scaleY: blinking && !scared ? 0.12 : 1,
                                scale: scared ? 1.2 : 1
                              }}
                              transition={{ duration: 0.14 }}
                              style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                            >
                              <circle
                                cx={cx}
                                cy="20.5"
                                r="4.6"
                                fill="#FAF6ED"
                                stroke="rgba(61, 53, 47, 0.14)"
                                strokeWidth="1"
                              />
                              <motion.g
                                style={{
                                  x: lookX,
                                  y: lookY,
                                  transformBox: 'fill-box',
                                  transformOrigin: 'center'
                                }}
                                animate={{ scale: scared ? 0.45 : 1 }}
                                transition={{ duration: 0.14 }}
                              >
                                <circle cx={cx} cy="21.1" r="2" fill="#3D352F" />
                                <circle cx={cx + 0.7} cy="20.3" r="0.7" fill="#FFFFFF" opacity="0.85" />
                              </motion.g>
                            </motion.g>
                          ))}
                        </motion.g>
                      </motion.g>
                    </svg>
                  </motion.div>
                </motion.div>
              </motion.div>
            </button>

            {hearts.map((h) => (
              <motion.span
                key={h.id}
                className="mascot-heart"
                initial={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 0.4 }}
                animate={{ opacity: 0, x: h.dx, y: h.dy, rotate: h.rot, scale: 1 }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                onAnimationComplete={() => setHearts((cur) => cur.filter((q) => q.id !== h.id))}
              >
                <LineSticker name="heart" size={h.size} color={h.color} strokeWidth={3.5} duration={0.4} />
              </motion.span>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
