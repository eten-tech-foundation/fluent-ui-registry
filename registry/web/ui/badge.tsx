import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import type { Tone } from '@/registry/web/lib/tone';
import { type BadgeVariantProps, badgeVariants } from '@/registry/web/ui/badge-variants';

export interface BadgeProps extends React.ComponentPropsWithoutRef<'span'>, BadgeVariantProps {
  /** Status color. Defaults to neutral, since most badges label rather than alert. */
  tone?: Tone;
}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { className, variant, tone = 'neutral', ...props },
  ref
) {
  return (
    <span
      className={cn(badgeVariants({ variant }), className)}
      data-slot='badge'
      data-tone={tone}
      ref={ref}
      {...props}
    />
  );
});
