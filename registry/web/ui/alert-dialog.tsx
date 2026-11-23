'use client';

import { AlertDialog as AlertDialogPrimitive } from 'radix-ui';
import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import { usePortalContainer } from '@/registry/web/lib/scope';
import type { Tone } from '@/registry/web/lib/tone';
import { buttonVariants } from '@/registry/web/ui/button-variants';
import { dialogPanelStyles, overlayStyles } from '@/registry/web/ui/dialog';

export function AlertDialog(
  props: React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Root>
) {
  return <AlertDialogPrimitive.Root data-slot='alert-dialog' {...props} />;
}

export const AlertDialogTrigger = React.forwardRef<
  React.ComponentRef<typeof AlertDialogPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Trigger>
>(function AlertDialogTrigger(props, ref) {
  return <AlertDialogPrimitive.Trigger data-slot='alert-dialog-trigger' ref={ref} {...props} />;
});

export const AlertDialogContent = React.forwardRef<
  React.ComponentRef<typeof AlertDialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Content>
>(function AlertDialogContent({ className, ...props }, ref) {
  const container = usePortalContainer();
  return (
    <AlertDialogPrimitive.Portal container={container}>
      <AlertDialogPrimitive.Overlay className={overlayStyles} data-slot='alert-dialog-overlay' />
      <AlertDialogPrimitive.Content
        className={cn(dialogPanelStyles, className)}
        data-slot='alert-dialog-content'
        ref={ref}
        {...props}
      />
    </AlertDialogPrimitive.Portal>
  );
});

export const AlertDialogHeader = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<'div'>
>(function AlertDialogHeader({ className, ...props }, ref) {
  return (
    <div
      className={cn('flex flex-col gap-1.5', className)}
      data-slot='alert-dialog-header'
      ref={ref}
      {...props}
    />
  );
});

export const AlertDialogFooter = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<'div'>
>(function AlertDialogFooter({ className, ...props }, ref) {
  return (
    <div
      className={cn('flex flex-col-reverse gap-2 sm:flex-row sm:justify-end', className)}
      data-slot='alert-dialog-footer'
      ref={ref}
      {...props}
    />
  );
});

export const AlertDialogTitle = React.forwardRef<
  React.ComponentRef<typeof AlertDialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Title>
>(function AlertDialogTitle({ className, ...props }, ref) {
  return (
    <AlertDialogPrimitive.Title
      className={cn('text-title text-fg-primary', className)}
      data-slot='alert-dialog-title'
      ref={ref}
      {...props}
    />
  );
});

export const AlertDialogDescription = React.forwardRef<
  React.ComponentRef<typeof AlertDialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Description>
>(function AlertDialogDescription({ className, ...props }, ref) {
  return (
    <AlertDialogPrimitive.Description
      className={cn('text-body text-fg-secondary', className)}
      data-slot='alert-dialog-description'
      ref={ref}
      {...props}
    />
  );
});

export const AlertDialogAction = React.forwardRef<
  React.ComponentRef<typeof AlertDialogPrimitive.Action>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Action> & { tone?: Tone }
>(function AlertDialogAction({ className, tone, ...props }, ref) {
  return (
    <AlertDialogPrimitive.Action
      className={cn(buttonVariants({ variant: 'solid' }), className)}
      data-slot='alert-dialog-action'
      data-tone={tone}
      ref={ref}
      {...props}
    />
  );
});

export const AlertDialogCancel = React.forwardRef<
  React.ComponentRef<typeof AlertDialogPrimitive.Cancel>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Cancel>
>(function AlertDialogCancel({ className, ...props }, ref) {
  return (
    <AlertDialogPrimitive.Cancel
      className={cn(buttonVariants({ variant: 'outline' }), className)}
      data-slot='alert-dialog-cancel'
      ref={ref}
      {...props}
    />
  );
});
