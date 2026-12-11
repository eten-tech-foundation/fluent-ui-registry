'use client';

import { useState } from 'react';

import { Button } from '@/registry/web/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/registry/web/ui/dialog';
import { Field, FieldDescription, FieldLabel } from '@/registry/web/ui/field';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/registry/web/ui/select';

import {
  type Chapter,
  chapterList,
  drafterLocked,
  firstName,
  type Member,
  peerCheckerLocked,
} from './data';

/** Who keeps their person, and why, in a sentence. Empty when every chapter can change. */
function keeps(locked: Chapter[], all: Chapter[], role: string, past: string): string | undefined {
  if (locked.length === 0) return undefined;
  if (locked.length === all.length)
    return `${past} is done, so the ${role} stays${all.length > 1 ? ' on each' : ''}.`;
  return `${chapterList(locked)} ${locked.length === 1 ? 'keeps its' : 'keep their'} ${role}; ${past.toLowerCase()} is done there.`;
}

export interface Assignment {
  drafter: string;
  peerChecker: string;
}

/**
 * Fluent's assign rules: both people, never the same one, and each locks once their part is
 * done. A chapter past a lock keeps its person while the rest of the selection changes.
 */
export function AssignDialog({
  chapters,
  translators,
  onAssign,
  onUnassign,
  onClose,
}: {
  chapters: Chapter[];
  translators: Member[];
  onAssign: (assignment: Assignment) => void;
  onUnassign: () => void;
  onClose: () => void;
}) {
  const first = chapters.find(chapter => chapter.drafter || chapter.peerChecker);
  const [drafter, setDrafter] = useState(first?.drafter ?? '');
  const [peerChecker, setPeerChecker] = useState(first?.peerChecker ?? '');

  const draftersLocked = chapters.filter(drafterLocked);
  const checkersLocked = chapters.filter(peerCheckerLocked);
  const drafterFrozen = draftersLocked.length === chapters.length;
  const checkerFrozen = checkersLocked.length === chapters.length;
  const canUnassign =
    draftersLocked.length === 0 && chapters.some(chapter => chapter.drafter || chapter.peerChecker);
  const enough = translators.length >= 2;

  return (
    <Dialog open onOpenChange={open => (open ? undefined : onClose())}>
      <DialogContent closeLabel='Close'>
        <DialogHeader>
          <DialogTitle>Assign {chapterList(chapters)}</DialogTitle>
          <DialogDescription>
            The drafter records and writes the chapter. The peer checker goes over it next.
          </DialogDescription>
        </DialogHeader>
        {enough ? (
          <>
            <Field>
              <FieldLabel>Drafter</FieldLabel>
              <Select disabled={drafterFrozen} value={drafter} onValueChange={setDrafter}>
                <SelectTrigger>
                  <SelectValue placeholder='Choose a translator' />
                </SelectTrigger>
                <SelectContent>
                  {translators
                    .filter(member => member.initials !== peerChecker)
                    .map(member => (
                      <SelectItem key={member.initials} value={member.initials}>
                        {member.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              <FieldDescription>
                {keeps(draftersLocked, chapters, 'drafter', 'Drafting') ??
                  'Locked once the chapter goes to peer check.'}
              </FieldDescription>
            </Field>
            <Field>
              <FieldLabel>Peer checker</FieldLabel>
              <Select disabled={checkerFrozen} value={peerChecker} onValueChange={setPeerChecker}>
                <SelectTrigger>
                  <SelectValue placeholder='Choose a translator' />
                </SelectTrigger>
                <SelectContent>
                  {translators
                    .filter(member => member.initials !== drafter)
                    .map(member => (
                      <SelectItem key={member.initials} value={member.initials}>
                        {member.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              <FieldDescription>
                {keeps(checkersLocked, chapters, 'peer checker', 'Peer check') ??
                  'Locked once the chapter goes to community review.'}
              </FieldDescription>
            </Field>
          </>
        ) : (
          <p className='text-body-sm text-fg-secondary'>
            A chapter needs two translators, one to draft and one to check. Add another translator
            to the project first.
          </p>
        )}
        <DialogFooter>
          {canUnassign ? (
            <Button className='me-auto' variant='ghost' onClick={onUnassign}>
              Unassign
            </Button>
          ) : null}
          <Button variant='ghost' onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant='solid'
            disabled={!enough || !drafter || !peerChecker || checkerFrozen}
            onClick={() => onAssign({ drafter, peerChecker })}
          >
            {drafter && peerChecker
              ? `Assign ${firstName(drafter)} and ${firstName(peerChecker)}`
              : 'Assign'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
