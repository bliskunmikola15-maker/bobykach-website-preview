import { motion, useReducedMotion } from 'framer-motion';
import { Squiggle } from './Doodles';

const LINKS = ['Про нас', 'Блог', 'Підтримка', 'Політика конфіденційності'];

export default function Footer({ replayKey = 0 }) {
  const reduceMotion = useReducedMotion();

  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="footer-brand-row">
          <h3 className="footer-brand">Bobykach</h3>
          <div className="footer-brand-squiggle">
            <Squiggle width={120} replayKey={replayKey} />
          </div>
        </div>

        <nav className="footer-nav">
          {LINKS.map((link) => (
            <motion.a
              key={link}
              href="#"
              className="interactive footer-link"
              whileHover={{ y: -3, color: 'var(--accent-terracotta)' }}
            >
              {link}
            </motion.a>
          ))}
        </nav>

        <p className="footer-copy">
          © {new Date().getFullYear()} Bobykach. Усі права захищені. Зроблено з
          <motion.span
            aria-hidden="true"
            animate={reduceMotion ? undefined : { scale: [1, 1.3, 1] }}
            transition={{ repeat: Infinity, duration: 1.4 }}
            className="footer-heart"
            style={{ userSelect: 'none', WebkitUserSelect: 'none', cursor: 'default', pointerEvents: 'auto' }}
          >
            ❤️
          </motion.span>
        </p>
      </div>
    </footer>
  );
}
