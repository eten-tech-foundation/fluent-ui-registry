'use client';

import { MicrophoneIcon, PlayIcon } from '@phosphor-icons/react';
import { useState } from 'react';

import { Avatar, AvatarFallback } from '@/registry/web/ui/avatar';
import { Badge } from '@/registry/web/ui/badge';
import { Button } from '@/registry/web/ui/button';
import { CategoryTag } from '@/registry/web/ui/category-tag';
import { Field, FieldDescription, FieldLabel } from '@/registry/web/ui/field';
import { IconButton } from '@/registry/web/ui/icon-button';
import type { Stage } from '@/registry/web/ui/segmented-bar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/registry/web/ui/select';
import { Separator } from '@/registry/web/ui/separator';
import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/registry/web/ui/sheet';
import { Switch } from '@/registry/web/ui/switch';
import { Textarea } from '@/registry/web/ui/textarea';
import { toast } from '@/registry/web/ui/toaster';

import { genres, type Pericope, personName, stageLabels, stageOrder, takes } from './data';

export function PericopeSheet({
  row,
  onClose,
  onChange,
}: {
  row: Pericope | undefined;
  onClose: () => void;
  onChange: (id: string, patch: Partial<Pericope>) => void;
}) {
  const [note, setNote] = useState('');
  const [community, setCommunity] = useState(false);

  return (
    <Sheet open={row !== undefined} onOpenChange={open => (open ? undefined : onClose())}>
      <SheetContent closeLabel='Close'>
        {row ? (
          <>
            <SheetHeader>
              <p className='text-overline text-fg-secondary'>{row.reference}</p>
              <SheetTitle>{row.title}</SheetTitle>
              <SheetDescription>Updated {row.updated}.</SheetDescription>
            </SheetHeader>
            <SheetBody className='flex flex-col gap-6'>
              <div className='flex flex-wrap items-center gap-2'>
                <CategoryTag color={genres[row.genre].color}>{genres[row.genre].label}</CategoryTag>
                {row.takes > 0 ? <Badge tone='success'>Has an official take</Badge> : null}
              </div>

              <Field>
                <FieldLabel>Stage</FieldLabel>
                <Select
                  value={row.stage}
                  onValueChange={value => {
                    onChange(row.id, { stage: value as Stage });
                    toast.success(`Moved to ${stageLabels[value as Stage]}`);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {stageOrder.map(stage => (
                      <SelectItem key={stage} value={stage}>
                        {stageLabels[stage]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              <section className='flex flex-col gap-3'>
                <h3 className='text-overline text-fg-secondary'>Team</h3>
                {row.assignees.length === 0 ? (
                  <p className='text-body-sm text-fg-secondary'>No one is assigned yet.</p>
                ) : (
                  row.assignees.map(initials => (
                    <div key={initials} className='flex items-center gap-3'>
                      <Avatar size='sm'>
                        <AvatarFallback>{initials}</AvatarFallback>
                      </Avatar>
                      <span className='text-body-sm'>{personName(initials)}</span>
                    </div>
                  ))
                )}
              </section>

              <Separator />

              <section className='flex flex-col gap-2'>
                <div className='flex items-center justify-between'>
                  <h3 className='text-overline text-fg-secondary'>Takes</h3>
                  <Button size='sm' variant='soft'>
                    <MicrophoneIcon />
                    Record
                  </Button>
                </div>
                {row.takes === 0 ? (
                  <p className='text-body-sm text-fg-secondary'>Nothing recorded yet.</p>
                ) : (
                  takes.map(take => (
                    <div
                      key={take.id}
                      className='flex items-center gap-3 rounded-control px-2 py-1.5 hover:bg-surface-default'
                    >
                      <IconButton label={`Play ${take.label}`} size='sm' variant='soft'>
                        <PlayIcon weight='fill' />
                      </IconButton>
                      <span className='text-label'>{take.label}</span>
                      <span className='text-meta text-fg-secondary tabular-nums'>
                        {take.length}
                      </span>
                      {take.official ? (
                        <Badge className='ml-auto' variant='outline'>
                          Official
                        </Badge>
                      ) : null}
                    </div>
                  ))
                )}
              </section>

              <Separator />

              <Field>
                <FieldLabel>Note for the consultant</FieldLabel>
                <Textarea
                  placeholder='What should they listen for?'
                  value={note}
                  onChange={event => setNote(event.target.value)}
                />
                <FieldDescription>Only the consultant and reviewers see notes.</FieldDescription>
              </Field>

              <Field className='flex-row items-center justify-between gap-4'>
                <FieldLabel>Ask for a community review next</FieldLabel>
                <Switch checked={community} onCheckedChange={setCommunity} />
              </Field>
            </SheetBody>
            <SheetFooter>
              <SheetClose asChild>
                <Button variant='ghost'>Cancel</Button>
              </SheetClose>
              <Button
                onClick={() => {
                  toast.success('Saved', { description: `${row.reference} is up to date.` });
                  onClose();
                }}
              >
                Save
              </Button>
            </SheetFooter>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
