'use client';

import { Progress } from '@/registry/web/ui/progress';

// #region ProgressDemo
export function ProgressDemo() {
  return (
    <div className='flex w-full max-w-sm flex-col gap-2'>
      <div className='flex items-baseline justify-between'>
        <span className='text-label'>Uploading audio</span>
        <span className='text-meta text-fg-secondary'>64%</span>
      </div>
      <Progress aria-label='Uploading audio' value={64} />
    </div>
  );
}
// #endregion ProgressDemo

// #region ProgressTones
export function ProgressTones() {
  return (
    <div className='flex w-full max-w-sm flex-col gap-4'>
      <Progress aria-label='Complete' tone='success' value={100} />
      <Progress aria-label='Storage' tone='warning' value={86} />
      <Progress aria-label='Loading' size='sm' />
    </div>
  );
}
// #endregion ProgressTones
