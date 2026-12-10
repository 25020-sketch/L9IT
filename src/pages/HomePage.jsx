import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useReports } from '../hooks/useReports.js';
import { isMockMode } from '../lib/supabase.js';
import Container from '../components/ui/Container.jsx';
import Hero from '../components/home/Hero.jsx';
import HowItWorks from '../components/home/HowItWorks.jsx';
import FilterBar from '../components/reports/FilterBar.jsx';
import ReportGrid from '../components/reports/ReportGrid.jsx';
import CreatedToast from '../components/reports/CreatedToast.jsx';

const EMPTY_FILTERS = { query: '', location: '', type: 'all', category: 'all' };
const isUnfiltered = (f) => !f.query && !f.location && f.type === 'all' && f.category === 'all';

export default function HomePage() {
  const { t } = useLanguage();
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const { data: reports, loading, error, retry } = useReports(filters);
  const [totalActive, setTotalActive] = useState(null);
  const listRef = useRef(null);

  // Confirmation after publishing (passed via route state). The page remounts on
  // navigation, so reports are refetched and include the new one.
  const location = useLocation();
  const navigate = useNavigate();
  const [createdId, setCreatedId] = useState(location.state?.createdId ?? null);
  useEffect(() => {
    if (location.state?.createdId) navigate(location.pathname, { replace: true, state: null });
  }, [location.state, location.pathname, navigate]);
  useEffect(() => {
    if (!createdId) return;
    const timer = setTimeout(() => setCreatedId(null), 8000);
    return () => clearTimeout(timer);
  }, [createdId]);

  // Remember the unfiltered count for the hero stat.
  useEffect(() => {
    if (!loading && !error && isUnfiltered(filters)) setTotalActive(reports.length);
  }, [loading, error, filters, reports.length]);

  const stats = [
    { label: t.stats.reports, value: totalActive ?? '—' },
    { label: t.stats.returned, value: '—' },
    { label: t.stats.cities, value: '—' },
  ];

  const pickType = (type) => {
    setFilters((f) => ({ ...f, type }));
    listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      <Hero stats={stats} onPickType={pickType} />

      <section id="reports" ref={listRef} className="scroll-mt-20">
        <Container className="relative -mt-12 sm:-mt-16">
          <FilterBar filters={filters} onChange={setFilters} />

          <div className="mt-10 mb-5 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{t.listing.title}</h2>
              <p className="mt-1 text-sm text-navy-500">{t.listing.subtitle}</p>
            </div>
            <div className="flex items-center gap-2 text-sm text-navy-500">
              {isMockMode && (
                <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 ring-1 ring-amber-200">
                  {t.common.mockNotice}
                </span>
              )}
              {!loading && !error && (
                <span className="font-semibold text-navy-700">{t.listing.results(reports.length)}</span>
              )}
            </div>
          </div>

          <ReportGrid
            reports={reports}
            loading={loading}
            error={error}
            onRetry={retry}
            onReset={() => setFilters(EMPTY_FILTERS)}
          />
        </Container>
      </section>

      <HowItWorks />

      {createdId && <CreatedToast reportId={createdId} onClose={() => setCreatedId(null)} />}
    </>
  );
}
