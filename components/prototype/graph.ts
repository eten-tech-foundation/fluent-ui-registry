import type { Flow, LinkDef, NoteDef } from './define';

/** Link kinds a person can click through. Related links only mark a coupling. */
export function isNavigable(link: LinkDef): boolean {
  return link.kind !== 'related';
}

export function isOverlay(flow: Flow, screenId: string): boolean {
  return Boolean(flow.screens[screenId]?.presentation);
}

/** The screen drawn underneath: an overlay's `over` screen, or the screen itself. */
export function baseOf(flow: Flow, screenId: string): string {
  const screen = flow.screens[screenId];
  return screen?.presentation && screen.over ? screen.over : screenId;
}

/** Leaving an overlay for another screen closes it, so it never sits in the middle of a stack. */
function withoutOpenOverlay(flow: Flow, stack: readonly string[]): string[] {
  const top = stack.at(-1);
  return top && isOverlay(flow, top) ? stack.slice(0, -1) : [...stack];
}

function push(flow: Flow, stack: readonly string[], screenId: string): string[] {
  const next = withoutOpenOverlay(flow, stack);
  const over = flow.screens[screenId]?.over;
  if (isOverlay(flow, screenId) && over && next.at(-1) !== over) next.push(over);
  next.push(screenId);
  return next;
}

/**
 * A believable history for jumping straight to a screen: the steps before it in the first flow
 * that has it, so Back still goes somewhere.
 */
export function pathTo(flow: Flow, screenId: string): string[] {
  for (const { steps } of flow.flows) {
    const index = steps.indexOf(screenId);
    if (index === -1) continue;
    return steps.slice(0, index + 1).reduce<string[]>((stack, step) => push(flow, stack, step), []);
  }
  return push(flow, [], screenId);
}

export function findLink(flow: Flow, linkId: string): LinkDef {
  const link = flow.links.find(candidate => candidate.id === linkId);
  if (!link) throw new Error(`Prototype "${flow.id}" has no link "${linkId}".`);
  return link;
}

/** The stack after following a declared link. */
export function follow(flow: Flow, stack: readonly string[], linkId: string): string[] {
  const link = findLink(flow, linkId);
  if (!isNavigable(link)) {
    throw new Error(`"${linkId}" is a related link in "${flow.id}"; nothing navigates along it.`);
  }
  return push(flow, stack, link.to);
}

/** Opens a root from the chrome. A root already in the history is returned to, not stacked again. */
export function goRoot(flow: Flow, stack: readonly string[], screenId: string): string[] {
  if (!flow.roots?.includes(screenId)) {
    throw new Error(`"${screenId}" isn't a root of prototype "${flow.id}".`);
  }
  const next = withoutOpenOverlay(flow, stack);
  const index = next.indexOf(screenId);
  return index === -1 ? [...next, screenId] : next.slice(0, index + 1);
}

export function back(stack: readonly string[]): string[] {
  return stack.length > 1 ? stack.slice(0, -1) : [...stack];
}

export function linksFrom(flow: Flow, screenId: string): LinkDef[] {
  return flow.links.filter(link => link.from === screenId);
}

export function linksTo(flow: Flow, screenId: string): LinkDef[] {
  return flow.links.filter(link => link.to === screenId);
}

export function notesOn(flow: Flow, screenId: string): NoteDef[] {
  return (flow.notes ?? []).filter(note => note.on === screenId);
}

/** The notes that keep a screen from being agreed: its open questions and todos. */
export function openNotesOn(flow: Flow, screenId: string): NoteDef[] {
  return notesOn(flow, screenId).filter(note => note.kind === 'question' || note.kind === 'todo');
}

/** Who wrote the notes and how many each, most first. */
export function noteAuthors(notes: readonly NoteDef[]): { name: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const note of notes) counts.set(note.by, (counts.get(note.by) ?? 0) + 1);
  return [...counts]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

/** The notes by the day they were written, newest day first, each day in the flow's order. */
export function notesByDay(notes: readonly NoteDef[]): { date: string; notes: NoteDef[] }[] {
  const days = new Map<string, NoteDef[]>();
  for (const note of notes) days.set(note.date, [...(days.get(note.date) ?? []), note]);
  return [...days].sort(([a], [b]) => b.localeCompare(a)).map(([date, notes]) => ({ date, notes }));
}

export interface Gaps {
  /** Screens marked as not built. */
  stubs: string[];
  /** Screens nothing leads to: not the first screen, not a root, and no clickable link in. */
  orphans: string[];
  notes: NoteDef[];
  related: LinkDef[];
  conditional: LinkDef[];
}

export function findGaps(flow: Flow): Gaps {
  const ids = Object.keys(flow.screens);
  const reachable = new Set([
    flow.initialScreen,
    ...(flow.roots ?? []),
    ...flow.links.filter(isNavigable).map(link => link.to),
  ]);
  return {
    stubs: ids.filter(id => flow.screens[id]?.stub),
    orphans: ids.filter(id => !reachable.has(id)),
    notes: [...(flow.notes ?? [])],
    related: flow.links.filter(link => link.kind === 'related'),
    conditional: flow.links.filter(link => link.kind === 'conditional'),
  };
}
