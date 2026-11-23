'use client';

import { Button } from '@/registry/web/ui/button';
import { toast, Toaster } from '@/registry/web/ui/toaster';

// #region ToasterDemo
export function ToasterDemo() {
  return (
    <>
      <div className='flex flex-wrap gap-3'>
        <Button variant='outline' onClick={() => toast('Take saved')}>
          Save take
        </Button>
        <Button
          variant='outline'
          onClick={() =>
            toast('Pericope moved to peer check', {
              description: 'Mark 1:16–20',
              action: { label: 'Undo', onClick: () => {} },
            })
          }
        >
          Move stage
        </Button>
        <Button tone='danger' variant='soft' onClick={() => toast.error('Upload failed')}>
          Fail upload
        </Button>
      </div>
      <Toaster />
    </>
  );
}
// #endregion ToasterDemo
