'use client';

import { ListRow } from '@/components/prototype/mobile/next-skin';
import { ProtoLink } from '@/components/prototype/proto-link';
import { useProto } from '@/components/prototype/provider';

import { chapter, project } from '../data';
import { useCanSend } from '../parts';

/**
 * After Fluent Mobile Next's title sheet: the book, the chapter's send, then Translation Questions.
 * Everyone's takes shows only when someone else has takes here, and nobody does in this story.
 */
export function TitleSheetScreen() {
  const { state } = useProto();
  const canSend = useCanSend();
  return (
    <div className='flex flex-col gap-2'>
      <ProtoLink link='title.book'>
        <ListRow
          aria-label={`${chapter.name} · ${project.milestone}. Open book page.`}
          subtitle={project.milestone}
          title={chapter.name}
          trailing='chevron'
        />
      </ProtoLink>
      {/* Q29: today's bridge. Home and the book page send in this prototype. */}
      {canSend ? (
        <ListRow subtitle={chapter.name} title='Send to Peer Check' trailing='chevron' />
      ) : state.send === 'queued' ? (
        <ListRow
          subtitle='Saved on this phone. The server doesn’t have it yet.'
          title='Waiting to send to Peer Check'
        />
      ) : state.send === 'sent' ? (
        <ListRow subtitle='The server has it.' title='Sent to Peer Check' />
      ) : null}
      <ListRow
        subtitle='Questions and answers to check the meaning'
        title='Translation Questions'
        trailing='chevron'
      />
    </div>
  );
}
