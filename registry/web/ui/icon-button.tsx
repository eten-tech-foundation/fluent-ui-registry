'use client';

import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import type { Tone } from '@/registry/web/lib/tone';
import {
  type IconButtonVariantProps,
  iconButtonVariants,
} from '@/registry/web/ui/icon-button-variants';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/registry/web/ui/tooltip';

export interface IconButtonProps
  extends Omit<React.ComponentPropsWithoutRef<'button'>, 'aria-label'>, IconButtonVariantProps {
  /** Accessible name, also shown as the tooltip. */
  label: string;
  tone?: Tone;
  /** Set false to skip the tooltip, for example when a visible label sits nearby. */
  tooltip?: boolean;
}

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, tone, tooltip = true, variant, size, className, ...props },
  ref
) {
  const button = (
    <button
      aria-label={label}
      className={cn(iconButtonVariants({ variant, size }), className)}
      data-slot='icon-button'
      data-tone={tone}
      type='button'
      ref={ref}
      {...props}
    />
  );

  if (!tooltip) return button;

  return (
    <Tooltip>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
});
