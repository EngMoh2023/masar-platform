import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LangContext, initialLang, saveLang } from './lib/i18n.jsx';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import Solutions from './components/Solutions.jsx';
import { Industries, Process } from './components/Industries.jsx';
import Demo from './components/Demo.jsx';
import ContactForm from './components/ContactForm.jsx';
import { Footer, PrivacyDialog } from './components/Footer.jsx';

const META = {
  ar: {
    title: 'همزة | حلول الأعمال الرقمية والذكاء الاصطناعي',
    description: 'همزة لحلول الأعمال الرقمية والذكاء الاصطناعي. أتمتة الأعمال، تطوير المواقع والأنظمة، وربط التطبيقات للمنشآت.',
  },
  en: {
    title: 'HUMZHS | Digital Business & AI Solutions',
    description: 'HUMZHS digital business and AI solutions: business automation, web and systems development, and application integration for organizations.',
  },
};

export default function App() {
  const [lang, setLang] = useState(initialLang);
  const [filter, setFilter] = useState('all');
  const [service, setService] = useState('');
  const privacyRef = useRef(null);

  const ctx = useMemo(() => ({ lang, t: (ar, en) => (lang === 'ar' ? ar : en) }), [lang]);

  useEffect(() => {
    const html = document.documentElement;
    html.lang = lang;
    html.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = META[lang].title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', META[lang].description);
  }, [lang]);

  const toggleLang = () => {
    const next = lang === 'ar' ? 'en' : 'ar';
    saveLang(next);
    setLang(next);
  };

  const pickService = useCallback((key) => {
    setService(key);
    const contact = document.getElementById('contact');
    contact?.scrollIntoView({ behavior: 'smooth' });
    document.getElementById('service-select')?.focus({ preventScroll: true });
  }, []);

  const openPrivacy = () => privacyRef.current?.showModal();

  return (
    <LangContext.Provider value={ctx}>
      <a className="skip" href="#main">
        {ctx.t('انتقل للمحتوى', 'Skip to content')}
      </a>
      <Header onToggleLang={toggleLang} />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Solutions filter={filter} onFilter={setFilter} onPickService={pickService} />
        <Industries />
        <Process />
        <Demo onSuggest={setService} />
        <ContactForm service={service} onServiceChange={setService} onOpenPrivacy={openPrivacy} />
      </main>
      <Footer onOpenPrivacy={openPrivacy} />
      <PrivacyDialog ref={privacyRef} />
    </LangContext.Provider>
  );
}
