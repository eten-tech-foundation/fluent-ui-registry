'use client';

import { TrashIcon, UserPlusIcon } from '@phosphor-icons/react';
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
import { Avatar, AvatarFallback } from '@/registry/web/ui/avatar';
import { Badge } from '@/registry/web/ui/badge';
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
import { Field, FieldDescription, FieldError, FieldLabel } from '@/registry/web/ui/field';
import { IconButton } from '@/registry/web/ui/icon-button';
import { Input } from '@/registry/web/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/registry/web/ui/select';
import { toast } from '@/registry/web/ui/toaster';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/registry/web/ui/tooltip';

import { me, type Person, people, type Role, roles } from './data';

function InviteDialog({ onInvite }: { onInvite: (person: Person) => void }) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<Role>('translator');
  const [tried, setTried] = useState(false);
  const invalid = tried && !/^\S+@\S+\.\S+$/.test(email);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setTried(true);
    if (!/^\S+@\S+\.\S+$/.test(email)) return;
    const name = email.split('@')[0] ?? email;
    onInvite({ initials: name.slice(0, 2).toUpperCase(), name, role });
    toast.success('Invite sent', { description: email });
    setOpen(false);
    setEmail('');
    setTried(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size='sm'>
          <UserPlusIcon />
          Invite
        </Button>
      </DialogTrigger>
      <DialogContent closeLabel='Close'>
        <form noValidate className='flex flex-col gap-5' onSubmit={submit}>
          <DialogHeader>
            <DialogTitle>Invite to Swahili Gospels</DialogTitle>
            <DialogDescription>
              They join with the role you pick, and you can change it later.
            </DialogDescription>
          </DialogHeader>
          <Field invalid={invalid}>
            <FieldLabel>Email</FieldLabel>
            <Input
              placeholder='name@example.org'
              type='email'
              value={email}
              onChange={event => setEmail(event.target.value)}
            />
            <FieldError>Enter an email address, like name@example.org.</FieldError>
          </Field>
          <Field>
            <FieldLabel>Role</FieldLabel>
            <Select value={role} onValueChange={value => setRole(value as Role)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(roles) as Role[]).map(value => (
                  <SelectItem key={value} value={value}>
                    {roles[value]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldDescription>
              Consultants can approve a pericope for the next stage.
            </FieldDescription>
          </Field>
          <Field className='flex-row items-center gap-2.5'>
            <Checkbox defaultChecked />
            <FieldLabel>Send a welcome message</FieldLabel>
          </Field>
          <DialogFooter>
            <Button type='button' variant='ghost' onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type='submit'>Send invite</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function TeamPanel() {
  const [team, setTeam] = useState<Person[]>(people);

  return (
    <div className='flex flex-col gap-4'>
      <div className='flex items-center justify-between'>
        <p className='text-body-sm text-fg-secondary'>{team.length} people on this project</p>
        <InviteDialog onInvite={person => setTeam(previous => [...previous, person])} />
      </div>
      <ul className='divide-y divide-border-subtle rounded-box border border-border-subtle bg-surface-highlight'>
        {team.map(person => (
          <li key={person.initials + person.name} className='flex items-center gap-4 px-4 py-3'>
            <Avatar>
              <AvatarFallback>{person.initials}</AvatarFallback>
            </Avatar>
            <div className='flex min-w-0 flex-1 flex-col'>
              <span className='flex items-center gap-2 text-label'>
                {person.name}
                {person.initials === me ? <Badge>You</Badge> : null}
              </span>
              <span className='text-meta text-fg-secondary'>
                {person.name.toLowerCase().replace(' ', '.')}@example.org
              </span>
            </div>
            <Select
              value={person.role}
              onValueChange={value =>
                setTeam(previous =>
                  previous.map(item => (item === person ? { ...item, role: value as Role } : item))
                )
              }
            >
              <SelectTrigger aria-label={`Role for ${person.name}`} className='w-36' size='sm'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(roles) as Role[]).map(value => (
                  <SelectItem key={value} value={value}>
                    {roles[value]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <AlertDialog>
              <Tooltip>
                <TooltipTrigger asChild>
                  <AlertDialogTrigger asChild>
                    <IconButton
                      disabled={person.initials === me}
                      label={`Remove ${person.name}`}
                      size='sm'
                    >
                      <TrashIcon />
                    </IconButton>
                  </AlertDialogTrigger>
                </TooltipTrigger>
                <TooltipContent>Remove from project</TooltipContent>
              </Tooltip>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Remove {person.name}?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Their takes stay on the project. They lose access right away.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Keep</AlertDialogCancel>
                  <AlertDialogAction
                    tone='danger'
                    onClick={() => {
                      setTeam(previous => previous.filter(item => item !== person));
                      toast(`${person.name} was removed`);
                    }}
                  >
                    Remove
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </li>
        ))}
      </ul>
    </div>
  );
}
