'use client';

import {
  ArrowsClockwiseIcon,
  DotsThreeIcon,
  MicrophoneIcon,
  PauseIcon,
  PlayIcon,
  TextAlignLeftIcon,
  TrashIcon,
  XIcon,
} from '@phosphor-icons/react';
import * as React from 'react';

import { IconButton, ProgressRing } from '@/registry/web/ui/icon-button';

import { useTicker } from '../mobile-sample';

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

// #region IconButtonMobile
export function IconButtonMobile() {
  const [textOn, setTextOn] = React.useState(true);
  return (
    <div className='flex flex-wrap items-center gap-6'>
      <div className='flex gap-4 rounded-card bg-bg-default p-5' data-mode='hardware'>
        <IconButton label='Sync' size='xl' variant='tactile'>
          <ArrowsClockwiseIcon />
        </IconButton>
        <IconButton label='Record' size='xl' text='Record' variant='tactile'>
          <MicrophoneIcon />
        </IconButton>
      </div>
      <div className='flex gap-4 rounded-card bg-bg-default p-5' data-mode='accent'>
        <IconButton
          label='Show the text'
          onClick={() => setTextOn(v => !v)}
          selected={textOn}
          size='xl'
          variant='flat'
        >
          <TextAlignLeftIcon weight='bold' />
        </IconButton>
        <IconButton label='Close review' size='xl' variant='flat'>
          <XIcon />
        </IconButton>
      </div>
    </div>
  );
}
// #endregion IconButtonMobile

// #region ProgressRingDemo
export function ProgressRingDemo() {
  const [playing, setPlaying] = React.useState(false);
  const [played, setPlayed] = React.useState(0);
  useTicker(playing, () =>
    setPlayed(p => {
      if (p >= 1) {
        setPlaying(false);
        return 0;
      }
      return Math.min(1, p + 0.02);
    })
  );
  return (
    <div className='rounded-card bg-bg-default p-5' data-mode='accent'>
      <ProgressRing label='Comment played' value={played}>
        <IconButton
          announceSelected={false}
          label={playing ? 'Pause the comment' : 'Play the comment'}
          onClick={() => setPlaying(p => !p)}
          selected
          size='xl'
          variant='flat'
        >
          {playing ? <PauseIcon weight='fill' /> : <PlayIcon weight='fill' />}
        </IconButton>
      </ProgressRing>
    </div>
  );
}
// #endregion ProgressRingDemo
