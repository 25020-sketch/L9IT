import { useLanguage } from '../../context/LanguageContext.jsx';
import Container from '../ui/Container.jsx';

export default function HowItWorks() {
  const { t } = useLanguage();
  return (
    <section className="pt-20">
      <Container>
        <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{t.how.title}</h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {t.how.steps.map((step, i) => (
            <li key={step.title} className="rounded-2xl border border-navy-100 bg-white p-6 shadow-card">
              <span className="grid size-10 place-items-center rounded-xl bg-brand-50 text-sm font-extrabold text-brand-600">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-4 text-lg font-bold">{step.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-navy-500">{step.text}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
