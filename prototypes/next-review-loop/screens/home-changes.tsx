'use client';

import { EarIcon } from '@phosphor-icons/react';

import { MobileScreen } from '@/components/prototype/mobile/screen';
import { ProtoLink } from '@/components/prototype/proto-link';
import { useProto } from '@/components/prototype/provider';
import { AttentionCard } from '@/registry/web/ui/attention-card';
import { Button } from '@/registry/web/ui/button';

import { chapter, initials, joseph, reviewRounds } from '../data';
import { Books, HomeHeader } from '../parts';

export function HomeChangesScreen() {
  const { state } = useProto();
  const round = state.reviewers === 'group' ? reviewRounds.group : reviewRounds.ravi;
  const who =
    round.length === 1 ? round[0] : `${round.slice(0, -1).join(', ')}, and ${round.at(-1)}`;
  const notes = typeof state.comments === 'number' && state.comments > 0 ? state.comments : 3;
  return (
    <MobileScreen
      className='flex flex-col gap-7'
      header={<HomeHeader initials={joseph.initials} name={joseph.name} />}
    >
      <div className='flex flex-col gap-3'>
        <ProtoLink link='changes.passage'>
          <AttentionCard
            actionLabel='Make changes'
            eyebrow='Changes requested'
            faces={round.map(name => initials[name] ?? name[0]!)}
            title={`${who} left ${notes} ${notes === 1 ? 'note' : 'notes'} on your ${chapter.name}`}
          />
        </ProtoLink>
        <ProtoLink link='changes.hear'>
          <Button className='self-start' variant='soft'>
            <EarIcon />
            Hear the comments
          </Button>
        </ProtoLink>
      </div>
      <Books />
    </MobileScreen>
  );
}
