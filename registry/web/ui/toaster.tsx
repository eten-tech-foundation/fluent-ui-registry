'use client';

import * as React from 'react';
import { type ExternalToast, Toaster as Sonner, toast as sonnerToast } from 'sonner';

/**
 * Fluent toasts go to their own toaster, so they never show up twice in an app that already
 * mounts a Sonner toaster of its own.
 */
const toasterId = 'fluent';

type Message = Parameters<typeof sonnerToast>[0];

function route(data?: ExternalToast): ExternalToast {
  return { toasterId, ...data };
}

export const toast = Object.assign(
  (message: Message, data?: ExternalToast) => sonnerToast(message, route(data)),
  {
    success: (message: Message, data?: ExternalToast) => sonnerToast.success(message, route(data)),
    info: (message: Message, data?: ExternalToast) => sonnerToast.info(message, route(data)),
    warning: (message: Message, data?: ExternalToast) => sonnerToast.warning(message, route(data)),
    error: (message: Message, data?: ExternalToast) => sonnerToast.error(message, route(data)),
    loading: (message: Message, data?: ExternalToast) => sonnerToast.loading(message, route(data)),
    message: (message: Message, data?: ExternalToast) => sonnerToast.message(message, route(data)),
    custom: (jsx: Parameters<typeof sonnerToast.custom>[0], data?: ExternalToast) =>
      sonnerToast.custom(jsx, route(data)),
    promise: <T,>(
      promise: Parameters<typeof sonnerToast.promise<T>>[0],
      data?: Parameters<typeof sonnerToast.promise<T>>[1]
    ) => sonnerToast.promise<T>(promise, { toasterId, ...data }),
    dismiss: sonnerToast.dismiss,
  }
);

/** Mount once inside the FluentScope. Call `toast()` from anywhere. */
export function Toaster({ toastOptions, ...props }: React.ComponentPropsWithoutRef<typeof Sonner>) {
  return (
    <Sonner
      gap={8}
      id={toasterId}
      position='bottom-right'
      toastOptions={{
        unstyled: true,
        ...toastOptions,
        classNames: {
          toast:
            'group pointer-events-auto flex w-(--width) items-center gap-3 rounded-box bg-surface-inverse p-4 text-fg-on-inverse shadow-floating',
          title: 'text-label',
          description: 'text-body-sm opacity-80',
          icon: '[&_svg]:size-4',
          error: '[&_[data-icon]]:text-[var(--sys-cat-red)]',
          actionButton:
            'ms-auto shrink-0 cursor-pointer rounded-control bg-fg-on-inverse px-3 py-1 text-label text-surface-inverse',
          cancelButton:
            'shrink-0 cursor-pointer rounded-control px-3 py-1 text-label text-fg-on-inverse hover:bg-[color-mix(in_oklab,var(--sys-fg-on-inverse)_12%,transparent)]',
          closeButton: 'text-fg-on-inverse',
          ...toastOptions?.classNames,
        },
      }}
      {...props}
    />
  );
}
