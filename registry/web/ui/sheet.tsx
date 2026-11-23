'use client';

import { XIcon } from '@phosphor-icons/react';
import { Dialog as SheetPrimitive } from 'radix-ui';
import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import { usePortalContainer } from '@/registry/web/lib/scope';
import { type CloseButtonProps, overlayStyles } from '@/registry/web/ui/dialog';

export function Sheet(props: React.ComponentPropsWithoutRef<typeof SheetPrimitive.Root>) {
  return <SheetPrimitive.Root data-slot='sheet' {...props} />;
}

export const SheetTrigger = React.forwardRef<
  React.ComponentRef<typeof SheetPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof SheetPrimitive.Trigger>
>(function SheetTrigger(props, ref) {
  return <SheetPrimitive.Trigger data-slot='sheet-trigger' ref={ref} {...props} />;
});

export const SheetClose = React.forwardRef<
  React.ComponentRef<typeof SheetPrimitive.Close>,
  React.ComponentPropsWithoutRef<typeof SheetPrimitive.Close>
>(function SheetClose(props, ref) {
  return <SheetPrimitive.Close data-slot='sheet-close' ref={ref} {...props} />;
});

const sides = {
  end: 'end-0 rtl:[--sheet-offset:-100%]',
  start: 'start-0 [--sheet-offset:-100%] rtl:[--sheet-offset:100%]',
} as const;

/**
 * A panel that slides in from the end edge, for detail views and side tasks, or from the start
 * edge for navigation.
 */
export const SheetContent = React.forwardRef<
  React.ComponentRef<typeof SheetPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof SheetPrimitive.Content> &
    CloseButtonProps & { side?: keyof typeof sides }
>(function SheetContent(
  { className, children, showClose = true, closeLabel, side = 'end', ...props },
  ref
) {
  const container = usePortalContainer();
  return (
    <SheetPrimitive.Portal container={container}>
      <SheetPrimitive.Overlay className={overlayStyles} data-slot='sheet-overlay' />
      <SheetPrimitive.Content
        className={cn(
          'fixed inset-y-0 z-50 flex w-full max-w-md animate-sheet-in flex-col bg-surface-highlight text-fg-primary shadow-floating outline-none data-[state=closed]:animate-sheet-out',
          sides[side],
          className
        )}
        data-side={side}
        data-slot='sheet-content'
        ref={ref}
        {...props}
      >
        {children}
        {showClose ? (
          <SheetPrimitive.Close
            aria-label={closeLabel}
            className='absolute end-4 top-4 inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-fg-secondary transition-colors duration-release hover:bg-surface-default hover:text-fg-primary focus-visible:ring-2 focus-visible:ring-tone-ink focus-visible:outline-none'
          >
            <XIcon className='size-4' />
          </SheetPrimitive.Close>
        ) : null}
      </SheetPrimitive.Content>
    </SheetPrimitive.Portal>
  );
});

export const SheetHeader = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<'div'>>(
  function SheetHeader({ className, ...props }, ref) {
    return (
      <div
        className={cn(
          'flex flex-col gap-1 border-b border-border-subtle px-6 pe-14 pt-5 pb-4',
          className
        )}
        data-slot='sheet-header'
        ref={ref}
        {...props}
      />
    );
  }
);

export const SheetBody = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<'div'>>(
  function SheetBody({ className, ...props }, ref) {
    return (
      <div
        className={cn('flex-1 overflow-y-auto px-6 py-5', className)}
        data-slot='sheet-body'
        ref={ref}
        {...props}
      />
    );
  }
);

export const SheetFooter = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<'div'>>(
  function SheetFooter({ className, ...props }, ref) {
    return (
      <div
        className={cn('flex justify-end gap-2 border-t border-border-subtle px-6 py-4', className)}
        data-slot='sheet-footer'
        ref={ref}
        {...props}
      />
    );
  }
);

export const SheetTitle = React.forwardRef<
  React.ComponentRef<typeof SheetPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof SheetPrimitive.Title>
>(function SheetTitle({ className, ...props }, ref) {
  return (
    <SheetPrimitive.Title
      className={cn('text-title text-fg-primary', className)}
      data-slot='sheet-title'
      ref={ref}
      {...props}
    />
  );
});

export const SheetDescription = React.forwardRef<
  React.ComponentRef<typeof SheetPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof SheetPrimitive.Description>
>(function SheetDescription({ className, ...props }, ref) {
  return (
    <SheetPrimitive.Description
      className={cn('text-body-sm text-fg-secondary', className)}
      data-slot='sheet-description'
      ref={ref}
      {...props}
    />
  );
});
