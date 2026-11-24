'use client';

import {
  DotsThreeIcon,
  MicrophoneIcon,
  PauseIcon,
  PlayIcon,
  TrashIcon,
} from '@phosphor-icons/react';
import * as React from 'react';

import { IconButton } from '@/registry/web/ui/icon-button';

// #region IconButtonDemo
export function IconButtonDemo() {
  const [playing, setPlaying] = React.useState(false);
  return (
    <div className='flex items-center gap-2'>
      <IconButton label={playing ? 'Pause' : 'Play'} onClick={() => setPlaying(!playing)}>
        {playing ? <PauseIcon weight='fill' /> : <PlayIcon weight='fill' />}
      </IconButton>
      <IconButton label='More actions'>
        <DotsThreeIcon weight='bold' />
      </IconButton>
    </div>
  );
}
// #endregion IconButtonDemo

// #region IconButtonVariants
export function IconButtonVariants() {
  return (
    <div className='flex items-center gap-2'>
      <IconButton label='Record' variant='solid'>
        <MicrophoneIcon />
      </IconButton>
      <IconButton label='Record' variant='soft'>
        <MicrophoneIcon />
      </IconButton>
      <IconButton label='Record' variant='outline'>
        <MicrophoneIcon />
      </IconButton>
      <IconButton label='Delete take' tone='danger' variant='ghost'>
        <TrashIcon />
      </IconButton>
      <IconButton label='Play take' variant='tactile'>
        <PlayIcon className='rtl:-scale-x-100' weight='fill' />
      </IconButton>
    </div>
  );
}
// #endregion IconButtonVariants
