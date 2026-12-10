import { Link, useParams } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useReport } from '../hooks/useReport.js';
import { CATEGORY_ICONS } from '../lib/constants.js';
import { cn, formatDate } from '../lib/utils.js';
import Container from '../components/ui/Container.jsx';
import Button from '../components/ui/Button.jsx';
import { ArrowIcon, CalendarIcon, PinIcon, SearchIcon, ShieldIcon, XIcon } from '../components/ui/Icons.jsx';
import TypeBadge from '../components/reports/TypeBadge.jsx';
import WhatsAppButton from '../components/reports/WhatsAppButton.jsx';

function BackLink() {
  const { t } = useLanguage();
  return (
    <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-600 hover:text-brand-600">
      <ArrowIcon size={16} className="rotate-180 rtl:rotate-0" />
      {t.details.back}
    </Link>
  );
}

function StatusPanel({ icon: Icon, tone = 'neutral', title, text, children }) {
  return (
    <div className="mt-6 flex flex-col items-center rounded-2xl border border-dashed border-navy-200 bg-white px-6 py-16 text-center">
      <span
        className={cn(
          'mb-4 grid size-14 place-items-center rounded-full',
          tone === 'error' ? 'bg-lost-soft text-lost' : tone === 'success' ? 'bg-found-soft text-brand-600' : 'bg-navy-50 text-navy-400'
        )}
      >
        <Icon size={24} />
      </span>
      <h1 className="text-xl font-bold">{title}</h1>
      {text && <p className="mt-1 max-w-md text-sm text-navy-500">{text}</p>}
      {children}
    </div>
  );
}

function DetailsSkeleton() {
  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]" role="status" aria-busy="true">
      <div className="overflow-hidden rounded-2xl border border-navy-100 bg-white">
        <div className="aspect-[16/9] animate-pulse bg-navy-100/60" />
        <div className="space-y-3 p-6">
          <div className="h-6 w-2/3 animate-pulse rounded bg-navy-100" />
          <div className="h-3 w-full animate-pulse rounded bg-navy-50" />
          <div className="h-3 w-5/6 animate-pulse rounded bg-navy-50" />
        </div>
      </div>
      <div className="h-48 animate-pulse rounded-2xl border border-navy-100 bg-white" />
    </div>
  );
}

function MetaRow({ icon: Icon, label, children }) {
  return (
    <div className="flex items-start gap-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-600">
        <Icon size={16} />
      </span>
      <div className="min-w-0">
        <dt className="text-xs text-navy-400">{label}</dt>
        <dd className="text-sm font-semibold break-words text-navy-800">{children}</dd>
      </div>
    </div>
  );
}

export default function ReportDetailsPage() {
  const { id } = useParams();
  const { t, lang } = useLanguage();
  const { data: report, loading, error, retry } = useReport(id);

  let body;
  if (loading) {
    body = <DetailsSkeleton />;
  } else if (error) {
    const notConfigured = error.message === 'SUPABASE_NOT_CONFIGURED';
    body = (
      <StatusPanel icon={XIcon} tone="error" title={t.states.errorTitle} text={notConfigured ? t.states.notConfigured : t.states.errorText}>
        {!notConfigured && (
          <Button variant="outline" size="sm" className="mt-5" onClick={retry}>
            {t.states.retry}
          </Button>
        )}
      </StatusPanel>
    );
  } else if (!report) {
    body = (
      <StatusPanel icon={SearchIcon} title={t.details.missingTitle} text={t.details.missingText}>
        <Button as={Link} to="/" className="mt-5" size="sm">
          {t.notFound.back}
        </Button>
      </StatusPanel>
    );
  } else if (report.status === 'resolved') {
    body = (
      <StatusPanel icon={ShieldIcon} tone="success" title={t.details.resolvedTitle} text={t.details.resolvedText}>
        <p className="mt-3 text-sm font-semibold text-navy-700">{report.title}</p>
        <Button as={Link} to="/" className="mt-5" size="sm">
          {t.notFound.back}
        </Button>
      </StatusPanel>
    );
  } else {
    const isLost = report.report_type === 'lost';
    body = (
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.6fr_1fr]">
        <article className="overflow-hidden rounded-2xl border border-navy-100 bg-white shadow-card">
          <div
            className={cn(
              'flex aspect-[16/9] items-center justify-center',
              isLost ? 'bg-gradient-to-br from-lost-soft to-white' : 'bg-gradient-to-br from-found-soft to-white'
            )}
          >
            {report.image_url ? (
              <img src={report.image_url} alt={report.title} className="size-full object-cover" />
            ) : (
              <span className="text-7xl" aria-hidden>
                {CATEGORY_ICONS[report.category]}
              </span>
            )}
          </div>
          <div className="p-5 sm:p-7">
            <div className="flex flex-wrap items-center gap-2">
              <TypeBadge type={report.report_type} />
              <span className="rounded-full bg-navy-50 px-2.5 py-1 text-xs font-medium text-navy-600">
                {t.categories[report.category]}
              </span>
            </div>
            <h1 className="mt-4 text-2xl font-extrabold tracking-tight break-words sm:text-3xl">{report.title}</h1>
            <p className="mt-4 leading-relaxed whitespace-pre-line break-words text-navy-600">{report.description}</p>
          </div>
        </article>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <dl className="space-y-4 rounded-2xl border border-navy-100 bg-white p-5 shadow-card">
            <MetaRow icon={PinIcon} label={t.details.location}>
              {report.location}
            </MetaRow>
            <MetaRow icon={CalendarIcon} label={t.details.reported}>
              {formatDate(report.created_at, lang)}
            </MetaRow>
          </dl>

          <div className="rounded-2xl border border-navy-100 bg-white p-5 shadow-card">
            <h2 className="font-bold">{t.details.contactTitle}</h2>
            {report.whatsapp_consent ? (
              <>
                <p className="mt-1 text-xs text-navy-500">{t.details.contactText}</p>
                <WhatsAppButton report={report} size="lg" className="w-full" wrapperClassName="mt-4 items-stretch" />
              </>
            ) : (
              <p className="mt-1 text-sm text-navy-500">{t.details.noContact}</p>
            )}
          </div>

          <p className="flex items-start gap-2 rounded-xl bg-navy-900 p-4 text-xs leading-relaxed text-navy-200">
            <ShieldIcon size={16} className="mt-px shrink-0 text-brand-400" />
            {t.details.safety}
          </p>
        </aside>
      </div>
    );
  }

  return (
    <Container className="py-8 sm:py-12">
      <BackLink />
      {body}
    </Container>
  );
}
