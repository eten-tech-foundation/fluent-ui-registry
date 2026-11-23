'use client';

import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import { useFieldControl } from '@/registry/web/ui/field';

export const controlSurface =
  'bg-surface-highlight text-fg-primary shadow-[inset_0_0_0_1px_var(--sys-border-rim)] outline-none transition-shadow duration-release ease-standard placeholder:text-fg-secondary hover:shadow-[inset_0_0_0_1px_var(--sys-fg-secondary)] focus-visible:shadow-[inset_0_0_0_2px_var(--tone-ink)] disabled:cursor-not-allowed disabled:opacity-(--opacity-disabled) aria-invalid:shadow-[inset_0_0_0_1px_var(--tone-ink)] aria-invalid:focus-visible:shadow-[inset_0_0_0_2px_var(--tone-ink)]';

export interface InputProps extends Omit<React.ComponentPropsWithoutRef<'input'>, 'size'> {
  size?: 'sm' | 'md';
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
        size === 'sm' ? 'h-8 px-3 text-body-sm' : 'h-[38px]',
        className
      )}
      data-slot='input'
      type={type}
      {...field}
      ref={ref}
      {...props}
    />
  );
});
