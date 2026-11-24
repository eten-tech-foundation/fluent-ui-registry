'use client';

import { UserPlusIcon } from '@phosphor-icons/react';

import { fillsTotal, stageOf } from '@/registry/web/lib/workflow';
import { Avatar, AvatarFallback } from '@/registry/web/ui/avatar';
import { Badge } from '@/registry/web/ui/badge';
import { Button } from '@/registry/web/ui/button';
import { ButtonGroup } from '@/registry/web/ui/button-group';
import { Checkbox } from '@/registry/web/ui/checkbox';
import { PassageCover } from '@/registry/web/ui/cover';
import { Progress } from '@/registry/web/ui/progress';
import { StageLabel } from '@/registry/web/ui/stage-label';
import { StageRing } from '@/registry/web/ui/stage-ring';

import { ChapterStrip } from './chapter-bars';
import {
  type Chapter,
  chapterList,
  chapterMeta,
  chapterName,
  isAssigned,
  isStalled,
  memberName,
  type Passage,
  passageFills,
  passageLine,
  passageRange,
  peerCheckerLocked,
  recordedVerses,
  statusLabels,
  verseRange,
} from './data';
import { WorkSummary } from './work-summary';

export type BookView = 'grid' | 'list';

/** The passage open in the aside, by its chapter and first verse. */
export interface PassageKey {
  chapterId: string;
  start: number;
}

/** More picked chapters than this show only in the list; their covers would run for pages. */
const MOST_SHOWN = 10;

function PersonCell({ initials }: { initials: string | undefined }) {
  if (!initials) return <span className='text-fg-secondary'>—</span>;
  return (
    <span className='flex items-center gap-2 whitespace-nowrap'>
      <Avatar size='sm'>
        <AvatarFallback>{initials}</AvatarFallback>
      </Avatar>
      {memberName(initials)}
    </span>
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
  onPick: () => void;
}) {
  const fills = passageFills(chapter, passage);
  const line = passageLine(chapter, passage);
  return (
    <PassageCover
      asChild
      badge={<StageRing fills={fills} label={line} />}
      eyebrow={chapterName(chapter)}
      groupSeed={chapter.book}
      heading={verseRange(passage)}
      meta={line}
      progress={fillsTotal(fills)}
      seed={`${chapter.id}-${passage.start}`}
      title={passage.title ?? `${chapter.book} ${passageRange(chapter, passage)}`}
    >
      <button aria-pressed={selected} type='button' onClick={onPick} />
    </PassageCover>
  );
}

function ChapterTable({
  chapters,
  selected,
  onSelect,
  onOpen,
}: {
  chapters: Chapter[];
  selected: Set<number>;
  onSelect: (numbers: Set<number>) => void;
  onOpen: (id: string) => void;
}) {
  const all = chapters.length > 0 && selected.size === chapters.length;

  function toggle(number: number, on: boolean) {
    const next = new Set(selected);
    if (on) next.add(number);
    else next.delete(number);
    onSelect(next);
  }

  return (
    <div className='overflow-x-auto rounded-card border border-border-subtle bg-surface-highlight'>
      <table className='w-full text-start text-body-sm'>
        <thead className='text-overline text-fg-secondary'>
          <tr className='border-b border-border-subtle'>
            <th className='w-10 py-3 ps-4'>
              <Checkbox
                aria-label='Select all'
                checked={all ? true : selected.size > 0 ? 'indeterminate' : false}
                onCheckedChange={value =>
                  onSelect(
                    value === true ? new Set(chapters.map(chapter => chapter.number)) : new Set()
                  )
                }
              />
            </th>
            <th className='px-3 py-3 text-start font-medium'>Chapter</th>
            <th className='px-3 py-3 text-start font-medium'>Drafter</th>
            <th className='px-3 py-3 text-start font-medium'>Peer checker</th>
            <th className='px-3 py-3 text-start font-medium'>Status</th>
            <th className='px-3 py-3 text-start font-medium'>Drafted</th>
            <th className='px-3 py-3 text-start font-medium'>Recorded</th>
            <th className='px-3 py-3 pe-4 text-start font-medium'>Updated</th>
          </tr>
        </thead>
        <tbody>
          {chapters.map(chapter => (
            <tr
              key={chapter.id}
              className='border-b border-border-subtle transition-colors duration-release last:border-0 hover:bg-surface-default data-[selected=true]:bg-surface-default'
              data-selected={selected.has(chapter.number)}
            >
              <td className='py-3 ps-4'>
                <Checkbox
                  aria-label={`Select ${chapterName(chapter)}`}
                  checked={selected.has(chapter.number)}
                  onCheckedChange={value => toggle(chapter.number, value === true)}
                />
              </td>
              <td className='px-3 py-3'>
                <button
                  className='flex cursor-pointer flex-col items-start rounded-chip text-start outline-none focus-visible:ring-2 focus-visible:ring-tone-ink'
                  type='button'
                  onClick={() => onOpen(chapter.id)}
                >
                  <span className='text-label whitespace-nowrap'>{chapterName(chapter)}</span>
                  <span className='whitespace-nowrap text-fg-secondary'>
                    {chapter.passages.length}{' '}
                    {chapter.passages.length === 1 ? 'passage' : 'passages'}
                  </span>
                </button>
              </td>
              <td className='px-3 py-3'>
                <PersonCell initials={chapter.drafter} />
              </td>
              <td className='px-3 py-3'>
                <PersonCell initials={chapter.peerChecker} />
              </td>
              <td className='px-3 py-3'>
                <StageLabel stage={stageOf(chapter.status)}>
                  {statusLabels[chapter.status]}
                </StageLabel>
              </td>
              <td className='px-3 py-3'>
                <div className='flex w-28 flex-col gap-1.5'>
                  <span className='tabular-nums'>
                    {chapter.versesDone} of {chapter.verses}
                  </span>
                  <Progress
                    aria-label={`${chapterName(chapter)} drafted`}
                    max={chapter.verses}
                    size='sm'
                    value={chapter.versesDone}
                  />
                </div>
              </td>
              <td className='px-3 py-3 whitespace-nowrap'>
                <span className='tabular-nums'>
                  {recordedVerses(chapter)} of {chapter.verses}
                </span>
                {chapter.uploadPending ? (
                  <Badge className='ms-2' variant='outline'>
                    Upload pending
                  </Badge>
                ) : null}
              </td>
              <td className='px-3 py-3 pe-4 whitespace-nowrap text-fg-secondary'>
                {isStalled(chapter) ? (
                  <Badge tone='warning'>{chapter.idleDays} days idle</Badge>
                ) : (
                  chapter.updated
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * One book: where its work is, a column per chapter to pick from, then the picked chapters'
 * passages. The picked chapters are also what Assign works on.
 */
export function BookTab({
  book,
  chapters,
  selected,
  view,
  onSelect,
  onView,
  onOpen,
  onAssign,
  passage,
  onPassage,
}: {
  book: string;
  chapters: Chapter[];
  selected: Set<number>;
  view: BookView;
  onSelect: (numbers: Set<number>) => void;
  onView: (view: BookView) => void;
  onOpen: (id: string) => void;
  onAssign: (chapters: Chapter[]) => void;
  passage: PassageKey | null;
  onPassage: (key: PassageKey) => void;
}) {
  const picked = chapters.filter(chapter => selected.has(chapter.number));
  const shown = picked.slice(0, MOST_SHOWN);
  const changeable = picked.filter(chapter => !peerCheckerLocked(chapter));

  return (
    <div className='flex flex-col gap-10'>
      <WorkSummary
        action={
          <ButtonGroup attached aria-label='View'>
            <Button
              aria-pressed={view === 'grid'}
              size='sm'
              variant={view === 'grid' ? 'soft' : 'ghost'}
              onClick={() => onView('grid')}
            >
              Grid
            </Button>
            <Button
              aria-pressed={view === 'list'}
              size='sm'
              variant={view === 'list' ? 'soft' : 'ghost'}
              onClick={() => onView('list')}
            >
              List
            </Button>
          </ButtonGroup>
        }
        chapters={chapters}
        meter={
          <ChapterStrip key={book} chapters={chapters} selected={selected} onSelect={onSelect} />
        }
        scope={`${book} · ${chapters.length} chapters`}
      >
        {picked.length === 0 ? (
          <p className='flex min-h-11 items-center rounded-box bg-surface-default px-4 py-2 text-body-sm text-fg-secondary'>
            Pick a chapter to see its passages or assign it. Shift-click, or Shift and an arrow key,
            picks a range.
          </p>
        ) : (
          <div className='flex min-h-11 flex-wrap items-center gap-3 rounded-box bg-surface-default px-4 py-2'>
            <span className='text-label'>{chapterList(picked)}</span>
            {changeable.length > 0 ? (
              <Button size='sm' variant='soft' onClick={() => onAssign(changeable)}>
                <UserPlusIcon />
                {changeable.every(isAssigned) ? 'Change people' : 'Assign'}
              </Button>
            ) : (
              <span className='text-body-sm text-fg-secondary'>
                Peer check is done, so the people are set.
              </span>
            )}
            <Button
              className='ms-auto'
              size='sm'
              variant='ghost'
              onClick={() => onSelect(new Set())}
            >
              Clear selection
            </Button>
          </div>
        )}
      </WorkSummary>

      {view === 'list' ? (
        <ChapterTable chapters={chapters} selected={selected} onOpen={onOpen} onSelect={onSelect} />
      ) : (
        <div className='flex flex-col gap-10'>
          {shown.map(chapter => (
            <section key={chapter.id} className='flex flex-col gap-4'>
              <button
                className='flex min-w-0 cursor-pointer flex-wrap items-baseline gap-x-3 self-start rounded-chip text-start outline-none focus-visible:ring-2 focus-visible:ring-tone-ink'
                type='button'
                onClick={() => onOpen(chapter.id)}
              >
                <h3 className='text-title'>Chapter {chapter.number}</h3>
                <span className='text-overline text-fg-secondary'>{chapterMeta(chapter)}</span>
              </button>
              <div className='grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-6'>
                {chapter.passages.map(item => (
                  <Cover
                    key={item.start}
                    chapter={chapter}
                    passage={item}
                    selected={passage?.chapterId === chapter.id && passage.start === item.start}
                    onPick={() => onPassage({ chapterId: chapter.id, start: item.start })}
                  />
                ))}
              </div>
            </section>
          ))}
          {picked.length > MOST_SHOWN ? (
            <div className='flex flex-wrap items-center gap-3 rounded-box border border-dashed border-border-subtle px-4 py-3'>
              <span className='text-body-sm text-fg-secondary'>
                Showing passages for the first {MOST_SHOWN} of {picked.length} picked chapters.
              </span>
              <Button size='sm' variant='outline' onClick={() => onView('list')}>
                See all in the list
              </Button>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
