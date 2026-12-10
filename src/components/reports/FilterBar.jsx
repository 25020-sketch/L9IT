import { useLanguage } from '../../context/LanguageContext.jsx';
import { CATEGORIES, REPORT_TYPES } from '../../lib/constants.js';
import { cn } from '../../lib/utils.js';
import { Input, Select } from '../ui/Field.jsx';
import { PinIcon, SearchIcon } from '../ui/Icons.jsx';

/** Controlled search + filter bar. `filters` = { query, location, type, category }. */
export default function FilterBar({ filters, onChange }) {
  const { t } = useLanguage();
  const set = (key) => (e) => onChange({ ...filters, [key]: e?.target ? e.target.value : e });

  const typeOptions = [
    { value: 'all', label: t.search.allTypes },
    ...REPORT_TYPES.map((v) => ({ value: v, label: t.type[v] })),
  ];

  return (
    <div className="rounded-2xl border border-navy-100 bg-white p-3 shadow-card sm:p-4">
      <div className="grid gap-3 md:grid-cols-[1.4fr_1fr_1fr]">
        <Input
          icon={SearchIcon}
          type="search"
          value={filters.query}
          onChange={set('query')}
          placeholder={t.search.placeholder}
          aria-label={t.search.placeholder}
        />
        <Input
          icon={PinIcon}
          type="search"
          value={filters.location}
          onChange={set('location')}
          placeholder={t.search.locationPlaceholder}
          aria-label={t.search.locationPlaceholder}
        />
        <Select value={filters.category} onChange={set('category')} aria-label={t.search.category}>
          <option value="all">{t.search.allCategories}</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {t.categories[c]}
            </option>
          ))}
        </Select>
      </div>

      <div className="mt-3 flex gap-2 overflow-x-auto" role="radiogroup">
        {typeOptions.map((o) => {
          const active = filters.type === o.value;
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => set('type')(o.value)}
              className={cn(
                'inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition',
                active ? 'bg-navy-900 text-white' : 'bg-navy-50 text-navy-600 hover:bg-navy-100'
              )}
            >
              {o.value !== 'all' && (
                <span className={cn('size-2 rounded-full', o.value === 'lost' ? 'bg-lost' : 'bg-found')} />
              )}
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
