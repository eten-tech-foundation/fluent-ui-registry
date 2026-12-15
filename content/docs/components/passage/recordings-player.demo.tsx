'use client';

import * as React from 'react';

import { RecordingsPlayer } from '@/registry/web/ui/recordings-player';

import { sampleBars, usePlayback } from './sample';

/** Four verses of about eight seconds each. */
const verses = [22, 23, 24, 25];
const length = 33;
const starts = [0, 8, 17, 25];
const bars = sampleBars(4, 150);
const marks = verses.map((verse, i) => ({ at: starts[i]!, label: String(verse) }));

function verseAt(position: number) {
  let at = 0;
  starts.forEach((start, i) => {
    if (position >= start) at = i;
  });
  return at;
}

// #region RecordingsPlayerDemo
export function RecordingsPlayerDemo() {
  const { position, playing, toggle, seek } = usePlayback(length);
  const [expanded, setExpanded] = React.useState(true);
  const at = verseAt(position);
  return (
    <RecordingsPlayer
      bars={bars}
      detail='Audio draft 2 · Ana R.'
      duration={length}
      expanded={expanded}
      marks={marks}
      playing={playing}
      position={position}
      title={`Verse ${verses[at]}`}
      onExpandedChange={setExpanded}
      onNext={at < verses.length - 1 ? () => seek(starts[at + 1]!) : undefined}
      onPlayingChange={toggle}
      onPrevious={at > 0 ? () => seek(starts[at - 1]!) : undefined}
      onSeek={seek}
    />
  );
}
// #endregion RecordingsPlayerDemo

// #region RecordingsPlayerMiniDemo
export function RecordingsPlayerMiniDemo() {
  const { position, playing, toggle } = usePlayback(8);
  const [expanded, setExpanded] = React.useState(false);
  return (
    <RecordingsPlayer
      bars={sampleBars(9, 40)}
      duration={8}
      expanded={expanded}
      playing={playing}
      position={position}
      title='Verse 23'
      onExpandedChange={setExpanded}
      onPlayingChange={toggle}
    />
  );
}
// #endregion RecordingsPlayerMiniDemo

// #region RecordingsPlayerTakesDemo
export function RecordingsPlayerTakesDemo() {
  const { position, playing, toggle, seek } = usePlayback(6);
  const [take, setTake] = React.useState(1);
  const [kept, setKept] = React.useState<number | null>(null);
  return (
    <div className='flex flex-col items-start gap-6'>
      <RecordingsPlayer
        expanded
        bars={sampleBars(take + 20, 60)}
        detail='Ana R. · verse take'
        duration={6}
        marks={[{ at: 0, label: '24' }]}
        playing={playing}
        position={position}
        takes={
          kept === null
            ? {
                count: 2,
                current: take,
                label: '2 takes for verse 24',
                onCurrentChange: setTake,
                onKeep: () => setKept(take),
              }
            : undefined
        }
        title={kept === null ? `Verse 24 · take ${take}` : 'Verse 24'}
        onPlayingChange={toggle}
        onSeek={seek}
      />
      <RecordingsPlayer
        bars={sampleBars(21, 40)}
        duration={6}
        position={2}
        takes={{ count: 2, current: 1, label: '2 takes for verse 24', onCurrentChange: () => {} }}
        title='Verse 24 · take 1'
      />
    </div>
  );
}
// #endregion RecordingsPlayerTakesDemo
