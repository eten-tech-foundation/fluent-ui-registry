'use client';

import { HardDriveIcon, SignOutIcon, TrashIcon, UserPlusIcon } from '@phosphor-icons/react';
import * as React from 'react';

import {
  LegacyDestructiveRow,
  LegacyHairline,
  LegacyNavigationRow,
  LegacyScreen,
  LegacySectionLabel,
  LegacySegmentedRow,
  LegacyStackHeader,
  LegacyToggleRow,
} from '@/components/prototype/mobile/legacy';
import { ProtoLink } from '@/components/prototype/proto-link';
import { useProto } from '@/components/prototype/provider';

/*
 * fluent-mobile src/app/screens/SettingsScreen.tsx, still on the Legacy look. Clear cache, Add
 * user and Log out leave the prototype (a system alert, the sign-in flow), so they do nothing here.
 */

const sectionCard =
  'w-full overflow-hidden rounded-[24px] border border-border-rim bg-surface-default';

type DraftingUnit = 'verse' | 'pericope';

const draftingUnits = [
  { label: 'Verse', value: 'verse' },
  { label: 'Pericope', value: 'pericope' },
] as const;

export function SettingsScreen() {
  const { stack, back, goRoot } = useProto();
  const [overCellular, setOverCellular] = React.useState(false);
  const [draftingUnit, setDraftingUnit] = React.useState<DraftingUnit>('verse');

  return (
    <LegacyScreen
      className='flex flex-col gap-4 p-4'
      header={
        <LegacyStackHeader
          title='Settings'
          // Mobile always lands on Home: Settings is a drawer sibling of the stack.
          onBack={() => (stack.length > 1 ? back() : goRoot('home'))}
        />
      }
    >
      <section className='flex flex-col gap-2'>
        <LegacySectionLabel>Offline</LegacySectionLabel>
        <div className='-mx-4 bg-surface-default'>
          <LegacyHairline />
          <ProtoLink link='settings.prepare'>
            <LegacyNavigationRow
              icon={<HardDriveIcon className='text-fg-primary' />}
              subtitle='Download resources and manage device storage'
              title='Prepare for Offline'
            />
          </ProtoLink>
          <LegacyHairline />
          <div className='flex flex-col gap-3 px-4 py-3'>
            <div className={sectionCard}>
              <LegacyToggleRow
                checked={overCellular}
                label='Upload/Download over cellular'
                subtitle="Use mobile data to upload recordings when WiFi isn't available."
                title='Upload/Download over cellular'
                onCheckedChange={setOverCellular}
              />
            </div>
            <div className={sectionCard}>
              <LegacySegmentedRow
                options={draftingUnits}
                subtitle='Choose whether a passage is recorded one verse at a time or as a whole pericope.'
                title='Drafting unit'
                value={draftingUnit}
                onValueChange={setDraftingUnit}
              />
            </div>
          </div>
          <LegacyHairline />
        </div>
        <div className='mt-3 overflow-hidden rounded-[24px] bg-surface-default'>
          <LegacyDestructiveRow icon={<TrashIcon />} title='Clear cache' />
        </div>
      </section>
      <section className='flex flex-col gap-2'>
        <LegacySectionLabel>Account</LegacySectionLabel>
        <div className={sectionCard}>
          <LegacyNavigationRow
            icon={<UserPlusIcon className='text-fg-primary' />}
            subtitle='Sign in with another account on this device'
            title='Add user'
          />
          <LegacyDestructiveRow
            icon={<SignOutIcon className='rtl:-scale-x-100' />}
            title='Log out'
          />
        </div>
      </section>
    </LegacyScreen>
  );
}
