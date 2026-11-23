'use client';

import { Field, FieldDescription, FieldLabel } from '@/registry/web/ui/field';
import { Textarea } from '@/registry/web/ui/textarea';

// #region TextareaDemo
export function TextareaDemo() {
  return (
    <Field className='w-full max-w-md'>
      <FieldLabel>Note for the consultant</FieldLabel>
      <Textarea placeholder='What should they listen for?' />
      <FieldDescription>The box grows as you type.</FieldDescription>
    </Field>
  );
}
// #endregion TextareaDemo
