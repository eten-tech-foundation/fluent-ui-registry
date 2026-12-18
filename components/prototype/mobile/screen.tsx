'use client';

import { ArrowLeftIcon } from '@phosphor-icons/react';
import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import { IconButton } from '@/registry/web/ui/icon-button';

import { useProto } from '../provider';

export interface ScreenHeaderProps extends Omit<React.ComponentPropsWithoutRef<'header'>, 'title'> {
  title: React.ReactNode;
  /** Small text above the title, like the book a passage is in. */
  eyebrow?: React.ReactNode;
  /** Buttons at the end of the header. */
  actions?: React.ReactNode;
  /** Hides the back arrow even when there's somewhere to go back to. */
  hideBack?: boolean;
}

/** After Fluent Mobile's ScreenHeader: a back arrow, the title, and actions at the end. */
export function ScreenHeader({
  title,
  eyebrow,
  actions,
  hideBack = false,
  className,
  ...props
}: ScreenHeaderProps) {
  const { stack, back } = useProto();
  const canGoBack = !hideBack && stack.length > 1;
  return (
    <header
      className={cn(
        'flex min-h-14 shrink-0 items-center gap-1 px-2',
        !canGoBack && 'ps-5',
        className
      )}
      data-slot='screen-header'
      {...props}
    >
      {canGoBack ? (
        <IconButton label='Back' tooltip={false} onClick={back}>
          <ArrowLeftIcon className='rtl:-scale-x-100' />
        </IconButton>
      ) : null}
      <div className='flex min-w-0 flex-1 flex-col px-1'>
        {eyebrow ? <span className='truncate text-meta text-fg-secondary'>{eyebrow}</span> : null}
        <h1 className='truncate text-title text-fg-primary'>{title}</h1>
      </div>
      {actions ? <div className='flex shrink-0 items-center gap-1'>{actions}</div> : null}
    </header>
  );
}

export interface MobileScreenProps extends React.ComponentPropsWithoutRef<'div'> {
  header?: React.ReactNode;
  /** Pinned under the scrolling content, like a primary action. */
  footer?: React.ReactNode;
}

/** A phone screen: a header, content that scrolls, and an optional footer. */
export function MobileScreen({ header, footer, className, children, ...props }: MobileScreenProps) {
  return (
    <div className='flex h-full flex-col bg-bg-default text-fg-primary' data-slot='mobile-screen'>
      {header}
      <div className={cn('min-h-0 flex-1 overflow-y-auto px-5 pb-6', className)} {...props}>
        {children}
      </div>
      {footer ? (
        <div className='shrink-0 border-t border-border-subtle bg-bg-default px-5 py-3'>
          {footer}
        </div>
      ) : null}
    </div>
  );
}
