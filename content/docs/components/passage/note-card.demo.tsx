'use client';

import * as React from 'react';

import { AudioClip } from '@/registry/web/ui/audio-clip';
import { Avatar, AvatarFallback } from '@/registry/web/ui/avatar';
import { Button } from '@/registry/web/ui/button';
import {
  NoteCard,
  NoteCardActions,
  NoteCardCaption,
  NoteCardFooter,
  NoteCardHeader,
  NoteCardTranscript,
  NoteCardTranslation,
} from '@/registry/web/ui/note-card';

import { sampleBars, usePlayback } from './sample';

const bars = sampleBars(5, 40);

// #region NoteCardDemo
export function NoteCardDemo() {
  const { position, playing, toggle } = usePlayback(8);
  const [resolved, setResolved] = React.useState(false);
  return (
    <NoteCard aria-label='Marta’s note'>
      <NoteCardHeader
        author='Marta'
        avatar={
          <Avatar size='sm'>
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
