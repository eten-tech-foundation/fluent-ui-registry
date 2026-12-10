'use client';

import { GearIcon, SignOutIcon, UserPlusIcon } from '@phosphor-icons/react';

import { Avatar, ListRow, RowCheck } from '@/components/prototype/mobile/next-skin';
import { ProtoLink } from '@/components/prototype/proto-link';
import { useProto } from '@/components/prototype/provider';

import { accounts, maxAccounts } from '../data';

/**
 * After Fluent Mobile's Accounts sheet: this phone's accounts, then Add account, Settings, the legal
 * pages and Log out. Only Settings goes anywhere in this prototype.
 */
export function AccountsScreen() {
  const { back } = useProto();
  const [active] = accounts;
  return (
    <div className='flex flex-col gap-2'>
      {accounts.map(account => (
        <ListRow
          aria-label={
            account === active ? `${account.name}, signed in` : `Switch to ${account.name}`
          }
          aria-pressed={account === active}
          key={account.email}
          leading={<Avatar initials={account.initials} />}
          subtitle={account.email}
          title={account.name}
          trailing={account === active ? <RowCheck /> : null}
          onClick={back}
        />
      ))}
      <ListRow
        icon={UserPlusIcon}
        subtitle={`${accounts.length} of ${maxAccounts} on this device`}
        title='Add account'
      />
      <ProtoLink link='accounts.settings'>
        <ListRow icon={GearIcon} title='Settings' trailing='chevron' />
      </ProtoLink>
      <ListRow title='Privacy Policy' trailing='chevron' />
      <ListRow title='Terms of Use' trailing='chevron' />
      <ListRow icon={SignOutIcon} subtitle={active?.name} title='Log out' />
    </div>
  );
}
