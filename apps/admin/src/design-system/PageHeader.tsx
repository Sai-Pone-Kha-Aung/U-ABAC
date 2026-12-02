import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Button } from './Button';
import { cn } from './tokens';

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  meta?: ReactNode;
  backTo?: string;
  backLabel?: string;
  className?: string;
}

export function PageHeader({
  title,
  subtitle,
  meta,
  backTo,
  backLabel,
  className,
}: PageHeaderProps) {
  return (
    <header className={cn('mb-6', className)}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="type-heading text-text">{title}</h1>
          {subtitle && (
            <p className="text-small sm:text-body text-secondary mt-1.5">{subtitle}</p>
          )}
        </div>
        {meta && (
          <div className="text-small font-medium text-secondary pt-1 shrink-0">{meta}</div>
        )}
      </div>

      {backTo && backLabel && (
        <div className="mt-5">
          <Button
            to={backTo}
            variant="secondary"
            size="md"
            leftIcon={<ArrowLeft size={16} aria-hidden="true" />}
          >
            {backLabel}
          </Button>
        </div>
      )}
    </header>
  );
}
