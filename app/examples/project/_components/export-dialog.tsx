'use client';

import { DownloadSimpleIcon } from '@phosphor-icons/react';
import { useState } from 'react';

import { Button } from '@/registry/web/ui/button';
import { Checkbox } from '@/registry/web/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/registry/web/ui/dialog';
import { Field, FieldDescription, FieldLabel } from '@/registry/web/ui/field';
import { toast } from '@/registry/web/ui/toaster';

import { books, type Chapter } from './data';

/** Fluent exports each book as USFM, with only its completed chapters. */
export function ExportDialog({ chapters, book }: { chapters: Chapter[]; book?: string }) {
  const completed = (name: string) =>
    chapters.filter(chapter => chapter.book === name && chapter.status === 'complete').length;
  const ready = books.filter(name => completed(name) > 0);
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<Set<string>>(
    () => new Set(book ? ready.filter(name => name === book) : ready)
  );

  function toggle(name: string, on: boolean) {
    setPicked(previous => {
      const next = new Set(previous);
      if (on) next.add(name);
      else next.delete(name);
      return next;
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant='outline'>
          <DownloadSimpleIcon />
          Export
        </Button>
      </DialogTrigger>
      <DialogContent closeLabel='Close'>
        <DialogHeader>
          <DialogTitle>Export as USFM</DialogTitle>
          <DialogDescription>
            Each book downloads as its own file, with only its completed chapters.
          </DialogDescription>
        </DialogHeader>
        <ul className='flex flex-col gap-3'>
          {books.map(name => {
            const count = completed(name);
            return (
              <li key={name}>
                <Field className='flex-row items-start gap-2.5'>
                  <Checkbox
                    checked={picked.has(name)}
                    disabled={count === 0}
                    onCheckedChange={value => toggle(name, value === true)}
                  />
                  <div className='flex flex-col gap-0.5'>
                    <FieldLabel>{name}</FieldLabel>
                    <FieldDescription>
                      {count === 0
                        ? 'No completed chapters yet'
                        : `${count} completed ${count === 1 ? 'chapter' : 'chapters'}`}
                    </FieldDescription>
                  </div>
                </Field>
              </li>
            );
          })}
        </ul>
        <DialogFooter>
          <Button variant='ghost' onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button
            variant='solid'
            disabled={picked.size === 0}
            onClick={() => {
              toast.success(
                `Exporting ${picked.size} ${picked.size === 1 ? 'book' : 'books'} as USFM`
              );
              setOpen(false);
            }}
          >
            Export
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
