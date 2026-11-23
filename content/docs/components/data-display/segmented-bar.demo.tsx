import { type Segment, SegmentedBar, SegmentedBarLegend } from '@/registry/web/ui/segmented-bar';

// #region SegmentedBarDemo
const mark: Segment[] = [
  { stage: 'complete', value: 18, label: 'Complete' },
  { stage: 'advanced', value: 9, label: 'Advanced checks' },
  { stage: 'community', value: 7, label: 'Community review' },
  { stage: 'peer', value: 6, label: 'Peer check' },
  { stage: 'drafting', value: 4, label: 'Drafting' },
  { stage: 'not-started', value: 12, label: 'Not started' },
];

export function SegmentedBarDemo() {
  return (
    <div className='flex w-full max-w-lg flex-col gap-3'>
      <div className='flex items-baseline justify-between'>
        <span className='text-title'>Mark</span>
        <span className='text-meta text-fg-secondary'>56 pericopes</span>
      </div>
      <SegmentedBar
        label='56 pericopes: 18 complete, 9 in advanced checks, 7 in community review, 6 in peer check, 4 drafting, 12 not started'
        segments={mark}
      />
      <SegmentedBarLegend segments={mark} />
    </div>
  );
}
// #endregion SegmentedBarDemo

// #region SegmentedBarCompact
const books: { name: string; summary: string; segments: Segment[] }[] = [
  {
    name: 'Matthew',
    summary: '68 pericopes: 30 complete, 20 in advanced checks, 18 not started',
    segments: [
      { stage: 'complete', value: 30, label: 'Complete' },
      { stage: 'advanced', value: 20, label: 'Advanced checks' },
      { stage: 'not-started', value: 18, label: 'Not started' },
    ],
  },
  {
    name: 'Luke',
    summary: '76 pericopes: 10 in peer check, 14 drafting, 52 not started',
    segments: [
      { stage: 'peer', value: 10, label: 'Peer check' },
      { stage: 'drafting', value: 14, label: 'Drafting' },
      { stage: 'not-started', value: 52, label: 'Not started' },
    ],
  },
  {
    name: 'John',
    summary: '48 pericopes, none started',
    segments: [{ stage: 'not-started', value: 48, label: 'Not started' }],
  },
];

export function SegmentedBarCompact() {
  return (
    <div className='flex w-full max-w-lg flex-col gap-3'>
      {books.map(book => (
        <div key={book.name} className='grid grid-cols-[5rem_1fr] items-center gap-3'>
          <span className='text-body-sm text-fg-secondary'>{book.name}</span>
          <SegmentedBar label={book.summary} segments={book.segments} size='sm' />
        </div>
      ))}
    </div>
  );
}
// #endregion SegmentedBarCompact
