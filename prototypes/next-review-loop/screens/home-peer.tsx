'use client';

import { ChatsCircleIcon } from '@phosphor-icons/react';

import { ProtoLink } from '@/components/prototype/proto-link';
import { AttentionCard } from '@/registry/web/ui/attention-card';
import { PassageCover } from '@/registry/web/ui/cover';

import { chapter, joseph, project, ravi } from '../data';
import { HomeShell, TileRing } from '../parts';

/** Mark 14 holds 72 verses. */
const chapterVerses = 72;

/**
 * Ravi's Home once Mark 14 is in his Peer Check: Ravi's phone, not Joseph's. Three ways in: the card
 * that says it arrived, Mark 14 under Next up's Checking and observing, and the Mark book.
 */
export function HomePeerScreen() {
  const status = `Peer check · ${project.milestone}`;
  return (
    <HomeShell
      attention={
        <ProtoLink link='peer.review'>
          <AttentionCard
            eyebrow='Peer Check'
            faces={[joseph.name]}
            icon={<ChatsCircleIcon weight='fill' />}
            stage='peer_check'
            title={`Review ${joseph.name}’s ${chapter.name}`}
          />
        </ProtoLink>
      }
      bookLink='peer.book'
      person={ravi}
    >
      {/*
        As in Fluent Mobile's Next up: one heading, then what to record (Ravi has nothing of his own
        drawn here, so the app's empty line), then Checking and observing as a smaller label inside it.
      */}
      <section aria-label='Next up'>
        <h2 className='px-5 pt-6 pb-3 text-title text-fg-primary'>Next up</h2>
        <p className='px-5 text-body text-fg-secondary'>
          Nothing to record right now. Pick a chapter from a book below.
        </p>
        <h3 className='px-5 pt-6 pb-3 text-label text-fg-secondary'>Checking and observing</h3>
        {/* One tile per chapter, the whole chapter, as the app lists chapters to check. */}
        <div className='flex gap-4 overflow-x-auto px-5 pb-2'>
          <ProtoLink link='peer.passage'>
            <PassageCover
              aria-label={`${chapter.name}, ${status}`}
              asChild
              badge={<TileRing done={chapterVerses} total={chapterVerses} />}
              className='w-36 shrink-0'
              eyebrow={chapter.name}
              groupSeed={chapter.book}
              heading={`1–${chapterVerses}`}
              progress={1}
              seed={`${chapter.book}:${chapter.number}:chapter`}
              title={status}
            >
              <button type='button' />
            </PassageCover>
          </ProtoLink>
        </div>
      </section>
    </HomeShell>
  );
}
