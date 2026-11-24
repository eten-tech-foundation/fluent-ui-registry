import { lastSupper as review } from '@/app/examples/passage/_components/data';
import {
  forDrafterCount,
  initialState,
  reduce,
  type ReviewAction,
  type ReviewState,
} from '@/app/examples/passage/_components/review-state';

const run = (...actions: ReviewAction[]) =>
  actions.reduce<ReviewState>(
    (state, action) => reduce(review, state, action),
    initialState(review)
  );

const tick = (seconds: number): ReviewAction => ({ type: 'tick', seconds, level: 0.5 });

describe('passage review example', () => {
  it('plays a note in context, then the note, and marks it heard', () => {
    const note = review.notes[0]!;
    let state = run({ type: 'play-note', id: note.id });
    expect(state.phase).toBe('context');
    expect(state.position).toBe(Math.max(0, note.start - 2));
    state = reduce(review, state, tick(note.end - state.position));
    expect(state.phase).toBe('note');
    state = reduce(review, state, tick(note.duration));
    expect(state.phase).toBe('idle');
    expect(state.states[note.id]).toBe('heard');
  });

  it('selects the note under the playhead while the take plays', () => {
    const note = review.notes[0]!;
    const state = run({ type: 'toggle-take' }, tick(note.start + 0.1));
    expect(state.selected).toBe(note.id);
    expect(state.phase).toBe('take');
  });

  it('records a reply and marks the note replied', () => {
    const state = run({ type: 'reply', id: 'c1' }, tick(1), tick(1), { type: 'reply', id: 'c1' });
    expect(state.phase).toBe('idle');
    expect(state.states.c1).toBe('replied');
    expect(state.replies.c1?.[0]?.duration).toBeCloseTo(2);
  });

  it('moves to the next open note after resolving, and toggles back', () => {
    let state = run({ type: 'select', id: 'c1' }, { type: 'resolve', id: 'c1' });
    expect(state.states.c1).toBe('resolved');
    expect(state.selected).toBe('c2');
    state = reduce(review, state, { type: 'resolve', id: 'c1' });
    expect(state.states.c1).toBe('heard');
  });

  it('sends notes marked for the drafter, and undoes it', () => {
    let state = run({ type: 'for-drafter', id: 'c1' }, { type: 'for-drafter', id: 'c3' });
    expect(forDrafterCount(state)).toBe(2);
    state = reduce(review, state, { type: 'send' });
    expect(state.sent).toBe(2);
    expect(state.states.c1).toBe('sent');
    state = reduce(review, state, { type: 'undo-send' });
    expect(state.states.c3).toBe('for-drafter');
  });

  it('filters to one reviewer and drops a selection outside it', () => {
    const state = run({ type: 'select', id: 'c1' }, { type: 'filter', reviewer: 'Julián' });
    expect(state.filter).toBe('Julián');
    expect(state.selected).toBeNull();
  });
});
