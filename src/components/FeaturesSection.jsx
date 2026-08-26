import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Shield, Zap, Smile, Smartphone } from 'lucide-react';
import { Sparkle, Squiggle } from './Doodles';

const features = [
  {
    icon: <Zap size={32} />,
    color: '#D98364',
    title: 'Миттєва швидкість',
    desc: 'Повідомлення доставляються швидше, ніж ви встигнете моргнути. Без затримок, без зависань.'
  },
  {
    icon: <Shield size={32} />,
    color: '#9EAC7C',
    title: 'Затишна приватність',
    desc: 'Ваші розмови належать лише вам. М’яке наскрізне шифрування оберігає кожен секрет.'
  },
  {
    icon: <Smile size={32} />,
    color: '#E8C374',
    title: 'Живі емоції',
    desc: 'Тисячі теплих стікерів та анімованих реакцій, щоб передати настрій без слів.'
  },
  {
    icon: <Smartphone size={32} />,
    color: '#648299',
    title: 'Всюди з тобою',
    desc: 'Починай розмову на телефоні, продовжуй на ноутбуці. Повна синхронізація.'
  }
];

export default function FeaturesSection({ replayKey = 0 }) {
  return (
    <section id="features" className="features">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-100px' }}
        transition={{ duration: 0.6 }}
        className="section-head"
      >
        <div className="head-sparkles">
          <Sparkle size={34} delay={0.3} color="#E8C374" replayKey={replayKey} />
          <h2 className="section-title">Все, що потрібно</h2>
          <Sparkle size={34} delay={0.6} color="#D98364" replayKey={replayKey} />
        </div>
        <div className="squiggle-under">
          <Squiggle width={220} replayKey={replayKey} />
        </div>
        <p className="section-sub">
          Жодних складних налаштувань. Просто спілкуйся.
        </p>
      </motion.div>

      <div className="features-grid">
        {features.map((feat, i) => (
          <FeatureCard key={feat.title} feat={feat} i={i} />
        ))}
      </div>
    </section>
  );
}

function FeatureCard({ feat, i }) {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 250, damping: 20 });
  const sy = useSpring(my, { stiffness: 250, damping: 20 });

  const rotateX = useTransform(sy, [-0.5, 0.5], ['8deg', '-8deg']);
  const rotateY = useTransform(sx, [-0.5, 0.5], ['-8deg', '8deg']);
  const glowX = useTransform(sx, [-0.5, 0.5], ['-70%', '70%']);
  const glowY = useTransform(sy, [-0.5, 0.5], ['-70%', '70%']);

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };

  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <motion.div
      className="feature-card interactive"
      initial={{ opacity: 0, y: 60, x: i % 2 === 0 ? -40 : 40 }}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.55, delay: i * 0.08 }}
      whileHover={{ y: -10, boxShadow: 'var(--shadow-hover)' }}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{ rotateX, rotateY }}
    >
      <motion.div
        aria-hidden="true"
        className="feature-card-glow"
        style={{
          background: `radial-gradient(circle, ${feat.color}33 0%, transparent 70%)`,
          x: glowX,
          y: glowY
        }}
      />
      <div className="feature-icon" style={{ color: feat.color }}>
        {feat.icon}
      </div>
      <h3 className="feature-title">{feat.title}</h3>
      <p className="feature-desc">{feat.desc}</p>
    </motion.div>
  );
}
