'use client';

import { CaretRightIcon, RowsIcon, SquaresFourIcon } from '@phosphor-icons/react';
import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import { fillsTotal, type Stage, stageOf } from '@/registry/web/lib/workflow';
import { Avatar } from '@/registry/web/ui/avatar';
import { Checkbox } from '@/registry/web/ui/checkbox';
import { CoverFace, PassageCover } from '@/registry/web/ui/cover';
import { CountBar, SegmentedBarLegend } from '@/registry/web/ui/segmented-bar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/registry/web/ui/select';
import { StageColumnPicker } from '@/registry/web/ui/stage-columns';
import { StageLabel } from '@/registry/web/ui/stage-label';
import { StageRing } from '@/registry/web/ui/stage-ring';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/registry/web/ui/table';
import { Tabs, TabsList, TabsTrigger } from '@/registry/web/ui/tabs';

import {
  type Chapter,
  chapterName,
  chapterRing,
  chapterSegments,
  completeCount,
  draftedVerses,
  fillsOf,
  memberName,
  type Milestone,
  type Passage,
  passageFills,
  passageRing,
  passagesOf,
  passageStage,
  peopleLine,
  percent,
  progressLine,
  stageSegments,
  statusLabels,
  verseRange,
} from '../data';
import type { Display } from './use-project';

export type BookView = 'grid' | 'list';

/** What the rail shows: a chapter by id, or a passage as `mar-13@1`. Empty when it's closed. */
export function parseRail(rail: string): { chapterId: string; start?: number } | null {
  if (!rail) return null;
  const [chapterId = '', start] = rail.split('@');
  return { chapterId, start: start ? Number(start) : undefined };
}

export function passageKey(chapter: Chapter, passage: Passage): string {
  return `${chapter.id}@${passage.start}`;
}

/** The headline count: passages in Pericope, chapters in Standard. */
export function summaryLine(chapters: Chapter[], display: Display) {
  if (display === 'standard') {
    const done = chapters.filter(chapter => chapter.status === 'complete').length;
    return {
      percent: percent(done, chapters.length),
      line: `complete · ${done} of ${chapters.length} chapters`,
    };
  }
  const total = passagesOf(chapters).length;
  const done = completeCount(chapters);
  return { percent: percent(done, total), line: `complete · ${done} of ${total} passages` };
}

export function ViewSwitch({ view, onView }: { view: BookView; onView: (view: BookView) => void }) {
  return (
    <Tabs value={view} variant='segmented' onValueChange={value => onView(value as BookView)}>
      <TabsList aria-label='View'>
        <TabsTrigger aria-label='Grid' value='grid'>
          <SquaresFourIcon />
        </TabsTrigger>
        <TabsTrigger aria-label='List' value='list'>
          <RowsIcon />
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
}

/** The milestone's book, picked from its books, with its size and target. */
export function BookPicker({
  milestone,
  book,
  chapters,
  onBook,
  compact = false,
}: {
  milestone: Milestone;
  book: string;
  chapters: Chapter[];
  onBook: (book: string) => void;
  compact?: boolean;
}) {
  const meta = `${chapters.length} chapters · ${milestone.target ? `target ${milestone.target}` : 'no target yet'}`;
  return (
    <div className='flex flex-wrap items-center gap-x-4 gap-y-1'>
      {milestone.books.length > 1 ? (
        <Select value={book} onValueChange={onBook}>
          <SelectTrigger aria-label='Book' className={compact ? 'w-36' : 'w-44'}>
            <SelectValue>{book}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {milestone.books.map(name => (
              <SelectItem key={name} value={name}>
                {name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : (
        <h2 className='text-title'>{book}</h2>
      )}
      {compact ? null : <span className='text-body-sm text-fg-secondary'>{meta}</span>}
    </div>
  );
}

function countsOf(chapter: Chapter, display: Display): Partial<Record<Stage, number>> {
  if (display === 'standard') return { [stageOf(chapter.status)]: 1 };
  const counts: Partial<Record<Stage, number>> = {};
  for (const passage of chapter.passages) {
    const stage = passageStage(chapter, passage);
    counts[stage] = (counts[stage] ?? 0) + 1;
  }
  return counts;
}

/**
 * Where the book's work is: how much is done, a column per chapter, and the stages. Picking a
 * column opens that chapter in the rail.
 */
export function BookSummary({
  chapters,
  display,
  openChapter,
  onChapter,
  action,
}: {
  chapters: Chapter[];
  display: Display;
  openChapter: string | undefined;
  onChapter: (id: string) => void;
  action: React.ReactNode;
}) {
  const { percent: done, line } = summaryLine(chapters, display);
  const segments = display === 'standard' ? chapterSegments(chapters) : stageSegments(chapters);
  return (
    <section aria-label='Where the work is' className='flex flex-col gap-3'>
      <div className='flex flex-wrap items-end justify-between gap-4'>
        <p className='flex items-baseline gap-2'>
          <span className='text-metric'>{done}%</span>
          <span className='text-body-sm text-fg-secondary'>{line}</span>
        </p>
        {action}
      </div>
      <StageColumnPicker
        columns={chapters.map(chapter => ({
          id: chapter.id,
          counts: countsOf(chapter, display),
          label: `${chapterName(chapter)}, ${progressLine(chapter)}`,
          marker: chapter.number,
        }))}
        listLabel='Chapters'
        pageLabels={{
          previous: 'Earlier chapters',
          next: 'Later chapters',
          page: (first, last, total) => `Chapters ${first}–${last} of ${total}`,
        }}
        selected={new Set(openChapter ? [openChapter] : [])}
        onSelectedChange={ids => {
          const picked = [...ids].find(id => id !== openChapter) ?? [...ids][0];
          if (picked) onChapter(picked);
        }}
      />
      <SegmentedBarLegend segments={segments} />
    </section>
  );
}

function Cover({
  chapter,
  passage,
  selected,
  onPick,
}: {
  chapter: Chapter;
  passage: Passage;
  selected: boolean;
  onPick: (event: React.MouseEvent) => void;
}) {
  return (
    <PassageCover
      asChild
      badge={<StageRing {...passageRing(chapter, passage)} />}
      eyebrow={chapterName(chapter)}
      groupSeed={chapter.book}
      heading={verseRange(passage)}
      progress={fillsTotal(passageFills(chapter, passage))}
      seed={passageKey(chapter, passage)}
      title={passage.title ?? `${chapter.book} ${chapter.number}:${verseRange(passage)}`}
    >
      <button aria-pressed={selected} type='button' onClick={onPick} />
    </PassageCover>
  );
}

function coverGrid(railOpen: boolean) {
  return cn(
    'grid gap-x-5 gap-y-6',
    railOpen ? 'grid-cols-3 xl:grid-cols-4' : 'grid-cols-4 xl:grid-cols-6'
  );
}

/** Shift-click ticks a cover's chapter for Assign; a plain click opens the rail. */
export interface CoverTicks {
  ticked?: ReadonlySet<string>;
  onShiftPick?: (chapterId: string) => void;
}

function pick(event: React.MouseEvent, chapterId: string, open: () => void, ticks: CoverTicks) {
  if (event.shiftKey && ticks.onShiftPick) {
    event.preventDefault();
    ticks.onShiftPick(chapterId);
  } else open();
}

/** Pericope: a section per chapter, its passages as covers. */
export function ChapterSections({
  chapters,
  rail,
  onRail,
  ...ticks
}: {
  chapters: Chapter[];
  rail: string;
  onRail: (rail: string) => void;
} & CoverTicks) {
  const open = parseRail(rail);
  return (
    <div className='flex flex-col gap-4'>
      {chapters.map(chapter => {
        const isOpen = open?.chapterId === chapter.id && open.start === undefined;
        return (
          <section
            key={chapter.id}
            className={cn(
              'flex scroll-mt-24 flex-col gap-4 rounded-card p-4 transition-colors duration-release',
              isOpen && 'bg-surface-default outline-2 outline-accent-primary'
            )}
            data-chapter={chapter.id}
          >
            <div className='flex flex-col gap-1'>
              <div className='flex flex-wrap items-center gap-x-4 gap-y-1'>
                <button
                  aria-expanded={isOpen}
                  className='flex cursor-pointer items-center gap-1 rounded-chip text-title outline-none hover:underline focus-visible:ring-2 focus-visible:ring-tone-ink'
                  type='button'
                  onClick={() => onRail(chapter.id)}
                >
                  <h3>Chapter {chapter.number}</h3>
                  <CaretRightIcon aria-hidden className='size-4 text-fg-secondary' />
                </button>
                <StageLabel stage={chapter.status}>{statusLabels[chapter.status]}</StageLabel>
              </div>
              <span className='text-overline text-fg-secondary'>
                {chapter.passages.length} {chapter.passages.length === 1 ? 'passage' : 'passages'} ·{' '}
                {peopleLine(chapter)}
              </span>
            </div>
            <div className={coverGrid(open !== null)}>
              {chapter.passages.map(passage => (
                <Cover
                  key={passage.start}
                  chapter={chapter}
                  passage={passage}
                  selected={
                    rail === passageKey(chapter, passage) || Boolean(ticks.ticked?.has(chapter.id))
                  }
                  onPick={event =>
                    pick(event, chapter.id, () => onRail(passageKey(chapter, passage)), ticks)
                  }
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

/** Standard: one cover per chapter, its ring counting verses drafted. */
export function ChapterCovers({
  chapters,
  rail,
  onRail,
  ...ticks
}: {
  chapters: Chapter[];
  rail: string;
  onRail: (rail: string) => void;
} & CoverTicks) {
  return (
    <div className={cn(coverGrid(rail !== ''), 'p-4')}>
      {chapters.map(chapter => (
        <PassageCover
          key={chapter.id}
          asChild
          badge={<StageRing {...chapterRing(chapter)} />}
          data-chapter={chapter.id}
          groupSeed={chapter.book}
          heading={String(chapter.number)}
          progress={fillsTotal(fillsOf(chapter))}
          seed={chapter.id}
          title={`${chapter.verses} verses`}
        >
          <button
            aria-label={`${chapterName(chapter)}, ${progressLine(chapter)}`}
            aria-pressed={rail === chapter.id || Boolean(ticks.ticked?.has(chapter.id))}
            type='button'
            onClick={event => pick(event, chapter.id, () => onRail(chapter.id), ticks)}
          />
        </PassageCover>
      ))}
    </div>
  );
}

/** A chapter's cover at thumbnail size, by its number. */
export function ChapterThumb({ chapter, className }: { chapter: Chapter; className?: string }) {
  return (
    <span className={cn('block w-10 shrink-0', className)}>
      <CoverFace
        eyebrow={null}
        groupSeed={chapter.book}
        heading={String(chapter.number)}
        progress={fillsTotal(fillsOf(chapter))}
        seed={chapter.id}
      />
    </span>
  );
}

function Person({ initials }: { initials: string | undefined }) {
  if (!initials) return <span className='text-fg-secondary'>—</span>;
  return (
    <span className='flex items-center gap-2 whitespace-nowrap'>
      <Avatar name={memberName(initials)} seed={initials} size='sm' />
      {memberName(initials)}
    </span>
  );
}

/** The book as a table: a row per chapter, ticked for bulk work, opened in the rail. */
export function ChapterTable({
  chapters,
  display,
  rail,
  ticked,
  canTick,
  onRail,
  onTick,
}: {
  chapters: Chapter[];
  display: Display;
  rail: string;
  ticked: Set<string>;
  canTick: boolean;
  onRail: (rail: string) => void;
  onTick: (ids: Set<string>) => void;
}) {
  const open = parseRail(rail)?.chapterId;
  const all = chapters.length > 0 && chapters.every(chapter => ticked.has(chapter.id));

  function toggle(id: string, on: boolean) {
    const next = new Set(ticked);
    if (on) next.add(id);
    else next.delete(id);
    onTick(next);
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          {canTick ? (
            <TableHead className='w-10' scope='col'>
              <Checkbox
                aria-label='Select all chapters'
                checked={all ? true : ticked.size > 0 ? 'indeterminate' : false}
                onCheckedChange={value =>
                  onTick(value === true ? new Set(chapters.map(chapter => chapter.id)) : new Set())
                }
              />
            </TableHead>
          ) : null}
          <TableHead scope='col'>Chapter</TableHead>
          <TableHead scope='col'>Drafter</TableHead>
          <TableHead scope='col'>Peer checker</TableHead>
          <TableHead scope='col'>Status</TableHead>
          <TableHead scope='col'>Drafted</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {chapters.map(chapter => (
          <TableRow
            key={chapter.id}
            className='cursor-pointer'
            data-state={open === chapter.id || ticked.has(chapter.id) ? 'selected' : undefined}
            onClick={() => onRail(chapter.id)}
          >
            {canTick ? (
              <TableCell onClick={event => event.stopPropagation()}>
                <Checkbox
                  aria-label={`Select ${chapterName(chapter)}`}
                  checked={ticked.has(chapter.id)}
                  onCheckedChange={value => toggle(chapter.id, value === true)}
                />
              </TableCell>
            ) : null}
            <TableCell>
              <button
                className='flex cursor-pointer items-center gap-3 rounded-chip text-start outline-none focus-visible:ring-2 focus-visible:ring-tone-ink'
                type='button'
                onClick={event => {
                  event.stopPropagation();
                  onRail(chapter.id);
                }}
              >
                <ChapterThumb chapter={chapter} />
                <span className='flex flex-col'>
                  <span className='text-label whitespace-nowrap'>{chapterName(chapter)}</span>
                  <span className='text-meta whitespace-nowrap text-fg-secondary'>
                    {display === 'standard'
                      ? `${chapter.verses} verses`
                      : `${chapter.passages.length} ${chapter.passages.length === 1 ? 'passage' : 'passages'}`}
                  </span>
                </span>
              </button>
            </TableCell>
            <TableCell>
              <Person initials={chapter.drafter} />
            </TableCell>
            <TableCell>
              <Person initials={chapter.peerChecker} />
            </TableCell>
            <TableCell>
              <StageLabel stage={chapter.status}>{statusLabels[chapter.status]}</StageLabel>
            </TableCell>
            <TableCell>
              <div className='flex w-28 flex-col gap-1.5'>
                <span className='tabular-nums'>
                  {draftedVerses(chapter)} of {chapter.verses}
                </span>
                <CountBar
                  label={`${chapterName(chapter)} drafted`}
                  size='sm'
                  total={chapter.verses}
                  value={draftedVerses(chapter)}
                />
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
