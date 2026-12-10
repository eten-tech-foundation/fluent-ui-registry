'use client';

import { ArrowRightIcon } from '@phosphor-icons/react';
import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import { Avatar, AvatarFallback } from '@/registry/web/ui/avatar';

export interface AttentionCardProps extends Omit<
  React.ComponentPropsWithoutRef<'button'>,
  'title' | 'aria-label'
> {
  /** What kind of thing needs me, like "Changes requested". */
  eyebrow: string;
  /** Who or what, as a sentence, like "Ravi left 3 notes on your Mark 14". */
  title: string;
  /** What to do about it, like "Make changes". */
  actionLabel: string;
  /** Initials of the people involved. The first few overlap. */
  faces?: readonly string[];
  /** The card's name. Defaults to "Changes requested. Ravi left 3 notes on your Mark 14. Make changes." */
  label?: string;
}

/**
 * Something on Fluent Mobile's Home that needs me, told as a sentence: who or what, then what to
 * do about it. The whole card is one button.
 */
export const AttentionCard = React.forwardRef<HTMLButtonElement, AttentionCardProps>(
  function AttentionCard(
    {
      eyebrow,
      title,
      actionLabel,
      faces = [],
      label = `${eyebrow}. ${title}. ${actionLabel}.`,
      className,
      ...props
    },
    ref
  ) {
    return (
      <button
        aria-label={label}
        className={cn(
          'flex w-full cursor-pointer flex-col gap-2 rounded-[var(--radius-scale-md)] bg-surface-default p-4 text-start transition-opacity duration-press ease-standard outline-none focus-visible:ring-2 focus-visible:ring-tone-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg-default active:opacity-70',
          className
        )}
        data-slot='attention-card'
        ref={ref}
        type='button'
        {...props}
      >
        <span className='flex items-center gap-2'>
          <span className='size-2 shrink-0 rounded-full bg-accent-primary' />
          <span className='truncate text-meta text-fg-secondary'>{eyebrow}</span>
        </span>
        <span className='flex items-center gap-3'>
          <span className='line-clamp-3 flex-1 text-body text-fg-primary'>{title}</span>
          {faces.length > 0 ? (
            <span aria-hidden className='flex'>
              {faces.map((initials, i) => (
                <Avatar
                  key={`${initials}-${i}`}
                  className={cn(
                    'size-9 text-[13px] ring-2 ring-surface-default',
                    i > 0 && '-ms-2.5'
                  )}
                >
                  <AvatarFallback>{initials}</AvatarFallback>
                </Avatar>
              ))}
            </span>
          ) : null}
        </span>
        <span className='flex items-center gap-1 text-label text-accent-primary'>
          {actionLabel}
          <ArrowRightIcon aria-hidden className='size-5 rtl:-scale-x-100' />
        </span>
      </button>
    );
  }
);
