'use client';

import * as React from 'react';

import { useProto } from '@/components/prototype/provider';
import { Button } from '@/registry/web/ui/button';
import { Checkbox } from '@/registry/web/ui/checkbox';
import { DialogFooter } from '@/registry/web/ui/dialog';
import { Field, FieldLabel } from '@/registry/web/ui/field';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/registry/web/ui/select';
import { toast } from '@/registry/web/ui/toaster';

import { chapters, me, members, nameOf } from '../data';

const open = chapters.filter(row => row.assignee === null);

export function AssignScreen() {
  const { back } = useProto();
  const id = React.useId();
  const [picked, setPicked] = React.useState<ReadonlySet<number>>(
    () => new Set(open.map(row => row.chapter))
  );
  const [drafter, setDrafter] = React.useState('');

  return (
    <>
      <fieldset className='flex flex-col gap-2.5'>
        <legend className='mb-2.5 text-label'>Chapters</legend>
        {open.map(row => (
          <div className='flex items-center gap-3' key={row.chapter}>
            <Checkbox
              checked={picked.has(row.chapter)}
              id={`${id}-${row.chapter}`}
              onCheckedChange={checked => {
                const next = new Set(picked);
                if (checked) next.add(row.chapter);
                else next.delete(row.chapter);
                setPicked(next);
              }}
            />
            <label className='flex-1 text-body' htmlFor={`${id}-${row.chapter}`}>
              Mark {row.chapter}
            </label>
            <span className='text-meta text-fg-secondary tabular-nums'>{row.verses[1]} verses</span>
          </div>
        ))}
      </fieldset>
      <Field>
        <FieldLabel>Drafter</FieldLabel>
        <Select value={drafter} onValueChange={setDrafter}>
          <SelectTrigger>
            <SelectValue placeholder='Choose a translator' />
          </SelectTrigger>
          <SelectContent>
            {members.map(member => (
              <SelectItem key={member.initials} value={member.initials}>
                {member.initials === me.initials ? `${member.name} (you)` : member.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      <DialogFooter>
        <Button variant='ghost' onClick={back}>
          Cancel
        </Button>
        <Button
          variant='solid'
          disabled={picked.size === 0 || !drafter}
          onClick={() => {
            toast.success(`Assigned ${picked.size} ${picked.size === 1 ? 'chapter' : 'chapters'}`, {
              description: `${nameOf(drafter)} drafts next.`,
            });
            back();
          }}
        >
          Assign
        </Button>
      </DialogFooter>
    </>
  );
}
