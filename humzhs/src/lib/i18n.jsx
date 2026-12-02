import { createContext, useContext } from 'react';

export const LangContext = createContext({ lang: 'ar', t: (ar) => ar });

export function useLang() {
  return useContext(LangContext);
}

export function initialLang() {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get('lang');
    if (fromUrl === 'en' || fromUrl === 'ar') return fromUrl;
    return localStorage.getItem('humzhs-lang') === 'en' ? 'en' : 'ar';
  } catch {
    return 'ar';
  }
}

export function saveLang(lang) {
  try {
    localStorage.setItem('humzhs-lang', lang);
  } catch {
    /* storage may be blocked; language just won't persist */
  }
}
