'use client';

import { DialogAction } from '@/components/prototype/mobile/dialog';
import { ProtoLink } from '@/components/prototype/proto-link';
import { useProto } from '@/components/prototype/provider';
import { toast } from '@/registry/web/ui/toaster';

import { chapter, stageLabels } from '../data';

/**
 * Finishing a peer check has one destination, the next stage, so it's a dialog like every other
 * send: Send or Keep reviewing. There's no Send back; changes happen in the next stage.
 */
export function FinishReviewScreen() {
  const { back } = useProto();
  return (
    <>
      <ProtoLink link='finish.on'>
        <DialogAction
          onClick={() => toast.info(`Sent. ${chapter.name} is in ${stageLabels.community} now.`)}
        >
          Send
        </DialogAction>
      </ProtoLink>
      <DialogAction quiet onClick={back}>
        Keep reviewing
      </DialogAction>
    </>
  );
}
