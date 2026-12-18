import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { AttentionCard } from '@/registry/web/ui/attention-card';
import { Avatar, avatarFace } from '@/registry/web/ui/avatar';
import { HardwarePanel } from '@/registry/web/ui/hardware-panel';
import { Key, KeyDeck } from '@/registry/web/ui/key';
import { NoteCard, NoteCardWriting } from '@/registry/web/ui/note-card';
import { clampRange, markerLanes, RangeWaveform } from '@/registry/web/ui/range-waveform';
import { fanPlacement, TakeCard, TakeFan } from '@/registry/web/ui/take-fan';
import { Word } from '@/registry/web/ui/word';

const levels = [0.2, 0.6, 1, 0.4, 0.1, 0.8];

describe('Key', () => {
  it('reads out as pressed while latched, unless its label already says so', () => {
    render(
      <KeyDeck>
        <Key active label='Record'>
          ●
        </Key>
        <Key active announceLatched={false} label='Pause'>
          ❚❚
        </Key>
      </KeyDeck>
    );
    expect(screen.getByRole('button', { name: 'Record' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Pause' })).not.toHaveAttribute('aria-pressed');
    expect(screen.getByRole('button', { name: 'Pause' })).toHaveAttribute('data-state', 'on');
  });
});

describe('HardwarePanel', () => {
  it('switches between Listen and Record, and locks during a take', async () => {
    const onRecordModeChange = vi.fn();
    const { rerender } = render(
      <HardwarePanel onRecordModeChange={onRecordModeChange} recordMode={false}>
        <Key label='Play'>▶</Key>
      </HardwarePanel>
    );
    const toggle = screen.getByRole('switch', { name: 'Record mode' });
    expect(toggle).toHaveAttribute('aria-checked', 'false');
    await userEvent.click(toggle);
    expect(onRecordModeChange).toHaveBeenCalledWith(true);

    rerender(
      <HardwarePanel modeLocked onRecordModeChange={onRecordModeChange} recordMode>
        <Key label='Record'>●</Key>
      </HardwarePanel>
    );
    expect(screen.getByRole('switch')).toBeDisabled();
  });
});

describe('TakeFan', () => {
  it('places takes either side of the front, smaller the further back', () => {
    expect(fanPlacement(0)).toEqual({ x: 0, scale: 1, visible: true });
    const left = fanPlacement(-1);
    const right = fanPlacement(1);
    expect(left.x).toBe(-right.x);
    expect(right.scale).toBeLessThan(1);
    expect(fanPlacement(2).scale).toBeLessThan(right.scale);
  });

  it('brings a take forward, deletes with Delete, and hides the empty slot', async () => {
    const onSelect = vi.fn();
    const onDelete = vi.fn();
    render(
      <TakeFan
        frontId='take-2'
        onDelete={onDelete}
        onSelect={onSelect}
        takes={[
          { id: 'take-1', takeNumber: 1 },
          { id: 'take-2', takeNumber: 2, official: true, selected: true },
          { id: 'next', takeNumber: 3, placeholder: true },
        ]}
      />
    );
    await userEvent.click(screen.getByRole('button', { name: /^Take 1/ }));
    expect(onSelect).toHaveBeenCalledWith('take-1');
    fireEvent.keyDown(screen.getByRole('button', { name: /^Take 2, official/ }), { key: 'Delete' });
    expect(onDelete).toHaveBeenCalledWith('take-2');
    expect(screen.queryByRole('button', { name: /^Take 3/ })).toBeNull();
  });

  it('names someone else’s take by its owner and never deletes it', () => {
    const onDelete = vi.fn();
    render(
      <TakeFan
        frontId='grace-1'
        onDelete={onDelete}
        onSelect={vi.fn()}
        takes={[
          { id: 'take-1', takeNumber: 1 },
          { id: 'grace-1', takeNumber: 1, owner: 'Grace' },
        ]}
      />
    );
    const theirs = screen.getByRole('button', { name: 'Grace’s take 1' });
    fireEvent.keyDown(theirs, { key: 'Delete' });
    expect(onDelete).not.toHaveBeenCalled();
    expect(theirs.querySelector('svg')).not.toBeNull();
  });

  it('offers Undo on a deleted take, and the official toggle otherwise', async () => {
    const onUndo = vi.fn();
    const onMakeOfficial = vi.fn();
    const { rerender } = render(
      <TakeCard bars={levels} duration={6} label='v. 23 · Take 1' onMakeOfficial={onMakeOfficial} />
    );
    await userEvent.click(screen.getByRole('button', { name: /official/i }));
    expect(onMakeOfficial).toHaveBeenCalled();

    rerender(<TakeCard bars={levels} duration={6} label='v. 23 · Take 1' onUndo={onUndo} />);
    await userEvent.click(screen.getByRole('button', { name: /undo/i }));
    expect(onUndo).toHaveBeenCalled();
  });
});

describe('Avatar faces', () => {
  it('colors a face by its seed, so it holds on every screen and changes with neither name nor place', () => {
    expect(avatarFace('acct-42').face).toBe(avatarFace('acct-42').face);
    const { container } = render(
      <>
        <Avatar name='Joseph' seed='acct-42' />
        <Avatar name='Joseph S.' seed='acct-42' />
      </>
    );
    const [a, b] = container.querySelectorAll('svg');
    const face = (svg: Element) => svg.innerHTML.replace(/face-[^"#)]+/g, 'face');
    expect(face(a!)).toBe(face(b!));
  });

  it('draws the same face for the same name, and names it only when labelled', () => {
    const { container } = render(
      <>
        <Avatar label='Joseph' name='Joseph' />
        <Avatar name='Joseph' />
      </>
    );
    expect(screen.getAllByRole('img', { name: 'Joseph' })).toHaveLength(1);
    const [a, b] = container.querySelectorAll('svg');
    const face = (svg: Element) => svg.innerHTML.replace(/face-[^"#)]+/g, 'face');
    expect(face(a)).toBe(face(b));
  });

  it('rings at every size: a gap, then the ink or amber outside it', () => {
    const { container } = render(
      <>
        <Avatar name='Naomi' ring='gap' size='sm' />
        <Avatar name='Naomi' ring='selected' size={132} />
        <Avatar name='Naomi' ring='recording' size='xl' />
      </>
    );
    const [gap, selected, recording] = container.querySelectorAll('[data-slot="avatar"]');
    expect(gap).toHaveClass('ring-2', 'ring-bg-default');
    expect(selected).toHaveClass('ring-fg-primary', 'ring-offset-2', 'ring-offset-bg-default');
    expect(selected).toHaveStyle({ width: '132px' });
    expect(recording).toHaveClass('ring-accent-comment', 'ring-offset-bg-default');
  });
});

describe('Word', () => {
  it('is a span, or a button when it opens something', () => {
    render(
      <p>
        <Word variant='current'>evening</Word>
        <Word dimmed onClick={() => undefined} variant='phrase'>
          sat
        </Word>
      </p>
    );
    expect(screen.getByText('evening').tagName).toBe('SPAN');
    const phrase = screen.getByRole('button', { name: 'sat' });
    expect(phrase).toHaveAttribute('data-variant', 'note');
  });
});

describe('RangeWaveform', () => {
  it('keeps a range 3–30 seconds long and inside the take', () => {
    expect(clampRange(10, 11, 52)).toEqual({ start: 10, end: 13 });
    expect(clampRange(0, 45, 52)).toEqual({ start: 0, end: 30 });
    expect(clampRange(50, 58, 52)).toEqual({ start: 44, end: 52 });
    expect(clampRange(0, 25, 52, 20)).toEqual({ start: 0, end: 20 });
  });

  it('grows with scale, and a zoomed-in range stops at the frame', () => {
    const onRangeChange = vi.fn();
    const props = { duration: 52, levels, onRangeChange, range: { start: 0, end: 24 } };
    const { container, rerender } = render(<RangeWaveform {...props} />);
    const zone = container.querySelector<HTMLElement>('[data-slot="range-waveform"]')!;
    expect(zone.style.height).toBe('138px');
    fireEvent.keyDown(screen.getByRole('slider'), { key: 'ArrowRight', shiftKey: true });

    rerender(<RangeWaveform {...props} scale={1.5} />);
    expect(zone.style.height).toBe('186px');
    // Unmeasured, the frame is 480px: 36 seconds at 1×, 24 at 1.5×.
    fireEvent.keyDown(screen.getByRole('slider'), { key: 'ArrowRight', shiftKey: true });
    expect(onRangeChange.mock.calls.map(([r]) => r)).toEqual([
      { start: 0, end: 25 },
      { start: 0, end: 24 },
    ]);
  });

  it('stacks overlapping markers into lanes', () => {
    const lanes = markerLanes([
      { id: 'a', author: 'Naomi', start: 0, end: 10 },
      { id: 'b', author: 'Grace', start: 5, end: 12 },
      { id: 'c', author: 'Amani', start: 20, end: 25 },
    ]);
    expect([...lanes]).toEqual([
      ['a', 0],
      ['b', 1],
      ['c', 0],
    ]);
  });

  it('moves with the arrow keys and resizes with Shift', () => {
    const onRangeChange = vi.fn();
    render(
      <RangeWaveform
        duration={52}
        levels={levels}
        onRangeChange={onRangeChange}
        range={{ start: 10, end: 17 }}
      />
    );
    const slider = screen.getByRole('slider', { name: 'Range' });
    expect(slider).toHaveAttribute('aria-valuetext', '0:10 to 0:17 of 0:52');
    fireEvent.keyDown(slider, { key: 'ArrowRight' });
    fireEvent.keyDown(slider, { key: 'ArrowLeft', shiftKey: true });
    fireEvent.keyDown(slider, { key: 'End' });
    expect(onRangeChange.mock.calls.map(([r]) => r)).toEqual([
      { start: 11, end: 18 },
      { start: 10, end: 16 },
      { start: 45, end: 52 },
    ]);
  });

  it('selects comments from their markers, and locks while recording', async () => {
    const onSelectComment = vi.fn();
    const comments = [{ id: 'c1', author: 'Naomi', start: 12, end: 19 }];
    const props = {
      comments,
      duration: 52,
      levels,
      onRangeChange: vi.fn(),
      onSelectComment,
      range: { start: 1, end: 8 },
    };
    const { rerender } = render(<RangeWaveform {...props} />);
    await userEvent.click(screen.getByRole('button', { name: "Naomi's comment, 0:12 to 0:19" }));
    expect(onSelectComment).toHaveBeenCalledWith('c1');

    rerender(<RangeWaveform {...props} mode='recording' />);
    expect(screen.getByRole('button', { name: "Naomi's comment, 0:12 to 0:19" })).toBeDisabled();
    fireEvent.keyDown(screen.getByRole('slider'), { key: 'ArrowRight' });
    expect(props.onRangeChange).not.toHaveBeenCalled();
  });
});

describe('NoteCard compact', () => {
  it('shows play only once it is open', async () => {
    const onSelect = vi.fn();
    const onPlay = vi.fn();
    const label = "Naomi's comment, 0:12 to 0:19";
    const { rerender } = render(
      <NoteCard label={label} levels={levels} onPlay={onPlay} onSelect={onSelect} size='compact' />
    );
    expect(screen.queryByRole('button', { name: /play/i })).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: label }));
    expect(onSelect).toHaveBeenCalled();

    rerender(
      <NoteCard
        label={label}
        levels={levels}
        onPlay={onPlay}
        onSelect={onSelect}
        selected
        size='compact'
      />
    );
    expect(screen.getByRole('button', { name: label })).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(screen.getByRole('button', { name: /play/i }));
    expect(onPlay).toHaveBeenCalled();
  });
});

describe('Written comments', () => {
  it('shows a written note’s words in place of bars, with nothing to play', () => {
    render(
      <NoteCard
        label='Naomi’s comment, 0:14 to 0:21'
        onPlay={() => undefined}
        onSelect={() => undefined}
        selected
        size='compact'
        text='Match how we said it in 3:28.'
      />
    );
    expect(screen.getByText('Match how we said it in 3:28.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /play/i })).not.toBeInTheDocument();
  });

  it('saves only once something is written', async () => {
    const onSave = vi.fn();
    const { rerender } = render(
      <NoteCardWriting
        onSave={onSave}
        onValueChange={() => undefined}
        rangeLabel='0:36 – 0:46'
        value=''
      />
    );
    expect(screen.getByRole('textbox', { name: 'Write a comment on 0:36 – 0:46' })).toHaveFocus();
    expect(screen.getByRole('button', { name: 'Save the comment' })).toBeDisabled();
    rerender(
      <NoteCardWriting
        onSave={onSave}
        onValueChange={() => undefined}
        rangeLabel='0:36 – 0:46'
        value='Slow down here.'
      />
    );
    await userEvent.click(screen.getByRole('button', { name: 'Save the comment' }));
    expect(onSave).toHaveBeenCalledTimes(1);
  });
});

describe('AttentionCard', () => {
  it('is one button named by everything on it but the faces', async () => {
    const onClick = vi.fn();
    render(
      <AttentionCard
        actionLabel='Make changes'
        eyebrow='Changes requested'
        faces={['Ravi']}
        onClick={onClick}
        title='Ravi left 3 notes on your Mark 14'
      />
    );
    const card = screen.getByRole('button', {
      name: 'Changes requested. Ravi left 3 notes on your Mark 14. Make changes.',
    });
    // The action label is read, not shown: the whole card is the action.
    expect(card).not.toHaveTextContent('Make changes');
    await userEvent.click(card);
    expect(onClick).toHaveBeenCalled();
  });

  it('opens a piece of work when it has media, with no dot and its action read', () => {
    render(
      <AttentionCard
        actionLabel='Start recording'
        eyebrow='Draft · Gospels Phase 1'
        media={<span data-testid='cover' />}
        title='One of you will betray me'
      />
    );
    const card = screen.getByRole('button', {
      name: 'Draft · Gospels Phase 1. One of you will betray me. Start recording.',
    });
    expect(card.querySelector('[data-slot=attention-card-media]')).toContainElement(
      screen.getByTestId('cover')
    );
    expect(card.querySelector('.rounded-full.bg-accent-primary')).toBeNull();
    expect(card).not.toHaveAttribute('data-phase');
  });

  it('becomes its stage’s banner, with its icon for the dot', () => {
    render(
      <AttentionCard
        eyebrow='Ready to send'
        icon={<svg data-testid='chat' />}
        stage='peer_check'
        title='Send Mark 14 to your peers'
      />
    );
    const card = screen.getByRole('button', {
      name: 'Ready to send. Send Mark 14 to your peers.',
    });
    expect(card).not.toHaveTextContent('Send to Peer Check');
    expect(card).toHaveAttribute('data-phase', 'draft');
    expect(card).toHaveClass('bg-phase-tint');
    expect(screen.getByTestId('chat')).toBeInTheDocument();
    expect(card.querySelector('[data-slot="stage-ring"]')).toBeNull();
  });
});
