'use client';

import { useOverlayHeading } from '@/components/prototype/overlay-heading';

import { mark } from '../data';
import { FreeSpaceScreen } from './free-space';

/**
 * The same sheet opened from Download Mark: Mark's own chapters stay, and removing goes back there so
 * the download can go ahead.
 */
export function FreeSpaceBookScreen() {
  useOverlayHeading({
    title: 'Free up space',
    description: `Chapters you’ve finished with, outside ${mark.name}. The ones you’re working on stay.`,
  });
  return <FreeSpaceScreen doneLink='free-space-book.download' keepBook={mark.id} />;
}
