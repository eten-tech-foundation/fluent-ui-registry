'use client';

import { CaretRightIcon, DotsThreeIcon } from '@phosphor-icons/react';
import { Slot } from 'radix-ui';
import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';

/** Pass a translated `aria-label`, like "Breadcrumb", to name the trail for screen readers. */
export const Breadcrumb = React.forwardRef<HTMLElement, React.ComponentPropsWithoutRef<'nav'>>(
  function Breadcrumb(props, ref) {
    return <nav data-slot='breadcrumb' ref={ref} {...props} />;
  }
);

export const BreadcrumbList = React.forwardRef<
  HTMLOListElement,
  React.ComponentPropsWithoutRef<'ol'>
>(function BreadcrumbList({ className, ...props }, ref) {
  return (
    <ol
      className={cn(
        'flex flex-wrap items-center gap-1.5 text-body-sm text-fg-secondary',
        className
      )}
      data-slot='breadcrumb-list'
      ref={ref}
      {...props}
    />
  );
});

export const BreadcrumbItem = React.forwardRef<HTMLLIElement, React.ComponentPropsWithoutRef<'li'>>(
  function BreadcrumbItem({ className, ...props }, ref) {
    return (
      <li
        className={cn('inline-flex items-center gap-1.5', className)}
        data-slot='breadcrumb-item'
        ref={ref}
        {...props}
      />
    );
  }
);

export const BreadcrumbLink = React.forwardRef<
  HTMLAnchorElement,
  React.ComponentPropsWithoutRef<'a'> & { asChild?: boolean }
>(function BreadcrumbLink({ asChild = false, className, ...props }, ref) {
  const Comp = asChild ? Slot.Root : 'a';
  return (
    <Comp
      className={cn(
        'rounded-chip transition-colors duration-release hover:text-fg-primary focus-visible:ring-2 focus-visible:ring-tone-ink focus-visible:outline-none',
        className
      )}
      data-slot='breadcrumb-link'
      ref={ref}
      {...props}
    />
  );
});

export const BreadcrumbPage = React.forwardRef<
  HTMLSpanElement,
  React.ComponentPropsWithoutRef<'span'>
>(function BreadcrumbPage({ className, ...props }, ref) {
  return (
    <span
      aria-current='page'
      className={cn('text-fg-primary', className)}
      data-slot='breadcrumb-page'
      ref={ref}
      {...props}
    />
  );
});

export const BreadcrumbSeparator = React.forwardRef<
  HTMLLIElement,
  React.ComponentPropsWithoutRef<'li'>
>(function BreadcrumbSeparator({ children, className, ...props }, ref) {
  return (
    <li
      aria-hidden='true'
      className={cn('text-fg-inactive [&>svg]:size-3.5', className)}
      data-slot='breadcrumb-separator'
      role='presentation'
      ref={ref}
      {...props}
    >
      {children ?? <CaretRightIcon className='rtl:-scale-x-100' />}
    </li>
  );
});

export const BreadcrumbEllipsis = React.forwardRef<
  HTMLSpanElement,
  React.ComponentPropsWithoutRef<'span'>
>(function BreadcrumbEllipsis({ className, ...props }, ref) {
  return (
    <span
      aria-hidden='true'
      className={cn('flex size-5 items-center justify-center', className)}
      data-slot='breadcrumb-ellipsis'
      role='presentation'
      ref={ref}
      {...props}
    >
      <DotsThreeIcon className='size-4' weight='bold' />
    </span>
  );
});
