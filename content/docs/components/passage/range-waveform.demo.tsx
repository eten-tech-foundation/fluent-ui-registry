'use client';

import { CircleIcon, EjectIcon, PauseIcon, PlayIcon } from '@phosphor-icons/react';
import * as React from 'react';

import { Key, KeyDeck } from '@/registry/web/ui/key';
import {
  BARS_PER_SECOND,
  type RangeComment,
  type RangeWaveformMode,
  RangeWaveform,
  type ReviewRange,
} from '@/registry/web/ui/range-waveform';
import { ReviewerTurnOrder } from '@/registry/web/ui/reviewer-avatar';
import { formatTime } from '@/registry/web/ui/waveform';

import { reviewers, speech, useTicker } from '../mobile-sample';

const DURATION = 52;
const levels = speech(DURATION * BARS_PER_SECOND);

// #region RangeWaveformDemo
export function RangeWaveformDemo() {
  const [range, setRange] = React.useState<ReviewRange>({ start: 1, end: 8 });
  const [mode, setMode] = React.useState<RangeWaveformMode>('idle');
  const [playhead, setPlayhead] = React.useState(0);
  const [comments, setComments] = React.useState<RangeComment[]>([
    { id: 'c1', author: 'Naomi', start: 12, end: 19 },
  ]);
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const recording = mode === 'recording';
  const stopAt = mode === 'playingRange' ? range.end : DURATION;

  useTicker(mode === 'playing' || mode === 'playingRange', () =>
    setPlayhead(p => {
      if (p + 0.1 < stopAt) return p + 0.1;
      setMode('idle');
      return p;
    })
  );

  const play = (kind: 'playing' | 'playingRange') => {
    if (mode === kind) return setMode('idle');
    setPlayhead(range.start);
    setMode(kind);
  };

  return (
    <ReviewerTurnOrder.Provider value={reviewers}>
      <div className='flex w-full max-w-[412px] flex-col'>
        <div className='flex flex-col gap-2 rounded-t-card bg-bg-default pt-4' data-mode='accent'>
          <RangeWaveform
            comments={comments}
            duration={DURATION}
            levels={levels}
            mode={mode}
            onPlay={() => play('playingRange')}
            onRangeChange={next => {
              setSelectedId(null);
              setRange(next);
            }}
            onSelectComment={id => {
              const picked = comments.find(c => c.id === id);
              if (picked && selectedId !== id) setRange({ start: picked.start, end: picked.end });
              setSelectedId(s => (s === id ? null : id));
            }}
            playhead={playhead}
            range={range}
            selectedId={selectedId}
          />
          <p className='px-6 pb-4 text-title text-fg-primary'>
            {mode === 'playing' || mode === 'playingRange'
              ? formatTime(playhead)
              : `${formatTime(range.start)}–${formatTime(range.end)}`}
            <span className='text-meta text-fg-secondary'> / {formatTime(DURATION)}</span>
          </p>
        </div>
        <KeyDeck>
          <Key
            active={recording}
            announceLatched={false}
            label={recording ? 'Save the comment' : 'Record a comment'}
            onClick={() => {
              if (recording) {
                setComments(cs => [...cs, { id: `c${cs.length + 1}`, author: 'Joseph', ...range }]);
                setMode('idle');
                return;
              }
              setSelectedId(null);
              setMode('recording');
            }}
          >
            {recording ? (
              <PauseIcon className='text-accent-record' weight='fill' />
            ) : (
              <CircleIcon className='text-accent-record' weight='fill' />
            )}
          </Key>
          <Key
            active={mode === 'playing'}
            announceLatched={false}
            disabled={recording}
            label={mode === 'playing' ? 'Pause' : 'Play on from the range'}
            onClick={() => play('playing')}
          >
            {mode === 'playing' ? <PauseIcon weight='fill' /> : <PlayIcon weight='fill' />}
          </Key>
          <Key disabled label='Finish take'>
            <EjectIcon weight='fill' />
          </Key>
        </KeyDeck>
      </div>
    </ReviewerTurnOrder.Provider>
  );
}
// #endregion RangeWaveformDemo
