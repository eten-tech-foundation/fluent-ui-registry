'use client';

import { DialogAction } from '@/components/prototype/mobile/dialog';
import { useProto } from '@/components/prototype/provider';

/** Offline, a chapter that isn't here: it's queued for when you're back, and that's said plainly. */
export function NotOnPhoneScreen() {
  const { back } = useProto();
  return <DialogAction onClick={back}>OK</DialogAction>;
}
