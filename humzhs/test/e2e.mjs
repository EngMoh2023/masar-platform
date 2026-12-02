// Browser test against the built site. Run: npm run build && npm run test:e2e
// Requires Playwright with Chromium available (npm i -D playwright && npx playwright install chromium).
import { createRequire } from 'node:module';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createApp } from '../server.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const dataDir = await mkdtemp(path.join(tmpdir(), 'humzhs-e2e-'));
const server = createApp({ dataDir });
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}/`;
const shots = process.env.SHOTS_DIR;

const browser = await chromium.launch();
const errors = [];
const step = async (name, fn) => {
  try {
    await fn();
    console.log('ok   ', name);
  } catch (e) {
    console.log('FAIL ', name, '\n     ', e.message.split('\n')[0]);
    process.exitCode = 1;
  }
};

try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(base);

  await step('renders Arabic RTL by default', async () => {
    assert.equal(await page.getAttribute('html', 'dir'), 'rtl');
    await page.getByRole('heading', { level: 1 }).waitFor();
    assert.match(await page.textContent('h1'), /تقنية تعمل/);
  });
  if (shots) await page.screenshot({ path: path.join(shots, 'desktop-ar.png'), fullPage: true });

  await step('switches to English and back, persisting choice', async () => {
    await page.getByRole('button', { name: 'Switch to English' }).click();
    assert.equal(await page.getAttribute('html', 'dir'), 'ltr');
    assert.match(await page.title(), /HUMZHS \| Digital Business/);
    await page.reload();
    assert.equal(await page.getAttribute('html', 'lang'), 'en');
  });

  await step('filters services', async () => {
    const cards = page.locator('[data-testid=service-grid] article');
    assert.equal(await cards.count(), 10);
    await page.getByRole('button', { name: 'AI & automation', exact: true }).click();
    assert.equal(await cards.count(), 5);
    await page.getByRole('button', { name: 'Digital solutions', exact: true }).click();
    assert.equal(await cards.count(), 5);
    await page.getByRole('button', { name: 'All solutions' }).click();
    assert.equal(await cards.count(), 10);
  });

  await step('"Discuss this solution" preselects the service in the form', async () => {
    await page.locator('[data-testid=service-grid] article').nth(6).getByRole('button').click();
    assert.equal(await page.inputValue('#service-select'), 'commerce');
  });

  await step('demo assistant suggests a service', async () => {
    await page.getByLabel('Your message').fill('we need appointment booking');
    await page.getByRole('button', { name: 'Send', exact: true }).click();
    await page.getByText('Suggested solution: Smart booking').waitFor();
    assert.equal(await page.inputValue('#service-select'), 'booking');
  });

  await step('shows field errors on empty submit', async () => {
    await page.getByRole('button', { name: 'Submit project inquiry' }).click();
    await page.getByText('Please correct the highlighted fields.').waitFor();
    assert.equal(await page.getAttribute('input[name=name]', 'aria-invalid'), 'true');
  });

  const fill = async () => {
    await page.fill('input[name=name]', 'Test User');
    await page.fill('input[name=company]', 'Test Co');
    await page.fill('input[name=email]', 'test@example.com');
    await page.selectOption('#service-select', 'crm');
    await page.fill('textarea[name=details]', 'We need a CRM for our sales team.');
    await page.check('input[name=consent]');
  };

  await step('network failure shows clear error and copy option', async () => {
    await fill();
    await page.route('**/api/leads', (r) => r.abort());
    await page.getByRole('button', { name: 'Submit project inquiry' }).click();
    await page.getByText('Inquiry not sent.').waitFor();
    await page.getByRole('button', { name: 'Copy inquiry to send manually' }).waitFor();
    await page.unroute('**/api/leads');
  });

  await step('successful submit shows reference id and resets form', async () => {
    await page.getByRole('button', { name: 'Submit project inquiry' }).click();
    const ref = await page.locator('.status.success code').textContent({ timeout: 5000 });
    assert.match(ref, /^[0-9a-f-]{36}$/);
    assert.equal(await page.inputValue('input[name=name]'), '');
  });

  await step('privacy dialog opens and closes', async () => {
    await page.getByRole('button', { name: 'Privacy notice', exact: true }).click();
    await page.getByRole('dialog').waitFor();
    await page.getByRole('button', { name: 'Close' }).click();
    assert.equal(await page.locator('dialog[open]').count(), 0);
  });

  const mobile = await browser.newPage({ viewport: { width: 375, height: 800 } });
  mobile.on('pageerror', (e) => errors.push(e.message));
  await mobile.goto(base);
  await step('mobile: no horizontal scroll and working menu', async () => {
    const overflow = await mobile.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert.ok(overflow <= 0, `overflow ${overflow}px`);
    await mobile.getByRole('button', { name: 'القائمة' }).click();
    await mobile.getByRole('link', { name: 'القطاعات' }).click();
    assert.equal(await mobile.getAttribute('#nav', 'class'), 'links');
  });
  if (shots) await mobile.screenshot({ path: path.join(shots, 'mobile-ar.png'), fullPage: true });

  await step('no console errors (incl. CSP violations)', async () => {
    const real = errors.filter((e) => !/Failed to load resource|ERR_FAILED/.test(e));
    assert.deepEqual(real, [], real.join(' | '));
  });
} finally {
  await browser.close();
  server.close();
  await rm(dataDir, { recursive: true, force: true });
}
