'use client';

import {
  FileTextIcon,
  MicrophoneIcon,
  ShieldCheckIcon,
  SignOutIcon,
  UserPlusIcon,
} from '@phosphor-icons/react';

import {
  BackButton,
  ListRow,
  NextHeader,
  NextScreen,
} from '@/components/prototype/mobile/next-skin';
import { ProtoLink } from '@/components/prototype/proto-link';

import { person } from '../data';
import { SectionLabel, useReadiness } from '../parts';

/** Settings, with Offline first and its row saying where the phone stands. */
export function SettingsScreen() {
  const ready = useReadiness();
  return (
    <NextScreen
      header={
        <NextHeader>
          <BackButton />
        </NextHeader>
      }
    >
      <h1 className='px-5 pt-2 pb-2 text-heading text-fg-primary'>Settings</h1>
      <div className='flex flex-col px-1'>
        <SectionLabel>Offline</SectionLabel>
        <ProtoLink link='settings.offline'>
          <ListRow icon={ready.icon} subtitle={ready.title} title='Offline' trailing='chevron' />
        </ProtoLink>
        <SectionLabel>Recording</SectionLabel>
        <ListRow icon={MicrophoneIcon} subtitle='Pericope' title='Record by' trailing='chevron' />
        <SectionLabel>Account</SectionLabel>
        <ListRow icon={UserPlusIcon} subtitle='1 of 3 on this device' title='Add account' />
        <ListRow icon={SignOutIcon} subtitle={person.name} title='Log out' />
        <SectionLabel>About</SectionLabel>
        <ListRow icon={ShieldCheckIcon} title='Privacy policy' trailing='chevron' />
        <ListRow icon={FileTextIcon} title='Terms of use' trailing='chevron' />
      </div>
    </NextScreen>
  );
}
