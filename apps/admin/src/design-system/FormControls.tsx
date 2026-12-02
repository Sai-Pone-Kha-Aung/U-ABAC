import {
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from './tokens';

export interface FieldLabelProps {
  htmlFor?: string;
  children: ReactNode;
  className?: string;
}

export function FieldLabel({ htmlFor, children, className }: FieldLabelProps) {
  return (
    <label
      htmlFor={htmlFor}
      className={cn('block text-small font-semibold text-text mb-1.5', className)}
    >
      {children}
    </label>
  );
}

export interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  containerClassName?: string;
}

export function TextInput({
  label,
  error,
  id,
  className,
  containerClassName,
  ...rest
}: TextInputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <div className={containerClassName}>
      {label && <FieldLabel htmlFor={inputId}>{label}</FieldLabel>}
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        className={cn(
          'block w-full min-h-11 px-3.5 py-2.5 rounded-xl border border-border bg-surface text-small sm:text-body text-text',
          'placeholder:text-secondary transition-colors motion-reduce:transition-none',
          'focus-visible:outline-none focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/15',
          error && 'border-danger focus-visible:border-danger focus-visible:ring-danger/15',
          className,
        )}
        {...rest}
      />
      {error && (
        <p className="mt-1.5 text-small font-medium text-danger" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectInputProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: SelectOption[];
  error?: string;
  containerClassName?: string;
}

export function SelectInput({
  label,
  options,
  error,
  id,
  className,
  containerClassName,
  ...rest
}: SelectInputProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;

  return (
    <div className={containerClassName}>
      {label && <FieldLabel htmlFor={selectId}>{label}</FieldLabel>}
      <div className="relative">
        <select
          id={selectId}
          aria-invalid={error ? true : undefined}
          className={cn(
            'block w-full min-h-11 appearance-none pl-3.5 pr-10 py-2.5 rounded-xl border border-border bg-surface text-small sm:text-body text-secondary cursor-pointer',
            'transition-colors motion-reduce:transition-none',
            'focus-visible:outline-none focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/15',
            error && 'border-danger focus-visible:border-danger focus-visible:ring-danger/15',
            className,
          )}
          {...rest}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          size={16}
          aria-hidden="true"
          className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-secondary"
        />
      </div>
      {error && (
        <p className="mt-1.5 text-small font-medium text-danger" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  surface?: 'white' | 'canvas';
  containerClassName?: string;
}

export function TextArea({
  label,
  error,
  id,
  surface = 'canvas',
  className,
  containerClassName,
  rows = 3,
  ...rest
}: TextAreaProps) {
  const generatedId = useId();
  const textareaId = id ?? generatedId;

  return (
    <div className={containerClassName}>
      {label && <FieldLabel htmlFor={textareaId}>{label}</FieldLabel>}
      <textarea
        id={textareaId}
        rows={rows}
        aria-invalid={error ? true : undefined}
        className={cn(
          'block w-full px-4 py-3 rounded-xl text-small sm:text-body text-text placeholder:text-secondary resize-y',
          'transition-colors motion-reduce:transition-none',
          'focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary/15',
          surface === 'canvas'
            ? 'bg-canvas border border-transparent focus-visible:border-primary focus-visible:bg-surface'
            : 'bg-surface border border-border focus-visible:border-primary',
          error && 'border-danger focus-visible:border-danger focus-visible:ring-danger/15',
          className,
        )}
        {...rest}
      />
      {error && (
        <p className="mt-1.5 text-small font-medium text-danger" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export interface FilterBarProps {
  children: ReactNode;
  className?: string;
}

export function FilterBar({ children, className }: FilterBarProps) {
  return (
    <div className={cn('grid grid-cols-1 md:grid-cols-3 gap-4 mb-5', className)}>
      {children}
    </div>
  );
}
