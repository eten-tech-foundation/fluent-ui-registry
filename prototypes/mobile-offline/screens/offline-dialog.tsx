'use client';

import { DialogAction } from '@/components/prototype/mobile/dialog';
import { ProtoLink } from '@/components/prototype/proto-link';
import { useProto } from '@/components/prototype/provider';

/**
 * A proposal: the app has no such dialog. Offline, its Download only says “The text didn’t download.”
 * Drawn with mobile's Dialog: the confirm on top, the way out under it.
 */
export function OfflineDialogScreen() {
  const { back } = useProto();
  return (
    <>
      <ProtoLink link='offline.prepare'>
        <DialogAction>Prepare for offline</DialogAction>
      </ProtoLink>
      <DialogAction quiet onClick={back}>
        Not now
      </DialogAction>
    </>
  );
}
