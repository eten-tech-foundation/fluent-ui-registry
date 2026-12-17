'use client';

import { Slot } from 'radix-ui';
import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import type { Tone } from '@/registry/web/lib/tone';
import { type ButtonVariantProps, buttonVariants } from '@/registry/web/ui/button-variants';
import { Spinner } from '@/registry/web/ui/spinner';

/** The spinner each size's icons are drawn at, since the button sizes every svg inside it. */
const spinnerSizes = { sm: 'sm', md: 'sm', lg: 'md', xl: 'lg' } as const;

export interface ButtonProps extends React.ComponentPropsWithoutRef<'button'>, ButtonVariantProps {
  /** Status color for `solid` and `soft`. Leave unset for the brand color. */
  tone?: Tone;
  /** Shows a spinner, keeps the width, and blocks clicks. */
  isLoading?: boolean;
  /** Read to screen readers while loading, like "Saving". The button is marked busy either way. */
  loadingLabel?: string;
  /** Render the child element (a link, say) with button styles. */
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    className,
    variant,
    size,
    tone,
    isLoading = false,
    loadingLabel,
    asChild = false,
    disabled,
    children,
    ...props
  },
  ref
) {
  const Comp = asChild ? Slot.Root : 'button';

  return (
    <Comp
      aria-busy={isLoading || undefined}
      className={cn(buttonVariants({ variant, size }), isLoading && 'relative', className)}
      data-slot='button'
      data-tone={tone}
      disabled={asChild ? undefined : disabled}
      ref={ref}
      {...props}
    >
      {isLoading && !asChild ? (
        <>
          <span className='invisible inline-flex items-center gap-2'>{children}</span>
          <span className='absolute inset-0 flex items-center justify-center'>
            <Spinner size={spinnerSizes[size ?? 'md']} />
            {loadingLabel ? <span className='sr-only'>{loadingLabel}</span> : null}
          </span>
        </>
      ) : (
        children
      )}
    </Comp>
  );
});

export { buttonVariants };
