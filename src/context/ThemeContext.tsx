import React, { createContext, useContext, useEffect, useState } from 'react';
import { QuranFont, ThemeMode } from '../types';

interface ThemeContextValue {
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  glassMenus: boolean;
  setGlassMenus: (enabled: boolean) => void;
  quranFont: QuranFont;
  setQuranFont: (font: QuranFont) => void;
  fontSize: number;
  setFontSize: (size: number) => void;
  isGlassTheme: boolean;
  isDarkSurface: boolean;
}

const VALID_THEMES: ThemeMode[] = ['parchment', 'dark', 'white', 'glass'];
const VALID_FONTS: QuranFont[] = ['amiri-quran', 'noto-naskh', 'tajawal'];

const ThemeContext = createContext<ThemeContextValue | null>(null);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [themeMode, setThemeModeState] = useState<ThemeMode>(() => {
    if (typeof window === 'undefined') return 'parchment';
    const saved = localStorage.getItem('alnoor_theme_mode') as ThemeMode;
    return saved && VALID_THEMES.includes(saved) ? saved : 'parchment';
  });

  const [glassMenus, setGlassMenusState] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    const saved = localStorage.getItem('alnoor_glass_menus');
    return saved !== null ? saved === 'true' : true;
  });

  const [quranFont, setQuranFontState] = useState<QuranFont>(() => {
    if (typeof window === 'undefined') return 'amiri-quran';
    const saved = localStorage.getItem('alnoor_quran_font') as QuranFont;
    return saved && VALID_FONTS.includes(saved) ? saved : 'amiri-quran';
  });

  const [fontSize, setFontSizeState] = useState<number>(() => {
    if (typeof window === 'undefined') return 24;
    const saved = localStorage.getItem('alnoor_font_size');
    const parsed = saved ? parseInt(saved, 10) : 24;
    return !isNaN(parsed) && parsed >= 16 && parsed <= 38 ? parsed : 24;
  });

  const setThemeMode = (mode: ThemeMode) => {
    setThemeModeState(mode);
    localStorage.setItem('alnoor_theme_mode', mode);
  };

  const setGlassMenus = (enabled: boolean) => {
    setGlassMenusState(enabled);
    localStorage.setItem('alnoor_glass_menus', String(enabled));
  };

  const setQuranFont = (font: QuranFont) => {
    setQuranFontState(font);
    localStorage.setItem('alnoor_quran_font', font);
  };

  const setFontSize = (size: number) => {
    const clamped = Math.min(38, Math.max(16, size));
    setFontSizeState(clamped);
    localStorage.setItem('alnoor_font_size', clamped.toString());
  };

  const isGlassTheme = themeMode === 'glass';
  const isDarkSurface = themeMode === 'dark' || themeMode === 'glass';

  // Synchronize <html> classes and meta theme-color for native iOS/Android bar integration
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('theme-parchment', 'theme-dark', 'theme-white', 'theme-glass', 'dark', 'ios-glass-menus');

    root.classList.add(`theme-${themeMode}`);
    if (themeMode === 'dark' || themeMode === 'glass') {
      root.classList.add('dark');
    }
    if (glassMenus || themeMode === 'glass') {
      root.classList.add('ios-glass-menus');
    }

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      const colorMap: Record<ThemeMode, string> = {
        parchment: '#FAF7F2',
        white: '#FFFFFF',
        dark: '#121214',
        glass: '#08121E',
      };
      metaTheme.setAttribute('content', colorMap[themeMode]);
    }
  }, [themeMode, glassMenus]);

  return (
    <ThemeContext.Provider
      value={{
        themeMode,
        setThemeMode,
        glassMenus,
        setGlassMenus,
        quranFont,
        setQuranFont,
        fontSize,
        setFontSize,
        isGlassTheme,
        isDarkSurface,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used inside a ThemeProvider');
  }
  return ctx;
}
