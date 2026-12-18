/*
 * Fixtures for getting the phone ready to work offline. Joseph's work matches the review-loop
 * prototype: Mark (his chapters 14–16), Ruth, Jonah. Sizes are made up but in the range mobile's
 * Prepare for offline shows: a chapter's source audio and text is tens of MB, images and maps add
 * a little more.
 */

export const MB = 1024 * 1024;
export const GB = 1024 * MB;

export const person = { name: 'Joseph', chapters: 3 } as const;

export const project = { name: 'Living Water Initiative', milestone: 'Gospels Phase 1' } as const;

export interface OfflineChapter {
  number: number;
  /** Assigned to Joseph to draft, or sent to him to peer check. */
  mine?: 'draft' | 'peer-check';
  /** Source audio and text for the chapter. */
  bytes: number;
  /** Images and maps for the chapter, downloaded only when that extra is on. */
  imageBytes: number;
}

export interface OfflineBook {
  id: string;
  name: string;
  chapters: readonly OfflineChapter[];
  /** How far the book is recorded, for its cover ring. */
  recorded: number;
  /** Every chapter past peer check: the ring becomes a disc with the check cut out. */
  peerChecked?: boolean;
}

function chapters(count: number, mine: Record<number, OfflineChapter['mine']> = {}) {
  return Array.from({ length: count }, (_, i): OfflineChapter => {
    const number = i + 1;
    // Longer chapters weigh more: a deterministic wobble between 38 and 70 MB.
    const bytes = Math.round((38 + ((number * 37) % 33)) * MB);
    return { number, mine: mine[number], bytes, imageBytes: Math.round(bytes * 0.32) };
  });
}

export const books: readonly OfflineBook[] = [
  {
    id: 'mark',
    name: 'Mark',
    chapters: chapters(16, { 14: 'draft', 15: 'draft', 16: 'draft' }),
    recorded: 0.55,
  },
  { id: 'ruth', name: 'Ruth', chapters: chapters(4, { 2: 'peer-check' }), recorded: 0.75 },
  { id: 'jonah', name: 'Jonah', chapters: chapters(4), recorded: 1, peerChecked: true },
];

export const mark = books[0]!;

/** The chapters Joseph is drafting or checking, across every book. */
export const myChapters = books.flatMap(book =>
  book.chapters.filter(c => c.mine).map(c => ({ book, chapter: c }))
);

export function chapterBytes(chapter: OfflineChapter, images: boolean) {
  return chapter.bytes + (images ? chapter.imageBytes : 0);
}

export function sumBytes(list: readonly OfflineChapter[], images: boolean) {
  return list.reduce((sum, c) => sum + chapterBytes(c, images), 0);
}

/** "196 MB" or "1.2 GB". */
export function formatBytes(bytes: number) {
  return bytes >= GB ? `${(bytes / GB).toFixed(1)} GB` : `${Math.round(bytes / MB)} MB`;
}

/** "Mark 14–16", "Ruth 2", or "Mark 3, 7". */
export function chapterList(book: OfflineBook, list: readonly OfflineChapter[]) {
  const n = list.map(c => c.number).sort((a, b) => a - b);
  if (n.length === 0) return book.name;
  const run = n.every((v, i) => i === 0 || v === n[i - 1]! + 1);
  if (n.length > 2 && run) return `${book.name} ${n[0]}–${n[n.length - 1]}`;
  return `${book.name} ${n.join(', ')}`;
}

/** Free space on the phone, before anything here is downloaded. */
export const freeBytes = 2.1 * GB;
/** Free space when the knob says storage is low. */
export const lowFreeBytes = 140 * MB;

/** Chapters on the phone that Joseph has finished with, for Free up space. */
export const finished = [
  {
    id: 'mark-1-3',
    book: 'mark',
    chapters: [1, 2, 3],
    label: 'Mark 1–3',
    why: 'You drafted these. They’re in Community Review now.',
    bytes: 164 * MB,
  },
  {
    id: 'jonah',
    book: 'jonah',
    chapters: [1, 2, 3, 4],
    label: 'Jonah 1–4',
    why: 'Approved. You checked chapter 2.',
    bytes: 188 * MB,
  },
  {
    id: 'luke-4',
    book: 'luke',
    chapters: [4],
    label: 'Luke 4',
    why: 'Río de Vida, a project you’ve left.',
    bytes: 61 * MB,
  },
] as const;

/** "Chapter 2", "Chapters 1–3, 14–16", or "All 16 chapters". */
export function chapterWords(numbers: readonly number[], total?: number) {
  const n = [...new Set(numbers)].sort((a, b) => a - b);
  if (total && n.length === total) return `All ${total} chapters`;
  if (n.length === 1) return `Chapter ${n[0]}`;
  const runs: string[] = [];
  for (let i = 0; i < n.length;) {
    let j = i;
    while (j + 1 < n.length && n[j + 1] === n[j]! + 1) j++;
    runs.push(j - i >= 2 ? `${n[i]}–${n[j]}` : n.slice(i, j + 1).join(', '));
    i = j + 1;
  }
  return `Chapters ${runs.join(', ')}`;
}

/** What Fluent keeps on the phone besides chapters: the app's own text and settings. */
export const baseBytes = 38 * MB;

/**
 * Mark's pericopes, for the book page's covers: `[first verse, last verse, name]` per chapter.
 * Joseph's chapters (14–16) are still being drafted, so their covers fill as he records.
 */
export const markPassages: Record<number, readonly (readonly [number, number, string])[]> = {
  1: [
    [1, 8, 'John prepares the way'],
    [9, 13, 'Jesus is baptized and tested'],
    [14, 20, 'The first disciples'],
    [21, 28, 'An impure spirit driven out'],
    [29, 39, 'Jesus heals many'],
    [40, 45, 'A man with leprosy'],
  ],
  2: [
    [1, 12, 'A paralyzed man forgiven'],
    [13, 17, 'Levi is called'],
    [18, 22, 'A question about fasting'],
    [23, 28, 'Lord of the Sabbath'],
  ],
  3: [
    [1, 6, 'Healing on the Sabbath'],
    [7, 12, 'Crowds follow Jesus'],
    [13, 19, 'The Twelve'],
    [20, 30, 'A house divided'],
    [31, 35, 'Jesus’ mother and brothers'],
  ],
  4: [
    [1, 20, 'The sower'],
    [21, 25, 'A lamp on a stand'],
    [26, 34, 'The growing seed'],
    [35, 41, 'The storm calmed'],
  ],
  5: [
    [1, 20, 'The man among the tombs'],
    [21, 43, 'A girl raised, a woman healed'],
  ],
  6: [
    [1, 6, 'No honor at home'],
    [7, 13, 'The Twelve sent out'],
    [14, 29, 'John is killed'],
    [30, 44, 'Five thousand fed'],
    [45, 56, 'Walking on the water'],
  ],
  7: [
    [1, 23, 'What makes a person unclean'],
    [24, 30, 'A mother’s faith'],
    [31, 37, 'A deaf man hears'],
  ],
  8: [
    [1, 10, 'Four thousand fed'],
    [11, 21, 'The yeast of the Pharisees'],
    [22, 26, 'A blind man at Bethsaida'],
    [27, 30, 'Peter says who Jesus is'],
    [31, 38, 'Jesus speaks of his death'],
  ],
  9: [
    [1, 13, 'The transfiguration'],
    [14, 29, 'A boy set free'],
    [30, 32, 'His death, again'],
    [33, 37, 'Who is the greatest'],
    [38, 50, 'Whoever is not against us'],
  ],
  10: [
    [1, 12, 'About divorce'],
    [13, 16, 'The little children'],
    [17, 31, 'The rich man'],
    [32, 34, 'His death, a third time'],
    [35, 45, 'James and John ask'],
    [46, 52, 'Bartimaeus sees'],
  ],
  11: [
    [1, 11, 'Into Jerusalem'],
    [12, 19, 'The fig tree and the temple'],
    [20, 26, 'The withered fig tree'],
    [27, 33, 'By what authority'],
  ],
  12: [
    [1, 12, 'The tenants'],
    [13, 17, 'Taxes to Caesar'],
    [18, 27, 'Marriage and the resurrection'],
    [28, 34, 'The greatest commandment'],
    [35, 40, 'Whose son is the Messiah'],
    [41, 44, 'The widow’s offering'],
  ],
  13: [
    [1, 31, 'Signs of the end'],
    [32, 37, 'No one knows the day'],
  ],
  14: [
    [1, 11, 'Anointed at Bethany'],
    [12, 16, 'The Passover prepared'],
    [17, 21, 'One of you will betray me'],
    [22, 26, 'The Lord’s Supper'],
    [27, 31, 'Peter will deny him'],
    [32, 42, 'Gethsemane'],
    [43, 52, 'Jesus arrested'],
    [53, 65, 'Before the council'],
    [66, 72, 'Peter denies him'],
  ],
  15: [
    [1, 15, 'Before Pilate'],
    [16, 20, 'The soldiers mock him'],
    [21, 32, 'The crucifixion'],
    [33, 41, 'The death of Jesus'],
    [42, 47, 'The burial'],
  ],
  16: [
    [1, 8, 'He has risen'],
    [9, 20, 'He appears and is taken up'],
  ],
};

/** How many of a chapter's pericopes are recorded. Joseph is partway into chapter 14. */
export function recordedPassages(book: OfflineBook, chapter: OfflineChapter) {
  const total = markPassages[chapter.number]?.length ?? 0;
  if (book.id !== 'mark' || !chapter.mine) return total;
  return chapter.number === 14 ? 2 : 0;
}
