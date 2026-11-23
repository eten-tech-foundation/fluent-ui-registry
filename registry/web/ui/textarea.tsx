'use client';

import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import { useFieldControl } from '@/registry/web/ui/field';
import { controlSurface } from '@/registry/web/ui/input';

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.ComponentPropsWithoutRef<'textarea'>
>(function Textarea({ className, rows = 4, ...props }, ref) {
  const field = useFieldControl(props['aria-invalid']);
  return (
    <textarea
      className={cn(
        controlSurface,
        'field-sizing-content min-h-24 w-full rounded-box px-4 py-2.5 text-body',
        className
      )}
      data-slot='textarea'
      rows={rows}
      {...field}
      ref={ref}
      {...props}
    />
  );
});
