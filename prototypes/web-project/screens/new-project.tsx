'use client';

import { InfoIcon } from '@phosphor-icons/react';
import * as React from 'react';

import { ProtoFlag, useFlagsShown } from '@/components/prototype/flag';
import { useProto } from '@/components/prototype/provider';
import { Button } from '@/registry/web/ui/button';
import { DialogFooter } from '@/registry/web/ui/dialog';
import { Field, FieldDescription, FieldLabel } from '@/registry/web/ui/field';
import { Input } from '@/registry/web/ui/input';
import { Separator } from '@/registry/web/ui/separator';
import { toast } from '@/registry/web/ui/toaster';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/registry/web/ui/tooltip';

import { bibleBooks, PickBooks, PickOne } from '../parts/fields';
import { type SourceChoice, SourcePicker, TargetPicker } from '../parts/language-pickers';

/** The pericope sets a project can follow. Mock data, named as in the app's API. */
const pericopeSets = [
  'Familiarization, Internalization, Articulation (FIA)',
  'Faith Comes by Hearing (FCBH)',
] as const;

/** fluent-web's three profiles, in its order, with what each does on Fluent Mobile. */
const connectivityProfiles = [
  {
    label: 'Usually connected',
    help: 'Resources load when a chapter opens. Nothing needs preparing.',
  },
  {
    label: 'Sometimes connected',
    help: 'On Wi-Fi, the app quietly downloads each translator’s assigned chapters.',
  },
  {
    label: 'Rarely connected',
    help: 'On Wi-Fi, the app asks translators to prepare their phone before going offline.',
  },
] as const;

export function NewProjectScreen() {
  const { back } = useProto();
  const [title, setTitle] = React.useState('');
  const [source, setSource] = React.useState<SourceChoice | null>(null);
  const [target, setTarget] = React.useState<string | null>(null);
  const [books, setBooks] = React.useState<string[]>(['Matthew', 'Mark']);
  const [month, setMonth] = React.useState('2027-06');
  const [pericopes, setPericopes] = React.useState('');
  const [connectivity, setConnectivity] = React.useState('');
  // Target language is backlog: with flags off the field is gone, so it isn't needed.
  const flagsShown = useFlagsShown();
  const ready =
    title.trim() !== '' &&
    source !== null &&
    (target !== null || !flagsShown) &&
    pericopes !== '' &&
    books.length > 0;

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
      <Field>
        <FieldLabel>Source Language / Bible</FieldLabel>
        <SourcePicker value={source} onChange={setSource} />
      </Field>
      <ProtoFlag
        kind='backlog'
        label='Searching target languages by name or code is new, and in the backlog.'
      >
        <Field>
          <FieldLabel>Target language</FieldLabel>
          <TargetPicker exclude={source?.language.code} value={target} onChange={setTarget} />
        </Field>
      </ProtoFlag>

      <Field>
        <FieldLabel>Pericope set</FieldLabel>
        <PickOne
          options={pericopeSets}
          placeholder='Select a pericope set'
          value={pericopes}
          onChange={setPericopes}
        />
        <FieldDescription>How each chapter is split into passages.</FieldDescription>
      </Field>
      <Field>
        <span className='flex items-center gap-1'>
          <FieldLabel>Connectivity profile (optional)</FieldLabel>
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                aria-label='About connectivity profiles'
                className='inline-flex size-5 cursor-help items-center justify-center rounded-full text-fg-secondary outline-none hover:text-fg-primary focus-visible:ring-2 focus-visible:ring-tone-ink'
                type='button'
              >
                <InfoIcon aria-hidden className='size-4' />
              </button>
            </TooltipTrigger>
            <TooltipContent className='max-w-xs'>
              <span className='flex flex-col gap-2 text-start'>
                {connectivityProfiles.map(profile => (
                  <span key={profile.label}>
                    <span className='font-semibold'>{profile.label}:</span> {profile.help}
                  </span>
                ))}
              </span>
            </TooltipContent>
          </Tooltip>
        </span>
        <PickOne
          options={connectivityProfiles.map(profile => profile.label)}
          placeholder='Select a profile'
          value={connectivity}
          onChange={setConnectivity}
        />
        <FieldDescription>How the team&apos;s phones handle working offline.</FieldDescription>
      </Field>

      <Separator />

      {flagsShown ? null : (
        // The app's dialog picks the books itself. The Milestone 1 framing and its target are
        // backlog, so with flags off only the books stay.
        <Field>
          <FieldLabel>Books</FieldLabel>
          <PickBooks options={bibleBooks} value={books} onChange={setBooks} />
        </Field>
      )}
      <ProtoFlag
        className='flex flex-col gap-4'
        kind='backlog'
        label="Milestone 1 isn't in the app's dialog yet. It may move to Add milestone."
      >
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
      </ProtoFlag>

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
