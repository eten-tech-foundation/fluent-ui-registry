'use client';

import { Progress as ProgressPrimitive } from 'radix-ui';
import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import type { Tone } from '@/registry/web/lib/tone';

export interface ProgressProps extends React.ComponentPropsWithoutRef<
  typeof ProgressPrimitive.Root
> {
  tone?: Tone;
  size?: 'sm' | 'md';
}

export const Progress = React.forwardRef<
  React.ComponentRef<typeof ProgressPrimitive.Root>,
  ProgressProps
>(function Progress({ className, value, max = 100, tone, size = 'md', ...props }, ref) {
  const percent = value == null ? null : Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <ProgressPrimitive.Root
      className={cn(
        'relative w-full overflow-hidden rounded-full bg-fg-inactive',
        size === 'sm' ? 'h-1' : 'h-1.5',
        className
      )}
      data-slot='progress'
      data-tone={tone}
      max={max}
      value={value}
      ref={ref}
      {...props}
    >
      <ProgressPrimitive.Indicator
        className={cn(
          'duration-enter h-full rounded-full bg-tone transition-[width] ease-standard',
          percent === null && 'w-1/3 animate-shimmer'
        )}
        data-slot='progress-indicator'
        style={percent === null ? undefined : { width: `${percent}%` }}
      />
    </ProgressPrimitive.Root>
  );
});
