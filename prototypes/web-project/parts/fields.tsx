'use client';

import { CaretDownIcon } from '@phosphor-icons/react';
import * as React from 'react';

import { Button } from '@/registry/web/ui/button';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/registry/web/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/registry/web/ui/select';

/** A Select over plain string options. */
export function PickOne({
  label,
  value,
  options,
  placeholder,
  onChange,
}: {
  label?: string;
  value: string;
  options: readonly string[];
  placeholder?: string;
  onChange: (value: string) => void;
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label={label}>
        <SelectValue placeholder={placeholder}>{value || undefined}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        {options.map(option => (
          <SelectItem key={option} value={option}>
            {option}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** Picks several books: a menu of checkboxes behind a field-like button. */
export function PickBooks({
  id,
  value,
  options,
  onChange,
}: {
  id?: string;
  value: string[];
  options: readonly string[];
  onChange: (value: string[]) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button className='w-full justify-between font-normal' id={id} variant='outline'>
          <span className={value.length === 0 ? 'text-fg-secondary' : undefined}>
            {value.length === 0 ? 'Pick books' : value.join(', ')}
          </span>
          <CaretDownIcon className='text-fg-secondary' />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align='start'
        className='max-h-72 w-(--radix-dropdown-menu-trigger-width) overflow-y-auto'
      >
        {options.map(book => (
          <DropdownMenuCheckboxItem
            key={book}
            checked={value.includes(book)}
            onCheckedChange={on =>
              onChange(
                on
                  ? options.filter(option => option === book || value.includes(option))
                  : value.filter(item => item !== book)
              )
            }
            onSelect={event => event.preventDefault()}
          >
            {book}
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** The Bible's books, in order, for the pickers. */
export const bibleBooks = [
  'Genesis',
  'Ruth',
  'Psalms',
  'Jonah',
  'Matthew',
  'Mark',
  'Luke',
  'John',
  'Acts',
  'Romans',
  'Galatians',
  'Ephesians',
  'Philippians',
  'James',
] as const;
