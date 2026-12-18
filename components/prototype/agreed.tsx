'use client';

import { SealCheckIcon } from '@phosphor-icons/react';
import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';

import type { Agreement } from './define';
import { formatNoteDate, NoteByline } from './note';

export interface AgreedBadgeProps extends React.ComponentPropsWithoutRef<'span'> {
  agreed: Agreement;
}

/** An agreed screen's mark beside its name on the canvas, with who agreed and when on hover. */
export function AgreedBadge({ agreed, className, ...props }: AgreedBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1 rounded-chip bg-tone-tint px-1.5 text-meta leading-5 text-tone-ink',
        className
      )}
      data-slot='agreed-badge'
      data-tone='success'
      title={`Agreed by ${agreed.by}, ${formatNoteDate(agreed.date)}`}
      {...props}
    >
      <SealCheckIcon aria-hidden className='size-3.5' weight='fill' />
      Agreed
    </span>
  );
}

export interface AgreedCardProps extends React.ComponentPropsWithoutRef<'div'> {
  agreed: Agreement;
}

/** The Inspector's word on an agreed screen: it's the direction, and who agreed and when. */
export function AgreedCard({ agreed, className, ...props }: AgreedCardProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-1.5 rounded-box bg-tone-tint p-3 text-body-sm text-tone-ink',
        className
      )}
      data-slot='agreed-card'
      data-tone='success'
      {...props}
    >
      <span className='flex items-center gap-1.5 text-overline'>
        <SealCheckIcon aria-hidden className='size-4' weight='fill' />
        Agreed
      </span>
      <NoteByline note={agreed} />
      <p className='text-fg-primary'>The direction: build it as drawn.</p>
    </div>
  );
}
