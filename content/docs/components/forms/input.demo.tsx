'use client';

import { MagnifyingGlassIcon } from '@phosphor-icons/react';

import { Input } from '@/registry/web/ui/input';

// #region InputDemo
export function InputDemo() {
  return <Input aria-label='Title' className='max-w-sm' placeholder='Untitled pericope' />;
}
// #endregion InputDemo

// #region InputSearch
export function InputSearch() {
  return (
    <div className='relative w-full max-w-sm'>
      <MagnifyingGlassIcon className='pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-fg-secondary' />
      <Input
        aria-label='Search projects'
        className='pl-10'
        placeholder='Search projects'
        type='search'
      />
    </div>
  );
}
// #endregion InputSearch

// #region InputStates
export function InputStates() {
  return (
    <div className='flex w-full max-w-sm flex-col gap-3'>
      <Input aria-label='Small' placeholder='Small' size='sm' />
      <Input aria-label='Medium' placeholder='Medium' />
      <Input aria-label='Large' placeholder='Large, for touch' size='lg' />
      <Input aria-label='Disabled' disabled placeholder='Disabled' />
      <Input aria-invalid aria-label='Invalid' defaultValue='Invalid value' />
    </div>
  );
}
// #endregion InputStates
