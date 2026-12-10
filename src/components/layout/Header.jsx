import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext.jsx';
import Container from '../ui/Container.jsx';
import Logo from '../ui/Logo.jsx';
import Button from '../ui/Button.jsx';
import { PlusIcon } from '../ui/Icons.jsx';
import LanguageSwitch from './LanguageSwitch.jsx';

export default function Header() {
  const { t } = useLanguage();
  return (
    <header className="sticky top-0 z-40 border-b border-navy-100/80 bg-white/85 backdrop-blur-md">
      <Container className="flex h-16 items-center justify-between gap-3">
        <Logo />
        <div className="flex items-center gap-2 sm:gap-3">
          <LanguageSwitch />
          <Button as={Link} to="/reports/new" variant="accent" size="sm" aria-label={t.nav.publish}>
            <PlusIcon size={16} />
            <span className="hidden sm:inline">{t.nav.publish}</span>
          </Button>
        </div>
      </Container>
    </header>
  );
}
