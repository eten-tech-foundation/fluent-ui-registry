import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { AudioClip } from '@/registry/web/ui/audio-clip';
import {
  NoteCard,
  NoteCardFooter,
  NoteCardHeader,
  NoteCardTranscript,
} from '@/registry/web/ui/note-card';
import { PassagePager } from '@/registry/web/ui/passage-pager';
import { RecordingsPlayer } from '@/registry/web/ui/recordings-player';
import { Verse, VerseMark, VerseText } from '@/registry/web/ui/verse-text';
import {
  fitBars,
  formatTime,
  Waveform,
  WaveformBars,
  WaveformRegion,
} from '@/registry/web/ui/waveform';

const bars = [0.2, 0.5, 0.9, 0.4123456789, 0.1];

describe('Waveform', () => {
  it('is a slider that reads out where playback is', () => {
    render(<Waveform bars={bars} duration={33} label='Take 2' position={12} />);
    const slider = screen.getByRole('slider', { name: 'Take 2' });
    expect(slider).toHaveAttribute('aria-valuenow', '12');
    expect(slider).toHaveAttribute('aria-valuemax', '33');
    expect(slider).toHaveAttribute('aria-valuetext', '0:12 of 0:33');
  });

  it('seeks with the arrow keys, Home, and End', () => {
    const onSeek = vi.fn();
    render(<Waveform bars={bars} duration={33} label='Take 2' onSeek={onSeek} position={12} />);
    const slider = screen.getByRole('slider');
    fireEvent.keyDown(slider, { key: 'ArrowRight' });
    fireEvent.keyDown(slider, { key: 'ArrowLeft' });
    fireEvent.keyDown(slider, { key: 'End' });
    fireEvent.keyDown(slider, { key: 'Home' });
    expect(onSeek.mock.calls.map(([at]) => at)).toEqual([17, 7, 33, 0]);
  });

  it('keeps note regions out of the slider, as their own buttons', async () => {
    const onClick = vi.fn();
    render(
      <Waveform bars={bars} duration={33} label='Take 2' position={0}>
        <WaveformRegion end={5} label='Marta’s note' onClick={onClick} selected start={3} />
      </Waveform>
    );
    const region = screen.getByRole('button', { name: 'Marta’s note' });
    expect(within(screen.getByRole('slider')).queryByRole('button')).toBeNull();
    expect(region).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(region);
    expect(onClick).toHaveBeenCalled();
  });

  it('brackets regions in their lanes and puts the action on the selected one', () => {
    const { container } = render(
      <Waveform bars={bars} duration={33} label='Take 2' lanes={2} position={0}>
        <WaveformRegion
          action={<button type='button'>Play</button>}
          badge='MA'
          end={5}
          label='Marta’s comment'
          selected
          start={3}
        />
        <WaveformRegion badge='JU' end={6} label='Julián’s comment' lane={1} recording start={4} />
      </Waveform>
    );
    expect(container.querySelector('[data-slot=waveform]')).toHaveStyle({
      paddingBlockStart: '64px',
    });
    const brackets = container.querySelectorAll<HTMLElement>('[data-slot=waveform-region-bracket]');
    expect(brackets[0]?.style.bottom).toBe('calc(100% + 8px)');
    expect(brackets[1]?.style.bottom).toBe('calc(100% + 40px)');
    expect(screen.getByRole('button', { name: 'Play' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Julián’s comment' })).toHaveClass(
      'border-accent-comment'
    );
    const regions = container.querySelectorAll('[data-slot=waveform-region]');
    expect([...regions].map(region => region.getAttribute('data-state'))).toEqual([
      'selected',
      'recording',
    ]);
  });

  it('prints bar sizes the same on the server and in the browser', () => {
    const { container } = render(<WaveformBars bars={bars} progress={0.5} />);
    const shown = [...container.querySelectorAll<HTMLElement>('[data-slot=waveform-bars] > span')];
    expect(shown[3]?.style.height).toBe('41.23%');
    expect(shown[4]?.style.height).toBe('12%');
    expect(shown[0]).toHaveClass('bg-fg-primary');
    expect(shown[4]).toHaveClass('bg-fg-inactive');
  });

  it('fits bars to one every 6px, keeping the loudest in each slot', () => {
    const many = Array.from({ length: 128 }, (_, i) => (i % 8) / 8);
    const fitted = fitBars(many, 470);
    expect(fitted).toHaveLength(79);
    expect(Math.max(...fitted)).toBe(Math.max(...many));
    expect(fitBars(many, 2000)).toBe(many);
    expect(fitBars(many, 0)).toBe(many);
  });

  it('darkens verse chips once playback reaches them', () => {
    const { container } = render(
      <Waveform
        bars={bars}
        duration={33}
        label='Take 2'
        marks={[
          { at: 0, label: '22' },
          { at: 20, label: '23' },
        ]}
        position={12}
      />
    );
    const chips = container.querySelectorAll('[data-slot=waveform-mark]');
    expect(chips[0]).toHaveAttribute('data-state', 'reached');
    expect(chips[1]).not.toHaveAttribute('data-state');
  });

  it('sets marks in the bars when inline', () => {
    const { container } = render(
      <Waveform
        bars={bars}
        duration={33}
        label='Take 2'
        marks={[{ at: 0, label: '22' }]}
        marksPlacement='inline'
        position={4}
        size='sm'
      />
    );
    const chip = container.querySelector('[data-slot=waveform-mark]');
    expect(chip?.closest('[data-size=sm]')).not.toBeNull();
  });

  it('formats times as minutes and seconds', () => {
    expect(formatTime(0)).toBe('0:00');
    expect(formatTime(65.4)).toBe('1:05');
  });
});

describe('AudioClip', () => {
  it('names its button for what it will do', async () => {
    const onPlayingChange = vi.fn();
    const { rerender } = render(
      <AudioClip
        bars={bars}
        duration={8}
        onPlayingChange={onPlayingChange}
        pauseLabel='Pause'
        playLabel='Play Marta’s note'
      />
    );
    await userEvent.click(screen.getByRole('button', { name: 'Play Marta’s note' }));
    expect(onPlayingChange).toHaveBeenCalledWith(true);
    rerender(
      <AudioClip
        bars={bars}
        duration={8}
        pauseLabel='Pause'
        playing
        playLabel='Play Marta’s note'
      />
    );
    expect(screen.getByRole('button', { name: 'Pause' })).toBeInTheDocument();
    expect(screen.getByText('0:08')).toBeInTheDocument();
  });

  it('sets a bubble’s play button at its end', () => {
    const { container } = render(
      <AudioClip
        bars={bars}
        duration={8}
        pauseLabel='Pause'
        playLabel='Play'
        selected
        variant='bubble'
      />
    );
    const clip = container.querySelector('[data-slot=audio-clip]');
    expect(clip).toHaveAttribute('data-variant', 'bubble');
    expect(clip).toHaveClass('bg-surface-sunken', 'border-fg-primary');
    expect(screen.getByRole('button', { name: 'Play' })).toHaveClass('order-last', 'bg-tone');
  });
});

describe('RecordingsPlayer', () => {
  const props = { bars, duration: 33, position: 4, title: 'Verse 23' };

  it('plays from one key when small, and expands from the chevron', async () => {
    const onPlayingChange = vi.fn();
    const onExpandedChange = vi.fn();
    render(
      <RecordingsPlayer
        {...props}
        onExpandedChange={onExpandedChange}
        onPlayingChange={onPlayingChange}
      />
    );
    await userEvent.click(screen.getByRole('button', { name: 'Play Verse 23' }));
    expect(onPlayingChange).toHaveBeenCalledWith(true);
    expect(screen.queryByRole('button', { name: 'Next verse' })).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Open the player' }));
    expect(onExpandedChange).toHaveBeenCalledWith(true);
  });

  it('steps verses when expanded, and turns off a key with nowhere to go', async () => {
    const onNext = vi.fn();
    render(
      <RecordingsPlayer {...props} expanded detail='Audio draft 2 · Ana R.' onNext={onNext} />
    );
    expect(screen.getByRole('button', { name: 'Previous verse' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Next verse' }));
    expect(onNext).toHaveBeenCalled();
    expect(screen.getByRole('slider', { name: 'Verse 23' })).toBeInTheDocument();
    expect(screen.getByText('0:04 / 0:33')).toBeInTheDocument();
  });

  it('steps through conflicting takes, and keeps one only for someone who can', async () => {
    const onCurrentChange = vi.fn();
    const takes = { count: 2, current: 1, label: '2 takes for verse 24', onCurrentChange };
    const { rerender } = render(<RecordingsPlayer {...props} expanded takes={takes} />);
    expect(screen.getByRole('button', { name: 'Previous take' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Next take' }));
    expect(onCurrentChange).toHaveBeenCalledWith(2);
    expect(screen.queryByRole('button', { name: 'Keep this take' })).toBeNull();
    const onKeep = vi.fn();
    rerender(<RecordingsPlayer {...props} expanded takes={{ ...takes, onKeep }} />);
    await userEvent.click(screen.getByRole('button', { name: 'Keep this take' }));
    expect(onKeep).toHaveBeenCalled();
  });

  it('warns with the number of takes when small', () => {
    render(
      <RecordingsPlayer
        {...props}
        takes={{ count: 2, current: 1, label: '2 takes for verse 24', onCurrentChange: () => {} }}
      />
    );
    expect(screen.getByText('2 takes')).toBeInTheDocument();
  });
});

describe('VerseText', () => {
  it('opens a mark’s note with the keyboard', async () => {
    const onSelect = vi.fn();
    render(
      <VerseText lang='es'>
        <Verse number={22}>
          Jesús tomó pan, <VerseMark onSelect={onSelect}>lo bendijo</VerseMark>.
        </Verse>
      </VerseText>
    );
    const mark = screen.getByRole('button', { name: 'lo bendijo' });
    mark.focus();
    await userEvent.keyboard('{Enter}');
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(mark).toHaveAttribute('aria-pressed', 'false');
  });

  it('marks each state', () => {
    render(
      <p>
        <VerseMark>open</VerseMark>
        <VerseMark resolved>resolved</VerseMark>
        <VerseMark selected>selected</VerseMark>
        <VerseMark playing selected>
          playing
        </VerseMark>
        <VerseMark recording selected>
          recording
        </VerseMark>
      </p>
    );
    for (const state of ['open', 'resolved', 'selected', 'playing', 'recording'])
      expect(screen.getByText(state)).toHaveAttribute('data-state', state);
    expect(screen.getByText('open')).not.toHaveAttribute('role');
    expect(screen.getByText('playing')).toHaveClass('bg-tone');
    expect(screen.getByText('recording')).toHaveClass('border-accent-comment');
  });

  it('fills comments and outlines notes', () => {
    render(
      <p>
        <VerseMark>comment</VerseMark>
        <VerseMark kind='note'>note</VerseMark>
      </p>
    );
    expect(screen.getByText('comment')).toHaveClass('bg-surface-sunken', 'border-transparent');
    expect(screen.getByText('note')).toHaveClass('border-tone');
    expect(screen.getByText('note')).not.toHaveClass('bg-surface-sunken');
  });

  it('underlines edited phrases, under a recording outline too', () => {
    render(
      <p>
        <VerseMark edited>edited</VerseMark>
        <VerseMark edited recording>
          both
        </VerseMark>
      </p>
    );
    expect(screen.getByText('edited')).toHaveAttribute('data-state', 'edited');
    expect(screen.getByText('edited')).toHaveClass('underline', 'decoration-dashed');
    expect(screen.getByText('edited')).not.toHaveClass('bg-surface-sunken');
    expect(screen.getByText('both')).toHaveAttribute('data-state', 'recording');
    expect(screen.getByText('both')).toHaveClass('border-accent-comment', 'decoration-dashed');
  });

  it('squares off the sides where marks join', () => {
    render(
      <p>
        <VerseMark joinEnd>mi sangre</VerseMark>
        <VerseMark joinStart>del pacto</VerseMark>
        <VerseMark joinStart kind='note'>
          derramada
        </VerseMark>
      </p>
    );
    expect(screen.getByText('mi sangre')).toHaveClass('rounded-e-none', 'pe-0');
    expect(screen.getByText('del pacto')).toHaveClass('rounded-s-none', '-ms-0.5', 'ps-0');
    expect(screen.getByText('derramada')).not.toHaveClass('ps-0');
  });
});

describe('NoteCard', () => {
  it('turns off stepping it can’t do', () => {
    render(
      <NoteCard aria-label='Marta’s note'>
        <NoteCardHeader author='Marta' closeLabel='Cerrar' onClose={() => {}} status='New' />
        <NoteCardFooter onNext={() => {}} position='Note 1 of 6' />
      </NoteCard>
    );
    expect(screen.getByRole('region', { name: 'Marta’s note' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cerrar' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Previous note' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next note' })).toBeEnabled();
  });

  it('rings a selected card and steps a resolved one back', () => {
    render(
      <>
        <NoteCard aria-label='Open' selected>
          <NoteCardTranscript>open</NoteCardTranscript>
        </NoteCard>
        <NoteCard aria-label='Done' resolved>
          <NoteCardTranscript>done</NoteCardTranscript>
        </NoteCard>
      </>
    );
    expect(screen.getByRole('region', { name: 'Open' })).toHaveAttribute('data-state', 'selected');
    expect(screen.getByRole('region', { name: 'Open' })).toHaveClass('inset-ring-fg-primary');
    expect(screen.getByRole('region', { name: 'Done' })).toHaveAttribute('data-state', 'resolved');
    expect(screen.getByText('done')).toHaveClass(
      'group-data-[state=resolved]/note-card:text-fg-secondary'
    );
  });
});

describe('PassagePager', () => {
  it('names the neighbors and reads the position in words', () => {
    render(
      <PassagePager
        nextLabel='Next passage'
        position={1}
        positionLabel='Passage 1 of 11'
        previousLabel='Previous passage'
        total={11}
        next='14:3–9'
        onNext={() => {}}
      />
    );
    expect(screen.getByRole('button', { name: 'Previous passage' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next passage' })).toHaveTextContent('14:3–9');
    expect(screen.getByText('Passage 1 of 11')).toHaveClass('sr-only');
  });
});
