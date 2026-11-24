import type { CategoryColor } from '@/registry/web/lib/category-colors';
import type { Status } from '@/registry/web/lib/workflow';

export interface PassageSummary {
  reference: string;
  title: string;
  status: Status;
  /** Who drafted it and where it is, under the title. */
  detail: string;
}

/** Mark 14, the chapter the example opens in. */
export const passages: PassageSummary[] = [
  {
    reference: '14:1–2',
    title: 'The Plot to Kill Jesus',
    status: 'community_review',
    detail: 'Audio draft 2 · Ana R.',
  },
  {
    reference: '14:3–9',
    title: 'Jesus Anointed at Bethany',
    status: 'peer_check',
    detail: 'Audio draft 1 · Luis M.',
  },
  {
    reference: '14:10–11',
    title: 'Judas Agrees to Betray Jesus',
    status: 'peer_check',
    detail: 'Audio draft 1 · Ana R.',
  },
  {
    reference: '14:12–16',
    title: 'Preparing the Passover',
    status: 'linguist_check',
    detail: 'Audio draft 2 · Luis M.',
  },
  {
    reference: '14:17–21',
    title: 'Jesus Foretells His Betrayal',
    status: 'community_review',
    detail: 'Audio draft 2 · Luis M.',
  },
  {
    reference: '14:22–25',
    title: 'The Last Supper',
    status: 'community_review',
    detail: 'Audio draft 2 · Ana R.',
  },
  {
    reference: '14:26–31',
    title: 'Jesus Predicts Peter’s Denial',
    status: 'peer_check',
    detail: 'Audio draft 1 · Ana R.',
  },
  {
    reference: '14:32–42',
    title: 'Jesus Prays at Gethsemane',
    status: 'draft',
    detail: 'Drafting · Luis M.',
  },
  {
    reference: '14:43–52',
    title: 'The Betrayal of Jesus',
    status: 'draft',
    detail: 'Drafting · Ana R.',
  },
  {
    reference: '14:53–65',
    title: 'Jesus before the Sanhedrin',
    status: 'not_started',
    detail: 'Not started',
  },
  {
    reference: '14:66–72',
    title: 'Peter Denies Jesus',
    status: 'not_started',
    detail: 'Not started',
  },
];

/** What a passage without notes to review says, by where it is in the workflow. */
export function waitingCopy(status: Status): { title: string; detail: string } {
  if (status === 'not_started' || status === 'draft')
    return {
      title: 'Drafting in progress',
      detail: 'Community notes appear here once a draft goes out for community review.',
    };
  if (status === 'peer_check')
    return {
      title: 'No community notes yet',
      detail:
        'This passage is in peer check. Community notes appear here once it goes out for community review.',
    };
  if (status === 'community_review')
    return {
      title: 'Community notes haven’t come back yet',
      detail: 'The draft is out for community review. Notes appear here as reviewers return them.',
    };
  return {
    title: 'All community notes resolved',
    detail: 'Notes from the community review were resolved before this passage moved on.',
  };
}

/** Seeded loudness, so the example's waveforms look the same on every load. */
export function bars(seed: number, count: number, quiet: readonly number[] = []): number[] {
  let state = (seed * 7919 + 13) % 2147483647;
  const next = () => (state = (state * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: count }, (_, i) => {
    const envelope = Math.pow(Math.sin((Math.PI * (i + 0.5)) / count), 0.45);
    const pause = quiet.some(at => Math.abs(i - at) < 1.5) ? 0.25 : 1;
    return Math.max(0.12, Math.min(1, (0.3 + 0.7 * next()) * envelope * pause));
  });
}

export type NoteState = 'new' | 'heard' | 'replied' | 'resolved' | 'for-drafter' | 'sent';

export interface Reviewer {
  name: string;
  initials: string;
  color: CategoryColor;
}

export interface Note {
  id: string;
  reviewer: string;
  verse: number;
  /** The stretch of the take the note is about, in seconds. */
  start: number;
  end: number;
  /** The reviewer's recording. */
  duration: number;
  bars: number[];
  /** What they said, in Spanish. */
  transcript: string;
  /** The same, in English, for the team. */
  translation: string;
}

export interface Reply {
  duration: number;
  bars: number[];
}

/** A run of the translation, and the notes about it. */
export type Segment = readonly [text: string, notes?: readonly string[]];

export interface ReviewVerse {
  number: number;
  start: number;
  end: number;
  source: string;
  backTranslation: string;
  segments: readonly Segment[];
}

export interface Review {
  reference: string;
  drafter: { name: string; short: string };
  language: string;
  draft: string;
  duration: number;
  take: number[];
  verses: ReviewVerse[];
  reviewers: Reviewer[];
  notes: Note[];
  states: Record<string, NoteState>;
  replies: Record<string, Reply[]>;
}

const TAKE_RATE = 4;

export const lastSupper: Review = {
  reference: '14:22–25',
  drafter: { name: 'Ana R.', short: 'Ana' },
  language: 'Spanish',
  draft: 'Audio draft 2',
  duration: 33,
  take: bars(7, 33 * TAKE_RATE, [9 * TAKE_RATE, 15 * TAKE_RATE, 22 * TAKE_RATE]),
  verses: [
    {
      number: 22,
      start: 0,
      end: 9,
      source:
        'While they were eating, Jesus took bread, spoke a blessing and broke it, and gave it to the disciples, saying, “Take it; this is My body.”',
      backTranslation:
        'While they ate, Jesus took bread, blessed it, broke it and gave it to his disciples, saying, “Take, this is my body.”',
      segments: [
        ['Mientras comían, Jesús tomó pan, '],
        ['lo bendijo, lo partió', ['c1']],
        [' y se lo dio a sus discípulos, diciendo: '],
        ['«Tomen, esto es mi cuerpo».', ['c2']],
      ],
    },
    {
      number: 23,
      start: 9,
      end: 15,
      source: 'Then He took the cup, gave thanks, and gave it to them, and they all drank from it.',
      backTranslation:
        'Then he took the cup, gave thanks and gave it to them, and all drank from it.',
      segments: [
        ['Luego tomó la copa, '],
        ['dio gracias', ['c6']],
        [' y se la dio, y todos bebieron de ella.'],
      ],
    },
    {
      number: 24,
      start: 15,
      end: 22,
      source: 'He said to them, “This is My blood of the covenant, which is poured out for many.',
      backTranslation:
        'And he said to them, “This is my blood of the agreement, which is spilled for many.',
      segments: [
        ['Y les dijo: «Esta es '],
        ['mi sangre ', ['c3']],
        ['del pacto', ['c3', 'c4']],
        [', que es derramada', ['c4']],
        [' por muchos.'],
      ],
    },
    {
      number: 25,
      start: 22,
      end: 33,
      source:
        'Truly I tell you, I will no longer drink of the fruit of the vine until that day when I drink it anew in the kingdom of God.”',
      backTranslation:
        'Truly I tell you that I will not drink again of the fruit of the vine until the day I drink it new in the kingdom of God.”',
      segments: [
        ['De cierto les digo que '],
        ['no volveré a beber del fruto de la vid', ['c5']],
        [' hasta el día en que lo beba nuevo en el reino de Dios».'],
      ],
    },
  ],
  reviewers: [
    { name: 'Marta', initials: 'M', color: 'amber' },
    { name: 'Julián', initials: 'J', color: 'green' },
    { name: 'Rosa', initials: 'R', color: 'orange' },
  ],
  notes: [
    {
      id: 'c1',
      reviewer: 'Marta',
      verse: 22,
      start: 3,
      end: 5,
      duration: 8,
      bars: bars(11, 30),
      transcript:
        'Cuando dice “lo bendijo” parece que bendijo a una persona, no el pan. Aquí decimos “dio gracias”.',
      translation:
        'When it says “lo bendijo” it sounds like he blessed a person, not the bread. Here we say “gave thanks”.',
    },
    {
      id: 'c2',
      reviewer: 'Julián',
      verse: 22,
      start: 6,
      end: 9,
      duration: 5,
      bars: bars(23, 30),
      transcript: 'Me gusta cómo suena. Así lo diría mi abuela.',
      translation: 'I like how this sounds. My grandmother would say it this way.',
    },
    {
      id: 'c6',
      reviewer: 'Rosa',
      verse: 23,
      start: 10,
      end: 11,
      duration: 3,
      bars: bars(31, 30),
      transcript: 'Bien.',
      translation: 'Good.',
    },
    {
      id: 'c3',
      reviewer: 'Rosa',
      verse: 24,
      start: 17,
      end: 19,
      duration: 11,
      bars: bars(43, 30),
      transcript:
        '“Pacto” es una palabra de abogados. La gente mayor no la entiende. Mejor “el acuerdo de Dios”.',
      translation:
        '“Pacto” is a lawyers’ word. Older people don’t understand it. “God’s agreement” would be better.',
    },
    {
      id: 'c4',
      reviewer: 'Marta',
      verse: 24,
      start: 18,
      end: 20,
      duration: 4,
      bars: bars(59, 30),
      transcript: 'No queda claro quién derrama la sangre.',
      translation: 'It isn’t clear who pours out the blood.',
    },
    {
      id: 'c5',
      reviewer: 'Julián',
      verse: 25,
      start: 24,
      end: 28,
      duration: 7,
      bars: bars(67, 30),
      transcript: 'Aquí habla muy rápido.',
      translation: 'It’s spoken too fast here.',
    },
  ],
  states: { c1: 'new', c2: 'replied', c6: 'resolved', c3: 'new', c4: 'new', c5: 'heard' },
  replies: { c2: [{ duration: 6, bars: bars(91, 30) }] },
};

export const reviews: Record<string, Review> = { [lastSupper.reference]: lastSupper };
