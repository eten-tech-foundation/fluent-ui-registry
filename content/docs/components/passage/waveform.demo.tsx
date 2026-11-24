'use client';

import { PauseIcon, PlayIcon } from '@phosphor-icons/react';
import * as React from 'react';

import { Avatar, AvatarFallback } from '@/registry/web/ui/avatar';
import { IconButton } from '@/registry/web/ui/icon-button';
import { formatTime, Waveform, WaveformRegion } from '@/registry/web/ui/waveform';

import { sampleBars, usePlayback } from './sample';

const take = sampleBars(7, 120);

// #region WaveformDemo
const verses = [
  { at: 0, label: '22' },
  { at: 9, label: '23' },
  { at: 17, label: '24' },
  { at: 25, label: '25' },
];

export function WaveformDemo() {
  const { position, playing, seek, toggle } = usePlayback(33);
  return (
    <div className='flex w-full max-w-xl items-center gap-4'>
      <div className='flex flex-col items-center gap-1'>
        <IconButton
          data-state={playing ? 'on' : 'off'}
          label={playing ? 'Pause' : 'Play'}
          onClick={toggle}
          size='lg'
          variant='tactile'
        >
          {playing ? (
            <PauseIcon weight='fill' />
          ) : (
            <PlayIcon className='rtl:-scale-x-100' weight='fill' />
          )}
        </IconButton>
        <span className='text-meta text-fg-secondary tabular-nums'>{formatTime(position)}</span>
      </div>
      <Waveform
        bars={take}
        className='flex-1'
        duration={33}
        label='Audio draft 2'
        marks={verses}
        onSeek={seek}
        position={position}
      />
    </div>
  );
}
// #endregion WaveformDemo

// #region WaveformRegionsDemo
const comments = [
  { id: 'a', initials: 'MA', start: 3, end: 5.5, lane: 0 },
  { id: 'b', initials: 'JU', start: 7, end: 11, lane: 0 },
  { id: 'c', initials: 'RO', start: 9.5, end: 12, lane: 1 },
  { id: 'd', initials: 'MA', start: 26, end: 30, lane: 0 },
];

export function WaveformRegionsDemo() {
  const [selected, setSelected] = React.useState('b');
  const { playing, toggle } = usePlayback(4);
  return (
    <div className='w-full max-w-xl rounded-card bg-bg-default px-6 pt-2 pb-6' data-mode='accent'>
      <Waveform bars={take} duration={33} label='Audio draft 2' lanes={2} position={0}>
        {comments.map(item => (
          <WaveformRegion
            key={item.id}
            action={
              item.id === selected ? (
                <IconButton
                  label={playing ? 'Pause' : `Play the comment from ${item.initials}`}
                  onClick={toggle}
                  tooltip={false}
                  variant='solid'
                >
                  {playing ? (
                    <PauseIcon weight='fill' />
                  ) : (
                    <PlayIcon className='rtl:-scale-x-100' weight='fill' />
                  )}
                </IconButton>
              ) : undefined
            }
            badge={
              <Avatar className='size-6 text-[10px]' size='sm'>
                <AvatarFallback>{item.initials}</AvatarFallback>
              </Avatar>
            }
            end={item.end}
            label={`Comment from ${item.initials}`}
            lane={item.lane}
            onClick={() => setSelected(item.id)}
            resolved={item.id === 'd'}
            selected={item.id === selected}
            start={item.start}
          />
        ))}
      </Waveform>
    </div>
  );
}
// #endregion WaveformRegionsDemo

// #region WaveformRecordingDemo
export function WaveformRecordingDemo() {
  return (
    <div className='w-full max-w-xl rounded-card bg-bg-default px-6 py-6' data-mode='accent'>
      <Waveform bars={take} duration={33} label='Audio draft 2' position={9}>
        <WaveformRegion end={11} label='Your comment, recording' recording start={7} />
      </Waveform>
    </div>
  );
}
// #endregion WaveformRecordingDemo
