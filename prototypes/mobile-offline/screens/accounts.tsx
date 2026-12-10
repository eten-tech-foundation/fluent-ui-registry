'use client';

import { CheckIcon, PlusIcon } from '@phosphor-icons/react';

import { useProto } from '@/components/prototype/provider';
import { Avatar, AvatarFallback } from '@/registry/web/ui/avatar';
import { Button } from '@/registry/web/ui/button';
import { toast } from '@/registry/web/ui/toaster';

import { accounts } from '../data';

export function AccountsScreen() {
  const { back } = useProto();
  return (
    <div className='flex flex-col gap-1 pb-2'>
      {accounts.map((account, index) => (
        <button
          className='flex cursor-pointer items-center gap-3 rounded-box px-2 py-3 text-start hover:bg-surface-default focus-visible:ring-2 focus-visible:ring-tone-ink focus-visible:outline-none'
          key={account.project}
          type='button'
          onClick={() =>
            index === 0 ? back() : toast.info('Switching accounts isn’t in this prototype')
          }
        >
          <Avatar>
            <AvatarFallback>{account.initials}</AvatarFallback>
          </Avatar>
          <span className='flex min-w-0 flex-1 flex-col'>
            <span className='truncate text-label'>{account.name}</span>
            <span className='truncate text-body-sm text-fg-secondary'>{account.project}</span>
          </span>
          {index === 0 ? <CheckIcon className='size-5 text-accent-primary' /> : null}
        </button>
      ))}
      <Button
        className='mt-2 self-start'
        variant='ghost'
        onClick={() => toast.info('Adding an account isn’t in this prototype')}
      >
        <PlusIcon />
        Add an account
      </Button>
    </div>
  );
}
