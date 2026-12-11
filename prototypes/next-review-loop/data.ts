import type { Stage } from '@/registry/web/lib/workflow';

export const project = {
  name: 'Living Water Initiative',
  language: 'Spanish',
  milestone: 'Gospels Phase 1',
};

export const joseph = { name: 'Joseph', initials: 'JS', chapters: 3 };
export const ravi = { name: 'Ravi', initials: 'RK', chapters: 2 };

export const initials: Record<string, string> = {
  Joseph: 'JS',
  Ravi: 'RK',
  Naomi: 'NO',
  Grace: 'GA',
};

/** Turn order around the phone. Joseph, the translator, hears the comments last. */
export const reviewRounds = {
  ravi: ['Ravi'],
  group: ['Ravi', 'Naomi', 'Grace'],
} as const;

/** Home's books. Art is seeded as the app seeds it: `${book}:book`, grouped by book. */
export const books = [
  {
    name: 'Mark',
    milestone: project.milestone,
    counts: '3 yours · 2 with others · 11 open',
    recorded: 0.42,
    linked: true,
  },
  {
    name: 'Ruth',
    milestone: 'Old Testament stories',
    counts: '2 yours · 2 open',
    recorded: 0.62,
    linked: false,
  },
  {
    name: 'Jonah',
    milestone: 'Old Testament stories',
    counts: '4 peer checked',
    recorded: 1,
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
  /** Seconds into the take, at an even pace (Q34). */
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
