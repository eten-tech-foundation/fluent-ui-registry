'use client';

import { BroomIcon, CaretRightIcon } from '@phosphor-icons/react';

import {
  BackButton,
  ListRow,
  NextHeader,
  NextScreen,
} from '@/components/prototype/mobile/next-skin';
import { ProtoLink } from '@/components/prototype/proto-link';
import { cn } from '@/registry/web/lib/cn';
import { Button } from '@/registry/web/ui/button';
import { BookCover } from '@/registry/web/ui/cover';
import { Progress } from '@/registry/web/ui/progress';
import { toast } from '@/registry/web/ui/toaster';

import {
  baseBytes,
  books,
  chapterWords,
  formatBytes,
  freeBytes,
  lowFreeBytes,
  sumBytes,
} from '../data';
import { SectionLabel, SwitchRow, useChapterStatus, useOffline, useReadiness } from '../parts';

/**
 * Everything offline on one page: whether you're ready, the three choices that matter, what each
 * book keeps on the phone, and the space it takes.
 */
export function OfflineScreen() {
  const o = useOffline();
  const ready = useReadiness();
  const status = useChapterStatus();
  const freeable = o.finishedHere.reduce((s, f) => s + f.bytes, 0);

  const mine = books.flatMap(b => b.chapters.filter(c => c.mine));
  const imageExtra = sumBytes(mine, true) - sumBytes(mine, false);

  // What each book keeps on the phone, finished chapters included until they're freed.
  const rows = books.map(book => {
    const here = book.chapters.filter(c => status(book, c).kind === 'on-phone');
    const bytes = sumBytes(here, o.images);
    const words = here.length
      ? chapterWords(
          here.map(c => c.number),
          book.chapters.length
        )
      : 'Nothing downloaded';
    return { book, bytes, words };
  });
  const luke = o.finishedHere.find(f => f.book === 'luke');
  const used = baseBytes + rows.reduce((sum, r) => sum + r.bytes, 0) + (luke?.bytes ?? 0);
  const free = o.lowStorage ? lowFreeBytes : freeBytes;

  return (
    <NextScreen
      header={
        <NextHeader>
          <BackButton />
        </NextHeader>
      }
    >
      <h1 className='px-5 pt-2 pb-4 text-heading text-fg-primary'>Offline</h1>

      {/* Where the phone stands, said in words, with the one action that fits. */}
      <section
        aria-live='polite'
        className='mx-5 flex flex-col gap-3 rounded-[24px] bg-surface-default p-5'
      >
        <div className='flex items-start gap-3'>
          <ready.icon
            aria-hidden
            className={cn(
              'size-7 shrink-0',
              ready.tone === 'ready' ? 'text-accent-primary' : 'text-fg-secondary'
            )}
            weight={ready.tone === 'ready' ? 'fill' : 'regular'}
          />
          <div className='flex min-w-0 flex-col gap-1'>
            <p className='text-title text-fg-primary'>{ready.title}</p>
            <p className='text-meta text-fg-secondary'>{ready.line}</p>
          </div>
        </div>
        {'progress' in ready && ready.progress !== undefined ? (
          <Progress aria-label='Download progress' size='sm' value={ready.progress * 100} />
        ) : null}
        {o.download === 'downloading' && o.online ? (
          <Button
            className='self-start'
            size='sm'
            variant='outline'
            onClick={() => {
              o.setState({ download: 'waiting', mobileData: false });
              toast.info('Paused. It picks up again on Wi‑Fi.');
            }}
          >
            Pause
          </Button>
        ) : null}
        {o.download === 'waiting' && o.online ? (
          <Button
            className='self-start'
            size='sm'
            variant='outline'
            onClick={() => {
              o.setState({ download: 'downloading' });
              toast.info('Using mobile data for this download only.');
            }}
          >
            Use mobile data this time
          </Button>
        ) : null}
        {o.download === 'failed' && o.online ? (
          <Button
            className='self-start'
            size='sm'
            variant='outline'
            onClick={() => o.setState({ download: 'downloading' })}
          >
            Try again
          </Button>
        ) : null}
        {o.download === 'full' ? (
          <ProtoLink link='offline.free-space'>
            <Button className='self-start' size='sm' variant='outline'>
              Free up space
            </Button>
          </ProtoLink>
        ) : null}
        {o.download === 'none' && o.online && !o.auto ? (
          <Button
            className='self-start'
            size='sm'
            onClick={() => o.setState({ download: 'downloading' })}
          >
            Download my chapters · {formatBytes(o.myBytes)}
          </Button>
        ) : null}
      </section>

      <div className='flex flex-col px-1'>
        <SectionLabel>What to download</SectionLabel>
        <SwitchRow
          checked={o.auto}
          description='The chapters you’re drafting or checking download on their own, and leave once they move on.'
          onCheckedChange={auto => o.setState({ auto })}
          title='Keep my chapters on this phone'
        />
        <SwitchRow
          checked={o.images}
          description={`Adds ${formatBytes(imageExtra)} for your chapters. Audio, text, notes and questions always come.`}
          onCheckedChange={images => o.setState({ images })}
          title='Images and maps'
        />
        <SwitchRow
          checked={o.mobileData}
          description={
            o.mobileData
              ? 'Downloads and uploads use mobile data when there’s no Wi‑Fi.'
              : 'Off: downloads and uploads wait for Wi‑Fi.'
          }
          onCheckedChange={mobileData => o.setState({ mobileData })}
          title='Use mobile data'
        />

        <SectionLabel>On this phone</SectionLabel>
        {rows.map(({ book, bytes, words }) => {
          const row = (
            <ListRow
              aria-label={`${book.name}. ${words}${bytes ? `, ${formatBytes(bytes)}` : ''}`}
              leading={
                <span className='w-10 shrink-0'>
                  <BookCover
                    groupSeed={book.name}
                    heading=''
                    progress={book.recorded}
                    seed={`${book.name}:book`}
                  />
                </span>
              }
              subtitle={bytes ? `${words} · ${formatBytes(bytes)}` : words}
              title={book.name}
              trailing={book.id === 'mark' ? 'chevron' : undefined}
            />
          );
          return book.id === 'mark' ? (
            <ProtoLink key={book.id} link='offline.book'>
              {row}
            </ProtoLink>
          ) : (
            <div key={book.id}>{row}</div>
          );
        })}
        {luke ? (
          <ListRow
            subtitle={`Río de Vida · ${chapterWords(luke.chapters)} · ${formatBytes(luke.bytes)}`}
            title='Luke'
          />
        ) : null}

        <SectionLabel>Space</SectionLabel>
        <div className='flex flex-col gap-2 px-4 py-2'>
          <Progress
            aria-label={`Fluent uses ${formatBytes(used)}. ${formatBytes(free)} free on this phone.`}
            size='sm'
            tone={o.lowStorage ? 'danger' : undefined}
            value={(used / (used + free)) * 100}
          />
          <p className='text-meta text-fg-secondary'>
            Fluent uses {formatBytes(used)} · {formatBytes(free)} free
            {o.lowStorage ? '. Your phone is almost full.' : ''}
          </p>
        </div>
        <ProtoLink link='offline.free-space'>
          <ListRow
            disabled={!freeable}
            icon={BroomIcon}
            subtitle={
              freeable
                ? `${formatBytes(freeable)} of chapters you’ve finished with`
                : 'Nothing you’ve finished with is left on the phone'
            }
            title='Free up space'
            trailing={
              freeable ? (
                <CaretRightIcon aria-hidden className='size-6 text-fg-inactive' />
              ) : undefined
            }
          />
        </ProtoLink>
      </div>
    </NextScreen>
  );
}
