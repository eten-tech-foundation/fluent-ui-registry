/**
 * The translation workflow. Every chapter has one status, and it only moves forward:
 * draft, peer check, community review, the linguist, theological and consultant checks, then complete.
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

/** A status as people see it. Every status is its own stage. */
export type Stage =
  | 'not-started'
  | 'drafting'
  | 'peer'
  | 'community'
  | 'linguist'
  | 'theological'
  | 'consultant'
  | 'complete';

export const stageOrder: readonly Stage[] = [
  'not-started',
  'drafting',
  'peer',
  'community',
  'linguist',
  'theological',
  'consultant',
  'complete',
];

const stageByStatus: Record<Status, Stage> = {
  not_started: 'not-started',
  draft: 'drafting',
  peer_check: 'peer',
  community_review: 'community',
  linguist_check: 'linguist',
  theological_check: 'theological',
  consultant_check: 'consultant',
  complete: 'complete',
};

export function stageOf(status: Status): Stage {
  return stageByStatus[status];
}

/**
 * The background utility for each stage's color, for dots, bars, and columns. Drafting and peer
 * check share amber, and the three checks lighten along the blue ramp, so each phase reads as one.
 */
export const stageFill: Record<Stage, string> = {
  'not-started': 'bg-stage-not-started',
  drafting: 'bg-stage-drafting',
  peer: 'bg-stage-peer',
  community: 'bg-stage-community',
  linguist: 'bg-stage-linguist',
  theological: 'bg-stage-theological',
  consultant: 'bg-stage-consultant',
  complete: 'bg-stage-complete',
};

/** The background utility for each status: its stage's color. */
export const statusFill: Record<Status, string> = Object.fromEntries(
  statusOrder.map(status => [status, stageFill[stageOf(status)]])
) as Record<Status, string>;

/**
 * Dots, bars, and columns take a stage or a status; each status is one stage. `complete` is both,
 * with one color.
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
  return stageFill[stageOfAny(value)];
}

/**
 * Stages and statuses in workflow order, each stage just before its status, for stacking counts
 * keyed by either.
 */
export const fillOrder: readonly StageOrStatus[] = stageOrder.flatMap(stage => [
  stage,
  ...statusOrder.filter(status => stageOf(status) === stage && status !== stage),
]);

/**
 * The phase a stage belongs to, for `data-phase`: drafting and peer check are Draft, community
 * review is Review, and the three checks are Check.
 */
export type Phase = 'not-started' | 'draft' | 'review' | 'check' | 'complete';

const phaseByStage: Record<Stage, Phase> = {
  'not-started': 'not-started',
  drafting: 'draft',
  peer: 'draft',
  community: 'review',
  linguist: 'check',
  theological: 'check',
  consultant: 'check',
  complete: 'complete',
};

export function phaseOf(value: StageOrStatus): Phase {
  return phaseByStage[stageOfAny(value)];
}

/** The first status of a stage, for a ring that shows how far a stage is through the work. */
export function statusOfStage(stage: Stage): Status {
  return statusOrder.find(status => stageOf(status) === stage)!;
}

/** How full each of the four segments of work is, 0–1: drafting, peer, community, the checks. */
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
  const checks = clamp01((at - rank('linguist_check')) / 3);
  return [drafting, at > rank('peer_check') ? 1 : 0, at > rank('community_review') ? 1 : 0, checks];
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
  const [drafting, peer, community, checks] = sums.map(value => value / units.length);
  return [drafting, peer, community, checks];
}

/** The share of all the work that is done, 0–1. */
export function fillsTotal(fills: RingFills): number {
  return fills.reduce((sum, value) => sum + value, 0) / fills.length;
}

export function isComplete(fills: RingFills): boolean {
  return fills.every(value => value >= 1);
}

/** The most segments a ring draws. Past this, a ring fills as one continuous arc. */
export const MAX_SEGMENTS = 12;

/**
 * Fills for a count ring: one segment per unit, the first `done` of them full. Past
 * `MAX_SEGMENTS` units, use a continuous ring with `done / total` instead.
 */
export function countFills(done: number, total: number): number[] {
  const units = Math.max(1, Math.min(MAX_SEGMENTS, Math.round(total)));
  return Array.from({ length: units }, (_, i) => (i < done ? 1 : 0));
}
