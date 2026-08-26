import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { useRef } from 'react';
import { Sparkle, Squiggle } from './Doodles';

export default function WhyUsSection({ replayKey = 0 }) {
  const ref = useRef(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start']
  });

  const y1 = useTransform(scrollYProgress, [0, 1], [0, -100]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0, 100]);

  return (
    <section ref={ref} className="whyus">
      <div className="whyus-inner">
        <div className="section-head section-head--tight">
          <h2 className="section-title">Чому саме ми?</h2>
          <div className="squiggle-under">
            <Squiggle width={180} color="var(--accent-yellow)" replayKey={replayKey} />
          </div>
          <p className="section-sub">
            Ми відмовились від холодного корпоративного дизайну, щоб створити місце, де справді хочеться бути.
          </p>
        </div>

        <div className="whyus-row">
          <motion.div
            style={{ flex: '1 1 400px', y: y1 }}
            className="interactive"
          >
            <div className="quote-card">
              <h3>Затишок у кожному пікселі</h3>
              <p>
                Bobykach створений з думкою про людей. Ніяких нав’язливих сповіщень, токсичних кольорів чи складних меню. Тільки ви, ваші друзі та приємна атмосфера.
              </p>
              <div className="quote-sign">
                <Squiggle width={130} color="var(--accent-olive)" replayKey={replayKey} />
                <p className="quote-note">— команда Bobykach</p>
              </div>
            </div>
          </motion.div>

          <motion.div style={{ flex: '1 1 400px', y: y2 }}>
            <div className="blob-card">
              <Sparkle size={44} color="#FAF6ED" delay={0.2} replayKey={replayKey} style={{ position: 'absolute', top: '24px', left: '28px' }} />
              <Sparkle size={30} color="#FAF6ED" delay={0.7} replayKey={replayKey} style={{ position: 'absolute', bottom: '36px', left: '20%' }} />

              <motion.div
                animate={reduceMotion ? undefined : {
                  scale: [1, 1.1, 1],
                  rotate: [0, 5, -5, 0]
                }}
                transition={{
                  repeat: Infinity,
                  duration: 6,
                  ease: 'easeInOut'
                }}
                className="blob-a"
                style={{ pointerEvents: 'auto', cursor: 'default' }}
              />
              <motion.div
                animate={reduceMotion ? undefined : {
                  scale: [1, 1.2, 1],
                  rotate: [0, -10, 10, 0]
                }}
                transition={{
                  repeat: Infinity,
                  duration: 8,
                  ease: 'easeInOut'
                }}
                className="blob-b"
                style={{ pointerEvents: 'auto', cursor: 'default' }}
              />

              {/* Invisible easter egg trigger — center of blob */}
              <div
                id="blob-secret-trigger"
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  width: 80,
                  height: 80,
                  borderRadius: '50%',
                  zIndex: 10,
                  pointerEvents: 'auto',
                  cursor: 'default',
                  background: 'transparent',
                }}
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
