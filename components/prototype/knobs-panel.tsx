'use client';

import { ArrowSquareOutIcon, CheckIcon, CopyIcon, PlayIcon } from '@phosphor-icons/react';
import * as React from 'react';

import { Badge } from '@/registry/web/ui/badge';
import { Button } from '@/registry/web/ui/button';
import { Checkbox } from '@/registry/web/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/registry/web/ui/select';
import { Switch } from '@/registry/web/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/registry/web/ui/tabs';

import { AgreedCard } from './agreed';
import { edgeStyles } from './canvas/edges';
import {
  deviceSizes,
  type Flow,
  type FlowState,
  type LinkKind,
  linkKinds,
  type NoteDef,
} from './define';
import { findGaps, linksFrom, linksTo, noteAuthors, notesByDay, notesOn } from './graph';
import { formatNoteDate, NoteAuthorFilter, NoteAvatar, NoteByline, noteTones } from './note';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className='flex flex-col gap-3 border-b border-border-subtle px-5 py-4 last:border-b-0'>
      <h2 className='text-overline text-fg-secondary'>{title}</h2>
      {children}
    </section>
  );
}

function Row({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor?: string;
  children: React.ReactNode;
}) {
  return (
    <div className='flex min-h-8 items-center justify-between gap-3'>
      <label className='text-body-sm text-fg-primary' htmlFor={htmlFor}>
        {label}
      </label>
      {children}
    </div>
  );
}

interface KnobsPanelProps {
  flow: Flow;
  view: 'prototype' | 'canvas';
  state: FlowState;
  onStateChange: (state: FlowState) => void;
  sizeId: string;
  onSizeChange: (sizeId: string) => void;
  kinds: ReadonlySet<LinkKind>;
  onKindsChange: (kinds: ReadonlySet<LinkKind>) => void;
  showNotes: boolean;
  onShowNotesChange: (show: boolean) => void;
  /** Whether New and Backlog work shows on screens. Off removes it, to see the app as it is. */
  showFlags: boolean;
  onShowFlagsChange: (show: boolean) => void;
  selected: string | null;
  /** When the canvas selection is a variant of the selected screen, its label, like Peer check. */
  variant?: string;
  onSelect: (id: string) => void;
  onOpen: (id: string) => void;
  onCopyBrief: (id: string) => Promise<void>;
}

type PanelTab = 'scenario' | 'screen' | 'gaps';

/**
 * Three tabs: the scenario (knobs, device size, and on the canvas which links show), the screen
 * that's selected or on the stage, and the flow's gaps. Picking a frame on the canvas opens the
 * screen tab.
 */
export function KnobsPanel({
  flow,
  view,
  state,
  onStateChange,
  sizeId,
  onSizeChange,
  kinds,
  onKindsChange,
  showNotes,
  showFlags,
  onShowFlagsChange,
  onShowNotesChange,
  selected,
  variant,
  onSelect,
  onOpen,
  onCopyBrief,
}: KnobsPanelProps) {
  const id = React.useId();
  const sizes = deviceSizes[flow.device];
  const gapCount = React.useMemo(() => {
    const gaps = findGaps(flow);
    return (
      gaps.stubs.length +
      gaps.orphans.length +
      gaps.notes.length +
      gaps.related.length +
      gaps.conditional.length
    );
  }, [flow]);
  const [tab, setTab] = React.useState<PanelTab>(
    selected && view === 'canvas' ? 'screen' : 'scenario'
  );

  // A frame picked on the canvas opens its details; clicking through the prototype doesn't.
  const [lastSelected, setLastSelected] = React.useState(selected);
  if (selected !== lastSelected) {
    setLastSelected(selected);
    if (selected && view === 'canvas') setTab('screen');
  }

  return (
    <Tabs
      className='flex min-h-full flex-col'
      value={tab}
      onValueChange={next => setTab(next as PanelTab)}
    >
      <TabsList aria-label='Panel' className='sticky top-0 z-10 shrink-0 bg-surface-default px-5'>
        <TabsTrigger value='scenario'>Scenario</TabsTrigger>
        <TabsTrigger value='screen'>Screen</TabsTrigger>
        <TabsTrigger value='gaps'>Gaps · {gapCount}</TabsTrigger>
      </TabsList>

      <TabsContent className='mt-0 flex flex-col' value='scenario'>
        {flow.description ? (
          <p className='border-b border-border-subtle px-5 py-4 text-body-sm text-fg-secondary'>
            {flow.description}
          </p>
        ) : null}
        {flow.knobs?.length ? (
          <Section title='Scenario'>
            {flow.knobs.map(knob =>
              knob.kind === 'toggle' ? (
                <Row htmlFor={`${id}-${knob.key}`} key={knob.key} label={knob.label}>
                  <Switch
                    checked={state[knob.key] === true}
                    id={`${id}-${knob.key}`}
                    onCheckedChange={checked => onStateChange({ ...state, [knob.key]: checked })}
                  />
                </Row>
              ) : (
                <div className='flex flex-col gap-1.5' key={knob.key}>
                  <span className='text-body-sm text-fg-primary' id={`${id}-${knob.key}`}>
                    {knob.label}
                  </span>
                  <Select
                    value={String(state[knob.key] ?? '')}
                    onValueChange={value => onStateChange({ ...state, [knob.key]: value })}
                  >
                    <SelectTrigger aria-labelledby={`${id}-${knob.key}`} size='sm'>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {knob.options.map(option => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )
            )}
            <Button
              className='self-start'
              size='sm'
              variant='ghost'
              onClick={() => onStateChange({ ...flow.state })}
            >
              Reset scenario
            </Button>
          </Section>
        ) : null}

        <Section title='Device'>
          <div className='flex flex-col gap-1.5'>
            <span className='text-body-sm text-fg-primary' id={`${id}-size`}>
              Size
            </span>
            <Select value={sizeId} onValueChange={onSizeChange}>
              <SelectTrigger aria-labelledby={`${id}-size`} size='sm'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {flow.device === 'desktop' ? (
                  <SelectItem value='fill'>Fill the stage</SelectItem>
                ) : null}
                {sizes.map(size => (
                  <SelectItem key={size.id} value={size.id}>
                    {size.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Row htmlFor={`${id}-flags`} label='Show new and backlog work'>
            <Switch checked={showFlags} id={`${id}-flags`} onCheckedChange={onShowFlagsChange} />
          </Row>
        </Section>

        {view === 'canvas' ? (
          <Section title='Links'>
            {linkKinds.map(kind => (
              <Row htmlFor={`${id}-kind-${kind}`} key={kind} label={edgeStyles[kind].label}>
                <span className='flex items-center gap-3'>
                  <LinkSwatch kind={kind} />
                  <Checkbox
                    checked={kinds.has(kind)}
                    id={`${id}-kind-${kind}`}
                    onCheckedChange={checked => {
                      const next = new Set(kinds);
                      if (checked) next.add(kind);
                      else next.delete(kind);
                      onKindsChange(next);
                    }}
                  />
                </span>
              </Row>
            ))}
            <Row htmlFor={`${id}-notes`} label='Sticky notes'>
              <Switch checked={showNotes} id={`${id}-notes`} onCheckedChange={onShowNotesChange} />
            </Row>
          </Section>
        ) : null}
      </TabsContent>

      <TabsContent className='mt-0 flex flex-col' value='screen'>
        {selected ? (
          <Inspector
            flow={flow}
            screenId={selected}
            variant={variant}
            view={view}
            onCopyBrief={onCopyBrief}
            onOpen={onOpen}
            onSelect={onSelect}
          />
        ) : (
          <p className='px-5 py-4 text-body-sm text-fg-secondary'>
            Pick a screen on the canvas to see where it leads, its notes and its Figma frame.
          </p>
        )}
      </TabsContent>

      <TabsContent className='mt-0 flex flex-col' value='gaps'>
        <GapsSection flow={flow} onSelect={onSelect} />
      </TabsContent>
    </Tabs>
  );
}

export function LinkSwatch({ kind }: { kind: LinkKind }) {
  const style = edgeStyles[kind];
  return (
    <svg aria-hidden className='shrink-0' data-tone={style.tone} height={8} width={28}>
      <line
        className={style.stroke}
        strokeDasharray={style.dash ? `${style.dash * 2} ${style.dash * 2}` : undefined}
        strokeLinecap='round'
        strokeWidth={2}
        x1={1}
        x2={27}
        y1={4}
        y2={4}
      />
    </svg>
  );
}

function ScreenButton({
  flow,
  id,
  onSelect,
}: {
  flow: Flow;
  id: string;
  onSelect: (id: string) => void;
}) {
  return (
    <button
      className='cursor-pointer rounded-chip text-start text-fg-primary underline decoration-border-subtle underline-offset-2 hover:decoration-fg-secondary focus-visible:ring-2 focus-visible:ring-tone-ink focus-visible:outline-none'
      type='button'
      onClick={() => onSelect(id)}
    >
      {flow.screens[id]?.title ?? id}
    </button>
  );
}

function Inspector({
  flow,
  screenId,
  variant,
  view,
  onSelect,
  onOpen,
  onCopyBrief,
}: {
  flow: Flow;
  screenId: string;
  variant?: string;
  view: 'prototype' | 'canvas';
  onSelect: (id: string) => void;
  onOpen: (id: string) => void;
  onCopyBrief: (id: string) => Promise<void>;
}) {
  const screen = flow.screens[screenId];
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  if (!screen) return null;
  const copied = copiedId === screenId;
  const outbound = linksFrom(flow, screenId);
  const inbound = linksTo(flow, screenId);
  const notes = notesOn(flow, screenId);

  return (
    <Section title={view === 'canvas' ? 'Selected' : 'On the stage'}>
      <div className='flex flex-col gap-1'>
        <p className='text-label text-fg-primary'>
          {variant ? `${screen.title} · ${variant}` : screen.title}
        </p>
        <p className='font-meta text-meta text-fg-secondary'>{screenId}</p>
        {screen.description ? (
          <p className='text-body-sm text-fg-secondary'>{screen.description}</p>
        ) : null}
        {screen.route ? (
          <p className='text-meta text-fg-secondary'>
            Route <code className='font-meta text-fg-primary'>{screen.route}</code>
          </p>
        ) : null}
      </div>
      <div className='flex flex-wrap gap-2'>
        {view === 'canvas' ? (
          <Button variant='solid' size='sm' onClick={() => onOpen(screenId)}>
            <PlayIcon weight='fill' />
            Open in prototype
          </Button>
        ) : null}
        <Button
          size='sm'
          variant='outline'
          onClick={() => void onCopyBrief(screenId).then(() => setCopiedId(screenId))}
        >
          {copied ? <CheckIcon /> : <CopyIcon />}
          {copied ? 'Copied' : 'Copy for agent'}
        </Button>
        {screen.figma ? (
          <Button asChild size='sm' variant='ghost'>
            <a href={screen.figma} rel='noreferrer' target='_blank'>
              Figma
              <ArrowSquareOutIcon />
            </a>
          </Button>
        ) : null}
      </div>
      <LinkList flow={flow} links={inbound} side='from' title='Comes from' onSelect={onSelect} />
      <LinkList flow={flow} links={outbound} side='to' title='Goes to' onSelect={onSelect} />
      {screen.agreed ? <AgreedCard agreed={screen.agreed} /> : null}
      {notes.map((note, index) => (
        <div
          className='flex flex-col gap-2 rounded-box bg-tone-tint p-3 text-body-sm text-fg-primary'
          data-tone={noteTones[note.kind].tone}
          key={index}
        >
          <span className='flex flex-col gap-1.5'>
            <span className='text-overline text-tone-ink'>{noteTones[note.kind].label}</span>
            <NoteByline className='text-body-sm text-tone-ink' note={note} />
          </span>
          <p>{note.text}</p>
        </div>
      ))}
    </Section>
  );
}

function LinkList({
  flow,
  links,
  side,
  title,
  onSelect,
}: {
  flow: Flow;
  links: Flow['links'][number][];
  side: 'from' | 'to';
  title: string;
  onSelect: (id: string) => void;
}) {
  if (!links.length) return null;
  return (
    <div className='flex flex-col gap-1.5'>
      <p className='text-meta text-fg-secondary'>{title}</p>
      <ul className='flex flex-col gap-1.5'>
        {links.map(link => (
          <li className='flex items-center gap-2 text-body-sm' key={link.id}>
            <LinkSwatch kind={link.kind} />
            <ScreenButton
              flow={flow}
              id={side === 'from' ? link.from : link.to}
              onSelect={onSelect}
            />
            {link.when ? <span className='truncate text-fg-secondary'>if {link.when}</span> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

function GapsSection({ flow, onSelect }: { flow: Flow; onSelect: (id: string) => void }) {
  const gaps = React.useMemo(() => findGaps(flow), [flow]);
  const total =
    gaps.stubs.length +
    gaps.orphans.length +
    gaps.notes.length +
    gaps.related.length +
    gaps.conditional.length;

  return (
    <Section title={total ? `${total} to look at` : 'Nothing to look at'}>
      <GapGroup empty='Every screen is built.' title='Not built'>
        {gaps.stubs.map(id => (
          <li key={id}>
            <ScreenButton flow={flow} id={id} onSelect={onSelect} />
          </li>
        ))}
      </GapGroup>
      <GapGroup empty='Every screen has a way in.' title='Nothing leads here'>
        {gaps.orphans.map(id => (
          <li key={id}>
            <ScreenButton flow={flow} id={id} onSelect={onSelect} />
          </li>
        ))}
      </GapGroup>
      <GapGroup empty='No couplings marked.' title='Related features'>
        {gaps.related.map(link => (
          <li className='flex flex-col gap-0.5' key={link.id}>
            <span className='flex flex-wrap items-center gap-1.5'>
              <ScreenButton flow={flow} id={link.from} onSelect={onSelect} />
              <span className='text-fg-secondary'>and</span>
              <ScreenButton flow={flow} id={link.to} onSelect={onSelect} />
            </span>
            {link.label ? <span className='text-fg-secondary'>{link.label}</span> : null}
          </li>
        ))}
      </GapGroup>
      <GapGroup empty='No conditional paths.' title='Conditional paths'>
        {gaps.conditional.map(link => (
          <li className='flex flex-wrap items-center gap-1.5' key={link.id}>
            <ScreenButton flow={flow} id={link.from} onSelect={onSelect} />
            <span className='text-fg-secondary'>to</span>
            <ScreenButton flow={flow} id={link.to} onSelect={onSelect} />
            {link.when ? <Badge tone='warning'>if {link.when}</Badge> : null}
          </li>
        ))}
      </GapGroup>
      <NotesTimeline flow={flow} notes={gaps.notes} onSelect={onSelect} />
    </Section>
  );
}

/** The flow's notes by day, newest first, narrowed to one person's when there are several. */
function NotesTimeline({
  flow,
  notes,
  onSelect,
}: {
  flow: Flow;
  notes: readonly NoteDef[];
  onSelect: (id: string) => void;
}) {
  const [author, setAuthor] = React.useState<string | null>(null);
  const authors = React.useMemo(() => noteAuthors(notes), [notes]);
  const days = React.useMemo(
    () => notesByDay(author ? notes.filter(note => note.by === author) : notes),
    [notes, author]
  );

  return (
    <div className='flex flex-col gap-3'>
      <p className='text-meta text-fg-secondary'>Notes</p>
      {authors.length > 1 ? (
        <NoteAuthorFilter
          authors={authors}
          total={notes.length}
          value={author}
          onValueChange={setAuthor}
        />
      ) : null}
      {days.length ? (
        days.map(day => (
          <section className='flex flex-col gap-2' key={day.date}>
            <h3 className='text-meta text-fg-secondary'>
              <time dateTime={day.date}>{formatNoteDate(day.date)}</time>
            </h3>
            <ul className='flex flex-col gap-3 text-body-sm'>
              {day.notes.map((note, index) => (
                <li className='flex gap-2' key={index}>
                  <NoteAvatar label={note.by} person={note.by} size='sm' title={note.by} />
                  <span className='flex min-w-0 flex-col gap-0.5'>
                    <span className='flex flex-wrap items-center gap-1.5'>
                      <Badge tone={noteTones[note.kind].tone}>{noteTones[note.kind].label}</Badge>
                      <ScreenButton flow={flow} id={note.on} onSelect={onSelect} />
                    </span>
                    <span className='text-fg-secondary'>{note.text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))
      ) : (
        <p className='text-body-sm text-fg-inactive'>No open notes.</p>
      )}
    </div>
  );
}

function GapGroup({
  title,
  empty,
  children,
}: {
  title: string;
  empty: string;
  children: React.ReactNode[];
}) {
  return (
    <div className='flex flex-col gap-1.5'>
      <p className='text-meta text-fg-secondary'>{title}</p>
      {children.length ? (
        <ul className='flex flex-col gap-2 text-body-sm'>{children}</ul>
      ) : (
        <p className='text-body-sm text-fg-inactive'>{empty}</p>
      )}
    </div>
  );
}
