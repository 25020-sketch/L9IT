import { supabase, isMockMode } from './supabase.js';
import { CATEGORIES, REPORT_TYPES } from './constants.js';
import { isUuid } from './validation.js';

// Public columns only — contact_phone is intentionally NOT listed (and not granted in the DB).
export const PUBLIC_COLUMNS =
  'id, title, description, category, location, report_type, image_url, whatsapp_consent, status, created_at';

const PAGE_SIZE = 60;

/** Strip characters that act as wildcards/operators in PostgREST ilike patterns. */
function toLikePattern(value) {
  const clean = value.replace(/[%_*\\,()]/g, ' ').trim();
  return clean ? `%${clean}%` : null;
}

function notConfiguredError() {
  return new Error('SUPABASE_NOT_CONFIGURED');
}

async function loadMock() {
  const { mockReports, filterMockReports } = await import('../data/mockReports.js');
  return { mockReports, filterMockReports };
}

/** Fetch active reports with optional filters: { query, location, type, category }. */
export async function fetchReports({ query = '', location = '', type = 'all', category = 'all' } = {}, signal) {
  if (import.meta.env.DEV && isMockMode) {
    const { mockReports, filterMockReports } = await loadMock();
    return filterMockReports(mockReports, { query, location, type, category });
  }
  if (!supabase) throw notConfiguredError();

  let req = supabase
    .from('reports')
    .select(PUBLIC_COLUMNS)
    .eq('status', 'active')
    .order('created_at', { ascending: false })
    .limit(PAGE_SIZE);

  if (REPORT_TYPES.includes(type)) req = req.eq('report_type', type);
  if (CATEGORIES.includes(category)) req = req.eq('category', category);
  const q = toLikePattern(query);
  if (q) req = req.ilike('title', q);
  const loc = toLikePattern(location);
  if (loc) req = req.ilike('location', loc);
  if (signal) req = req.abortSignal(signal);

  const { data, error } = await req;
  if (error) throw error;
  return data;
}

/**
 * Fetch one report's public fields. Returns null when it doesn't exist or isn't visible
 * (RLS hides resolved reports from the public, so "resolved" also surfaces as null).
 */
export async function fetchReportById(id, signal) {
  if (!isUuid(id)) return null;
  if (import.meta.env.DEV && isMockMode) {
    const { mockReports } = await loadMock();
    const found = mockReports.find((m) => m.id === id);
    if (!found) return null;
    const { contact_phone: _omit, ...publicFields } = found; // never expose phone
    return publicFields;
  }
  if (!supabase) throw notConfiguredError();

  let req = supabase.from('reports').select(PUBLIC_COLUMNS).eq('id', id);
  if (signal) req = req.abortSignal(signal);
  const { data, error } = await req.maybeSingle();
  if (error) throw error;
  return data;
}

/**
 * Secure contact retrieval: calls the SECURITY DEFINER RPC, which returns the phone
 * only when the report is active AND its owner consented. Call ONLY on explicit user action.
 */
export async function getReportContact(reportId) {
  if (import.meta.env.DEV && isMockMode) {
    const { mockReports } = await loadMock();
    const r = mockReports.find((m) => m.id === reportId);
    return r && r.status === 'active' && r.whatsapp_consent ? r.contact_phone : null;
  }
  if (!supabase) throw notConfiguredError();

  const { data, error } = await supabase.rpc('get_report_contact', { p_report_id: reportId });
  if (error) throw error;
  return data ?? null;
}

/**
 * Submit a new report (anonymous). The id is generated client-side so no RETURNING
 * (which would require SELECT on contact_phone) is needed.
 */
export async function createReport(input) {
  const id = crypto.randomUUID();
  const consent = Boolean(input.whatsapp_consent);
  const phone = input.contact_phone?.replace(/[^\d+]/g, '') || null;
  const row = {
    id,
    title: input.title.trim(),
    description: (input.description ?? '').trim(),
    category: input.category,
    location: input.location.trim(),
    report_type: input.report_type,
    image_url: input.image_url || null,
    whatsapp_consent: consent,
    contact_phone: consent ? phone : null,
  };

  if (import.meta.env.DEV && isMockMode) {
    const { mockReports } = await loadMock();
    await new Promise((r) => setTimeout(r, 400)); // simulate latency
    mockReports.unshift({ ...row, status: 'active', created_at: new Date().toISOString() });
    return id;
  }
  if (!supabase) throw notConfiguredError();

  // No .select(): insert uses return=minimal, so no SELECT on contact_phone is needed.
  const { error } = await supabase.from('reports').insert(row);
  if (error) throw error;
  return id;
}
