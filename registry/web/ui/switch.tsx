'use client';

import { Switch as SwitchPrimitive } from 'radix-ui';
import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import { useFieldControl } from '@/registry/web/ui/field';

const variants = {
  default: {
    root: 'h-6 w-10 p-0.5 bg-fg-inactive data-[state=checked]:bg-accent-primary',
    thumb: 'size-5 data-[state=checked]:translate-x-4 rtl:data-[state=checked]:-translate-x-4',
  },
  // The 36px track reaches a 48px touch target through the before box.
  hardware: {
    root: 'relative h-9 w-22 px-1 bg-surface-sunken before:absolute before:inset-x-0 before:-inset-y-1.5 data-[state=checked]:bg-accent-record',
    thumb:
      'h-[30px] w-11 data-[state=checked]:translate-x-9 rtl:data-[state=checked]:-translate-x-9',
  },
} as const;

export interface SwitchProps extends React.ComponentPropsWithoutRef<typeof SwitchPrimitive.Root> {
  /**
   * `hardware` is Fluent Mobile's Mode toggle: 88 × 36, sunken off and record red on. Mobile only.
   */
  variant?: keyof typeof variants;
}

export const Switch = React.forwardRef<
  React.ComponentRef<typeof SwitchPrimitive.Root>,
  SwitchProps
>(function Switch({ variant = 'default', className, ...props }, ref) {
  const field = useFieldControl(props['aria-invalid']);
  return (
    <SwitchPrimitive.Root
      className={cn(
        'peer inline-flex shrink-0 cursor-pointer items-center rounded-full shadow-inset transition-colors duration-release ease-standard outline-none focus-visible:ring-2 focus-visible:ring-tone-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg-default disabled:cursor-not-allowed disabled:opacity-(--opacity-disabled)',
        variants[variant].root,
        className
      )}
      data-slot='switch'
      data-variant={variant}
      {...field}
      ref={ref}
      {...props}
    >
      <SwitchPrimitive.Thumb
        className={cn(
          'pointer-events-none block rounded-full bg-surface-highlight shadow-raised transition-transform duration-release ease-standard',
          variants[variant].thumb
        )}
        data-slot='switch-thumb'
      />
    </SwitchPrimitive.Root>
  );
});
