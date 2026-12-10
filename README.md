# L9IT — Lost & Found Mauritania

Bilingual (Arabic / French, RTL / LTR) platform to publish and search lost and found objects in Mauritania.

**Stack:** React 19 + Vite + Tailwind CSS v4 · Supabase (PostgreSQL, RLS)

## Local setup

```bash
npm install
cp .env.example .env.local   # then fill in the two values
npm run dev
```

| Variable | Where to find it |
|---|---|
| `VITE_SUPABASE_URL` | Supabase → Connect / Project Settings → API |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase → Project Settings → API Keys → **Publishable** key (`sb_publishable_…`) |

Never use a secret / `service_role` key: every `VITE_*` value is embedded in the browser bundle.
Without these variables, `npm run dev` falls back to local mock data; production builds show a "not configured" state.

## Database

Run `supabase/migrations/20261210000000_create_reports.sql` once in the Supabase SQL Editor (or `supabase db push`).

Security model:
- `contact_phone` is never readable by public roles (column-level grants exclude it).
- Public can read **active** reports; anonymous users can insert valid reports; no public update/delete.
- The phone is returned only by `get_report_contact(uuid)` (SECURITY DEFINER), and only when the report is active **and** the owner consented to WhatsApp contact.

## Deployment

1. `npm run build` → static output in `dist/`.
2. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in the host's environment settings **before building** (Vite inlines them at build time).
3. SPA routing fallback (needed so `/reports/:id` works on reload) is included for:
   - **Vercel:** `vercel.json`
   - **Netlify / Cloudflare Pages:** `public/_redirects`

Build command: `npm run build` · Output directory: `dist` · Node 20+.
