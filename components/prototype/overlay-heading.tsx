'use client';

import * as React from 'react';

/** What an overlay screen shows in its title bar, when it differs from the flow's title. */
export interface OverlayHeading {
  title?: string;
  description?: string;
}

export const OverlayHeadingContext = React.createContext<
  ((heading: OverlayHeading) => void) | null
>(null);

/**
 * Sets the sheet or dialog's title and description from inside the screen, like "Assign Mark 14"
 * for the chapters picked. The flow's title stays the screen's name on the canvas and in the panel.
 */
export function useOverlayHeading(heading: OverlayHeading) {
  const set = React.useContext(OverlayHeadingContext);
  const { title, description } = heading;
  React.useLayoutEffect(() => {
    set?.({ title, description });
    // One overlay can replace another in the same sheet; the next one starts from the flow's title.
    return () => set?.({});
  }, [set, title, description]);
}
