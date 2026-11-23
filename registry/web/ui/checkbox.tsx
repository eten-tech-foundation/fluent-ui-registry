'use client';

import { CheckIcon, MinusIcon } from '@phosphor-icons/react';
import { Checkbox as CheckboxPrimitive } from 'radix-ui';
import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import { useFieldControl } from '@/registry/web/ui/field';

export const Checkbox = React.forwardRef<
  React.ComponentRef<typeof CheckboxPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>
>(function Checkbox({ className, ...props }, ref) {
  const field = useFieldControl(props['aria-invalid']);
  return (
    <CheckboxPrimitive.Root
      className={cn(
        'peer inline-flex size-[18px] shrink-0 cursor-pointer items-center justify-center rounded-chip bg-surface-highlight text-fg-on-accent shadow-[inset_0_0_0_1.5px_var(--sys-border-rim)] transition-[background-color,box-shadow] duration-release ease-standard outline-none hover:shadow-[inset_0_0_0_1.5px_var(--sys-fg-secondary)] focus-visible:ring-2 focus-visible:ring-tone-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg-default disabled:cursor-not-allowed disabled:opacity-(--opacity-disabled) aria-invalid:shadow-[inset_0_0_0_1.5px_var(--tone-ink)] data-[state=checked]:bg-accent-primary data-[state=checked]:shadow-none data-[state=indeterminate]:bg-accent-primary data-[state=indeterminate]:shadow-none',
        className
      )}
      data-slot='checkbox'
      {...field}
      ref={ref}
      {...props}
    >
      <CheckboxPrimitive.Indicator className='group flex items-center justify-center'>
        <CheckIcon className='size-3.5 group-data-[state=indeterminate]:hidden' weight='bold' />
        <MinusIcon
          className='hidden size-3.5 group-data-[state=indeterminate]:block'
          weight='bold'
        />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
});
