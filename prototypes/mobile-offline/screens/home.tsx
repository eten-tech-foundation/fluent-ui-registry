'use client';

import { CloudSlashIcon, GearIcon } from '@phosphor-icons/react';

import { MobileScreen } from '@/components/prototype/mobile/screen';
import { ProtoLink } from '@/components/prototype/proto-link';
import { useProto } from '@/components/prototype/provider';
import { Avatar, AvatarFallback } from '@/registry/web/ui/avatar';
import { BookCover, PassageCover } from '@/registry/web/ui/cover';
import { IconButton } from '@/registry/web/ui/icon-button';

import { books, me, passage, project } from '../data';

export function HomeScreen() {
  const { state } = useProto();
  const header = (
    <header className='flex shrink-0 items-center gap-2 px-5 pt-4 pb-3'>
      <div className='flex min-w-0 flex-1 flex-col'>
        <span className='truncate text-meta text-fg-secondary'>{project.name}</span>
        <h1 className='truncate text-heading'>Hi, {me.first}</h1>
      </div>
      <ProtoLink link='home.settings'>
        <IconButton label='Settings' tooltip={false}>
          <GearIcon />
        </IconButton>
      </ProtoLink>
      <ProtoLink link='home.accounts'>
        <button
          aria-label='Accounts'
          className='cursor-pointer rounded-full focus-visible:ring-2 focus-visible:ring-tone-ink focus-visible:outline-none'
          type='button'
        >
          <Avatar size='lg'>
            <AvatarFallback>{me.initials}</AvatarFallback>
          </Avatar>
        </button>
      </ProtoLink>
    </header>
  );

  return (
    <MobileScreen className='flex flex-col gap-7' header={header}>
      {state.online === false ? (
        <p
          className='flex items-center gap-2.5 rounded-box bg-tone-tint px-4 py-3 text-body-sm text-tone-ink'
          data-tone='warning'
        >
          <CloudSlashIcon className='size-5 shrink-0' />
          You’re offline. Passages on your phone still work.
        </p>
      ) : null}
      <section className='flex flex-col gap-3'>
        <h2 className='text-overline text-fg-secondary'>Next up</h2>
        <ProtoLink link='home.next-up'>
          <PassageCover
            asChild
            eyebrow={passage.book}
            heading='1:1–8'
            meta='Drafting · 0 of 8 verses'
            progress={0.05}
            seed='mark-1-1'
            groupSeed='mark'
            title={passage.title}
          >
            <button className='w-40' type='button' />
          </PassageCover>
        </ProtoLink>
      </section>
      <section className='flex flex-col gap-3'>
        <h2 className='text-overline text-fg-secondary'>Your books</h2>
        <div className='grid grid-cols-3 gap-3'>
          {books.map(book => {
            const cover = (
              <BookCover
                eyebrow='Book'
                heading={book.name}
                progress={book.progress}
                seed={book.seed}
              />
            );
            return book.linked ? (
              <ProtoLink key={book.name} link='home.book'>
                <button
                  aria-label={book.name}
                  className='cursor-pointer rounded-card text-start focus-visible:ring-2 focus-visible:ring-tone-ink focus-visible:outline-none'
                  type='button'
                >
                  {cover}
                </button>
              </ProtoLink>
            ) : (
              <div key={book.name}>{cover}</div>
            );
          })}
        </div>
      </section>
    </MobileScreen>
  );
}
