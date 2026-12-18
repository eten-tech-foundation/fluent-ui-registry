'use client';

import type { FlowState } from '@/components/prototype/define';

import { Home } from './home';

/** Joseph's next chapter didn't fit: the phone is too full to download it. */
const FULL: FlowState = { download: 'full', online: true };

export function HomeFullScreen() {
  return <Home pin={FULL} screen='home-full' />;
}
