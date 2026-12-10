import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { CATEGORY_ICONS } from '../../lib/constants.js';
import { cn, formatDate } from '../../lib/utils.js';
import { ArrowIcon, CalendarIcon, PinIcon } from '../ui/Icons.jsx';
import TypeBadge from './TypeBadge.jsx';
import WhatsAppButton from './WhatsAppButton.jsx';

export default function ReportCard({ report }) {
  const { t, lang } = useLanguage();
  const isLost = report.report_type === 'lost';

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-navy-100 bg-white shadow-card transition duration-200 hover:-translate-y-0.5 hover:shadow-card-hover">
      <div
        className={cn(
          'relative flex aspect-[16/10] items-center justify-center overflow-hidden',
          isLost ? 'bg-gradient-to-br from-lost-soft to-white' : 'bg-gradient-to-br from-found-soft to-white'
        )}
      >
        {report.image_url ? (
          <img src={report.image_url} alt={report.title} loading="lazy" className="size-full object-cover" />
        ) : (
          <span className="text-5xl transition-transform duration-300 group-hover:scale-110" aria-hidden>
            {CATEGORY_ICONS[report.category]}
          </span>
        )}
        <TypeBadge type={report.report_type} className="absolute top-3 start-3 bg-white/90 backdrop-blur" />
        <span className="absolute top-3 end-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-medium text-navy-600 backdrop-blur">
          {t.categories[report.category]}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="space-y-1.5">
          <h3 className="line-clamp-1 text-base font-bold text-navy-900">{report.title}</h3>
          <p className="line-clamp-2 text-sm leading-relaxed text-navy-500">{report.description}</p>
        </div>

        <dl className="mt-auto space-y-1.5 text-xs text-navy-500">
          <div className="flex items-center gap-1.5">
            <PinIcon size={14} className="shrink-0 text-brand-500" />
            <dd className="truncate">{report.location}</dd>
          </div>
          <div className="flex items-center gap-1.5">
            <CalendarIcon size={14} className="shrink-0 text-brand-500" />
            <dd>{formatDate(report.created_at, lang)}</dd>
          </div>
        </dl>

        <div className="flex items-center gap-2 border-t border-navy-50 pt-3">
          <Link
            to={`/reports/${report.id}`}
            className="inline-flex flex-1 items-center gap-1 text-sm font-semibold text-navy-800 hover:text-brand-600"
          >
            {t.card.viewDetails}
            <ArrowIcon size={16} className="transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
          </Link>
          <WhatsAppButton report={report} />
        </div>
      </div>
    </article>
  );
}
