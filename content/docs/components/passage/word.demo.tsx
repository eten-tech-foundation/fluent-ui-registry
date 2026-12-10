'use client';

import { Word, type WordVariant } from '@/registry/web/ui/word';

// #region WordDemo
const review: [string, WordVariant][] = [
  ['17', 'verse'],
  ['When', 'read'],
  ['it', 'read'],
  ['was', 'current'],
  ['evening', 'ahead'],
  ['he', 'ahead'],
  ['came', 'plain'],
  ['with', 'marked'],
  ['the', 'marked'],
  ['twelve.', 'plain'],
  ['18', 'verse'],
  ['As', 'recording'],
  ['they', 'recording'],
  ['sat', 'plain'],
];

export function WordDemo() {
  return (
    <div
      className='flex max-w-sm flex-wrap gap-y-1 rounded-card bg-bg-default p-5'
      data-mode='accent'
    >
      {review.map(([text, variant], i) => (
        <Word key={i} size='lead' variant={variant}>
          {text}
        </Word>
      ))}
    </div>
  );
}
// #endregion WordDemo

// #region WordPhraseDemo
export function WordPhraseDemo() {
  return (
    <div
      className='flex max-w-sm flex-wrap gap-y-1 rounded-card bg-bg-default p-5'
      data-mode='canvas'
    >
      <Word>As</Word>
      <Word>they</Word>
      <Word joinEnd onClick={() => undefined} variant='phrase'>
        sat
      </Word>
      <Word joinStart variant='phrase'>
        down,
      </Word>
      <Word>he</Word>
      <Word>said</Word>
      <Word variant='note'>“Truly”</Word>
    </div>
  );
}
// #endregion WordPhraseDemo
