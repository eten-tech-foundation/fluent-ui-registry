'use client';

import { ArrowRightIcon } from '@phosphor-icons/react';

import {
  AvatarButton,
  CoverRing,
  NextHeader,
  NextScreen,
  SyncCloud,
} from '@/components/prototype/mobile/next-skin';
import { ProtoLink } from '@/components/prototype/proto-link';
import { BookCover, CoverFace, PassageCover } from '@/registry/web/ui/cover';

import { books, me, myChapters, nextUp, passage } from '../data';

/** After Fluent Mobile Next's Home: My work, then Books, then Next up. */
export function HomeScreen() {
  const header = (
    <NextHeader>
      <ProtoLink link='home.accounts'>
        <AvatarButton initials={me.initials} label={`${me.name}. Accounts`} />
      </ProtoLink>
      <SyncCloud />
    </NextHeader>
  );

  return (
    <NextScreen header={header}>
      <div className='flex flex-col gap-1 px-5 pt-4 pb-2'>
        <h1 className='text-heading text-fg-primary'>My work</h1>
        <p className='text-meta text-fg-secondary'>{myChapters} chapters</p>
      </div>

      {/* Books come first in the app: they're on screen as soon as they're read. */}
      <section>
        <h2 className='px-5 pt-6 pb-3 text-title text-fg-primary'>Books</h2>
        <div className='flex flex-wrap justify-between gap-y-5 px-5'>
          {books.map(book => {
            const content = (
              <>
                <BookCover
                  badge={<CoverRing value={book.recorded} />}
                  eyebrow='Book'
                  groupSeed={book.groupSeed}
                  heading={book.name}
                  progress={book.recorded}
                  seed={book.seed}
                />
                <span className='truncate text-meta text-fg-secondary'>{book.milestone}</span>
                <span className='text-meta text-fg-secondary'>{book.counts}</span>
              </>
            );
            const className = 'flex w-[47%] flex-col gap-1 text-start';
            return book.linked ? (
              <ProtoLink key={book.name} link='home.book'>
                <button
                  aria-label={`${book.name}, ${book.milestone}, ${book.counts}. Open book page.`}
                  className={`${className} cursor-pointer rounded-[8px] outline-none focus-visible:ring-2 focus-visible:ring-tone-ink active:opacity-70`}
                  type='button'
                >
                  {content}
                </button>
              </ProtoLink>
            ) : (
              <div className={className} key={book.name}>
                {content}
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className='px-5 pt-6 pb-3 text-title text-fg-primary'>Next up</h2>
        <ProtoLink link='home.next-up'>
          <button
            aria-label={`${passage.title}, ${passage.reference}, ${nextUp.status}. ${nextUp.action}.`}
            className='mx-5 flex w-[calc(100%-40px)] cursor-pointer gap-4 rounded-[16px] bg-surface-default p-3 text-start outline-none focus-visible:ring-2 focus-visible:ring-tone-ink active:opacity-70'
            type='button'
          >
            <CoverFace
              badge={<CoverRing value={0} />}
              className='w-30 shrink-0'
              eyebrow={passage.chapterLabel}
              groupSeed={passage.groupSeed}
              heading={passage.verseRange}
              progress={0}
              seed={passage.seed}
            />
            <span className='flex min-w-0 flex-1 flex-col justify-center gap-0.5'>
              <span className='line-clamp-2 text-body text-fg-primary'>{passage.title}</span>
              <span className='line-clamp-2 text-meta text-fg-secondary'>{nextUp.status}</span>
              <span className='flex items-center gap-1 pt-2 text-label text-accent-primary'>
                {nextUp.action}
                <ArrowRightIcon className='size-5 rtl:-scale-x-100' />
              </span>
            </span>
          </button>
        </ProtoLink>
        <h3 className='px-5 pt-5 pb-3 text-label text-fg-secondary'>Then</h3>
        <div className='flex [scrollbar-width:none] gap-4 overflow-x-auto px-5'>
          {nextUp.after.map(tile => (
            <PassageCover
              badge={<CoverRing value={tile.recorded} />}
              className='w-35 shrink-0'
              eyebrow={passage.chapterLabel}
              groupSeed={passage.groupSeed}
              heading={tile.verses}
              key={tile.seed}
              progress={tile.recorded}
              seed={tile.seed}
              title={tile.title}
            />
          ))}
        </div>
      </section>
    </NextScreen>
  );
}
