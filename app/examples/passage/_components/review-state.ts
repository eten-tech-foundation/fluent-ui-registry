import { bars, type Note, type NoteState, type Reply, type Review } from './data';

/**
 * What's playing: the whole take, a note's stretch of the take before the note, the reviewer's
 * recording, or the facilitator recording a reply.
 */
export type Phase = 'idle' | 'take' | 'context' | 'note' | 'recording';

export interface ReviewState {
  selected: string | null;
  phase: Phase;
  /** Where the take is, in seconds. */
  position: number;
  /** How far into the reviewer's recording. */
  noteTime: number;
  recordTime: number;
  recordBars: number[];
  states: Record<string, NoteState>;
  replies: Record<string, Reply[]>;
  /** Show only this reviewer's notes. */
  filter: string | null;
  /** How many notes the last send went out with, or 0. */
  sent: number;
}

export type ReviewAction =
  | { type: 'tick'; seconds: number; level: number }
  | { type: 'select'; id: string }
  | { type: 'deselect' }
  | { type: 'step'; by: 1 | -1 }
  | { type: 'toggle-take' }
  | { type: 'seek'; at: number }
  | { type: 'play-note'; id: string }
  | { type: 'reply'; id: string }
  | { type: 'resolve'; id: string }
  | { type: 'for-drafter'; id: string }
  | { type: 'send' }
  | { type: 'undo-send' }
  | { type: 'filter'; reviewer: string };

/** Notes start playing this many seconds before their stretch, so it's heard in context. */
export const LEAD_IN = 2;

const RECORD_BAR = 0.15;

export const isClosed = (state: NoteState | undefined) => state === 'resolved' || state === 'sent';
const isActionable = (state: NoteState | undefined) =>
  state === 'new' || state === 'heard' || state === 'replied';

export function initialState(review: Review): ReviewState {
  return {
    selected: null,
    phase: 'idle',
    position: 0,
    noteTime: 0,
    recordTime: 0,
    recordBars: [],
    states: { ...review.states },
    replies: { ...review.replies },
    filter: null,
    sent: 0,
  };
}

export function visibleNotes(review: Review, filter: string | null): Note[] {
  return review.notes.filter(note => !filter || note.reviewer === filter);
}

export function noteById(review: Review, id: string | null): Note | undefined {
  return review.notes.find(note => note.id === id);
}

export function forDrafterCount(state: ReviewState): number {
  return Object.values(state.states).filter(value => value === 'for-drafter').length;
}

/** Where the text should follow: the take while it plays, or the end of the note being heard. */
export function cursorOf(review: Review, state: ReviewState): number {
  const note = noteById(review, state.selected);
  return state.phase === 'note' && note ? note.end : state.position;
}

function tick(review: Review, state: ReviewState, seconds: number, level: number): ReviewState {
  const note = noteById(review, state.selected);
  switch (state.phase) {
    case 'take': {
      const position = state.position + seconds;
      if (position >= review.duration) return { ...state, phase: 'idle', position: 0 };
      const hit = visibleNotes(review, state.filter).find(
        candidate =>
          !isClosed(state.states[candidate.id]) &&
          position >= candidate.start &&
          position <= candidate.end
      );
      return { ...state, position, selected: hit ? hit.id : state.selected };
    }
    case 'context': {
      if (!note) return { ...state, phase: 'idle' };
      const position = state.position + seconds;
      if (position >= note.end) return { ...state, phase: 'note', position: note.end, noteTime: 0 };
      return { ...state, position };
    }
    case 'note': {
      if (!note) return { ...state, phase: 'idle' };
      const noteTime = state.noteTime + seconds;
      if (noteTime < note.duration) return { ...state, noteTime };
      const states = { ...state.states };
      if (states[note.id] === 'new') states[note.id] = 'heard';
      return { ...state, phase: 'idle', noteTime: 0, states };
    }
    case 'recording': {
      const recordTime = state.recordTime + seconds;
      const due = Math.floor(recordTime / RECORD_BAR) > state.recordBars.length;
      return {
        ...state,
        recordTime,
        recordBars: due ? [...state.recordBars, 0.25 + 0.75 * level] : state.recordBars,
      };
    }
    default:
      return state;
  }
}

/** After a note is handled, the card moves on to the next one that still needs something. */
function nextActionable(review: Review, state: ReviewState, from: string): string {
  const order = review.notes.map(note => note.id);
  const start = order.indexOf(from);
  for (let k = 1; k < order.length; k++) {
    const id = order[(start + k) % order.length] ?? from;
    const note = noteById(review, id);
    if (isActionable(state.states[id]) && (!state.filter || note?.reviewer === state.filter))
      return id;
  }
  return from;
}

function decide(
  review: Review,
  state: ReviewState,
  id: string,
  to: 'resolved' | 'for-drafter'
): ReviewState {
  const states = { ...state.states };
  const back: NoteState = (state.replies[id] ?? []).length > 0 ? 'replied' : 'heard';
  states[id] = states[id] === to ? back : to;
  const next = { ...state, states, phase: 'idle' as const, noteTime: 0, sent: 0 };
  return states[id] === to ? { ...next, selected: nextActionable(review, next, id) } : next;
}

export function reduce(review: Review, state: ReviewState, action: ReviewAction): ReviewState {
  const recording = state.phase === 'recording';
  switch (action.type) {
    case 'tick':
      return tick(review, state, action.seconds, action.level);
    case 'select':
      if (recording || (state.selected === action.id && state.phase !== 'take')) return state;
      return { ...state, selected: action.id, phase: 'idle', noteTime: 0 };
    case 'deselect':
      if (recording) return state;
      return {
        ...state,
        selected: null,
        phase: state.phase === 'take' ? 'take' : 'idle',
        noteTime: 0,
      };
    case 'step': {
      const list = visibleNotes(review, state.filter);
      if (recording || list.length === 0) return state;
      const at = list.findIndex(note => note.id === state.selected);
      const index =
        at < 0
          ? action.by > 0
            ? 0
            : list.length - 1
          : (at + action.by + list.length) % list.length;
      return { ...state, selected: list[index]?.id ?? null, phase: 'idle', noteTime: 0 };
    }
    case 'toggle-take':
      if (recording) return state;
      if (state.phase !== 'idle') return { ...state, phase: 'idle', noteTime: 0 };
      return {
        ...state,
        phase: 'take',
        noteTime: 0,
        position: state.position >= review.duration - 0.2 ? 0 : state.position,
      };
    case 'seek':
      if (recording) return state;
      return {
        ...state,
        position: Math.min(review.duration, Math.max(0, action.at)),
        phase: state.phase === 'take' ? 'take' : 'idle',
        noteTime: 0,
      };
    case 'play-note': {
      const note = noteById(review, action.id);
      if (recording || !note) return state;
      if (state.selected === action.id && (state.phase === 'context' || state.phase === 'note'))
        return { ...state, phase: 'idle', noteTime: 0 };
      return {
        ...state,
        selected: action.id,
        phase: 'context',
        position: Math.max(0, note.start - LEAD_IN),
        noteTime: 0,
      };
    }
    case 'reply': {
      if (!recording)
        return { ...state, selected: action.id, phase: 'recording', recordTime: 0, recordBars: [] };
      const reply: Reply = {
        duration: Math.max(1, state.recordTime),
        bars: state.recordBars.length > 3 ? state.recordBars : bars(7, 20),
      };
      const states = { ...state.states };
      if (isActionable(states[action.id])) states[action.id] = 'replied';
      return {
        ...state,
        phase: 'idle',
        states,
        replies: { ...state.replies, [action.id]: [...(state.replies[action.id] ?? []), reply] },
        recordTime: 0,
        recordBars: [],
      };
    }
    case 'resolve':
      return recording ? state : decide(review, state, action.id, 'resolved');
    case 'for-drafter':
      return recording ? state : decide(review, state, action.id, 'for-drafter');
    case 'send': {
      const count = forDrafterCount(state);
      if (count === 0) return state;
      const states = Object.fromEntries(
        Object.entries(state.states).map(([id, value]) => [
          id,
          value === 'for-drafter' ? 'sent' : value,
        ])
      ) as Record<string, NoteState>;
      return { ...state, states, sent: count, phase: 'idle', noteTime: 0 };
    }
    case 'undo-send': {
      const states = Object.fromEntries(
        Object.entries(state.states).map(([id, value]) => [
          id,
          value === 'sent' ? 'for-drafter' : value,
        ])
      ) as Record<string, NoteState>;
      return { ...state, states, sent: 0 };
    }
    case 'filter': {
      const filter = state.filter === action.reviewer ? null : action.reviewer;
      const note = noteById(review, state.selected);
      const keep = !filter || note?.reviewer === filter;
      return { ...state, filter, selected: keep ? state.selected : null };
    }
  }
}
