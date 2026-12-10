'use client';

import * as React from 'react';

/** Syllable bursts with pauses between phrases, like Fluent Mobile's gallery recordings. */
export function speech(count: number, seed = 0): number[] {
  return Array.from({ length: count }, (_, i) => {
    const t = (i + seed * 37) * 0.37;
    if (Math.sin(t * 0.9) < -0.6) return 0.04;
    return Math.min(1, Math.abs(Math.sin(t * 7.3)) * (0.35 + 0.65 * Math.abs(Math.sin(t * 1.7))));
  });
}

/** Calls `tick` every 100ms while `on`, like the recorder's level samples. */
export function useTicker(on: boolean, tick: () => void) {
  const latest = React.useRef(tick);
  React.useEffect(() => {
    latest.current = tick;
  });
  React.useEffect(() => {
    if (!on) return;
    const timer = setInterval(() => latest.current(), 100);
    return () => clearInterval(timer);
  }, [on]);
}

/** Mark 14:17–21, the verses Range Review's gallery demo reads. */
export const reviewScript =
  '17 When it was evening he came with the twelve. 18 As they sat and were eating, Jesus said, “Most certainly I tell you, one of you will betray me—he who eats with me.” 19 They began to be sorrowful, and to ask him one by one, “Surely not I?”';

export const reviewers = ['Naomi', 'Joseph', 'Grace', 'Amani'];
