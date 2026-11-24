'use client';

import * as React from 'react';

import { PassagePager } from '@/registry/web/ui/passage-pager';

// #region PassagePagerDemo
const passages = [
  { reference: '14:12–16', title: 'Preparing the Passover' },
  { reference: '14:17–21', title: 'Jesus Foretells His Betrayal' },
  { reference: '14:22–25', title: 'The Last Supper' },
  { reference: '14:26–31', title: 'Jesus Predicts Peter’s Denial' },
];

export function PassagePagerDemo() {
  const [index, setIndex] = React.useState(2);
  const previous = passages[index - 1];
  const next = passages[index + 1];
  return (
    <PassagePager
      next={next?.reference}
      nextLabel={next ? `Next: ${next.title}` : 'Next passage'}
      onNext={() => setIndex(index + 1)}
      onPrevious={() => setIndex(index - 1)}
      position={index + 1}
      positionLabel={`Passage ${index + 1} of ${passages.length}`}
      previous={previous?.reference}
      previousLabel={previous ? `Previous: ${previous.title}` : 'Previous passage'}
      total={passages.length}
    />
  );
}
// #endregion PassagePagerDemo
