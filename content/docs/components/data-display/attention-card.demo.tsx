'use client';

import * as React from 'react';

import { AttentionCard } from '@/registry/web/ui/attention-card';

const fixtures = [
  {
    id: 'changes-requested',
    eyebrow: 'Changes requested',
    title: 'Ravi left 3 notes on your Mark 14',
    actionLabel: 'Make changes',
    faces: ['RK'],
  },
  {
    id: 'ready-to-send',
    eyebrow: 'Ready to send',
    title: 'Mark 14 is recorded',
    actionLabel: 'Send to Peer Check',
    faces: [],
  },
  {
    id: 'community',
    eyebrow: 'Community notes',
    title: '6 notes from 3 reviewers on your Mark 14',
    actionLabel: 'Open review',
    faces: ['RK', 'AM', 'JS'],
  },
];

// #region AttentionCardDemo
export function AttentionCardDemo() {
  const [index, setIndex] = React.useState(0);
  const [opened, setOpened] = React.useState<string | null>(null);
  const fixture = fixtures[index];
  return (
    <div
      className='flex w-full max-w-sm flex-col gap-3 rounded-card bg-bg-default p-5'
      data-mode='hardware'
    >
      <AttentionCard
        actionLabel={fixture.actionLabel}
        eyebrow={fixture.eyebrow}
        faces={fixture.faces}
        onClick={() => setOpened(fixture.actionLabel)}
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
