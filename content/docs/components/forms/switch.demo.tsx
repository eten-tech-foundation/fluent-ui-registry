'use client';

import { CircleIcon, HeadphonesIcon, UserSoundIcon } from '@phosphor-icons/react';
import * as React from 'react';

import { Field, FieldDescription, FieldLabel } from '@/registry/web/ui/field';
import { Key } from '@/registry/web/ui/key';
import { Switch } from '@/registry/web/ui/switch';

// #region SwitchDemo
export function SwitchDemo() {
  return (
    <Field className='w-full max-w-sm flex-row items-start justify-between gap-6'>
      <div className='flex flex-col gap-0.5'>
        <FieldLabel>Auto-play next take</FieldLabel>
        <FieldDescription>Keep listening without pressing play.</FieldDescription>
      </div>
      <Switch defaultChecked />
    </Field>
  );
}
// #endregion SwitchDemo

// #region SwitchHardwareDemo
export function SwitchHardwareDemo() {
  const [recordMode, setRecordMode] = React.useState(false);
  const [recording, setRecording] = React.useState(false);
  return (
    <div className='flex flex-col gap-3 rounded-card bg-bg-default p-5' data-mode='hardware'>
      <div className='flex items-center gap-3 text-fg-secondary [&>svg]:size-5'>
        <HeadphonesIcon aria-hidden />
        <Switch
          aria-label='Record mode'
          checked={recordMode}
          disabled={recording}
          onCheckedChange={setRecordMode}
          variant='hardware'
        />
        <UserSoundIcon aria-hidden />
      </div>
      <p className='text-meta text-fg-secondary'>
        {recording
          ? 'Recording a take · stop to switch to Listen'
          : recordMode
            ? 'Record mode'
            : 'Listen mode'}
      </p>
      {recordMode ? (
        <Key
          active={recording}
          announceLatched={false}
          className='w-[135px]'
          label={recording ? 'Stop recording' : 'Record'}
          onClick={() => setRecording(r => !r)}
        >
          <CircleIcon className='text-accent-record' weight='fill' />
        </Key>
      ) : null}
    </div>
  );
}
// #endregion SwitchHardwareDemo
