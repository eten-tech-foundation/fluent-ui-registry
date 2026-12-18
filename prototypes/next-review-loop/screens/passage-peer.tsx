'use client';

import { PassageScreen } from './passage';

/**
 * Ravi's passage page in Peer Check: the same hero, with Review in Record's place. He records from
 * the player: Listen opens it, and its Record switch is open to him as the assigned peer checker.
 */
export function PassagePeerScreen() {
  return <PassageScreen viewer='peer' />;
}
