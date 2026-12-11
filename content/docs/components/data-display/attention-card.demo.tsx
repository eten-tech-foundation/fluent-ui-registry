'use client';

import { ChatsCircleIcon, UsersThreeIcon } from '@phosphor-icons/react';
import * as React from 'react';

import { AttentionCard } from '@/registry/web/ui/attention-card';

const fixtures = [
  {
    id: 'changes-requested',
    eyebrow: 'Changes requested',
    title: 'Hear Ravi’s 3 comments on Mark 14',
    faces: ['Ravi'],
    stage: 'peer_check',
  },
  {
    id: 'ready-to-send',
    eyebrow: 'Ready to send',
    title: 'Send Mark 14 to your peers',
    faces: [],
    stage: 'peer_check',
  },
  {
    id: 'community',
    eyebrow: 'Community notes',
    title: 'Read 6 notes from 3 reviewers on Mark 14',
    faces: ['Ravi', 'Amani', 'Joseph'],
    stage: 'community_review',
  },
] as const;

// #region AttentionCardDemo
export function AttentionCardDemo() {
  const [index, setIndex] = React.useState(0);
  const [opened, setOpened] = React.useState<string | null>(null);
  const fixture = fixtures[index]!;
  return (
    <div
      className='flex w-full max-w-sm flex-col gap-3 rounded-card bg-bg-default p-5'
      data-mode='hardware'
    >
      <AttentionCard
        eyebrow={fixture.eyebrow}
        faces={fixture.faces}
        icon={
          fixture.stage === 'community_review' ? (
            <UsersThreeIcon weight='fill' />
          ) : (
            <ChatsCircleIcon weight='fill' />
          )
        }
        stage={fixture.stage}
        onClick={() => setOpened(fixture.title)}
        title={fixture.title}
      />
      <p className='text-meta text-fg-secondary'>{opened ? `Tapped: ${opened}` : 'Tap the card'}</p>
      <div className='flex flex-wrap gap-4'>
        {fixtures.map((f, i) => (
          <button
            key={f.id}
            className='text-label text-accent-primary'
            onClick={() => {
              setIndex(i);
              setOpened(null);
            }}
            type='button'
          >
            {f.eyebrow}
          </button>
        ))}
      </div>
    </div>
  );
}
// #endregion AttentionCardDemo
