-- L9IT — Lost & Found Mauritania
-- Reports table, constraints, indexes, RLS and secure contact retrieval.
--
-- Security model
--   * contact_phone is NEVER selectable by anon/authenticated: column-level
--     SELECT grants exclude it, so no SELECT policy can expose it.
--   * Public can read ACTIVE reports (RLS) through the granted columns only.
--   * Anonymous users can INSERT valid, active reports (RLS WITH CHECK + CHECK constraints).
--   * No UPDATE / DELETE for public roles.
--   * The phone is only returned by public.get_report_contact(), a SECURITY DEFINER
--     function that validates status = 'active' AND whatsapp_consent = true server-side.

create extension if not exists pg_trgm with schema extensions;

-- ---------------------------------------------------------------------------
-- Table
-- ---------------------------------------------------------------------------
create table public.reports (
  id               uuid primary key default gen_random_uuid(),
  title            text not null,
  description      text not null default '',
  category         text not null,
  location         text not null,
  report_type      text not null,
  image_url        text,
  whatsapp_consent boolean not null default false,
  contact_phone    text,
  status           text not null default 'active',
  created_at       timestamptz not null default now(),

  constraint reports_title_len        check (char_length(btrim(title)) between 3 and 120),
  constraint reports_description_len  check (char_length(description) <= 2000),
  constraint reports_location_len     check (char_length(btrim(location)) between 2 and 120),
  constraint reports_category_valid   check (category in
    ('phone','documents','wallet','keys','bag','electronics','jewelry','other')),
  constraint reports_type_valid       check (report_type in ('lost','found')),
  constraint reports_status_valid     check (status in ('active','resolved')),
  constraint reports_image_url_https  check (image_url is null or image_url ~ '^https://'),
  -- digits with optional leading +, 8–15 digits (Mauritanian local numbers are 8 digits)
  constraint reports_phone_format     check (contact_phone is null or contact_phone ~ '^\+?[0-9]{8,15}$'),
  -- consent requires a phone number
  constraint reports_consent_needs_phone check (not whatsapp_consent or contact_phone is not null)
);

comment on column public.reports.contact_phone is
  'Private. Not selectable by public roles; read only via get_report_contact() when whatsapp_consent = true.';

-- ---------------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------------
create index reports_active_created_idx on public.reports (created_at desc) where status = 'active';
create index reports_type_idx           on public.reports (report_type);
create index reports_category_idx       on public.reports (category);
create index reports_title_trgm_idx     on public.reports using gin (title extensions.gin_trgm_ops);
create index reports_location_trgm_idx  on public.reports using gin (location extensions.gin_trgm_ops);

-- ---------------------------------------------------------------------------
-- Privileges (column-level) — contact_phone is excluded from SELECT
-- ---------------------------------------------------------------------------
revoke all on table public.reports from anon, authenticated;

grant select (id, title, description, category, location, report_type,
              image_url, whatsapp_consent, status, created_at)
  on table public.reports to anon, authenticated;

-- id is insertable so the client can know the new row's id without RETURNING
-- (RETURNING would require SELECT on every returned column).
grant insert (id, title, description, category, location, report_type,
              image_url, whatsapp_consent, contact_phone)
  on table public.reports to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.reports enable row level security;

create policy "Public can read active reports"
  on public.reports for select
  to anon, authenticated
  using (status = 'active');

create policy "Anyone can submit a valid active report"
  on public.reports for insert
  to anon, authenticated
  with check (
    status = 'active'
    and (not whatsapp_consent or contact_phone is not null)
  );

-- No UPDATE / DELETE policies: public roles cannot modify or remove reports.

-- ---------------------------------------------------------------------------
-- Secure contact retrieval
-- ---------------------------------------------------------------------------
create or replace function public.get_report_contact(p_report_id uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select r.contact_phone
  from public.reports r
  where r.id = p_report_id
    and r.status = 'active'
    and r.whatsapp_consent = true
    and r.contact_phone is not null;
$$;

comment on function public.get_report_contact(uuid) is
  'Returns the contact phone of an active report ONLY if its owner gave WhatsApp consent; otherwise NULL.';

revoke all on function public.get_report_contact(uuid) from public;
grant execute on function public.get_report_contact(uuid) to anon, authenticated;
