'use client';

import {
  BackButton,
  CoverRing,
  NextHeader,
  NextScreen,
  SyncCloud,
} from '@/components/prototype/mobile/next-skin';
import { ProtoLink } from '@/components/prototype/proto-link';
import { PassageCover } from '@/registry/web/ui/cover';

import { markChapters, type PassageTile, passage, project } from '../data';

function Tile({ chapter, tile }: { chapter: number; tile: PassageTile }) {
  const cover = (
    <PassageCover
      asChild={tile.linked}
      badge={<CoverRing value={tile.recorded} />}
      className='w-[47%]'
      eyebrow={`${passage.book} ${chapter}`}
      groupSeed={passage.groupSeed}
      heading={tile.verses}
      progress={tile.recorded}
      seed={tile.seed}
      title={tile.title}
    >
      {tile.linked ? <button type='button' /> : null}
    </PassageCover>
  );
  return tile.linked ? <ProtoLink link='book.passage'>{cover}</ProtoLink> : cover;
}

/** After Fluent Mobile Next's book page: the book, then its passages as covers by chapter. */
export function BookScreen() {
  const all = markChapters.flatMap(({ passages }) => passages);
  const recorded = all.filter(tile => tile.recorded >= 1).length;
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
        <h1 className='text-heading text-fg-primary'>{passage.book}</h1>
        <p className='text-meta text-fg-secondary'>
          {project.name} · {project.target}
        </p>
        <p className='text-meta text-fg-secondary'>
          {recorded} of {all.length} pericopes recorded
        </p>
      </div>
      {markChapters.map(({ chapter, meta, passages }) => (
        <section className='flex flex-col gap-3 pt-6' key={chapter}>
          <div className='flex flex-col gap-0.5 px-5'>
            <h2 className='text-title text-fg-primary'>Chapter {chapter}</h2>
            <p className='text-meta text-fg-secondary'>{meta}</p>
          </div>
          <div className='flex flex-wrap justify-between gap-y-5 px-5'>
            {passages.map(tile => (
              <Tile chapter={chapter} key={tile.seed} tile={tile} />
            ))}
          </div>
        </section>
      ))}
    </NextScreen>
  );
}
