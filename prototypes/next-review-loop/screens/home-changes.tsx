'use client';

import { EarIcon } from '@phosphor-icons/react';

import { ProtoLink } from '@/components/prototype/proto-link';
import { useProto } from '@/components/prototype/provider';
import { AttentionCard } from '@/registry/web/ui/attention-card';
import { IconButton } from '@/registry/web/ui/icon-button';

import { chapter, initials, joseph, reviewRounds } from '../data';
import { HomeShell } from '../parts';

/** Joseph's Home once Mark 14 comes back, after the app's dev-only Changes requested card. */
export function HomeChangesScreen() {
  const { state } = useProto();
  const round = state.reviewers === 'group' ? reviewRounds.group : reviewRounds.ravi;
  const who =
    round.length === 1 ? round[0] : `${round.slice(0, -1).join(', ')}, and ${round.at(-1)}`;
  const notes = typeof state.comments === 'number' && state.comments > 0 ? state.comments : 3;
  return (
    <HomeShell
      attention={
        <>
          <ProtoLink link='changes.passage'>
            <AttentionCard
              actionLabel='Make changes'
              eyebrow='Changes requested'
              faces={round.map(name => initials[name] ?? name[0]!)}
              title={`${who} left ${notes} ${notes === 1 ? 'note' : 'notes'} on your ${chapter.name}`}
            />
          </ProtoLink>
          <ProtoLink link='changes.hear'>
            <IconButton
              className='self-start px-5'
              size='xl'
              variant='tactile'
              label='Hear the comments'
              text='Hear the comments'
            >
              <EarIcon />
            </IconButton>
          </ProtoLink>
        </>
      }
      person={joseph}
    />
  );
}
