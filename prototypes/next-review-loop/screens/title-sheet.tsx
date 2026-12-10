'use client';

import { ProtoLink } from '@/components/prototype/proto-link';
import { toast } from '@/registry/web/ui/toaster';

import { chapter, project } from '../data';
import { ListRow, SendStatus } from '../parts';

export function TitleSheetScreen() {
  return (
    <div className='flex flex-col gap-1 pb-2'>
      <ProtoLink link='title.book'>
        <ListRow subtitle='Open the book' title={`${chapter.name} · ${project.milestone}`} />
      </ProtoLink>
      <SendStatus className='my-2' />
      <ListRow
        subtitle='Listen to the takes others recorded'
        title='Everyone’s takes'
        onClick={() => toast.info('Everyone’s takes isn’t in this prototype')}
      />
      <ListRow
        subtitle='Questions and answers to check the meaning'
        title='Translation Questions'
        onClick={() => toast.info('Translation Questions isn’t in this prototype')}
      />
    </div>
  );
}
