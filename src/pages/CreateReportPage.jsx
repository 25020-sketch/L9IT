import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext.jsx';
import { createReport } from '../lib/reportsApi.js';
import { CATEGORIES, REPORT_TYPES } from '../lib/constants.js';
import { EMPTY_REPORT_FORM, LIMITS, validateReport } from '../lib/validation.js';
import { cn } from '../lib/utils.js';
import Container from '../components/ui/Container.jsx';
import Button from '../components/ui/Button.jsx';
import { FormField, Input, Select, Textarea } from '../components/ui/Field.jsx';
import { ArrowIcon, PinIcon, ShieldIcon, WhatsAppIcon } from '../components/ui/Icons.jsx';

const FIELD_ORDER = ['report_type', 'title', 'description', 'category', 'location', 'contact_phone'];

export default function CreateReportPage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [values, setValues] = useState(EMPTY_REPORT_FORM);
  const [touched, setTouched] = useState({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [status, setStatus] = useState('idle'); // idle | submitting | error

  const { errors, data } = useMemo(() => validateReport(values), [values]);
  const showError = (field) => (submitAttempted || touched[field]) && errors[field];
  const errorText = (field) => (showError(field) ? t.errors[errors[field]] : null);

  const setField = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setValues((v) => ({ ...v, [field]: value }));
    if (status === 'error') setStatus('idle');
  };
  const blur = (field) => () => setTouched((tch) => ({ ...tch, [field]: true }));

  const fieldProps = (field) => ({
    id: field,
    name: field,
    value: values[field],
    onChange: setField(field),
    onBlur: blur(field),
    invalid: Boolean(showError(field)),
    'aria-describedby': showError(field) ? `${field}-error` : undefined,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitAttempted(true);
    const firstInvalid = FIELD_ORDER.find((f) => errors[f]);
    if (firstInvalid) {
      document.getElementById(firstInvalid === 'report_type' ? 'report_type-lost' : firstInvalid)?.focus();
      return;
    }
    setStatus('submitting');
    try {
      const id = await createReport(data);
      // Homepage remounts and refetches; it shows the confirmation banner from route state.
      navigate('/', { state: { createdId: id } });
    } catch (err) {
      console.error('[L9IT] createReport failed', err);
      setStatus('error');
    }
  };

  const submitting = status === 'submitting';
  const hasVisibleErrors = submitAttempted && Object.keys(errors).length > 0;

  return (
    <Container className="max-w-3xl py-8 sm:py-12">
      <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-600 hover:text-brand-600">
        <ArrowIcon size={16} className="rotate-180 rtl:rotate-0" />
        {t.details.back}
      </Link>

      <header className="mt-5">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{t.form.title}</h1>
        <p className="mt-2 text-navy-500">{t.form.subtitle}</p>
      </header>

      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-6">
        <section className="space-y-5 rounded-2xl border border-navy-100 bg-white p-5 shadow-card sm:p-7">
          {/* Report type */}
          <fieldset>
            <legend className="mb-2 text-sm font-semibold text-navy-800">{t.form.typeLabel}</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {REPORT_TYPES.map((type) => {
                const active = values.report_type === type;
                return (
                  <label
                    key={type}
                    className={cn(
                      'flex cursor-pointer items-center gap-3 rounded-xl border-2 p-4 transition',
                      active
                        ? type === 'lost'
                          ? 'border-lost bg-lost-soft'
                          : 'border-brand-500 bg-found-soft'
                        : showError('report_type')
                          ? 'border-lost/40 bg-white'
                          : 'border-navy-100 bg-white hover:border-navy-200'
                    )}
                  >
                    <input
                      type="radio"
                      id={`report_type-${type}`}
                      name="report_type"
                      value={type}
                      checked={active}
                      onChange={setField('report_type')}
                      className="size-4 accent-navy-900"
                    />
                    <span className={cn('size-2.5 rounded-full', type === 'lost' ? 'bg-lost' : 'bg-found')} />
                    <span className="font-semibold">{type === 'lost' ? t.form.typeLost : t.form.typeFound}</span>
                  </label>
                );
              })}
            </div>
            {showError('report_type') && (
              <p role="alert" className="mt-1.5 text-xs font-medium text-lost">
                {errorText('report_type')}
              </p>
            )}
          </fieldset>

          <FormField
            id="title"
            label={t.form.titleLabel}
            error={errorText('title')}
            aside={t.form.chars(values.title.trim().length, LIMITS.titleMax)}
          >
            <Input {...fieldProps('title')} placeholder={t.form.titlePlaceholder} maxLength={LIMITS.titleMax} autoComplete="off" />
          </FormField>

          <FormField
            id="description"
            label={t.form.descriptionLabel}
            error={errorText('description')}
            aside={t.form.chars(values.description.trim().length, LIMITS.descriptionMax)}
          >
            <Textarea {...fieldProps('description')} placeholder={t.form.descriptionPlaceholder} maxLength={LIMITS.descriptionMax} />
          </FormField>

          <div className="grid gap-5 sm:grid-cols-2">
            <FormField id="category" label={t.form.categoryLabel} error={errorText('category')}>
              <Select {...fieldProps('category')}>
                <option value="" disabled>
                  {t.form.categoryPlaceholder}
                </option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {t.categories[c]}
                  </option>
                ))}
              </Select>
            </FormField>

            <FormField id="location" label={t.form.locationLabel} error={errorText('location')}>
              <Input {...fieldProps('location')} icon={PinIcon} placeholder={t.form.locationPlaceholder} maxLength={LIMITS.locationMax} />
            </FormField>
          </div>
        </section>

        {/* Contact & consent */}
        <section className="space-y-5 rounded-2xl border border-navy-100 bg-white p-5 shadow-card sm:p-7">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <WhatsAppIcon size={20} className="text-[#25D366]" />
            {t.form.contactSection}
          </h2>

          <FormField
            id="contact_phone"
            label={t.form.phoneLabel}
            optional={values.whatsapp_consent ? null : t.form.optional}
            hint={t.form.phoneHint}
            error={errorText('contact_phone')}
          >
            <Input
              {...fieldProps('contact_phone')}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              dir="ltr"
              className="rtl:[&_input]:text-end"
              placeholder={t.form.phonePlaceholder}
              maxLength={20}
            />
          </FormField>

          <label
            htmlFor="whatsapp_consent"
            className={cn(
              'flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition',
              values.whatsapp_consent ? 'border-brand-400 bg-brand-50' : 'border-navy-100 bg-navy-50/50'
            )}
          >
            <input
              type="checkbox"
              id="whatsapp_consent"
              name="whatsapp_consent"
              checked={values.whatsapp_consent}
              onChange={setField('whatsapp_consent')}
              className="mt-0.5 size-5 shrink-0 accent-brand-600"
            />
            <span className="space-y-1">
              <span className="block text-sm font-semibold text-navy-900">{t.form.consentLabel}</span>
              <span className="flex items-start gap-1.5 text-xs text-navy-500">
                <ShieldIcon size={14} className="mt-px shrink-0 text-brand-500" />
                {t.form.consentHint}
              </span>
            </span>
          </label>

          {!values.whatsapp_consent && values.contact_phone.trim() && (
            <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800 ring-1 ring-amber-200">
              {t.form.noConsentNote}
            </p>
          )}
        </section>

        {(status === 'error' || hasVisibleErrors) && (
          <div role="alert" className="rounded-xl bg-lost-soft px-4 py-3 text-sm font-medium text-lost ring-1 ring-lost/20">
            {status === 'error' ? t.form.submitError : t.form.fixErrors}
          </div>
        )}

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button as={Link} to="/" variant="outline" size="lg">
            {t.form.cancel}
          </Button>
          <Button type="submit" variant="accent" size="lg" disabled={submitting} aria-busy={submitting}>
            {submitting && <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
            {submitting ? t.form.submitting : t.form.submit}
          </Button>
        </div>
      </form>
    </Container>
  );
}
