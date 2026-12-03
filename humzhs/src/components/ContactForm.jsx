import { useState } from 'react';
import { useLang } from '../lib/i18n.jsx';
import { services, budgets } from '../lib/content.js';
import { validateLead, LIMITS } from '../lib/validateLead.js';
import { submitLead } from '../lib/submitLead.js';

const EMPTY = { name: '', company: '', email: '', phone: '', budget: '', details: '', consent: false, website: '' };

const ERR = {
  required: ['هذا الحقل مطلوب.', 'This field is required.'],
  tooShort: ['الرجاء كتابة 10 أحرف على الأقل.', 'Please write at least 10 characters.'],
  tooLong: ['النص أطول من المسموح.', 'This text is too long.'],
  invalid: ['القيمة غير صحيحة.', 'Please enter a valid value.'],
};
const EMAIL_ERR = ['أدخل بريدًا إلكترونيًا صحيحًا.', 'Enter a valid email address.'];
const CONSENT_ERR = ['يلزم الموافقة لإرسال الطلب.', 'Consent is required to submit.'];

export default function ContactForm({ service, onServiceChange, onOpenPrivacy }) {
  const { lang, t } = useLang();
  const [fields, setFields] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [state, setState] = useState({ kind: 'idle', ref: null });
  const [copied, setCopied] = useState(null);

  const set = (name) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFields((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors(({ [name]: _, ...rest }) => rest);
  };

  const payload = () => ({ ...fields, service, language: lang });

  const errorText = (name) => {
    const code = errors[name];
    if (!code) return null;
    if (name === 'email' && code === 'invalid') return t(...EMAIL_ERR);
    if (name === 'consent') return t(...CONSENT_ERR);
    return t(...(ERR[code] ?? ERR.invalid));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setCopied(null);
    const { ok, errors: errs, value } = validateLead(payload());
    if (!ok) {
      setErrors(errs);
      setState({ kind: 'invalid', ref: null });
      const first = Object.keys(errs).find((k) => k !== 'form');
      if (first) e.currentTarget.querySelector(`[name="${first}"]`)?.focus();
      return;
    }
    setErrors({});
    setState({ kind: 'sending', ref: null });
    try {
      const ref = await submitLead({ ...value, website: fields.website });
      setState({ kind: 'success', ref });
      setFields(EMPTY);
      onServiceChange('');
    } catch (err) {
      setState({ kind: err.status === 429 ? 'rate' : 'error', ref: null });
    }
  };

  const copyRequest = async () => {
    const d = payload();
    const svc = services.find((s) => s.key === d.service);
    const lines = [
      `${t('الاسم', 'Name')}: ${d.name}`,
      `${t('المنشأة', 'Company')}: ${d.company}`,
      `${t('البريد', 'Email')}: ${d.email}`,
      `${t('الهاتف', 'Phone')}: ${d.phone}`,
      `${t('الحل', 'Solution')}: ${svc ? t(svc.ar, svc.en) : d.service}`,
      `${t('الميزانية', 'Budget')}: ${d.budget}`,
      `${t('الوصف', 'Details')}: ${d.details}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(lines);
      setCopied({ ok: true });
    } catch {
      setCopied({ ok: false, text: lines });
    }
  };

  const field = (name, labelAr, labelEn, props = {}) => {
    const err = errorText(name);
    return (
      <label className={`field${props.full ? ' full' : ''}`}>
        <span>{t(labelAr, labelEn)}</span>
        <input
          name={name}
          value={fields[name]}
          onChange={set(name)}
          maxLength={LIMITS[name]?.[1]}
          aria-invalid={err ? true : undefined}
          aria-describedby={err ? `${name}-err` : undefined}
          {...props.input}
        />
        {err && <small className="field-error" id={`${name}-err`}>{err}</small>}
      </label>
    );
  };

  const sending = state.kind === 'sending';
  const failed = state.kind === 'error' || state.kind === 'rate';

  return (
    <section className="section" id="contact">
      <div className="wrap contact-grid">
        <div>
          <p className="kicker">{t('ابدأ مشروعك / 05', 'START YOUR PROJECT / 05')}</p>
          <h2 className="h2-lg">{t('ما التحدي الذي تواجهه أعمالك؟', 'What challenge is your business facing?')}</h2>
          <p className="lead">
            {t(
              'أخبرنا عن احتياجك، لنحدد الحل ونطاق التنفيذ والتكلفة المناسبة قبل البدء.',
              'Tell us what you need so we can define the solution, scope and cost before starting.'
            )}
          </p>
          <p className="note">
            {t(
              'الأسعار تعتمد على نطاق المشروع والتكاملات والتراخيص. لا توجد رسوم تلقائية عند تعبئة الطلب.',
              'Pricing depends on scope, integrations and licenses. Submitting an inquiry does not incur a charge.'
            )}
          </p>
        </div>

        <form className="panel form-grid" onSubmit={onSubmit} noValidate aria-busy={sending}>
          {field('name', 'الاسم', 'Name', { input: { required: true, autoComplete: 'name' } })}
          {field('company', 'اسم المنشأة', 'Company name', { input: { required: true, autoComplete: 'organization' } })}
          {field('email', 'البريد الإلكتروني', 'Email', {
            input: { type: 'email', required: true, autoComplete: 'email', dir: 'ltr', inputMode: 'email' },
          })}
          {field('phone', 'رقم التواصل (اختياري)', 'Phone (optional)', {
            input: { type: 'tel', autoComplete: 'tel', dir: 'ltr', inputMode: 'tel' },
          })}

          <label className="field full">
            <span>{t('الحل المطلوب', 'Required solution')}</span>
            <select
              name="service"
              id="service-select"
              required
              value={service}
              onChange={(e) => {
                onServiceChange(e.target.value);
                if (errors.service) setErrors(({ service: _, ...rest }) => rest);
              }}
              aria-invalid={errors.service ? true : undefined}
              aria-describedby={errors.service ? 'service-err' : undefined}
            >
              <option value="">{t('اختر الحل', 'Select a solution')}</option>
              {services.map((s) => (
                <option key={s.key} value={s.key}>{t(s.ar, s.en)}</option>
              ))}
              <option value="other">{t('حل آخر / غير متأكد', 'Other / not sure')}</option>
            </select>
            {errors.service && <small className="field-error" id="service-err">{t('اختر الحل المطلوب.', 'Please select a solution.')}</small>}
          </label>

          <label className="field full">
            <span>{t('الميزانية التقريبية (اختياري)', 'Estimated budget (optional)')}</span>
            <select name="budget" value={fields.budget} onChange={set('budget')}>
              <option value="">{t('لم تحدد بعد', 'Not decided')}</option>
              {budgets.map((b) => (
                <option key={b.key} value={b.key}>{t(b.ar, b.en)}</option>
              ))}
            </select>
          </label>

          <label className="field full">
            <span>{t('صف احتياجك', 'Describe your requirements')}</span>
            <textarea
              name="details"
              required
              minLength={10}
              maxLength={LIMITS.details[1]}
              value={fields.details}
              onChange={set('details')}
              aria-invalid={errors.details ? true : undefined}
              aria-describedby={errors.details ? 'details-err' : 'details-count'}
            />
            {errors.details ? (
              <small className="field-error" id="details-err">{errorText('details')}</small>
            ) : (
              <small className="counter" id="details-count">{fields.details.length} / {LIMITS.details[1]}</small>
            )}
          </label>

          <label className="honeypot" aria-hidden="true">
            Website
            <input name="website" tabIndex={-1} autoComplete="off" value={fields.website} onChange={set('website')} />
          </label>

          <div className="full">
            <label className="check">
              <input
                type="checkbox"
                name="consent"
                checked={fields.consent}
                onChange={set('consent')}
                aria-invalid={errors.consent ? true : undefined}
                aria-describedby={errors.consent ? 'consent-err' : undefined}
              />
              <span>
                {t('أوافق على استخدام بياناتي للرد على هذا الطلب فقط وفق ', 'I agree to the use of my data to respond to this inquiry as described in the ')}
                <button type="button" className="inline-link" onClick={onOpenPrivacy}>
                  {t('إشعار الخصوصية', 'privacy notice')}
                </button>
                .
              </span>
            </label>
            {errors.consent && <small className="field-error" id="consent-err">{errorText('consent')}</small>}
          </div>

          <button className="btn primary full" type="submit" disabled={sending}>
            {sending ? t('جارٍ الإرسال…', 'Submitting…') : t('إرسال طلب المشروع', 'Submit project inquiry')}
          </button>

          <div className="full" role="status" aria-live="polite">
            {state.kind === 'success' && (
              <p className="status success">
                {t('تم تسجيل طلبك. سنتواصل معك قريبًا. الرقم المرجعي: ', 'Your inquiry was saved. We will be in touch soon. Reference: ')}
                <code dir="ltr">{state.ref}</code>
              </p>
            )}
            {state.kind === 'invalid' && (
              <p className="status error">{t('يرجى تصحيح الحقول المحددة.', 'Please correct the highlighted fields.')}</p>
            )}
            {state.kind === 'rate' && (
              <p className="status error">
                {t('تم استلام طلبات كثيرة من جهازك. حاول لاحقًا. لم يُرسل الطلب.', 'Too many requests from your device. Please try later. The inquiry was not sent.')}
              </p>
            )}
            {state.kind === 'error' && (
              <p className="status error">
                {t(
                  'لم يتم إرسال الطلب. خدمة الاستقبال غير متاحة حاليًا. يمكنك نسخ الطلب وإرساله يدويًا.',
                  'Inquiry not sent. The receiving service is unavailable. You can copy the inquiry and send it manually.'
                )}
              </p>
            )}
            {copied?.ok && <p className="status">{t('تم نسخ الطلب فقط، ولم يُرسل.', 'Inquiry copied only, not sent.')}</p>}
            {copied && !copied.ok && (
              <>
                <p className="status">{t('انسخ النص يدويًا. لم يُرسل الطلب.', 'Copy the text manually. The inquiry was not sent.')}</p>
                <textarea readOnly value={copied.text} onFocus={(e) => e.target.select()} aria-label={t('نص الطلب', 'Inquiry text')} />
              </>
            )}
          </div>

          {failed && (
            <button type="button" className="btn plain full" onClick={copyRequest}>
              {t('نسخ الطلب لإرساله يدويًا', 'Copy inquiry to send manually')}
            </button>
          )}
        </form>
      </div>
    </section>
  );
}
