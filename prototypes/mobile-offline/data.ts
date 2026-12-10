export const project = { name: 'Living Water Initiative', target: 'Spanish' };

export const me = { initials: 'AR', name: 'Ana Ruiz', first: 'Ana' };

/** This phone's accounts, as the Accounts sheet lists them: a name, and an email under it. */
export const accounts = [
  { initials: 'AR', name: 'Ana Ruiz', email: 'ana.ruiz@livingwater.org' },
  { initials: 'TV', name: 'Tomás Vega', email: 'tomas.vega@livingwater.org' },
];

/** Accounts a phone can hold, as Fluent Mobile's MAX_DEVICE_ACCOUNTS. */
export const maxAccounts = 3;

/** Home's Books: the cover, then the milestone and everyone's chapters under it. */
export const books = [
  {
    name: 'Mark',
    seed: 'Mark:book',
    groupSeed: 'Mark',
    recorded: 0.18,
    milestone: 'Gospels phase 1',
    counts: '3 yours · 2 with others · 11 open',
    linked: true,
  },
  {
    name: 'Ruth',
    seed: 'Ruth:book',
    groupSeed: 'Ruth',
    recorded: 0.5,
    milestone: 'Old Testament stories',
    counts: '2 yours · 2 open',
    linked: false,
  },
];

/** How many chapters are mine, for "My work". */
export const myChapters = 5;

export interface PassageTile {
  /** The verse range set large on the cover, like "1–8". */
  verses: string;
  title: string;
  seed: string;
  /** Verses recorded of the total, for the cover's ring. */
  recorded: number;
  /** The passage the prototype opens. */
  linked?: boolean;
}

/** Mark on the book page: each chapter's passages, with the chapter's meta line. */
export const markChapters: { chapter: number; meta: string; passages: PassageTile[] }[] = [
  {
    chapter: 1,
    meta: 'Draft · Yours',
    passages: [
      {
        verses: '1–8',
        title: 'John prepares the way',
        seed: 'mark-1-1',
        recorded: 0,
        linked: true,
      },
      { verses: '9–13', title: 'The baptism of Jesus', seed: 'mark-1-9', recorded: 0 },
      { verses: '14–20', title: 'Jesus calls the first disciples', seed: 'mark-1-14', recorded: 0 },
      { verses: '21–28', title: 'Jesus drives out an evil spirit', seed: 'mark-1-21', recorded: 0 },
    ],
  },
  {
    chapter: 2,
    meta: 'Peer Check · Someone else’s',
    passages: [
      { verses: '1–12', title: 'Jesus heals a paralytic', seed: 'mark-2-1', recorded: 1 },
      { verses: '13–17', title: 'Jesus calls Levi', seed: 'mark-2-13', recorded: 1 },
    ],
  },
];

/** Next up: the passage to record now, then the few after it. */
export const nextUp = {
  status: 'Draft · Gospels phase 1',
  action: 'Start recording',
  after: markChapters[0]!.passages.slice(1, 4),
};

export const passage = {
  book: 'Mark',
  chapterLabel: 'Mark 1',
  verseRange: '1–8',
  reference: 'Mark 1:1–8',
  title: 'John prepares the way',
  seed: 'mark-1-1',
  groupSeed: 'Mark',
  verses: [
    { number: 1, text: 'The beginning of the gospel of Jesus Christ, the Son of God.' },
    {
      number: 2,
      text: 'As it is written in Isaiah the prophet: “Behold, I will send My messenger ahead of You, who will prepare Your way,”',
    },
    {
      number: 3,
      text: '“a voice of one calling in the wilderness, ‘Prepare the way for the Lord, make straight paths for Him.’”',
    },
    {
      number: 4,
      text: 'John the Baptist appeared in the wilderness, preaching a baptism of repentance for the forgiveness of sins.',
    },
  ],
};

export const chapters = Array.from({ length: 16 }, (_, index) => index + 1);

export const resources = [
  { id: 'audio', label: 'Source audio', size: 48 },
  { id: 'notes', label: 'Translation notes', size: 12 },
  { id: 'questions', label: 'Translation questions', size: 4 },
  { id: 'images', label: 'Images and maps', size: 20 },
] as const;

/** Megabytes per chapter of source audio, for the download estimate. */
export const audioPerChapter = 16;
