'use client';

import * as React from 'react';

import { DialogAction } from '@/components/prototype/mobile/dialog';
import { ProtoLink } from '@/components/prototype/proto-link';
import { useProto } from '@/components/prototype/provider';
import { Checkbox } from '@/registry/web/ui/checkbox';
import { toast } from '@/registry/web/ui/toaster';

import { formatBytes } from '../data';
import { useOffline } from '../parts';

/**
 * Chapters you're done with, all picked to start. Your own chapters never show here: they stay
 * while you're working on them. Neither does `keepBook`'s, when you're freeing space to download it.
 */
export function FreeSpaceScreen({
  doneLink,
  keepBook,
}: { doneLink?: string; keepBook?: string } = {}) {
  const { back } = useProto();
  const o = useOffline();
  const items = o.finishedHere.filter(f => f.book !== keepBook);
  const [picked, setPicked] = React.useState<string[]>(() => items.map(f => f.id));
  const bytes = items.filter(f => picked.includes(f.id)).reduce((s, f) => s + f.bytes, 0);
  const removeButton = (
    <DialogAction
      className='disabled:cursor-not-allowed disabled:opacity-(--opacity-disabled)'
      disabled={picked.length === 0}
      onClick={() => {
        o.setState({
          freed: [...o.freed, ...picked].join(','),
          lowStorage: false,
          ...(o.download === 'full' ? { download: 'downloading' } : {}),
        });
        toast.info(`Removed. ${formatBytes(bytes)} free again.`);
        if (!doneLink) back();
      }}
    >
      {picked.length ? `Remove · ${formatBytes(bytes)}` : 'Pick something to remove'}
    </DialogAction>
  );
  return (
    <div className='flex flex-col gap-4 px-4'>
      <ul className='flex flex-col gap-1'>
        {items.map(item => {
          const id = `free-${item.id}`;
          return (
            <li
              className='flex items-center gap-4 rounded-[16px] bg-surface-default px-4 py-3'
              key={item.id}
            >
              <Checkbox
                checked={picked.includes(item.id)}
                id={id}
                onCheckedChange={on =>
                  setPicked(p => (on ? [...p, item.id] : p.filter(x => x !== item.id)))
                }
              />
              <label className='flex min-w-0 flex-1 cursor-pointer flex-col gap-0.5' htmlFor={id}>
                <span className='text-body text-fg-primary'>{item.label}</span>
                <span className='text-label text-fg-secondary'>{item.why}</span>
              </label>
              <span className='text-meta text-fg-secondary'>{formatBytes(item.bytes)}</span>
            </li>
          );
        })}
      </ul>
      <p className='px-1 text-meta text-fg-secondary'>
        Recordings and comments are kept. You can download these chapters again any time.
      </p>
      <div className='flex flex-col gap-1'>
        {doneLink ? <ProtoLink link={doneLink}>{removeButton}</ProtoLink> : removeButton}
        <DialogAction quiet onClick={back}>
          Cancel
        </DialogAction>
      </div>
    </div>
  );
}
