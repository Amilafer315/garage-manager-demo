import { createContext, useContext, useState, type ReactNode } from 'react';
import { t, type Lang } from '../i18n/translations';

interface LangCtx {
  lang: Lang;
  toggle: () => void;
  T: typeof t['en'] | typeof t['si'];
}

const LanguageContext = createContext<LangCtx>({
  lang: 'en',
  toggle: () => {},
  T: t.en as typeof t['en'] | typeof t['si'],
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>('si');
  const toggle = () => setLang(l => l === 'en' ? 'si' : 'en');
  return (
    <LanguageContext.Provider value={{ lang, toggle, T: t[lang] }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLang = () => useContext(LanguageContext);
