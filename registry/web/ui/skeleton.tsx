import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';

export const Skeleton = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<'div'>>(
  function Skeleton({ className, ...props }, ref) {
    return (
      <div
        aria-hidden='true'
        className={cn('animate-shimmer rounded-chip bg-surface-sunken', className)}
        data-slot='skeleton'
        ref={ref}
        {...props}
      />
    );
  }
);
