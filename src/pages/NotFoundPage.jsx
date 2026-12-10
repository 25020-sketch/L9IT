import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext.jsx';
import Container from '../components/ui/Container.jsx';
import Button from '../components/ui/Button.jsx';

export default function NotFoundPage() {
  const { t } = useLanguage();
  return (
    <Container className="flex flex-col items-center py-24 text-center">
      <p className="text-6xl font-extrabold text-brand-500">404</p>
      <h1 className="mt-3 text-2xl font-bold">{t.notFound.title}</h1>
      <Button as={Link} to="/" className="mt-6">
        {t.notFound.back}
      </Button>
    </Container>
  );
}
