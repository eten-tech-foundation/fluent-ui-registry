'use client';

import { CaretRightIcon } from '@phosphor-icons/react';
import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import { phaseOf, type StageOrStatus, stageOfAny } from '@/registry/web/lib/workflow';
import { Avatar } from '@/registry/web/ui/avatar';

export interface AttentionCardProps extends Omit<
  React.ComponentPropsWithoutRef<'button'>,
  'title' | 'aria-label'
> {
  /** What kind of thing needs me, like "Changes requested". */
  eyebrow: string;
  /**
   * What to do, as a sentence that names the action, like "Hear Ravi's 3 comments on Mark 14".
   * The whole card does it; there's no separate action line.
   */
  title: string;
  /**
   * Read after the title, for screen readers only, when the title doesn't already say what the
   * card does.
   */
  actionLabel?: string;
  /** Names of the people involved, drawn as their account faces. The first few overlap. */
  faces?: readonly string[];
  /**
   * The workflow stage the card is about, like Peer Check for "Ready to send". The card turns into
   * a banner in that stage's phase color.
   */
  stage?: StageOrStatus;
  /**
   * A 16px icon before the eyebrow, in place of the dot, that says what the stage is about in a
   * way anyone can read, like a chat bubble for Peer Check. It takes the eyebrow's color.
   */
  icon?: React.ReactNode;
  /**
   * A small picture at the start, like the cover of the passage the card opens. With it, the card
   * opens a piece of work rather than asking for something: the eyebrow says where it stands and
   * the title names it, and `actionLabel` says what opening it does.
   */
  media?: React.ReactNode;
  /** The card's name. Defaults to the eyebrow, title and action label as sentences. */
  label?: string;
}

/**
 * Something on Fluent Mobile's Home that needs me: what kind of thing, then what to do, as one
 * sentence. The whole card is one button, with a chevron at its end like a row. Give it a `stage`
 * and it becomes that stage's banner, in the phase tint and the phase's text color; give it an
 * `icon` to say what the stage is about. Give it `media`, like a cover, and it opens that piece of
 * work instead, as Next up does: the same card, so Home reads as one list.
 */
export const AttentionCard = React.forwardRef<HTMLButtonElement, AttentionCardProps>(
  function AttentionCard(
    {
      eyebrow,
      title,
      actionLabel,
      faces = [],
      stage,
      icon,
      media,
      label = [eyebrow, title, actionLabel].filter(Boolean).join('. ') + '.',
      className,
      ...props
    },
    ref
  ) {
    return (
      <button
        aria-label={label}
        className={cn(
          'flex w-full cursor-pointer items-center gap-3 rounded-[var(--radius-scale-md)] bg-surface-default p-4 text-start transition-opacity duration-press ease-standard outline-none focus-visible:ring-2 focus-visible:ring-tone-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg-default active:opacity-70',
          stage && 'bg-phase-tint',
          media != null && 'gap-4 p-3 pe-4',
          className
        )}
        data-phase={stage ? phaseOf(stage) : undefined}
        data-stage={stage ? stageOfAny(stage) : undefined}
        data-slot='attention-card'
        ref={ref}
        type='button'
        {...props}
      >
        {media != null ? (
          <span aria-hidden className='w-16 shrink-0' data-slot='attention-card-media'>
            {media}
          </span>
        ) : null}
        <span className='flex min-w-0 flex-1 flex-col gap-1.5'>
          <span
            className={cn(
              'flex items-center gap-2',
              stage ? 'text-fg-primary' : 'text-fg-secondary'
            )}
          >
            {icon ? (
              <span
                aria-hidden
                className={cn('flex shrink-0 [&_svg]:size-4', stage && 'text-phase-vivid')}
              >
                {icon}
              </span>
            ) : stage || media != null ? null : (
              <span className='size-2 shrink-0 rounded-full bg-accent-primary' />
            )}
            <span className='truncate text-meta'>{eyebrow}</span>
          </span>
          <span className='line-clamp-3 text-body text-fg-primary'>{title}</span>
        </span>
        {faces.length > 0 ? (
          <span aria-hidden className='flex shrink-0'>
            {faces.map((name, i) => (
              <Avatar
                key={`${name}-${i}`}
                className={cn(
                  'ring-2',
                  stage ? 'ring-phase-tint' : 'ring-surface-default',
                  i > 0 && '-ms-2.5'
                )}
                name={name}
                size={36}
              />
            ))}
          </span>
        ) : null}
        <span
          aria-hidden
          className={cn(
            'flex size-9 shrink-0 items-center justify-center rounded-full bg-bg-default',
            stage ? 'text-phase-vivid' : 'text-fg-primary'
          )}
        >
          <CaretRightIcon className='size-5 rtl:-scale-x-100' weight='bold' />
        </span>
      </button>
    );
  }
);
