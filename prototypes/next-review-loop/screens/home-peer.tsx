'use client';

import { ChatsCircleIcon } from '@phosphor-icons/react';

import { ProtoLink } from '@/components/prototype/proto-link';
import { AttentionCard } from '@/registry/web/ui/attention-card';
import { PassageCover } from '@/registry/web/ui/cover';

import { chapter, joseph, passages, project, ravi, verseCount, versesOf } from '../data';
import { HomeShell, TileRing } from '../parts';

/**
 * Ravi's Home once Mark 14 is in his Peer Check. Three ways in: the card that says it arrived, a
 * passage in Checking and observing (where the app lists chapters to check), and the Mark book.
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
      <section aria-label='Checking and observing'>
        <h2 className='px-5 pt-6 pb-3 text-label text-fg-secondary'>Checking and observing</h2>
        <div className='flex gap-4 overflow-x-auto px-5 pb-2'>
          {passages.map(passage => {
            const cover = (
              <PassageCover
                aria-label={`${passage.title}, ${passage.reference}, ${status}`}
                asChild={passage.current}
                badge={<TileRing done={verseCount(passage)} total={verseCount(passage)} />}
                className='w-36 shrink-0'
                eyebrow={chapter.name}
                groupSeed={chapter.book}
                heading={versesOf(passage)}
                key={passage.reference}
                progress={1}
                seed={passage.reference}
                title={status}
              >
                {passage.current ? <button type='button' /> : null}
              </PassageCover>
            );
            return passage.current ? (
              <ProtoLink key={passage.reference} link='peer.passage'>
                {cover}
              </ProtoLink>
            ) : (
              cover
            );
          })}
        </div>
      </section>
    </HomeShell>
  );
}
