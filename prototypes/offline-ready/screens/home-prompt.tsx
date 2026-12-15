'use client';

import type { FlowState } from '@/components/prototype/define';

import { Home } from './home';

/** Someone who turned automatic downloads off, before anything is on the phone. */
const PROMPT: FlowState = { auto: false, download: 'none', online: true };

export function HomePromptScreen() {
  return <Home pin={PROMPT} screen='home-prompt' />;
}
