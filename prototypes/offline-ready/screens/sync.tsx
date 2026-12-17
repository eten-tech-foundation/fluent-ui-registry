'use client';

import { CellSignalHighIcon, CloudArrowUpIcon } from '@phosphor-icons/react';

import {
  BackButton,
  ListRow,
  NextHeader,
  NextScreen,
} from '@/components/prototype/mobile/next-skin';
import { ProtoLink } from '@/components/prototype/proto-link';
import { cn } from '@/registry/web/lib/cn';
import { Button } from '@/registry/web/ui/button';
import { toast } from '@/registry/web/ui/toaster';

import { SectionLabel, pendingUploads, useOffline, useReadiness, useSyncState } from '../parts';

/**
 * Sync: whether your work has reached the server, and what's waiting to go up. Downloads live on
 * the Offline page; Sync points there instead of keeping its own copy of the queue or the mobile
 * data switch.
 */
export function SyncScreen() {
  const o = useOffline();
  const sync = useSyncState();
  const ready = useReadiness();
  return (
    <NextScreen
      header={
        <NextHeader>
          <BackButton />
        </NextHeader>
      }
    >
      <h1 className='px-5 pt-2 pb-4 text-heading text-fg-primary'>Sync</h1>

      <section
        aria-live='polite'
        className='mx-5 flex flex-col gap-3 rounded-[24px] bg-surface-default p-5'
      >
        <div className='flex items-start gap-3'>
          <sync.icon
            aria-hidden
            className={cn(
              'size-7 shrink-0',
              !o.uploads && o.online ? 'text-accent-primary' : 'text-fg-secondary'
            )}
          />
          <div className='flex min-w-0 flex-col gap-1'>
            <p className='text-title text-fg-primary'>{sync.title}</p>
            <p className='text-meta text-fg-secondary'>{sync.line}</p>
          </div>
        </div>
        {o.online ? (
          <Button
            className='self-start'
            size='sm'
            variant='outline'
            onClick={() => {
              if (o.uploads && !o.mobileData) {
                o.setState({ uploads: false });
                toast.info('Uploaded over mobile data, this once.');
              } else {
                o.setState({ uploads: false });
                toast.info('Synced. Everything is up to date.');
              }
            }}
          >
            {o.uploads && !o.mobileData ? 'Upload now with mobile data' : 'Sync now'}
          </Button>
        ) : null}
      </section>

      <div className='flex flex-col px-1'>
        {o.uploads ? (
          <>
            <SectionLabel>Waiting to upload</SectionLabel>
            <ul className='flex flex-col'>
              {pendingUploads.map(item => (
                <li className='flex min-h-16 items-center gap-4 px-4 py-3' key={item.id}>
                  <CloudArrowUpIcon aria-hidden className='size-6 shrink-0 text-fg-secondary' />
                  <span className='flex min-w-0 flex-col gap-0.5'>
                    <span className='text-body text-fg-primary'>{item.title}</span>
                    <span className='text-label text-fg-secondary'>{item.detail}</span>
                  </span>
                </li>
              ))}
            </ul>
          </>
        ) : null}

        <SectionLabel>Downloads</SectionLabel>
        <ProtoLink link='sync.offline'>
          <ListRow icon={ready.icon} subtitle={ready.title} title='Offline' trailing='chevron' />
        </ProtoLink>
        <ProtoLink link='sync.offline'>
          <ListRow
            icon={CellSignalHighIcon}
            subtitle={
              o.mobileData
                ? 'On, for uploads and downloads'
                : 'Off: uploads and downloads wait for Wi‑Fi'
            }
            title='Use mobile data'
            trailing='chevron'
          />
        </ProtoLink>
      </div>
    </NextScreen>
  );
}
