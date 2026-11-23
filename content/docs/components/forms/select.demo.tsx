'use client';

import { Field, FieldLabel } from '@/registry/web/ui/field';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '@/registry/web/ui/select';

// #region SelectDemo
export function SelectDemo() {
  return (
    <Field className='w-full max-w-xs'>
      <FieldLabel>Stage</FieldLabel>
      <Select defaultValue='peer'>
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value='drafting'>Drafting</SelectItem>
          <SelectItem value='peer'>Peer check</SelectItem>
          <SelectItem value='community'>Community review</SelectItem>
          <SelectItem value='advanced'>Advanced checks</SelectItem>
        </SelectContent>
      </Select>
    </Field>
  );
}
// #endregion SelectDemo

// #region SelectGroups
export function SelectGroups() {
  return (
    <Select>
      <SelectTrigger aria-label='Book' className='max-w-xs'>
        <SelectValue placeholder='Choose a book' />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Gospels</SelectLabel>
          <SelectItem value='mat'>Matthew</SelectItem>
          <SelectItem value='mrk'>Mark</SelectItem>
          <SelectItem value='luk'>Luke</SelectItem>
          <SelectItem value='jhn'>John</SelectItem>
        </SelectGroup>
        <SelectSeparator />
        <SelectGroup>
          <SelectLabel>History</SelectLabel>
          <SelectItem value='act'>Acts</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
// #endregion SelectGroups
