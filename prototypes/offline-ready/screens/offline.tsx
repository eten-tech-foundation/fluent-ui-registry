'use client';

import {
  BackButton,
  ListRow,
  NextHeader,
  NextScreen,
} from '@/components/prototype/mobile/next-skin';
import { ProtoLink } from '@/components/prototype/proto-link';
import { cn } from '@/registry/web/lib/cn';
import { Button } from '@/registry/web/ui/button';
import { CoverFace } from '@/registry/web/ui/cover';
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
 * Everything offline on one page: whether you're ready, the space it takes, the three choices that
 * matter, and what each book keeps on the phone.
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
          <div className='flex min-w-0 flex-1 flex-col gap-3'>
            <div className='flex flex-col gap-1'>
              <p className='text-title text-fg-primary'>{ready.title}</p>
              <p className='text-meta text-fg-secondary'>{ready.line}</p>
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
            {o.download === 'none' && o.online && !o.auto ? (
              <Button
                className='self-start'
                size='sm'
                onClick={() => o.setState({ download: 'downloading' })}
              >
                Download my chapters · {formatBytes(o.myBytes)}
              </Button>
            ) : null}
          </div>
        </div>
        {/* Space, under a hairline: words only, so it never reads as a second progress bar. */}
        <div
          className='flex items-center gap-3 border-t border-border-subtle pt-3'
          data-tone={o.lowStorage ? 'danger' : undefined}
        >
          <p
            className={cn(
              'min-w-0 flex-1 text-meta',
              o.lowStorage ? 'text-tone-ink' : 'text-fg-secondary'
            )}
          >
            {o.lowStorage
              ? `Phone almost full · ${formatBytes(free)} free`
              : `${formatBytes(used)} used · ${formatBytes(free)} free`}
          </p>
          {freeable ? (
            <ProtoLink link='offline.free-space'>
              <Button className='-me-3.5 shrink-0' size='sm' variant='ghost'>
                Free up {formatBytes(freeable)}
              </Button>
            </ProtoLink>
          ) : null}
        </div>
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

        {/* Each book opens its page, where you pick chapters to download. */}
        <SectionLabel>Books</SectionLabel>
        {rows.map(({ book, bytes, words }) => {
          const built = book.id === 'mark';
          const row = (
            <ListRow
              aria-label={`${book.name}. ${words}${bytes ? `, ${formatBytes(bytes)}` : ''}`}
              leading={<BookThumb name={book.name} progress={book.recorded} />}
              subtitle={bytes ? `${words} · ${formatBytes(bytes)}` : words}
              title={book.name}
              trailing='chevron'
              onClick={
                built ? undefined : () => toast(`${book.name}’s page isn’t in this prototype`)
              }
            />
          );
          return built ? (
            <ProtoLink key={book.id} link='offline.book'>
              {row}
            </ProtoLink>
          ) : (
            <div key={book.id}>{row}</div>
          );
        })}
        {/* A project you've left has no book page to open; what's left to do is free it. */}
        {luke ? (
          <ProtoLink link='offline.free-space'>
            <ListRow
              aria-label={`${luke.label}, Río de Vida. ${formatBytes(luke.bytes)}, a project you’ve left. Free up space`}
              leading={<BookThumb name='Luke' progress={0.4} />}
              subtitle={`${formatBytes(luke.bytes)} · A project you’ve left`}
              title={`${luke.label} · Río de Vida`}
              trailing='chevron'
            />
          </ProtoLink>
        ) : null}
      </div>
    </NextScreen>
  );
}

/** A book's cover at row size: bare, since the page edges only read at tile size. */
function BookThumb({ name, progress }: { name: string; progress: number }) {
  return (
    <span className='w-10 shrink-0'>
      <CoverFace
        groupSeed={name}
        heading=''
        palette='night'
        progress={progress}
        seed={`${name}:book`}
      />
    </span>
  );
}
