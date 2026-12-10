import { useLanguage } from '../../context/LanguageContext.jsx';
import Badge from '../ui/Badge.jsx';

export default function TypeBadge({ type, className }) {
  const { t } = useLanguage();
  return (
    <Badge tone={type} dot className={className}>
      {t.type[type]}
    </Badge>
  );
}
