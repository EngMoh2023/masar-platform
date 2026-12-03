// Sends a validated lead to the configured backend.
// - Default: POST /api/leads on the bundled Node server (server.mjs).
// - If VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set at build time, the
//   lead is inserted into the Supabase `leads` table instead (see supabase/leads.sql).

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const backend = SUPABASE_URL && SUPABASE_KEY ? 'supabase' : 'api';

export async function submitLead(lead) {
  if (backend === 'supabase') {
    const { createClient } = await import('@supabase/supabase-js');
    const client = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } });
    const id = crypto.randomUUID();
    // Anonymous visitors may insert but never read, so we create the id here
    // instead of asking the database to return the row.
    const { error } = await client.from('leads').insert({
      id,
      name: lead.name,
      company: lead.company,
      email: lead.email,
      phone: lead.phone,
      service: lead.service,
      budget: lead.budget,
      details: lead.details,
      consent: true,
      language: lead.language,
    });
    if (error) throw new Error('not saved');
    return id;
  }

  const res = await fetch('/api/leads', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(lead),
  });
  let data = null;
  try {
    data = await res.json();
  } catch {
    /* non-JSON response: treated as failure below */
  }
  if (!res.ok || !data?.id) {
    const err = new Error('not saved');
    err.status = res.status;
    throw err;
  }
  return data.id;
}
