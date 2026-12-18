'use client';

import { CircleIcon, EjectIcon, PauseIcon, PlayIcon, StopIcon } from '@phosphor-icons/react';
import * as React from 'react';

import { Key, KeyDeck } from '@/registry/web/ui/key';
import { type FanTake, TAKE_UNDO_MS, TakeCard, TakeFan } from '@/registry/web/ui/take-fan';

import { speech, useTicker } from '../mobile-sample';

interface Take {
  id: string;
  number: number;
  levels: number[];
}

const MAX_TAKES = 5;
const recorded = (number: number, seconds: number): Take => ({
  id: `take-${number}`,
  number,
  levels: speech(seconds * 10, number),
});

// #region TakeFanDemo
export function TakeFanDemo() {
  const [takes, setTakes] = React.useState<Take[]>(() => [recorded(1, 6), recorded(2, 8)]);
  const [officialId, setOfficialId] = React.useState<string | null>('take-2');
  const [frontId, setFrontId] = React.useState('take-2');
  const [pendingId, setPendingId] = React.useState<string | null>(null);
  const [held, setHeld] = React.useState<'none' | 'recording' | 'paused'>('none');
  const [live, setLive] = React.useState<number[]>([]);
  const [playing, setPlaying] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const recording = held === 'recording';
  const inTake = held !== 'none';
  const nextNumber = takes.reduce((n, t) => Math.max(n, t.number), 0) + 1;
  const full = takes.length >= MAX_TAKES;
  const front = takes.find(t => t.id === frontId);

  useTicker(recording, () => setLive(l => [...l, speech(1, l.length + nextNumber * 7)[0]]));
  useTicker(playing && !!front, () =>
    setProgress(p => {
      const next = p + 1 / (front?.levels.length ?? 1);
      if (next < 1) return next;
      setPlaying(false);
      return 1;
    })
  );
  React.useEffect(() => {
    if (pendingId === null) return;
    const timer = setTimeout(() => {
      setTakes(ts => ts.filter(t => t.id !== pendingId));
      setOfficialId(o => (o === pendingId ? null : o));
      setFrontId(f => (f === pendingId ? 'placeholder' : f));
      setPendingId(null);
    }, TAKE_UNDO_MS);
    return () => clearTimeout(timer);
  }, [pendingId]);

  const bringForward = (id: string) => {
    setPlaying(false);
    setProgress(0);
    setFrontId(id);
  };

  const fan: FanTake[] = takes.map(t => ({
    id: t.id,
    takeNumber: t.number,
    official: officialId === t.id,
    selected: officialId === t.id,
    deleted: t.id === pendingId,
  }));
  if (inTake) {
    fan.push({ id: 'recording', takeNumber: nextNumber, recording, paused: held === 'paused' });
  } else if (!full) {
    fan.push({ id: 'placeholder', takeNumber: nextNumber, placeholder: true });
  }

  return (
    <div className='flex w-full max-w-[412px] flex-col'>
      <div
        className='flex flex-col gap-4 rounded-t-card bg-bg-default px-4 pt-6 pb-6'
        data-mode='canvas'
      >
        <p className='text-center text-meta text-fg-secondary'>
          {takes.length} of {MAX_TAKES} takes on v. 23 · Delete removes the focused take
        </p>
        <TakeFan
          frontId={inTake ? 'recording' : frontId}
          onDelete={
            inTake
              ? undefined
              : id => {
                  bringForward(id);
                  setPendingId(id);
                }
          }
          onSelect={id => (id === pendingId ? setPendingId(null) : bringForward(id))}
          takes={fan}
        />
        {inTake ? (
          <TakeCard
            bars={live.length ? live.slice(-60) : [0]}
            blockedReason={held === 'paused' ? 'Paused. Eject finishes the take.' : undefined}
            duration={live.length / 10}
            label={`v. 23 · Take ${nextNumber}`}
            recording={recording}
            verse={23}
          />
        ) : front ? (
          <TakeCard
            bars={front.levels.filter((_, i) => i % 2 === 0)}
            duration={front.levels.length / 10}
            label={`v. 23 · Take ${front.number}`}
            official={officialId === front.id}
            onMakeOfficial={front.id === pendingId ? undefined : () => setOfficialId(front.id)}
            onUndo={front.id === pendingId ? () => setPendingId(null) : undefined}
            progress={progress}
            verse={23}
          />
        ) : (
          <TakeCard bars={[0]} label={`v. 23 · Take ${nextNumber}`} verse={23} />
        )}
      </div>
      <KeyDeck>
        <Key
          active={recording}
          announceLatched={false}
          disabled={!inTake && full}
          label={recording ? 'Pause recording' : held === 'paused' ? 'Resume recording' : 'Record'}
          onClick={() => {
            if (held === 'none') {
              setPlaying(false);
              setLive([]);
            }
            setHeld(held === 'recording' ? 'paused' : 'recording');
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
          disabled={inTake || !front || front.id === pendingId}
          label={playing ? 'Pause take' : 'Play take'}
          onClick={() => {
            if (!playing && progress >= 1) setProgress(0);
            setPlaying(p => !p);
          }}
        >
          {playing ? <PauseIcon weight='fill' /> : <PlayIcon weight='fill' />}
        </Key>
        <Key
          disabled={!inTake}
          label='Finish take'
          onClick={() => {
            const take = { id: `take-${nextNumber}`, number: nextNumber, levels: live };
            setTakes(ts => [...ts, take]);
            setHeld('none');
            bringForward(take.id);
          }}
        >
          <EjectIcon weight='fill' />
        </Key>
      </KeyDeck>
    </div>
  );
}
// #endregion TakeFanDemo
