'use client';

import { motion, useReducedMotion } from 'motion/react';
import { Dialog as DialogPrimitive } from 'radix-ui';
import * as React from 'react';

import { duration, easing } from '@/registry/web/lib/motion';
import { usePortalContainer } from '@/registry/web/lib/scope';
import { overlayStyles } from '@/registry/web/ui/dialog';

import './next-type.css';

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

/**
 * After Fluent Mobile's BottomSheet: on the page's own ground, radius 24 at the top, a 40×4 handle,
 * the title, and rows that rise from the bottom, up to 90% of the screen.
 */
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
            className='fixed inset-x-0 bottom-0 z-50 flex max-h-[90%] flex-col gap-2 rounded-t-[24px] bg-bg-default px-4 pt-3 pb-8 text-fg-primary shadow-floating outline-none'
            data-skin='next'
            data-slot='bottom-sheet'
            initial={reduced || !modal ? false : { y: '100%' }}
            transition={{ duration: duration.enter / 1000, ease: easing.standard }}
          >
            <span aria-hidden className='flex shrink-0 justify-center pb-2'>
              <span className='h-1 w-10 rounded-full bg-fg-inactive' />
            </span>
            <DialogPrimitive.Title className='px-4 py-2 text-title text-fg-primary'>
              {title}
            </DialogPrimitive.Title>
            {/* Fluent Mobile's sheets have no line under the title; it's read out, not drawn. */}
            {description ? (
              <DialogPrimitive.Description className='sr-only'>
                {description}
              </DialogPrimitive.Description>
            ) : null}
            <div className='min-h-0 flex-1 overflow-y-auto'>{children}</div>
          </motion.div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
