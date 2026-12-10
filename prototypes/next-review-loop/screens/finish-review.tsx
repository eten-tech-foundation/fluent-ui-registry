'use client';

import { ProtoLink } from '@/components/prototype/proto-link';
import { useProto } from '@/components/prototype/provider';
import { Button } from '@/registry/web/ui/button';
import { toast } from '@/registry/web/ui/toaster';

import { chapter, joseph } from '../data';

export function FinishReviewScreen() {
  const { state, setState, back } = useProto();
  const comments = typeof state.comments === 'number' ? state.comments : 0;
  return (
    <div className='flex flex-col gap-4 pb-2'>
      <p className='text-body-sm text-fg-secondary'>
        {comments === 0
          ? `No comments yet. Record one on a range to send ${chapter.name} back.`
          : `${comments} ${comments === 1 ? 'comment' : 'comments'} on Take 2.`}
      </p>
      <div className='flex flex-col gap-2'>
        <ProtoLink link='finish.back'>
          <Button
            disabled={comments === 0}
            onClick={() => {
              setState({ send: 'changes' });
              toast.info(`Sent back. This is ${joseph.name}’s phone now.`);
            }}
          >
            Send back to {joseph.name}
          </Button>
        </ProtoLink>
        <ProtoLink link='finish.on'>
          <Button variant='outline'>Send to Community Review</Button>
        </ProtoLink>
        <Button variant='ghost' onClick={back}>
          Keep reviewing
        </Button>
      </div>
    </div>
  );
}
