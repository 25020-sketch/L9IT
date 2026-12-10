import { useLanguage } from '../../context/LanguageContext.jsx';
import Container from '../ui/Container.jsx';
import Logo from '../ui/Logo.jsx';
import { ShieldIcon } from '../ui/Icons.jsx';

export default function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="mt-20 bg-navy-950 text-navy-300">
      <Container className="flex flex-col gap-6 py-10 md:flex-row md:items-center md:justify-between">
        <div className="space-y-3">
          <Logo light />
          <p className="text-sm">{t.footer.tagline}</p>
        </div>
        <p className="flex max-w-sm items-start gap-2 text-sm text-navy-300">
          <ShieldIcon size={18} className="mt-0.5 shrink-0 text-brand-400" />
          {t.footer.privacy}
        </p>
      </Container>
      <div className="border-t border-white/5">
        <Container className="py-4 text-xs text-navy-400">
          © {new Date().getFullYear()} L9IT. {t.footer.rights}
        </Container>
      </div>
    </footer>
  );
}
