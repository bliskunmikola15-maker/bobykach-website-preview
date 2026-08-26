export const IS_MOBILE =
  typeof window !== 'undefined' &&
  (window.matchMedia('(max-width: 768px)').matches ||
    window.matchMedia('(pointer: coarse)').matches);
