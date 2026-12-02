import type { ReactNode } from 'react';
import { cn } from './tokens';

export type BadgeTone = 'primary' | 'positive' | 'warning' | 'danger' | 'neutral';
export type BadgeVariant = 'pill' | 'text';

export interface BadgeProps {
  tone?: BadgeTone;
  variant?: BadgeVariant;
  className?: string;
  children: ReactNode;
}

const pillToneStyles: Record<BadgeTone, string> = {
  primary: 'bg-primary-soft text-primary',
  positive: 'bg-positive-soft text-positive',
  warning: 'bg-accent-soft text-accent-text',
  danger: 'bg-danger-soft text-danger',
  neutral: 'bg-surface-muted text-secondary',
};

const textToneStyles: Record<BadgeTone, string> = {
  primary: 'text-primary',
  positive: 'text-positive',
  warning: 'text-accent-text',
  danger: 'text-danger',
  neutral: 'text-secondary',
};

export function Badge({
  tone = 'primary',
  variant = 'pill',
  className,
  children,
}: BadgeProps) {
  if (variant === 'text') {
    return (
      <span className={cn('inline-flex items-center gap-1.5 text-small font-medium', textToneStyles[tone], className)}>
        {children}
      </span>
    );
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-small font-semibold leading-none whitespace-nowrap',
        pillToneStyles[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
