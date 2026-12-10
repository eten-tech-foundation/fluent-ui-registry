'use client';

import { ReviewerAvatar, ReviewerTurnOrder } from '@/registry/web/ui/reviewer-avatar';

import { reviewers } from '../mobile-sample';

// #region ReviewerAvatarDemo
export function ReviewerAvatarDemo() {
  return (
    <ReviewerTurnOrder.Provider value={reviewers}>
      <div className='flex items-center gap-4 rounded-card bg-bg-default p-5' data-mode='accent'>
        {reviewers.map(name => (
          <ReviewerAvatar key={name} label={name} name={name} size={44} />
        ))}
      </div>
    </ReviewerTurnOrder.Provider>
  );
}
// #endregion ReviewerAvatarDemo

// #region ReviewerAvatarRingsDemo
export function ReviewerAvatarRingsDemo() {
  return (
    <ReviewerTurnOrder.Provider value={reviewers}>
      <div className='flex items-center gap-5 rounded-card bg-bg-default p-5' data-mode='accent'>
        <ReviewerAvatar name='Naomi' ring='none' size={28} />
        <ReviewerAvatar name='Joseph' ring='gap' size={28} />
        <ReviewerAvatar name='Grace' ring='selected' size={28} />
        <ReviewerAvatar name='Amani' ring='recording' size={28} />
      </div>
    </ReviewerTurnOrder.Provider>
  );
}
// #endregion ReviewerAvatarRingsDemo
