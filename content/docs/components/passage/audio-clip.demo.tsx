'use client';

import * as React from 'react';

import { AudioClip } from '@/registry/web/ui/audio-clip';

import { sampleBars, usePlayback } from './sample';

const note = sampleBars(3, 40);
const reply = sampleBars(11, 24);

// #region AudioClipDemo
export function AudioClipDemo() {
  const { position, playing, toggle } = usePlayback(8);
  return (
    <AudioClip
      bars={note}
      className='w-64'
      duration={8}
      onPlayingChange={toggle}
      pauseLabel='Pause'
      playing={playing}
      playLabel='Play Marta’s note'
      progress={position / 8}
    />
  );
}
// #endregion AudioClipDemo

// #region AudioClipSizesDemo
export function AudioClipSizesDemo() {
  return (
    <div className='flex w-64 flex-col gap-4'>
      <AudioClip
        bars={note}
        duration={8}
        pauseLabel='Pause'
        playLabel='Play Marta’s note'
        progress={0.4}
      />
      <AudioClip
        bars={reply}
        duration={6}
        pauseLabel='Pause'
        playLabel='Play your reply'
        size='sm'
      />
    </div>
  );
}
// #endregion AudioClipSizesDemo

// #region AudioClipBubbleDemo
const comments = [sampleBars(5, 30), sampleBars(8, 26), sampleBars(13, 34)];

export function AudioClipBubbleDemo() {
  const [selected, setSelected] = React.useState(2);
  const { position, playing, toggle } = usePlayback(7);
  return (
    <div className='flex w-80 flex-col gap-3 rounded-card bg-bg-default p-5' data-mode='accent'>
      {comments.map((bars, i) => (
        <AudioClip
          key={i}
          bars={bars}
          duration={5 + i}
          onClick={() => setSelected(i)}
          onPlayingChange={() => {
            setSelected(i);
            toggle();
          }}
          pauseLabel='Pause'
          playing={playing && selected === i}
          playLabel={`Play comment ${i + 1}`}
          progress={selected === i ? position / 7 : 0}
          selected={selected === i}
          variant='bubble'
        />
      ))}
    </div>
  );
}
// #endregion AudioClipBubbleDemo
