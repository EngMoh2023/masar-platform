// HUMZHS production server: serves the built site (dist/) and the lead API.
// No runtime dependencies beyond Node.js 20+.
import http from 'node:http';
import { readFile, mkdir, appendFile, stat } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { validateLead } from './src/lib/validateLead.js';

const root = path.dirname(fileURLToPath(import.meta.url));

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
};

function securityHeaders(res, connectExtra) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; " +
      `connect-src 'self'${connectExtra}; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'`
  );
}

function sendJson(res, code, body) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
}

async function readJson(req, maxBytes = 16_000) {
  let size = 0;
  const chunks = [];
  for await (const c of req) {
    size += c.length;
    if (size > maxBytes) {
      const e = new Error('too large');
      e.status = 413;
      throw e;
    }
    chunks.push(c);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

/** Simple fixed-window rate limiter per client key (per server process). */
function createLimiter({ max, windowMs }) {
  const hits = new Map();
  const timer = setInterval(() => {
    const now = Date.now();
    for (const [k, v] of hits) if (now - v.start > windowMs) hits.delete(k);
  }, windowMs);
  timer.unref();
  return (key) => {
    const now = Date.now();
    let v = hits.get(key);
    if (!v || now - v.start > windowMs) {
      v = { start: now, count: 0 };
      hits.set(key, v);
    }
    v.count++;
    return v.count <= max;
  };
}

export function createApp(options = {}) {
  const {
    distDir = path.join(root, 'dist'),
    dataDir = process.env.DATA_DIR || path.join(root, 'data'),
    publicOrigin = process.env.PUBLIC_ORIGIN || '',
    trustProxy = process.env.TRUST_PROXY === '1',
    webhookUrl = process.env.LEAD_WEBHOOK_URL || '',
    rateMax = Number(process.env.RATE_LIMIT_MAX || 12),
    rateWindowMs = 15 * 60 * 1000,
  } = options;

  const distRoot = path.resolve(distDir);
  const limit = createLimiter({ max: rateMax, windowMs: rateWindowMs });
  const supabaseOrigin = (() => {
    try {
      return process.env.VITE_SUPABASE_URL ? ' ' + new URL(process.env.VITE_SUPABASE_URL).origin : '';
    } catch {
      return '';
    }
  })();

  function clientKey(req) {
    if (trustProxy) {
      // The right-most entry is the one added by our own reverse proxy and cannot be spoofed by the client.
      const xff = String(req.headers['x-forwarded-for'] || '').split(',').map((s) => s.trim()).filter(Boolean);
      if (xff.length) return xff[xff.length - 1];
    }
    return req.socket.remoteAddress || 'unknown';
  }

  function originAllowed(req) {
    const origin = req.headers.origin;
    if (!origin) return true; // non-browser clients; still validated and rate-limited
    try {
      if (publicOrigin) return origin === publicOrigin;
      return new URL(origin).host === req.headers.host;
    } catch {
      return false;
    }
  }

  async function notify(record) {
    if (!webhookUrl) return;
    try {
      const r = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'lead.created', lead: record }),
        signal: AbortSignal.timeout(8000),
      });
      if (!r.ok) console.error('Lead webhook failed with status', r.status);
    } catch (e) {
      console.error('Lead webhook failed:', e.name);
    }
  }

  async function handleLead(req, res) {
    if (!limit(clientKey(req))) return sendJson(res, 429, { error: 'Too many requests' });
    if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '')) {
      return sendJson(res, 415, { error: 'JSON required' });
    }
    if (!originAllowed(req)) return sendJson(res, 403, { error: 'Origin rejected' });

    let input;
    try {
      input = await readJson(req);
    } catch (e) {
      return sendJson(res, e.status || 400, { error: 'Invalid request' });
    }

    const { ok, errors, value } = validateLead(input);
    if (!ok) return sendJson(res, 400, { error: 'Invalid fields', fields: Object.keys(errors) });

    const record = { id: randomUUID(), createdAt: new Date().toISOString(), ...value };
    await mkdir(dataDir, { recursive: true, mode: 0o700 });
    await appendFile(path.join(dataDir, 'leads.jsonl'), JSON.stringify(record) + '\n', { encoding: 'utf8', mode: 0o600 });
    // Only report success after the lead is stored; notification is best effort.
    notify(record);
    return sendJson(res, 201, { id: record.id });
  }

  async function serveStatic(req, res, pathname) {
    let rel;
    try {
      rel = decodeURIComponent(pathname);
    } catch {
      return sendJson(res, 400, { error: 'Bad path' });
    }
    if (rel.endsWith('/')) rel += 'index.html';
    const file = path.resolve(distRoot, '.' + rel);
    if (file !== distRoot && !file.startsWith(distRoot + path.sep)) return sendJson(res, 404, { error: 'Not found' });

    let info;
    try {
      info = await stat(file);
    } catch {
      info = null;
    }
    if (!info?.isFile()) {
      if (rel === '/index.html') {
        res.writeHead(503, { 'Content-Type': 'text/plain; charset=utf-8' });
        return res.end('Site not built. Run "npm run build" first.');
      }
      return sendJson(res, 404, { error: 'Not found' });
    }

    const ext = path.extname(file).toLowerCase();
    const immutable = rel.startsWith('/assets/');
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Content-Length': info.size,
      'Cache-Control': immutable ? 'public, max-age=31536000, immutable' : 'no-cache',
    });
    if (req.method === 'HEAD') return res.end();
    res.end(await readFile(file));
  }

  return http.createServer(async (req, res) => {
    securityHeaders(res, supabaseOrigin);
    try {
      const url = new URL(req.url, 'http://localhost');
      if (url.pathname === '/health' && req.method === 'GET') return sendJson(res, 200, { ok: true });
      if (url.pathname === '/api/leads') {
        if (req.method !== 'POST') {
          res.setHeader('Allow', 'POST');
          return sendJson(res, 405, { error: 'Method not allowed' });
        }
        return await handleLead(req, res);
      }
      if (req.method === 'GET' || req.method === 'HEAD') return await serveStatic(req, res, url.pathname);
      return sendJson(res, 404, { error: 'Not found' });
    } catch (e) {
      console.error('Request failed:', e.code || e.name);
      if (!res.headersSent) sendJson(res, 500, { error: 'Unable to process request' });
      else res.end();
    }
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 3000);
  const host = process.env.HOST || '0.0.0.0';
  createApp().listen(port, host, () => console.log(`HUMZHS listening on http://localhost:${port}`));
}
