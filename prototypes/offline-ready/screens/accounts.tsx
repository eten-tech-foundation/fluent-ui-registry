'use client';

import { GearSixIcon, UserPlusIcon } from '@phosphor-icons/react';

import { Avatar, ListRow, RowCheck } from '@/components/prototype/mobile/next-skin';
import { ProtoLink } from '@/components/prototype/proto-link';

import { person } from '../data';

export function AccountsScreen() {
  return (
    <div className='flex flex-col px-2'>
      <ListRow
        leading={<Avatar name={person.name} />}
        subtitle='Living Water Initiative'
        title={person.name}
        trailing={<RowCheck />}
      />
      <ListRow icon={UserPlusIcon} title='Add account' />
      <ProtoLink link='accounts.settings'>
        <ListRow icon={GearSixIcon} title='Settings' trailing='chevron' />
      </ProtoLink>
    </div>
  );
}
