import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { cn } from './tokens';

export type ButtonVariant = 'primary' | 'secondary' | 'muted' | 'ghost' | 'danger' | 'link';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface BaseButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  className?: string;
  children: ReactNode;
}

type NativeButtonProps = BaseButtonProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    to?: undefined;
  };

type RouterLinkButtonProps = BaseButtonProps &
  Omit<LinkProps, 'className' | 'children'> & {
    to: LinkProps['to'];
    disabled?: boolean;
  };

export type ButtonProps = NativeButtonProps | RouterLinkButtonProps;

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-primary text-surface shadow-control hover:bg-primary-hover active:bg-primary-hover',
  secondary:
    'bg-primary-soft text-primary hover:bg-primary-soft-hover active:bg-primary-soft-hover',
  muted:
    'bg-surface-muted text-text hover:bg-surface-muted-hover active:bg-surface-muted-hover',
  ghost:
    'bg-transparent text-primary hover:bg-primary-soft/60',
  danger:
    'bg-danger text-surface shadow-control hover:bg-danger/90',
  link:
    'bg-transparent text-primary hover:underline px-0 min-h-0 rounded-md',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'min-h-10 px-4 py-2 text-small rounded-xl',
  md: 'min-h-11 px-5 py-2.5 text-small rounded-xl',
  lg: 'min-h-[52px] px-6 py-3 text-body rounded-xl',
};

export function Button(props: ButtonProps) {
  const {
    variant = 'primary',
    size = 'md',
    fullWidth = false,
    leftIcon,
    rightIcon,
    className,
    children,
  } = props;

  const classes = cn(
    'inline-flex items-center justify-center gap-2 font-semibold leading-snug transition-colors motion-reduce:transition-none cursor-pointer select-none whitespace-nowrap',
    'disabled:opacity-55 disabled:cursor-not-allowed',
    variant === 'link' ? variantStyles.link : cn(variantStyles[variant], sizeStyles[size]),
    fullWidth && 'w-full',
    className,
  );

  if (props.to !== undefined) {
    const {
      to,
      variant: _v,
      size: _s,
      fullWidth: _fw,
      leftIcon: _li,
      rightIcon: _ri,
      className: _c,
      children: _ch,
      disabled,
      ...linkRest
    } = props;

    return (
      <Link
        to={to}
        aria-disabled={disabled || undefined}
        className={cn(classes, disabled && 'pointer-events-none opacity-55')}
        {...linkRest}
      >
        {leftIcon}
        <span>{children}</span>
        {rightIcon}
      </Link>
    );
  }

  const {
    variant: _v,
    size: _s,
    fullWidth: _fw,
    leftIcon: _li,
    rightIcon: _ri,
    className: _c,
    children: _ch,
    type = 'button',
    ...buttonRest
  } = props;

  return (
    <button type={type} className={classes} {...buttonRest}>
      {leftIcon}
      <span>{children}</span>
      {rightIcon}
    </button>
  );
}
