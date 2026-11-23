'use client';

import { Switch as SwitchPrimitive } from 'radix-ui';
import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import { useFieldControl } from '@/registry/web/ui/field';

export const Switch = React.forwardRef<
  React.ComponentRef<typeof SwitchPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SwitchPrimitive.Root>
>(function Switch({ className, ...props }, ref) {
  const field = useFieldControl(props['aria-invalid']);
  return (
    <SwitchPrimitive.Root
      className={cn(
        'peer inline-flex h-6 w-10 shrink-0 cursor-pointer items-center rounded-full bg-fg-inactive p-0.5 shadow-inset transition-colors duration-release ease-standard outline-none focus-visible:ring-2 focus-visible:ring-tone-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg-default disabled:cursor-not-allowed disabled:opacity-(--opacity-disabled) data-[state=checked]:bg-accent-primary',
        className
      )}
      data-slot='switch'
      {...field}
      ref={ref}
      {...props}
    >
      <SwitchPrimitive.Thumb
        className='pointer-events-none block size-5 rounded-full bg-surface-highlight shadow-raised transition-transform duration-release ease-standard data-[state=checked]:translate-x-4 rtl:data-[state=checked]:-translate-x-4'
        data-slot='switch-thumb'
      />
    </SwitchPrimitive.Root>
  );
});
