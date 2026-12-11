'use client';

import { Avatar, AvatarFallback, AvatarImage, AvatarStack } from '@/registry/web/ui/avatar';

import { reviewers } from '../mobile-sample';

// #region AvatarDemo
export function AvatarDemo() {
  return (
    <div className='flex items-center gap-3'>
      <Avatar size='sm'>
        <AvatarFallback>AM</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarImage alt='Amani' src='https://i.pravatar.cc/80?img=12' />
        <AvatarFallback>AM</AvatarFallback>
      </Avatar>
      <Avatar size='lg'>
        <AvatarFallback>JN</AvatarFallback>
      </Avatar>
      <Avatar size='xl'>
        <AvatarFallback>RW</AvatarFallback>
      </Avatar>
    </div>
  );
}
// #endregion AvatarDemo

// #region AvatarFacesDemo
export function AvatarFacesDemo() {
  return (
    <div className='flex items-center gap-4 rounded-card bg-bg-default p-5' data-mode='accent'>
      {reviewers.map(name => (
        <Avatar key={name} label={name} name={name} size='xl' />
      ))}
    </div>
  );
}
// #endregion AvatarFacesDemo

// #region AvatarRingsDemo
export function AvatarRingsDemo() {
  return (
    <div className='flex items-center gap-5 rounded-card bg-bg-default p-5' data-mode='accent'>
      <Avatar name='Naomi' ring='none' size='lg' />
      <Avatar name='Joseph' ring='gap' size='lg' />
      <Avatar name='Grace' ring='selected' size='lg' />
      <Avatar name='Amani' ring='recording' size='lg' />
      <Avatar ring='selected'>
        <AvatarFallback>JN</AvatarFallback>
      </Avatar>
    </div>
  );
}
// #endregion AvatarRingsDemo

// #region AvatarStackDemo
const team = ['Amani', 'Joseph', 'Ravi', 'Kofi', 'Tomás', 'Beatriz'];

export function AvatarStackDemo() {
  return (
    <AvatarStack max={4} overflowLabel={count => `${count} more`}>
      {team.map(name => (
        <Avatar key={name} name={name} />
      ))}
    </AvatarStack>
  );
}
// #endregion AvatarStackDemo
