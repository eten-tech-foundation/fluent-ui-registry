'use client';

import {
  BooksIcon,
  CaretDownIcon,
  CheckCircleIcon,
  ChatsCircleIcon,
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
import { AttentionCard } from '@/registry/web/ui/attention-card';
import { HardwarePanel } from '@/registry/web/ui/hardware-panel';
import { Key } from '@/registry/web/ui/key';
import { IconButton } from '@/registry/web/ui/icon-button';
import { type FanTake, TAKE_UNDO_MS, TakeCard, TakeFan } from '@/registry/web/ui/take-fan';
import { Waveform } from '@/registry/web/ui/waveform';

import {
  chapter,
  earlierTakes,
  OFFICIAL_TAKE,
  graceSelected,
  type OwnedTake,
  script as scriptWords,
  fit,
  LEVELS_PER_SECOND,
  passages,
  ravi,
  speech,
  stageLabels,
  TAKE_SECONDS,
  verses,
} from '../data';
import { PeerCheckButton, SendStatus, useCanSend, useQueuedSend, useTicker } from '../parts';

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
function RecordAction({
  onClick,
  ...props
}: { onClick: () => void } & React.ComponentPropsWithoutRef<'span'>) {
  return (
    <span className='rounded-full border-2 border-accent-record p-0.5' {...props}>
      <IconButton size='xl' label='Record a take' variant='flat' onClick={onClick}>
        <RecordIcon className='text-accent-record' weight='fill' />
      </IconButton>
    </span>
  );
}

/** The grip that opens the player. */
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

/**
 * The centred title on the hero, or the start-aligned one in the open player. On the drafter's
 * phone it opens the title sheet; the peer checker's title sheet isn't drawn, so it's plain there.
 */
function Title({ align, sheet }: { align: 'center' | 'start'; sheet: boolean }) {
  const className = cn(
    'min-w-0 truncate rounded-[8px] text-overline text-fg-primary',
    align === 'center' ? 'absolute inset-x-[80px] text-center' : 'flex-1 text-start'
  );
  if (!sheet) return <h1 className={className}>{current.title}</h1>;
  return (
    <ProtoLink link='passage.title'>
      <button
        className={cn(
          className,
          'cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-tone-ink'
        )}
        type='button'
      >
        {current.title}
      </button>
    </ProtoLink>
  );
}

export interface PassageScreenProps {
  /**
   * Whose phone. The drafter records here. The peer checker reviews: Review takes Record's place.
   * They can record in Peer Check too, but where their Record goes isn't drawn, so the player only
   * listens here.
   */
  viewer?: 'drafter' | 'peer';
  /** Opens with the player up in Record mode, where the takes are, as the canvas draws it. */
  initialMode?: 'record';
  /**
   * Draws the passage once Mark 14 has come back with comments, whatever the story's stage, or
   * once a newer take is official and it's ready to go back (`resend`).
   */
  stage?: 'changes' | 'resend';
}

/**
 * Once the take that finishes the chapter is saved, the hero says so and offers the send: the same
 * Peer Check banner as Home's, naming the chapter, not this passage, so it's clear the whole of
 * Mark 14 goes. It's a moment here, not a fixture; Home and the book page keep Send. Offline, it
 * waits as "Waiting to send", then goes once the server has it. Once it's in Peer Check, the hero
 * says who has it (Q29): only the peer checker records now, so the drafter's Record is gone until
 * Community Review.
 * Once it comes back, Record gives way to Comments (below) and this spot stays empty until a newer
 * take is official; then it offers to send the chapter back.
 */
function ChapterRecorded({ changes, newOfficial }: { changes: boolean; newOfficial: number }) {
  const { state } = useProto();
  const canSend = useCanSend();
  useQueuedSend();
  if (changes && newOfficial > 0) {
    return (
      <div className='px-5 pt-4'>
        <ProtoLink link='passage-resend.send'>
          <AttentionCard
            eyebrow={`Take ${newOfficial} is official`}
            icon={<ChatsCircleIcon weight='fill' />}
            stage='peer_check'
            title={`Send ${chapter.name} back to ${ravi.name}`}
          />
        </ProtoLink>
      </div>
    );
  }
  if (changes) return null;
  if (state.send === 'queued') return <SendStatus className='mx-5 mt-4' />;
  if (state.send === 'sent') {
    return (
      <p className='mx-5 mt-4 flex flex-col gap-0.5 rounded-[16px] bg-surface-default p-4'>
        <span className='text-body text-fg-primary'>
          {`${chapter.name} is in ${ravi.name}’s peer check`}
        </span>
        <span className='text-meta text-fg-secondary'>
          {`You can record again once it reaches ${stageLabels.community}.`}
        </span>
      </p>
    );
  }
  if (!canSend) return null;
  return (
    <div className='px-5 pt-4'>
      <ProtoLink link='passage.send'>
        <AttentionCard
          eyebrow={`${chapter.name} is recorded`}
          icon={<ChatsCircleIcon weight='fill' />}
          stage='peer_check'
          // The next stage's configured name, since an org can rename its stages.
          title={`Send ${chapter.name} to ${stageLabels.peer}`}
        />
      </ProtoLink>
    </div>
  );
}

export function PassageScreen({ viewer = 'drafter', initialMode, stage }: PassageScreenProps) {
  // On the passage screen, Record follows the canvas link to the Record mode screen.
  const recordLink = initialMode ? undefined : 'passage.record';
  const { state, setState } = useProto();
  const peer = viewer === 'peer';
  const changes = !peer && (stage !== undefined || state.send === 'changes');
  // Comments takes Record's place only where the peer checker left some; elsewhere Record stays.
  const commented = changes && state.passageComments !== false;
  /** The number of the take Joseph made official after the comments came back, or 0. */
  const newOfficial =
    stage === 'resend' ? 3 : typeof state.newOfficial === 'number' ? state.newOfficial : 0;
  /** Sent, or on its way: the chapter is Peer Check's now, so the drafter only listens (Q29). */
  const locked = !peer && (state.send === 'sent' || state.send === 'queued');
  const startsInRecord = initialMode === 'record' && !peer && !locked;
  const [open, setOpen] = React.useState(startsInRecord);

  const [recordMode, setRecordMode] = React.useState(startsInRecord);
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
  /**
   * Backlog: other accounts that recorded this passage on this phone, one tile each, listen only
   * (#279, #910). Off by default, since only the assignee drafts in V1.
   */
  const others: OwnedTake[] = !peer && state.graceTakes === true ? [graceSelected] : [];
  const [frontId, setFrontId] = React.useState(() => officialId ?? takes.at(-1)!.id);
  const [pendingId, setPendingId] = React.useState<string | null>(null);
  const [held, setHeld] = React.useState<'none' | 'recording' | 'paused'>('none');
  const [live, setLive] = React.useState<number[]>([]);
  const [progress, setProgress] = React.useState(0);

  const recording = held === 'recording';
  const inTake = held !== 'none';
  const nextNumber = takes.reduce((n, t) => Math.max(n, t.number), 0) + 1;
  const full = takes.length >= MAX_TAKES;
  const front: (Take & { owner?: string }) | undefined =
    takes.find(t => t.id === frontId) ?? others.find(t => t.id === frontId);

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
  /** Making a take official. After changes, a take other than the one Ravi heard can go back. */
  const makeOfficial = (id: string) => {
    setOfficialId(id);
    if (!changes) return;
    const take = takes.find(t => t.id === id);
    setState({ newOfficial: take && id !== OFFICIAL_TAKE ? take.number : 0 });
  };
  const officialNumber = takes.find(t => t.id === officialId)?.number;
  // A take recorded since the comments came back, in front and not official yet: ask once.
  const askToUse =
    changes &&
    !inTake &&
    front !== undefined &&
    !front.owner &&
    !earlierTakes.some(t => t.id === front.id) &&
    front.id !== officialId &&
    front.id !== pendingId &&
    officialNumber !== undefined;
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
  // Everyone else's after yours, so the next take always lands with your own.
  fan.push(...others.map(t => ({ id: t.id, takeNumber: t.number, owner: t.owner })));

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
            <Title align='center' sheet={!peer} />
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
              {peer ? (
                <ProtoLink link='passage-peer.review'>
                  <PeerCheckButton label='Review the official take' text='Review' />
                </ProtoLink>
              ) : commented ? (
                <ProtoLink link='passage-changes.comments'>
                  <PeerCheckButton label={`Hear ${ravi.name}’s comments`} text='Comments' />
                </ProtoLink>
              ) : locked ? null : recordLink ? (
                <ProtoLink link={recordLink}>
                  <RecordAction onClick={() => openPlayer('record')} />
                </ProtoLink>
              ) : (
                <RecordAction onClick={() => openPlayer('record')} />
              )}
            </div>
          </div>
          {peer ? null : <ChapterRecorded changes={changes} newOfficial={newOfficial} />}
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
          <Title align='start' sheet={!peer} />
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
            {askToUse && front ? (
              <div className='flex items-center gap-3 rounded-[16px] bg-surface-default py-2 ps-4 pe-2'>
                <p className='min-w-0 flex-1 text-body text-fg-primary'>
                  {`Use take ${front.number} instead of take ${officialNumber}?`}
                </p>
                <IconButton
                  className='px-4'
                  label={`Make take ${front.number} official`}
                  onClick={() => makeOfficial(front.id)}
                  size='xl'
                  text='Make official'
                  variant='flat'
                >
                  <CheckCircleIcon weight='bold' />
                </IconButton>
              </div>
            ) : null}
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
                label={`${front.owner ? `${front.owner} · ` : ''}${takeLabel(front.number)}`}
                official={officialId === front.id}
                onMakeOfficial={
                  front.owner || front.id === pendingId ? undefined : () => makeOfficial(front.id)
                }
                owner={front.owner}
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
        modeLocked={inTake || peer || locked}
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
