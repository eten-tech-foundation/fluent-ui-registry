'use client';

import {
  CircleIcon,
  EjectIcon,
  PauseIcon,
  PlayIcon,
  SkipBackIcon,
  SkipForwardIcon,
  StopIcon,
} from '@phosphor-icons/react';
import * as React from 'react';

import { HardwarePanel } from '@/registry/web/ui/hardware-panel';
import { Key } from '@/registry/web/ui/key';

const verses = [22, 23, 24, 25];

// #region HardwarePanelDemo
export function HardwarePanelDemo() {
  const [recordMode, setRecordMode] = React.useState(false);
  const [playing, setPlaying] = React.useState(false);
  const [at, setAt] = React.useState(1);
  const [take, setTake] = React.useState<'none' | 'recording' | 'paused'>('none');
  const [takes, setTakes] = React.useState(0);
  const recording = take === 'recording';
  const inTake = take !== 'none';
  const previous = verses[at - 1];
  const next = verses[at + 1];

  const status = recordMode
    ? recording
      ? `Recording take ${takes + 1} · finish it to switch to Listen`
      : take === 'paused'
        ? `Take ${takes + 1} paused · Record keeps going, Eject finishes it`
        : `Record · ${takes} ${takes === 1 ? 'take' : 'takes'}`
    : `Listen · Mark 14:${verses[at]}${playing ? ' · Playing' : ''}`;

  return (
    <div className='flex w-full max-w-[412px] flex-col gap-3'>
      <p className='text-meta text-fg-secondary'>{status}</p>
      <HardwarePanel
        modeLocked={inTake}
        onRecordModeChange={on => {
          setPlaying(false);
          setRecordMode(on);
        }}
        recordMode={recordMode}
      >
        {recordMode ? (
          <>
            <Key
              active={recording}
              announceLatched={false}
              label={
                recording ? 'Pause recording' : take === 'paused' ? 'Resume recording' : 'Record'
              }
              onClick={() => {
                setPlaying(false);
                setTake(t => (t === 'recording' ? 'paused' : 'recording'));
              }}
            >
              {recording ? (
                <StopIcon
                  className='animate-pulse text-accent-record motion-reduce:animate-none'
                  weight='fill'
                />
              ) : (
                <CircleIcon className='text-accent-record' weight='fill' />
              )}
            </Key>
            <Key
              active={playing}
              announceLatched={false}
              disabled={inTake || takes === 0}
              label={playing ? 'Pause take' : 'Play take'}
              onClick={() => setPlaying(p => !p)}
            >
              {playing ? <PauseIcon weight='fill' /> : <PlayIcon weight='fill' />}
            </Key>
            <Key
              disabled={!inTake}
              label='Finish take'
              onClick={() => {
                setTakes(n => n + 1);
                setTake('none');
              }}
            >
              <EjectIcon weight='fill' />
            </Key>
          </>
        ) : (
          <>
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
          </>
        )}
      </HardwarePanel>
    </div>
  );
}
// #endregion HardwarePanelDemo
