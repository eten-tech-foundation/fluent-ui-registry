'use client';

import { CaretDownIcon, CheckCircleIcon, DotsThreeIcon, XIcon } from '@phosphor-icons/react';
import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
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
import { Tabs, TabsList, TabsTrigger } from '@/registry/web/ui/tabs';
import { toast } from '@/registry/web/ui/toaster';
import { VerseMark } from '@/registry/web/ui/verse-text';

import {
  findingGroups,
  findings,
  questions,
  type RailTab,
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
  /** Consultant check: the sign-off tab and its ticks. */
  signOffTicks?: ReadonlySet<string>;
  onSignOff?: (id: string, ticked: boolean) => void;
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
}: StageRailProps) {
  const open = hasFindings ? openFindings(checks) : [];
  return (
    <aside
      aria-label='Resources and checks'
      className='sticky top-6 flex max-h-[calc(100dvh-8rem)] flex-col overflow-hidden rounded-card bg-surface-raised shadow-floating'
    >
      <div className='flex items-center gap-2 border-b border-border-subtle ps-4 pe-2'>
        <Tabs className='min-w-0 flex-1' value={tab} onValueChange={next => onTab(next as RailTab)}>
          <TabsList aria-label='Rail'>
            <TabsTrigger value='resources'>Resources</TabsTrigger>
            <TabsTrigger value='checks'>
              Checks{open.length > 0 ? ` ${open.length}` : ''}
            </TabsTrigger>
            {signOffTicks ? <TabsTrigger value='signoff'>Sign-off</TabsTrigger> : null}
          </TabsList>
        </Tabs>
        <IconButton label='Close' size='sm' variant='ghost' onClick={onClose}>
          <XIcon />
        </IconButton>
      </div>
      <div className='flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4'>
        {tab === 'resources' ? <Resources /> : null}
        {tab === 'checks' ? (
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

function Resources() {
  const [kind, setKind] = React.useState('Questions');
  return (
    <>
      <div className='flex flex-wrap gap-1'>
        {resourceKinds.map(item => (
          <Button
            aria-pressed={kind === item}
            className={cn(kind === item && 'bg-tone-tint text-tone-ink')}
            data-tone={kind === item ? 'info' : undefined}
            key={item}
            size='sm'
            variant='ghost'
            onClick={() => setKind(item)}
          >
            {item}
          </Button>
        ))}
      </div>
      {kind === 'Questions' ? (
        questions.map(item => (
          <section
            className='flex flex-col gap-1 rounded-box border border-border-subtle bg-surface-default p-4'
            key={item.question}
          >
            <span className='text-meta text-fg-secondary'>
              v{item.verse} · Translation question
            </span>
            <h3 className='text-label'>{item.question}</h3>
            <p className='text-body-sm text-fg-secondary'>{item.answer}</p>
          </section>
        ))
      ) : (
        <p className='text-body-sm text-fg-secondary'>
          {kind} for Mark 14:24 aren’t in this prototype.
        </p>
      )}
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
