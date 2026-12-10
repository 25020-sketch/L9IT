import { useLanguage } from '../../context/LanguageContext.jsx';
import Container from '../ui/Container.jsx';
import Button from '../ui/Button.jsx';

export default function Hero({ stats, onPickType }) {
  const { t } = useLanguage();

  return (
    <section className="relative overflow-hidden bg-navy-900 text-white">
      {/* decorative glows */}
      <div className="pointer-events-none absolute -top-32 end-[-10%] size-[28rem] rounded-full bg-brand-500/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 start-[-10%] size-[26rem] rounded-full bg-navy-500/30 blur-3xl" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:22px_22px]" />

      <Container className="relative pt-14 pb-24 sm:pt-20 sm:pb-32">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-brand-200">
            <span className="size-1.5 animate-pulse rounded-full bg-brand-400" />
            {t.hero.badge}
          </span>
          <h1 className="mt-5 text-4xl leading-tight font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
            {t.hero.title}
            <span className="block bg-gradient-to-r from-brand-300 to-brand-500 bg-clip-text text-transparent rtl:bg-gradient-to-l">
              {t.hero.titleAccent}
            </span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-navy-200 sm:text-lg">{t.hero.subtitle}</p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button variant="accent" size="lg" onClick={() => onPickType('lost')}>
              {t.hero.ctaLost}
            </Button>
            <Button variant="glass" size="lg" onClick={() => onPickType('found')}>
              {t.hero.ctaFound}
            </Button>
          </div>
        </div>

        <dl className="mt-12 grid max-w-lg grid-cols-3 gap-4 border-t border-white/10 pt-6">
          {stats.map((s) => (
            <div key={s.label}>
              <dt className="text-xs text-navy-300">{s.label}</dt>
              <dd className="mt-1 text-2xl font-bold sm:text-3xl">{s.value}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
