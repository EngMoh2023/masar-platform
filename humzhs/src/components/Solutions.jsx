import { useRef } from 'react';
import { useLang } from '../lib/i18n.jsx';
import { services } from '../lib/content.js';

const FILTERS = [
  ['all', 'جميع الحلول', 'All solutions'],
  ['ai', 'الذكاء والأتمتة', 'AI & automation'],
  ['digital', 'الحلول الرقمية', 'Digital solutions'],
];

const DIVISIONS = [
  {
    group: 'ai', num: '01 / INTELLIGENCE', icon: '✳',
    ar: 'الذكاء الاصطناعي والأتمتة', en: 'AI & Automation',
    arText: 'حلول ذكية للمهام المتكررة وخدمة العملاء وتدفق المعلومات بين الأنظمة.',
    enText: 'Intelligent solutions for repetitive tasks, customer service and information flow between systems.',
    tags: ['AI Agents', 'n8n', 'API', 'Workflows'],
    linkAr: 'استكشف حلول الذكاء والأتمتة ←', linkEn: 'Explore AI & automation →',
  },
  {
    group: 'digital', num: '02 / DIGITAL', icon: '⌘',
    ar: 'حلول الأعمال الرقمية', en: 'Digital Solutions',
    arText: 'مواقع ومنصات وأنظمة أعمال رقمية تواكب احتياج منشأتك وتربط عملياتها.',
    enText: 'Websites, platforms and digital business systems tailored to your organization.',
    tags: ['Web', 'CRM', 'E-commerce', 'UI/UX'],
    linkAr: 'استكشف الحلول الرقمية ←', linkEn: 'Explore digital solutions →',
  },
];

export default function Solutions({ filter, onFilter, onPickService }) {
  const { t } = useLang();
  const servicesRef = useRef(null);
  const visible = services.filter((s) => filter === 'all' || s.group === filter);

  const jump = (group) => {
    onFilter(group);
    servicesRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="section" id="solutions">
      <div className="wrap">
        <div className="section-head">
          <p className="kicker">{t('مجالات عملنا / 01', 'OUR SOLUTIONS / 01')}</p>
          <h2>{t('قسمان. حلول متكاملة.', 'Two divisions. Connected solutions.')}</h2>
          <p>
            {t(
              'من أول استفسار للعميل إلى الأنظمة الداخلية، نحدد التقنية المناسبة ونخصصها وفق نطاق العمل.',
              'From customer inquiries to internal systems, we select and tailor technology to your project scope.'
            )}
          </p>
        </div>

        <div className="grid2">
          {DIVISIONS.map((d) => (
            <article key={d.group} className="panel division">
              <div className="num">{d.num}</div>
              <div className="icon" aria-hidden="true">{d.icon}</div>
              <h3>{t(d.ar, d.en)}</h3>
              <p>{t(d.arText, d.enText)}</p>
              <div className="tags">
                {d.tags.map((tag) => (
                  <span key={tag} className="tag">{tag}</span>
                ))}
              </div>
              <button type="button" className="textlink" onClick={() => jump(d.group)}>
                {t(d.linkAr, d.linkEn)}
              </button>
            </article>
          ))}
        </div>

        <div className="services" id="services" ref={servicesRef}>
          <h3>{t('الخدمات التي نقدمها', 'Our services')}</h3>
          <div className="filter" role="group" aria-label={t('تصفية الخدمات', 'Filter services')}>
            {FILTERS.map(([key, ar, en]) => (
              <button key={key} type="button" aria-pressed={filter === key} onClick={() => onFilter(key)}>
                {t(ar, en)}
              </button>
            ))}
          </div>
          <p className="sr-only" aria-live="polite">
            {t(`عدد الحلول المعروضة: ${visible.length}`, `${visible.length} solutions shown`)}
          </p>
          <div className="grid3" data-testid="service-grid">
            {visible.map((s) => (
              <article key={s.key} className="panel service">
                <div className="icon" aria-hidden="true">{s.icon}</div>
                <h3>{t(s.ar, s.en)}</h3>
                <p>{t(s.arText, s.enText)}</p>
                <button type="button" className="textlink" onClick={() => onPickService(s.key)}>
                  {t('ناقش هذا الحل ←', 'Discuss this solution →')}
                </button>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
