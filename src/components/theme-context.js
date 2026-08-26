import { createContext } from 'react';

const THEME_META = { dark: '#231F1C', light: '#FAF6ED', night: '#141220' };

export const ThemeContext = createContext(null);
export { THEME_META };
