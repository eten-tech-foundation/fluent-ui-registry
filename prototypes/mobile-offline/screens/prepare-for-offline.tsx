'use client';

import {
  CaretRightIcon,
  CheckCircleIcon,
  DownloadSimpleIcon,
  HardDrivesIcon,
} from '@phosphor-icons/react';
import * as React from 'react';

import { MobileScreen, ScreenHeader } from '@/components/prototype/mobile/screen';
import { ProtoLink } from '@/components/prototype/proto-link';
import { useProto } from '@/components/prototype/provider';
import { Button } from '@/registry/web/ui/button';
import { Checkbox } from '@/registry/web/ui/checkbox';
import { Progress } from '@/registry/web/ui/progress';
import { toast } from '@/registry/web/ui/toaster';

import { audioPerChapter, chapters, project, resources } from '../data';

export function PrepareForOfflineScreen() {
  const { state, setState } = useProto();
  const id = React.useId();
  const [picked, setPicked] = React.useState<ReadonlySet<number>>(() => new Set([1, 2, 3]));
  const [included, setIncluded] = React.useState<ReadonlySet<string>>(
    () => new Set(['audio', 'notes'])
  );
  const [downloading, setDownloading] = React.useState(false);
  const prepared = state.preparedForOffline === true;

  React.useEffect(() => {
    if (!downloading) return;
    const done = window.setTimeout(() => {
      setDownloading(false);
      setState({ preparedForOffline: true });
    }, 1800);
    return () => window.clearTimeout(done);
  }, [downloading, setState]);

  const megabytes =
    picked.size * audioPerChapter +
    resources
      .filter(resource => resource.id !== 'audio' && included.has(resource.id))
      .reduce((sum, resource) => sum + resource.size, 0);

  const footer = prepared ? (
    <div className='flex items-center gap-3 text-tone-ink' data-tone='success'>
      <CheckCircleIcon className='size-5 shrink-0' weight='fill' />
      <span className='flex-1 text-label'>Ready offline</span>
      <Button size='sm' variant='ghost' onClick={() => setState({ preparedForOffline: false })}>
        Remove
      </Button>
    </div>
  ) : (
    <div className='flex flex-col gap-3'>
      {downloading ? <Progress aria-label='Downloading' size='sm' /> : null}
      <Button
        className='w-full'
        disabled={picked.size === 0}
        isLoading={downloading}
        loadingLabel='Downloading'
        size='lg'
        onClick={() => {
          if (state.online === false) toast.warning('Connect to the internet to download');
          else setDownloading(true);
        }}
      >
        <DownloadSimpleIcon />
        Download {picked.size} {picked.size === 1 ? 'chapter' : 'chapters'} · {megabytes} MB
      </Button>
    </div>
  );

  return (
    <MobileScreen
      className='flex flex-col gap-6'
      footer={footer}
      header={<ScreenHeader eyebrow={project.name} title='Prepare for offline' />}
    >
      <section className='flex flex-col gap-3'>
        <h2 className='text-overline text-fg-secondary'>Mark · chapters</h2>
        <div className='grid grid-cols-6 gap-2'>
          {chapters.map(chapter => {
            const on = picked.has(chapter);
            return (
              <Button
                aria-pressed={on}
                className='px-0 tabular-nums'
                key={chapter}
                size='sm'
                variant={on ? 'solid' : 'outline'}
                onClick={() => {
                  const next = new Set(picked);
                  if (on) next.delete(chapter);
                  else next.add(chapter);
                  setPicked(next);
                }}
              >
                {chapter}
              </Button>
            );
          })}
        </div>
      </section>
      <section className='flex flex-col gap-3'>
        <h2 className='text-overline text-fg-secondary'>Include</h2>
        <div className='flex flex-col gap-3 rounded-box bg-surface-highlight p-4'>
          {resources.map(resource => (
            <div className='flex items-center gap-3' key={resource.id}>
              <Checkbox
                checked={included.has(resource.id)}
                disabled={resource.id === 'audio'}
                id={`${id}-${resource.id}`}
                onCheckedChange={checked => {
                  const next = new Set(included);
                  if (checked) next.add(resource.id);
                  else next.delete(resource.id);
                  setIncluded(next);
                }}
              />
              <label className='flex-1 text-body' htmlFor={`${id}-${resource.id}`}>
                {resource.label}
              </label>
              <span className='text-meta text-fg-secondary tabular-nums'>
                {resource.id === 'audio'
                  ? `${picked.size * audioPerChapter} MB`
                  : `${resource.size} MB`}
              </span>
            </div>
          ))}
        </div>
      </section>
      <section className='flex flex-col gap-3'>
        <h2 className='text-overline text-fg-secondary'>On this phone</h2>
        <ProtoLink link='prepare.storage'>
          <button
            className='flex w-full cursor-pointer items-center gap-3 rounded-box bg-surface-highlight px-4 py-3 text-start hover:bg-surface-default focus-visible:ring-2 focus-visible:ring-tone-ink focus-visible:outline-none'
            type='button'
          >
            <HardDrivesIcon className='size-5 shrink-0 text-fg-secondary' />
            <span className='flex min-w-0 flex-1 flex-col'>
              <span className='text-label'>Manage device storage</span>
              <span className='text-body-sm text-fg-secondary'>
                {prepared ? '96 MB used' : '6 MB used'} · 2.1 GB free
              </span>
            </span>
            <CaretRightIcon className='size-5 text-fg-secondary rtl:-scale-x-100' />
          </button>
        </ProtoLink>
      </section>
    </MobileScreen>
  );
}
