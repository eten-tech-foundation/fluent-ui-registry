'use client';

import * as React from 'react';

import { PassButton } from '@/registry/web/ui/pass-button';
import { ReviewerAvatar, ReviewerTurnOrder } from '@/registry/web/ui/reviewer-avatar';

import { reviewers } from '../mobile-sample';

// #region PassButtonDemo
export function PassButtonDemo() {
  const [turn, setTurn] = React.useState(0);
  const [nudge, setNudge] = React.useState(false);
  const reviewer = reviewers[turn % reviewers.length];
  const next = reviewers[(turn + 1) % reviewers.length];
  return (
    <ReviewerTurnOrder.Provider value={reviewers}>
      <div
        className='flex w-full max-w-sm flex-col gap-3 rounded-card bg-bg-default p-5'
        data-mode='accent'
      >
        <div className='flex items-center gap-3'>
          <ReviewerAvatar label={`${reviewer} is reviewing`} name={reviewer} size={44} />
          <span className='flex-1 text-body text-fg-primary'>{reviewer} is reviewing</span>
          <PassButton
            nextReviewer={next}
            nudge={nudge}
            onPass={() => {
              setNudge(false);
              setTurn(t => t + 1);
            }}
          />
        </div>
        <button
          className='self-start text-label text-fg-secondary underline'
          onClick={() => setNudge(n => !n)}
          type='button'
        >
          {nudge ? 'Clear the nudge' : 'Save a comment (nudges Pass)'}
        </button>
      </div>
    </ReviewerTurnOrder.Provider>
  );
}
// #endregion PassButtonDemo
