import { useLanguage } from '../../context/LanguageContext.jsx';
import { LANGUAGES } from '../../i18n/translations.js';
import { cn } from '../../lib/utils.js';

export default function LanguageSwitch() {
  const { lang, setLang } = useLanguage();
  return (
    <div className="inline-flex rounded-xl bg-navy-100/70 p-1" role="group" aria-label="Language">
      {Object.values(LANGUAGES).map((l) => (
        <button
          key={l.code}
          type="button"
          onClick={() => setLang(l.code)}
          aria-pressed={lang === l.code}
          lang={l.code}
          className={cn(
            'rounded-lg px-3 py-1.5 text-xs font-semibold transition',
            lang === l.code ? 'bg-white text-navy-900 shadow-sm' : 'text-navy-500 hover:text-navy-800'
          )}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}
