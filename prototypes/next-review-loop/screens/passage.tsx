'use client';

import {
  BooksIcon,
  CaretDownIcon,
  CircleIcon,
  EjectIcon,
  PauseIcon,
  PlayIcon,
  RecordIcon,
  SkipBackIcon,
  SkipForwardIcon,
  StopIcon,
} from '@phosphor-icons/react';
import * as React from 'react';

import { BackButton, SyncCloud } from '@/components/prototype/mobile/next-skin';
import { ProtoLink } from '@/components/prototype/proto-link';
import { useProto } from '@/components/prototype/provider';
import { cn } from '@/registry/web/lib/cn';
import { HardwarePanel } from '@/registry/web/ui/hardware-panel';
import { Key } from '@/registry/web/ui/key';
import { IconButton } from '@/registry/web/ui/icon-button';
import { type FanTake, TAKE_UNDO_MS, TakeCard, TakeFan } from '@/registry/web/ui/take-fan';
import { Waveform } from '@/registry/web/ui/waveform';

import {
  earlierTakes,
  script as scriptWords,
  fit,
  LEVELS_PER_SECOND,
  passages,
  speech,
  TAKE_SECONDS,
  verses,
} from '../data';
import { useTicker } from '../parts';

const current = passages.find(p => p.current)!;
const BARS = 56;
const source = fit(speech(TAKE_SECONDS * LEVELS_PER_SECOND, 9), BARS * 1.5);
const verseStarts = scriptWords.filter(w => w.verse).map(w => w.at);
const MAX_TAKES = 5;
/** The passage is recorded whole here, so a take is the passage's, as in the app's passage mode. */
const takeLabel = (n: number) => `Passage take ${n}`;

interface Take {
  id: string;
  number: number;
  levels: number[];
}

/**
 * The script as the app sets it: one run-on paragraph, verse numbers raised in title type. While
 * the source plays, the other verses dim. `size` is the hero's body or the open player's lead.
 */
function Script({
  size,
  verse,
  playing,
}: {
  size: 'hero' | 'player';
  verse: number;
  playing: boolean;
}) {
  return (
    <p className={cn('px-5', size === 'hero' ? 'line-clamp-4 text-body' : 'text-lead')}>
      {verses.map(v => (
        <span
          className={cn(
            'transition-colors duration-release ease-standard',
            playing && v.number !== verse ? 'text-fg-secondary' : 'text-fg-primary'
          )}
          key={v.number}
        >
          <span
            className={cn(
              'text-title leading-none text-fg-secondary',
              size === 'player' && 'align-super'
            )}
          >
            {v.number}
          </span>{' '}
          {v.text}{' '}
        </span>
      ))}
    </p>
  );
}

/** Record on the hero: a flat round button with a red dot, ringed in accent/record. */
function RecordAction({ onClick }: { onClick: () => void }) {
  return (
    <span className='rounded-full border-2 border-accent-record p-0.5'>
      <IconButton size='xl' label='Record a take' variant='flat' onClick={onClick}>
        <RecordIcon className='text-accent-record' weight='fill' />
      </IconButton>
    </span>
  );
}

/** The grip that opens the player, and the takes line above the actions. */
function Grip({ onClick }: { onClick: () => void }) {
  return (
    <button
      aria-label='Open the full player'
      className='flex w-full cursor-pointer justify-center py-3 outline-none focus-visible:ring-2 focus-visible:ring-tone-ink'
      type='button'
      onClick={onClick}
    >
      <span className='h-1 w-9 rounded-full bg-fg-secondary' />
    </button>
  );
}

/** The Resources card, docked at the bottom of the page under the closed hero. */
function ResourcesCard() {
  return (
    <div
      className='absolute inset-x-3 bottom-0 rounded-t-[24px] bg-bg-default shadow-floating'
      data-slot='resources-card'
    >
      <span aria-hidden className='flex justify-center pt-2'>
        <span className='h-1 w-9 rounded-full bg-fg-inactive' />
      </span>
      <div className='flex items-center gap-4 px-4 pt-2 pb-4'>
        <span className='flex flex-1 items-center gap-2'>
          <BooksIcon className='size-6 text-fg-secondary' />
          <span className='text-body text-fg-primary'>Resources</span>
        </span>
        <span aria-hidden className='flex gap-1'>
          {[0, 1, 2].map(index => (
            <span className='size-9 rounded-[8px] bg-surface-sunken' key={index} />
          ))}
        </span>
      </div>
    </div>
  );
}

/** The centred title on the hero, or the start-aligned one in the open player. Opens the title sheet. */
function Title({ align }: { align: 'center' | 'start' }) {
  return (
    <ProtoLink link='passage.title'>
      <button
        className={cn(
          'min-w-0 cursor-pointer truncate rounded-[8px] text-overline text-fg-primary outline-none focus-visible:ring-2 focus-visible:ring-tone-ink',
          align === 'center' ? 'absolute inset-x-[80px] text-center' : 'flex-1 text-start'
        )}
        type='button'
      >
        {current.title}
      </button>
    </ProtoLink>
  );
}

export function PassageScreen() {
  const { state, setState } = useProto();
  const changes = state.send === 'changes';
  const [open, setOpen] = React.useState(false);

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
  const finishTake = () => {
    const take = { id: `take-${nextNumber}`, number: nextNumber, levels: live };
    setTakes(ts => [...ts, take]);
    setHeld('none');
    bringForward(take.id);
    if (officialId === null) setOfficialId(take.id);
    if (state.recorded !== true) setState({ recorded: true });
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

  const takesLine = `${takes.length} ${takes.length === 1 ? 'take' : 'takes'}`;
  const openPlayer = (mode: 'listen' | 'record') => {
    setRecordMode(mode === 'record');
    setPlaying(false);
    setOpen(true);
  };

  if (!open) {
    return (
      <div
        className='relative flex h-full flex-col bg-bg-default text-fg-primary'
        data-skin='next'
        data-slot='next-screen'
      >
        <div className='bg-bg-default pb-1 text-fg-primary' data-mode='canvas'>
          <header className='relative flex items-center justify-between gap-3 px-5 py-3'>
            <BackButton variant='flat' />
            <Title align='center' />
            <SyncCloud variant='flat' />
          </header>
          <div className='relative'>
            <Script playing={false} size='hero' verse={0} />
            <span
              aria-hidden
              className='pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-linear-to-t from-bg-default'
            />
          </div>
          <div className='flex flex-col items-center gap-3 px-5 pt-4'>
            <p className='text-meta text-fg-secondary'>{takesLine}</p>
            <div className='flex items-center justify-center gap-3'>
              <IconButton
                size='xl'
                className='px-5'
                label='Listen'
                text='Listen'
                variant='flat'
                onClick={() => openPlayer('listen')}
              >
                <PlayIcon weight='fill' />
              </IconButton>
              <RecordAction onClick={() => openPlayer('record')} />
            </div>
          </div>
          <Grip onClick={() => openPlayer('listen')} />
        </div>
        <ResourcesCard />
      </div>
    );
  }

  return (
    <div className='flex h-full flex-col bg-bg-default' data-skin='next' data-slot='next-screen'>
      <div
        className='flex min-h-0 flex-1 flex-col bg-bg-default text-fg-primary'
        data-mode='canvas'
      >
        <header className='flex shrink-0 items-center justify-between gap-3 px-5 py-3'>
          <Title align='start' />
          <IconButton
            size='xl'
            label='Close the player'
            variant='flat'
            onClick={() => setOpen(false)}
          >
            <CaretDownIcon />
          </IconButton>
        </header>
        <div className='min-h-0 flex-1 overflow-y-auto [mask-image:linear-gradient(to_bottom,black_calc(100%-48px),transparent)] pb-8'>
          <Script
            playing={playing && !recordMode}
            size='player'
            verse={verses[verseIndex]!.number}
          />
        </div>
        {changes ? (
          <p className='shrink-0 px-5 pb-3 text-meta text-fg-secondary'>
            Changes requested · Re-record where the comments point
          </p>
        ) : null}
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
          <div className='flex shrink-0 flex-col gap-2 px-5 pb-4'>
            <Waveform
              bars={source}
              duration={TAKE_SECONDS}
              label={`${current.reference} playback`}
              marks={verses.map((v, i) => ({ at: verseStarts[i]!, label: String(v.number) }))}
              onSeek={setPosition}
              position={position}
            />
            <p className='text-center text-meta text-fg-secondary'>{current.reference}</p>
          </div>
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
            {/* The passage is recorded whole, so there's no verse to step to, as in the app. */}
            <Key disabled label='Previous'>
              <SkipBackIcon weight='fill' />
            </Key>
            <Key disabled label='Next'>
              <SkipForwardIcon weight='fill' />
            </Key>
          </>
        )}
      </HardwarePanel>
    </div>
  );
}
