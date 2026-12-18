'use client';

import * as React from 'react';

import { DialogAction } from '@/components/prototype/mobile/dialog';
import { ProtoLink } from '@/components/prototype/proto-link';
import { useProto } from '@/components/prototype/provider';
import { toast } from '@/registry/web/ui/toaster';

import { chapterBytes, formatBytes } from '../data';
import { SwitchRow, myChapters, useOffline } from '../parts';

/** Your chapters, ready to download in one tap, and whether to keep doing it on its own. */
export function GetReadyScreen() {
  const { back } = useProto();
  const o = useOffline();
  const [keep, setKeep] = React.useState(true);
  return (
    <div className='flex flex-col gap-4 px-4'>
      <ul className='flex flex-col gap-1'>
        {myChapters.map(({ book, chapter }) => (
          <li
            className='flex items-center justify-between gap-3 rounded-[16px] bg-surface-default px-4 py-3'
            key={`${book.id}:${chapter.number}`}
          >
            <span className='flex flex-col gap-0.5'>
              <span className='text-body text-fg-primary'>
                {book.name} {chapter.number}
              </span>
              <span className='text-label text-fg-secondary'>
                {chapter.mine === 'draft' ? 'Yours to draft' : 'Yours to check'}
              </span>
            </span>
            <span className='text-meta text-fg-secondary'>
              {formatBytes(chapterBytes(chapter, o.images))}
            </span>
          </li>
        ))}
      </ul>
      <SwitchRow
        checked={keep}
        description='New chapters download on Wi‑Fi when you get them, and leave once they move on.'
        onCheckedChange={setKeep}
        title='Keep my chapters on this phone'
      />
      <div className='flex flex-col gap-1'>
        <DialogAction
          onClick={() => {
            o.setState({ download: 'downloading', auto: keep });
            toast.info('Downloading. It keeps going if you leave the app.');
            back();
          }}
        >
          Download · {formatBytes(o.myBytes)}
        </DialogAction>
        <ProtoLink link='get-ready.choose'>
          <DialogAction quiet>Choose what to download</DialogAction>
        </ProtoLink>
        <DialogAction
          quiet
          onClick={() => {
            o.setState({ offerDismissed: true });
            toast.info('Home offers again when you get new chapters.');
            back();
          }}
        >
          Not now
        </DialogAction>
      </div>
    </div>
  );
}
