import { Link, useParams } from 'react-router-dom';
import { Badge, buttonClasses } from '../components/ui';
import { ROUTES } from '../constants';

interface PlaceholderPageProps {
  title: string;
  description?: string;
  badgeText?: string;
  paramLabel?: string;
  backTo?: string;
  backLabel?: string;
}

export function PlaceholderPage({
  title,
  description = 'هذه الصفحة قيد التجهيز وسيتم استكمال محتواها في المراحل القادمة.',
  badgeText = 'صفحة مبدئية',
  paramLabel,
  backTo = ROUTES.HOME,
  backLabel = 'العودة للرئيسية',
}: PlaceholderPageProps) {
  const { id } = useParams();

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
      <div className="border border-line rounded-2xl p-6 sm:p-10 bg-cream">
        <Badge variant="blush" className="mb-4">
          {badgeText}
        </Badge>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink mb-3">
          {title}
        </h1>
        {paramLabel && id && (
          <p className="text-sm font-medium text-ink mb-3">
            {paramLabel}: {id}
          </p>
        )}
        <p className="text-sm sm:text-base text-muted leading-relaxed mb-8">
          {description}
        </p>
        <Link to={backTo} className={buttonClasses({ variant: 'secondary' })}>
          {backLabel}
        </Link>
      </div>
    </section>
  );
}
