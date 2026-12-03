# HUMZHS | همزة — Digital Business & AI Solutions

موقع تجاري عربي/إنجليزي لاستقبال طلبات مشاريع B2B، مبني بـ React + Vite مع خادم Node.js يحفظ الطلبات.
Bilingual (Arabic RTL / English LTR) business website built with React + Vite and a dependency-free Node.js lead server.

> `original/` contains the uploaded single-file version this site was rebuilt from (kept for reference).

## التشغيل السريع / Quick start

Requires Node.js 20+.

```sh
cd humzhs
npm install
npm run build      # builds the site into dist/
npm start          # serves the site + lead API on http://localhost:3000
```

Development with hot reload (Vite on http://localhost:5173, API on :3000):

```sh
npm run dev
```

## ماذا يتضمن / What's included

| Feature | Notes |
|---|---|
| عربي/English toggle | Remembers choice; `?lang=en` link for English; updates `lang`, `dir`, title and description. |
| Two divisions + filterable services | “Discuss this solution” preselects the service in the form. |
| Industries, process | Industries are labelled as illustrative examples, not client work. |
| Demo assistant | Declared rule-based simulation. Not connected to any AI service. |
| Project inquiry form | Same validation in browser and server (`src/lib/validateLead.js`), honeypot, rate limit, origin check. Shows a reference number **only after** the lead is stored; clear error + “copy inquiry” fallback on failure. |
| Privacy notice | Preliminary — must be completed before launch (see checklist). |
| SEO / a11y | Meta + Open Graph, canonical, hreflang, `robots.txt`, `sitemap.xml`, skip link, keyboard focus styles, ARIA, reduced-motion support. |
| Security headers | Strict CSP (no inline scripts), `X-Frame-Options`, `nosniff`, etc. |
| Self-hosted font | IBM Plex Sans Arabic, bundled — no external requests. |

## استلام الطلبات / Receiving leads

**Default (Node server):** each lead is appended to `DATA_DIR/leads.jsonl` (private, never served).

```sh
npm run leads                 # readable list
npm run leads -- --csv > leads.csv   # Excel-ready CSV (UTF-8 BOM)
```

**Instant notification (optional):** set `LEAD_WEBHOOK_URL` to an n8n / Make / Zapier / Slack-workflow webhook. Each stored lead is POSTed as `{ "type": "lead.created", "lead": {...} }`. The lead is saved first; a webhook failure is logged and never loses the lead.

**Supabase instead (optional, for static hosting):** run `supabase/leads.sql` in your Supabase SQL editor, then build with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` set. Visitors can only insert; leads are readable only from the Supabase dashboard / service key. Note: with this mode there is no server-side rate limit — add Supabase rate limiting or CAPTCHA if you see spam.

## متغيرات البيئة / Environment variables

See `.env.example`. None of them are secrets except possibly the webhook URL — keep `.env` out of Git.

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `3000` | HTTP port |
| `DATA_DIR` | `./data` | Private, persistent folder for `leads.jsonl` |
| `PUBLIC_ORIGIN` | – | e.g. `https://humzhs.com`. Only this origin may submit the form. **Set in production.** |
| `TRUST_PROXY` | `0` | `1` when behind your own reverse proxy, so rate limiting uses the real client IP |
| `RATE_LIMIT_MAX` | `12` | Submissions per client per 15 min |
| `LEAD_WEBHOOK_URL` | – | Optional lead notification webhook |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | – | Optional, build-time: store leads in Supabase |

## النشر / Deployment

**Any Node host (Render, Railway, Fly.io, VPS):** build command `npm ci && npm run build`, start command `npm start`, attach a persistent disk and point `DATA_DIR` at it, set `PUBLIC_ORIGIN` and `TRUST_PROXY=1`. Health check: `GET /health`.

**Docker:**

```sh
docker build -t humzhs .
docker run -d -p 3000:3000 -v humzhs-data:/data \
  -e PUBLIC_ORIGIN=https://humzhs.com -e TRUST_PROXY=1 humzhs
```

Put HTTPS in front (Caddy, Nginx, or the host’s TLS).

**Vercel:** create a Vercel project from this repo with **Root Directory = `humzhs`**. `vercel.json` sets the Vite build, output `dist` and the security headers. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as environment variables (Production and Preview) and run `supabase/leads.sql` in that Supabase project. Leads then appear in Supabase → Table Editor → `leads`.

**Other static hosting (Netlify, Cloudflare Pages):** only with the Supabase option above. Output folder: `dist`. Without a backend the form clearly reports that it was not sent.

## الاختبارات / Tests

```sh
npm test                          # validation, assistant, server API & static serving (node:test)
npm run build && npm run test:e2e # browser test (needs Playwright + Chromium)
```

The browser test covers: Arabic default, language switch + persistence, service filtering, service preselection, demo assistant, field errors, network failure, successful save with reference, privacy dialog, mobile menu / no horizontal scroll, and zero console/CSP errors.

## قبل الإطلاق العام / Before public launch

1. Replace the temporary text logo (`src/components/Brand.jsx`, `public/favicon.svg`) with the official logo.
2. Add verified contact details and the legal entity name (none are invented here).
3. Confirm licensed activities before advertising services.
4. Complete the privacy notice (`src/components/Footer.jsx`) per the Saudi PDPL: entity, contact, retention period, data-subject rights.
5. HTTPS, backups of `DATA_DIR`, and a retention/deletion policy for leads.
6. Do not add testimonials, clients or result numbers that are not documented.
7. To make the assistant real: add a server-side AI endpoint with an approved knowledge base, usage limits and human hand-off. Never put API keys in the frontend.

## هيكل المشروع / Structure

```
humzhs/
  index.html            SEO meta, root element
  server.mjs            production server (static + /api/leads + /health)
  src/
    App.jsx             page layout, language state
    components/         Header, Hero, Solutions, Industries/Process, Demo, ContactForm, Footer/PrivacyDialog
    lib/content.js      all bilingual content (services, industries, steps, budgets)
    lib/validateLead.js shared validation (browser + server)
    lib/submitLead.js   API or Supabase submission
    lib/assistant.js    demo assistant rules
    styles.css
  public/               favicon, robots.txt, sitemap.xml
  scripts/              dev runner, lead export
  supabase/leads.sql    optional Supabase table + RLS
  test/                 unit/API tests and browser test
  original/             the uploaded source, unchanged
```
