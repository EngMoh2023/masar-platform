import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, readFile, mkdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createApp } from '../server.mjs';

let server, base, dir;
const lead = {
  name: 'Ali', company: 'Co', email: 'ali@co.sa', service: 'agent',
  details: 'Need a WhatsApp customer service agent', consent: true,
};
const post = (body, headers = {}) =>
  fetch(base + '/api/leads', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });

before(async () => {
  dir = await mkdtemp(path.join(tmpdir(), 'humzhs-'));
  await mkdir(path.join(dir, 'dist', 'assets'), { recursive: true });
  await writeFile(path.join(dir, 'dist', 'index.html'), '<!doctype html><title>t</title>');
  await writeFile(path.join(dir, 'dist', 'assets', 'a.js'), 'console.log(1)');
  await writeFile(path.join(dir, 'secret.txt'), 'nope');
  server = createApp({ distDir: path.join(dir, 'dist'), dataDir: path.join(dir, 'data'), rateMax: 6 });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => {
  server.close();
  await rm(dir, { recursive: true, force: true });
});

test('serves index, assets and health with security headers', async () => {
  const r = await fetch(base + '/');
  assert.equal(r.status, 200);
  assert.match(r.headers.get('content-type'), /text\/html/);
  assert.match(r.headers.get('content-security-policy'), /frame-ancestors 'none'/);
  const a = await fetch(base + '/assets/a.js');
  assert.match(a.headers.get('cache-control'), /immutable/);
  assert.deepEqual(await (await fetch(base + '/health')).json(), { ok: true });
});

test('blocks path traversal and unknown files', async () => {
  for (const p of ['/../secret.txt', '/%2e%2e/secret.txt', '/nope.js']) {
    const r = await fetch(base + p);
    assert.equal(r.status, 404, p);
  }
});

test('stores a valid lead and returns its id', async () => {
  const r = await post(lead);
  assert.equal(r.status, 201);
  const { id } = await r.json();
  assert.match(id, /^[0-9a-f-]{36}$/);
  const saved = (await readFile(path.join(dir, 'data', 'leads.jsonl'), 'utf8')).trim().split('\n').map(JSON.parse);
  assert.equal(saved.at(-1).id, id);
  assert.equal(saved.at(-1).email, 'ali@co.sa');
});

test('rejects invalid input, wrong content type, foreign origin and GET', async () => {
  assert.equal((await post({ ...lead, consent: false })).status, 400);
  assert.equal((await post('{bad json')).status, 400);
  assert.equal((await post(lead, { 'Content-Type': 'text/plain' })).status, 415);
  assert.equal((await post(lead, { Origin: 'https://evil.example' })).status, 403);
  assert.equal((await post('x'.repeat(20000))).status, 413);
  assert.equal((await fetch(base + '/api/leads')).status, 405);
});

test('rate limits a client', async () => {
  let last;
  for (let i = 0; i < 8; i++) last = await post(lead);
  assert.equal(last.status, 429);
});
