'use client';

import {
  ArrowLeftIcon,
  CaretDownIcon,
  CaretRightIcon,
  CheckCircleIcon,
  DotsThreeIcon,
  PaperPlaneRightIcon,
  XIcon,
} from '@phosphor-icons/react';
import * as React from 'react';

import { ProtoFlag, useFlagsShown } from '@/components/prototype/flag';
import { cn } from '@/registry/web/lib/cn';
import { phaseOf, stageOfAny, type Status } from '@/registry/web/lib/workflow';
import { Avatar } from '@/registry/web/ui/avatar';
import { Badge } from '@/registry/web/ui/badge';
import { Button } from '@/registry/web/ui/button';
import { Checkbox } from '@/registry/web/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/registry/web/ui/dropdown-menu';
import { IconButton } from '@/registry/web/ui/icon-button';
import { Input } from '@/registry/web/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/registry/web/ui/select';
import { StageLabel } from '@/registry/web/ui/stage-label';
import { Tabs, TabsList, TabsTrigger } from '@/registry/web/ui/tabs';
import { toast } from '@/registry/web/ui/toaster';
import { VerseMark } from '@/registry/web/ui/verse-text';

import {
  findingGroups,
  findings,
  type LiveFinding,
  personName,
  type RailTab,
  type StageNote,
  type Wording,
  resourceKinds,
  signOff,
} from './stage-data';

export interface CheckState {
  selected?: string;
  ignored: ReadonlySet<string>;
  /** Findings turned into notes for the drafter. */
  noted: ReadonlySet<string>;
  /** Groups ignored everywhere. */
  ignoredGroups: ReadonlySet<string>;
}

export interface StageRailProps {
  tab: RailTab;
  onTab: (tab: RailTab) => void;
  onClose: () => void;
  /** This stage has findings to work through. */
  hasFindings: boolean;
  checks: CheckState;
  onSelectFinding: (id: string) => void;
  onComment: (id: string) => void;
  onIgnore: (id: string) => void;
  onIgnoreGroup: (group: string) => void;
  /** This stage's notes and earlier stages', for the Notes tab. Empty hides the tab. */
  noteStages?: NoteStage[];
  onOpenNote?: (id: string, wording: Wording) => void;
  /** Drafting: what the editor's rules catch as the drafter types. */
  live?: LiveFinding[];
  onGoToVerse?: (verse: number) => void;
  /** Consultant check: the sign-off tab and its ticks. */
  signOffTicks?: ReadonlySet<string>;
  onSignOff?: (id: string, ticked: boolean) => void;
}

export interface NoteStage {
  wording: Wording;
  label: string;
  /** Colors its notes: the stage's phase, and its stage ring in the picker. */
  status: Status;
  /** The stage this page is in. Earlier stages' notes read only. */
  current: boolean;
  notes: StageNote[];
}

export function openFindings(checks: CheckState) {
  return findings.filter(
    finding => !checks.ignored.has(finding.id) && !checks.ignoredGroups.has(finding.group)
  );
}

/** Resources and Checks, and on consultant check the Sign-off list, in a floating rail. */
export function StageRail({
  tab,
  onTab,
  onClose,
  hasFindings,
  checks,
  onSelectFinding,
  onComment,
  onIgnore,
  onIgnoreGroup,
  signOffTicks,
  onSignOff,
  live = [],
  onGoToVerse,
  noteStages = [],
  onOpenNote,
}: StageRailProps) {
  const open = hasFindings ? openFindings(checks) : [];
  const count = hasFindings ? open.length : live.length;
  // The assistant is backlog: with flags off its tab is gone and the rail opens on Resources.
  const flagsShown = useFlagsShown();
  if (tab === 'assistant' && !flagsShown) tab = 'resources';
  return (
    <aside
      aria-label='Resources and checks'
      className='sticky top-6 flex max-h-[calc(100dvh-8rem)] flex-col overflow-hidden rounded-card bg-surface-raised shadow-floating'
    >
      <div className='flex items-center gap-2 border-b border-border-subtle ps-4 pe-2'>
        <Tabs className='min-w-0 flex-1' value={tab} onValueChange={next => onTab(next as RailTab)}>
          <TabsList aria-label='Rail'>
            <TabsTrigger value='resources'>Resources</TabsTrigger>
            <TabsTrigger value='checks'>Checks{count > 0 ? ` ${count}` : ''}</TabsTrigger>
            {noteStages.length > 0 ? <TabsTrigger value='notes'>Notes</TabsTrigger> : null}
            {flagsShown ? <TabsTrigger value='assistant'>Assistant</TabsTrigger> : null}
            {signOffTicks ? <TabsTrigger value='signoff'>Sign-off</TabsTrigger> : null}
          </TabsList>
        </Tabs>
        <IconButton label='Close' size='sm' variant='ghost' onClick={onClose}>
          <XIcon />
        </IconButton>
      </div>
      <div className='flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4'>
        {tab === 'resources' ? <Resources /> : null}
        {tab === 'assistant' ? <Assistant /> : null}
        {tab === 'notes' && noteStages.length > 0 ? (
          <NotesTab stages={noteStages} onOpen={onOpenNote} />
        ) : null}
        {tab === 'checks' && !hasFindings ? (
          <LiveChecks found={live} onGoToVerse={onGoToVerse} />
        ) : null}
        {tab === 'checks' && hasFindings ? (
          <Checks
            checks={checks}
            open={open}
            onComment={onComment}
            onIgnore={onIgnore}
            onIgnoreGroup={onIgnoreGroup}
            onSelect={onSelectFinding}
          />
        ) : null}
        {tab === 'signoff' && signOffTicks ? (
          <SignOff findingsOpen={open.length} ticks={signOffTicks} onTick={onSignOff} />
        ) : null}
      </div>
    </aside>
  );
}

/** The app's resource kinds as chips, each with its count for this passage. A card opens its entry. */
function Resources() {
  const [kindId, setKindId] = React.useState('tq');
  const [entryId, setEntryId] = React.useState<string | null>(null);
  const kind = resourceKinds.find(item => item.id === kindId) ?? resourceKinds[0]!;
  const entry = kind.entries.find(item => item.id === entryId);

  if (entry) {
    return (
      <article className='flex flex-col gap-3'>
        <Button
          className='-ms-3 self-start'
          size='sm'
          variant='ghost'
          onClick={() => setEntryId(null)}
        >
          <ArrowLeftIcon />
          {kind.name}
        </Button>
        <span className='text-meta text-fg-secondary'>
          Mark 14:{entry.verse} · {kind.name}
        </span>
        <h3 className='text-title'>{entry.title}</h3>
        {entry.body.map(paragraph => (
          <p className='text-body-sm' key={paragraph}>
            {paragraph}
          </p>
        ))}
      </article>
    );
  }

  return (
    <>
      <div aria-label='Resources' className='flex flex-wrap gap-1' role='group'>
        {resourceKinds.map(item => (
          <Button
            aria-pressed={kind.id === item.id}
            className={cn(kind.id === item.id && 'bg-tone-tint text-tone-ink')}
            data-tone={kind.id === item.id ? 'info' : undefined}
            key={item.id}
            size='sm'
            title={item.name}
            variant='ghost'
            onClick={() => setKindId(item.id)}
          >
            {item.label}
            {item.entries.length > 0 ? (
              <span className='text-fg-secondary'>{item.entries.length}</span>
            ) : null}
          </Button>
        ))}
      </div>
      {kind.entries.length > 0 ? (
        kind.entries.map(item => (
          <button
            className='group flex cursor-pointer items-start gap-3 rounded-box border border-border-subtle bg-surface-default p-4 text-start outline-none hover:bg-surface-highlight focus-visible:ring-2 focus-visible:ring-tone-ink'
            key={item.id}
            type='button'
            onClick={() => setEntryId(item.id)}
          >
            <span className='flex min-w-0 flex-1 flex-col gap-1'>
              <span className='text-meta text-fg-secondary'>
                v{item.verse} · {kind.name}
              </span>
              <span className='text-label'>{item.title}</span>
              <span className='text-body-sm text-fg-secondary'>{item.summary}</span>
            </span>
            <CaretRightIcon aria-hidden className='mt-1 size-4 shrink-0 text-fg-secondary' />
          </button>
        ))
      ) : (
        <p className='text-body-sm text-fg-secondary'>
          {kind.name} for Mark 14:22–25 aren’t in this prototype.
        </p>
      )}
    </>
  );
}

/**
 * Notes live with the stage they were made in. The picker opens on this stage's notes, or the latest
 * earlier stage's when this one has none, and goes back to any stage before it.
 */
function NotesTab({
  stages,
  onOpen,
}: {
  stages: NoteStage[];
  onOpen?: (id: string, wording: Wording) => void;
}) {
  const [at, setAt] = React.useState<Wording>(
    () => (stages.find(stage => stage.current) ?? stages.at(-1))!.wording
  );
  const stage = stages.find(item => item.wording === at) ?? stages[0]!;
  return (
    <>
      <Select value={at} onValueChange={value => setAt(value as Wording)}>
        <SelectTrigger
          aria-label='Notes from'
          className='bg-phase-tint shadow-[inset_0_0_0_1px_var(--phase-border)]'
          data-phase={phaseOf(stage.status)}
          data-stage={stageOfAny(stage.status)}
        >
          <SelectValue>
            <StageLabel className='text-body text-fg-primary' stage={stage.status}>
              {stage.current ? `This stage · ${stage.label}` : stage.label}
            </StageLabel>
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {[...stages].reverse().map(item => (
            <SelectItem key={item.wording} value={item.wording}>
              <StageLabel className='text-body' stage={item.status}>
                {item.current ? `This stage · ${item.label}` : item.label}
                <span className='text-fg-secondary'>
                  {' '}
                  · {item.notes.length} {item.notes.length === 1 ? 'note' : 'notes'}
                </span>
              </StageLabel>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {stage.current ? null : (
        <p
          className='text-meta text-fg-secondary'
          data-phase={phaseOf(stage.status)}
          data-stage={stageOfAny(stage.status)}
        >
          From {stage.label}. They read only now; the text may have changed since.
        </p>
      )}
      {stage.notes.map(note => (
        // A stripe in the stage's phase color says which stage a note came from.
        <button
          className='flex cursor-pointer items-start gap-3 rounded-box bg-surface-default p-3 ps-4 text-start shadow-[inset_3px_0_0_var(--phase-vivid)] inset-ring-1 inset-ring-border-subtle outline-none hover:bg-surface-highlight focus-visible:ring-2 focus-visible:ring-tone-ink rtl:shadow-[inset_-3px_0_0_var(--phase-vivid)]'
          data-phase={phaseOf(stage.status)}
          data-stage={stageOfAny(stage.status)}
          key={note.id}
          type='button'
          onClick={() => onOpen?.(note.id, stage.wording)}
        >
          <Avatar name={personName(note.author)} seed={note.author} size='sm' />
          <span className='flex min-w-0 flex-col gap-0.5'>
            <span className='text-meta text-fg-secondary'>
              {personName(note.author)} · v{note.verse}
            </span>
            <span className='line-clamp-2 text-body-sm'>{note.translation ?? note.text}</span>
          </span>
        </button>
      ))}
    </>
  );
}

const starters = [
  {
    question: 'Why “pacto” and not “alianza”?',
    answer:
      'Both are used for “covenant” in Spanish Bibles. This project’s key-term list picks “alianza”, and uses it in 14 other places, so “alianza” keeps Mark 14:24 in line with them.',
  },
  {
    question: 'What does “poured out for many” mean?',
    answer:
      'It points to Jesus’ death, given for the benefit of a great number of people. “Many” here isn’t “some but not all”.',
  },
];

/** Ask about the verse being written. A future feature, drawn so it has a place. */
function Assistant() {
  const [asked, setAsked] = React.useState<(typeof starters)[number] | null>(null);
  return (
    <ProtoFlag
      className='flex flex-col gap-3'
      kind='backlog'
      label='An assistant in the rail is a future feature.'
    >
      <span className='text-meta text-fg-secondary'>Ask about Mark 14:24</span>
      {asked ? (
        <div className='flex flex-col gap-2'>
          <p className='self-end rounded-box bg-surface-highlight px-3 py-2 text-body-sm'>
            {asked.question}
          </p>
          <p className='text-body-sm'>{asked.answer}</p>
          <Button
            className='-ms-3 self-start'
            size='sm'
            variant='ghost'
            onClick={() => setAsked(null)}
          >
            Ask something else
          </Button>
        </div>
      ) : (
        <div className='flex flex-col gap-1'>
          {starters.map(item => (
            <Button
              className='justify-start'
              key={item.question}
              size='sm'
              variant='outline'
              onClick={() => setAsked(item)}
            >
              {item.question}
            </Button>
          ))}
        </div>
      )}
      <form
        className='flex items-center gap-2'
        onSubmit={event => {
          event.preventDefault();
          toast('The assistant isn’t built in this prototype');
        }}
      >
        <Input aria-label='Ask the assistant' placeholder='Ask about this verse' />
        <IconButton label='Ask' size='sm' type='submit' variant='ghost'>
          <PaperPlaneRightIcon />
        </IconButton>
      </form>
    </ProtoFlag>
  );
}

/** Drafting: the editor's rules run as the drafter types, and anything they catch shows here. */
function LiveChecks({
  found,
  onGoToVerse,
}: {
  found: LiveFinding[];
  onGoToVerse?: (verse: number) => void;
}) {
  if (found.length === 0) {
    return (
      <p className='flex items-center gap-2 text-body-sm text-fg-secondary'>
        <CheckCircleIcon className='size-4' />
        Nothing to fix. Checks run as you type.
      </p>
    );
  }
  return (
    <>
      <p className='text-meta text-fg-secondary'>Checks run as you type.</p>
      {found.map(finding => (
        <button
          className='flex cursor-pointer flex-col gap-1 rounded-box bg-surface-default p-4 text-start inset-ring-1 inset-ring-border-subtle outline-none hover:bg-surface-highlight focus-visible:ring-2 focus-visible:ring-tone-ink'
          key={finding.id}
          type='button'
          onClick={() => onGoToVerse?.(finding.verse)}
        >
          <span className='text-meta text-fg-secondary'>
            v{finding.verse} · {finding.group}
          </span>
          <span className='text-body-sm'>{finding.text}</span>
        </button>
      ))}
    </>
  );
}

function Context({ text }: { text: string }) {
  // The flagged words sit in braces: "…mi sangre del {pacto,} que se…".
  return (
    <p className='text-body-sm'>
      {text.split(/\{([^}]+)\}/).map((part, index) =>
        index % 2 === 1 ? (
          <VerseMark key={index} kind='note'>
            {part}
          </VerseMark>
        ) : (
          <React.Fragment key={index}>{part}</React.Fragment>
        )
      )}
    </p>
  );
}

function Checks({
  checks,
  open,
  onSelect,
  onComment,
  onIgnore,
  onIgnoreGroup,
}: {
  checks: CheckState;
  open: typeof findings;
  onSelect: (id: string) => void;
  onComment: (id: string) => void;
  onIgnore: (id: string) => void;
  onIgnoreGroup: (group: string) => void;
}) {
  if (open.length === 0) {
    return (
      <p className='flex items-center gap-2 text-body-sm text-fg-secondary'>
        <CheckCircleIcon className='size-4' />
        No open findings in Mark 14.
      </p>
    );
  }
  return (
    <>
      {findingGroups.map(group => {
        const items = open.filter(finding => finding.group === group);
        if (items.length === 0) return null;
        return (
          <section className='flex flex-col gap-3' key={group}>
            <div className='flex items-center gap-2'>
              <CaretDownIcon aria-hidden className='size-3.5 text-fg-secondary' />
              <h3 className='text-label'>{group}</h3>
              <Badge tone='neutral'>{items.length}</Badge>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <IconButton
                    className='ms-auto'
                    label={`${group} options`}
                    size='sm'
                    variant='ghost'
                  >
                    <DotsThreeIcon />
                  </IconButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent align='end'>
                  <DropdownMenuItem
                    description='Stop flagging this in the whole project'
                    onSelect={() => onIgnoreGroup(group)}
                  >
                    Ignore everywhere
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            {items.map(finding => {
              const selected = checks.selected === finding.id;
              const noted = checks.noted.has(finding.id) || finding.noted;
              return (
                <section
                  className={cn(
                    'flex cursor-pointer flex-col gap-2 rounded-box bg-surface-default p-4',
                    selected
                      ? 'inset-ring-2 inset-ring-accent-primary'
                      : 'inset-ring-1 inset-ring-border-subtle'
                  )}
                  key={finding.id}
                  onClick={() => onSelect(finding.id)}
                >
                  <span className='text-meta text-fg-secondary'>Verse {finding.verse}</span>
                  <Context text={finding.context} />
                  <p className='text-body-sm text-fg-secondary'>{finding.text}</p>
                  <div className='flex items-center gap-1'>
                    <Button
                      size='sm'
                      variant='outline'
                      onClick={event => {
                        event.stopPropagation();
                        onComment(finding.id);
                      }}
                    >
                      {noted ? 'Edit note' : 'Comment'}
                    </Button>
                    <Button
                      size='sm'
                      variant='ghost'
                      onClick={event => {
                        event.stopPropagation();
                        onIgnore(finding.id);
                      }}
                    >
                      Ignore here
                    </Button>
                  </div>
                </section>
              );
            })}
          </section>
        );
      })}
    </>
  );
}

function SignOff({
  ticks,
  onTick,
  findingsOpen,
}: {
  ticks: ReadonlySet<string>;
  onTick?: (id: string, ticked: boolean) => void;
  findingsOpen: number;
}) {
  return (
    <ul className='flex flex-col gap-4'>
      {signOff.map(item => (
        <li className='flex items-start gap-3' key={item.id}>
          <Checkbox
            aria-describedby={`${item.id}-hint`}
            checked={ticks.has(item.id)}
            className='mt-0.5'
            id={`signoff-${item.id}`}
            onCheckedChange={value => onTick?.(item.id, value === true)}
          />
          <div className='flex flex-col gap-1'>
            <label className='text-label' htmlFor={`signoff-${item.id}`}>
              {item.label}
            </label>
            <span className='text-body-sm text-fg-secondary' id={`${item.id}-hint`}>
              {item.hint}
            </span>
            {'checks' in item ? (
              <span className='flex items-center gap-1.5 text-body-sm text-fg-secondary'>
                <CheckCircleIcon className='size-4' weight='fill' />
                {findingsOpen === 0
                  ? 'No open findings in Checks'
                  : `${findingsOpen} open in Checks`}
              </span>
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  );
}

export function toastIgnored(undo: () => void) {
  toast('Ignored here', { action: { label: 'Undo', onClick: undo } });
}
