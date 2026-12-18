'use client';

import * as React from 'react';

import { ProtoFlag } from '@/components/prototype/flag';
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
  const [books, setBooks] = React.useState<string[]>(['Acts']);
  // A one-book milestone is named after its book until someone names it.
  const [typed, setTyped] = React.useState<string | null>(null);
  const name = typed ?? (books.length === 1 ? books[0]! : '');
  const [month, setMonth] = React.useState('');

  return (
    <>
      <Field>
        <FieldLabel>Name</FieldLabel>
        <Input
          placeholder='Name the books together, like Gospels'
          value={name}
          onChange={event => setTyped(event.target.value)}
        />
        <FieldDescription>
          Usually one book, named after it. Give it a name when it holds several.
        </FieldDescription>
      </Field>
      <div className='grid grid-cols-2 gap-4'>
        <Field>
          <FieldLabel>Books</FieldLabel>
          <PickBooks options={open} value={books} onChange={setBooks} />
        </Field>
        <ProtoFlag kind='backlog' label="Milestones have no target date in the app's data yet.">
          <Field>
            <FieldLabel>Target (optional)</FieldLabel>
            <Input type='month' value={month} onChange={event => setMonth(event.target.value)} />
          </Field>
        </ProtoFlag>
      </div>
      <FieldDescription>Books already in a milestone aren’t listed.</FieldDescription>
      <ProtoFlag kind='backlog' label="Milestones have no order in the app's data yet.">
        <FieldDescription>
          Drag milestones on the project page to change the order.
        </FieldDescription>
      </ProtoFlag>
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
