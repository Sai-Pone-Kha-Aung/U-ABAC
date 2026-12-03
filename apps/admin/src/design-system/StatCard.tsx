import { cn } from './tokens';

export interface StatCardProps {
  value: string | number;
  label: string;
  className?: string;
}

export function StatCard({ value, label, className }: StatCardProps) {
  return (
    <div className={cn('admin-card px-6 py-5 flex flex-col justify-between min-h-[112px]', className)}>
      <div className="text-[1.75rem] leading-tight font-bold text-primary tracking-[-0.02em] tabular-nums">
        {value}
      </div>
      <div className="text-small font-medium text-secondary mt-2">{label}</div>
    </div>
  );
}
