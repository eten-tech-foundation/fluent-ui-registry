import { Slot } from 'radix-ui';
import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';

export interface CardProps extends React.ComponentPropsWithoutRef<'div'> {
  /**
   * Adds hover and focus styles. Keyboards need a real control: make the card a link with
   * `asChild`, or put a button in the title and stretch it over the card.
   */
  interactive?: boolean;
  /** Render the child element, like a router link, with card styles. */
  asChild?: boolean;
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(function Card(
  { className, interactive = false, asChild = false, ...props },
  ref
) {
  const Comp = asChild ? Slot.Root : 'div';
  return (
    <Comp
      className={cn(
        'flex flex-col rounded-card border border-border-subtle bg-surface-highlight text-start text-fg-primary',
        interactive &&
          'relative cursor-pointer transition-colors duration-release ease-standard outline-none hover:bg-surface-default focus-visible:ring-2 focus-visible:ring-tone-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg-default has-focus-visible:ring-2 has-focus-visible:ring-tone-ink has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-bg-default',
        className
      )}
      data-slot='card'
      ref={ref}
      {...props}
    />
  );
});

export const CardHeader = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<'div'>>(
  function CardHeader({ className, ...props }, ref) {
    return (
      <div
        className={cn(
          'flex flex-col gap-1 px-5 pt-5 last:pb-5 [&+[data-slot=card-content]]:pt-4',
          className
        )}
        data-slot='card-header'
        ref={ref}
        {...props}
      />
    );
  }
);

export const CardEyebrow = React.forwardRef<
  HTMLParagraphElement,
  React.ComponentPropsWithoutRef<'p'>
>(function CardEyebrow({ className, ...props }, ref) {
  return (
    <p
      className={cn('text-overline text-fg-secondary', className)}
      data-slot='card-eyebrow'
      ref={ref}
      {...props}
    />
  );
});

export const CardTitle = React.forwardRef<HTMLHeadingElement, React.ComponentPropsWithoutRef<'h3'>>(
  function CardTitle({ className, ...props }, ref) {
    return (
      <h3
        className={cn('text-title text-fg-primary', className)}
        data-slot='card-title'
        ref={ref}
        {...props}
      />
    );
  }
);

export const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.ComponentPropsWithoutRef<'p'>
>(function CardDescription({ className, ...props }, ref) {
  return (
    <p
      className={cn('text-body-sm text-fg-secondary', className)}
      data-slot='card-description'
      ref={ref}
      {...props}
    />
  );
});

export const CardContent = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<'div'>>(
  function CardContent({ className, ...props }, ref) {
    return <div className={cn('p-5', className)} data-slot='card-content' ref={ref} {...props} />;
  }
);

export const CardFooter = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<'div'>>(
  function CardFooter({ className, ...props }, ref) {
    return (
      <div
        className={cn(
          'mt-auto flex items-center gap-2 px-5 pb-5 [[data-slot=card-header]+&]:pt-4',
          className
        )}
        data-slot='card-footer'
        ref={ref}
        {...props}
      />
    );
  }
);
