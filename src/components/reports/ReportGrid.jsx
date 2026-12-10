import { useLanguage } from '../../context/LanguageContext.jsx';
import Button from '../ui/Button.jsx';
import { SearchIcon, XIcon } from '../ui/Icons.jsx';
import ReportCard from './ReportCard.jsx';

const gridClass = 'grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4';

function StateBox({ icon: Icon, tone = 'neutral', title, text, children }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-navy-200 bg-white px-6 py-16 text-center">
      <span
        className={
          'mb-4 grid size-14 place-items-center rounded-full ' +
          (tone === 'error' ? 'bg-lost-soft text-lost' : 'bg-navy-50 text-navy-400')
        }
      >
        <Icon size={24} />
      </span>
      <h3 className="text-lg font-bold">{title}</h3>
      {text && <p className="mt-1 max-w-md text-sm text-navy-500">{text}</p>}
      {children}
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-2xl border border-navy-100 bg-white shadow-card" aria-hidden>
      <div className="aspect-[16/10] animate-pulse bg-navy-100/60" />
      <div className="space-y-3 p-4">
        <div className="h-4 w-2/3 animate-pulse rounded bg-navy-100" />
        <div className="h-3 w-full animate-pulse rounded bg-navy-50" />
        <div className="h-3 w-4/5 animate-pulse rounded bg-navy-50" />
        <div className="h-8 w-full animate-pulse rounded-lg bg-navy-50" />
      </div>
    </div>
  );
}

export default function ReportGrid({ reports, loading, error, onRetry, onReset }) {
  const { t } = useLanguage();

  if (loading) {
    return (
      <div className={gridClass} role="status" aria-label={t.states.loading}>
        {Array.from({ length: 8 }, (_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  if (error) {
    const notConfigured = error.message === 'SUPABASE_NOT_CONFIGURED';
    return (
      <StateBox
        icon={XIcon}
        tone="error"
        title={t.states.errorTitle}
        text={notConfigured ? t.states.notConfigured : t.states.errorText}
      >
        {onRetry && !notConfigured && (
          <Button variant="outline" size="sm" className="mt-5" onClick={onRetry}>
            {t.states.retry}
          </Button>
        )}
      </StateBox>
    );
  }

  if (reports.length === 0) {
    return (
      <StateBox icon={SearchIcon} title={t.listing.emptyTitle} text={t.listing.emptyText}>
        {onReset && (
          <button type="button" onClick={onReset} className="mt-4 text-sm font-semibold text-brand-600 hover:underline">
            {t.search.reset}
          </button>
        )}
      </StateBox>
    );
  }

  return (
    <div className={gridClass}>
      {reports.map((r) => (
        <ReportCard key={r.id} report={r} />
      ))}
    </div>
  );
}
