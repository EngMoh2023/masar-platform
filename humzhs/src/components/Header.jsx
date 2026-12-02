import { useState } from 'react';
import { useLang } from '../lib/i18n.jsx';
import Brand from './Brand.jsx';

const LINKS = [
  ['#solutions', 'الحلول', 'Solutions'],
  ['#industries', 'القطاعات', 'Industries'],
  ['#process', 'كيف نعمل', 'Our process'],
  ['#demo', 'جرّب الحل', 'Try demo'],
  ['#contact', 'تواصل معنا', 'Contact'],
];

export default function Header({ onToggleLang }) {
  const { t } = useLang();
  const [open, setOpen] = useState(false);

  return (
    <header className="header">
      <div className="wrap nav">
        <Brand />
        <nav className={`links${open ? ' open' : ''}`} id="nav" aria-label={t('التنقل الرئيسي', 'Main navigation')}>
          {LINKS.map(([href, ar, en]) => (
            <a key={href} href={href} onClick={() => setOpen(false)}>
              {t(ar, en)}
            </a>
          ))}
        </nav>
        <div className="nav-actions">
          <button
            className="btn plain"
            type="button"
            onClick={onToggleLang}
            aria-label={t('Switch to English', 'التبديل إلى العربية')}
            lang={t('en', 'ar')}
          >
            {t('EN', 'عربي')}
          </button>
          <button
            className="btn plain menu"
            type="button"
            aria-expanded={open}
            aria-controls="nav"
            aria-label={t('القائمة', 'Menu')}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? '✕' : '☰'}
          </button>
          <a className="btn primary" href="#contact">
            {t('ناقش مشروعك', 'Discuss your project')}
          </a>
        </div>
      </div>
    </header>
  );
}
