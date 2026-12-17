'use client';

import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import type { Tone } from '@/registry/web/lib/tone';
import { Avatar, AvatarFallback, type AvatarProps, avatarFace } from '@/registry/web/ui/avatar';
import { Button } from '@/registry/web/ui/button';

import type { NoteDef, NoteKind } from './define';

export const noteTones: Record<NoteKind, { tone: Tone; label: string }> = {
  question: { tone: 'info', label: 'Question' },
  todo: { tone: 'warning', label: 'To do' },
  decision: { tone: 'success', label: 'Decision' },
  note: { tone: 'neutral', label: 'Note' },
  new: { tone: 'info', label: 'New' },
  backlog: { tone: 'neutral', label: 'Backlog' },
};

/** The first letters of the first and last names: "Chad W" is CW, "Thomas" is T. */
export function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const first = [...(words[0] ?? '')][0] ?? '';
  const last = words.length > 1 ? ([...words.at(-1)!][0] ?? '') : '';
  return (first + last).toUpperCase();
}

// A bare `YYYY-MM-DD` is read as UTC, so formatting it in UTC keeps it from slipping a day.
const dayFormat = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

/** `2026-12-17` as "Dec 17, 2026". Anything that isn't a date comes back as it was. */
export function formatNoteDate(date: string): string {
  const day = new Date(`${date}T00:00:00Z`);
  return Number.isNaN(day.getTime()) ? date : dayFormat.format(day);
}

export interface NoteAvatarProps extends Omit<AvatarProps, 'name' | 'seed' | 'children'> {
  /** The author, as a note's `by` names them. */
  person: string;
}

/**
 * The author's initials on the hue their generated face would have, so each person keeps one
 * color across every note and the Gaps filter.
 */
export function NoteAvatar({ person, style, ...props }: NoteAvatarProps) {
  const { face, ink } = avatarFace(person);
  return (
    <Avatar style={{ backgroundColor: face, color: ink, ...style }} {...props}>
      <AvatarFallback className='font-semibold'>{initialsOf(person)}</AvatarFallback>
    </Avatar>
  );
}

export interface NoteBylineProps extends React.ComponentPropsWithoutRef<'span'> {
  note: Pick<NoteDef, 'by' | 'date'>;
  /** Writes the name after the initials. Without it, the name is the avatar's label and tooltip. */
  showName?: boolean;
  avatarSize?: AvatarProps['size'];
}

/** Who wrote a note and the day: their initials, their name, then the date. */
export function NoteByline({
  note,
  showName = true,
  avatarSize = 'sm',
  className,
  ...props
}: NoteBylineProps) {
  return (
    <span className={cn('inline-flex min-w-0 items-center gap-[0.5em]', className)} {...props}>
      <NoteAvatar
        aria-hidden={showName || undefined}
        label={showName ? undefined : note.by}
        person={note.by}
        size={avatarSize}
        title={showName ? undefined : note.by}
      />
      {showName ? (
        <>
          <span className='truncate'>{note.by}</span>
          <span aria-hidden>·</span>
        </>
      ) : null}
      <time className='shrink-0 tabular-nums' dateTime={note.date}>
        {formatNoteDate(note.date)}
      </time>
    </span>
  );
}

export interface NoteAuthorFilterProps {
  authors: readonly { name: string; count: number }[];
  /** Every note, for the Everyone button's count. */
  total: number;
  /** The author shown, or null for everyone. */
  value: string | null;
  onValueChange: (value: string | null) => void;
}

/** Narrows a list of notes to one person's. */
export function NoteAuthorFilter({ authors, total, value, onValueChange }: NoteAuthorFilterProps) {
  return (
    <div aria-label='Notes by' className='flex flex-wrap gap-1.5' role='group'>
      <Button
        aria-pressed={value === null}
        size='sm'
        variant={value === null ? 'inverse' : 'outline'}
        onClick={() => onValueChange(null)}
      >
        Everyone · {total}
      </Button>
      {authors.map(author => (
        <Button
          aria-pressed={value === author.name}
          className='ps-1.5'
          key={author.name}
          size='sm'
          variant={value === author.name ? 'inverse' : 'outline'}
          onClick={() => onValueChange(author.name)}
        >
          <NoteAvatar aria-hidden person={author.name} size={20} />
          {author.name} · {author.count}
        </Button>
      ))}
    </div>
  );
}
