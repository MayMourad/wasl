import { Link } from 'react-router-dom';
import { PageHeader } from '../components/ui';
import { useT } from '../localisation/i18n';

export function NotFoundPage() {
  const { t } = useT();
  return (
    <PageHeader title={t('notfound.title')} lede={t('notfound.body')}>
      <Link to="/" className="btn btn-primary">
        {t('notfound.home')}
      </Link>
    </PageHeader>
  );
}
