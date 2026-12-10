'use client';

import * as React from 'react';

import { useOverlayHeading } from '@/components/prototype/overlay-heading';
import { Button } from '@/registry/web/ui/button';
import { DialogFooter } from '@/registry/web/ui/dialog';
import { Field, FieldDescription, FieldError, FieldLabel } from '@/registry/web/ui/field';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/registry/web/ui/select';
import { toast } from '@/registry/web/ui/toaster';

import {
  addAssignments,
  type Chapter,
  chapterList,
  chapterName,
  drafterLocked,
  firstName,
  memberName,
  members,
  peerCheckerLocked,
  statusLabels,
} from '../data';
import { useProject } from '../parts/use-project';

const translators = members.filter(member => member.role === 'translator');

function both(count: number): string {
  return count === 2 ? 'both' : `all ${count}`;
}

/** Ends a sentence on a name like "Luis M." without doubling its period. */
function sentenceEnd(text: string): string {
  return text.endsWith('.') ? text : `${text}.`;
}

function stageName(chapter: Chapter): string {
  return statusLabels[chapter.status].toLowerCase();
}

/** The hint under Drafter: when it locks, or which chapters it applies to. */
function drafterHint(open: Chapter[], locked: Chapter[]): string {
  if (open.length === 0) {
    return locked.length === 1
      ? `Locked: ${chapterName(locked[0]!)} is past drafting.`
      : 'Locked: these chapters are past drafting.';
  }
  if (locked.length === 0) {
    return open.length === 1
      ? 'Locked once the chapter goes to peer check.'
      : `Applies to ${both(open.length)}. Locked once each chapter goes to peer check.`;
  }
  return `Applies to ${chapterList(open)}. ${chapterList(locked)}’s drafter is locked: it’s in ${stageName(locked[0]!)}.`;
}

function peerHint(chapters: Chapter[]): string {
  return chapters.length === 1
    ? 'Locked once the chapter goes to community review.'
    : `Applies to ${both(chapters.length)}. Locked once each chapter goes to community review.`;
}

export function AssignScreen() {
  const { chapters: all, assignments, state, setState, back } = useProject();
  const ids = String(state.assigning ?? '')
    .split(',')
    .filter(Boolean);
  const chapters = all.filter(chapter => ids.includes(chapter.id) && !peerCheckerLocked(chapter));
  const draftOpen = chapters.filter(chapter => !drafterLocked(chapter));
  const draftLocked = chapters.filter(drafterLocked);
  const first = chapters[0];

  const [drafter, setDrafter] = React.useState(
    () => draftOpen[0]?.drafter ?? draftLocked[0]?.drafter ?? 'AR'
  );
  const [peerChecker, setPeerChecker] = React.useState(() => first?.peerChecker ?? 'SP');

  const names = chapterList(chapters);
  const single = chapters.length === 1;
  const title = `Assign ${names}`;
  const lockedFirst = draftLocked[0];
  const description = !lockedFirst
    ? undefined
    : single
      ? `${names} is in ${stageName(lockedFirst)}. You can change who peer checks it; the drafter is locked.`
      : `${chapterList(draftLocked)} is already in ${stageName(lockedFirst)}, so its drafter stays ${sentenceEnd(memberName(lockedFirst.drafter))} Each pick applies to the chapters it can.`;
  useOverlayHeading({ title, description });

  // Nobody peer checks their own draft.
  const clash =
    (draftOpen.length > 0 && drafter === peerChecker) ||
    draftLocked.some(chapter => chapter.drafter === peerChecker);

  const action = !single
    ? title
    : draftOpen.length === 0
      ? `Assign ${firstName(peerChecker)}`
      : `Assign ${firstName(drafter)} and ${firstName(peerChecker)}`;

  if (!first) {
    return (
      <p className='text-body-sm text-fg-secondary'>
        These chapters are past community review, so their people are set.
      </p>
    );
  }

  return (
    <>
      <Field>
        <FieldLabel>Drafter</FieldLabel>
        <Select disabled={draftOpen.length === 0} value={drafter} onValueChange={setDrafter}>
          <SelectTrigger>
            <SelectValue>{memberName(drafter)}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {translators.map(member => (
              <SelectItem key={member.initials} value={member.initials}>
                {member.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <FieldDescription>{drafterHint(draftOpen, draftLocked)}</FieldDescription>
      </Field>
      <Field invalid={clash}>
        <FieldLabel>Peer checker</FieldLabel>
        <Select value={peerChecker} onValueChange={setPeerChecker}>
          <SelectTrigger>
            <SelectValue>{memberName(peerChecker)}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {translators.map(member => (
              <SelectItem key={member.initials} value={member.initials}>
                {member.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {clash ? (
          <FieldError>Pick someone other than the drafter to peer check.</FieldError>
        ) : (
          <FieldDescription>{peerHint(chapters)}</FieldDescription>
        )}
      </Field>
      <DialogFooter>
        <Button variant='ghost' onClick={back}>
          Cancel
        </Button>
        <Button
          disabled={clash}
          onClick={() => {
            setState({
              assignments: addAssignments(
                assignments,
                chapters.map(chapter => chapter.id),
                drafter,
                peerChecker
              ),
              rail: single ? first.id : '',
            });
            toast.success(`${names} assigned`, {
              description: draftOpen.some(chapter => chapter.status === 'not_started')
                ? `${firstName(drafter)} can start drafting.`
                : undefined,
            });
            back();
          }}
        >
          {action}
        </Button>
      </DialogFooter>
    </>
  );
}
