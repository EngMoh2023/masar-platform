import { useEffect, useRef, useState } from 'react';
import { useLang } from '../lib/i18n.jsx';
import { quickQuestions } from '../lib/content.js';
import { reply } from '../lib/assistant.js';

export default function Demo({ onSuggest }) {
  const { lang, t } = useLang();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const logRef = useRef(null);

  // Restart the conversation in the current language.
  useEffect(() => {
    setMessages([
      {
        role: 'bot',
        text: t(
          'مرحبًا! أنا نموذج توضيحي لمساعد همزة. ما الحل الذي تبحث عنه؟',
          'Hello! I am a demo HUMZHS assistant. What solution are you looking for?'
        ),
      },
    ]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);

  const send = (text, key) => {
    const msg = text.trim();
    if (!msg) return;
    const r = reply(msg, key, t);
    setMessages((m) => [...m, { role: 'user', text: msg }, { role: 'bot', text: r.text }]);
    if (r.key) onSuggest(r.key);
  };

  return (
    <section className="section alt" id="demo">
      <div className="wrap demo-layout">
        <div>
          <p className="kicker">{t('تجربة تفاعلية / 04', 'INTERACTIVE DEMO / 04')}</p>
          <h2 className="h2-lg">{t('تعرّف على مساعد همزة.', 'Meet the HUMZHS assistant.')}</h2>
          <p className="lead">
            {t(
              'جرّب سيناريو بسيطًا لاستقبال الاستفسارات وتوجيه العميل إلى الحل المناسب.',
              'Try a simple scenario for receiving inquiries and guiding customers to the right solution.'
            )}
          </p>
          <p className="note">
            {t(
              'هذه محاكاة محلية بقواعد ثابتة، وليست خدمة ذكاء اصطناعي متصلة. لا تدخل بيانات شخصية أو سرية.',
              'This is a local rule-based simulation, not a connected AI service. Do not enter personal or confidential data.'
            )}
          </p>
          <a href="#contact" className="btn secondary">
            {t('اطلب مساعدًا لنشاطك', 'Request an assistant for your business')}
          </a>
        </div>

        <div className="chat">
          <div className="chat-head">
            <span className="icon" aria-hidden="true">✳</span>
            <div>
              <strong>HUMZHS Assistant</strong>
              <small>{t('محاكاة توضيحية', 'Illustrative simulation')}</small>
            </div>
          </div>
          <div className="chat-log" role="log" aria-live="polite" ref={logRef} tabIndex={0}
            aria-label={t('محادثة المساعد', 'Assistant conversation')}>
            {messages.map((m, i) => (
              <div key={i} className={`bubble ${m.role}`}>
                {m.text}
              </div>
            ))}
          </div>
          <div className="chat-options">
            {quickQuestions.map((q) => (
              <button key={q.key} type="button" onClick={() => send(t(q.ar, q.en), q.key)}>
                {t(q.ar, q.en)}
              </button>
            ))}
          </div>
          <form
            className="chat-form"
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
              setInput('');
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={250}
              aria-label={t('رسالتك', 'Your message')}
              placeholder={t('اكتب استفسارك...', 'Type your inquiry...')}
              autoComplete="off"
            />
            <button className="btn primary" type="submit">
              {t('إرسال', 'Send')}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
