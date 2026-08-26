import { Suspense, lazy, useRef, useState } from 'react';
import { motion, useScroll, useTransform, useMotionValue, useSpring } from 'framer-motion';
import { Monitor, Globe, ChevronDown } from 'lucide-react';
import ErrorBoundary from './ErrorBoundary';
import { IS_MOBILE } from '../device';

const HeroScene = lazy(() => import('./HeroScene'));

const LETTER_ACCENTS = ['#D98364', '#E8C374', '#9EAC7C', '#648299'];

const letterVariants = {
  hidden: { opacity: 0, y: 40, rotate: -10 },
  show: {
    opacity: 1,
    y: 0,
    rotate: 0,
    transition: { type: 'spring', stiffness: 300, damping: 14 }
  },
  dance: (i) => ({
    opacity: 1,
    y: [0, -20, 0],
    rotate: [0, 10, -10, 0],
    color: [null, LETTER_ACCENTS[i % LETTER_ACCENTS.length], null],
    transition: { duration: 0.55, repeat: Infinity, delay: i * 0.055, ease: 'easeInOut' }
  })
};

export default function HeroSection() {
  const { scrollY } = useScroll();
  const contentY = useTransform(scrollY, [0, 700], [0, 140]);
  const contentOpacity = useTransform(scrollY, [0, 550], [1, 0]);
  const contentScale = useTransform(scrollY, [0, 700], [1, 0.94]);
  const hintOpacity = useTransform(scrollY, [0, 250], [1, 0]);

  const clickCount = useRef(0);
  const clickTimer = useRef(null);
  const danceTimer = useRef(null);
  const [dancing, setDancing] = useState(false);

  const onTitleClick = () => {
    clickCount.current += 1;
    clearTimeout(clickTimer.current);
    clickTimer.current = setTimeout(() => { clickCount.current = 0; }, 1200);

    if (clickCount.current >= 5) {
      clickCount.current = 0;
      clearTimeout(danceTimer.current);
      setDancing(true);
      danceTimer.current = setTimeout(() => setDancing(false), 2600);
    }
  };

  const scrollToFeatures = () => {
    document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section style={{
      position: 'relative',
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '2rem',
      overflow: 'visible'
    }}>
      <div className="hero-bg">
        {IS_MOBILE ? (
          <div aria-hidden="true" className="hero-bg-gradient" />
        ) : (
          <ErrorBoundary fallback={null}>
            <Suspense fallback={null}>
              <HeroScene />
            </Suspense>
          </ErrorBoundary>
        )}
      </div>

      <motion.div style={{
        y: contentY,
        scale: contentScale,
        position: 'relative',
        zIndex: 10,
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center'
      }}>
        <motion.div
          className="section-head"
          style={{ marginBottom: '4rem', opacity: contentOpacity }}
        >
          <h1 aria-label="Bobykach" className="hero-title">
            <motion.span
              aria-hidden="true"
              onClick={onTitleClick}
              className="interactive"
              initial="hidden"
              animate={dancing ? 'dance' : 'show'}
              variants={{
                hidden: {},
                show: { transition: { staggerChildren: 0.06, delayChildren: 0.15 } },
                dance: { transition: { staggerChildren: 0 } }
              }}
              style={{ display: 'inline-block', userSelect: 'none', WebkitUserSelect: 'none' }}
            >
              {'Bobykach'.split('').map((ch, i) => (
                <motion.span
                  key={i}
                  custom={i}
                  variants={letterVariants}
                  whileHover={{
                    y: -14,
                    scale: 1.15,
                    color: LETTER_ACCENTS[i % LETTER_ACCENTS.length],
                    transition: { type: 'spring', stiffness: 700, damping: 22 }
                  }}
                  style={{ display: 'inline-block', cursor: 'none' }}
                >
                  {ch}
                </motion.span>
              ))}
            </motion.span>
          </h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.7 }}
            className="hero-tagline"
          >
            Твій затишний простір для спілкування. Жодних зайвих деталей, лише ти та твої друзі.
          </motion.p>
        </motion.div>

        <div className="hero-cards">
          <PortalCard
            icon={<Globe size={48} color="var(--accent-terracotta)" />}
            title="Відкрити у браузері"
            subtitle="Швидкий доступ без завантажень"
            delay={0.9}
          />
          <PortalCard
            icon={<Monitor size={48} color="var(--accent-olive)" />}
            title="Завантажити додаток"
            subtitle="Windows, Mac або Linux"
            delay={1.1}
          />
        </div>
      </motion.div>

      <motion.button
        className="interactive scroll-hint"
        onClick={scrollToFeatures}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6 }}
        style={{ x: '-50%', opacity: hintOpacity }}
        aria-label="Гортай до функцій"
      >
        <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Гортай, щоб дізнатись більше</span>
        <ChevronDown size={26} color="var(--accent-terracotta)" className="bounce-hint" />
      </motion.button>
    </section>
  );
}

function PortalCard({ icon, title, subtitle, delay }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x, { stiffness: 300, damping: 20 });
  const mouseYSpring = useSpring(y, { stiffness: 300, damping: 20 });

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ['10deg', '-10deg']);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ['-10deg', '10deg']);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      className="interactive portal-card"
      initial={{ opacity: 0, y: 50 }}
      animate={{
        opacity: 1,
        y: 0,
        transition: { duration: 0.8, delay, type: 'spring', bounce: 0.4 }
      }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      whileHover={{
        scale: 1.05,
        y: -10,
        boxShadow: '0 30px 60px rgba(0,0,0,0.4)',
        zIndex: 20
      }}
      whileTap={{
        scale: 0.95,
        y: 5,
        boxShadow: '0 5px 10px rgba(0,0,0,0.2)'
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Inner button gets ONLY 3D rotateX/rotateY — separated from backdrop-filter */}
      <motion.button
        className="portal-card-tilt"
        style={{ rotateX, rotateY }}
      >
        <motion.div
          aria-hidden="true"
          className="portal-card-glow"
          style={{
            x: useTransform(mouseXSpring, [-0.5, 0.5], [-50, 50]),
            y: useTransform(mouseYSpring, [-0.5, 0.5], [-50, 50])
          }}
        />
        <div className="portal-card-icon">{icon}</div>
        <div className="portal-card-text">
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
      </motion.button>
    </motion.div>
  );
}
