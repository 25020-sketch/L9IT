// DEVELOPMENT-ONLY fallback data, used only when Supabase env vars are missing
// and the app runs in `vite dev`. Never bundled as live data in production.
// Shape mirrors public.reports. Phone numbers are fictitious placeholders.
import { normalize } from '../lib/utils.js';

const r = (id, report_type, title, description, category, location, created_at, whatsapp_consent) => ({
  id,
  report_type,
  title,
  description,
  category,
  location,
  created_at,
  image_url: null,
  whatsapp_consent,
  contact_phone: whatsapp_consent ? '00000000' : null,
  status: 'active',
});

export const mockReports = [
  r('00000000-0000-4000-8000-000000000001', 'lost', 'iPhone 13 noir', 'Perdu près du marché Capitale, coque bleue avec une carte à l’intérieur.', 'phone', 'Nouakchott — Tevragh Zeina', '2026-12-08T10:00:00Z', true),
  r('00000000-0000-4000-8000-000000000002', 'found', 'بطاقة تعريف وطنية', 'وُجدت بطاقة تعريف قرب محطة الحافلات في لكصر.', 'documents', 'نواكشوط — لكصر', '2026-12-09T09:00:00Z', false),
  r('00000000-0000-4000-8000-000000000003', 'lost', 'Trousseau de clés (3 clés)', 'Porte-clés en cuir marron, perdu sur la plage des pêcheurs.', 'keys', 'Nouakchott — Plage des pêcheurs', '2026-12-06T16:00:00Z', true),
  r('00000000-0000-4000-8000-000000000004', 'found', 'Sac à dos gris', 'Sac trouvé dans un taxi, contient des cahiers scolaires.', 'bag', 'Nouadhibou — Centre', '2026-12-05T12:00:00Z', true),
  r('00000000-0000-4000-8000-000000000005', 'lost', 'محفظة جلدية سوداء', 'فيها رخصة سياقة وبعض النقود، ضاعت في سوق كيفة.', 'wallet', 'كيفة — السوق المركزي', '2026-12-04T08:00:00Z', true),
  r('00000000-0000-4000-8000-000000000006', 'found', 'Ordinateur portable HP', 'Trouvé à l’Université de Nouakchott, salle B12.', 'electronics', 'Nouakchott — Université', '2026-12-03T14:00:00Z', false),
  r('00000000-0000-4000-8000-000000000007', 'lost', 'Bague en or', 'Bague de mariage perdue lors d’une cérémonie à Rosso.', 'jewelry', 'Rosso', '2026-12-01T19:00:00Z', true),
  r('00000000-0000-4000-8000-000000000008', 'found', 'جواز سفر', 'وُجد جواز سفر موريتاني قرب مطار أم التونسي.', 'documents', 'نواكشوط — المطار', '2026-11-29T11:00:00Z', false),
  { ...r('00000000-0000-4000-8000-000000000009', 'lost', 'Montre Casio', 'Retrouvée par son propriétaire.', 'other', 'Atar', '2026-11-20T10:00:00Z', false), status: 'resolved' },
];

/** Mirrors the Supabase query semantics (title + location search, type, category). */
export function filterMockReports(reports, { query = '', location = '', type = 'all', category = 'all' }) {
  const q = normalize(query);
  const loc = normalize(location);
  return reports
    .filter((x) => x.status === 'active')
    .filter((x) => type === 'all' || x.report_type === type)
    .filter((x) => category === 'all' || x.category === category)
    .filter((x) => !q || normalize(x.title).includes(q))
    .filter((x) => !loc || normalize(x.location).includes(loc))
    .map(({ contact_phone, ...publicFields }) => publicFields); // never leak phone in list data
}
