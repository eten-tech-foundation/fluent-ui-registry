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
  { id: 'jonah', name: 'Jonah', chapters: chapters(4), recorded: 1 },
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
