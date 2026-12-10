'use client';

import {
  ArrowsClockwiseIcon,
  CaretRightIcon,
  CloudArrowDownIcon,
  TextAaIcon,
} from '@phosphor-icons/react';
import * as React from 'react';

import { MobileScreen, ScreenHeader } from '@/components/prototype/mobile/screen';
import { ProtoLink } from '@/components/prototype/proto-link';
import { useProto } from '@/components/prototype/provider';
import { cn } from '@/registry/web/lib/cn';
import { Switch } from '@/registry/web/ui/switch';

const rowStyles =
  'flex min-h-14 w-full items-center gap-3 px-4 py-3 text-start [&>svg:first-child]:size-5 [&>svg:first-child]:shrink-0 [&>svg:first-child]:text-fg-secondary';

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className='flex flex-col gap-2'>
      <h2 className='text-overline text-fg-secondary'>{title}</h2>
      <div className='flex flex-col divide-y divide-border-subtle overflow-hidden rounded-box bg-surface-highlight'>
        {children}
      </div>
    </section>
  );
}

export function SettingsScreen() {
  const { state } = useProto();
  const largeText = React.useId();
  return (
    <MobileScreen className='flex flex-col gap-6' header={<ScreenHeader title='Settings' />}>
      <Group title='Offline'>
        <ProtoLink link='settings.prepare'>
          <button
            className={cn(
              rowStyles,
              'cursor-pointer hover:bg-surface-default focus-visible:ring-2 focus-visible:ring-tone-ink focus-visible:outline-none focus-visible:ring-inset'
            )}
            type='button'
          >
            <CloudArrowDownIcon />
            <span className='flex min-w-0 flex-1 flex-col'>
              <span className='text-label'>Prepare for offline</span>
              <span className='text-body-sm text-fg-secondary'>
                {state.preparedForOffline === true ? 'Mark 1–3 ready' : 'Nothing downloaded yet'}
              </span>
            </span>
            <CaretRightIcon className='size-5 text-fg-secondary rtl:-scale-x-100' />
          </button>
        </ProtoLink>
        <div className={rowStyles}>
          <ArrowsClockwiseIcon />
          <span className='flex min-w-0 flex-1 flex-col'>
            <span className='text-label'>Sync</span>
            <span className='text-body-sm text-fg-secondary'>
              {state.online === false ? 'Waiting for a connection' : 'Synced 2 minutes ago'}
            </span>
          </span>
        </div>
      </Group>
      <Group title='Display'>
        <div className={rowStyles}>
          <TextAaIcon />
          <label className='min-w-0 flex-1 text-label' htmlFor={largeText}>
            Large text
          </label>
          <Switch id={largeText} />
        </div>
      </Group>
      <p className='text-center text-meta text-fg-secondary'>Fluent 3.2 · Next</p>
    </MobileScreen>
  );
}
