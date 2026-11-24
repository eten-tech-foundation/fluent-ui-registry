'use client';

import Link from 'next/link';
import * as React from 'react';

import { Badge } from '@/registry/web/ui/badge';
import { Button } from '@/registry/web/ui/button';

import { ChapterBars } from './chapter-bars';
import {
  books,
  type Chapter,
  chapterList,
  chapterName,
  completeCount,
  isAssigned,
  isStalled,
  type Member,
  passagesOf,
  percent,
  withNotes,
} from './data';
import { TeamRail } from './team-rail';
import { WorkSummary } from './work-summary';

/** The chapter the review example opens in. */
export const REVIEW_CHAPTER = 'mar-14';

/** Past this many books with chapters to assign, the rest are counted instead of named. */
const NAMED_BOOKS = 3;

const linkClass =
  'cursor-pointer rounded-sm text-fg-primary underline decoration-border-default underline-offset-4 outline-none hover:decoration-fg-primary focus-visible:ring-2 focus-visible:ring-tone-ink';

/** One kind of thing waiting on the manager: a count, what it is, which ones, and what to do. */
function AttentionRow({
  count,
  kind,
  action,
  children,
}: {
  count: React.ReactNode;
  kind: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <li className='grid grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-1 py-3 sm:grid-cols-[2.5rem_8rem_1fr_auto]'>
      <span className='flex'>{count}</span>
      <span className='text-label'>{kind}</span>
      <span className='col-span-3 col-start-1 row-start-2 min-w-0 text-body-sm text-fg-secondary sm:col-span-1 sm:col-start-auto sm:row-start-auto'>
        {children}
      </span>
      <span className='col-start-3 row-start-1 flex justify-end sm:col-start-auto sm:row-start-auto'>
        {action}
      </span>
    </li>
  );
}

/** What's waiting on the manager, one row per kind: notes to review, quiet chapters, unassigned. */
function NeedsAttention({
  chapters,
  onOpen,
  onBook,
  onAssign,
}: {
  chapters: Chapter[];
  onOpen: (chapter: Chapter) => void;
  onBook: (book: string, numbers: number[]) => void;
  onAssign: (chapters: Chapter[]) => void;
}) {
  const notes = withNotes(chapters);
  const noteCount = notes.reduce((sum, { passage }) => sum + (passage.notes ?? 0), 0);
  const noted = [...new Map(notes.map(({ chapter }) => [chapter.id, chapter])).values()];
  const stalled = chapters.filter(isStalled).sort((a, b) => b.idleDays - a.idleDays);
  const unassigned = chapters.filter(chapter => !isAssigned(chapter));
  const unassignedBooks = books
    .map(book => ({ book, rows: unassigned.filter(chapter => chapter.book === book) }))
    .filter(entry => entry.rows.length > 0);
  const named = unassignedBooks.slice(0, NAMED_BOOKS);
  const more = unassignedBooks.length - named.length;

  return (
    <section className='flex flex-col gap-1'>
      <h2 className='flex'>
        <span className='text-overline text-fg-secondary'>Needs your attention</span>
      </h2>
      {notes.length + stalled.length + unassigned.length === 0 ? (
        <p className='py-3 text-body-sm text-fg-secondary'>Nothing needs you right now.</p>
      ) : (
        <ul className='flex flex-col divide-y divide-border-subtle'>
          {notes.length > 0 ? (
            <AttentionRow
              action={
                <Button asChild size='sm' variant='outline'>
                  <Link href='/examples/passage'>Review</Link>
                </Button>
              }
              count={<Badge tone='info'>{notes.length}</Badge>}
              kind='To review'
            >
              {noteCount} community notes on {notes.length} passages · {chapterList(noted)}
            </AttentionRow>
          ) : null}
          {stalled.length > 0 ? (
            <AttentionRow count={<Badge tone='warning'>{stalled.length}</Badge>} kind='Gone quiet'>
              {stalled.map((chapter, i) => (
                <React.Fragment key={chapter.id}>
                  {i > 0 ? ' · ' : null}
                  <button className={linkClass} type='button' onClick={() => onOpen(chapter)}>
                    {chapterName(chapter)}
                  </button>{' '}
                  {chapter.idleDays} days
                </React.Fragment>
              ))}
            </AttentionRow>
          ) : null}
          {unassigned.length > 0 ? (
            <AttentionRow
              action={
                <Button size='sm' variant='outline' onClick={() => onAssign(unassigned)}>
                  Assign
                </Button>
              }
              count={<Badge variant='outline'>{unassigned.length}</Badge>}
              kind='Not assigned'
            >
              {named.map(({ book, rows }, i) => (
                <React.Fragment key={book}>
                  {i > 0 ? ', ' : null}
                  <button
                    className={linkClass}
                    type='button'
                    onClick={() =>
                      onBook(
                        book,
                        rows.map(chapter => chapter.number)
                      )
                    }
                  >
                    {chapterList(rows)}
                  </button>
                </React.Fragment>
              ))}
              {more > 0 ? `, and ${more} more books` : null}
            </AttentionRow>
          ) : null}
        </ul>
      )}
    </section>
  );
}

/** A book's row: a column per chapter, how much is done, and what it's waiting on. */
function BookRow({
  book,
  chapters,
  onOpen,
}: {
  book: string;
  chapters: Chapter[];
  onOpen: () => void;
}) {
  const passages = passagesOf(chapters).length;
  const complete = completeCount(chapters);
  const done = chapters.filter(chapter => chapter.status === 'complete').length;
  const unassigned = chapters.filter(chapter => !isAssigned(chapter)).length;
  const stalled = chapters.filter(isStalled).length;

  const [status, danger] =
    stalled > 0
      ? [`${stalled} gone quiet`, true]
      : unassigned === chapters.length
        ? ['No chapters assigned yet', false]
        : unassigned > 0
          ? [`${unassigned} not assigned`, false]
          : [`${done} of ${chapters.length} chapters complete`, false];

  return (
    <button
      className='grid w-full cursor-pointer grid-cols-[1fr_auto] items-center gap-x-6 gap-y-3 rounded-box px-3 py-3 text-start outline-none hover:bg-surface-default focus-visible:ring-2 focus-visible:ring-tone-ink sm:grid-cols-[9rem_1fr_9rem]'
      type='button'
      onClick={onOpen}
    >
      <span className='flex flex-col'>
        <span className='text-title'>{book}</span>
        <span className='text-meta text-fg-secondary'>
          {chapters.length} chapters · {passages} passages
        </span>
      </span>
      <ChapterBars
        className='col-span-2 row-start-2 sm:col-span-1 sm:row-start-auto'
        chapters={chapters}
        label={`${book}, a column per chapter by stage`}
      />
      <span className='flex flex-col items-end text-end'>
        <span className='text-title tabular-nums'>{percent(complete, passages)}%</span>
        <span
          className={danger ? 'text-meta text-tone-ink' : 'text-meta text-fg-secondary'}
          data-tone={danger ? 'danger' : undefined}
        >
          {status}
        </span>
      </span>
    </button>
  );
}

export function ProjectOverview({
  chapters,
  team,
  onOpen,
  onBook,
  onAssign,
  onManageTeam,
}: {
  chapters: Chapter[];
  team: Member[];
  onOpen: (chapter: Chapter) => void;
  /** Opens a book, with some of its chapters picked. */
  onBook: (book: string, numbers?: number[]) => void;
  onAssign: (chapters: Chapter[]) => void;
  onManageTeam: () => void;
}) {
  return (
    <div className='grid gap-10 xl:grid-cols-[1fr_20rem]'>
      <div className='flex min-w-0 flex-col gap-10'>
        <NeedsAttention chapters={chapters} onAssign={onAssign} onBook={onBook} onOpen={onOpen} />
        <WorkSummary chapters={chapters} />
        <section className='flex flex-col gap-2'>
          <h2 className='flex items-baseline gap-2'>
            <span className='text-title'>Books</span>
            <span className='text-body-sm text-fg-secondary'>A column per chapter</span>
          </h2>
          <div className='-mx-3 flex flex-col'>
            {books.map(book => (
              <BookRow
                key={book}
                book={book}
                chapters={chapters.filter(chapter => chapter.book === book)}
                onOpen={() => onBook(book)}
              />
            ))}
          </div>
        </section>
      </div>
      <TeamRail chapters={chapters} team={team} onManage={onManageTeam} />
    </div>
  );
}
