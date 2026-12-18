'use client';

import { CaretRightIcon } from '@phosphor-icons/react';
import * as React from 'react';

import type { FlowState } from '@/components/prototype/define';
import { AvatarButton, NextHeader, NextScreen } from '@/components/prototype/mobile/next-skin';
import { ProtoLink } from '@/components/prototype/proto-link';
import { cn } from '@/registry/web/lib/cn';
import { countFills } from '@/registry/web/lib/workflow';
import { AttentionCard } from '@/registry/web/ui/attention-card';
import { BookCover, CoverFace } from '@/registry/web/ui/cover';
import { StageRing } from '@/registry/web/ui/stage-ring';

import { books, formatBytes, project, person } from '../data';
import { SyncButton, useChapterStatus, useOffline, useReadiness } from '../parts';

export function HomeScreen() {
  return <Home screen='home' />;
}

/** Wraps a control in its link, but only on the screen that declares it. */
function Link({
  id,
  on,
  onFollow,
  children,
}: {
  id: string;
  on: boolean;
  onFollow?: () => void;
  children: React.ReactElement;
}) {
  return on ? (
    <ProtoLink link={id} onClick={onFollow}>
      {children}
    </ProtoLink>
  ) : (
    children
  );
}

/**
 * Joseph's Home. One line under My work always says where the phone stands, and opens Offline. A
 * banner appears only when something needs him: a chapter that didn't download or didn't fit, or
 * being offline without his chapters. With automatic downloads off, Home offers them each time new
 * chapters are assigned, until Not now.
 */
export function Home({
  screen,
  pin,
}: {
  screen: 'home' | 'home-prompt' | 'home-full';
  pin?: FlowState;
}) {
  const o = useOffline(pin);
  const ready = useReadiness(pin);
  const status = useChapterStatus(pin);
  const isHome = screen === 'home';
  const offer = !o.auto && o.online && o.download === 'none';
  // A pinned Home is a still of one scenario; the screens it opens should show the same one.
  const carry = pin ? () => o.setState(pin) : undefined;

  let attention: React.ReactNode = null;
  if (offer) {
    attention = o.offerDismissed ? null : (
      <Link id='home-prompt.get-ready' on={screen === 'home-prompt'} onFollow={carry}>
        <AttentionCard
          eyebrow={`Your ${o.myCount} chapters · ${formatBytes(o.myBytes)}`}
          icon={<ready.icon weight='fill' />}
          title='Get ready to work offline'
        />
      </Link>
    );
  } else if (o.download === 'full') {
    attention = (
      <Link id='home-full.free-space' on={screen === 'home-full'} onFollow={carry}>
        <AttentionCard
          eyebrow={ready.line}
          icon={<ready.icon weight='fill' />}
          title={ready.title}
        />
      </Link>
    );
  } else if (ready.tone === 'needs-you') {
    attention = (
      <Link id={`${screen}.status`} on onFollow={carry}>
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
        <SyncButton pin={pin} />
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
            : o.download === 'full'
              ? 'Phone too full to download'
              : o.download === 'failed'
                ? 'A chapter didn’t download'
                : o.online
                  ? 'Not ready to work offline'
                  : 'Download paused';

  return (
    <NextScreen header={header}>
      <div className='flex flex-col gap-1 px-5 pt-4 pb-2'>
        <h1 className='text-heading text-fg-primary'>My work</h1>
        <Link id={`${screen}.status`} on onFollow={carry}>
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
        <h2 className='px-5 pt-6 pb-3 text-title text-fg-primary'>Next up</h2>
        <NextUpCard status={`Draft · ${project.milestone}`} />
      </section>
      {/* Books close Home: first what needs you, then what's next, then everything. */}
      <section>
        <h2 className='px-5 pt-6 pb-3 text-title text-fg-primary'>Books</h2>
        <div className='flex flex-wrap justify-between gap-y-5 px-5'>
          {books.map(book => {
            const here = book.chapters.filter(c => status(book, c).kind === 'on-phone').length;
            const yours = book.chapters.filter(c => c.mine).length;
            const total = book.chapters.length;
            const done = Math.round(book.recorded * total);
            // Under a tile, only what needs you: how many chapters are yours, or, offline, that
            // nothing of the book is on the phone.
            const meta =
              !o.online && here === 0
                ? 'Not on this phone'
                : yours > 0
                  ? `${yours} yours`
                  : undefined;
            const cover = (
              <button
                aria-label={[book.name, meta].filter(Boolean).join('. ')}
                className='flex w-full cursor-pointer flex-col gap-1 text-start outline-none focus-visible:ring-2 focus-visible:ring-tone-ink active:opacity-70'
                type='button'
              >
                <BookCover
                  badge={
                    total > 12 ? (
                      <StageRing complete={book.peerChecked === true} value={book.recorded} />
                    ) : (
                      <StageRing
                        complete={book.peerChecked === true}
                        fills={countFills(done, total)}
                      />
                    )
                  }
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

/** The round chevron the attention cards end with, so every card on Home opens the same way. */
function Chevron({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        'flex size-9 shrink-0 items-center justify-center rounded-full bg-bg-default text-fg-primary',
        className
      )}
    >
      <CaretRightIcon className='size-5 rtl:-scale-x-100' weight='bold' />
    </span>
  );
}

/**
 * Next up, as in the review-loop prototype: the words and the chevron at the start, and the
 * passage's cover at the end, bigger than the card, tilted and cropped by its edges.
 */
const NextUpCard = React.forwardRef<
  HTMLButtonElement,
  React.ComponentPropsWithoutRef<'button'> & { status: string }
>(function NextUpCard({ status, className, ...props }, ref) {
  const title = 'One of you will betray me';
  return (
    <button
      aria-label={`${status}. ${title}. Keep recording.`}
      className={cn(
        'relative mx-5 flex h-36 w-[calc(100%-40px)] cursor-pointer overflow-hidden rounded-[var(--radius-scale-md)] bg-surface-default text-start outline-none focus-visible:ring-2 focus-visible:ring-tone-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg-default active:opacity-70',
        className
      )}
      ref={ref}
      type='button'
      {...props}
    >
      <span className='relative z-10 flex w-[55%] min-w-0 flex-col justify-between p-4 pe-2'>
        <span className='flex flex-col gap-1'>
          <span className='truncate text-meta text-fg-secondary'>{status}</span>
          <span className='line-clamp-2 text-title text-fg-primary'>{title}</span>
        </span>
        <Chevron />
      </span>
      <CoverFace
        className='absolute -end-3 -top-12 -bottom-1.5 aspect-auto w-48 -rotate-4 shadow-[0_8px_24px_-8px_rgb(0_0_0/0.4)]'
        eyebrow='Mark 14'
        groupSeed='Mark'
        heading='17–21'
        progress={0}
        seed='Mark 14:17–21'
      />
    </button>
  );
});
