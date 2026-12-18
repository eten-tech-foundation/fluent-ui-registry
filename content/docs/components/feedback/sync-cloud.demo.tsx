'use client';

import * as React from 'react';

import { Button } from '@/registry/web/ui/button';
import { IconButton } from '@/registry/web/ui/icon-button';
import { SyncCloud, type SyncCloudStatus } from '@/registry/web/ui/sync-cloud';

/** Fluent Mobile's header labels for each status. */
const labels: Record<SyncCloudStatus, string> = {
  checking: 'Checking connection. Open Sync page.',
  synced: 'Online · all synced. Open Sync page.',
  syncing: 'Syncing… Open Sync page.',
  pending: 'Online · upload pending. Open Sync page.',
  updates: 'Updates available. Tap to sync.',
  failed: 'Upload failed. Open Sync page to retry.',
  offline: 'Offline · nothing pending. Open Sync page.',
  'offline-pending': 'Offline · upload pending. Open Sync page.',
};

const statuses = Object.keys(labels) as SyncCloudStatus[];

// #region SyncCloudDemo
export function SyncCloudDemo() {
  const [status, setStatus] = React.useState<SyncCloudStatus>('syncing');
  return (
    <div className='flex flex-col items-center gap-8'>
      <IconButton label={labels[status]} size='xl' variant='tactile'>
        <SyncCloud status={status} />
      </IconButton>
      <div className='flex max-w-lg flex-wrap justify-center gap-2'>
        {statuses.map(option => (
          <Button
            key={option}
            aria-pressed={option === status}
            size='sm'
            variant={option === status ? 'inverse' : 'outline'}
            onClick={() => setStatus(option)}
          >
            {option}
          </Button>
        ))}
      </div>
    </div>
  );
}
// #endregion SyncCloudDemo

// #region SyncCloudStates
export function SyncCloudStates() {
  return (
    <div className='grid w-full grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4'>
      {statuses.map(status => (
        <div key={status} className='flex flex-col items-center gap-3'>
          <IconButton label={labels[status]} size='xl' variant='tactile'>
            <SyncCloud status={status} />
          </IconButton>
          <span className='text-overline text-fg-secondary'>{status}</span>
        </div>
      ))}
    </div>
  );
}
// #endregion SyncCloudStates

// #region SyncCloudDirections
export function SyncCloudDirections() {
  return (
    <div className='flex flex-wrap justify-center gap-12'>
      {(['up', 'down', 'both'] as const).map(direction => (
        <div key={direction} className='flex flex-col items-center gap-3'>
          <IconButton label={labels.syncing} size='xl' variant='tactile'>
            <SyncCloud direction={direction} status='syncing' />
          </IconButton>
          <span className='text-overline text-fg-secondary'>{direction}</span>
        </div>
      ))}
    </div>
  );
}
// #endregion SyncCloudDirections

// #region SyncCloudModes
export function SyncCloudModes() {
  return (
    <div className='grid w-full grid-cols-1 gap-3 sm:grid-cols-3'>
      {(['hardware', 'canvas', 'accent'] as const).map(mode => (
        <div
          key={mode}
          className='flex h-36 flex-col items-center justify-center gap-4 rounded-box bg-bg-default text-fg-primary'
          data-mode={mode}
        >
          <div className='flex gap-3'>
            {(['syncing', 'synced', 'pending'] as const).map(status => (
              <IconButton
                key={status}
                label={labels[status]}
                size='xl'
                variant={mode === 'hardware' ? 'tactile' : 'flat'}
              >
                <SyncCloud status={status} />
              </IconButton>
            ))}
          </div>
          <span className='text-overline text-fg-secondary'>{mode}</span>
        </div>
      ))}
    </div>
  );
}
// #endregion SyncCloudModes
