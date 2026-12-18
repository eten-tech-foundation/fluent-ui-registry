'use client';

import {
  BackButton,
  NextHeader,
  NextScreen,
  SyncCloud,
} from '@/components/prototype/mobile/next-skin';
import { ProtoLink } from '@/components/prototype/proto-link';
import { useProto } from '@/components/prototype/provider';
import { PassageCover } from '@/registry/web/ui/cover';

import {
  chapter,
  type Passage,
  passages,
  project,
  stageLabels,
  verseCount,
  versesOf,
} from '../data';
import {
  PeerCheckButton,
  SendStatus,
  TileRing,
  useCanSend,
  useQueuedSend,
  useStageLabel,
} from '../parts';

/** One passage cover. `link` opens the passage the prototype follows; the rest don't open. */
export function Cover({ passage, link = 'book.passage' }: { passage: Passage; link?: string }) {
  const { state } = useProto();
  // Pericope mode: a passage's ring fills in one take.
  const total = verseCount(passage);
  const recorded = !passage.current || state.recorded === true ? 1 : 0;
  // Under the tile, only what needs Joseph: the comments, until a newer take is official.
  const newOfficial = typeof state.newOfficial === 'number' ? state.newOfficial : 0;
  const ravis = typeof state.comments === 'number' && state.comments > 0 ? state.comments : 2;
  const notes = ravis + (state.naomi === true ? 2 : 0);
  const commented =
    link === 'book.passage' &&
    passage.current &&
    state.send === 'changes' &&
    state.passageComments !== false &&
    newOfficial === 0;
  const cover = (
    <PassageCover
      asChild={passage.current}
      badge={<TileRing done={recorded * total} total={total} />}
      className='w-[47%]'
      eyebrow={chapter.name}
      groupSeed={chapter.book}
      heading={versesOf(passage)}
      meta={commented ? `${notes} ${notes === 1 ? 'comment' : 'comments'}` : undefined}
      progress={recorded}
      seed={passage.reference}
      title={passage.title}
    >
      {passage.current ? <button type='button' /> : null}
    </PassageCover>
  );
  return passage.current ? <ProtoLink link={link}>{cover}</ProtoLink> : cover;
}

/**
 * After Fluent Mobile Next's book page. Send in the chapter's header is this prototype's (Q29):
 * the app sends from the title sheet for now.
 */
export function BookScreen() {
  const { state } = useProto();
  useQueuedSend();
  const sendingBack = state.send === 'changes';
  const canSend = useCanSend();
  const stage = useStageLabel();
  const recorded = passages.length - (state.recorded === true ? 0 : 1);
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
        <p className='text-meta text-fg-secondary'>
          {recorded} of {passages.length} pericopes recorded
        </p>
      </div>
      <section className='flex flex-col gap-3 pt-6'>
        <div className='flex items-center gap-3 px-5'>
          <div className='flex min-w-0 flex-1 flex-col gap-0.5'>
            <h2 className='text-title text-fg-primary'>Chapter {chapter.number}</h2>
            <p className='text-meta text-fg-secondary'>{stage} · Yours</p>
          </div>
          {canSend ? (
            <ProtoLink link='book.send'>
              {/* Once Mark 14 has come back, the same button returns it to its peer checker. */}
              {sendingBack ? (
                <PeerCheckButton label='Send Mark 14 back to Ravi' text='Send back' />
              ) : (
                // The next stage's configured name, since an org can rename its stages.
                <PeerCheckButton
                  label={`Send ${chapter.name} to ${stageLabels.peer}`}
                  text={`Send to ${stageLabels.peer}`}
                />
              )}
            </ProtoLink>
          ) : null}
        </div>
        <SendStatus className='mx-5' />
        <div className='flex flex-wrap justify-between gap-y-5 px-5'>
          {passages.map(passage => (
            <Cover key={passage.reference} passage={passage} />
          ))}
        </div>
      </section>
    </NextScreen>
  );
}
