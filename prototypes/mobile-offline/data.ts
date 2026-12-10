import type { Stage } from '@/registry/web/lib/workflow';

export const project = { name: 'Living Water Initiative', target: 'Spanish' };

export const me = { initials: 'AR', name: 'Ana Ruiz', first: 'Ana' };

export const accounts = [
  { initials: 'AR', name: 'Ana Ruiz', project: 'Living Water Initiative' },
  { initials: 'AR', name: 'Ana Ruiz', project: 'Río de Vida' },
];

export const books = [
  { name: 'Mark', seed: 'mark', progress: 0.18, linked: true },
  { name: 'Ruth', seed: 'ruth', progress: 0.62, linked: false },
  { name: 'Jonah', seed: 'jonah', progress: 1, linked: false },
];

export interface PassageRow {
  reference: string;
  title: string;
  stage: Stage;
  stageLabel: string;
  /** The passage the prototype opens. */
  linked?: boolean;
}

export const markPassages: { chapter: number; passages: PassageRow[] }[] = [
  {
    chapter: 1,
    passages: [
      {
        reference: '1:1–8',
        title: 'John prepares the way',
        stage: 'drafting',
        stageLabel: 'Drafting',
        linked: true,
      },
      {
        reference: '1:9–13',
        title: 'The baptism of Jesus',
        stage: 'not-started',
        stageLabel: 'Not started',
      },
      {
        reference: '1:14–20',
        title: 'Jesus calls the first disciples',
        stage: 'not-started',
        stageLabel: 'Not started',
      },
    ],
  },
  {
    chapter: 2,
    passages: [
      {
        reference: '2:1–12',
        title: 'Jesus heals a paralytic',
        stage: 'peer',
        stageLabel: 'Peer check',
      },
      { reference: '2:13–17', title: 'Jesus calls Levi', stage: 'peer', stageLabel: 'Peer check' },
    ],
  },
];

export const passage = {
  book: 'Mark',
  reference: 'Mark 1:1–8',
  title: 'John prepares the way',
  size: '6 MB',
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
