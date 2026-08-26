import { motion } from 'framer-motion';
import { STICKERS } from './stickerData';

export function LineSticker({
  name = 'heart',
  size = 32,
  color = '#D98364',
  strokeWidth = 3,
  animated = true,
  duration = 1,
  delay = 0,
  style,
  className
}) {
  const sticker = STICKERS[name] || STICKERS.heart;

  return (
    <svg
      viewBox={sticker.vb}
      width={size}
      height={size}
      style={style}
      className={className}
      aria-hidden="true"
    >
      <motion.path
        d={sticker.path}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={animated ? { pathLength: 0, opacity: 0 } : false}
        animate={animated ? { pathLength: 1, opacity: 1 } : undefined}
        transition={{ duration, delay, ease: 'easeInOut' }}
      />
    </svg>
  );
}
