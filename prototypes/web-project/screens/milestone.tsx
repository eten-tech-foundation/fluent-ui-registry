'use client';

import { UserPlusIcon } from '@phosphor-icons/react';
import * as React from 'react';

import { ProtoFlag } from '@/components/prototype/flag';
import { ProtoLink } from '@/components/prototype/proto-link';
import { cn } from '@/registry/web/lib/cn';
import { Button } from '@/registry/web/ui/button';

import { chapterList, isAssigned, milestoneOf, peerCheckerLocked } from '../data';
import {
  BookPicker,
  type BookView,
  BookSummary,
  ChapterCovers,
  ChapterSections,
  ChapterTable,
  parseRail,
  summaryLine,
  ViewSwitch,
} from '../parts/book';
import { ProjectHeader } from '../parts/project-header';
import { ChapterRail, PassageRail } from '../parts/rail';
import { useProject } from '../parts/use-project';

/** True once the element has scrolled out of view above. */
function useScrolledPast(ref: React.RefObject<HTMLElement | null>) {
  const [past, setPast] = React.useState(false);
  React.useEffect(() => {
    const element = ref.current;
    if (!element || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry) setPast(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return past;
}

export function MilestoneScreen() {
  const { chapters: all, assignments, display, manager, state, setState, back } = useProject();
  const milestone = milestoneOf(String(state.milestone));
  const book = milestone.books.includes(String(state.book))
    ? String(state.book)
    : (milestone.books[0] ?? '');
  const chapters = all.filter(chapter => chapter.book === book);
  const view: BookView = state.view === 'list' ? 'list' : 'grid';
  const rail = String(state.rail ?? '');
  const open = parseRail(rail);
  const railChapter = chapters.find(chapter => chapter.id === open?.chapterId);
  const railPassage =
    open?.start === undefined
      ? undefined
      : railChapter?.passages.find(passage => passage.start === open.start);
  // Ticks clear once an assignment lands, since they were for that assignment.
  const [tick, setTick] = React.useState({ ids: new Set<string>(), at: assignments });
  const ticked = tick.at === assignments ? tick.ids : new Set<string>();
  const setTicked = (ids: Set<string>) => setTick({ ids, at: assignments });
  const tickedChapters = chapters.filter(chapter => ticked.has(chapter.id));
  const assignable = tickedChapters.filter(chapter => !peerCheckerLocked(chapter));

  const summaryRef = React.useRef<HTMLDivElement>(null);
  const scrolled = useScrolledPast(summaryRef);

  const setRail = (next: string) => setState({ rail: next });
  // A manager shift-clicks covers to pick chapters for Assign, like ticking rows in List.
  const coverTicks = manager
    ? {
        ticked,
        onShiftPick: (id: string) => {
          const next = new Set(ticked);
          if (next.has(id)) next.delete(id);
          else next.add(id);
          setTicked(next);
        },
      }
    : {};
  const assign = (ids: string[]) => setState({ assigning: ids.join(',') });

  // Opening a chapter from the columns brings its section into view.
  const openChapter = (id: string) => {
    setRail(id);
    requestAnimationFrame(() =>
      document
        .querySelector(`[data-chapter="${id}"]`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    );
  };

  const onBook = (next: string) => {
    setTicked(new Set());
    setState({ book: next, rail: '' });
  };
  const onView = (next: BookView) => setState({ view: next });
  const { percent, line } = summaryLine(chapters, display);

  return (
    <div className='flex flex-col gap-8 px-8 pt-8 pb-16'>
      <ProjectHeader
        active={milestone.id}
        chapters={all}
        onTab={value => {
          if (value === 'overview') back();
          else {
            setTicked(new Set());
            setState({ milestone: value, book: milestoneOf(value).books[0] ?? '', rail: '' });
          }
        }}
      />

      <BookPicker book={book} chapters={chapters} milestone={milestone} onBook={onBook} />

      {ticked.size > 0 || scrolled ? (
        <div
          className={cn(
            'sticky top-0 z-10 -mx-8 -mt-8 flex min-h-14 flex-wrap items-center gap-4 border-b border-border-subtle bg-bg-default/95 px-8 py-2 backdrop-blur-sm',
            !scrolled && 'static mx-0 mt-0 rounded-box border-0 bg-surface-default px-4'
          )}
        >
          {ticked.size > 0 ? (
            <>
              <span className='text-label'>
                {ticked.size} {ticked.size === 1 ? 'chapter' : 'chapters'} selected ·{' '}
                <span className='text-fg-secondary'>{chapterList(tickedChapters)}</span>
              </span>
              {assignable.length > 0 ? (
                <ProtoLink
                  link='milestone.assign'
                  onClick={() => assign(assignable.map(chapter => chapter.id))}
                >
                  <Button size='sm'>
                    <UserPlusIcon />
                    {assignable.every(isAssigned) ? 'Change people' : 'Assign'}
                  </Button>
                </ProtoLink>
              ) : (
                <span className='text-body-sm text-fg-secondary'>
                  Community review has started, so the people are set.
                </span>
              )}
              <Button
                className='ms-auto'
                size='sm'
                variant='ghost'
                onClick={() => setTicked(new Set())}
              >
                Clear
              </Button>
            </>
          ) : (
            <>
              <BookPicker
                compact
                book={book}
                chapters={chapters}
                milestone={milestone}
                onBook={onBook}
              />
              <span className='text-body-sm text-fg-secondary'>
                <span className='text-label text-fg-primary'>{percent}%</span> {line}
              </span>
              <span className='ms-auto'>
                <ViewSwitch view={view} onView={onView} />
              </span>
            </>
          )}
        </div>
      ) : null}

      <div
        className={cn(
          'grid items-start gap-8',
          railChapter ? 'grid-cols-[minmax(0,1fr)_22rem]' : 'grid-cols-1'
        )}
      >
        <div className='flex min-w-0 flex-col gap-8'>
          <div ref={summaryRef}>
            <BookSummary
              action={<ViewSwitch view={view} onView={onView} />}
              chapters={chapters}
              display={display}
              openChapter={railChapter?.id}
              onChapter={openChapter}
            />
          </div>
          {view === 'list' ? (
            <ChapterTable
              canTick={manager}
              chapters={chapters}
              display={display}
              rail={rail}
              ticked={ticked}
              onRail={setRail}
              onTick={setTicked}
            />
          ) : display === 'standard' ? (
            <ChapterCovers chapters={chapters} rail={rail} onRail={setRail} {...coverTicks} />
          ) : (
            <ProtoFlag
              kind='backlog'
              label='Breaking each chapter down by passage is a future feature.'
            >
              <ChapterSections chapters={chapters} rail={rail} onRail={setRail} {...coverTicks} />
            </ProtoFlag>
          )}
        </div>
        {railChapter && railPassage ? (
          <PassageRail chapter={railChapter} passage={railPassage} onRail={setRail} />
        ) : railChapter ? (
          <ChapterRail
            key={railChapter.id}
            chapter={railChapter}
            display={display}
            manager={manager}
            onAssign={assign}
            onRail={setRail}
          />
        ) : null}
      </div>
    </div>
  );
}
