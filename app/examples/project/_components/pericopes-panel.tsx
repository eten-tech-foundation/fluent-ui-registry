'use client';

import {
  ArchiveIcon,
  DotsThreeIcon,
  ListIcon,
  MagnifyingGlassIcon,
  SquaresFourIcon,
  UserPlusIcon,
} from '@phosphor-icons/react';
import { useMemo, useState } from 'react';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/registry/web/ui/alert-dialog';
import { Avatar, AvatarFallback, AvatarStack } from '@/registry/web/ui/avatar';
import { Button } from '@/registry/web/ui/button';
import { ButtonGroup } from '@/registry/web/ui/button-group';
import { CategoryTag } from '@/registry/web/ui/category-tag';
import { Checkbox } from '@/registry/web/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/registry/web/ui/dropdown-menu';
import { Field, FieldLabel } from '@/registry/web/ui/field';
import { fillsTotal } from '@/registry/web/lib/workflow';
import { PassageCover } from '@/registry/web/ui/cover';
import { IconButton } from '@/registry/web/ui/icon-button';
import { Input } from '@/registry/web/ui/input';
import type { Stage } from '@/registry/web/ui/segmented-bar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '@/registry/web/ui/select';
import { StageRing } from '@/registry/web/ui/stage-ring';
import { toast } from '@/registry/web/ui/toaster';

import {
  fillsOf,
  genres,
  me,
  type Pericope,
  personName,
  stageLabels,
  stageOrder,
  statusLine,
} from './data';
import { StageLabel } from './stage-label';

type View = 'list' | 'grid';

function Assignees({ initials }: { initials: string[] }) {
  if (initials.length === 0)
    return <span className='text-body-sm text-fg-secondary'>Unassigned</span>;
  return (
    <AvatarStack
      aria-label={initials.map(personName).join(', ')}
      max={3}
      overflowLabel={count => `${count} more`}
      size='sm'
    >
      {initials.map(person => (
        <Avatar key={person}>
          <AvatarFallback>{person}</AvatarFallback>
        </Avatar>
      ))}
    </AvatarStack>
  );
}

function RowMenu({
  row,
  onOpen,
  onMove,
  onArchive,
}: {
  row: Pericope;
  onOpen: () => void;
  onMove: (stage: Stage) => void;
  onArchive: () => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <IconButton label={`Actions for ${row.reference}`} size='sm'>
          <DotsThreeIcon />
        </IconButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end'>
        <DropdownMenuItem onSelect={onOpen}>Open details</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>Move to stage</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={row.stage} onValueChange={value => onMove(value as Stage)}>
          {stageOrder.map(stage => (
            <DropdownMenuRadioItem key={stage} value={stage}>
              {stageLabels[stage]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant='danger' onSelect={onArchive}>
          Archive
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function PericopesPanel({
  rows,
  onOpen,
  onChange,
  onArchive,
}: {
  rows: Pericope[];
  onOpen: (id: string) => void;
  onChange: (id: string, patch: Partial<Pericope>) => void;
  onArchive: (ids: string[]) => void;
}) {
  const [query, setQuery] = useState('');
  const [stage, setStage] = useState<Stage | 'all'>('all');
  const [onlyMine, setOnlyMine] = useState(false);
  const [view, setView] = useState<View>('list');
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return rows.filter(
      row =>
        (stage === 'all' || row.stage === stage) &&
        (!onlyMine || row.assignees.includes(me)) &&
        (!needle || `${row.reference} ${row.title}`.toLowerCase().includes(needle))
    );
  }, [rows, query, stage, onlyMine]);

  const picked = visible.filter(row => selected.has(row.id));
  const allPicked = visible.length > 0 && picked.length === visible.length;

  function toggle(id: string, on: boolean) {
    setSelected(previous => {
      const next = new Set(previous);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function move(row: Pericope, next: Stage) {
    onChange(row.id, { stage: next });
    toast.success(`${row.reference} moved to ${stageLabels[next]}`);
  }

  function archive(ids: string[]) {
    onArchive(ids);
    setSelected(new Set());
    toast(`Archived ${ids.length} ${ids.length === 1 ? 'pericope' : 'pericopes'}`, {
      action: { label: 'Undo', onClick: () => toast.info('Nothing to undo in the example') },
    });
  }

  function clearFilters() {
    setQuery('');
    setStage('all');
    setOnlyMine(false);
  }

  return (
    <div className='flex flex-col gap-4'>
      <div className='flex flex-wrap items-center gap-3'>
        <div className='relative w-64'>
          <MagnifyingGlassIcon className='pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-secondary' />
          <Input
            aria-label='Search pericopes'
            className='pl-9'
            placeholder='Search by reference or title'
            size='sm'
            value={query}
            onChange={event => setQuery(event.target.value)}
          />
        </div>
        <Select value={stage} onValueChange={value => setStage(value as Stage | 'all')}>
          <SelectTrigger aria-label='Filter by stage' className='w-44' size='sm'>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value='all'>All stages</SelectItem>
            <SelectSeparator />
            {stageOrder.map(value => (
              <SelectItem key={value} value={value}>
                {stageLabels[value]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Field className='flex-row items-center gap-2'>
          <Checkbox checked={onlyMine} onCheckedChange={value => setOnlyMine(value === true)} />
          <FieldLabel>Assigned to me</FieldLabel>
        </Field>
        <ButtonGroup attached aria-label='View' className='ml-auto'>
          <IconButton
            aria-pressed={view === 'list'}
            label='List view'
            size='sm'
            variant={view === 'list' ? 'soft' : 'outline'}
            onClick={() => setView('list')}
          >
            <ListIcon />
          </IconButton>
          <IconButton
            aria-pressed={view === 'grid'}
            label='Grid view'
            size='sm'
            variant={view === 'grid' ? 'soft' : 'outline'}
            onClick={() => setView('grid')}
          >
            <SquaresFourIcon />
          </IconButton>
        </ButtonGroup>
      </div>

      {picked.length > 0 ? (
        <div className='flex items-center gap-3 rounded-box bg-surface-default px-4 py-2'>
          <span className='text-label'>{picked.length} selected</span>
          <Button
            size='sm'
            variant='soft'
            onClick={() => toast.info(`Assign ${picked.length} to a translator`)}
          >
            <UserPlusIcon />
            Assign
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button size='sm' tone='danger' variant='soft'>
                <ArchiveIcon />
                Archive
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Archive {picked.length} pericopes?</AlertDialogTitle>
                <AlertDialogDescription>
                  Archived pericopes leave the workflow. Their takes are kept.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Keep them</AlertDialogCancel>
                <AlertDialogAction tone='danger' onClick={() => archive(picked.map(row => row.id))}>
                  Archive
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <Button
            className='ml-auto'
            size='sm'
            variant='ghost'
            onClick={() => setSelected(new Set())}
          >
            Clear selection
          </Button>
        </div>
      ) : null}

      {visible.length === 0 ? (
        <div className='flex flex-col items-center gap-3 rounded-box border border-dashed border-border-subtle px-6 py-14 text-center'>
          <p className='text-title'>No pericopes match</p>
          <p className='max-w-sm text-body-sm text-fg-secondary'>
            Try another stage, or clear the search to see the whole book.
          </p>
          <Button size='sm' variant='outline' onClick={clearFilters}>
            Clear filters
          </Button>
        </div>
      ) : view === 'list' ? (
        <div className='overflow-x-auto rounded-box border border-border-subtle bg-surface-highlight'>
          <table className='w-full text-left text-body-sm'>
            <thead className='text-overline text-fg-secondary'>
              <tr className='border-b border-border-subtle'>
                <th className='w-10 py-3 pl-4'>
                  <Checkbox
                    aria-label='Select all'
                    checked={allPicked ? true : picked.length > 0 ? 'indeterminate' : false}
                    onCheckedChange={value =>
                      setSelected(value === true ? new Set(visible.map(row => row.id)) : new Set())
                    }
                  />
                </th>
                <th className='px-3 py-3 font-medium'>Pericope</th>
                <th className='px-3 py-3 font-medium'>Stage</th>
                <th className='px-3 py-3 font-medium'>Genre</th>
                <th className='px-3 py-3 font-medium'>Team</th>
                <th className='px-3 py-3 text-right font-medium'>Takes</th>
                <th className='px-3 py-3 font-medium'>Updated</th>
                <th className='w-12 py-3 pr-3' />
              </tr>
            </thead>
            <tbody>
              {visible.map(row => (
                <tr
                  key={row.id}
                  className='border-b border-border-subtle transition-colors duration-release last:border-0 hover:bg-surface-default data-[selected=true]:bg-surface-default'
                  data-selected={selected.has(row.id)}
                >
                  <td className='py-3 pl-4'>
                    <Checkbox
                      aria-label={`Select ${row.reference}`}
                      checked={selected.has(row.id)}
                      onCheckedChange={value => toggle(row.id, value === true)}
                    />
                  </td>
                  <td className='px-3 py-3'>
                    <button
                      className='flex cursor-pointer flex-col items-start rounded-chip text-left outline-none focus-visible:ring-2 focus-visible:ring-tone-ink'
                      type='button'
                      onClick={() => onOpen(row.id)}
                    >
                      <span className='text-label'>{row.reference}</span>
                      <span className='text-fg-secondary'>{row.title}</span>
                    </button>
                  </td>
                  <td className='px-3 py-3'>
                    <StageLabel stage={row.stage} />
                  </td>
                  <td className='px-3 py-3'>
                    <CategoryTag color={genres[row.genre].color}>
                      {genres[row.genre].label}
                    </CategoryTag>
                  </td>
                  <td className='px-3 py-3'>
                    <Assignees initials={row.assignees} />
                  </td>
                  <td className='px-3 py-3 text-right tabular-nums'>{row.takes}</td>
                  <td className='px-3 py-3 whitespace-nowrap text-fg-secondary'>{row.updated}</td>
                  <td className='py-3 pr-3 text-right'>
                    <RowMenu
                      row={row}
                      onArchive={() => archive([row.id])}
                      onMove={next => move(row, next)}
                      onOpen={() => onOpen(row.id)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className='grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5'>
          {visible.map(row => {
            const [chapter, verses] = row.reference.split(':');
            const fills = fillsOf(row);
            return (
              <PassageCover
                key={row.id}
                asChild
                badge={<StageRing fills={fills} label={statusLine(row)} />}
                eyebrow={chapter}
                groupSeed='Mark'
                heading={verses ?? chapter}
                meta={statusLine(row)}
                progress={fillsTotal(fills)}
                seed={row.id}
                title={row.title}
              >
                <button type='button' onClick={() => onOpen(row.id)} />
              </PassageCover>
            );
          })}
        </div>
      )}
    </div>
  );
}
