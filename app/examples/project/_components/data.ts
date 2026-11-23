import type { CategoryColor } from '@/registry/web/lib/category-colors';
import {
  fillsTotal,
  type RingFills,
  ringFills,
  ringFillsOf,
  type Stage,
  stageOrder,
  type Status,
  type WorkUnit,
} from '@/registry/web/lib/workflow';
import type { Segment } from '@/registry/web/ui/segmented-bar';

export type Genre = 'narrative' | 'teaching' | 'miracle' | 'parable';

export const genres: Record<Genre, { label: string; color: CategoryColor }> = {
  narrative: { label: 'Narrative', color: 'purple' },
  teaching: { label: 'Teaching', color: 'blue' },
  miracle: { label: 'Miracle', color: 'orange' },
  parable: { label: 'Parable', color: 'green' },
};

export type Role = 'translator' | 'reviewer' | 'consultant';

export const roles: Record<Role, string> = {
  translator: 'Translator',
  reviewer: 'Reviewer',
  consultant: 'Consultant',
};

export interface Person {
  initials: string;
  name: string;
  role: Role;
}

export const me = 'JK';

export const people: Person[] = [
  { initials: 'AM', name: 'Amani Mwangi', role: 'translator' },
  { initials: 'JK', name: 'Joseph Kamau', role: 'translator' },
  { initials: 'RN', name: 'Rehema Njeri', role: 'consultant' },
  { initials: 'TS', name: 'Tumaini Saidi', role: 'reviewer' },
  { initials: 'WO', name: 'Wanjiru Otieno', role: 'reviewer' },
];

export function personName(initials: string): string {
  return people.find(person => person.initials === initials)?.name ?? initials;
}

export interface Pericope {
  id: string;
  reference: string;
  title: string;
  stage: Stage;
  /** Verses drafted so far, while drafting. */
  versesDone?: number;
  /** Advanced checks passed so far: linguist, then theological, then consultant. */
  checksDone?: number;
  genre: Genre;
  assignees: string[];
  takes: number;
  updated: string;
}

export const pericopes: Pericope[] = [
  {
    id: 'mrk-1-1',
    reference: 'Mark 1:1–8',
    title: 'John the Baptist prepares the way',
    stage: 'complete',
    genre: 'narrative',
    assignees: ['AM', 'TS'],
    takes: 6,
    updated: 'Oct 2',
  },
  {
    id: 'mrk-1-9',
    reference: 'Mark 1:9–13',
    title: 'The baptism and testing of Jesus',
    stage: 'complete',
    genre: 'narrative',
    assignees: ['AM'],
    takes: 4,
    updated: 'Oct 4',
  },
  {
    id: 'mrk-1-16',
    reference: 'Mark 1:16–20',
    title: 'Jesus calls the first disciples',
    stage: 'advanced',
    checksDone: 1,
    genre: 'narrative',
    assignees: ['JK', 'RN'],
    takes: 5,
    updated: 'Nov 18',
  },
  {
    id: 'mrk-1-21',
    reference: 'Mark 1:21–28',
    title: 'Jesus drives out an impure spirit',
    stage: 'community',
    genre: 'miracle',
    assignees: ['JK', 'WO', 'TS'],
    takes: 7,
    updated: 'Nov 20',
  },
  {
    id: 'mrk-1-29',
    reference: 'Mark 1:29–34',
    title: 'Jesus heals many',
    stage: 'peer',
    genre: 'miracle',
    assignees: ['AM', 'WO'],
    takes: 3,
    updated: 'Nov 21',
  },
  {
    id: 'mrk-2-1',
    reference: 'Mark 2:1–12',
    title: 'Jesus forgives and heals a paralyzed man',
    stage: 'peer',
    genre: 'miracle',
    assignees: ['JK'],
    takes: 2,
    updated: 'Yesterday',
  },
  {
    id: 'mrk-2-18',
    reference: 'Mark 2:18–22',
    title: 'Jesus questioned about fasting',
    stage: 'drafting',
    versesDone: 3,
    genre: 'teaching',
    assignees: ['JK', 'AM'],
    takes: 1,
    updated: 'Today',
  },
  {
    id: 'mrk-4-1',
    reference: 'Mark 4:1–20',
    title: 'The parable of the sower',
    stage: 'drafting',
    versesDone: 8,
    genre: 'parable',
    assignees: ['TS'],
    takes: 1,
    updated: 'Today',
  },
  {
    id: 'mrk-4-26',
    reference: 'Mark 4:26–29',
    title: 'The parable of the growing seed',
    stage: 'not-started',
    genre: 'parable',
    assignees: [],
    takes: 0,
    updated: '—',
  },
  {
    id: 'mrk-4-35',
    reference: 'Mark 4:35–41',
    title: 'Jesus calms the storm',
    stage: 'not-started',
    genre: 'miracle',
    assignees: [],
    takes: 0,
    updated: '—',
  },
];

export { stageOrder };

/** The kit ships no text, so the app names the stages in its own language. */
export const stageLabels: Record<Stage, string> = {
  'not-started': 'Not started',
  drafting: 'Drafting',
  peer: 'Peer check',
  community: 'Community review',
  advanced: 'Advanced checks',
  complete: 'Complete',
};

const advancedChecks: Status[] = ['linguist_check', 'theological_check', 'consultant_check'];

const statusByStage: Record<Exclude<Stage, 'advanced'>, Status> = {
  'not-started': 'not_started',
  drafting: 'draft',
  peer: 'peer_check',
  community: 'community_review',
  complete: 'complete',
};

/** Verses in a reference like "Mark 4:1–20". */
export function versesIn(reference: string): number {
  const range = /:(\d+)\s*[–-]\s*(\d+)/.exec(reference);
  return range ? Math.max(1, Number(range[2]) - Number(range[1]) + 1) : 1;
}

/** A pericope as the workflow sees it. */
export function unitOf(row: Pericope): WorkUnit {
  const status =
    row.stage === 'advanced'
      ? advancedChecks[Math.min(2, row.checksDone ?? 0)]
      : statusByStage[row.stage];
  return { status, versesDone: row.versesDone, totalVerses: versesIn(row.reference) };
}

export function fillsOf(row: Pericope): RingFills {
  return ringFills(unitOf(row));
}

/** The line under a cover and the ring's name, like "Drafting · 3 of 5 verses". */
export function statusLine(row: Pericope): string {
  const label = stageLabels[row.stage];
  if (row.stage === 'drafting')
    return `${label} · ${row.versesDone ?? 0} of ${versesIn(row.reference)} verses`;
  if (row.stage === 'advanced') return `${label} · ${row.checksDone ?? 0} of 3 done`;
  return label;
}

export function percentDone(fills: RingFills): number {
  return Math.round(fillsTotal(fills) * 100);
}

export function stageSegments(rows: Pericope[]): Segment[] {
  return [...stageOrder].reverse().map(stage => ({
    stage,
    value: rows.filter(row => row.stage === stage).length,
    label: stageLabels[stage],
  }));
}

/** The bar's summary for screen readers, like "10 pericopes: 2 complete, 1 drafting". */
export function stageSummary(segments: Segment[]): string {
  const total = segments.reduce((sum, segment) => sum + segment.value, 0);
  const parts = segments
    .filter(segment => segment.value > 0)
    .map(segment => `${segment.value} ${segment.label.toLowerCase()}`);
  return total > 0 ? `${total} pericopes: ${parts.join(', ')}` : 'No pericopes';
}

/** Chapters with the given statuses, in order, and the rest not started. */
function chapters(total: number, ...runs: [Status, number][]): WorkUnit[] {
  const units = runs.flatMap(([status, count]) =>
    Array.from({ length: count }, () => ({ status, versesDone: 9, totalVerses: 25 }))
  );
  return [
    ...units,
    ...Array.from({ length: total - units.length }, () => ({ status: 'not_started' as const })),
  ];
}

/** The other books in the project. Mark's ring comes from its pericopes. */
export const otherBooks: { name: string; fills: RingFills }[] = [
  {
    name: 'Matthew',
    fills: ringFillsOf(
      chapters(28, ['complete', 2], ['consultant_check', 1], ['peer_check', 3], ['draft', 2])
    ),
  },
  { name: 'Luke', fills: ringFillsOf(chapters(24)) },
  { name: 'John', fills: ringFillsOf(chapters(21, ['community_review', 1], ['draft', 1])) },
];

export interface Take {
  id: string;
  label: string;
  length: string;
  official?: boolean;
}

export const takes: Take[] = [
  { id: 't3', label: 'Take 3', length: '1:42', official: true },
  { id: 't2', label: 'Take 2', length: '1:51' },
  { id: 't1', label: 'Take 1', length: '2:05' },
];
