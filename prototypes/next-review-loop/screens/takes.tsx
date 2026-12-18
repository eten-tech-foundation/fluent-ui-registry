'use client';

import { RecordIcon } from '@phosphor-icons/react';

import { ProtoLink } from '@/components/prototype/proto-link';
import { useProto } from '@/components/prototype/provider';
import { IconButton } from '@/registry/web/ui/icon-button';

import { joseph, josephTakes, naomiComments, OFFICIAL_TAKE, raviComments } from '../data';
import { TakeMode } from '../take-mode';

/**
 * Joseph's take mode in Community Review: his official take and the Peer Check comments on it. It's
 * reached from Home's comments card (or, in the backlog send-back loop, its changes-requested card),
 * so the comments are always here. He hears them, then re-records in the player's Record mode.
 */
export function TakesScreen() {
  const { state } = useProto();
  const count = typeof state.comments === 'number' && state.comments > 0 ? state.comments : 2;
  const comments = [...raviComments(count), ...(state.naomi === true ? naomiComments : [])];
  const official = josephTakes.find(t => t.id === OFFICIAL_TAKE)!;
  return (
    <TakeMode
      canComment={false}
      comments={comments}
      me={joseph.name}
      officialAction={
        <ProtoLink link='takes.rerecord'>
          <IconButton className='px-4' label='Re-record' size='xl' text='Re-record' variant='flat'>
            <RecordIcon className='text-accent-record' weight='fill' />
          </IconButton>
        </ProtoLink>
      }
      take={official}
    />
  );
}
