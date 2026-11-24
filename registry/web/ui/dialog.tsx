'use client';

import { XIcon } from '@phosphor-icons/react';
import { Dialog as DialogPrimitive } from 'radix-ui';
import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import { usePortalContainer } from '@/registry/web/lib/scope';

export const overlayStyles =
  'fixed inset-0 z-50 animate-fade-in bg-shadow-cast data-[state=closed]:animate-fade-out';

export const dialogPanelStyles =
  'fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md -translate-1/2 animate-pop-in flex-col gap-5 overflow-y-auto rounded-panel bg-surface-highlight p-6 text-fg-primary shadow-floating outline-none data-[state=closed]:animate-pop-out';

export function Dialog(props: React.ComponentPropsWithoutRef<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root data-slot='dialog' {...props} />;
}

export const DialogTrigger = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Trigger>
>(function DialogTrigger(props, ref) {
  return <DialogPrimitive.Trigger data-slot='dialog-trigger' ref={ref} {...props} />;
});

export const DialogClose = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Close>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Close>
>(function DialogClose(props, ref) {
  return <DialogPrimitive.Close data-slot='dialog-close' ref={ref} {...props} />;
});

/** The close button's accessible name is required while it shows, so it can be translated. */
export type CloseButtonProps =
  { showClose?: true; closeLabel: string } | { showClose: false; closeLabel?: undefined };

export const DialogContent = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & CloseButtonProps
>(function DialogContent({ className, children, showClose = true, closeLabel, ...props }, ref) {
  const container = usePortalContainer();
  return (
    <DialogPrimitive.Portal container={container}>
      <DialogPrimitive.Overlay className={overlayStyles} data-slot='dialog-overlay' />
      <DialogPrimitive.Content
        className={cn(dialogPanelStyles, className)}
        data-slot='dialog-content'
        ref={ref}
        {...props}
      >
        {children}
        {showClose ? (
          <DialogPrimitive.Close
            aria-label={closeLabel}
            className='absolute end-4 top-4 inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-fg-secondary transition-colors duration-release hover:bg-surface-default hover:text-fg-primary focus-visible:ring-2 focus-visible:ring-tone-ink focus-visible:outline-none'
          >
            <XIcon className='size-4' />
          </DialogPrimitive.Close>
        ) : null}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
});

export const DialogHeader = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<'div'>>(
  function DialogHeader({ className, ...props }, ref) {
    return (
      <div
        className={cn('flex flex-col gap-1.5 pe-8', className)}
        data-slot='dialog-header'
        ref={ref}
        {...props}
      />
    );
  }
);

export const DialogFooter = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<'div'>>(
  function DialogFooter({ className, ...props }, ref) {
    return (
      <div
        className={cn('flex flex-col-reverse gap-2 sm:flex-row sm:justify-end', className)}
        data-slot='dialog-footer'
        ref={ref}
        {...props}
      />
    );
  }
);

export const DialogTitle = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(function DialogTitle({ className, ...props }, ref) {
  return (
    <DialogPrimitive.Title
      className={cn('text-title text-fg-primary', className)}
      data-slot='dialog-title'
      ref={ref}
      {...props}
    />
  );
});

export const DialogDescription = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(function DialogDescription({ className, ...props }, ref) {
  return (
    <DialogPrimitive.Description
      className={cn('text-body text-fg-secondary', className)}
      data-slot='dialog-description'
      ref={ref}
      {...props}
    />
  );
});
