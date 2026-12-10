import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { LANGUAGES, translations } from '../i18n/translations.js';

const STORAGE_KEY = 'l9it.lang';
const LanguageContext = createContext(null);

function getInitialLang() {
  const saved = typeof localStorage !== 'undefined' && localStorage.getItem(STORAGE_KEY);
  return saved && LANGUAGES[saved] ? saved : 'fr';
}

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(getInitialLang);
  const { dir } = LANGUAGES[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    localStorage.setItem(STORAGE_KEY, lang);
  }, [lang, dir]);

  const toggleLang = useCallback(() => setLang((l) => (l === 'fr' ? 'ar' : 'fr')), []);

  const value = useMemo(
    () => ({ lang, dir, isRTL: dir === 'rtl', t: translations[lang], setLang, toggleLang }),
    [lang, dir, toggleLang]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used inside LanguageProvider');
  return ctx;
}
