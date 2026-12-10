import type { Stage } from '@/registry/web/lib/workflow';
import { StageDot, StageLabel } from '@/registry/web/ui/stage-label';

// #region StageLabelDemo
const stages: { stage: Stage; name: string }[] = [
  { stage: 'not-started', name: 'Not started' },
  { stage: 'drafting', name: 'Drafting' },
  { stage: 'peer', name: 'Peer check' },
  { stage: 'community', name: 'Community review' },
  { stage: 'linguist', name: 'Linguist check' },
  { stage: 'theological', name: 'Theological check' },
  { stage: 'consultant', name: 'Consultant check' },
  { stage: 'complete', name: 'Complete' },
];

export function StageLabelDemo() {
  return (
    <div className='flex flex-wrap gap-x-5 gap-y-2'>
      {stages.map(({ stage, name }) => (
        <StageLabel key={stage} stage={stage}>
          {name}
        </StageLabel>
      ))}
    </div>
  );
}
// #endregion StageLabelDemo

// #region StageDotDemo
export function StageDotDemo() {
  return (
    <ul className='flex w-full max-w-sm flex-col divide-y divide-border-subtle'>
      {[
        { name: 'Mark 4', stage: 'peer' as const, status: 'Peer check · Ana' },
        { name: 'Mark 5', stage: 'drafting' as const, status: 'Drafting · Luis' },
        { name: 'Mark 6', stage: 'not-started' as const, status: 'Not assigned yet' },
      ].map(row => (
        <li key={row.name} className='flex items-center gap-3 py-2 text-body-sm'>
          <StageDot stage={row.stage} />
          <span className='flex-1'>{row.name}</span>
          <span className='text-fg-secondary'>{row.status}</span>
        </li>
      ))}
    </ul>
  );
}
// #endregion StageDotDemo

// #region StageChecksDemo
export function StageChecksDemo() {
  return (
    <div className='flex flex-wrap gap-x-5 gap-y-2'>
      <StageLabel stage='linguist_check'>Linguist check</StageLabel>
      <StageLabel stage='theological_check'>Theological check</StageLabel>
      <StageLabel stage='consultant_check'>Consultant check</StageLabel>
    </div>
  );
}
// #endregion StageChecksDemo
