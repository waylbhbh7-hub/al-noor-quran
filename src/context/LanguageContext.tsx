import React, { createContext, useContext, useEffect, useState } from 'react';
import { AppLanguage } from '../types';
import { TRANSLATIONS, TranslationDictionary } from '../utils/translations';

interface LanguageContextValue {
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  t: TranslationDictionary;
  dir: 'rtl' | 'ltr';
  isRTL: boolean;
}

const VALID_LANGUAGES: AppLanguage[] = ['ar', 'en', 'fr', 'ur'];

const LanguageContext = createContext<LanguageContextValue | null>(null);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<AppLanguage>(() => {
    if (typeof window === 'undefined') return 'ar';
    const saved = localStorage.getItem('alnoor_app_language') as AppLanguage;
    return saved && VALID_LANGUAGES.includes(saved) ? saved : 'ar';
  });

  const setLanguage = (lang: AppLanguage) => {
    if (!VALID_LANGUAGES.includes(lang)) return;
    setLanguageState(lang);
    localStorage.setItem('alnoor_app_language', lang);
  };

  const dir: 'rtl' | 'ltr' = language === 'en' || language === 'fr' ? 'ltr' : 'rtl';
  const isRTL = dir === 'rtl';
  const t = TRANSLATIONS[language] || TRANSLATIONS.ar;

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('lang', language);
    root.setAttribute('dir', dir);
  }, [language, dir]);

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t,
        dir,
        isRTL,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used inside a LanguageProvider');
  }
  return ctx;
}
