'use client';

import { useState } from 'react';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/registry/web/ui/alert-dialog';
import { Button } from '@/registry/web/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/registry/web/ui/card';
import { Field, FieldDescription, FieldError, FieldLabel } from '@/registry/web/ui/field';
import { Input } from '@/registry/web/ui/input';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/registry/web/ui/select';
import { Switch } from '@/registry/web/ui/switch';
import { Textarea } from '@/registry/web/ui/textarea';
import { toast } from '@/registry/web/ui/toaster';

export function SettingsPanel() {
  const [name, setName] = useState('Swahili Gospels');
  const [saving, setSaving] = useState(false);
  const invalid = name.trim().length === 0;

  function save() {
    if (invalid) return;
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      toast.success('Settings saved');
    }, 800);
  }

  return (
    <div className='grid max-w-2xl gap-6'>
      <Card>
        <CardHeader>
          <CardTitle>Project</CardTitle>
          <CardDescription>Everyone on the team sees these.</CardDescription>
        </CardHeader>
        <CardContent className='flex flex-col gap-5'>
          <Field invalid={invalid}>
            <FieldLabel>Name</FieldLabel>
            <Input value={name} onChange={event => setName(event.target.value)} />
            <FieldError>A project needs a name.</FieldError>
          </Field>
          <Field>
            <FieldLabel>Language</FieldLabel>
            <Select defaultValue='swh'>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>East Africa</SelectLabel>
                  <SelectItem value='swh'>Swahili</SelectItem>
                  <SelectItem value='kik'>Kikuyu</SelectItem>
                  <SelectItem value='luo'>Dholuo</SelectItem>
                </SelectGroup>
                <SelectGroup>
                  <SelectLabel>West Africa</SelectLabel>
                  <SelectItem value='hau'>Hausa</SelectItem>
                  <SelectItem value='yor'>Yoruba</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
          <Field>
            <FieldLabel>Description</FieldLabel>
            <Textarea defaultValue='Oral drafting of the four Gospels with community checks in Nairobi and Mombasa.' />
          </Field>
        </CardContent>
        <CardFooter className='justify-end'>
          <Button disabled={invalid} isLoading={saving} loadingLabel='Saving' onClick={save}>
            Save changes
          </Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Workflow</CardTitle>
        </CardHeader>
        <CardContent className='flex flex-col gap-4'>
          <Field className='flex-row items-center justify-between gap-6'>
            <div className='flex flex-col gap-1'>
              <FieldLabel>Advance after approval</FieldLabel>
              <FieldDescription>
                Move a pericope to the next stage when its reviewer approves.
              </FieldDescription>
            </div>
            <Switch defaultChecked />
          </Field>
          <Field className='flex-row items-center justify-between gap-6'>
            <div className='flex flex-col gap-1'>
              <FieldLabel>Email the consultant</FieldLabel>
              <FieldDescription>
                Send a daily summary of pericopes waiting on them.
              </FieldDescription>
            </div>
            <Switch />
          </Field>
        </CardContent>
      </Card>

      <Card data-tone='danger'>
        <CardHeader>
          <CardTitle className='text-tone-ink'>Archive project</CardTitle>
          <CardDescription>The project goes read-only. Takes and notes are kept.</CardDescription>
        </CardHeader>
        <CardFooter>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button tone='danger' variant='outline'>
                Archive project
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Archive Swahili Gospels?</AlertDialogTitle>
                <AlertDialogDescription>
                  No one can record or review until an admin restores it.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Keep working</AlertDialogCancel>
                <AlertDialogAction tone='danger' onClick={() => toast.error('Project archived')}>
                  Archive
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardFooter>
      </Card>
    </div>
  );
}
