'use client';

import { UserPlusIcon } from '@phosphor-icons/react';

import { ProtoLink } from '@/components/prototype/proto-link';
import { useProto } from '@/components/prototype/provider';
import { Avatar, AvatarFallback } from '@/registry/web/ui/avatar';
import { Button } from '@/registry/web/ui/button';
import { StageLabel } from '@/registry/web/ui/stage-label';

import { type ChapterRow, chapters, me, nameOf, project } from '../data';

function OpenButton({ row }: { row: ChapterRow }) {
  if (row.assignee === null) {
    return (
      <Button disabled size='sm' variant='ghost'>
        Open
      </Button>
    );
  }
  const mine = row.assignee === me.initials;
  return (
    <ProtoLink link={mine ? 'project.open-mine' : 'project.open-theirs'}>
      <Button aria-label={`Open Mark ${row.chapter}`} size='sm' variant={mine ? 'soft' : 'ghost'}>
        {mine ? 'Open' : 'View'}
      </Button>
    </ProtoLink>
  );
}

export function ProjectScreen() {
  const { state } = useProto();
  return (
    <div className='flex flex-col gap-8 px-4 py-6 sm:px-8 sm:py-8'>
      <div className='flex flex-wrap items-end justify-between gap-6'>
        <div className='flex flex-col gap-2'>
          <span className='text-overline text-tone-ink'>
            {project.source} → {project.target}
          </span>
          <h1 className='text-display'>{project.name}</h1>
          <p className='text-body-sm text-fg-secondary'>Mark · {chapters.length} chapters</p>
        </div>
        {state.role === 'manager' ? (
          <ProtoLink link='project.assign'>
            <Button variant='soft'>
              <UserPlusIcon />
              Assign chapters
            </Button>
          </ProtoLink>
        ) : null}
      </div>
      <div className='overflow-hidden rounded-card border border-border-subtle'>
        <table className='w-full text-start text-body-sm'>
          <thead className='bg-surface-highlight text-fg-secondary'>
            <tr>
              <th className='px-4 py-2.5 text-start text-label font-normal' scope='col'>
                Chapter
              </th>
              <th className='px-4 py-2.5 text-start text-label font-normal' scope='col'>
                Stage
              </th>
              <th className='px-4 py-2.5 text-start text-label font-normal' scope='col'>
                Drafter
              </th>
              <th className='px-4 py-2.5 text-start text-label font-normal' scope='col'>
                Verses
              </th>
              <th className='px-4 py-2.5' scope='col'>
                <span className='sr-only'>Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className='divide-y divide-border-subtle'>
            {chapters.map(row => (
              <tr key={row.chapter}>
                <td className='px-4 py-3 text-label'>Mark {row.chapter}</td>
                <td className='px-4 py-3'>
                  <StageLabel stage={row.stage}>{row.stageLabel}</StageLabel>
                </td>
                <td className='px-4 py-3'>
                  {row.assignee ? (
                    <span className='flex items-center gap-2'>
                      <Avatar size='sm'>
                        <AvatarFallback>{row.assignee}</AvatarFallback>
                      </Avatar>
                      {row.assignee === me.initials ? 'You' : nameOf(row.assignee)}
                    </span>
                  ) : (
                    <span className='text-fg-secondary'>Unassigned</span>
                  )}
                </td>
                <td className='px-4 py-3 text-fg-secondary tabular-nums'>
                  {row.verses[0]} of {row.verses[1]}
                </td>
                <td className='px-4 py-2 text-end'>
                  <OpenButton row={row} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
