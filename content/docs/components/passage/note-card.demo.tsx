'use client';

import * as React from 'react';

import { AudioClip } from '@/registry/web/ui/audio-clip';
import { Avatar, AvatarFallback, AvatarTurnOrder } from '@/registry/web/ui/avatar';
import { Button } from '@/registry/web/ui/button';
import {
  NoteCard,
  NoteCardActions,
  NoteCardCaption,
  NoteCardFooter,
  NoteCardHeader,
  NoteCardRecording,
  NoteCardTranscript,
  NoteCardTranslation,
} from '@/registry/web/ui/note-card';

import { reviewers, speech, useTicker } from '../mobile-sample';
import { sampleBars, usePlayback } from './sample';

const bars = sampleBars(5, 40);

// #region NoteCardDemo
export function NoteCardDemo() {
  const { position, playing, toggle } = usePlayback(8);
  const [resolved, setResolved] = React.useState(false);
  return (
    <NoteCard aria-label='Marta’s note' resolved={resolved}>
      <NoteCardHeader
        author='Marta'
        avatar={
          <Avatar>
            <AvatarFallback>MA</AvatarFallback>
          </Avatar>
        }
        closeLabel='Close note'
        meta='V22 · 0:03–0:05'
        onClose={() => {}}
        status={resolved ? 'Resolved' : 'New'}
        statusEmphasis={!resolved}
      />
      <AudioClip
        bars={bars}
        duration={8}
        onPlayingChange={toggle}
        pauseLabel='Pause'
        playing={playing}
        playLabel='Play Marta’s note'
        progress={position / 8}
        size='sm'
      />
      <NoteCardCaption>Plays from 0:01 in context, then the note</NoteCardCaption>
      <NoteCardTranscript lang='es'>
        Cuando dice “lo bendijo” parece que bendijo a una persona, no el pan.
      </NoteCardTranscript>
      <NoteCardTranslation>
        When it says “lo bendijo” it sounds like he blessed a person, not the bread.
      </NoteCardTranslation>
      <NoteCardActions>
        <Button size='sm' variant='outline'>
          Reply
        </Button>
        <Button
          aria-pressed={resolved}
          onClick={() => setResolved(!resolved)}
          size='sm'
          variant={resolved ? 'soft' : 'outline'}
        >
          {resolved ? 'Resolved' : 'Resolve'}
        </Button>
      </NoteCardActions>
      <NoteCardFooter
        nextLabel='Next note'
        onNext={() => {}}
        onPrevious={() => {}}
        position='Note 1 of 6'
        previousLabel='Previous note'
      />
    </NoteCard>
  );
}
// #endregion NoteCardDemo

// #region NoteCardStatesDemo
export function NoteCardStatesDemo() {
  const avatar = (
    <Avatar>
      <AvatarFallback>MA</AvatarFallback>
    </Avatar>
  );
  const body = '“Spirit” here should match how we rendered it in 7:6, not “breath”.';
  return (
    <div className='flex flex-wrap gap-4'>
      <NoteCard aria-label='Marta’s note'>
        <NoteCardHeader author='Marta' avatar={avatar} meta='Peer check · 0:12' />
        <NoteCardTranscript>{body}</NoteCardTranscript>
      </NoteCard>
      <NoteCard aria-label='Marta’s note, open' selected>
        <NoteCardHeader author='Marta' avatar={avatar} meta='Peer check · 0:12' />
        <NoteCardTranscript>{body}</NoteCardTranscript>
      </NoteCard>
      <NoteCard aria-label='Marta’s note, resolved' resolved>
        <NoteCardHeader author='Marta' avatar={avatar} meta='Resolved' />
        <NoteCardTranscript>{body}</NoteCardTranscript>
      </NoteCard>
    </div>
  );
}
// #endregion NoteCardStatesDemo

const comments = [
  { id: 'c1', author: 'Naomi', levels: speech(24, 1), label: "Naomi's comment, 0:12 to 0:19" },
  { id: 'c2', author: 'Naomi', levels: speech(18, 4), label: "Naomi's comment, 0:31 to 0:36" },
];

// #region NoteCardCompactDemo
export function NoteCardCompactDemo() {
  const [selectedId, setSelectedId] = React.useState<string | null>('c1');
  const [playing, setPlaying] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  useTicker(playing, () =>
    setProgress(p => {
      if (p < 1) return Math.min(1, p + 0.04);
      setPlaying(false);
      return 0;
    })
  );
  return (
    <AvatarTurnOrder.Provider value={reviewers}>
      <div
        className='flex w-full max-w-sm flex-col gap-3 rounded-card bg-bg-default p-5'
        data-mode='accent'
      >
        {comments.map(c => (
          <div key={c.id} className='flex items-center gap-3'>
            <Avatar name={c.author} />
            <NoteCard
              label={c.label}
              levels={c.levels}
              onPlay={() => setPlaying(p => !p)}
              onSelect={() => {
                setPlaying(false);
                setProgress(0);
                setSelectedId(s => (s === c.id ? null : c.id));
              }}
              playing={playing && selectedId === c.id}
              progress={progress}
              selected={selectedId === c.id}
              size='compact'
            />
          </div>
        ))}
      </div>
    </AvatarTurnOrder.Provider>
  );
}
// #endregion NoteCardCompactDemo

// #region NoteCardRecordingDemo
export function NoteCardRecordingDemo() {
  const [levels, setLevels] = React.useState<number[]>([]);
  useTicker(true, () => setLevels(l => (l.length > 60 ? [] : [...l, ...speech(1, l.length)])));
  return (
    <AvatarTurnOrder.Provider value={reviewers}>
      <div className='flex items-start gap-3 rounded-card bg-bg-default p-5' data-mode='accent'>
        <Avatar name='Joseph' ring='recording' size={28} />
        <NoteCardRecording levels={levels} rangeLabel='0:36 – 0:46' />
      </div>
    </AvatarTurnOrder.Provider>
  );
}
// #endregion NoteCardRecordingDemo
