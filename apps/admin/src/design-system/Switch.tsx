import { useId } from 'react';
import { cn } from './tokens';

export interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
}

export function Switch({
  checked,
  onChange,
  label,
  disabled = false,
  id,
  className,
}: SwitchProps) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative inline-flex items-center shrink-0 h-7 w-12 rounded-full p-0.5 transition-colors motion-reduce:transition-none cursor-pointer',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        checked ? 'bg-primary' : 'bg-border',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'inline-block h-6 w-6 rounded-full bg-surface shadow-sm transition-transform motion-reduce:transition-none',
          checked ? 'translate-x-5' : 'translate-x-0',
        )}
      />
    </button>
  );
}

export interface SettingRowProps {
  title: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

export function SettingRow({
  title,
  description,
  checked,
  onChange,
  disabled = false,
}: SettingRowProps) {
  const switchId = useId();

  return (
    <div className="flex items-center justify-between gap-6 py-4 first:pt-1 last:pb-1">
      <label htmlFor={switchId} className="cursor-pointer min-w-0">
        <span className="block text-small sm:text-body font-semibold text-text">{title}</span>
        <span className="block text-small text-secondary mt-0.5">{description}</span>
      </label>
      <div className="shrink-0 flex items-center min-h-11">
        <Switch
          id={switchId}
          checked={checked}
          onChange={onChange}
          label={title}
          disabled={disabled}
        />
      </div>
    </div>
  );
}
