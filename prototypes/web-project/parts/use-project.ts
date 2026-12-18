'use client';

import * as React from 'react';

import { useFlagsShown } from '@/components/prototype/flag';
import { useProto } from '@/components/prototype/provider';

import { type Chapter, initialChapters, signedIn, withAssignments } from '../data';

export type Display = 'pericope' | 'standard';

/** The project as every screen sees it: the chapters with this session's assignments, and who's in. */
export function useProject() {
  const proto = useProto();
  const { state } = proto;
  const assignments = String(state.assignments ?? '');
  const chapters = React.useMemo<Chapter[]>(
    () => withAssignments(initialChapters, assignments),
    [assignments]
  );
  const role = state.role === 'translator' ? 'translator' : 'manager';
  // Pericope is a backlog display: with flags off, every screen shows Standard, as the app does.
  const flagsShown = useFlagsShown();
  const display: Display = flagsShown && state.display === 'pericope' ? 'pericope' : 'standard';
  return {
    ...proto,
    chapters,
    assignments,
    role,
    manager: role === 'manager',
    me: signedIn[role],
    display,
  } as const;
}
