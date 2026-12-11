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

// #region TextareaReading
export function TextareaReading() {
  return (
    <Field className='w-full max-w-md'>
      <FieldLabel>Mark 14:22</FieldLabel>
      <Textarea
        defaultValue='While they were eating, Jesus took bread, and when he had given thanks, he broke it.'
        size='reading'
      />
    </Field>
  );
}
// #endregion TextareaReading
