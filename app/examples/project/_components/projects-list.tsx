'use client';

import { Avatar, AvatarFallback, AvatarStack } from '@/registry/web/ui/avatar';
import { type Segment, SegmentedBar } from '@/registry/web/ui/segmented-bar';
import { toast } from '@/registry/web/ui/toaster';

import {
  books,
  type Chapter,
  members,
  otherProjects,
  percent,
  project,
  stageSegments,
  stageSummary,
  withNotes,
} from './data';

/** A rough bar for the projects that aren't built out: done, in checks, drafting, the rest. */
function roughSegments(done: number, total: number): Segment[] {
  const share = done / total;
  return [
    { stage: 'complete', value: share * 0.6, label: 'Complete' },
    { stage: 'advanced', value: share * 0.2, label: 'Advanced checks' },
    { stage: 'community', value: share * 0.1, label: 'Community review' },
    { stage: 'drafting', value: share * 0.1, label: 'Drafting' },
    { stage: 'not-started', value: 1 - share, label: 'Not started' },
  ];
}

interface RowProps {
  name: string;
  target: string;
  verses: readonly [number, number];
  segments: Segment[];
  books: string;
  lastActivity: string;
  awaiting: number;
  team: string[];
  onOpen: () => void;
}

function Row(props: RowProps) {
  const { name, target, verses, segments, awaiting, team, onOpen } = props;
  return (
    <tr className='relative border-b border-border-subtle transition-colors duration-release last:border-0 hover:bg-surface-default'>
      <td className='py-4 ps-2 pe-3'>
        <button
          className='flex cursor-pointer flex-col items-start rounded-chip text-start outline-none after:absolute after:inset-0 focus-visible:ring-2 focus-visible:ring-tone-ink'
          type='button'
          onClick={onOpen}
        >
          <span className='text-title'>{name}</span>
          <span className='text-overline text-fg-secondary'>
            {project.sourceShort} → {target}
          </span>
        </button>
      </td>
      <td className='px-3 py-4'>
        <div className='flex w-56 flex-col gap-1.5'>
          <span className='text-body-sm'>
            <span className='text-label'>{percent(verses[0], verses[1])}%</span>{' '}
            <span className='text-fg-secondary'>
              drafted · {verses[0].toLocaleString('en')} of {verses[1].toLocaleString('en')} verses
            </span>
          </span>
          <SegmentedBar label={stageSummary(segments)} segments={segments} size='sm' />
        </div>
      </td>
      <td className='px-3 py-4'>
        <div className='flex flex-col'>
          <span className='text-body-sm'>{props.books}</span>
          <span className='text-meta text-fg-secondary'>Last activity {props.lastActivity}</span>
        </div>
      </td>
      <td className='px-3 py-4'>
        <span
          className={awaiting > 0 ? 'text-title text-tone-ink' : 'text-title text-fg-secondary'}
        >
          {awaiting}
        </span>
      </td>
      <td className='py-4 ps-3 pe-2'>
        <AvatarStack className='justify-end' overflowLabel={count => `${count} more`} size='sm'>
          {team.map(initials => (
            <Avatar key={initials}>
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
          ))}
        </AvatarStack>
      </td>
    </tr>
  );
}

export function ProjectsList({ chapters, onOpen }: { chapters: Chapter[]; onOpen: () => void }) {
  const drafted = chapters.reduce((sum, chapter) => sum + chapter.versesDone, 0);
  const total = chapters.reduce((sum, chapter) => sum + chapter.verses, 0);
  const awaiting = withNotes(chapters).length;
  const everyone = awaiting + otherProjects.reduce((sum, other) => sum + other.awaiting, 0);
  const translators = members.filter(member => member.role === 'translator');

  return (
    <div className='flex flex-col gap-8'>
      <div className='flex flex-col gap-2'>
        <span className='text-overline text-tone-ink'>Oral Bible translation</span>
        <h1 className='text-display'>Projects</h1>
        <p className='text-lead text-fg-secondary'>
          {otherProjects.length + 1} active projects · {everyone} passages with community notes
          waiting
        </p>
      </div>
      <div className='overflow-x-auto'>
        <table className='w-full text-start text-body-sm'>
          <thead className='text-overline text-fg-secondary'>
            <tr className='border-b border-border-subtle'>
              <th className='py-3 ps-2 pe-3 text-start font-medium'>Project</th>
              <th className='px-3 py-3 text-start font-medium'>Progress</th>
              <th className='px-3 py-3 text-start font-medium'>Books</th>
              <th className='px-3 py-3 text-start font-medium'>Awaiting you</th>
              <th className='py-3 ps-3 pe-2 text-end font-medium'>Team</th>
            </tr>
          </thead>
          <tbody>
            <Row
              awaiting={awaiting}
              books={`${books[0]}–${books.at(-1)}`}
              lastActivity={project.lastActivity}
              name={project.name}
              segments={stageSegments(chapters)}
              target={project.target}
              team={translators.map(member => member.initials)}
              verses={[drafted, total]}
              onOpen={onOpen}
            />
            {otherProjects.map(other => (
              <Row
                key={other.name}
                awaiting={other.awaiting}
                books={other.books}
                lastActivity={other.lastActivity}
                name={other.name}
                segments={roughSegments(other.verses[0], other.verses[1])}
                target={other.target}
                team={other.team}
                verses={other.verses}
                onOpen={() => toast.info(`Only ${project.name} is built out in this example`)}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
