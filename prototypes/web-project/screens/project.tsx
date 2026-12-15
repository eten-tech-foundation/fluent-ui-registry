'use client';

import { PlusIcon } from '@phosphor-icons/react';
import * as React from 'react';

import { ProtoFlag } from '@/components/prototype/flag';
import { ProtoLink } from '@/components/prototype/proto-link';
import type { Stage } from '@/registry/web/lib/workflow';
import { Badge } from '@/registry/web/ui/badge';
import { Button } from '@/registry/web/ui/button';
import { SegmentedBar, SegmentedBarLegend } from '@/registry/web/ui/segmented-bar';
import { StageColumns } from '@/registry/web/ui/stage-columns';
import { toast } from '@/registry/web/ui/toaster';

import {
  type Chapter,
  chapterList,
  chapterName,
  chapterSegments,
  chaptersIn,
  completeCount,
  isAssigned,
  isStalled,
  members,
  type Milestone,
  milestones,
  passagesOf,
  passageStage,
  percent,
  stageSegments,
  stageSummary,
  targetLine,
  withNotes,
} from '../data';
import { summaryLine } from '../parts/book';
import { ProjectHeader } from '../parts/project-header';
import { TeamRail } from '../parts/team-rail';
import { type Display, useProject } from '../parts/use-project';

const linkClass =
  'cursor-pointer rounded-sm text-fg-primary underline decoration-border-default underline-offset-4 outline-none hover:decoration-fg-primary focus-visible:ring-2 focus-visible:ring-tone-ink';

/** Where a chapter lives: its milestone and book. */
function placeOf(chapter: Chapter) {
  const milestone = milestones.find(m => m.books.includes(chapter.book)) ?? milestones[0]!;
  return { milestone: milestone.id, book: chapter.book };
}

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
    <li className='grid grid-cols-[2.5rem_8rem_1fr_auto] items-center gap-x-3 py-3'>
      <span className='flex'>{count}</span>
      <span className='text-label'>{kind}</span>
      <span className='min-w-0 text-body-sm text-fg-secondary'>{children}</span>
      <span className='flex justify-end'>{action}</span>
    </li>
  );
}

/** What's waiting on the manager: notes to review, chapters gone quiet, chapters to assign. */
function NeedsAttention({ chapters }: { chapters: Chapter[] }) {
  const { setState } = useProject();
  const notes = withNotes(chapters);
  const noteCount = notes.reduce((sum, { passage }) => sum + (passage.notes ?? 0), 0);
  const noted = [...new Map(notes.map(({ chapter }) => [chapter.id, chapter])).values()];
  const stalled = chapters.filter(isStalled).sort((a, b) => b.idleDays - a.idleDays);
  const unassigned = chapters.filter(chapter => !isAssigned(chapter));

  return (
    <ProtoFlag
      className='flex flex-col gap-1'
      kind='backlog'
      label="Needs your attention isn't in the v2 port. It may move to a My Work or Reports page."
    >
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
                <Button
                  size='sm'
                  variant='outline'
                  onClick={() => toast('This prototype follows Mark 14 through its stages')}
                >
                  Review
                </Button>
              }
              count={<Badge variant='outline'>{notes.length}</Badge>}
              kind='To review'
            >
              {noteCount} community notes on {notes.length} passages · {chapterList(noted)}
            </AttentionRow>
          ) : null}
          {stalled.length > 0 ? (
            <AttentionRow
              count={<Badge variant='outline'>{stalled.length}</Badge>}
              kind='Gone quiet'
            >
              {stalled.map((chapter, i) => (
                <React.Fragment key={chapter.id}>
                  {i > 0 ? ' · ' : null}
                  <ProtoLink
                    link='project.milestone'
                    onClick={() => setState({ ...placeOf(chapter), rail: chapter.id })}
                  >
                    <button className={linkClass} type='button'>
                      {chapterName(chapter)}
                    </button>
                  </ProtoLink>{' '}
                  {chapter.idleDays} days
                </React.Fragment>
              ))}
            </AttentionRow>
          ) : null}
          {unassigned.length > 0 ? (
            <AttentionRow
              action={
                <ProtoLink
                  link='project.assign'
                  onClick={() =>
                    setState({
                      ...placeOf(unassigned[0]!),
                      rail: '',
                      assigning: unassigned.map(chapter => chapter.id).join(','),
                    })
                  }
                >
                  <Button size='sm' variant='outline'>
                    Assign
                  </Button>
                </ProtoLink>
              }
              count={<Badge variant='outline'>{unassigned.length}</Badge>}
              kind='Not assigned'
            >
              {chapterList(unassigned)}
            </AttentionRow>
          ) : null}
        </ul>
      )}
    </ProtoFlag>
  );
}

/** Where the whole project's work is: passages in Pericope, chapters in Standard. */
function WorkSummary({ chapters, display }: { chapters: Chapter[]; display: Display }) {
  const { percent: done, line } = summaryLine(chapters, display);
  const segments = display === 'standard' ? chapterSegments(chapters) : stageSegments(chapters);
  return (
    <section className='flex flex-col gap-3'>
      <h2 className='flex'>
        <span className='text-overline text-fg-secondary'>Where the work is</span>
      </h2>
      <p className='flex items-baseline gap-2'>
        <span className='text-metric'>{done}%</span>
        <span className='text-body-sm text-fg-secondary'>{line}</span>
      </p>
      <SegmentedBar label={stageSummary(segments)} segments={segments} />
      <SegmentedBarLegend segments={segments} />
    </section>
  );
}

function countsOf(chapter: Chapter): Partial<Record<Stage, number>> {
  const counts: Partial<Record<Stage, number>> = {};
  for (const passage of chapter.passages) {
    const stage = passageStage(chapter, passage);
    counts[stage] = (counts[stage] ?? 0) + 1;
  }
  return counts;
}

/** A book's row: a column per chapter, how much is done, and what it's waiting on. */
function BookRow({
  milestone,
  book,
  chapters,
}: {
  milestone: Milestone;
  book: string;
  chapters: Chapter[];
}) {
  const { setState } = useProject();
  const passages = passagesOf(chapters).length;
  const unassigned = chapters.filter(chapter => !isAssigned(chapter)).length;
  const stalled = chapters.filter(isStalled).length;
  const [status, danger] =
    stalled > 0
      ? [`${stalled} gone quiet`, true]
      : unassigned > 0
        ? [`${unassigned} not assigned`, false]
        : [
            `${chapters.filter(chapter => chapter.status === 'complete').length} of ${chapters.length} chapters complete`,
            false,
          ];

  return (
    <ProtoLink
      link='project.milestone'
      onClick={() => setState({ milestone: milestone.id, book, rail: '' })}
    >
      <button
        className='grid w-full cursor-pointer grid-cols-[9rem_1fr_9rem] items-center gap-x-6 rounded-box px-3 py-3 text-start outline-none hover:bg-surface-default focus-visible:ring-2 focus-visible:ring-tone-ink'
        type='button'
      >
        <span className='flex flex-col'>
          <span className='text-title'>{book}</span>
          <span className='text-meta text-fg-secondary'>{passages} passages</span>
        </span>
        <StageColumns
          columns={chapters.map(chapter => ({ id: chapter.id, counts: countsOf(chapter) }))}
          label={`${book}, a column per chapter by stage`}
        />
        <span className='flex flex-col items-end text-end'>
          <span className='text-title tabular-nums'>
            {percent(completeCount(chapters), passages)}%
          </span>
          <span
            className={danger ? 'text-meta text-tone-ink' : 'text-meta text-fg-secondary'}
            data-tone={danger ? 'danger' : undefined}
          >
            {status}
          </span>
        </span>
      </button>
    </ProtoLink>
  );
}

function Milestones({ chapters, manager }: { chapters: Chapter[]; manager: boolean }) {
  return (
    <section className='flex flex-col gap-4'>
      <div className='flex items-center justify-between gap-4'>
        <h2 className='text-title'>Milestones</h2>
        {manager ? (
          <ProtoLink link='project.add-milestone'>
            <Button size='sm' variant='outline'>
              <PlusIcon />
              Add milestone
            </Button>
          </ProtoLink>
        ) : null}
      </div>
      {milestones.map(milestone => (
        <div key={milestone.id} className='flex flex-col gap-1'>
          <div className='flex items-baseline gap-2'>
            <h3 className='text-label'>{milestone.name}</h3>
            <span className='text-body-sm text-fg-secondary'>{targetLine(milestone)}</span>
          </div>
          <div className='-mx-3 flex flex-col'>
            {milestone.books.map(book => (
              <BookRow
                key={book}
                book={book}
                chapters={chaptersIn(chapters, milestone).filter(chapter => chapter.book === book)}
                milestone={milestone}
              />
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}

export function ProjectScreen() {
  const { chapters, display, manager, setState } = useProject();
  return (
    <div className='flex flex-col gap-8 px-8 pt-8 pb-16'>
      <ProjectHeader
        active='overview'
        chapters={chapters}
        renderTab={(tab, id) => (
          <ProtoLink
            link='project.milestone'
            onClick={() =>
              setState({
                milestone: id,
                book: milestones.find(m => m.id === id)?.books[0] ?? '',
                rail: '',
              })
            }
          >
            {tab}
          </ProtoLink>
        )}
        // Each milestone tab is a link, so a click follows it; nothing else changes the tab here.
        onTab={() => {}}
      />
      <div className='grid items-start gap-10 xl:grid-cols-[minmax(0,1fr)_20rem]'>
        <div className='flex min-w-0 flex-col gap-10'>
          {manager ? <NeedsAttention chapters={chapters} /> : null}
          <WorkSummary chapters={chapters} display={display} />
          <Milestones chapters={chapters} manager={manager} />
        </div>
        <TeamRail
          chapters={chapters}
          team={members}
          onManage={() => toast('Managing the team isn’t in this prototype')}
        />
      </div>
    </div>
  );
}
