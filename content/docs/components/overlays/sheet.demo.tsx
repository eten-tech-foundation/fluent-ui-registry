'use client';

import { Badge } from '@/registry/web/ui/badge';
import { Button } from '@/registry/web/ui/button';
import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/registry/web/ui/sheet';

// #region SheetDemo
export function SheetDemo() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant='outline'>Open details</Button>
      </SheetTrigger>
      <SheetContent closeLabel='Close'>
        <SheetHeader>
          <p className='text-overline text-fg-secondary'>Mark 1:16–20</p>
          <SheetTitle>The calling of the first disciples</SheetTitle>
          <SheetDescription>Last recorded by Amani, 2 days ago.</SheetDescription>
        </SheetHeader>
        <SheetBody className='flex flex-col gap-3'>
          <div className='flex items-center justify-between'>
            <span className='text-body-sm text-fg-secondary'>Stage</span>
            <Badge tone='info'>Peer check</Badge>
          </div>
          <div className='flex items-center justify-between'>
            <span className='text-body-sm text-fg-secondary'>Takes</span>
            <span className='text-meta'>4</span>
          </div>
        </SheetBody>
        <SheetFooter>
          <SheetClose asChild>
            <Button variant='outline'>Close</Button>
          </SheetClose>
          <Button variant='solid'>Open review</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
// #endregion SheetDemo
