import {
  countFills,
  MAX_SEGMENTS,
  type RingFills,
  ringFills,
  type Stage,
  stageOf,
  stageOrder,
  type Status,
  statusOrder,
} from '@/registry/web/lib/workflow';
import type { Segment } from '@/registry/web/ui/segmented-bar';

export type Role = 'manager' | 'translator' | 'observer';

export const roles: Record<Role, string> = {
  manager: 'Project manager',
  translator: 'Translator',
  observer: 'Observer',
};

export interface Member {
  initials: string;
  name: string;
  role: Role;
}

export const me = 'TH';

export const members: Member[] = [
  { initials: 'TH', name: 'Thomas', role: 'manager' },
  { initials: 'AR', name: 'Ana R.', role: 'translator' },
  { initials: 'LM', name: 'Luis M.', role: 'translator' },
  { initials: 'SP', name: 'Sofía P.', role: 'translator' },
  { initials: 'EV', name: 'Elena V.', role: 'observer' },
];

export function memberName(initials: string | undefined): string {
  return members.find(member => member.initials === initials)?.name ?? initials ?? '';
}

export function firstName(initials: string | undefined): string {
  return memberName(initials).split(' ')[0] ?? '';
}

export const project = {
  name: 'Living Water Initiative',
  source: 'Berean Standard Bible',
  sourceShort: 'BSB',
  target: 'Spanish',
  lastActivity: '2 h ago',
  connectivity: 'Usually connected',
};

/** The other projects on the list. Only Living Water is built out. */
export const otherProjects = [
  {
    name: 'Río de Vida',
    target: 'Quechua (Cusco)',
    verses: [1030, 2451] as const,
    books: ['Acts'],
    lastActivity: 'Yesterday',
    team: ['MQ', 'JT'],
  },
  {
    name: 'Kaqchikel Gospels',
    target: 'Kaqchikel',
    verses: [2430, 3779] as const,
    books: ['Matthew', 'Mark', 'Luke', 'John'],
    lastActivity: '5 h ago',
    team: ['EC', 'IX', 'RB'],
  },
  {
    name: 'Hausa Psalms Pilot',
    target: 'Hausa',
    verses: [198, 2461] as const,
    books: ['Psalms'],
    lastActivity: '12 days ago',
    team: ['AB'],
  },
];

export const books = ['Matthew', 'Mark', 'Luke', 'John'] as const;

/** Passages that moved a stage, each of the last eight weeks. */
export const weeklyMoves = [6, 9, 7, 11, 8, 12, 10, 14];

/** A section from the project's pericope set. */
export interface Passage {
  start: number;
  end: number;
  title?: string;
  /** Verses recorded on a phone. */
  recorded: number;
  /** Gone over by the peer checker, while the chapter is in peer check. */
  checked?: boolean;
  /** Community notes waiting, while the chapter is in community review. */
  notes?: number;
}

/** The unit of work: one chapter, with its two people and one status. */
export interface Chapter {
  id: string;
  book: string;
  number: number;
  verses: number;
  status: Status;
  /** Verses with text, while in draft. */
  versesDone: number;
  drafter?: string;
  peerChecker?: string;
  updated: string;
  /** Days since anyone worked on it. Past 10, it counts as stalled. */
  idleDays: number;
  /** A take is still on someone's phone. */
  uploadPending?: boolean;
  passages: Passage[];
}

export const STALLED_AFTER_DAYS = 10;

const markVerses = [45, 28, 35, 41, 43, 56, 37, 38, 50, 52, 33, 44, 37, 72, 47, 20];

const markSections: [number, string][][] = [
  [
    [1, 'John the Baptist Prepares the Way'],
    [9, 'The Baptism of Jesus'],
    [12, 'The Temptation of Jesus'],
    [14, 'Jesus Begins His Ministry'],
    [16, 'The First Disciples'],
    [21, 'Jesus Expels an Unclean Spirit'],
    [29, 'Jesus Heals Many'],
    [35, 'Jesus Prays and Preaches'],
    [40, 'The Healing of a Leper'],
  ],
  [
    [1, 'Jesus Heals a Paralytic'],
    [13, 'The Calling of Levi'],
    [18, 'Questions about Fasting'],
    [23, 'Lord of the Sabbath'],
  ],
  [
    [1, 'Jesus Heals on the Sabbath'],
    [7, 'Jesus Heals the Multitudes'],
    [13, 'The Twelve Apostles'],
    [20, 'A House Divided'],
    [31, 'Jesus’ Mother and Brothers'],
  ],
  [
    [1, 'The Parable of the Sower'],
    [21, 'The Lesson of the Lamp'],
    [26, 'The Parable of the Growing Seed'],
    [30, 'The Parable of the Mustard Seed'],
    [35, 'Jesus Calms the Storm'],
  ],
  [
    [1, 'The Demons and the Pigs'],
    [21, 'The Healing Touch of Jesus'],
  ],
  [
    [1, 'The Rejection at Nazareth'],
    [7, 'The Ministry of the Twelve'],
    [14, 'The Beheading of John'],
    [30, 'The Feeding of the Five Thousand'],
    [45, 'Jesus Walks on Water'],
    [53, 'Jesus Heals at Gennesaret'],
  ],
  [
    [1, 'Tradition and Worship'],
    [24, 'The Faith of the Gentile Woman'],
    [31, 'Jesus Heals a Deaf Man'],
  ],
  [
    [1, 'The Feeding of the Four Thousand'],
    [11, 'The Demand for a Sign'],
    [14, 'The Leaven of the Pharisees'],
    [22, 'Jesus Heals a Blind Man'],
    [27, 'Peter’s Confession of Christ'],
    [31, 'Jesus Foretells His Death'],
  ],
  [
    [1, 'The Transfiguration'],
    [14, 'The Boy with an Evil Spirit'],
    [30, 'Jesus Again Foretells His Death'],
    [33, 'The Greatest in the Kingdom'],
    [38, 'Whoever Is Not against Us'],
    [42, 'Temptations and Trespasses'],
  ],
  [
    [1, 'Teachings about Divorce'],
    [13, 'Jesus Blesses the Children'],
    [17, 'The Rich Young Man'],
    [32, 'Jesus Foretells His Death a Third Time'],
    [35, 'The Request of James and John'],
    [46, 'Jesus Heals Bartimaeus'],
  ],
  [
    [1, 'The Triumphal Entry'],
    [12, 'Jesus Curses the Fig Tree'],
    [15, 'Jesus Cleanses the Temple'],
    [20, 'The Withered Fig Tree'],
    [27, 'Jesus’ Authority Challenged'],
  ],
  [
    [1, 'The Parable of the Wicked Tenants'],
    [13, 'Paying Taxes to Caesar'],
    [18, 'The Sadducees and the Resurrection'],
    [28, 'The Greatest Commandment'],
    [35, 'Whose Son Is the Christ?'],
    [38, 'Beware of the Scribes'],
    [41, 'The Poor Widow’s Offering'],
  ],
  [
    [1, 'Temple Destruction Foretold'],
    [3, 'Signs of the End of the Age'],
    [14, 'The Abomination of Desolation'],
    [24, 'The Return of the Son of Man'],
    [28, 'The Lesson of the Fig Tree'],
    [32, 'Readiness at Any Hour'],
  ],
  [
    [1, 'The Plot to Kill Jesus'],
    [3, 'Jesus Anointed at Bethany'],
    [10, 'Judas Agrees to Betray Jesus'],
    [12, 'Preparing the Passover'],
    [17, 'Jesus Foretells His Betrayal'],
    [22, 'The Last Supper'],
    [26, 'Jesus Predicts Peter’s Denial'],
    [32, 'Jesus Prays at Gethsemane'],
    [43, 'The Betrayal of Jesus'],
    [53, 'Jesus before the Sanhedrin'],
    [66, 'Peter Denies Jesus'],
  ],
  [
    [1, 'Jesus before Pilate'],
    [6, 'The Crowd Chooses Barabbas'],
    [16, 'The Soldiers Mock Jesus'],
    [21, 'The Crucifixion'],
    [33, 'The Death of Jesus'],
    [42, 'The Burial of Jesus'],
  ],
  [
    [1, 'The Resurrection'],
    [9, 'Jesus Appears to Mary Magdalene'],
    [12, 'Jesus Appears to Two Disciples'],
    [14, 'The Great Commission'],
    [19, 'The Ascension'],
  ],
];

interface Plan {
  status: Status;
  drafter?: string;
  peerChecker?: string;
  /** Verses with text and on audio, while in draft. */
  versesDone?: number;
  /** Passages the peer checker has gone over, while in peer check. */
  checked?: number;
  /** Community notes by passage start verse, while in community review. */
  notes?: Record<number, number>;
  updated?: string;
  idleDays?: number;
  uploadPending?: boolean;
}

const done = (count: number, plan: Omit<Plan, 'status'> = {}): Plan[] =>
  Array.from({ length: count }, () => ({
    status: 'complete' as const,
    updated: 'Oct 2',
    idleDays: 50,
    ...plan,
  }));

const ana = { drafter: 'AR', peerChecker: 'SP' };
const luis = { drafter: 'LM', peerChecker: 'SP' };

const markPlan: Plan[] = [
  ...done(9, ana),
  { status: 'consultant_check', ...ana, updated: 'Nov 20', idleDays: 3 },
  { status: 'theological_check', drafter: 'AR', peerChecker: 'LM', updated: 'Nov 19', idleDays: 4 },
  { status: 'peer_check', ...ana, checked: 3, updated: 'Yesterday', idleDays: 1 },
  { status: 'community_review', ...ana, notes: { 28: 1 }, updated: 'Nov 21', idleDays: 2 },
  { status: 'community_review', ...ana, notes: { 1: 2, 17: 5, 22: 6 }, updated: '2 h ago' },
  {
    status: 'draft',
    ...ana,
    versesDone: 3,
    updated: 'Nov 11',
    idleDays: 12,
    uploadPending: true,
  },
];

/** Splits verses by section starts, and marks progress through them in order. */
function sections(rows: [number, string | undefined][], verses: number, plan: Plan): Passage[] {
  const drafted = plan.status !== 'not_started' && plan.status !== 'draft';
  let left = drafted ? verses : (plan.versesDone ?? 0);
  return rows.map(([start, title], i) => {
    const end = (rows[i + 1]?.[0] ?? verses + 1) - 1;
    const recorded = Math.min(left, end - start + 1);
    left -= recorded;
    return {
      start,
      end,
      title,
      recorded,
      checked: plan.status === 'peer_check' ? i < (plan.checked ?? 0) : undefined,
      notes: plan.status === 'community_review' ? (plan.notes?.[start] ?? 0) : undefined,
    };
  });
}

/** Untitled sections about nine verses long, for the books without written headings. */
function evenSections(verses: number): [number, undefined][] {
  const count = Math.max(1, Math.round(verses / 9));
  return Array.from({ length: count }, (_, i) => [Math.floor((i * verses) / count) + 1, undefined]);
}

function chapter(
  book: string,
  number: number,
  verses: number,
  plan: Plan,
  rows: [number, string | undefined][]
): Chapter {
  const drafted = plan.status !== 'not_started' && plan.status !== 'draft';
  return {
    id: `${book.slice(0, 3).toLowerCase()}-${number}`,
    book,
    number,
    verses,
    status: plan.status,
    versesDone: drafted ? verses : (plan.versesDone ?? 0),
    drafter: plan.drafter,
    peerChecker: plan.peerChecker,
    updated: plan.updated ?? '—',
    idleDays: plan.idleDays ?? 0,
    uploadPending: plan.uploadPending,
    passages: sections(rows, verses, plan),
  };
}

function plainBook(book: string, verses: number[], plans: Plan[]): Chapter[] {
  return verses.map((count, i) =>
    chapter(book, i + 1, count, plans[i] ?? { status: 'not_started' }, evenSections(count))
  );
}

export const initialChapters: Chapter[] = [
  ...plainBook(
    'Matthew',
    [
      25, 23, 17, 25, 48, 34, 29, 34, 38, 42, 30, 50, 58, 36, 39, 28, 27, 35, 30, 34, 46, 46, 39,
      51, 46, 75, 66, 20,
    ],
    [
      ...done(20, ana),
      { status: 'consultant_check', ...ana, updated: 'Nov 18', idleDays: 5 },
      { status: 'theological_check', ...ana, updated: 'Nov 17', idleDays: 6 },
      { status: 'linguist_check', ...ana, updated: 'Nov 20', idleDays: 3 },
      { status: 'community_review', ...ana, updated: 'Nov 21', idleDays: 2 },
      { status: 'peer_check', ...ana, checked: 2, updated: 'Today' },
      { status: 'peer_check', ...ana, updated: 'Nov 8', idleDays: 15 },
      { status: 'draft', ...ana, versesDone: 40, updated: 'Today' },
      { status: 'not_started', ...ana, updated: 'Nov 21', idleDays: 2 },
    ]
  ),
  ...markVerses.map((count, i) =>
    chapter('Mark', i + 1, count, markPlan[i] ?? { status: 'not_started' }, markSections[i] ?? [])
  ),
  ...plainBook(
    'Luke',
    [
      80, 52, 38, 44, 39, 49, 50, 56, 62, 42, 54, 59, 35, 35, 32, 31, 37, 43, 48, 47, 38, 71, 56,
      53,
    ],
    [
      { status: 'linguist_check', ...luis, updated: 'Nov 19', idleDays: 4 },
      { status: 'community_review', ...luis, updated: 'Nov 20', idleDays: 3 },
      { status: 'peer_check', ...luis, checked: 1, updated: 'Yesterday', idleDays: 1 },
      { status: 'draft', ...luis, versesDone: 30, updated: 'Today' },
      { status: 'draft', ...luis, versesDone: 8, updated: 'Yesterday', idleDays: 1 },
      ...Array.from({ length: 5 }, () => ({
        status: 'not_started' as const,
        ...luis,
        updated: 'Nov 21',
        idleDays: 2,
      })),
    ]
  ),
  ...plainBook(
    'John',
    [51, 25, 36, 54, 47, 71, 53, 59, 41, 42, 57, 50, 38, 31, 27, 33, 26, 40, 42, 31, 25],
    [{ status: 'draft', ...luis, versesDone: 12, updated: 'Today' }]
  ),
];

export { stageOrder };

/** The kit ships no text, so the app names the stages in its own language. */
export const stageLabels: Record<Stage, string> = {
  'not-started': 'Not started',
  drafting: 'Drafting',
  peer: 'Peer check',
  community: 'Community review',
  linguist: 'Linguist check',
  theological: 'Theological check',
  consultant: 'Consultant check',
  complete: 'Complete',
};

/** A chapter's status by name. */
export const statusLabels: Record<Status, string> = {
  not_started: 'Not started',
  draft: 'Drafting',
  peer_check: 'Peer check',
  community_review: 'Community review',
  linguist_check: 'Linguist check',
  theological_check: 'Theological check',
  consultant_check: 'Consultant check',
  complete: 'Complete',
};

/** What the editor's submit button says at each status. */
export const nextAction: Partial<Record<Status, string>> = {
  draft: 'Send to peer checking',
  peer_check: 'Send to community review',
  community_review: 'Send to linguist check',
  linguist_check: 'Send to theological check',
  theological_check: 'Send to consultant check',
  consultant_check: 'Mark as complete',
};

const rank = (status: Status) => statusOrder.indexOf(status);

/** The drafter is set once drafting is done. */
export function drafterLocked(chapter: Chapter): boolean {
  return rank(chapter.status) >= rank('peer_check');
}

/** The peer checker is set once peer check is done. */
export function peerCheckerLocked(chapter: Chapter): boolean {
  return rank(chapter.status) >= rank('community_review');
}

export function isAssigned(chapter: Chapter): boolean {
  return chapter.drafter !== undefined && chapter.peerChecker !== undefined;
}

export function isStalled(chapter: Chapter): boolean {
  return chapter.status !== 'complete' && chapter.idleDays > STALLED_AFTER_DAYS;
}

/** Chapters where someone's part is still to come, so they can be given to someone else. */
export function openWork(initials: string, chapters: Chapter[]): Chapter[] {
  return chapters.filter(
    chapter =>
      (chapter.drafter === initials && !drafterLocked(chapter)) ||
      (chapter.peerChecker === initials && !peerCheckerLocked(chapter))
  );
}

export function chapterName(chapter: Chapter): string {
  return `${chapter.book} ${chapter.number}`;
}

export function passageRange(chapter: Chapter, passage: Passage): string {
  return `${chapter.number}:${verseRange(passage)}`;
}

/** The verses alone, like "1–8", for a cover inside its chapter. */
export function verseRange(passage: Passage): string {
  return passage.start === passage.end ? String(passage.start) : `${passage.start}–${passage.end}`;
}

export function passageVerses(passage: Passage): number {
  return passage.end - passage.start + 1;
}

export function recordedVerses(chapter: Chapter): number {
  return chapter.passages.reduce((sum, passage) => sum + passage.recorded, 0);
}

/**
 * Where a passage stands. It shares its chapter's status; while drafting, a passage with
 * nothing recorded hasn't started.
 */
export function passageStage(chapter: Chapter, passage: Passage): Stage {
  if (chapter.status === 'draft' && passage.recorded === 0) return 'not-started';
  return stageOf(chapter.status);
}

/** Under a passage cover, like "Drafting · 3 of 5 verses" or "Community · 6 notes". */
export function passageLine(chapter: Chapter, passage: Passage): string {
  const stage = passageStage(chapter, passage);
  if (stage === 'drafting') {
    const total = passageVerses(passage);
    return passage.recorded >= total
      ? 'Drafted'
      : `Drafting · ${passage.recorded} of ${total} verses`;
  }
  if (stage === 'peer') return passage.checked ? 'Peer checked' : 'Peer check';
  if (stage === 'community' && passage.notes)
    return `Community · ${passage.notes} ${passage.notes === 1 ? 'note' : 'notes'}`;
  return stageLabels[stage];
}

export function passageFills(chapter: Chapter, passage: Passage): RingFills {
  return ringFills({
    status: chapter.status,
    versesDone: passage.recorded,
    totalVerses: passageVerses(passage),
  });
}

/**
 * The count ring on a passage's cover: one segment per verse drafted, or one arc past 12 verses.
 * Verses count while the chapter is in draft; after that, all of them are done.
 */
export function passageRing(
  chapter: Chapter,
  passage: Passage
): { fills: number[] } | { value: number } {
  const total = passageVerses(passage);
  const done =
    chapter.status === 'not_started' ? 0 : chapter.status === 'draft' ? passage.recorded : total;
  return total > MAX_SEGMENTS ? { value: done / total } : { fills: countFills(done, total) };
}

export function fillsOf(chapter: Chapter): RingFills {
  return ringFills({
    status: chapter.status,
    versesDone: chapter.versesDone,
    totalVerses: chapter.verses,
  });
}

/** The stage and how far along it is, like "Drafting · 12 of 52 verses". */
export function progressLine(chapter: Chapter): string {
  const label = statusLabels[chapter.status];
  return chapter.status === 'draft'
    ? `${label} · ${chapter.versesDone} of ${chapter.verses} verses`
    : label;
}

export function notesIn(chapter: Chapter): number {
  return chapter.passages.reduce((sum, passage) => sum + (passage.notes ?? 0), 0);
}

/** A chapter heading's line, like mobile's: "Drafting · Ana and Sofía · Upload pending". */
export function chapterMeta(chapter: Chapter): string {
  const people = isAssigned(chapter)
    ? `${firstName(chapter.drafter)} and ${firstName(chapter.peerChecker)}`
    : 'Not assigned';
  const notes = notesIn(chapter);
  return [
    progressLine(chapter),
    notes > 0 ? `${notes} community notes` : null,
    people,
    chapter.uploadPending ? 'Upload pending' : null,
    isStalled(chapter) ? `No activity in ${chapter.idleDays} days` : null,
  ]
    .filter(Boolean)
    .join(' · ');
}

export interface PassageRef {
  chapter: Chapter;
  passage: Passage;
}

export function passagesOf(chapters: Chapter[]): PassageRef[] {
  return chapters.flatMap(chapter => chapter.passages.map(passage => ({ chapter, passage })));
}

/** Passages counted by stage, done first, as the bar and legend show them. */
export function stageSegments(chapters: Chapter[]): Segment[] {
  const refs = passagesOf(chapters);
  return [...stageOrder].reverse().map(stage => ({
    stage,
    value: refs.filter(({ chapter, passage }) => passageStage(chapter, passage) === stage).length,
    label: stageLabels[stage],
  }));
}

/** The bar's summary for screen readers, like "97 passages: 56 complete, 3 drafting". */
export function stageSummary(segments: Segment[]): string {
  const total = segments.reduce((sum, segment) => sum + segment.value, 0);
  const parts = segments
    .filter(segment => segment.value > 0)
    .map(segment => `${segment.value} ${segment.label.toLowerCase()}`);
  return total > 0 ? `${total} passages: ${parts.join(', ')}` : 'No passages';
}

export function completeCount(chapters: Chapter[]): number {
  return passagesOf(chapters).filter(({ chapter }) => chapter.status === 'complete').length;
}

export function percent(part: number, whole: number): number {
  return whole === 0 ? 0 : Math.round((part / whole) * 100);
}

/** What's on someone's plate: passages to draft, or to check. */
export function workload(member: Member, chapters: Chapter[]) {
  const refs = passagesOf(chapters);
  const drafting = refs.filter(
    ({ chapter, passage }) =>
      chapter.status === 'draft' &&
      chapter.drafter === member.initials &&
      passage.recorded < passageVerses(passage)
  ).length;
  const toCheck = refs.filter(
    ({ chapter, passage }) =>
      chapter.status === 'peer_check' && chapter.peerChecker === member.initials && !passage.checked
  ).length;
  const owned = chapters.filter(
    chapter => chapter.drafter === member.initials || chapter.peerChecker === member.initials
  );
  return { drafting, toCheck, owned };
}

/** Passages with community notes waiting: the manager's review queue. */
export function withNotes(chapters: Chapter[]): PassageRef[] {
  return passagesOf(chapters).filter(({ passage }) => (passage.notes ?? 0) > 0);
}

/** "Mark 9", "Mark 9 and 12", "Mark 9–11", or "Mark 2, 9–11, and John 4". */
export function chapterList(chapters: Chapter[]): string {
  const byBook = new Map<string, number[]>();
  for (const chapter of chapters)
    byBook.set(chapter.book, [...(byBook.get(chapter.book) ?? []), chapter.number]);
  const parts = [...byBook].map(([book, numbers]) => `${book} ${listOf(runsOf(numbers))}`);
  return listOf(parts);
}

/** Runs of three or more chapters in a row read as a range. */
function runsOf(numbers: number[]): string[] {
  const sorted = [...numbers].sort((a, b) => a - b);
  const runs: number[][] = [];
  for (const n of sorted) {
    const last = runs.at(-1);
    if (last && n === (last.at(-1) ?? 0) + 1) last.push(n);
    else runs.push([n]);
  }
  return runs.flatMap(run => (run.length >= 3 ? [`${run[0]}–${run.at(-1)}`] : run.map(String)));
}

function listOf(items: string[]): string {
  if (items.length <= 1) return items[0] ?? '';
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(', ')}, and ${items.at(-1)}`;
}
