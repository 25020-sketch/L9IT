import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { XIcon } from '../ui/Icons.jsx';

/** Confirmation shown on the homepage after a report is published. */
export default function CreatedToast({ reportId, onClose }) {
  const { t } = useLanguage();
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-md items-start gap-3 rounded-2xl bg-navy-900 p-4 text-white shadow-card-hover ring-1 ring-white/10"
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-500 text-lg font-bold">✓</span>
      <div className="min-w-0 flex-1">
        <p className="font-bold">{t.created.title}</p>
        <p className="mt-0.5 text-sm text-navy-200">{t.created.text}</p>
        <Link to={`/reports/${reportId}`} className="mt-2 inline-block text-sm font-semibold text-brand-300 hover:underline">
          {t.created.view}
        </Link>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label={t.created.dismiss}
        className="rounded-lg p-1 text-navy-300 hover:bg-white/10 hover:text-white"
      >
        <XIcon size={18} />
      </button>
    </div>
  );
}
