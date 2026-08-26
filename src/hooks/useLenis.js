import { useEffect } from 'react';
import Lenis from 'lenis';

/**
 * useLenis — инициализирует Lenis плавный скролл,
 * идентично реализации на augen.pro (lenis-smooth классы на html).
 */
export function useLenis() {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,         // продолжительность инерции (как на augen.pro)
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // expo easing
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 2,
      infinite: false,
    });

    // RAF loop — обновляет Lenis каждый кадр
    let rafId;
    function raf(time) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    // Сохраняем экземпляр глобально, чтобы другие компоненты могли использовать
    window.__lenis = lenis;

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      window.__lenis = null;
    };
  }, []);
}
