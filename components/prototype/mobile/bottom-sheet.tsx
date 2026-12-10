'use client';

import { motion, useReducedMotion } from 'motion/react';
import { Dialog as DialogPrimitive } from 'radix-ui';
import * as React from 'react';

import { duration, easing } from '@/registry/web/lib/motion';
import { usePortalContainer } from '@/registry/web/lib/scope';
import { overlayStyles } from '@/registry/web/ui/dialog';

export interface BottomSheetProps {
  open: boolean;
  /** Off for a still: no focus trap, no hiding the rest of the page, and no backdrop. */
  modal?: boolean;
  onOpenChange: (open: boolean) => void;
  title: React.ReactNode;
  description?: React.ReactNode;
  onOpenAutoFocus?: (event: Event) => void;
  children: React.ReactNode;
}

/** After Fluent Mobile's BottomSheet: a grabber, a title, and content that rises from the bottom. */
export function BottomSheet({
  open,
  modal = true,
  onOpenChange,
  title,
  description,
  onOpenAutoFocus,
  children,
}: BottomSheetProps) {
  const container = usePortalContainer();
  const reduced = useReducedMotion();
  return (
    <DialogPrimitive.Root modal={modal} open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal container={container}>
        <DialogPrimitive.Overlay className={overlayStyles} data-slot='bottom-sheet-overlay' />
        <DialogPrimitive.Content
          asChild
          onOpenAutoFocus={onOpenAutoFocus}
          {...(description ? {} : { 'aria-describedby': undefined })}
        >
          <motion.div
            animate={{ y: 0 }}
            className='fixed inset-x-0 bottom-0 z-50 flex max-h-[85%] flex-col rounded-t-panel bg-surface-highlight pb-5 text-fg-primary shadow-floating outline-none'
            data-slot='bottom-sheet'
            initial={reduced || !modal ? false : { y: '100%' }}
            transition={{ duration: duration.enter / 1000, ease: easing.standard }}
          >
            <span
              aria-hidden
              className='mx-auto mt-2.5 mb-1 h-1 w-9 shrink-0 rounded-full bg-fg-inactive'
            />
            <div className='flex flex-col gap-1 px-5 pt-2 pb-3'>
              <DialogPrimitive.Title className='text-title text-fg-primary'>
                {title}
              </DialogPrimitive.Title>
              {description ? (
                <DialogPrimitive.Description className='text-body-sm text-fg-secondary'>
                  {description}
                </DialogPrimitive.Description>
              ) : null}
            </div>
            <div className='min-h-0 flex-1 overflow-y-auto px-5'>{children}</div>
          </motion.div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
