import { cn } from '@/registry/web/lib/cn';
import { Avatar, AvatarFallback } from '@/registry/web/ui/avatar';
import { Button } from '@/registry/web/ui/button';
import { SegmentedBar } from '@/registry/web/ui/segmented-bar';

import {
  books,
  type Chapter,
  me,
  type Member,
  roles,
  stageSegments,
  stageSummary,
  project,
  weeklyMoves,
  workload,
} from '../data';

/** More than this many passages waiting on one checker reads as overloaded. */
const OVERLOADED = 10;

function Person({ member, chapters }: { member: Member; chapters: Chapter[] }) {
  const { drafting, toCheck, owned } = workload(member, chapters);
  const drafts = books.filter(book =>
    owned.some(chapter => chapter.book === book && chapter.drafter === member.initials)
  );

  const role =
    drafts.length > 0
      ? `Drafting ${drafts.join(', ')}`
      : owned.length > 0
        ? 'Peer checking'
        : roles[member.role];

  const overloaded = toCheck > OVERLOADED;
  const [count, tone] =
    toCheck > 0
      ? [`${toCheck} to check`, overloaded ? 'text-tone-ink' : 'text-fg-primary']
      : drafting > 0
        ? [`${drafting} drafting`, 'text-fg-primary']
        : ['Nothing open', 'text-fg-secondary'];

  return (
    <li className='flex flex-col gap-2 py-3'>
      <div className='flex items-center gap-3'>
        <Avatar size='sm'>
          <AvatarFallback>{member.initials}</AvatarFallback>
        </Avatar>
        <div className='flex min-w-0 flex-1 flex-col'>
          <span className='truncate text-label'>{member.name}</span>
          <span className='truncate text-meta text-fg-secondary'>{role}</span>
        </div>
        <span
          className={cn('text-label whitespace-nowrap', tone)}
          data-tone={overloaded ? 'danger' : undefined}
        >
          {count}
        </span>
      </div>
      {owned.length > 0 ? (
        <SegmentedBar
          label={stageSummary(stageSegments(owned))}
          segments={stageSegments(owned)}
          size='sm'
        />
      ) : null}
    </li>
  );
}

/** The project's right rail: how much moved this week, and what's on each person's plate. */
export function TeamRail({
  chapters,
  team,
  onManage,
}: {
  chapters: Chapter[];
  team: Member[];
  onManage: () => void;
}) {
  const max = Math.max(...weeklyMoves);
  const people = team.filter(member => member.role !== 'observer' && member.initials !== me);
  return (
    <aside className='flex flex-col gap-4'>
      <div className='flex flex-col gap-3'>
        <div className='flex items-center justify-between gap-2'>
          <h2 className='flex'>
            <span className='text-overline text-fg-secondary'>Team · this week</span>
          </h2>
          <Button className='-my-2 -me-3.5' size='sm' variant='ghost' onClick={onManage}>
            Manage
          </Button>
        </div>
        <p className='flex items-baseline gap-2'>
          <span className='text-metric'>{weeklyMoves.at(-1)}</span>
          <span className='text-body-sm text-fg-secondary'>passages moved a stage</span>
        </p>
        <p className='-mt-2 text-body-sm text-fg-secondary'>
          Last activity {project.lastActivity} · {project.connectivity}
        </p>
        <div
          aria-label={`Passages moved each week, oldest first: ${weeklyMoves.join(', ')}`}
          className='flex h-10 items-end gap-1'
          role='img'
        >
          {weeklyMoves.map((value, i) => (
            <span
              key={i}
              className={cn(
                'flex-1 rounded-[2px]',
                i === weeklyMoves.length - 1 ? 'bg-accent-primary' : 'bg-surface-inverse-muted'
              )}
              style={{ height: `${(value / max) * 100}%` }}
            />
          ))}
        </div>
        <div className='flex justify-between text-overline text-fg-secondary'>
          <span>8 weeks ago</span>
          <span>This week</span>
        </div>
      </div>
      <ul className='flex flex-col divide-y divide-border-subtle border-t border-border-subtle'>
        {people.map(member => (
          <Person key={member.initials} chapters={chapters} member={member} />
        ))}
      </ul>
    </aside>
  );
}
