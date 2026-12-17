'use client';

import { FreeSpaceScreen } from './free-space';

/** The same sheet opened from Download Mark: removing goes back there so the download can go ahead. */
export function FreeSpaceBookScreen() {
  return <FreeSpaceScreen doneLink='free-space-book.download' />;
}
