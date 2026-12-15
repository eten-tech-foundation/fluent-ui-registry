'use client';

import { CheckIcon } from '@phosphor-icons/react';
import * as React from 'react';

import { DialogAction } from '@/components/prototype/mobile/dialog';
import { ProtoLink } from '@/components/prototype/proto-link';
import { useProto } from '@/components/prototype/provider';
import { cn } from '@/registry/web/lib/cn';
import { toast } from '@/registry/web/ui/toaster';

import { chapterWords, formatBytes, freeBytes, lowFreeBytes, mark, sumBytes } from '../data';
import { SwitchRow, useChapterStatus, useOffline } from '../parts';

/** Your chapters or the whole book, with or without images, and the cost before you commit. */
export function DownloadBookScreen() {
  const { back } = useProto();
  const o = useOffline();
  const status = useChapterStatus();
  const [choice, setChoice] = React.useState<'mine' | 'all'>('all');
  const [images, setImages] = React.useState(o.images);

  const mine = mark.chapters.filter(c => c.mine);
  const missing = (list: typeof mark.chapters) =>
    list.filter(c => status(mark, c).kind !== 'on-phone');
  const options = [
    {
      id: 'mine' as const,
      title: 'Your chapters',
      detail: chapterWords(mine.map(c => c.number)),
      todo: missing(mine),
    },
    {
      id: 'all' as const,
      title: 'All of Mark',
      detail: `${mark.chapters.length} chapters`,
      todo: missing(mark.chapters),
    },
  ];
  const picked = options.find(x => x.id === choice)!;
  const bytes = sumBytes(picked.todo, images);
  const free = o.lowStorage ? lowFreeBytes : freeBytes;
  const fits = bytes <= free;

  return (
    <div className='flex flex-col gap-4 px-4'>
      <div className='flex flex-col gap-1' role='radiogroup' aria-label='What to download'>
        {options.map(option => {
          const done = option.todo.length === 0;
          const selected = option.id === choice;
          return (
            <button
              aria-checked={selected}
              className={cn(
                'flex min-h-16 cursor-pointer items-center gap-4 rounded-[16px] px-4 py-3 text-start outline-none focus-visible:ring-2 focus-visible:ring-tone-ink',
                selected ? 'bg-surface-default ring-2 ring-fg-primary' : 'bg-surface-default'
              )}
              key={option.id}
              onClick={() => setChoice(option.id)}
              role='radio'
              type='button'
            >
              <span className='flex min-w-0 flex-1 flex-col gap-0.5'>
                <span className='text-body text-fg-primary'>{option.title}</span>
                <span className='text-label text-fg-secondary'>
                  {option.detail} ·{' '}
                  {done ? 'Already on this phone' : formatBytes(sumBytes(option.todo, images))}
                </span>
              </span>
              {selected ? <CheckIcon aria-hidden className='size-6 text-fg-primary' /> : null}
            </button>
          );
        })}
      </div>
      <SwitchRow
        checked={images}
        description='The large part. Audio, text, notes and questions always come.'
        onCheckedChange={setImages}
        title='Images and maps'
      />
      <p aria-live='polite' className='px-1 text-meta text-fg-secondary'>
        {bytes === 0
          ? 'Everything you picked is already on this phone.'
          : fits
            ? `${formatBytes(bytes)} · ${formatBytes(free - bytes)} left after this${
                o.download === 'waiting' && !o.mobileData ? '. Downloads on Wi‑Fi.' : ''
              }`
            : `Not enough space: this needs ${formatBytes(bytes)}, and ${formatBytes(free)} is free.`}
      </p>
      {fits ? (
        <ProtoLink link='download-book.space'>
          <button
            className='-my-2 cursor-pointer self-start px-1 py-2 text-meta text-fg-primary underline underline-offset-2 outline-none focus-visible:ring-2 focus-visible:ring-tone-ink'
            type='button'
          >
            Manage space on this phone
          </button>
        </ProtoLink>
      ) : null}
      <div className='flex flex-col gap-1'>
        {fits ? (
          <DialogAction
            className='disabled:cursor-not-allowed disabled:opacity-(--opacity-disabled)'
            disabled={bytes === 0}
            onClick={() => {
              o.setState(
                choice === 'all'
                  ? { markWhole: true, images }
                  : { extra: mine.map(c => c.number).join(','), images }
              );
              toast.info(`Downloading ${picked.title.toLowerCase()} · ${formatBytes(bytes)}`);
              back();
            }}
          >
            Download · {formatBytes(bytes)}
          </DialogAction>
        ) : (
          <ProtoLink link='download-book.space'>
            <DialogAction>Free up space</DialogAction>
          </ProtoLink>
        )}
        <DialogAction quiet onClick={back}>
          Cancel
        </DialogAction>
      </div>
    </div>
  );
}
