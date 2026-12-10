'use client';

import {
  ArrowsClockwiseIcon,
  MicrophoneIcon,
  PauseIcon,
  PlayIcon,
  TextAlignLeftIcon,
  XIcon,
} from '@phosphor-icons/react';
import * as React from 'react';

import { ProgressRing, RoundButton } from '@/registry/web/ui/round-button';

import { useTicker } from '../mobile-sample';

// #region RoundButtonDemo
export function RoundButtonDemo() {
  const [textOn, setTextOn] = React.useState(true);
  return (
    <div className='flex flex-wrap items-center gap-6'>
      <div className='flex gap-4 rounded-card bg-bg-default p-5' data-mode='hardware'>
        <RoundButton label='Sync'>
          <ArrowsClockwiseIcon />
        </RoundButton>
        <RoundButton label='Record' text='Record'>
          <MicrophoneIcon />
        </RoundButton>
      </div>
      <div className='flex gap-4 rounded-card bg-bg-default p-5' data-mode='accent'>
        <RoundButton
          label='Show the text'
          onClick={() => setTextOn(v => !v)}
          selected={textOn}
          variant='flat'
        >
          <TextAlignLeftIcon weight='bold' />
        </RoundButton>
        <RoundButton label='Close review' variant='flat'>
          <XIcon />
        </RoundButton>
      </div>
    </div>
  );
}
// #endregion RoundButtonDemo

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
        <RoundButton
          announceSelected={false}
          label={playing ? 'Pause the comment' : 'Play the comment'}
          onClick={() => setPlaying(p => !p)}
          selected
          variant='flat'
        >
          {playing ? <PauseIcon weight='fill' /> : <PlayIcon weight='fill' />}
        </RoundButton>
      </ProgressRing>
    </div>
  );
}
// #endregion ProgressRingDemo
