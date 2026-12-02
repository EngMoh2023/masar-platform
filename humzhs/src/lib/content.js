// Site content in Arabic and English. Pure data so it can be imported by both
// the React app and the Node server (validation uses the service/budget keys).

export const services = [
  { key: 'agent', group: 'ai', icon: '✳', ar: 'موظف خدمة عملاء ذكي', en: 'AI customer service agent',
    arText: 'مساعد يجيب من معلومات معتمدة ويجمع الطلبات ويحوّل الحالات المعقدة للموظف المختص.',
    enText: 'An assistant that answers from approved information, captures inquiries and escalates complex cases.' },
  { key: 'workflow', group: 'ai', icon: '↯', ar: 'أتمتة العمليات', en: 'Business process automation',
    arText: 'رقمنة المهام المتكررة والموافقات والإشعارات والتقارير التشغيلية.',
    enText: 'Digitize repetitive tasks, approvals, notifications and operational reports.' },
  { key: 'booking', group: 'ai', icon: '▦', ar: 'الحجوزات الذكية', en: 'Smart booking',
    arText: 'تنظيم المواعيد والتذكيرات والتحقق من التوافر وفق النظام المستخدم.',
    enText: 'Manage appointments, reminders and availability through the selected system.' },
  { key: 'integration', group: 'ai', icon: '⤨', ar: 'ربط الأنظمة والتطبيقات', en: 'System integration',
    arText: 'ربط الأنظمة والمتاجر وCRM عبر واجهات التكامل المتاحة.',
    enText: 'Connect business systems, stores and CRM through available APIs.' },
  { key: 'knowledge', group: 'ai', icon: '▤', ar: 'المساعد الداخلي وقواعد المعرفة', en: 'Internal knowledge assistant',
    arText: 'تسهيل الوصول إلى المستندات والسياسات المعتمدة مع صلاحيات مناسبة.',
    enText: 'Access approved documents and policies with appropriate permissions.' },
  { key: 'web', group: 'digital', icon: '⌘', ar: 'تطوير المواقع والمنصات', en: 'Web & platform development',
    arText: 'مواقع تعريفية وبوابات عملاء وتجارب ويب حسب احتياج المنشأة.',
    enText: 'Corporate websites, customer portals and tailored web experiences.' },
  { key: 'commerce', group: 'digital', icon: '▣', ar: 'التجارة الإلكترونية', en: 'E-commerce solutions',
    arText: 'تطوير المتاجر وتخصيصها وربطها بخدمات الدفع والشحن المتاحة.',
    enText: 'Develop and customize stores and connect available payment and shipping services.' },
  { key: 'crm', group: 'digital', icon: '◎', ar: 'أنظمة إدارة العملاء CRM', en: 'CRM implementation',
    arText: 'تخصيص أنظمة إدارة العملاء ومراحل المبيعات والصلاحيات.',
    enText: 'Configure customer management systems, sales pipelines and permissions.' },
  { key: 'custom', group: 'digital', icon: '⌗', ar: 'حلول برمجية مخصصة', en: 'Custom software solutions',
    arText: 'أنظمة أعمال محدودة النطاق بعد دراسة المتطلبات والجدوى التقنية.',
    enText: 'Scoped business applications following requirements and technical assessment.' },
  { key: 'ux', group: 'digital', icon: '◈', ar: 'تصميم تجربة المستخدم', en: 'UI/UX design',
    arText: 'تصميم واجهات المنتجات الرقمية والنماذج الأولية قبل التطوير.',
    enText: 'Design digital product interfaces and prototypes before development.' },
];

export const SERVICE_KEYS = [...services.map((s) => s.key), 'other'];

export const budgets = [
  { key: 'under-3000', ar: 'أقل من 3,000 ريال', en: 'Under SAR 3,000' },
  { key: '3000-7000', ar: '3,000 – 7,000 ريال', en: 'SAR 3,000 – 7,000' },
  { key: '7000-15000', ar: '7,000 – 15,000 ريال', en: 'SAR 7,000 – 15,000' },
  { key: '15000-plus', ar: 'أكثر من 15,000 ريال', en: 'Over SAR 15,000' },
];

export const BUDGET_KEYS = ['', ...budgets.map((b) => b.key)];

export const industries = [
  { num: '01', ar: 'الصيانة والتشغيل', en: 'Maintenance & operations',
    arText: 'استقبال البلاغات وتوجيه المهام ومتابعة حالات الصيانة.', enText: 'Capture service tickets, assign tasks and track maintenance status.' },
  { num: '02', ar: 'العقار', en: 'Real estate',
    arText: 'تأهيل العملاء المحتملين وربطهم بمندوبي المبيعات.', enText: 'Qualify leads and connect them to sales teams.' },
  { num: '03', ar: 'التجارة الإلكترونية', en: 'E-commerce',
    arText: 'استفسارات المنتجات وتتبع الطلبات وربط الأنظمة.', enText: 'Product inquiries, order tracking and system integrations.' },
  { num: '04', ar: 'المقاولات', en: 'Contracting',
    arText: 'رقمنة تقارير المواقع وطلبات الموافقات.', enText: 'Digitize site reports and approval requests.' },
  { num: '05', ar: 'مراكز الخدمات', en: 'Service centers',
    arText: 'الحجوزات والتذكيرات وخدمة العملاء.', enText: 'Bookings, reminders and customer support.' },
  { num: '06', ar: 'المؤسسات التجارية', en: 'Trading businesses',
    arText: 'تنظيم المبيعات والعملاء وتدفق الطلبات.', enText: 'Organize sales, customer data and order workflows.' },
];

export const steps = [
  { num: '01', ar: 'نفهم الاحتياج', en: 'Discovery',
    arText: 'نناقش المشكلة والهدف والأنظمة الحالية.', enText: 'Discuss the challenge, objectives and existing systems.' },
  { num: '02', ar: 'نصمم الحل', en: 'Solution design',
    arText: 'نحدد نطاق العمل والتكلفة والتقنيات المناسبة.', enText: 'Define scope, cost and suitable technologies.' },
  { num: '03', ar: 'ننفذ ونختبر', en: 'Build & test',
    arText: 'نطور الحل ونختبره وفق معايير قبول متفق عليها.', enText: 'Build and test against agreed acceptance criteria.' },
  { num: '04', ar: 'نسلم وندعم', en: 'Delivery & support',
    arText: 'نسلم الحل والتوثيق ونقدم الدعم حسب العقد.', enText: 'Deliver the solution, documentation and contracted support.' },
];

export const quickQuestions = [
  { ar: 'أحتاج موظفًا ذكيًا', en: 'I need an AI assistant', key: 'agent' },
  { ar: 'أحتاج أتمتة', en: 'I need automation', key: 'workflow' },
  { ar: 'أحتاج موقعًا', en: 'I need a website', key: 'web' },
];
