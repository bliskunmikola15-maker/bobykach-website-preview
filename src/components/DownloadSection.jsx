import { useState } from 'react';
import { motion, useMotionValue, useSpring, useReducedMotion } from 'framer-motion';
import { Download, Monitor, Apple, Terminal } from 'lucide-react';
import { Squiggle } from './Doodles';

const SPARK_COLORS = ['#E8C374', '#D98364', '#9EAC7C'];

export default function DownloadSection({ replayKey = 0 }) {
  const reduceMotion = useReducedMotion();

  return (
    <section className="download">
      <motion.div
        aria-hidden="true"
        animate={reduceMotion ? undefined : { x: [0, 30, 0], y: [0, -20, 0] }}
        transition={{ repeat: Infinity, duration: 9, ease: 'easeInOut' }}
        className="dl-bubble dl-bubble-a"
      />
      <motion.div
        aria-hidden="true"
        animate={reduceMotion ? undefined : { x: [0, -25, 0], y: [0, 25, 0] }}
        transition={{ repeat: Infinity, duration: 11, ease: 'easeInOut' }}
        className="dl-bubble dl-bubble-b"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="download-inner"
      >
        <h2 className="section-title">Готові почати?</h2>
        <div className="center-row">
          <Squiggle width={200} color="#FFFFFF" replayKey={replayKey} />
        </div>
        <p className="download-sub">
          Обирай зручну платформу та приєднуйся до нашої спільноти.
        </p>

        <div className="dl-buttons">
          <Magnetic>
            <DownloadButton icon={<Monitor />} label="Windows" />
          </Magnetic>
          <Magnetic>
            <DownloadButton icon={<Apple />} label="macOS" />
          </Magnetic>
          <Magnetic>
            <DownloadButton icon={<Terminal />} label="Linux" />
          </Magnetic>
        </div>

        <div className="dl-alt">
          <p className="dl-alt-label">Або спробуйте без завантаження:</p>
          <Magnetic strength={0.45}>
            <motion.button
              className="interactive dl-web-btn"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Відкрити веб-версію
            </motion.button>
          </Magnetic>
        </div>
      </motion.div>
    </section>
  );
}

function Magnetic({ children, strength = 0.35 }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 200, damping: 15 });
  const sy = useSpring(y, { stiffness: 200, damping: 15 });

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left - r.width / 2) * strength);
    y.set((e.clientY - r.top - r.height / 2) * strength);
  };

  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div className="magnetic" style={{ x: sx, y: sy }} onMouseMove={onMove} onMouseLeave={reset}>
      {children}
    </motion.div>
  );
}

function DownloadButton({ icon, label }) {
  const [sparks, setSparks] = useState([]);

  const boom = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const bx = e.clientX - r.left;
    const by = e.clientY - r.top;
    const batch = Array.from({ length: 10 }, (_, k) => ({
      id: `${Date.now()}-${k}`,
      x: bx,
      y: by,
      dx: (Math.random() - 0.5) * 150,
      dy: (Math.random() - 0.5) * 150,
      s: 4 + Math.random() * 6,
      c: SPARK_COLORS[k % SPARK_COLORS.length]
    }));
    setSparks((cur) => [...cur, ...batch]);
  };

  return (
    <motion.button
      className="interactive dl-btn"
      onPointerDown={boom}
      whileHover={{ y: -5, boxShadow: '0 15px 30px rgba(0,0,0,0.2)' }}
      whileTap={{ scale: 0.95 }}
    >
      {icon}
      <span>{label}</span>
      <Download size={18} className="dl-btn-icon" />
      {sparks.map((s) => (
        <motion.span
          key={s.id}
          initial={{ x: s.x, y: s.y, opacity: 1, scale: 1 }}
          animate={{ x: s.x + s.dx, y: s.y + s.dy, opacity: 0, scale: 0.3 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          onAnimationComplete={() => setSparks((cur) => cur.filter((p) => p.id !== s.id))}
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: s.s,
            height: s.s,
            borderRadius: '50%',
            backgroundColor: s.c,
            pointerEvents: 'none'
          }}
        />
      ))}
    </motion.button>
  );
}
