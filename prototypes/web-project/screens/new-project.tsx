'use client';

import { CaretDownIcon } from '@phosphor-icons/react';
import * as React from 'react';

import { useProto } from '@/components/prototype/provider';
import { cn } from '@/registry/web/lib/cn';
import { Button } from '@/registry/web/ui/button';
import { DialogFooter } from '@/registry/web/ui/dialog';
import { Field, FieldDescription, FieldLabel } from '@/registry/web/ui/field';
import { Input } from '@/registry/web/ui/input';
import { Separator } from '@/registry/web/ui/separator';
import { toast } from '@/registry/web/ui/toaster';

import { bibleBooks, PickBooks, PickOne } from '../parts/fields';

const languages = ['English', 'Spanish', 'Quechua (Cusco)', 'Kaqchikel', 'Hausa'] as const;
const bibles = ['Berean Standard Bible', 'World English Bible', 'Reina-Valera 1909'] as const;

export function NewProjectScreen() {
  const { back } = useProto();
  const [title, setTitle] = React.useState('');
  const [sourceLanguage, setSourceLanguage] = React.useState('English');
  const [source, setSource] = React.useState('Berean Standard Bible');
  const [target, setTarget] = React.useState('');
  const [books, setBooks] = React.useState<string[]>(['Matthew', 'Mark']);
  const [month, setMonth] = React.useState('2027-06');
  const [more, setMore] = React.useState(false);
  const [pericopes, setPericopes] = React.useState('Standard');
  const [connectivity, setConnectivity] = React.useState('None');
  const ready = title.trim() !== '' && target !== '' && books.length > 0;

  return (
    <>
      <Field>
        <FieldLabel>Project title</FieldLabel>
        <Input
          placeholder='Like Living Water Initiative'
          value={title}
          onChange={event => setTitle(event.target.value)}
        />
      </Field>
      <div className='grid grid-cols-2 gap-4'>
        <Field>
          <FieldLabel>Source language</FieldLabel>
          <PickOne options={languages} value={sourceLanguage} onChange={setSourceLanguage} />
        </Field>
        <Field>
          <FieldLabel>Source Bible</FieldLabel>
          <PickOne options={bibles} value={source} onChange={setSource} />
        </Field>
      </div>
      <Field>
        <FieldLabel>Target language</FieldLabel>
        <PickOne
          options={languages.filter(language => language !== sourceLanguage)}
          placeholder='Pick a language'
          value={target}
          onChange={setTarget}
        />
      </Field>

      <Separator />

      <div className='flex flex-col gap-4'>
        <span className='text-overline text-fg-secondary'>Milestone 1 · What to do first</span>
        <div className='grid grid-cols-2 gap-4'>
          <Field>
            <FieldLabel>Books</FieldLabel>
            <PickBooks options={bibleBooks} value={books} onChange={setBooks} />
          </Field>
          <Field>
            <FieldLabel>Target (optional)</FieldLabel>
            <Input type='month' value={month} onChange={event => setMonth(event.target.value)} />
          </Field>
        </div>
        <FieldDescription>More milestones come later, on the project page.</FieldDescription>
      </div>

      <div className='flex flex-col gap-4'>
        <button
          aria-expanded={more}
          className='flex cursor-pointer items-center gap-2 self-start rounded-chip text-start text-body-sm outline-none focus-visible:ring-2 focus-visible:ring-tone-ink'
          type='button'
          onClick={() => setMore(!more)}
        >
          <span className='text-label'>More settings</span>
          {more ? null : (
            <span className='text-fg-secondary'>
              Pericope set: {pericopes} · Connectivity: {connectivity.toLowerCase()}
            </span>
          )}
          <CaretDownIcon
            aria-hidden
            className={cn('size-4 text-fg-secondary transition-transform', more && 'rotate-180')}
          />
        </button>
        {more ? (
          <div className='grid grid-cols-2 gap-4'>
            <Field>
              <FieldLabel>Pericope set</FieldLabel>
              <PickOne
                options={['Standard', 'Source Bible’s headings']}
                value={pericopes}
                onChange={setPericopes}
              />
            </Field>
            <Field>
              <FieldLabel>Connectivity</FieldLabel>
              <PickOne
                options={['None', 'Sometimes', 'Usually connected']}
                value={connectivity}
                onChange={setConnectivity}
              />
            </Field>
          </div>
        ) : null}
      </div>

      <DialogFooter>
        <Button variant='ghost' onClick={back}>
          Cancel
        </Button>
        <Button
          disabled={!ready}
          onClick={() => {
            toast.success(`${title.trim()} created`, {
              description: `Milestone 1: ${books.join(', ')}.`,
            });
            back();
          }}
        >
          Create project
        </Button>
      </DialogFooter>
    </>
  );
}
