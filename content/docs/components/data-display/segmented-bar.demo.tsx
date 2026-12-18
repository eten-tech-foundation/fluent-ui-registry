import { type Segment, SegmentedBar, SegmentedBarLegend } from '@/registry/web/ui/segmented-bar';

// #region SegmentedBarDemo
const project: Segment[] = [
  { stage: 'complete', value: 18, label: 'Complete' },
  { stage: 'linguist', value: 9, label: 'Linguist check' },
  { stage: 'community', value: 7, label: 'Community review' },
  { stage: 'peer', value: 6, label: 'Peer check' },
  { stage: 'drafting', value: 4, label: 'Drafting' },
  { stage: 'not-started', value: 12, label: 'Not started' },
];

export function SegmentedBarDemo() {
  return (
    <div className='flex w-full max-w-lg flex-col gap-3'>
      <div className='flex items-baseline justify-between'>
        <span className='text-title'>Gospels, Spanish</span>
        <span className='text-meta text-fg-secondary'>4 books · 56 pericopes</span>
      </div>
      <SegmentedBar
        label='56 pericopes: 18 complete, 9 in linguist check, 7 in community review, 6 in peer check, 4 drafting, 12 not started'
        segments={project}
      />
      <SegmentedBarLegend segments={project} />
    </div>
  );
}
// #endregion SegmentedBarDemo

// #region SegmentedBarCompact
const projects: { name: string; summary: string; segments: Segment[] }[] = [
  {
    name: 'Gospels, Spanish',
    summary: '68 pericopes: 30 complete, 20 in theological check, 18 not started',
    segments: [
      { stage: 'complete', value: 30, label: 'Complete' },
      { stage: 'theological', value: 20, label: 'Theological check' },
      { stage: 'not-started', value: 18, label: 'Not started' },
    ],
  },
  {
    name: 'Acts, Quechua',
    summary: '76 pericopes: 10 in peer check, 14 drafting, 52 not started',
    segments: [
      { stage: 'peer', value: 10, label: 'Peer check' },
      { stage: 'drafting', value: 14, label: 'Drafting' },
      { stage: 'not-started', value: 52, label: 'Not started' },
    ],
  },
  {
    name: 'Psalms, Aymara',
    summary: '48 pericopes, none started',
    segments: [{ stage: 'not-started', value: 48, label: 'Not started' }],
  },
];

export function SegmentedBarCompact() {
  return (
    <div className='flex w-full max-w-lg flex-col gap-3'>
      {projects.map(project => (
        <div key={project.name} className='grid grid-cols-[8rem_1fr] items-center gap-3'>
          <span className='text-body-sm text-fg-secondary'>{project.name}</span>
          <SegmentedBar label={project.summary} segments={project.segments} size='sm' />
        </div>
      ))}
    </div>
  );
}
// #endregion SegmentedBarCompact
