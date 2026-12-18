'use client';

import { CloudArrowUpIcon, DownloadSimpleIcon, WarningCircleIcon } from '@phosphor-icons/react';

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
 * the Offline page; Sync's row into it says how they stand, instead of keeping its own copy of the
 * queue or the mobile data switch.
 */
export function SyncScreen() {
  const o = useOffline();
  const sync = useSyncState();
  const ready = useReadiness();
  const pending = o.uploads || o.uploadFailed;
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
        className='mx-5 flex items-start gap-3 rounded-[24px] bg-surface-default p-5'
      >
        <sync.icon
          aria-hidden
          className={cn(
            'size-7 shrink-0',
            sync.failed
              ? 'text-tone-ink'
              : !pending && o.online
                ? 'text-accent-primary'
                : 'text-fg-secondary'
          )}
          data-tone={sync.failed ? 'danger' : undefined}
        />
        <div className='flex min-w-0 flex-1 flex-col gap-3'>
          <div className='flex flex-col gap-1'>
            <p className='text-title text-fg-primary'>{sync.title}</p>
            <p className='text-meta text-fg-secondary'>{sync.line}</p>
          </div>
          {o.online ? (
            <Button
              className='self-start'
              size='sm'
              variant='outline'
              onClick={() => {
                o.setState({ uploads: 'none' });
                if (o.uploads && !o.mobileData) toast.info('Uploaded over mobile data, this once.');
                else if (o.uploadFailed) toast.info('Uploaded. Everything is up to date.');
                else toast.info('Synced. Everything is up to date.');
              }}
            >
              {sync.failed
                ? 'Try again'
                : o.uploads && !o.mobileData
                  ? 'Upload now with mobile data'
                  : 'Sync now'}
            </Button>
          ) : null}
        </div>
      </section>

      <div className='flex flex-col px-1'>
        {pending ? (
          <>
            <SectionLabel>Waiting to upload</SectionLabel>
            <ul className='flex flex-col'>
              {pendingUploads.map(item => {
                const failed = sync.failed && item.id === 'take';
                const ItemIcon = failed ? WarningCircleIcon : CloudArrowUpIcon;
                return (
                  <li className='flex min-h-16 items-center gap-4 px-4 py-3' key={item.id}>
                    <ItemIcon
                      aria-hidden
                      className={cn(
                        'size-6 shrink-0',
                        failed ? 'text-tone-ink' : 'text-fg-secondary'
                      )}
                      data-tone={failed ? 'danger' : undefined}
                    />
                    <span className='flex min-w-0 flex-col gap-0.5'>
                      <span className='text-body text-fg-primary'>{item.title}</span>
                      <span className='text-label text-fg-secondary'>
                        {failed ? 'Didn’t upload · 4 MB' : item.detail}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </>
        ) : null}

        <SectionLabel>Downloads</SectionLabel>
        <ProtoLink link='sync.offline'>
          <ListRow
            icon={DownloadSimpleIcon}
            subtitle={o.download === 'done' ? 'What’s on this phone, and mobile data' : ready.short}
            title='Offline'
            trailing='chevron'
          />
        </ProtoLink>
      </div>
    </NextScreen>
  );
}
