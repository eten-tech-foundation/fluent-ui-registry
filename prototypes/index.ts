import type { Prototype } from '@/components/prototype/define';

import { mobileOffline } from './mobile-offline';
import { nextReviewLoop } from './next-review-loop';
import { offlineReady } from './offline-ready';
import { orgSwitcher } from './org-switcher';
import { playerLab } from './player-lab';
import { webProject } from './web-project';

/** Every prototype with its screens. Keep the order in step with `flows.ts`. */
export const prototypes: Prototype[] = [
  nextReviewLoop,
  mobileOffline,
  offlineReady,
  webProject,
  orgSwitcher,
  playerLab,
];
