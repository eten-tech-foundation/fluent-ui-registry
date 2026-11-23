'use client';

import { Avatar, AvatarFallback, AvatarImage, AvatarStack } from '@/registry/web/ui/avatar';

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
    </div>
  );
}
// #endregion AvatarDemo

// #region AvatarStackDemo
const team = ['AM', 'JN', 'RW', 'KO', 'TS', 'BE'];

export function AvatarStackDemo() {
  return (
    <AvatarStack max={4} overflowLabel={count => `${count} more`}>
      {team.map(initials => (
        <Avatar key={initials}>
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
      ))}
    </AvatarStack>
  );
}
// #endregion AvatarStackDemo
