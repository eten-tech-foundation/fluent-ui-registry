'use client';

import { FlagIcon, PlusIcon } from '@phosphor-icons/react';
import * as React from 'react';

import { ProtoLink } from '@/components/prototype/proto-link';
import { Avatar, AvatarFallback, AvatarStack } from '@/registry/web/ui/avatar';
import { Button } from '@/registry/web/ui/button';
import { type Segment, SegmentedBar } from '@/registry/web/ui/segmented-bar';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/registry/web/ui/table';
import { toast } from '@/registry/web/ui/toaster';

import {
  chaptersIn,
  completeCount,
  memberName,
  members,
  milestones,
  otherProjects,
  passagesOf,
  percent,
  project,
  stageSegments,
  stageSummary,
} from '../data';
import { useProject } from '../parts/use-project';

/** The milestone being worked on: the first one with chapters left. */
function currentMilestone(chapters: ReturnType<typeof useProject>['chapters']) {
  const index = milestones.findIndex(milestone =>
    chaptersIn(chapters, milestone).some(chapter => chapter.status !== 'complete')
  );
  const at = Math.max(0, index);
  return `Milestone ${at + 1} of ${milestones.length} · ${milestones[at]!.name}`;
}

function MilestoneCell({ line, activity }: { line: string; activity: string }) {
  return (
    <span className='flex flex-col'>
      <span className='flex items-center gap-1.5 whitespace-nowrap'>
        <FlagIcon aria-hidden className='size-4 text-fg-secondary' />
        {line}
      </span>
      <span className='text-meta text-fg-secondary'>Last activity {activity}</span>
    </span>
  );
}

function ProgressCell({ value, segments }: { value: number; segments: Segment[] }) {
  return (
    <span className='flex w-40 flex-col gap-1.5'>
      <span className='tabular-nums'>{value}% complete</span>
      <SegmentedBar label={stageSummary(segments)} segments={segments} size='sm' />
    </span>
  );
}

function Team({ initials }: { initials: string[] }) {
  return (
    <AvatarStack max={4} overflowLabel={count => `${count} more`} size='sm'>
      {initials.map(person => (
        <Avatar key={person} label={memberName(person)} name={memberName(person)}>
          <AvatarFallback>{person}</AvatarFallback>
        </Avatar>
      ))}
    </AvatarStack>
  );
}

const rowLink =
  'cursor-pointer rounded-chip text-start outline-none after:absolute after:inset-0 focus-visible:ring-2 focus-visible:ring-tone-ink';

export function ProjectsScreen() {
  const { chapters, manager } = useProject();
  const passages = passagesOf(chapters).length;
  const segments = stageSegments(chapters);
  const team = members.filter(member => member.role !== 'observer').map(member => member.initials);

  return (
    <div className='flex flex-col gap-6 px-8 pt-8 pb-16'>
      <div className='flex items-end justify-between gap-4'>
        <h1 className='text-heading'>Projects</h1>
        {manager ? (
          <ProtoLink link='projects.new'>
            <Button>
              <PlusIcon />
              New project
            </Button>
          </ProtoLink>
        ) : null}
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead scope='col'>Project</TableHead>
            <TableHead scope='col'>Progress</TableHead>
            <TableHead scope='col'>Milestones</TableHead>
            <TableHead scope='col'>Team</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow className='relative h-18'>
            <TableCell>
              <ProtoLink link='projects.open'>
                <button className={rowLink} type='button'>
                  <span className='flex flex-col'>
                    <span className='text-label'>{project.name}</span>
                    <span className='text-overline text-fg-secondary'>{project.target}</span>
                  </span>
                </button>
              </ProtoLink>
            </TableCell>
            <TableCell>
              <ProgressCell
                segments={segments}
                value={percent(completeCount(chapters), passages)}
              />
            </TableCell>
            <TableCell>
              <MilestoneCell activity={project.lastActivity} line={currentMilestone(chapters)} />
            </TableCell>
            <TableCell>
              <Team initials={team} />
            </TableCell>
          </TableRow>
          {otherProjects.map(other => {
            const [done, total] = other.verses;
            return (
              <TableRow key={other.name} className='relative h-18'>
                <TableCell>
                  <button
                    className={rowLink}
                    type='button'
                    onClick={() => toast(`Only ${project.name} is built out in this prototype`)}
                  >
                    <span className='flex flex-col'>
                      <span className='text-label'>{other.name}</span>
                      <span className='text-overline text-fg-secondary'>{other.target}</span>
                    </span>
                  </button>
                </TableCell>
                <TableCell>
                  <ProgressCell
                    segments={[
                      { stage: 'complete', value: done, label: 'Complete' },
                      { stage: 'not-started', value: total - done, label: 'Not started' },
                    ]}
                    value={percent(done, total)}
                  />
                </TableCell>
                <TableCell>
                  <MilestoneCell activity={other.lastActivity} line={other.milestone} />
                </TableCell>
                <TableCell>
                  <Team initials={other.team} />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
