'use client';

import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import { useFieldControl } from '@/registry/web/ui/field';

export const controlSurface =
  'bg-surface-highlight text-fg-primary shadow-[inset_0_0_0_1px_var(--sys-border-rim)] outline-none transition-shadow duration-release ease-standard placeholder:text-fg-secondary hover:shadow-[inset_0_0_0_1px_var(--sys-fg-secondary)] focus-visible:shadow-[inset_0_0_0_2px_var(--tone-ink)] disabled:cursor-not-allowed disabled:opacity-(--opacity-disabled) aria-invalid:shadow-[inset_0_0_0_1px_var(--tone-ink)] aria-invalid:focus-visible:shadow-[inset_0_0_0_2px_var(--tone-ink)]';

const sizes = {
  sm: 'h-8 px-3 text-body-sm',
  md: 'h-[38px]',
  /** Fluent Mobile's 48px input, its smallest touch target, like the sign-in fields. */
  lg: 'h-12 px-4',
} as const;

export interface InputProps extends Omit<React.ComponentPropsWithoutRef<'input'>, 'size'> {
  /** 32, 38, or 48px tall. `lg` is Fluent Mobile's touch size. */
  size?: keyof typeof sizes;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, size = 'md', type = 'text', ...props },
  ref
) {
  const field = useFieldControl(props['aria-invalid']);
  return (
    <input
      className={cn(
        controlSurface,
        'w-full min-w-0 rounded-control px-4 text-body file:me-3 file:border-0 file:bg-transparent file:text-label file:text-fg-primary',
        sizes[size],
        className
      )}
      data-size={size}
      data-slot='input'
      type={type}
      {...field}
      ref={ref}
      {...props}
    />
  );
});
