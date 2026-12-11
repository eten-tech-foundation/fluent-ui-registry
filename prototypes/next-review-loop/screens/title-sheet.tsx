'use client';

import { ListRow } from '@/components/prototype/mobile/next-skin';
import { ProtoLink } from '@/components/prototype/proto-link';
import { useProto } from '@/components/prototype/provider';

import { chapter, project } from '../data';

/**
 * After Fluent Mobile Next's title sheet: the book, the chapter's send, then Translation Questions.
 * The app's Everyone's takes row is gone: other people's takes are in take mode, by owner.
 */
export function TitleSheetScreen() {
  const { state } = useProto();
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
      {/* Where the send is. Sending happens from Home, the book page, and the passage's banner. */}
      {state.send === 'queued' ? (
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
