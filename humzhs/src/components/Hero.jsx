import { useLang } from '../lib/i18n.jsx';

export default function Hero() {
  const { t } = useLang();
  return (
    <section className="hero" id="home">
      <div className="wrap hero-grid">
        <div>
          <p className="eyebrow">{t('حلول الأعمال الرقمية والذكاء الاصطناعي', 'DIGITAL BUSINESS & AI SOLUTIONS')}</p>
          <h1>
            <span>{t('تقنية تعمل', 'Technology that works')}</span>
            <br />
            <span className="ink">{t('من أجل أعمالك.', 'for your business.')}</span>
          </h1>
          <p className="lead">
            {t(
              'نساعد المنشآت على رقمنة أعمالها، وربط أنظمتها، وأتمتة عملياتها باستخدام حلول عملية مصممة لاحتياجاتها.',
              'We help businesses digitize operations, connect systems and automate workflows with practical solutions tailored to their needs.'
            )}
          </p>
          <div className="actions">
            <a className="btn primary" href="#contact">
              {t('ناقش مشروعك معنا ←', 'Discuss your project →')}
            </a>
            <a className="btn secondary" href="#solutions">
              {t('استكشف الحلول', 'Explore solutions')}
            </a>
          </div>
          <ul className="micro">
            <li>{t('حلول حسب الاحتياج', 'Tailored solutions')}</li>
            <li>{t('تكامل الأنظمة', 'System integration')}</li>
            <li>{t('دعم حسب الاتفاق', 'Agreed support')}</li>
          </ul>
        </div>
        <ArchitectureVisual label={t('رسم توضيحي لربط أنظمة الأعمال الرقمية', 'Illustration of connected digital business systems')} />
      </div>
    </section>
  );
}

function ArchitectureVisual({ label }) {
  return (
    <figure className="visual" aria-label={label}>
      <div className="visual-top">
        <span>HUMZHS / SOLUTION ARCHITECTURE</span>
        <span className="dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      </div>
      <svg viewBox="0 0 480 350" role="img" aria-label={label}>
        <defs>
          <radialGradient id="glow">
            <stop stopColor="#316af5" stopOpacity=".38" />
            <stop offset="1" stopColor="#316af5" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="core">
            <stop stopColor="#214c94" />
            <stop offset="1" stopColor="#142c50" />
          </linearGradient>
        </defs>
        <circle cx="240" cy="175" r="155" fill="url(#glow)" />
        <g stroke="#395b83" fill="none" strokeDasharray="4 6">
          <circle className="orbit" cx="240" cy="175" r="105" />
          <circle cx="240" cy="175" r="145" />
          <path d="M240 175 L95 72 M240 175 L385 72 M240 175 L95 278 M240 175 L385 278" />
        </g>
        <g fill="#132740" stroke="#3d638d">
          <rect x="18" y="40" width="154" height="64" rx="12" />
          <rect x="308" y="40" width="154" height="64" rx="12" />
          <rect x="18" y="246" width="154" height="64" rx="12" />
          <rect x="308" y="246" width="154" height="64" rx="12" />
        </g>
        <g fill="#83e4f5">
          <circle cx="37" cy="58" r="4" />
          <circle cx="327" cy="58" r="4" />
          <circle cx="37" cy="264" r="4" />
          <circle cx="327" cy="264" r="4" />
        </g>
        <g fill="#e6f1ff" fontFamily="Arial" fontSize="14" fontWeight="bold" textAnchor="middle">
          <text x="95" y="73">AI AGENTS</text>
          <text x="385" y="73">WORKFLOWS</text>
          <text x="95" y="279">WEB &amp; CRM</text>
          <text x="385" y="279">INTEGRATIONS</text>
        </g>
        <g fill="#9cb4d1" fontFamily="Arial" fontSize="10" textAnchor="middle">
          <text x="95" y="90">Intelligent assistance</text>
          <text x="385" y="90">Business automation</text>
          <text x="95" y="296">Digital solutions</text>
          <text x="385" y="296">Connected systems</text>
        </g>
        <rect x="165" y="132" width="150" height="86" rx="18" fill="url(#core)" stroke="#7bdcf5" strokeWidth="1.5" />
        <text x="240" y="170" fontFamily="Arial" fontSize="24" fontWeight="bold" textAnchor="middle" fill="white">
          HUMZHS
        </text>
        <text x="240" y="192" fontFamily="Arial" fontSize="11" textAnchor="middle" fill="#83e4f5" letterSpacing="2">
          SOLUTION CORE
        </text>
      </svg>
      <figcaption className="visual-foot">
        <span>01 / AI &amp; AUTOMATION</span>
        <b>02 / DIGITAL SOLUTIONS</b>
      </figcaption>
    </figure>
  );
}
