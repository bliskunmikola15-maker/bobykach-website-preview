import { motion, useReducedMotion } from 'framer-motion';
import { LineSticker } from './LineStickers';
import { STICKER_NAMES } from './stickerData';
import { useTheme } from './useTheme';

const STAR_COLORS = ['#E8C374', '#FAF6ED', '#D98364'];

const STAR_FIELD = Array.from({ length: 34 }, (_, i) => ({
  id: i,
  left: Math.random() * 96,
  top: Math.random() * 75,
  size: 10 + Math.random() * 18,
  name: STICKER_NAMES[i % 3 === 0 ? 1 : i % 5 === 0 ? 2 : 5],
  color: STAR_COLORS[i % STAR_COLORS.length],
  dur: 2.2 + Math.random() * 2.4,
  delay: Math.random() * 3,
  drawDelay: Math.random() * 0.8
}));

export default function NightSky() {
  const reduceMotion = useReducedMotion();
  const { theme } = useTheme();

  if (theme !== 'night') return null;

  return (
    <div aria-hidden="true" className="fx-layer fx-layer--sky">
      {STAR_FIELD.map((s) => (
        <motion.div
          key={s.id}
          className="fx-star"
          initial={{ opacity: 0 }}
          animate={reduceMotion
            ? { opacity: 0.85 }
            : { opacity: [0.25, 1, 0.25], scale: [0.85, 1.12, 0.85] }}
          transition={{ duration: s.dur, delay: s.delay, repeat: Infinity, ease: 'easeInOut' }}
          style={{ left: `${s.left}%`, top: `${s.top}%` }}
        >
          <LineSticker name={s.name} size={s.size} color={s.color} strokeWidth={2.5} duration={0.8} delay={s.drawDelay} />
        </motion.div>
      ))}
    </div>
  );
}
