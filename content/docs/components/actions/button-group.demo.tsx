'use client';

import { CaretDownIcon } from '@phosphor-icons/react';

import { Button } from '@/registry/web/ui/button';
import { ButtonGroup } from '@/registry/web/ui/button-group';

// #region ButtonGroupDemo
export function ButtonGroupDemo() {
  return (
    <ButtonGroup>
      <Button variant='outline'>Cancel</Button>
      <Button variant='solid'>Submit for review</Button>
    </ButtonGroup>
  );
}
// #endregion ButtonGroupDemo

// #region ButtonGroupAttached
export function ButtonGroupAttached() {
  return (
    <ButtonGroup attached>
      <Button variant='solid'>Export</Button>
      <Button variant='solid' aria-label='More export options' className='px-3'>
        <CaretDownIcon />
      </Button>
    </ButtonGroup>
  );
}
// #endregion ButtonGroupAttached
