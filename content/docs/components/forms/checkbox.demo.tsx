'use client';

import * as React from 'react';

import { Checkbox } from '@/registry/web/ui/checkbox';
import { Field, FieldLabel } from '@/registry/web/ui/field';

// #region CheckboxDemo
export function CheckboxDemo() {
  return (
    <Field className='flex-row items-center gap-2.5'>
      <Checkbox defaultChecked />
      <FieldLabel>Notify me when a check is done</FieldLabel>
    </Field>
  );
}
// #endregion CheckboxDemo

// #region CheckboxGroup
const books = ['Matthew', 'Mark', 'Luke', 'John'];

export function CheckboxGroup() {
  const [selected, setSelected] = React.useState<string[]>(['Mark']);
  const all = selected.length === books.length;
  const some = selected.length > 0 && !all;

  return (
    <div className='flex flex-col gap-2.5'>
      <Field className='flex-row items-center gap-2.5'>
        <Checkbox
          checked={all ? true : some ? 'indeterminate' : false}
          onCheckedChange={checked => setSelected(checked === true ? books : [])}
        />
        <FieldLabel>All Gospels</FieldLabel>
      </Field>
      {books.map(book => (
        <Field key={book} className='flex-row items-center gap-2.5 pl-7'>
          <Checkbox
            checked={selected.includes(book)}
            onCheckedChange={checked =>
              setSelected(current =>
                checked === true ? [...current, book] : current.filter(b => b !== book)
              )
            }
          />
          <FieldLabel className='font-normal'>{book}</FieldLabel>
        </Field>
      ))}
    </div>
  );
}
// #endregion CheckboxGroup
