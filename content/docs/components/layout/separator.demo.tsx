'use client';

import { Separator } from '@/registry/web/ui/separator';

// #region SeparatorDemo
export function SeparatorDemo() {
  return (
    <div className='flex w-full max-w-sm flex-col gap-3'>
      <div>
        <p className='text-title'>Swahili Gospels</p>
        <p className='text-body-sm text-fg-secondary'>Oral drafting project</p>
      </div>
      <Separator />
      <div className='flex h-5 items-center gap-3 text-body-sm text-fg-secondary'>
        <span>142 pericopes</span>
        <Separator orientation='vertical' />
        <span>6 translators</span>
        <Separator orientation='vertical' />
        <span>2 consultants</span>
      </div>
    </div>
  );
}
// #endregion SeparatorDemo
