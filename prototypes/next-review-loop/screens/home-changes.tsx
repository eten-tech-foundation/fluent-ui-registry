'use client';

import { ChatsCircleIcon } from '@phosphor-icons/react';

import { ProtoLink } from '@/components/prototype/proto-link';
import { useProto } from '@/components/prototype/provider';
import { AttentionCard } from '@/registry/web/ui/attention-card';

import { chapter, joseph } from '../data';
import { HomeShell } from '../parts';

/** Joseph's Home once Mark 14 comes back, after the app's dev-only Changes requested card. */
export function HomeChangesScreen() {
  const { state } = useProto();
  // Ravi's comments, plus Naomi's from her own phone: everyone who commented, not a turn order.
  const people = state.naomi === true ? ['Ravi', 'Naomi'] : ['Ravi'];
  const whose = people.length > 1 ? `${people.join(' and ')}’s` : `${people[0]}’s`;
  const ravis = typeof state.comments === 'number' && state.comments > 0 ? state.comments : 2;
  const notes = ravis + (state.naomi === true ? 2 : 0);
  const newOfficial = typeof state.newOfficial === 'number' ? state.newOfficial : 0;
  return (
    <HomeShell
      attention={
        // Once a newer take is official, the card sends Mark 14 back to Ravi.
        newOfficial > 0 ? (
          <ProtoLink link='passage-resend.send'>
            <AttentionCard
              eyebrow={`Take ${newOfficial} is official`}
              icon={<ChatsCircleIcon weight='fill' />}
              stage='peer_check'
              title={`Send ${chapter.name} back to Ravi`}
            />
          </ProtoLink>
        ) : (
          // The card opens take mode, where the comments are and Re-record waits, so hearing them
          // and making changes are one action.
          <ProtoLink link='changes.make'>
            <AttentionCard
              eyebrow='Changes requested'
              faces={people}
              icon={<ChatsCircleIcon weight='fill' />}
              stage='peer_check'
              title={`Hear ${whose} ${notes} ${notes === 1 ? 'comment' : 'comments'} on ${chapter.name}`}
            />
          </ProtoLink>
        )
      }
      person={joseph}
    />
  );
}
