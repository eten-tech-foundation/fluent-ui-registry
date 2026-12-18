import type { Stage } from '@/registry/web/lib/workflow';

export const project = {
  name: 'Living Water Initiative',
  language: 'Spanish',
  milestone: 'Gospels Phase 1',
};

/** People show as their account faces, drawn from the name here; the app seeds them by account ID. */
export const joseph = { name: 'Joseph', chapters: 3 };
export const ravi = { name: 'Ravi', chapters: 2 };

/**
 * Home's books. Art is seeded as the app seeds it: `${book}:book`, grouped by book. `yours` is how
 * many of its chapters are each person's to do, drafting or checking.
 */
export const books = [
  {
    name: 'Mark',
    milestone: project.milestone,
    yours: { Joseph: 3, Ravi: 1 } as Record<string, number>,
    recorded: 0.42,
    chapters: 16,
    linked: true,
  },
  {
    name: 'Ruth',
    milestone: 'Old Testament stories',
    yours: { Joseph: 2 } as Record<string, number>,
    recorded: 0.62,
    chapters: 4,
    linked: false,
  },
  {
    name: 'Jonah',
    milestone: 'Old Testament stories',
    yours: {} as Record<string, number>,
    recorded: 1,
    chapters: 4,
    peerChecked: true,
    linked: false,
  },
];

export interface Passage {
  reference: string;
  heading: string;
  title: string;
  /** The passage the prototype opens: the last one Joseph records. */
  current?: boolean;
}

export const chapter = { name: 'Mark 14', book: 'Mark', number: 14 };

/** The verse range a cover sets large, like "17–21". */
export const versesOf = (passage: Passage) => passage.heading.split(':')[1] ?? passage.heading;

/** How many verses a passage holds, from its range: "14:17–21" holds 5. */
export const verseCount = (passage: Passage) => {
  const [from, to] = versesOf(passage).split('–').map(Number);
  return to && from ? to - from + 1 : 1;
};

export const passages: Passage[] = [
  { reference: 'Mark 14:1–11', heading: '14:1–11', title: 'The anointing at Bethany' },
  { reference: 'Mark 14:12–16', heading: '14:12–16', title: 'Preparing the Passover' },
  {
    reference: 'Mark 14:17–21',
    heading: '14:17–21',
    title: 'One of you will betray me',
    current: true,
  },
  { reference: 'Mark 14:22–26', heading: '14:22–26', title: 'The Lord’s Supper' },
  { reference: 'Mark 14:27–31', heading: '14:27–31', title: 'Peter’s denial foretold' },
  { reference: 'Mark 14:32–42', heading: '14:32–42', title: 'Gethsemane' },
];

export const stageLabels: Record<Stage, string> = {
  'not-started': 'Not started',
  drafting: 'Draft',
  peer: 'Peer Check',
  community: 'Community Review',
  linguist: 'Linguist Check',
  theological: 'Theological Check',
  consultant: 'Consultant Check',
  complete: 'Complete',
};

/** One thing on Home that needs Joseph, as an attention card. */
export interface HomeCard {
  id: string;
  kind: 'send' | 'peer' | 'comments';
  stage: 'peer_check' | 'community_review';
  eyebrow: string;
  title: string;
  faces?: string[];
  /**
   * A chapter someone else sent Joseph to check or hear. It stays under Next up's Checking and
   * observing as a whole-chapter tile; the card only says it arrived.
   */
  check?: { book: string; number: number; verses: number };
  /** Why the card waits in the backlog, if it does. It's flagged, and gone with flags off. */
  backlog?: string;
}

/** Things needing Joseph, in the order they arrived. `cardsFor` picks how many and orders them. */
export const homeCards: HomeCard[] = [
  {
    id: 'peer-mark-15',
    kind: 'peer',
    stage: 'peer_check',
    eyebrow: stageLabels.peer,
    title: 'Review Grace’s Mark 15',
    faces: ['Grace'],
    check: { book: 'Mark', number: 15, verses: 47 },
  },
  {
    id: 'comments-mark-13',
    kind: 'comments',
    stage: 'community_review',
    eyebrow: stageLabels.community,
    title: 'Hear Ravi’s 3 comments on Mark 13',
    faces: ['Ravi'],
    check: { book: 'Mark', number: 13, verses: 37 },
  },
  {
    id: 'send-mark-14',
    kind: 'send',
    stage: 'peer_check',
    eyebrow: 'Mark 14 is recorded',
    title: `Send Mark 14 to ${stageLabels.peer}`,
  },
  {
    id: 'send-ruth-2',
    kind: 'send',
    stage: 'peer_check',
    eyebrow: 'Ruth 2 is recorded',
    title: `Send Ruth 2 to ${stageLabels.peer}`,
  },
  {
    id: 'peer-mark-16',
    kind: 'peer',
    stage: 'peer_check',
    eyebrow: stageLabels.peer,
    title: 'Review Naomi’s Mark 16',
    faces: ['Naomi'],
    check: { book: 'Mark', number: 16, verses: 20 },
  },
  {
    id: 'send-ruth-3',
    kind: 'send',
    stage: 'peer_check',
    eyebrow: 'Ruth 3 is recorded',
    title: `Send Ruth 3 to ${stageLabels.peer}`,
  },
];

const rank: Record<HomeCard['kind'], number> = { peer: 0, comments: 1, send: 2 };

/**
 * The first `count` things to arrive, in the order Home draws them: what someone else is waiting on
 * first (peer checks, then comments to hear), then Joseph's own chapters to send, and within each,
 * oldest first. Without `backlog`, backlog cards aren't among them.
 */
export function cardsFor(count: number, backlog = true): HomeCard[] {
  return homeCards
    .filter(card => backlog || !card.backlog)
    .slice(0, count)
    .sort((a, b) => rank[a.kind] - rank[b.kind]);
}

/**
 * Chapters to check or hear among the first `count` things to arrive, for Checking and observing:
 * peer checks, then Community Review, oldest first. Unlike the cards, none wait past four.
 */
export function checksFor(count: number, backlog = true): HomeCard[] {
  return homeCards
    .filter(card => card.check && (backlog || !card.backlog))
    .filter(card => homeCards.indexOf(card) < count)
    .sort((a, b) => rank[a.kind] - rank[b.kind]);
}

/** For the `count` knob: how many things need Joseph at once. */
export const cardCounts = [
  { value: '1', label: 'One thing' },
  { value: '2', label: 'Two things' },
  { value: '4', label: 'Four things' },
  { value: '6', label: 'Six things, four shown' },
] as const;

/** Mark 14:17–21, World English Bible. */
export const verses = [
  { number: 17, text: 'When it was evening he came with the twelve.' },
  {
    number: 18,
    text: 'As they sat and were eating, Jesus said, “Most certainly I tell you, one of you will betray me—he who eats with me.”',
  },
  {
    number: 19,
    text: 'They began to be sorrowful, and to ask him one by one, “Surely not I?” And another said, “Surely not I?”',
  },
  {
    number: 20,
    text: 'He answered them, “It is one of the twelve, he who dips with me in the dish.',
  },
  {
    number: 21,
    text: 'For the Son of Man goes, even as it is written about him, but woe to that man by whom the Son of Man is betrayed! It would be better for that man if he had not been born.”',
  },
];

export const SECONDS_PER_WORD = 1.75;

export interface ScriptWord {
  text: string;
  /** Seconds into the take, at an even pace. Only the waveform and range use it; the text isn't timed. */
  at: number;
  /** The verse it's in. */
  number: number;
  /** The verse number itself, not a word. */
  verse?: boolean;
}

export const script: ScriptWord[] = (() => {
  let at = 0;
  return verses.flatMap(({ number, text }) => [
    { text: String(number), at, number, verse: true },
    ...text.split(' ').map(word => {
      const timed = { text: word, at, number };
      at += SECONDS_PER_WORD;
      return timed;
    }),
  ]);
})();

export const TAKE_SECONDS = Math.ceil(script[script.length - 1]!.at + 2);

/** Syllable bursts with pauses between phrases, like Fluent Mobile's gallery recordings. */
export function speech(count: number, seed = 0): number[] {
  return Array.from({ length: count }, (_, i) => {
    const t = (i + seed * 37) * 0.37;
    if (Math.sin(t * 0.9) < -0.6) return 0.04;
    return Math.min(1, Math.abs(Math.sin(t * 7.3)) * (0.35 + 0.65 * Math.abs(Math.sin(t * 1.7))));
  });
}

/** The recorder samples a level every 100ms. */
export const LEVELS_PER_SECOND = 10;

/** Squeezes levels into `count` bars, keeping each stretch's loudest. */
export function fit(levels: readonly number[], count: number): number[] {
  if (levels.length <= count) return [...levels];
  return Array.from({ length: count }, (_, i) =>
    Math.max(
      ...levels.slice(
        Math.floor((i * levels.length) / count),
        Math.floor(((i + 1) * levels.length) / count)
      )
    )
  );
}

/** Joseph's takes on the passage before this session: take 1 stopped partway. */
export const earlierTakes = [
  { id: 'take-1', number: 1, levels: speech(40 * LEVELS_PER_SECOND, 1) },
  { id: 'take-2', number: 2, levels: speech(TAKE_SECONDS * LEVELS_PER_SECOND, 2) },
];

/** A take as take mode shows it: whose it is, and its levels. */
export interface OwnedTake {
  id: string;
  number: number;
  owner: string;
  levels: number[];
}

/**
 * Grace recorded the passage on Joseph's phone, on her own account, twice. Only the take she
 * selected counts beyond her own fan (selection is per person), so his fan shows that one.
 */
export const graceTakes: OwnedTake[] = [
  { id: 'grace-1', number: 1, owner: 'Grace', levels: speech(52 * LEVELS_PER_SECOND, 5) },
  { id: 'grace-2', number: 2, owner: 'Grace', levels: speech(TAKE_SECONDS * LEVELS_PER_SECOND, 6) },
];
/** Grace's selected take: the one tile her account gets on Joseph's fan. */
export const graceSelected = graceTakes[1]!;

/** Joseph's takes, owned, for take mode. Take 2 is the official take Review comments on. */
export const josephTakes: OwnedTake[] = earlierTakes.map(t => ({ ...t, owner: 'Joseph' }));
export const OFFICIAL_TAKE = 'take-2';

/** A saved comment on the official take: a voice note's levels, or what was written. */
export interface SavedComment {
  id: string;
  author: string;
  start: number;
  end: number;
  levels?: number[];
  text?: string;
  /** The verses the commenter picked, if any; none means the whole pericope. */
  verses?: number[];
}

/** Ravi's comments as they reach Joseph, however many he left (two if the story skipped Review). */
export function raviComments(count: number): SavedComment[] {
  const spots: Omit<SavedComment, 'id' | 'author'>[] = [
    { start: 7, end: 16, levels: speech(28, 3) },
    {
      start: 26,
      end: 33,
      text: '“Betray” comes out rushed. Slow down on “one of you will betray me.”',
    },
    { start: 47, end: 56, levels: speech(34, 4) },
    { start: 70, end: 79, levels: speech(30, 8) },
    { start: 95, end: 104, levels: speech(26, 12) },
  ];
  return spots
    .slice(0, Math.max(1, Math.min(count, spots.length)))
    .map((c, i) => ({ ...c, id: `ravi-${i + 1}`, author: 'Ravi' }));
}

/** Naomi, a community reviewer, commented from her own phone. Her comments sync like takes. */
export const naomiComments: SavedComment[] = [
  {
    id: 'naomi-1',
    author: 'Naomi',
    start: 14,
    end: 21,
    text: '“Most certainly” should match how we said it in 3:28.',
  },
  { id: 'naomi-2', author: 'Naomi', start: 58, end: 66, levels: speech(32, 7) },
];
