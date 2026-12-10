'use client';

import { DialogAction } from '@/components/prototype/mobile/dialog';
import { ProtoLink } from '@/components/prototype/proto-link';
import { useProto } from '@/components/prototype/provider';
import { toast } from '@/registry/web/ui/toaster';

import { chapter, joseph } from '../data';

export function FinishReviewScreen() {
  const { state, setState, back } = useProto();
  const comments = typeof state.comments === 'number' ? state.comments : 0;
  return (
    <div className='flex flex-col gap-4 px-4'>
      <p className='text-body text-fg-secondary'>
        {comments === 0
          ? `No comments yet. Record one on a range to send ${chapter.name} back.`
          : `${comments} ${comments === 1 ? 'comment' : 'comments'} on Take 2.`}
      </p>
      <div className='flex flex-col gap-1'>
        <ProtoLink link='finish.back'>
          <DialogAction
            className='disabled:cursor-not-allowed disabled:opacity-(--opacity-disabled)'
            disabled={comments === 0}
            onClick={() => {
              setState({ send: 'changes' });
              toast.info(`Sent back. This is ${joseph.name}’s phone now.`);
            }}
          >
            Send back to {joseph.name}
          </DialogAction>
        </ProtoLink>
        <ProtoLink link='finish.on'>
          <DialogAction className='bg-surface-default text-fg-primary active:bg-surface-sunken'>
            Send to Community Review
          </DialogAction>
        </ProtoLink>
        <DialogAction quiet onClick={back}>
          Keep reviewing
        </DialogAction>
      </div>
    </div>
  );
}
