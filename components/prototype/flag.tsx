'use client';

import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';

/**
 * - `new`: designed here but not in the app today. Planned for the release this prototype is for.
 * - `backlog`: an idea worth keeping that waits until later, like after the v2 port.
 */
export type FlagKind = 'new' | 'backlog';

export const flagLabels: Record<FlagKind, string> = { new: 'New', backlog: 'Backlog' };

const FlagsShown = React.createContext(true);

/** Set by the frame from the viewer's Flags switch. */
export const FlagsProvider = FlagsShown.Provider;

/**
 * Whether New and Backlog work is shown. Off shows the screen as the app is today, so a screen
 * that depends on flagged work (a field a form needs, a tab, a display mode) reads this to fall
 * back to what the app does.
 */
export function useFlagsShown() {
  return React.useContext(FlagsShown);
}

export interface ProtoFlagProps extends React.ComponentPropsWithoutRef<'div'> {
  kind: FlagKind;
  /** What the flag is about, shown on hover, like "Milestone 1 isn't in the app's dialog". */
  label: string;
}

/**
 * Marks part of a screen as new or backlog: a dashed outline and a tag at its top end, so a
 * reviewer can tell what the app already does from what's proposed. Turning the viewer's Flags
 * switch off removes the flagged part, so the screen shows what the app does today.
 */
export function ProtoFlag({ kind, label, className, children, ...props }: ProtoFlagProps) {
  const shown = React.useContext(FlagsShown);
  if (!shown) return null;
  return (
    <div
      className={cn(
        'relative rounded-box outline-2 outline-offset-4 outline-dashed',
        kind === 'new' ? 'outline-accent-primary/60' : 'outline-fg-secondary/50',
        className
      )}
      data-flag={kind}
      data-slot='proto-flag'
      title={`${flagLabels[kind]}: ${label}`}
      {...props}
    >
      {children}
      <span
        className={cn(
          'pointer-events-none absolute -end-1 -top-3.5 z-10 rounded-chip px-1.5 font-meta text-meta leading-5',
          kind === 'new'
            ? 'bg-accent-primary text-fg-on-accent'
            : 'bg-surface-inverse text-fg-on-inverse'
        )}
      >
        {flagLabels[kind]}
      </span>
    </div>
  );
}
