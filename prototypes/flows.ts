import type { Flow } from '@/components/prototype/define';

import { mobileOfflineFlow } from './mobile-offline/flow';
import { nextReviewLoopFlow } from './next-review-loop/flow';
import { offlineReadyFlow } from './offline-ready/flow';
import { orgSwitcherFlow } from './org-switcher/flow';
import { playerLabFlow } from './player-lab/flow';
import { webProjectFlow } from './web-project/flow';

/** Every prototype's flow, without its screens, for routes and tests that only read the graph. */
export const flows: Flow[] = [
  nextReviewLoopFlow,
  mobileOfflineFlow,
  offlineReadyFlow,
  webProjectFlow,
  orgSwitcherFlow,
  playerLabFlow,
];
