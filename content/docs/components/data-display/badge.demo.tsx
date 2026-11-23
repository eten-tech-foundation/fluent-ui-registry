'use client';

import { CheckIcon } from '@phosphor-icons/react';

import { Badge } from '@/registry/web/ui/badge';

// #region BadgeDemo
export function BadgeDemo() {
  return (
    <div className='flex flex-wrap items-center gap-2'>
      <Badge>Draft</Badge>
      <Badge tone='info'>In review</Badge>
      <Badge tone='success'>
        <CheckIcon weight='bold' />
        Approved
      </Badge>
      <Badge tone='warning'>Needs audio</Badge>
      <Badge tone='danger'>Blocked</Badge>
    </div>
  );
}
// #endregion BadgeDemo

// #region BadgeVariants
export function BadgeVariants() {
  return (
    <div className='flex flex-wrap items-center gap-2'>
      <Badge variant='soft'>Soft</Badge>
      <Badge variant='solid'>Solid</Badge>
      <Badge variant='outline'>Outline</Badge>
      <Badge tone='danger' variant='solid'>
        3
      </Badge>
    </div>
  );
}
// #endregion BadgeVariants
