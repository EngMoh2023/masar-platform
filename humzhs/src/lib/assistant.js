// Rule-based demo assistant. It is a declared simulation, not an AI service.
import { services } from './content.js';

const RULES = [
  [/واتساب|ذكاء|مساعد|موظف|\bai\b|agent|whatsapp|chatbot/, 'agent'],
  [/حجز|موعد|مواعيد|booking|appointment/, 'booking'],
  [/أتمت|اتمت|ربط|automation|workflow|integration|n8n/, 'workflow'],
  [/crm|عملاء|مبيعات|sales/, 'crm'],
  [/متجر|تجارة|store|shop|e-?commerce/, 'commerce'],
  [/موقع|منص|website|web|platform/, 'web'],
  [/تصميم|واجهة|ux|ui|design/, 'ux'],
];

export function matchService(message) {
  const m = message.toLowerCase();
  for (const [re, key] of RULES) if (re.test(m)) return key;
  return null;
}

export function reply(message, key, t) {
  const k = key ?? matchService(message);
  const s = services.find((x) => x.key === k);
  if (!s) {
    return {
      key: null,
      text: t(
        'يمكننا مناقشة احتياجك عبر نموذج طلب المشروع. هذه المحاكاة لا تحدد الأسعار أو تنفذ إجراءات فعلية.',
        'We can discuss your needs through the project inquiry form. This demo does not quote prices or perform real actions.'
      ),
    };
  }
  return {
    key: s.key,
    text: t(
      `الحل المقترح: ${s.ar}. ${s.arText} يمكنك تعبئة طلب المشروع لتحديد النطاق والتكلفة.`,
      `Suggested solution: ${s.en}. ${s.enText} Submit an inquiry to define scope and cost.`
    ),
  };
}
