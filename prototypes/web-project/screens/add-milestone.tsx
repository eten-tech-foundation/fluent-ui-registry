'use client';

import * as React from 'react';

import { useProto } from '@/components/prototype/provider';
import { Button } from '@/registry/web/ui/button';
import { DialogFooter } from '@/registry/web/ui/dialog';
import { Field, FieldDescription, FieldLabel } from '@/registry/web/ui/field';
import { Input } from '@/registry/web/ui/input';
import { toast } from '@/registry/web/ui/toaster';

import { milestones } from '../data';
import { bibleBooks, PickBooks } from '../parts/fields';

/** Books already in a milestone aren't offered. */
const planned = new Set(milestones.flatMap(milestone => milestone.books));
const open = bibleBooks.filter(book => !planned.has(book));

export function AddMilestoneScreen() {
  const { back } = useProto();
  const [name, setName] = React.useState(`Milestone ${milestones.length + 1}`);
  const [books, setBooks] = React.useState<string[]>(['Acts']);
  const [month, setMonth] = React.useState('');

  return (
    <>
      <Field>
        <FieldLabel>Name</FieldLabel>
        <Input value={name} onChange={event => setName(event.target.value)} />
      </Field>
      <div className='grid grid-cols-2 gap-4'>
        <Field>
          <FieldLabel>Books</FieldLabel>
          <PickBooks options={open} value={books} onChange={setBooks} />
        </Field>
        <Field>
          <FieldLabel>Target (optional)</FieldLabel>
          <Input type='month' value={month} onChange={event => setMonth(event.target.value)} />
        </Field>
      </div>
      <FieldDescription>
        Books already in a milestone aren’t listed. Drag milestones on the project page to change
        the order.
      </FieldDescription>
      <DialogFooter>
        <Button variant='ghost' onClick={back}>
          Cancel
        </Button>
        <Button
          disabled={name.trim() === '' || books.length === 0}
          onClick={() => {
            toast.success(`${name.trim()} added`, { description: books.join(', ') });
            back();
          }}
        >
          Add milestone
        </Button>
      </DialogFooter>
    </>
  );
}
