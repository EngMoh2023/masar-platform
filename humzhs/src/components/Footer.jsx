import { forwardRef } from 'react';
import { useLang } from '../lib/i18n.jsx';
import Brand from './Brand.jsx';

export function Footer({ onOpenPrivacy }) {
  const { t } = useLang();
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <Brand />
        <span>© {new Date().getFullYear()} HUMZHS · humzhs.com</span>
        <div className="footer-links">
          <a href="#solutions">{t('الحلول', 'Solutions')}</a>
          <a href="#contact">{t('التواصل', 'Contact')}</a>
          <button type="button" onClick={onOpenPrivacy}>
            {t('إشعار الخصوصية', 'Privacy notice')}
          </button>
        </div>
      </div>
    </footer>
  );
}

export const PrivacyDialog = forwardRef(function PrivacyDialog(_props, ref) {
  const { t } = useLang();
  return (
    <dialog ref={ref} aria-labelledby="privacy-title">
      <h2 id="privacy-title">{t('إشعار الخصوصية الأولي', 'Preliminary privacy notice')}</h2>
      <p>
        {t(
          'يستخدم نموذج الطلب بيانات التواصل ووصف المشروع لغرض دراسة الطلب والرد عليه فقط، ولا تُستخدم لأغراض تسويقية دون موافقة منفصلة. تُحفظ الطلبات في مخزن خاص بالخادم لا يمكن للعموم الوصول إليه. لا ترسل بيانات حساسة.',
          'The inquiry form uses contact details and project requirements only to review and respond to your inquiry; they are not used for marketing without separate consent. Inquiries are stored in private server storage that is not publicly accessible. Do not submit sensitive data.'
        )}
      </p>
      <p>
        {t(
          'هذه نسخة أولية، وتُستكمل ببيانات المنشأة القانونية ووسائل التواصل ومدة الاحتفاظ بالبيانات وحقوق أصحابها وفق نظام حماية البيانات الشخصية قبل الإطلاق العام.',
          'This is a preliminary notice, to be completed with the legal entity details, contact channels, retention period and data subject rights under the Saudi Personal Data Protection Law before public launch.'
        )}
      </p>
      <form method="dialog">
        <button className="btn secondary" autoFocus>
          {t('إغلاق', 'Close')}
        </button>
      </form>
    </dialog>
  );
});
