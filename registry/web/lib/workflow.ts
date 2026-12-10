/**
 * The translation workflow. Every chapter has one status, and it only moves forward:
 * draft, peer check, community review, three advanced checks, then complete.
 */

/** A chapter's status, as the Fluent API sends it. */
export type Status =
  | 'not_started'
  | 'draft'
  | 'peer_check'
  | 'community_review'
  | 'linguist_check'
  | 'theological_check'
  | 'consultant_check'
  | 'complete';

export const statusOrder: readonly Status[] = [
  'not_started',
  'draft',
  'peer_check',
  'community_review',
  'linguist_check',
  'theological_check',
  'consultant_check',
  'complete',
];

/** A status as people see it. The three advanced checks show as one stage. */
export type Stage = 'not-started' | 'drafting' | 'peer' | 'community' | 'advanced' | 'complete';

export const stageOrder: readonly Stage[] = [
  'not-started',
  'drafting',
  'peer',
  'community',
  'advanced',
  'complete',
];

const stageByStatus: Record<Status, Stage> = {
  not_started: 'not-started',
  draft: 'drafting',
  peer_check: 'peer',
  community_review: 'community',
  linguist_check: 'advanced',
  theological_check: 'advanced',
  consultant_check: 'advanced',
  complete: 'complete',
};

export function stageOf(status: Status): Stage {
  return stageByStatus[status];
}

/** The background utility for each stage's color, for dots, bars, and columns. */
export const stageFill: Record<Stage, string> = {
  'not-started': 'bg-stage-not-started',
  drafting: 'bg-stage-drafting',
  peer: 'bg-stage-peer',
  community: 'bg-stage-community',
  advanced: 'bg-stage-advanced',
  complete: 'bg-stage-complete',
};

/**
 * The background utility for each status. A status takes its stage's color, except the three
 * advanced checks, which lighten along the blue ramp so they show apart.
 */
export const statusFill: Record<Status, string> = {
  not_started: stageFill['not-started'],
  draft: stageFill.drafting,
  peer_check: stageFill.peer,
  community_review: stageFill.community,
  linguist_check: 'bg-stage-linguist',
  theological_check: 'bg-stage-theological',
  consultant_check: 'bg-stage-consultant',
  complete: stageFill.complete,
};

/**
 * Dots, bars, and columns take a stage, or a status to show the three checks apart. The two never
 * clash: `complete` is both, with one color.
 */
export type StageOrStatus = Stage | Status;

const isStage = (value: StageOrStatus): value is Stage => stageOrder.includes(value as Stage);

/** The stage a stage or status shows as. */
export function stageOfAny(value: StageOrStatus): Stage {
  return isStage(value) ? value : stageOf(value);
}

/** The status, if a status was given rather than a stage. */
export function statusOfAny(value: StageOrStatus): Status | undefined {
  return isStage(value) ? undefined : value;
}

/** The background utility for a stage or a status. */
export function fillOf(value: StageOrStatus): string {
  return isStage(value) ? stageFill[value] : statusFill[value];
}

/**
 * Stages and statuses in workflow order, each stage just before its statuses, for stacking counts
 * that mix the two.
 */
export const fillOrder: readonly StageOrStatus[] = stageOrder.flatMap(stage => [
  stage,
  ...statusOrder.filter(status => stageOf(status) === stage && status !== stage),
]);

/** How full each of the four stages of work is, 0–1: drafting, peer, community, advanced. */
export type RingFills = readonly [number, number, number, number];

export const emptyFills: RingFills = [0, 0, 0, 0];

/** A chapter or passage. Verses only count while it is in draft. */
export interface WorkUnit {
  status: Status;
  versesDone?: number;
  totalVerses?: number;
}

const rank = (status: Status) => statusOrder.indexOf(status);

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/** How far one chapter or passage has moved through each stage of work. */
export function ringFills({ status, versesDone = 0, totalVerses = 0 }: WorkUnit): RingFills {
  const at = rank(status);
  const drafting =
    status === 'draft' ? (totalVerses > 0 ? clamp01(versesDone / totalVerses) : 0) : at > 1 ? 1 : 0;
  const advanced = clamp01((at - rank('linguist_check')) / 3);
  return [
    drafting,
    at > rank('peer_check') ? 1 : 0,
    at > rank('community_review') ? 1 : 0,
    advanced,
  ];
}

/**
 * How far a book or chapter has moved, as the average of its units. Each stage is never fuller
 * than the one before it, so the ring fills in order.
 */
export function ringFillsOf(units: readonly WorkUnit[]): RingFills {
  if (units.length === 0) return emptyFills;
  const sums = units
    .map(ringFills)
    .reduce<number[]>((total, fills) => total.map((value, i) => value + fills[i]), [0, 0, 0, 0]);
  const [drafting, peer, community, advanced] = sums.map(value => value / units.length);
  return [drafting, peer, community, advanced];
}

/** The share of all the work that is done, 0–1. */
export function fillsTotal(fills: RingFills): number {
  return fills.reduce((sum, value) => sum + value, 0) / fills.length;
}

export function isComplete(fills: RingFills): boolean {
  return fills.every(value => value >= 1);
}
