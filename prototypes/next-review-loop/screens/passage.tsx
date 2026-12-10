'use client';

import {
  ArrowLeftIcon,
  CaretDownIcon,
  CircleIcon,
  EjectIcon,
  PauseIcon,
  PlayIcon,
  SkipBackIcon,
  SkipForwardIcon,
  StopIcon,
} from '@phosphor-icons/react';
import * as React from 'react';

import { ProtoLink } from '@/components/prototype/proto-link';
import { useProto } from '@/components/prototype/provider';
import { HardwarePanel } from '@/registry/web/ui/hardware-panel';
import { IconButton } from '@/registry/web/ui/icon-button';
import { Key } from '@/registry/web/ui/key';
import { type FanTake, TAKE_UNDO_MS, TakeCard, TakeFan } from '@/registry/web/ui/take-fan';
import { toast } from '@/registry/web/ui/toaster';
import { Waveform } from '@/registry/web/ui/waveform';
import { Word } from '@/registry/web/ui/word';

import {
  earlierTakes,
  fit,
  LEVELS_PER_SECOND,
  passages,
  script,
  speech,
  TAKE_SECONDS,
  verses,
} from '../data';
import { useTicker } from '../parts';

const current = passages.find(p => p.current)!;
const BARS = 56;
const source = fit(speech(TAKE_SECONDS * LEVELS_PER_SECOND, 9), BARS * 1.5);
const verseStarts = script.filter(w => w.verse).map(w => w.at);
const MAX_TAKES = 5;
const takeLabel = (n: number) => `v. 17–21 · Take ${n}`;

interface Take {
  id: string;
  number: number;
  levels: number[];
}

function Script({ verse, playing }: { verse: number; playing: boolean }) {
  return (
    <div className='flex flex-wrap gap-y-1.5 px-5'>
      {script.map((w, i) => (
        <Word
          key={i}
          variant={w.verse ? 'verse' : playing && w.number === verse ? 'current' : 'plain'}
        >
          {w.text}
        </Word>
      ))}
    </div>
  );
}

export function PassageScreen() {
  const { state, setState, stack, back } = useProto();
  const changes = state.send === 'changes';

  const [recordMode, setRecordMode] = React.useState(false);
  const [playing, setPlaying] = React.useState(false);
  const [position, setPosition] = React.useState(0);
  const verseIndex = Math.max(
    0,
    verseStarts.findLastIndex(start => start <= position)
  );

  const [takes, setTakes] = React.useState<Take[]>(() =>
    state.recorded === true ? earlierTakes : earlierTakes.slice(0, 1)
  );
  const [officialId, setOfficialId] = React.useState<string | null>(() =>
    state.recorded === true ? 'take-2' : null
  );
  const [frontId, setFrontId] = React.useState(() => takes.at(-1)!.id);
  const [pendingId, setPendingId] = React.useState<string | null>(null);
  const [held, setHeld] = React.useState<'none' | 'recording' | 'paused'>('none');
  const [live, setLive] = React.useState<number[]>([]);
  const [progress, setProgress] = React.useState(0);

  const recording = held === 'recording';
  const inTake = held !== 'none';
  const nextNumber = takes.reduce((n, t) => Math.max(n, t.number), 0) + 1;
  const full = takes.length >= MAX_TAKES;
  const front = takes.find(t => t.id === frontId);

  useTicker(playing && !recordMode, () => {
    if (position + 0.1 < TAKE_SECONDS) return setPosition(position + 0.1);
    setPlaying(false);
    setPosition(0);
  });
  useTicker(playing && recordMode && !!front, () => {
    const next = progress + 1 / (front?.levels.length ?? 1);
    if (next < 1) return setProgress(next);
    setPlaying(false);
    setProgress(1);
  });
  useTicker(recording, () => setLive(l => [...l, speech(1, l.length + nextNumber * 7)[0]!]));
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
  const seekVerse = (index: number) => setPosition(verseStarts[index]!);
  const finishTake = () => {
    const take = { id: `take-${nextNumber}`, number: nextNumber, levels: live };
    setTakes(ts => [...ts, take]);
    setHeld('none');
    bringForward(take.id);
    if (officialId === null) setOfficialId(take.id);
    if (state.recorded !== true) {
      setState({ recorded: true });
      toast.info('Mark 14 is recorded. Send it from Home or the book page.');
    } else if (changes) {
      toast.info(`Take ${nextNumber} saved. Send Mark 14 again from Home or the book page.`);
    }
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
    <div className='flex h-full flex-col bg-bg-default' data-slot='mobile-screen'>
      <div
        className='flex min-h-0 flex-1 flex-col bg-bg-default text-fg-primary'
        data-mode='canvas'
      >
        <header className='flex min-h-14 shrink-0 items-center gap-1 px-2'>
          {stack.length > 1 ? (
            <IconButton label='Back' tooltip={false} onClick={back}>
              <ArrowLeftIcon className='rtl:-scale-x-100' />
            </IconButton>
          ) : null}
          <ProtoLink link='passage.title'>
            <button
              className='flex min-w-0 flex-1 cursor-pointer flex-col rounded-box px-1 text-start focus-visible:ring-2 focus-visible:ring-tone-ink focus-visible:outline-none'
              type='button'
            >
              <span className='truncate text-meta text-fg-secondary'>{current.reference}</span>
              <span className='flex items-center gap-1 text-title'>
                <span className='truncate'>{current.title}</span>
                <CaretDownIcon aria-hidden className='size-4 shrink-0 text-fg-secondary' />
              </span>
            </button>
          </ProtoLink>
        </header>
        {changes ? (
          <p className='mx-5 mb-3 rounded-box bg-surface-highlight px-4 py-3 text-body-sm'>
            <span className='text-label'>Changes requested.</span> Re-record where the comments
            point, then send Mark 14 again.
          </p>
        ) : null}
        <div className='min-h-0 flex-1 overflow-y-auto pb-4'>
          <Script playing={playing && !recordMode} verse={verses[verseIndex]!.number} />
        </div>
        {recordMode ? (
          <div className='flex shrink-0 flex-col gap-3 px-4 pb-4'>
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
                bars={live.length ? live.slice(-BARS) : [0]}
                blockedReason={held === 'paused' ? 'Paused. Eject finishes the take.' : undefined}
                duration={live.length / LEVELS_PER_SECOND}
                label={takeLabel(nextNumber)}
                recording={recording}
                verse='17'
              />
            ) : front ? (
              <TakeCard
                bars={fit(front.levels, BARS)}
                duration={front.levels.length / LEVELS_PER_SECOND}
                label={takeLabel(front.number)}
                official={officialId === front.id}
                onMakeOfficial={front.id === pendingId ? undefined : () => setOfficialId(front.id)}
                onUndo={front.id === pendingId ? () => setPendingId(null) : undefined}
                progress={progress}
                verse='17'
              />
            ) : (
              <TakeCard bars={[0]} label={takeLabel(nextNumber)} verse='17' />
            )}
          </div>
        ) : (
          <Waveform
            bars={source}
            className='mx-5 mb-4 shrink-0'
            duration={TAKE_SECONDS}
            label='Source audio'
            marks={verses.map((v, i) => ({ at: verseStarts[i]!, label: String(v.number) }))}
            onSeek={setPosition}
            position={position}
          />
        )}
      </div>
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
              disabled={!inTake && full}
              label={
                recording ? 'Pause recording' : held === 'paused' ? 'Resume recording' : 'Record'
              }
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
            <Key disabled={!inTake} label='Finish take' onClick={finishTake}>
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
              disabled={verseIndex === 0}
              label={
                verseIndex === 0 ? 'Previous' : `Previous: verse ${verses[verseIndex - 1]!.number}`
              }
              onClick={() => seekVerse(verseIndex - 1)}
            >
              <SkipBackIcon weight='fill' />
            </Key>
            <Key
              disabled={verseIndex === verses.length - 1}
              label={
                verseIndex === verses.length - 1
                  ? 'Next'
                  : `Next: verse ${verses[verseIndex + 1]!.number}`
              }
              onClick={() => seekVerse(verseIndex + 1)}
            >
              <SkipForwardIcon weight='fill' />
            </Key>
          </>
        )}
      </HardwarePanel>
    </div>
  );
}
