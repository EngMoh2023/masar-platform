import { useLang } from '../lib/i18n.jsx';
import { industries, steps } from '../lib/content.js';

export function Industries() {
  const { t } = useLang();
  return (
    <section className="section alt" id="industries">
      <div className="wrap">
        <div className="section-head">
          <p className="kicker">{t('القطاعات / 02', 'INDUSTRIES / 02')}</p>
          <h2>{t('حلول تبدأ من تحديات قطاعك.', 'Solutions built around your industry.')}</h2>
          <p>
            {t(
              'أمثلة على الاستخدامات التي يمكن تنفيذها، وليست مشاريع عملاء سابقة.',
              'Illustrative use cases, not claims of previous client projects.'
            )}
          </p>
        </div>
        <div className="grid3">
          {industries.map((x) => (
            <article key={x.num} className="panel industry">
              <b className="num">{x.num}</b>
              <h3>{t(x.ar, x.en)}</h3>
              <p>{t(x.arText, x.enText)}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Process() {
  const { t } = useLang();
  return (
    <section className="section" id="process">
      <div className="wrap">
        <div className="section-head">
          <p className="kicker">{t('منهجية العمل / 03', 'OUR PROCESS / 03')}</p>
          <h2>{t('من المشكلة إلى الحل.', 'From challenge to solution.')}</h2>
          <p>
            {t(
              'خطوات واضحة من فهم الاحتياج إلى التسليم والدعم المتفق عليه.',
              'A clear process from discovery to delivery and agreed support.'
            )}
          </p>
        </div>
        <ol className="steps">
          {steps.map((s) => (
            <li key={s.num} className="step">
              <b className="num">{s.num}</b>
              <h3>{t(s.ar, s.en)}</h3>
              <p>{t(s.arText, s.enText)}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
