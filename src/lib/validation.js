import { CATEGORIES, REPORT_TYPES } from './constants.js';

// Limits mirror the CHECK constraints in the reports migration.
export const LIMITS = {
  titleMin: 3,
  titleMax: 120,
  descriptionMin: 10,
  descriptionMax: 2000,
  locationMin: 2,
  locationMax: 120,
};

export const EMPTY_REPORT_FORM = {
  report_type: '',
  title: '',
  description: '',
  category: '',
  location: '',
  contact_phone: '',
  whatsapp_consent: false,
};

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (v) => typeof v === 'string' && UUID_RE.test(v);

/**
 * Normalises a Mauritanian mobile number to +222XXXXXXXX.
 * Accepts "22 33 44 55", "+222 22334455", "00222 22334455".
 * Mauritanian mobiles are 8 digits starting with 2, 3 or 4. Returns null if invalid.
 */
export function normalizeMrPhone(raw = '') {
  let digits = raw.replace(/[\s\-().]/g, '');
  if (!/^\+?\d+$/.test(digits)) return null;
  digits = digits.replace(/^\+/, '').replace(/^00/, '');
  if (digits.length === 11 && digits.startsWith('222')) digits = digits.slice(3);
  return /^[234]\d{7}$/.test(digits) ? `+222${digits}` : null;
}

/**
 * Validates the create-report form. Returns { errors, data }:
 * `errors` maps field → error key (translated in the UI); `data` is the cleaned payload.
 */
export function validateReport(values) {
  const errors = {};
  const title = (values.title ?? '').trim();
  const description = (values.description ?? '').trim();
  const location = (values.location ?? '').trim();
  const phoneRaw = (values.contact_phone ?? '').trim();
  const consent = values.whatsapp_consent === true;

  if (!REPORT_TYPES.includes(values.report_type)) errors.report_type = 'required';

  if (!title) errors.title = 'required';
  else if (title.length < LIMITS.titleMin) errors.title = 'tooShort';
  else if (title.length > LIMITS.titleMax) errors.title = 'tooLong';

  if (!description) errors.description = 'required';
  else if (description.length < LIMITS.descriptionMin) errors.description = 'tooShort';
  else if (description.length > LIMITS.descriptionMax) errors.description = 'tooLong';

  if (!CATEGORIES.includes(values.category)) errors.category = 'required';

  if (!location) errors.location = 'required';
  else if (location.length < LIMITS.locationMin) errors.location = 'tooShort';
  else if (location.length > LIMITS.locationMax) errors.location = 'tooLong';

  let phone = null;
  if (phoneRaw) {
    phone = normalizeMrPhone(phoneRaw);
    if (!phone) errors.contact_phone = 'invalidPhone';
  } else if (consent) {
    errors.contact_phone = 'phoneRequired';
  }

  return {
    errors,
    data: {
      report_type: values.report_type,
      title,
      description,
      category: values.category,
      location,
      whatsapp_consent: consent,
      // Phone is only stored when the owner explicitly consents.
      contact_phone: consent ? phone : null,
    },
  };
}
