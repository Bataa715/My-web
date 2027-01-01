'use client';

import {
  useEffect,
  useState,
  createContext,
  useContext,
  ReactNode,
} from 'react';
import i18n from '@/lib/i18n';
import { I18nextProvider } from 'react-i18next';

interface LanguageContextType {
  language: string;
  setLanguage: (lang: string) => void;
  languages: { code: string; name: string; flag: string }[];
}

const LanguageContext = createContext<LanguageContextType | undefined>(
  undefined
);

export const languages = [
  { code: 'mn', name: 'Монгол', flag: '🇲🇳' },
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'ja', name: '日本語', flag: '🇯🇵' },
];

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState('mn');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const raw = (localStorage.getItem('i18nextLng') || 'mn').slice(0, 2).toLowerCase();
    const savedLang = ['mn', 'en', 'ja'].includes(raw) ? raw : 'mn';
    setLanguageState(savedLang);
    if (i18n.isInitialized) {
      i18n.changeLanguage(savedLang);
    }
  }, []);

  const setLanguage = (lang: string) => {
    setLanguageState(lang);
    if (i18n.isInitialized) {
      i18n.changeLanguage(lang);
    }
    try {
      localStorage.setItem('i18nextLng', lang);
    } catch {
      /* storage unavailable — language still applies for this session */
    }
    // UiTranslator re-translates the whole page — no reload needed
    window.dispatchEvent(new Event('ui-language-change'));
  };

  if (!mounted) {
    return <>{children}</>;
  }

  return (
    <I18nextProvider i18n={i18n}>
      <LanguageContext.Provider value={{ language, setLanguage, languages }}>
        {children}
      </LanguageContext.Provider>
    </I18nextProvider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  // Before the provider mounts (first render) fall back to the default language.
  if (context === undefined) return { language: 'mn', setLanguage: () => {}, languages };
  return context;
}
