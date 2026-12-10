'use client';

import { ProtoLink } from '@/components/prototype/proto-link';
import { AttentionCard } from '@/registry/web/ui/attention-card';

import { chapter, joseph, ravi } from '../data';
import { HomeShell } from '../parts';

/** Ravi's Home once Mark 14 is in his Peer Check. Not in Fluent Mobile yet. */
export function HomePeerScreen() {
  return (
    <HomeShell
      attention={
        <ProtoLink link='peer.review'>
          <AttentionCard
            actionLabel='Start review'
            eyebrow='Peer Check'
            faces={[joseph.initials]}
            title={`${joseph.name} sent you ${chapter.name}`}
          />
        </ProtoLink>
      }
      person={ravi}
    />
  );
}
