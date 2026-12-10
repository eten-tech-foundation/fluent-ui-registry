'use client';

import { MobileScreen } from '@/components/prototype/mobile/screen';
import { ProtoLink } from '@/components/prototype/proto-link';
import { AttentionCard } from '@/registry/web/ui/attention-card';

import { chapter, joseph, ravi } from '../data';
import { Books, HomeHeader } from '../parts';

export function HomePeerScreen() {
  return (
    <MobileScreen
      className='flex flex-col gap-7'
      header={<HomeHeader initials={ravi.initials} name={ravi.name} />}
    >
      <ProtoLink link='peer.review'>
        <AttentionCard
          actionLabel='Start review'
          eyebrow='Peer Check'
          faces={[joseph.initials]}
          title={`${joseph.name} sent you ${chapter.name}`}
        />
      </ProtoLink>
      <Books />
    </MobileScreen>
  );
}
