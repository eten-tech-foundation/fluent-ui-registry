'use client';

import {
  PauseIcon,
  PlayIcon,
  RecordIcon,
  SkipBackIcon,
  SkipForwardIcon,
  StopIcon,
} from '@phosphor-icons/react';
import * as React from 'react';

import { Key, KeyDeck } from '@/registry/web/ui/key';

const verses = [22, 23, 24, 25];

// #region KeyDemo
export function KeyDemo() {
  const [playing, setPlaying] = React.useState(false);
  const [at, setAt] = React.useState(1);
  const previous = verses[at - 1];
  const next = verses[at + 1];
  return (
    <div className='flex w-full max-w-[412px] flex-col gap-2' data-mode='hardware'>
      <KeyDeck>
        <Key
          active={playing}
          announceLatched={false}
          label={playing ? 'Pause source audio' : 'Play source audio'}
          onClick={() => setPlaying(p => !p)}
        >
          {playing ? <PauseIcon weight='fill' /> : <PlayIcon weight='fill' />}
        </Key>
        <Key
          disabled={previous === undefined}
          label={previous === undefined ? 'Previous' : `Previous: verse ${previous}`}
          onClick={() => setAt(a => a - 1)}
        >
          <SkipBackIcon weight='fill' />
        </Key>
        <Key
          disabled={next === undefined}
          label={next === undefined ? 'Next' : `Next: verse ${next}`}
          onClick={() => setAt(a => a + 1)}
        >
          <SkipForwardIcon weight='fill' />
        </Key>
      </KeyDeck>
      <p className='text-meta text-fg-secondary'>
        Mark 14:{verses[at]} · {playing ? 'Playing' : 'Paused'}
      </p>
    </div>
  );
}
// #endregion KeyDemo

// #region KeySmall
export function KeySmall() {
  const [recording, setRecording] = React.useState(false);
  return (
    <div className='flex flex-col gap-2' data-mode='hardware'>
      <KeyDeck className='w-fit'>
        <Key
          active={recording}
          announceLatched={false}
          label={recording ? 'Stop recording' : 'Record'}
          onClick={() => setRecording(r => !r)}
          size='sm'
        >
          {recording ? (
            <StopIcon weight='fill' />
          ) : (
            <RecordIcon className='text-accent-record' weight='fill' />
          )}
        </Key>
        <Key disabled={recording} label='Play the take' size='sm'>
          <PlayIcon weight='fill' />
        </Key>
      </KeyDeck>
      <p className='text-meta text-fg-secondary'>{recording ? 'Recording' : 'Ready'}</p>
    </div>
  );
}
// #endregion KeySmall
