import test from 'node:test';
import assert from 'node:assert/strict';
import { validateLead } from '../src/lib/validateLead.js';
import { matchService, reply } from '../src/lib/assistant.js';

const good = {
  name: ' Sara ', company: 'Acme', email: 'sara@acme.sa', phone: '+966 50 000 0000',
  service: 'web', budget: '3000-7000', details: 'We need a new company website.', consent: true, language: 'en',
};

test('accepts and trims a valid lead', () => {
  const r = validateLead(good);
  assert.equal(r.ok, true);
  assert.equal(r.value.name, 'Sara');
  assert.equal(r.value.language, 'en');
});

test('rejects missing / bad fields with field codes', () => {
  const r = validateLead({ ...good, name: '', email: 'nope', service: 'x', details: 'short', consent: false });
  assert.equal(r.ok, false);
  assert.deepEqual(Object.keys(r.errors).sort(), ['consent', 'details', 'email', 'name', 'service']);
  assert.equal(r.errors.details, 'tooShort');
});

test('rejects honeypot, bad budget, bad phone and non-objects', () => {
  assert.equal(validateLead({ ...good, website: 'spam' }).ok, false);
  assert.equal(validateLead({ ...good, budget: '1m' }).ok, false);
  assert.equal(validateLead({ ...good, phone: 'call me' }).ok, false);
  assert.equal(validateLead([]).ok, false);
  assert.equal(validateLead(null).ok, false);
  assert.equal(validateLead({ ...good, name: 5 }).ok, false);
});

test('optional fields may be omitted', () => {
  const { phone, budget, language, ...rest } = good;
  const r = validateLead(rest);
  assert.equal(r.ok, true);
  assert.equal(r.value.phone, '');
  assert.equal(r.value.language, 'ar');
});

test('demo assistant maps messages to services', () => {
  assert.equal(matchService('أحتاج حجز مواعيد'), 'booking');
  assert.equal(matchService('I want an online store'), 'commerce');
  assert.equal(matchService('مرحبا'), null);
  const t = (ar, en) => en;
  assert.match(reply('need automation', null, t).text, /Business process automation/);
  assert.equal(reply('hello', null, t).key, null);
});
