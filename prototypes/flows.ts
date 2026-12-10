import type { Flow } from '@/components/prototype/define';

import { mobileOfflineFlow } from './mobile-offline/flow';
import { webProjectFlow } from './web-project/flow';

/** Every prototype's flow, without its screens, for routes and tests that only read the graph. */
export const flows: Flow[] = [mobileOfflineFlow, webProjectFlow];
