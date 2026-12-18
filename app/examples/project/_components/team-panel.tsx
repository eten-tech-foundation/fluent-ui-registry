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

import {
  type Chapter,
  chapterList,
  firstName,
  me,
  type Member,
  openWork,
  project,
  type Role,
  roles,
} from './data';

const roleHelp: Record<Role, string> = {
  manager: 'Assigns chapters and manages the team.',
  translator: 'Can draft or peer check the chapters they’re given.',
  observer: 'Can read every chapter, but not change them.',
};

function InviteDialog({ onInvite }: { onInvite: (member: Member) => void }) {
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
        <Button variant='solid' size='sm'>
          <UserPlusIcon />
          Invite
        </Button>
      </DialogTrigger>
      <DialogContent closeLabel='Close'>
        <form noValidate className='flex flex-col gap-5' onSubmit={submit}>
          <DialogHeader>
            <DialogTitle>Invite to {project.name}</DialogTitle>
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
            <FieldDescription>{roleHelp[role]}</FieldDescription>
          </Field>
          <DialogFooter>
            <Button type='button' variant='ghost' onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button variant='solid' type='submit'>
              Send invite
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function TeamPanel({
  team,
  chapters,
  onChange,
  onShowChapters,
}: {
  team: Member[];
  chapters: Chapter[];
  onChange: (team: Member[]) => void;
  onShowChapters: (member: Member) => void;
}) {
  const translators = team.filter(member => member.role === 'translator').length;

  function workOf(member: Member): Chapter[] {
    return openWork(member.initials, chapters);
  }

  return (
    <div className='flex flex-col gap-4'>
      <div className='flex items-center justify-between gap-4'>
        <p className='text-body-sm text-fg-secondary'>
          {team.length} people · {translators} translators
          {translators < 2 ? '. Assigning a chapter needs two.' : ''}
        </p>
        <InviteDialog onInvite={member => onChange([...team, member])} />
      </div>
      <ul className='divide-y divide-border-subtle rounded-card border border-border-subtle bg-surface-highlight'>
        {team.map(member => {
          const own = member.initials === me;
          const work = workOf(member);
          return (
            <li key={member.initials + member.name} className='flex items-center gap-4 px-4 py-3'>
              <Avatar>
                <AvatarFallback>{member.initials}</AvatarFallback>
              </Avatar>
              <div className='flex min-w-0 flex-1 flex-col'>
                <span className='flex items-center gap-2 text-label'>
                  {member.name}
                  {own ? <Badge>You</Badge> : null}
                </span>
                <span className='text-meta text-fg-secondary'>
                  {work.length > 0
                    ? `On ${work.length} ${work.length === 1 ? 'chapter' : 'chapters'}`
                    : `${member.name.toLowerCase().replace(' ', '.')}@example.org`}
                </span>
              </div>
              {own ? (
                <span className='w-36 text-body-sm'>{roles[member.role]}</span>
              ) : (
                <Select
                  value={member.role}
                  onValueChange={value =>
                    onChange(
                      team.map(item => (item === member ? { ...item, role: value as Role } : item))
                    )
                  }
                >
                  <SelectTrigger aria-label={`Role for ${member.name}`} className='w-36' size='sm'>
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
              )}
              {own ? (
                <span className='size-8' />
              ) : (
                <AlertDialog>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <AlertDialogTrigger asChild>
                        <IconButton label={`Remove ${member.name}`} size='sm'>
                          <TrashIcon />
                        </IconButton>
                      </AlertDialogTrigger>
                    </TooltipTrigger>
                    <TooltipContent>Remove from project</TooltipContent>
                  </Tooltip>
                  <AlertDialogContent>
                    {work.length > 0 ? (
                      <>
                        <AlertDialogHeader>
                          <AlertDialogTitle>
                            Reassign {firstName(member.initials)}’s chapters first
                          </AlertDialogTitle>
                          <AlertDialogDescription>
                            {firstName(member.initials)} is drafting or checking {chapterList(work)}
                            . Give those to someone else, then remove them.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Not now</AlertDialogCancel>
                          <AlertDialogAction onClick={() => onShowChapters(member)}>
                            Show their chapters
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </>
                    ) : (
                      <>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Remove {member.name}?</AlertDialogTitle>
                          <AlertDialogDescription>
                            They lose access to {project.name} right away.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Keep</AlertDialogCancel>
                          <AlertDialogAction
                            tone='danger'
                            onClick={() => {
                              onChange(team.filter(item => item !== member));
                              toast(`${member.name} was removed`);
                            }}
                          >
                            Remove
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </>
                    )}
                  </AlertDialogContent>
                </AlertDialog>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
