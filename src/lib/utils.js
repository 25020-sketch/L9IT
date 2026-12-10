export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}

/** Case/diacritic-insensitive normalisation for search (works for Latin and Arabic). */
export function normalize(value = '') {
  return value
    .toString()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ًͯ-ٟ]/g, '')
    .trim();
}

export function formatDate(iso, lang) {
  const locale = lang === 'ar' ? 'ar-MR' : 'fr-FR';
  return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' }).format(
    new Date(iso)
  );
}

/**
 * Builds a wa.me link from a phone number obtained via the secure RPC.
 * Mauritanian numbers are 8 digits; the +222 country code is prepended when missing.
 */
export function buildWhatsAppLink(phone, message = '') {
  if (!phone) return null;
  let digits = phone.replace(/\D/g, '');
  if (digits.length === 8) digits = `222${digits}`;
  const text = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${digits}${text}`;
}
