'use client';

import { CheckIcon } from '@phosphor-icons/react';

import { ProtoLink } from '@/components/prototype/proto-link';
import { useProto } from '@/components/prototype/provider';
import { IconButton } from '@/registry/web/ui/icon-button';

import { josephTakes, naomiComments, OFFICIAL_TAKE, ravi } from '../data';
import { TakeMode } from '../take-mode';

/**
 * Ravi peer checks Mark 14:17–21 in take mode. He comments on Joseph's official take, by voice or
 * in writing.
 */
export function ReviewScreen() {
  const { state, setState } = useProto();
  const official = josephTakes.find(t => t.id === OFFICIAL_TAKE)!;
  return (
    <TakeMode
      actions={busy => (
        <ProtoLink link='review.finish'>
          <IconButton disabled={busy} label='Finish the peer check' size='xl' variant='flat'>
            <CheckIcon weight='bold' />
          </IconButton>
        </ProtoLink>
      )}
      canComment
      comments={state.naomi === true ? naomiComments : []}
      me={ravi.name}
      onCommentsChange={comments => setState({ comments })}
      take={official}
    />
  );
}
