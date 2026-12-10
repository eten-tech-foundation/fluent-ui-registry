'use client';

import { EyeIcon } from '@phosphor-icons/react';

import { Avatar, AvatarFallback } from '@/registry/web/ui/avatar';
import { StageLabel } from '@/registry/web/ui/stage-label';
import { Verse, VerseText } from '@/registry/web/ui/verse-text';

import { markTwoDraft } from '../data';

export function ViewScreen() {
  return (
    <div className='flex flex-col gap-8 px-4 py-6 sm:px-8 sm:py-8'>
      <div className='flex flex-col gap-2'>
        <StageLabel stage='drafting'>Drafting</StageLabel>
        <h1 className='text-display'>Mark 2</h1>
      </div>
      <p className='flex items-center gap-3 rounded-box bg-surface-highlight px-4 py-3 text-body-sm'>
        <EyeIcon className='size-5 shrink-0 text-fg-secondary' />
        <span className='flex-1'>Ana Ruiz is drafting this chapter. You can read along.</span>
        <Avatar size='sm'>
          <AvatarFallback>AR</AvatarFallback>
        </Avatar>
      </p>
      <VerseText className='max-w-prose text-lead'>
        {markTwoDraft.map(verse => (
          <Verse key={verse.number} number={verse.number}>
            {verse.text}
          </Verse>
        ))}
      </VerseText>
    </div>
  );
}
