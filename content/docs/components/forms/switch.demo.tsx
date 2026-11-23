'use client';

import { Field, FieldDescription, FieldLabel } from '@/registry/web/ui/field';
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
