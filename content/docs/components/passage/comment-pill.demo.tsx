'use client';

import * as React from 'react';

import { CommentCard, CommentPill } from '@/registry/web/ui/comment-pill';
import { ReviewerAvatar, ReviewerTurnOrder } from '@/registry/web/ui/reviewer-avatar';

import { reviewers, speech, useTicker } from '../mobile-sample';

const comments = [
  { id: 'c1', author: 'Naomi', levels: speech(24, 1), label: "Naomi's comment, 0:12 to 0:19" },
  { id: 'c2', author: 'Naomi', levels: speech(18, 4), label: "Naomi's comment, 0:31 to 0:36" },
];

// #region CommentPillDemo
export function CommentPillDemo() {
  const [selectedId, setSelectedId] = React.useState<string | null>('c1');
  const [playing, setPlaying] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  useTicker(playing, () =>
    setProgress(p => {
      if (p < 1) return Math.min(1, p + 0.04);
      setPlaying(false);
      return 0;
    })
  );
  return (
    <ReviewerTurnOrder.Provider value={reviewers}>
      <div
        className='flex w-full max-w-sm flex-col gap-3 rounded-card bg-bg-default p-5'
        data-mode='accent'
      >
        {comments.map(c => (
          <div key={c.id} className='flex items-center gap-3'>
            <ReviewerAvatar name={c.author} size={32} />
            <CommentPill
              label={c.label}
              levels={c.levels}
              onPlay={() => setPlaying(p => !p)}
              onSelect={() => {
                setPlaying(false);
                setProgress(0);
                setSelectedId(s => (s === c.id ? null : c.id));
              }}
              playing={playing && selectedId === c.id}
              progress={progress}
              selected={selectedId === c.id}
            />
          </div>
        ))}
      </div>
    </ReviewerTurnOrder.Provider>
  );
}
// #endregion CommentPillDemo

// #region CommentCardDemo
export function CommentCardDemo() {
  const [levels, setLevels] = React.useState<number[]>([]);
  useTicker(true, () => setLevels(l => (l.length > 60 ? [] : [...l, ...speech(1, l.length)])));
  return (
    <ReviewerTurnOrder.Provider value={reviewers}>
      <div className='flex items-start gap-3 rounded-card bg-bg-default p-5' data-mode='accent'>
        <ReviewerAvatar name='Joseph' ring='recording' size={28} />
        <CommentCard levels={levels} rangeLabel='0:36 – 0:46' />
      </div>
    </ReviewerTurnOrder.Provider>
  );
}
// #endregion CommentCardDemo
