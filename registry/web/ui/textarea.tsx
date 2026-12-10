'use client';

import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import { useFieldControl } from '@/registry/web/ui/field';
import { controlSurface } from '@/registry/web/ui/input';

export interface TextareaProps extends React.ComponentPropsWithoutRef<'textarea'> {
  /**
   * `body` for notes and messages. `reading` is the large reading type, for the verse being
   * written, so it reads like the passage it replaces.
   */
  size?: 'body' | 'reading';
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { className, size = 'body', rows = 4, ...props },
  ref
) {
  const field = useFieldControl(props['aria-invalid']);
  return (
    <textarea
      className={cn(
        controlSurface,
        'field-sizing-content min-h-24 w-full rounded-box px-4 py-2.5',
        size === 'reading' ? 'text-reading' : 'text-body',
        className
      )}
      data-size={size}
      data-slot='textarea'
      rows={rows}
      {...field}
      ref={ref}
      {...props}
    />
  );
});
