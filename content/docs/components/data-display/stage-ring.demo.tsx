'use client';

import { ArrowCounterClockwiseIcon, ArrowRightIcon } from '@phosphor-icons/react';
import * as React from 'react';

import {
  countFills,
  ringFills,
  ringFillsOf,
  type Status,
  type WorkUnit,
} from '@/registry/web/lib/workflow';
import { Button } from '@/registry/web/ui/button';
import { StageRing } from '@/registry/web/ui/stage-ring';

// #region StageRingDemo
const steps: { label: string; unit: WorkUnit }[] = [
  { label: 'Not started', unit: { status: 'not_started' } },
  { label: 'Drafting · 4 of 11 verses', unit: { status: 'draft', versesDone: 4, totalVerses: 11 } },
  { label: 'Drafting · 8 of 11 verses', unit: { status: 'draft', versesDone: 8, totalVerses: 11 } },
  { label: 'Peer check', unit: { status: 'peer_check' } },
  { label: 'Community review', unit: { status: 'community_review' } },
  { label: 'Linguist check', unit: { status: 'linguist_check' } },
  { label: 'Theological check', unit: { status: 'theological_check' } },
  { label: 'Consultant check', unit: { status: 'consultant_check' } },
  { label: 'Complete', unit: { status: 'complete' } },
];

export function StageRingDemo() {
  const [step, setStep] = React.useState(0);
  const { label, unit } = steps[step] ?? steps[0]!;
  const last = step === steps.length - 1;
  return (
    <div className='flex flex-col items-center gap-6'>
      <div className='flex items-center gap-4'>
        <StageRing
          className='size-16'
          fills={ringFills(unit)}
          kind='stage'
          label={label}
          size='md'
        />
        <span aria-live='polite' className='w-56 text-body'>
          {label}
        </span>
      </div>
      <Button onClick={() => setStep(last ? 0 : step + 1)} variant='outline'>
        {last ? <ArrowCounterClockwiseIcon /> : <ArrowRightIcon className='rtl:-scale-x-100' />}
        {last ? 'Start over' : 'Next step'}
      </Button>
    </div>
  );
}
// #endregion StageRingDemo

// #region StageRingStages
const passages: { label: string; unit: WorkUnit }[] = [
  { label: 'Not started', unit: { status: 'not_started' } },
  { label: 'Drafting · 5 of 11 verses', unit: { status: 'draft', versesDone: 5, totalVerses: 11 } },
  { label: 'Peer check', unit: { status: 'peer_check' } },
  { label: 'Community review', unit: { status: 'community_review' } },
  { label: 'Theological check', unit: { status: 'theological_check' } },
  { label: 'Complete', unit: { status: 'complete' } },
];

export function StageRingStages() {
  return (
    <ul className='grid w-full max-w-2xl grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3'>
      {passages.map(({ label, unit }) => (
        <li key={label} className='flex items-center gap-3'>
          <StageRing fills={ringFills(unit)} kind='stage' label={label} size='md' />
          <span className='text-body-sm'>{label}</span>
        </li>
      ))}
    </ul>
  );
}
// #endregion StageRingStages

// #region StageRingBooks
function chapters(...runs: [Status, number][]): WorkUnit[] {
  return runs.flatMap(([status, count]) => Array.from({ length: count }, () => ({ status })));
}

const books = [
  {
    name: 'Matthew',
    fills: ringFillsOf(chapters(['complete', 10], ['consultant_check', 6], ['not_started', 12])),
  },
  {
    name: 'Mark',
    fills: ringFillsOf(chapters(['complete', 4], ['community_review', 5], ['peer_check', 7])),
  },
  { name: 'Luke', fills: ringFillsOf(chapters(['draft', 6], ['not_started', 18])) },
  { name: 'John', fills: ringFillsOf(chapters(['complete', 21])) },
];

export function StageRingBooks() {
  return (
    <ul className='flex w-full max-w-xs flex-col gap-2.5'>
      {books.map(book => {
        const percent = Math.round((book.fills.reduce((sum, fill) => sum + fill, 0) / 4) * 100);
        return (
          <li key={book.name} className='flex items-center gap-2.5 text-body-sm'>
            <StageRing
              className='text-tone-ink'
              fills={book.fills}
              kind='stage'
              label={`${book.name}, ${percent}% done`}
            />
            {book.name}
            <span aria-hidden className='ms-auto text-fg-secondary tabular-nums'>
              {percent}%
            </span>
          </li>
        );
      })}
    </ul>
  );
}
// #endregion StageRingBooks

// #region StageRingCounts
const counts = [
  { label: '3 of 5 verses recorded', ring: { fills: countFills(3, 5) } },
  { label: '7 of 11 verses recorded', ring: { fills: countFills(7, 11) } },
  { label: '12 of 12 verses recorded', ring: { fills: countFills(12, 12) } },
  { label: '9 of 26 verses recorded', ring: { value: 9 / 26 } },
];

export function StageRingCounts() {
  return (
    <div className='flex flex-col items-center gap-6'>
      <ul className='grid w-full max-w-md grid-cols-2 gap-x-6 gap-y-4'>
        {counts.map(({ label, ring }) => (
          <li key={label} className='flex items-center gap-3'>
            <StageRing label={label} size='md' {...ring} />
            <span className='text-body-sm'>{label}</span>
          </li>
        ))}
      </ul>
      <div className='flex items-end gap-4'>
        {(['xs', 'sm', 'md', 'xl'] as const).map(size => (
          <StageRing key={size} fills={countFills(5, 8)} label={`5 of 8, ${size}`} size={size} />
        ))}
      </div>
    </div>
  );
}
// #endregion StageRingCounts
