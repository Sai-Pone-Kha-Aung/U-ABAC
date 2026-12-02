import { Button } from './Button';
import { Card } from './Card';
import { cn } from './tokens';

export type AdminStateKind =
  | 'empty'
  | 'no-results'
  | 'loading'
  | 'error'
  | 'permission-denied'
  | 'save-failed';

export interface StateCardProps {
  eyebrow: string;
  title: string;
  description: string;
  kind?: AdminStateKind;
  actionLabel?: string;
  actionTo?: string;
  onAction?: () => void;
  className?: string;
}

/**
 * Reusable Admin Recovery & Feedback State Card
 * Implements all 6 states from Figma `U-ABAC / Admin / Admin states` (7:110).
 */
export function StateCard({
  eyebrow,
  title,
  description,
  kind = 'empty',
  actionLabel,
  actionTo,
  onAction,
  className,
}: StateCardProps) {
  const isLoading = kind === 'loading';

  return (
    <Card padding="lg" className={cn('flex flex-col justify-between min-h-[280px]', className)}>
      <div>
        <p className="text-small font-semibold text-primary mb-5">{eyebrow}</p>

        {isLoading && (
          <div className="space-y-3 mb-6" aria-hidden="true">
            <div className="h-14 w-full rounded-xl bg-surface-muted animate-pulse motion-reduce:animate-none" />
            <div className="h-3 w-3/5 rounded-full bg-surface-muted animate-pulse motion-reduce:animate-none" />
          </div>
        )}

        <h3
          className={cn(
            'font-bold text-text tracking-[-0.015em]',
            isLoading ? 'text-[1.25rem] leading-snug' : 'text-[1.5rem] leading-tight',
          )}
        >
          {title}
        </h3>
        <p className="text-small sm:text-body text-secondary mt-3 max-w-[40ch]">{description}</p>
      </div>

      {actionLabel && (
        <div className="mt-8">
          {isLoading ? (
            <Button variant="muted" size="md" disabled>
              {actionLabel}
            </Button>
          ) : actionTo ? (
            <Button variant="primary" size="md" to={actionTo} className="min-w-[180px]">
              {actionLabel}
            </Button>
          ) : (
            <Button
              variant="primary"
              size="md"
              onClick={onAction}
              className="min-w-[180px]"
            >
              {actionLabel}
            </Button>
          )}
        </div>
      )}
    </Card>
  );
}
