import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { AttentionCard } from '@/registry/web/ui/attention-card';
import { CommentPill } from '@/registry/web/ui/comment-pill';
import { HardwarePanel } from '@/registry/web/ui/hardware-panel';
import { Key, KeyDeck } from '@/registry/web/ui/key';
import { HOLD_TO_PASS_MS, PassButton } from '@/registry/web/ui/pass-button';
import { clampRange, markerLanes, RangeWaveform } from '@/registry/web/ui/range-waveform';
import { beamFace, ReviewerAvatar, ReviewerTurnOrder } from '@/registry/web/ui/reviewer-avatar';
import { ProgressRing, RoundButton } from '@/registry/web/ui/round-button';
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

describe('RoundButton', () => {
  it('only announces selected when asked to', () => {
    render(
      <>
        <RoundButton label='Show the text' selected variant='flat'>
          T
        </RoundButton>
        <RoundButton announceSelected={false} label='Play the range' selected variant='flat'>
          ▶
        </RoundButton>
      </>
    );
    expect(screen.getByRole('button', { name: 'Show the text' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(screen.getByRole('button', { name: 'Play the range' })).not.toHaveAttribute(
      'aria-pressed'
    );
  });

  it('reads the progress ring out as a percent', () => {
    render(
      <ProgressRing label='Comment played' value={0.25}>
        <span />
      </ProgressRing>
    );
    expect(screen.getByRole('progressbar', { name: 'Comment played' })).toHaveAttribute(
      'aria-valuenow',
      '25'
    );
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

describe('ReviewerAvatar', () => {
  it('colors faces by turn: green, then pink, purple, and yellow', () => {
    expect(
      ['Naomi', 'Joseph', 'Grace', 'Amani'].map((name, turn) => beamFace(name, turn).face)
    ).toEqual([
      'var(--sys-cat-green)',
      'var(--sys-cat-pink)',
      'var(--sys-cat-purple)',
      'var(--sys-cat-yellow)',
    ]);
  });

  it('draws the same face for the same name, and names it only when labelled', () => {
    const { container } = render(
      <ReviewerTurnOrder.Provider value={['Naomi', 'Joseph']}>
        <ReviewerAvatar label='Joseph' name='Joseph' />
        <ReviewerAvatar name='Joseph' />
      </ReviewerTurnOrder.Provider>
    );
    expect(screen.getAllByRole('img', { name: 'Joseph' })).toHaveLength(1);
    const [a, b] = container.querySelectorAll('svg');
    const face = (svg: Element) => svg.innerHTML.replace(/face-[^"#)]+/g, 'face');
    expect(face(a)).toBe(face(b));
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

describe('CommentPill', () => {
  it('shows play only once it is open', async () => {
    const onSelect = vi.fn();
    const onPlay = vi.fn();
    const label = "Naomi's comment, 0:12 to 0:19";
    const { rerender } = render(
      <CommentPill label={label} levels={levels} onPlay={onPlay} onSelect={onSelect} />
    );
    expect(screen.queryByRole('button', { name: /play/i })).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: label }));
    expect(onSelect).toHaveBeenCalled();

    rerender(
      <CommentPill label={label} levels={levels} onPlay={onPlay} onSelect={onSelect} selected />
    );
    expect(screen.getByRole('button', { name: label })).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(screen.getByRole('button', { name: /play/i }));
    expect(onPlay).toHaveBeenCalled();
  });
});

describe('PassButton', () => {
  afterEach(() => vi.useRealTimers());

  it('passes after a full hold, not a short one', () => {
    vi.useFakeTimers();
    const onPass = vi.fn();
    render(<PassButton nextReviewer='Grace' onPass={onPass} />);
    const button = screen.getByRole('button', { name: 'Pass to Grace' });
    expect(button).toHaveAccessibleDescription('Hold to pass');

    fireEvent.pointerDown(button);
    act(() => vi.advanceTimersByTime(HOLD_TO_PASS_MS / 2));
    fireEvent.pointerUp(button);
    act(() => vi.advanceTimersByTime(HOLD_TO_PASS_MS));
    expect(onPass).not.toHaveBeenCalled();

    fireEvent.keyDown(button, { key: ' ' });
    act(() => vi.advanceTimersByTime(HOLD_TO_PASS_MS));
    expect(onPass).toHaveBeenCalledTimes(1);
  });

  it('passes straight away for a screen reader’s activate', () => {
    const onPass = vi.fn();
    render(<PassButton nextReviewer='Grace' onPass={onPass} />);
    fireEvent.click(screen.getByRole('button'), { detail: 0 });
    expect(onPass).toHaveBeenCalledTimes(1);
  });
});

describe('AttentionCard', () => {
  it('is one button named by everything on it but the faces', async () => {
    const onClick = vi.fn();
    render(
      <AttentionCard
        actionLabel='Make changes'
        eyebrow='Changes requested'
        faces={['RK']}
        onClick={onClick}
        title='Ravi left 3 notes on your Mark 14'
      />
    );
    const card = screen.getByRole('button', {
      name: 'Changes requested. Ravi left 3 notes on your Mark 14. Make changes.',
    });
    await userEvent.click(card);
    expect(onClick).toHaveBeenCalled();
  });
});
