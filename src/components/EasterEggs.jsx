import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { LineSticker } from './LineStickers';
import { STICKER_NAMES } from './stickerData';

const COLORS = ['#D98364', '#E8C374', '#9EAC7C', '#648299'];

const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'KeyB', 'KeyA'];

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

/* ── Cursor particle during screamer ── */
function makeParticle(x, y) {
  const angle = Math.random() * Math.PI * 2;
  const speed = 50 + Math.random() * 100;
  return {
    id: `${Date.now()}-${Math.random()}`,
    x, y,
    dx: Math.cos(angle) * speed,
    dy: Math.sin(angle) * speed - 30,
    size: 6 + Math.random() * 9,
    color: pick(COLORS),
    dur: 0.55 + Math.random() * 0.5,
  };
}

function CursorParticles({ active }) {
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    if (!active) { setParticles([]); return undefined; }
    const onMove = (e) => {
      const p = makeParticle(e.clientX, e.clientY);
      setParticles((c) => [...c.slice(-50), p]);
    };
    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, [active]);

  return (
    <>
      {particles.map((p) => (
        <motion.div
          key={p.id}
          initial={{ opacity: 1, x: p.x - p.size / 2, y: p.y - p.size / 2, scale: 1 }}
          animate={{ opacity: 0, x: p.x + p.dx - p.size / 2, y: p.y + p.dy - p.size / 2, scale: 0.15 }}
          transition={{ duration: p.dur, ease: 'easeOut' }}
          onAnimationComplete={() => setParticles((c) => c.filter((q) => q.id !== p.id))}
          style={{
            position: 'fixed', top: 0, left: 0,
            width: p.size, height: p.size,
            borderRadius: '50%',
            background: p.color,
            pointerEvents: 'none',
            zIndex: 9997,
          }}
        />
      ))}
    </>
  );
}

/* ── Screamer overlay ── */
function Screamer({ src, onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, 4000);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <motion.div
      key="screamer-bg"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.06 }}
      style={{
        position: 'fixed', inset: 0,
        zIndex: 9996,
        background: 'rgba(0,0,0,0.88)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <motion.img
        src={src}
        alt=""
        initial={{ scale: 0.04, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        style={{
          maxWidth: '90vw', maxHeight: '90vh',
          objectFit: 'contain',
          borderRadius: 8,
          userSelect: 'none',
          pointerEvents: 'none',
        }}
      />
    </motion.div>
  );
}

/* ══ Main EasterEggs ══ */
export default function EasterEggs() {
  const reduceMotion = useReducedMotion();
  const [rainOn, setRainOn] = useState(false);
  const [pops, setPops] = useState([]);
  const wordBuf = useRef('');

  const [screamer, setScreamer] = useState(null); // null | 'screamer1' | 'screamer2'
  const showScreamer = useCallback((w) => setScreamer(w), []);
  const hideScreamer = useCallback(() => setScreamer(null), []);

  /* ── Confetti (bobykach word) ── */
  const spawnConfetti = () => {
    const batch = Array.from({ length: 22 }, (_, i) => {
      const angle = (i / 22) * Math.PI * 2 + Math.random() * 0.4;
      const dist = 160 + Math.random() * 200;
      return {
        id: `${Date.now()}-${i}`,
        left: `calc(50vw + ${(Math.random() - 0.5) * 40}px)`,
        top: `calc(45vh + ${(Math.random() - 0.5) * 30}px)`,
        name: pick(STICKER_NAMES),
        color: pick(COLORS),
        size: 20 + Math.random() * 22,
        dx: Math.cos(angle) * dist,
        dy: Math.sin(angle) * dist - 60,
        rot: (Math.random() - 0.5) * 220,
        scale: 0.8 + Math.random() * 0.7,
        dur: 1.2 + Math.random() * 0.8,
        delay: Math.random() * 0.15
      };
    });
    setPops((c) => [...c.slice(-44), ...batch]);
  };

  /* ── Konami + "bobykach" ── */
  useEffect(() => {
    if (reduceMotion) return undefined;
    let keyBuf = [];
    const onKey = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      keyBuf.push(e.code);
      if (keyBuf.length > KONAMI.length) keyBuf = keyBuf.slice(-KONAMI.length);
      if (KONAMI.every((kk, i) => keyBuf[i] === kk)) {
        keyBuf = [];
        setRainOn(true);
        setTimeout(() => setRainOn(false), 4200);
        return;
      }
      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        wordBuf.current = (wordBuf.current + e.key.toLowerCase()).slice(-16);
        if (wordBuf.current.endsWith('bobykach')) {
          wordBuf.current = '';
          spawnConfetti();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [reduceMotion]);

  /* ── Heart click → screamer 1 ── */
  useEffect(() => {
    let count = 0;
    let resetTimer = null;
    const onDocClick = (e) => {
      if (!e.target.closest('.footer-heart')) return;
      count += 1;
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => { count = 0; }, 3500);
      if (count >= 5) {
        count = 0;
        clearTimeout(resetTimer);
        showScreamer('screamer1');
      }
    };
    document.addEventListener('click', onDocClick);
    return () => { document.removeEventListener('click', onDocClick); clearTimeout(resetTimer); };
  }, [showScreamer]);

  /* ── Night theme: click invisible blob trigger 5× → screamer 2 ── */
  useEffect(() => {
    let blobCount = 0;
    let blobReset = null;

    const onDocClick = (e) => {
      // Must click the invisible trigger in the blob card center
      if (!e.target.closest('#blob-secret-trigger')) return;
      // Must be in night theme
      if (document.documentElement.getAttribute('data-theme') !== 'night') return;

      blobCount += 1;
      clearTimeout(blobReset);
      blobReset = setTimeout(() => { blobCount = 0; }, 5000);

      if (blobCount >= 5) {
        blobCount = 0;
        clearTimeout(blobReset);
        showScreamer('screamer2');
      }
    };

    document.addEventListener('click', onDocClick);
    return () => {
      document.removeEventListener('click', onDocClick);
      clearTimeout(blobReset);
    };
  }, [showScreamer]);

  return (
    <>
      {/* Cursor particles during screamer */}
      <CursorParticles active={screamer !== null} />

      {/* Screamer overlays */}
      <AnimatePresence>
        {screamer === 'screamer1' && <Screamer key="s1" src="/screamer1.jpg" onDone={hideScreamer} />}
        {screamer === 'screamer2' && <Screamer key="s2" src="/screamer2.jpg" onDone={hideScreamer} />}
      </AnimatePresence>

      {/* FX layer */}
      <div aria-hidden="true" style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 2000 }}>
        <StickerRain active={rainOn} />
        {pops.map((p) => (
          <motion.div
            key={p.id}
            initial={{ opacity: 0, x: 0, y: 0, scale: 0.2, rotate: 0 }}
            animate={{ opacity: [0, 1, 1, 0], x: p.dx, y: p.dy, rotate: p.rot, scale: p.scale }}
            transition={{ duration: p.dur, delay: p.delay, ease: 'easeOut' }}
            onAnimationComplete={() => setPops((c) => c.filter((q) => q.id !== p.id))}
            style={{ position: 'absolute', left: p.left, top: p.top }}
          >
            <LineSticker name={p.name} size={p.size} color={p.color} strokeWidth={3} duration={Math.min(0.6, p.dur * 0.5)} />
          </motion.div>
        ))}
      </div>
    </>
  );
}

function StickerRain({ active }) {
  const [drops, setDrops] = useState([]);

  useEffect(() => {
    if (!active) return undefined;
    const spawn = () => {
      const batch = Array.from({ length: 5 }, (_, i) => ({
        id: `${Date.now()}-${i}-${Math.random()}`,
        left: Math.random() * 100,
        drift: (Math.random() - 0.5) * 160,
        rot: (Math.random() - 0.5) * 160,
        dur: 2.6 + Math.random() * 1.6,
        delay: Math.random() * 0.3,
        size: 22 + Math.random() * 22,
        name: pick(STICKER_NAMES),
        color: pick(COLORS)
      }));
      setDrops((c) => [...c.slice(-55), ...batch]);
    };
    spawn();
    const iv = setInterval(spawn, 240);
    return () => clearInterval(iv);
  }, [active]);

  return (
    <>
      {drops.map((d) => (
        <motion.div
          key={d.id}
          initial={{ y: '-8vh', x: 0, rotate: 0, opacity: 0 }}
          animate={{ y: '112vh', x: d.drift, rotate: d.rot, opacity: [0, 1, 1, 0.9] }}
          transition={{ duration: d.dur, delay: d.delay, ease: 'linear', opacity: { times: [0, 0.08, 0.85, 1] } }}
          onAnimationComplete={() => setDrops((c) => c.filter((q) => q.id !== d.id))}
          style={{ position: 'absolute', left: `${d.left}%`, top: 0 }}
        >
          <LineSticker name={d.name} size={d.size} color={d.color} strokeWidth={3} duration={d.dur * 0.55} />
        </motion.div>
      ))}
    </>
  );
}
