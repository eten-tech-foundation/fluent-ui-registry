'use client';

import { CaretRightIcon } from '@phosphor-icons/react';

import type { FlowState } from '@/components/prototype/define';
import { AvatarButton, NextHeader, NextScreen } from '@/components/prototype/mobile/next-skin';
import { ProtoLink } from '@/components/prototype/proto-link';
import { cn } from '@/registry/web/lib/cn';
import { AttentionCard } from '@/registry/web/ui/attention-card';
import { BookCover } from '@/registry/web/ui/cover';
import { IconButton } from '@/registry/web/ui/icon-button';

import { books, formatBytes, person } from '../data';
import { useChapterStatus, useOffline, useReadiness, useSyncState } from '../parts';

export function HomeScreen() {
  return <Home screen='home' />;
}

/** Wraps a control in its link, but only on the screen that declares it. */
function Link({ id, on, children }: { id: string; on: boolean; children: React.ReactElement }) {
  return on ? <ProtoLink link={id}>{children}</ProtoLink> : children;
}

/**
 * Joseph's Home. One line under My work always says where the phone stands, and opens Offline. A
 * banner appears only when something needs him: a chapter that didn't download, or being offline
 * without his chapters. With automatic downloads off, Home offers them once.
 */
export function Home({ screen, pin }: { screen: 'home' | 'home-prompt'; pin?: FlowState }) {
  const o = useOffline(pin);
  const ready = useReadiness(pin);
  const status = useChapterStatus(pin);
  const sync = useSyncState(pin);
  const isHome = screen === 'home';
  const offer = !o.auto && o.online && o.download === 'none';

  let attention: React.ReactNode = null;
  if (offer) {
    attention = (
      <Link id='home-prompt.get-ready' on={!isHome}>
        <AttentionCard
          eyebrow={`Your ${o.myCount} chapters · ${formatBytes(o.myBytes)}`}
          icon={<ready.icon weight='fill' />}
          title='Get ready to work offline'
        />
      </Link>
    );
  } else if (ready.tone === 'needs-you') {
    attention = (
      <Link id={`${screen}.status`} on>
        <AttentionCard
          eyebrow={ready.line}
          icon={<ready.icon weight='fill' />}
          title={ready.title}
        />
      </Link>
    );
  }

  const header = (
    <NextHeader>
      <Link id='home.accounts' on={isHome}>
        <AvatarButton label={`${person.name}. Accounts`} name={person.name} />
      </Link>
      {/* The cloud says whether your work reached the server, never downloads. */}
      <Link id='home.sync' on={isHome}>
        <IconButton label={sync.label} size='xl' variant='tactile'>
          <sync.icon />
        </IconButton>
      </Link>
    </NextHeader>
  );

  // The status line: always there, never loud. It's the way into Offline from Home.
  const short =
    o.download === 'done'
      ? o.online
        ? 'Ready to work offline'
        : 'Your chapters are on this phone'
      : o.download === 'downloading' && o.online && o.uploads
        ? 'Downloads wait for your uploads'
        : o.download === 'downloading' && o.online
          ? `Downloading · ${Math.round(('progress' in ready ? (ready.progress ?? 0) : 0) * 100)}%`
          : o.download === 'waiting' && o.online
            ? 'Waiting for Wi‑Fi to download'
            : o.download === 'failed'
              ? 'A chapter didn’t download'
              : o.online
                ? 'Not ready to work offline'
                : 'Download paused';

  return (
    <NextScreen header={header}>
      <div className='flex flex-col gap-1 px-5 pt-4 pb-2'>
        <h1 className='text-heading text-fg-primary'>My work</h1>
        <Link id={`${screen}.status`} on>
          <button
            aria-label={`${o.myCount} chapters. ${ready.title}. ${ready.line}. Offline settings`}
            className='-mx-2 flex cursor-pointer items-center gap-1.5 self-start rounded-full px-2 py-1 text-meta text-fg-secondary outline-none focus-visible:ring-2 focus-visible:ring-tone-ink active:bg-surface-default'
            type='button'
          >
            <span>{o.myCount} chapters</span>
            <span aria-hidden>·</span>
            <ready.icon
              aria-hidden
              className={cn(
                'size-4 shrink-0',
                ready.tone === 'ready' ? 'text-accent-primary' : 'text-fg-secondary'
              )}
              weight={ready.tone === 'ready' ? 'fill' : 'regular'}
            />
            <span>{short}</span>
            <CaretRightIcon aria-hidden className='size-3.5 shrink-0 rtl:-scale-x-100' />
          </button>
        </Link>
      </div>
      {attention ? <div className='flex flex-col gap-3 px-5 pt-5'>{attention}</div> : null}
      <section>
        <h2 className='px-5 pt-6 pb-3 text-title text-fg-primary'>Books</h2>
        <div className='flex flex-wrap justify-between gap-y-5 px-5'>
          {books.map(book => {
            const here = book.chapters.filter(c => status(book, c).kind === 'on-phone').length;
            // Under a tile, only what needs you: offline, a book with nothing on the phone.
            const meta = !o.online && here === 0 ? 'Not on this phone' : undefined;
            const cover = (
              <button
                aria-label={[book.name, meta].filter(Boolean).join('. ')}
                className='flex w-full cursor-pointer flex-col gap-1 text-start outline-none focus-visible:ring-2 focus-visible:ring-tone-ink active:opacity-70'
                type='button'
              >
                <BookCover
                  groupSeed={book.name}
                  heading={book.name}
                  meta={meta}
                  progress={book.recorded}
                  seed={`${book.name}:book`}
                />
              </button>
            );
            return (
              <div className='w-[47%]' key={book.id}>
                <Link id='home.book' on={isHome && book.id === 'mark'}>
                  {cover}
                </Link>
              </div>
            );
          })}
        </div>
      </section>
    </NextScreen>
  );
}
