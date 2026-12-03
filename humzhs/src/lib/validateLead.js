// Shared lead validation, used by the browser form and the Node server so the
// rules cannot drift apart.
import { SERVICE_KEYS, BUDGET_KEYS } from './content.js';

export const LIMITS = {
  name: [1, 100],
  company: [1, 150],
  email: [3, 150],
  phone: [0, 30],
  details: [10, 2000],
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+()\d\s-]*$/;

function str(v) {
  return typeof v === 'string' ? v.trim() : null;
}

/**
 * Validate and normalize a lead.
 * @returns {{ ok: boolean, errors: Record<string,string>, value: object|null }}
 */
export function validateLead(input) {
  const errors = {};
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { ok: false, errors: { form: 'invalid' }, value: null };
  }

  const v = {};
  for (const [field, [min, max]] of Object.entries(LIMITS)) {
    const raw = input[field] ?? '';
    const s = str(raw);
    if (s === null) errors[field] = 'invalid';
    else if (s.length < min) errors[field] = min === 1 ? 'required' : 'tooShort';
    else if (s.length > max) errors[field] = 'tooLong';
    v[field] = s ?? '';
  }

  if (!errors.email && !EMAIL_RE.test(v.email)) errors.email = 'invalid';
  if (!errors.phone && !PHONE_RE.test(v.phone)) errors.phone = 'invalid';

  v.service = input.service;
  if (!SERVICE_KEYS.includes(v.service)) errors.service = 'required';

  v.budget = input.budget ?? '';
  if (!BUDGET_KEYS.includes(v.budget)) errors.budget = 'invalid';

  if (input.consent !== true) errors.consent = 'required';
  v.consent = true;

  v.language = input.language === 'en' ? 'en' : 'ar';

  // Honeypot: real users never fill this hidden field.
  if (input.website) errors.form = 'invalid';

  const ok = Object.keys(errors).length === 0;
  return { ok, errors, value: ok ? v : null };
}
