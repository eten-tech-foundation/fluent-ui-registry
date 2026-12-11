'use client';

import {
  BackButton,
  NextHeader,
  NextScreen,
  SyncCloud,
} from '@/components/prototype/mobile/next-skin';

import { chapter, joseph, passages, project } from '../data';
import { Cover } from './book';

/**
 * Ravi's view of the book page once Mark 14 is in his Peer Check: Joseph's chapter, every passage
 * recorded, and no Send. Sending it on happens when he finishes the peer check.
 */
export function BookPeerScreen() {
  return (
    <NextScreen
      header={
        <NextHeader>
          <BackButton />
          <SyncCloud />
        </NextHeader>
      }
    >
      <div className='flex flex-col gap-1 px-5 pt-2 pb-3'>
        <h1 className='text-heading text-fg-primary'>{chapter.book}</h1>
        <p className='text-meta text-fg-secondary'>
          {project.name} · {project.language}
        </p>
      </div>
      <section className='flex flex-col gap-3 pt-6'>
        <div className='flex flex-col gap-0.5 px-5'>
          <h2 className='text-title text-fg-primary'>Chapter {chapter.number}</h2>
          <p className='text-meta text-fg-secondary'>
            In your peer check · {joseph.name}’s recording
          </p>
        </div>
        <div className='flex flex-wrap justify-between gap-y-5 px-5'>
          {passages.map(passage => (
            <Cover key={passage.reference} link='book-peer.passage' passage={passage} />
          ))}
        </div>
      </section>
    </NextScreen>
  );
}
