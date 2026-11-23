'use client';

import * as React from 'react';

import { Field, FieldDescription, FieldError, FieldLabel } from '@/registry/web/ui/field';
import { Input } from '@/registry/web/ui/input';

// #region FieldDemo
export function FieldDemo() {
  return (
    <Field className='w-full max-w-sm'>
      <FieldLabel>Project name</FieldLabel>
      <Input placeholder='Swahili Gospels' />
      <FieldDescription>Shown to everyone on the team.</FieldDescription>
    </Field>
  );
}
// #endregion FieldDemo

// #region FieldInvalid
export function FieldInvalid() {
  const [code, setCode] = React.useState('swh-');
  const invalid = !/^[a-z]{3}$/.test(code);
  return (
    <Field className='w-full max-w-sm' invalid={invalid}>
      <FieldLabel>Language code</FieldLabel>
      <Input value={code} onChange={event => setCode(event.target.value)} />
      <FieldDescription>Three lowercase letters, like swh.</FieldDescription>
      <FieldError>Use three letters with no punctuation.</FieldError>
    </Field>
  );
}
// #endregion FieldInvalid
