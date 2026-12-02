import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from './tokens';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  padding?: 'none' | 'sm' | 'md' | 'lg';
  children: ReactNode;
}

const paddingMap = {
  none: '',
  sm: 'p-5',
  md: 'p-6',
  lg: 'p-7',
};

export function Card({ padding = 'md', className, children, ...rest }: CardProps) {
  return (
    <div className={cn('admin-card', paddingMap[padding], className)} {...rest}>
      {children}
    </div>
  );
}

export interface CardHeaderProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  className?: string;
}

export function CardHeader({ title, subtitle, action, className }: CardHeaderProps) {
  return (
    <div className={cn('flex flex-wrap items-center justify-between gap-4 mb-5', className)}>
      <div>
        <h2 className="text-[1.25rem] leading-[1.35] font-bold text-text tracking-[-0.01em]">
          {title}
        </h2>
        {subtitle && <p className="text-small text-secondary mt-1">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export interface CalloutBannerProps {
  title?: ReactNode;
  description?: ReactNode;
  rightContent?: ReactNode;
  tone?: 'primary' | 'positive' | 'warning';
  className?: string;
}

const calloutToneStyles = {
  primary: 'bg-primary-soft text-primary',
  positive: 'bg-positive-soft text-positive',
  warning: 'bg-accent-soft text-accent-text',
};

export function CalloutBanner({
  title,
  description,
  rightContent,
  tone = 'primary',
  className,
}: CalloutBannerProps) {
  return (
    <div
      className={cn(
        'rounded-2xl px-5 py-4 flex flex-wrap items-center justify-between gap-3',
        calloutToneStyles[tone],
        className,
      )}
    >
      <div className="min-w-0">
        {title && <div className="font-semibold text-small sm:text-body">{title}</div>}
        {description && (
          <p className="text-small text-secondary mt-0.5">{description}</p>
        )}
      </div>
      {rightContent && <div className="shrink-0 flex items-center gap-2 text-small">{rightContent}</div>}
    </div>
  );
}
