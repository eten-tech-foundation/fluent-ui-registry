'use client';

import { Dialog as DialogPrimitive } from 'radix-ui';
import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import { usePortalContainer } from '@/registry/web/lib/scope';
import { overlayStyles } from '@/registry/web/ui/dialog';

import './next-type.css';

export interface MobileDialogProps {
  open: boolean;
  modal?: boolean;
  onOpenChange: (open: boolean) => void;
  title: React.ReactNode;
  message?: React.ReactNode;
  onOpenAutoFocus?: (event: Event) => void;
  /** The actions, stacked: the primary first, then the quiet one. */
  children: React.ReactNode;
}

/**
 * After Fluent Mobile's Dialog: a card on the page's ground, radius 24, a title and a message, and
 * full-width pill actions stacked under them. No close button; tapping the scrim cancels.
 */
export function MobileDialog({
  open,
  modal = true,
  onOpenChange,
  title,
  message,
  onOpenAutoFocus,
  children,
}: MobileDialogProps) {
  const container = usePortalContainer();
  return (
    <DialogPrimitive.Root modal={modal} open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal container={container}>
        <DialogPrimitive.Overlay className={overlayStyles} data-slot='mobile-dialog-overlay' />
        <DialogPrimitive.Content
          className='fixed inset-x-8 top-1/2 z-50 flex -translate-y-1/2 flex-col gap-3 rounded-[24px] bg-bg-default px-6 pt-6 pb-4 text-fg-primary shadow-floating outline-none data-[state=open]:animate-fade-in'
          data-skin='next'
          data-slot='mobile-dialog'
          onOpenAutoFocus={onOpenAutoFocus}
          {...(message ? {} : { 'aria-describedby': undefined })}
        >
          <DialogPrimitive.Title className='text-title text-fg-primary'>
            {title}
          </DialogPrimitive.Title>
          {message ? (
            <DialogPrimitive.Description className='text-body text-fg-secondary'>
              {message}
            </DialogPrimitive.Description>
          ) : null}
          <div className='flex flex-col gap-1 pt-3'>{children}</div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

export interface DialogActionProps extends React.ComponentPropsWithoutRef<'button'> {
  /** The way out, in fg/secondary with no fill. The confirm is inverse. */
  quiet?: boolean;
}

/** A 52pt pill action in a `MobileDialog`. */
export const DialogAction = React.forwardRef<HTMLButtonElement, DialogActionProps>(
  function DialogAction({ quiet = false, className, ...props }, ref) {
    return (
      <button
        className={cn(
          'flex h-13 w-full cursor-pointer items-center justify-center rounded-full px-6 text-title outline-none focus-visible:ring-2 focus-visible:ring-tone-ink',
          quiet
            ? 'text-fg-secondary active:bg-surface-default'
            : 'bg-surface-inverse text-fg-on-inverse active:bg-surface-inverse-muted',
          className
        )}
        ref={ref}
        type='button'
        {...props}
      />
    );
  }
);
