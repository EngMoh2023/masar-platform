// Prints stored leads. Usage:
//   npm run leads            -> readable table
//   npm run leads -- --csv   -> CSV (e.g. npm run leads -- --csv > leads.csv)
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = path.join(process.env.DATA_DIR || path.join(root, 'data'), 'leads.jsonl');

let text = '';
try {
  text = await readFile(file, 'utf8');
} catch {
  console.error(`No leads yet (${file} not found).`);
  process.exit(0);
}
const leads = text.split('\n').filter(Boolean).map((l) => JSON.parse(l));
const cols = ['createdAt', 'id', 'name', 'company', 'email', 'phone', 'service', 'budget', 'language', 'details'];

if (process.argv.includes('--csv')) {
  const esc = (v) => {
    let s = String(v ?? '');
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; // avoid spreadsheet formula injection
    return `"${s.replace(/"/g, '""')}"`;
  };
  process.stdout.write('﻿' + cols.join(',') + '\n');
  for (const l of leads) process.stdout.write(cols.map((c) => esc(l[c])).join(',') + '\n');
} else {
  for (const l of leads) {
    console.log(`— ${l.createdAt}  #${l.id}`);
    console.log(`  ${l.name} · ${l.company} · ${l.email}${l.phone ? ' · ' + l.phone : ''}`);
    console.log(`  service: ${l.service}  budget: ${l.budget || '-'}  lang: ${l.language}`);
    console.log(`  ${l.details.replace(/\s+/g, ' ')}`);
  }
  console.log(`\n${leads.length} lead(s).`);
}
