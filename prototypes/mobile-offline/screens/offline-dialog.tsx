'use client';

import { ProtoLink } from '@/components/prototype/proto-link';
import { useProto } from '@/components/prototype/provider';
import { Button } from '@/registry/web/ui/button';
import { DialogFooter } from '@/registry/web/ui/dialog';

export function OfflineDialogScreen() {
  const { back } = useProto();
  return (
    <DialogFooter>
      <Button variant='ghost' onClick={back}>
        OK
      </Button>
      <ProtoLink link='offline.prepare'>
        <Button variant='soft'>Prepare for offline</Button>
      </ProtoLink>
    </DialogFooter>
  );
}
