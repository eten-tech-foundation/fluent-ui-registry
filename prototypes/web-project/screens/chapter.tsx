'use client';

import {
  ArrowRightIcon,
  BookOpenTextIcon,
  CheckIcon,
  CopyIcon,
  DotsThreeIcon,
  ExportIcon,
  FileHtmlIcon,
  FilePdfIcon,
  FileTextIcon,
  LockSimpleIcon,
  SpeakerHighIcon,
  WarningIcon,
} from '@phosphor-icons/react';
import * as React from 'react';

import { useProto } from '@/components/prototype/provider';
import { cn } from '@/registry/web/lib/cn';
import { phaseOf, type Status } from '@/registry/web/lib/workflow';
import { Avatar, AvatarFallback } from '@/registry/web/ui/avatar';
import { Button } from '@/registry/web/ui/button';
import { buttonVariants } from '@/registry/web/ui/button-variants';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/registry/web/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/registry/web/ui/dropdown-menu';
import { Field, FieldLabel } from '@/registry/web/ui/field';
import { IconButton } from '@/registry/web/ui/icon-button';
import {
  NoteCard,
  NoteCardActions,
  NoteCardFooter,
  NoteCardHeader,
  NoteCardTranscript,
  NoteCardTranslation,
} from '@/registry/web/ui/note-card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/registry/web/ui/select';
import { StageRing } from '@/registry/web/ui/stage-ring';
import { Switch } from '@/registry/web/ui/switch';
import { Tabs, TabsList, TabsTrigger } from '@/registry/web/ui/tabs';
import { Textarea } from '@/registry/web/ui/textarea';
import { toast } from '@/registry/web/ui/toaster';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/registry/web/ui/tooltip';
import { AudioClip } from '@/registry/web/ui/audio-clip';

import { statusLabels } from '../data';
import {
  ChangeLegend,
  ChapterView,
  type MarkState,
  PericopeView,
  plain,
  VerseView,
} from '../parts/scripture';
import {
  changes,
  exportFormats,
  findings,
  notes,
  notesIn,
  pageForStatus,
  passage,
  personName,
  type RailTab,
  reopenTo,
  signOff,
  type StageNote,
  type StagePageId,
  stagePageOf,
  stagePages,
  type TextView,
  wordings,
} from '../parts/stage-data';
import { StagePlayer } from '../parts/stage-player';
import { type CheckState, openFindings, StageRail, toastIgnored } from '../parts/stage-rail';

/** Verses drafted in Mark 14 outside the passage on screen. */
const DRAFTED_ELSEWHERE = 35;
const CHAPTER_VERSES = 72;
const PASSAGES = 11;

export function ChapterScreen() {
  const { state } = useProto();
  const page = stagePageOf(state.page);
  // Each page is its own moment, so its local state starts fresh.
  return <StagePageView key={page} page={page} />;
}

/** A button that fills as the work gets done, and only works once it's full. */
function FillButton({
  done,
  label,
  icon,
  blocked,
  onClick,
}: {
  done: number;
  label: string;
  icon: React.ReactNode;
  /** Why it's off, for the tooltip. */
  blocked?: string;
  onClick: () => void;
}) {
  const pct = Math.round(Math.min(1, Math.max(0, done)) * 100);
  if (!blocked) {
    return (
      <Button onClick={onClick}>
        {icon}
        {label}
      </Button>
    );
  }
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className='relative inline-flex'>
          <Button aria-disabled className='cursor-not-allowed' variant='soft'>
            {icon}
            {label}
          </Button>
          <span
            aria-hidden
            className={cn(buttonVariants(), 'pointer-events-none absolute inset-0')}
            style={{ clipPath: `inset(0 ${100 - pct}% 0 0 round 9999px)` }}
          >
            {icon}
            {label}
          </span>
        </span>
      </TooltipTrigger>
      <TooltipContent>{blocked}</TooltipContent>
    </Tooltip>
  );
}

function Gate({ reason, children }: { reason?: string; children: React.ReactElement }) {
  if (!reason) return children;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className='inline-flex'>{children}</span>
      </TooltipTrigger>
      <TooltipContent>{reason}</TooltipContent>
    </Tooltip>
  );
}

function StagePageView({ page }: { page: StagePageId }) {
  const { setState } = useProto();
  const config = stagePages[page];
  const pm = config.person === 'TH';

  /* Text and view. */
  const [view, setView] = React.useState<TextView>(config.view);
  const [drafts, setDrafts] = React.useState<Record<number, string>>(() =>
    Object.fromEntries(passage.verses.map(verse => [verse, plain(wordings.draft[verse] ?? '')]))
  );
  const [active, setActive] = React.useState(24);
  const [saving, setSaving] = React.useState(false);
  const saveTimer = React.useRef<number | undefined>(undefined);
  React.useEffect(() => () => window.clearTimeout(saveTimer.current), []);

  /* Rail. */
  const [rail, setRail] = React.useState<RailTab | null>(config.rail ?? null);
  const [checks, setChecks] = React.useState<CheckState>(() => ({
    selected: config.rail === 'checks' ? 'find-pacto' : undefined,
    ignored: new Set(),
    noted: new Set(),
    ignoredGroups: new Set(),
  }));
  const [ticks, setTicks] = React.useState<ReadonlySet<string>>(
    () => new Set(signOff.filter(item => item.id !== 'recordings').map(item => item.id))
  );

  /* Notes. */
  const inText = notesIn(config.wording);
  const [noteOpen, setNoteOpen] = React.useState<string | undefined>(config.note);
  const [resolved, setResolved] = React.useState<ReadonlySet<string>>(
    () => new Set(['ana-tomen', 'luis-gracias'])
  );
  const [forAna, setForAna] = React.useState<ReadonlySet<string>>(
    () => new Set(inText.filter(note => note.forWhom === 'AR').map(note => note.id))
  );
  const [sent, setSent] = React.useState(false);
  const [checked, setChecked] = React.useState(true);
  const [showChanges, setShowChanges] = React.useState(false);
  const [player, setPlayer] = React.useState(page === 'community' || page === 'conflict');
  const [playing, setPlaying] = React.useState<number | undefined>(
    page === 'community' ? 23 : undefined
  );
  const [reopen, setReopen] = React.useState(false);
  const [keptTake, setKeptTake] = React.useState<number | null>(null);

  const draftedHere = passage.verses.filter(verse => (drafts[verse] ?? '').trim()).length;
  const drafted = page === 'drafting-done' ? CHAPTER_VERSES : DRAFTED_ELSEWHERE + draftedHere;
  const open = openFindings(checks);
  const findingsHere = config.wording === 'linguist';

  const advance = (message: string) => {
    if (!config.next) return;
    toast(message);
    setState({ page: config.next });
  };

  const selectMark = (id: string) => {
    if (findings.some(finding => finding.id === id)) {
      setChecks(current => ({ ...current, selected: id }));
      setRail('checks');
      return;
    }
    setNoteOpen(id);
    setRail(null);
  };
  const marks: MarkState = {
    selected: checks.selected ?? noteOpen,
    resolved,
    ignored: new Set([
      ...checks.ignored,
      ...findings.filter(f => checks.ignoredGroups.has(f.group)).map(f => f.id),
    ]),
    onSelect: selectMark,
    quiet: page === 'consultant' || page === 'complete',
  };
  if (!findingsHere) marks.selected = noteOpen;

  /* The header. */
  const forAnaCount = forAna.size + (findingsHere ? checks.noted.size + 1 : 0);
  const sendBack =
    forAnaCount > 0 && !sent ? (
      <Button
        onClick={() => {
          setSent(true);
          toast(`Sent ${forAnaCount} ${forAnaCount === 1 ? 'note' : 'notes'} to Ana`);
        }}
      >
        Send {forAnaCount} {forAnaCount === 1 ? 'note' : 'notes'} to Ana
      </Button>
    ) : sent ? (
      <Button disabled variant='soft'>
        <CheckIcon />
        Sent to Ana
      </Button>
    ) : null;

  const nextLabel = config.next ? statusLabels[stagePages[config.next].status] : '';
  let meta: string[] = [];
  let progress = 0;
  let actions: React.ReactNode = null;
  switch (page) {
    case 'drafting':
    case 'drafting-done':
    case 'drafter-changed':
    case 'conflict': {
      const left = CHAPTER_VERSES - drafted;
      const state =
        page === 'drafter-changed'
          ? 'Not saved'
          : page === 'conflict'
            ? null
            : saving
              ? 'Saving…'
              : 'Saved';
      meta = [
        ...(state ? [state] : []),
        `${drafted} of ${CHAPTER_VERSES} verses`,
        ...(page === 'conflict' && keptTake === null ? ['2 takes on v24'] : []),
      ];
      progress = drafted / CHAPTER_VERSES;
      actions = (
        <FillButton
          blocked={
            page === 'drafter-changed'
              ? 'You’re not drafting Mark 14 any more'
              : page === 'conflict' && keptTake === null
                ? 'Pick a take for verse 24 first'
                : left > 0
                  ? `Every verse needs text first · ${left} to go`
                  : undefined
          }
          done={progress}
          icon={<ArrowRightIcon />}
          label='Send to peer check'
          onClick={() => advance('Sent Mark 14 to Sofía for peer check')}
        />
      );
      break;
    }
    case 'peer': {
      const done = checked ? 6 : 5;
      meta = [`${done} of ${PASSAGES} passages checked`];
      progress = done / PASSAGES;
      actions = (
        <>
          <Gate reason={`${PASSAGES - done} passages left to check`}>
            <Button disabled variant='ghost'>
              Advance to {nextLabel}
            </Button>
          </Gate>
          {sendBack}
        </>
      );
      break;
    }
    case 'community':
    case 'theological': {
      const openNotes = inText.filter(note => !resolved.has(note.id)).length;
      meta = [`${openNotes} open`, `${inText.length} ${inText.length === 1 ? 'note' : 'notes'}`];
      progress = 1 - openNotes / Math.max(1, inText.length);
      actions = (
        <>
          <Button variant='ghost' onClick={() => advance(`Mark 14 moved to ${nextLabel}`)}>
            Advance to {nextLabel}
          </Button>
          {sendBack}
        </>
      );
      break;
    }
    case 'linguist': {
      meta = [`${open.length} open ${open.length === 1 ? 'finding' : 'findings'}`];
      progress = 1 - open.length / findings.length;
      actions = (
        <>
          <Button variant='ghost' onClick={() => advance(`Mark 14 moved to ${nextLabel}`)}>
            Advance to {nextLabel}
          </Button>
          {sendBack}
        </>
      );
      break;
    }
    case 'consultant': {
      const left = signOff.filter(item => !ticks.has(item.id));
      meta = [`${ticks.size} of ${signOff.length} signed off`];
      progress = ticks.size / signOff.length;
      actions = (
        <FillButton
          blocked={
            left.length > 0
              ? `${left.length} ${left.length === 1 ? 'item' : 'items'} left: ${left.map(item => item.label).join(', ')}`
              : undefined
          }
          done={progress}
          icon={<CheckIcon />}
          label='Mark complete'
          onClick={() => advance('Mark 14 is complete')}
        />
      );
      break;
    }
    case 'complete': {
      meta = ['Signed off by Ruth K.'];
      progress = 1;
      actions = <ExportMenu />;
      break;
    }
  }

  /* The right column: the rail, or the open note. */
  const note = noteOpen ? notes[noteOpen] : undefined;
  const side = rail ? (
    <StageRail
      checks={checks}
      hasFindings={findingsHere}
      signOffTicks={page === 'consultant' ? ticks : undefined}
      tab={rail}
      onClose={() => setRail(null)}
      onComment={id => {
        setChecks(current => ({ ...current, noted: new Set([...current.noted, id]) }));
        toast('Noted for Ana');
      }}
      onIgnore={id => {
        setChecks(current => ({ ...current, ignored: new Set([...current.ignored, id]) }));
        toastIgnored(() =>
          setChecks(current => {
            const ignored = new Set(current.ignored);
            ignored.delete(id);
            return { ...current, ignored };
          })
        );
      }}
      onIgnoreGroup={group => {
        setChecks(current => ({
          ...current,
          ignoredGroups: new Set([...current.ignoredGroups, group]),
        }));
        toast(`${group} ignored everywhere in Living Water`);
      }}
      onSelectFinding={id => setChecks(current => ({ ...current, selected: id }))}
      onSignOff={(id, ticked) =>
        setTicks(current => {
          const next = new Set(current);
          if (ticked) next.add(id);
          else next.delete(id);
          return next;
        })
      }
      onTab={setRail}
    />
  ) : note && view !== 'verse' ? (
    <NotePanel
      forAna={forAna.has(note.id)}
      list={inText}
      note={note}
      resolved={resolved.has(note.id)}
      onClose={() => setNoteOpen(undefined)}
      onForAna={() =>
        setForAna(current => {
          const next = new Set(current);
          if (next.has(note.id)) next.delete(note.id);
          else next.add(note.id);
          return next;
        })
      }
      onOpen={setNoteOpen}
      onResolve={() =>
        setResolved(current => {
          const next = new Set(current);
          if (next.has(note.id)) next.delete(note.id);
          else next.add(note.id);
          return next;
        })
      }
    />
  ) : null;

  const change = changes[config.wording];
  const draftLabel =
    page === 'peer' ? 'Ana’s draft' : page === 'linguist' ? 'Audio draft 3' : 'Text draft';

  return (
    <div className='flex min-h-full flex-col'>
      <header
        className='flex flex-wrap items-center gap-x-6 gap-y-3 bg-phase-tint px-8 py-6'
        data-phase={phaseOf(config.status)}
      >
        <div className='flex min-w-0 flex-col gap-1'>
          <h1 className='text-heading'>Mark 14</h1>
          <p className='flex flex-wrap items-center gap-x-2 text-body-sm'>
            <span className='text-label text-phase-ink'>{statusLabels[config.status]}</span>
            {[...meta, 'Spanish'].map(item => (
              <React.Fragment key={item}>
                <span aria-hidden className='text-fg-secondary'>
                  ·
                </span>
                <span className='text-meta text-fg-secondary'>{item}</span>
              </React.Fragment>
            ))}
          </p>
        </div>
        <div className='ms-auto flex items-center gap-4'>
          <StageRing
            className='text-phase-progress'
            complete={page === 'complete'}
            label={`${Math.round(progress * 100)}% through ${statusLabels[config.status]}`}
            size='md'
            value={progress}
          />
          {actions}
        </div>
      </header>

      {page === 'drafter-changed' ? (
        <div
          className='mx-8 mt-6 flex items-center gap-3 rounded-box bg-tone-tint px-4 py-3'
          data-tone='danger'
          role='alert'
        >
          <WarningIcon aria-hidden className='size-5 shrink-0 text-tone-ink' />
          <p className='flex-1 text-body-sm'>
            <span className='text-label'>Luis M. drafts Mark 14 now.</span> Thomas changed the
            drafter, so verse 24 wasn’t saved. You can still read it.
          </p>
          <Button
            size='sm'
            variant='outline'
            onClick={() => {
              void navigator.clipboard?.writeText(drafts[24] ?? '');
              toast('Copied verse 24');
            }}
          >
            <CopyIcon />
            Copy verse 24
          </Button>
        </div>
      ) : null}

      <div className='flex flex-1 flex-col gap-6 px-8 pt-6 pb-8'>
        <div className='flex items-center gap-2'>
          <ViewSwitch
            chapterOff={
              page === 'drafting' || page === 'drafter-changed' || page === 'conflict'
                ? `Chapter view opens once every verse has text · ${CHAPTER_VERSES - drafted} to go`
                : undefined
            }
            value={view}
            onChange={setView}
          />
          <IconButton
            className='ms-auto'
            label={rail ? 'Close resources and checks' : 'Resources and checks'}
            selected={rail !== null}
            variant='tactile'
            onClick={() => {
              setRail(
                rail
                  ? null
                  : page === 'consultant'
                    ? 'signoff'
                    : findingsHere
                      ? 'checks'
                      : 'resources'
              );
              setNoteOpen(undefined);
            }}
          >
            <BookOpenTextIcon />
          </IconButton>
          <PageMenu pm={pm} reopenable={page === 'complete'} onReopen={() => setReopen(true)} />
        </div>

        {page === 'peer' ? (
          <div className='flex items-center gap-3 rounded-box bg-surface-sunken px-4 py-3 text-body-sm'>
            <LockSimpleIcon aria-hidden className='size-5 shrink-0' />
            <span className='text-label'>
              Ana can’t edit while you check. Your edits stay marked until she’s seen them.
            </span>
          </div>
        ) : null}

        {change && view !== 'chapter' ? (
          <div className='flex flex-wrap items-center gap-4 border-b border-border-subtle pb-4'>
            <Avatar size='md'>
              <AvatarFallback>{change.who[0]}</AvatarFallback>
            </Avatar>
            <div className='flex flex-col'>
              <span className='text-meta text-fg-secondary'>Since {change.since}</span>
              <span className='text-label'>
                {change.who.map(personName).join(' and ')} changed{' '}
                {Object.keys(change.verses).length}{' '}
                {Object.keys(change.verses).length === 1 ? 'verse' : 'verses'}
              </span>
            </div>
            <div className='flex gap-1'>
              {Object.keys(change.verses).map(verse => (
                <span
                  className='rounded-chip border border-border-subtle px-2 py-0.5 text-meta'
                  key={verse}
                >
                  14:{verse}
                </span>
              ))}
            </div>
            <div className='ms-auto flex items-center gap-4'>
              {showChanges ? <ChangeLegend /> : null}
              <label className='flex items-center gap-2 text-label'>
                Show changes
                <Switch checked={showChanges} onCheckedChange={setShowChanges} />
              </label>
            </div>
          </div>
        ) : null}

        <div className='grid flex-1 grid-cols-[minmax(0,1fr)_21rem] items-start gap-8'>
          <div className='relative flex min-h-full flex-col'>
            {view === 'verse' ? (
              <VerseView
                active={active}
                drafts={drafts}
                editable={config.edits && page !== 'drafter-changed'}
                readOnly={page === 'conflict'}
                onActive={setActive}
                onDraft={(verse, text) => {
                  setDrafts(current => ({ ...current, [verse]: text }));
                  setSaving(true);
                  window.clearTimeout(saveTimer.current);
                  saveTimer.current = window.setTimeout(() => setSaving(false), 900);
                }}
                onNext={() => {
                  const next = passage.verses[passage.verses.indexOf(active) + 1];
                  if (next) setActive(next);
                }}
              />
            ) : view === 'pericope' ? (
              <PericopeView
                changes={showChanges ? change?.verses : undefined}
                checked={checked}
                draftLabel={draftLabel}
                editable={page === 'peer'}
                gutter={page === 'community'}
                leftSide={page === 'consultant' ? 'back' : 'bsb'}
                marks={marks}
                playing={playing}
                wording={page.startsWith('draft') || page === 'conflict' ? 'peer' : config.wording}
                onChecked={page === 'peer' ? setChecked : undefined}
              />
            ) : (
              <ChapterView
                editable={page === 'drafting-done'}
                marks={marks}
                wording={page.startsWith('draft') || page === 'conflict' ? 'peer' : config.wording}
              />
            )}
            <div className='pointer-events-none sticky bottom-4 mt-auto flex justify-end pt-8'>
              <StagePlayer
                canKeep={pm}
                expanded={player}
                takes={page === 'conflict' ? 2 : 1}
                verse={page === 'conflict' ? 24 : 23}
                onExpandedChange={setPlayer}
                onKept={setKeptTake}
                onVerse={setPlaying}
              />
            </div>
          </div>
          <div className='sticky top-6'>{side}</div>
        </div>
      </div>

      <ReopenDialog
        open={reopen}
        onOpenChange={setReopen}
        onReopen={(label, status) => {
          setReopen(false);
          toast(`Mark 14 reopened to ${label}`);
          setState({ page: pageForStatus(status) });
        }}
      />
    </div>
  );
}

function ViewSwitch({
  value,
  onChange,
  chapterOff,
}: {
  value: TextView;
  onChange: (view: TextView) => void;
  chapterOff?: string;
}) {
  return (
    <Tabs value={value} variant='segmented' onValueChange={next => onChange(next as TextView)}>
      <TabsList aria-label='Show the text by'>
        <TabsTrigger value='verse'>Verse</TabsTrigger>
        <TabsTrigger value='pericope'>Pericope</TabsTrigger>
        {chapterOff ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <span className='inline-flex'>
                <TabsTrigger disabled value='chapter'>
                  Chapter
                </TabsTrigger>
              </span>
            </TooltipTrigger>
            <TooltipContent>{chapterOff}</TooltipContent>
          </Tooltip>
        ) : (
          <TabsTrigger value='chapter'>Chapter</TabsTrigger>
        )}
      </TabsList>
    </Tabs>
  );
}

function PageMenu({
  pm,
  reopenable,
  onReopen,
}: {
  pm: boolean;
  reopenable: boolean;
  onReopen: () => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <IconButton label='More' variant='ghost'>
          <DotsThreeIcon />
        </IconButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-64'>
        <DropdownMenuItem onSelect={() => toast('Printing Mark 14 as a PDF')}>
          Print PDF
        </DropdownMenuItem>
        {pm && reopenable ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              description='Send it back to a stage, with a reason'
              onSelect={onReopen}
            >
              Reopen…
            </DropdownMenuItem>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

const formatIcons: Record<string, React.ReactNode> = {
  usfm: <FileTextIcon />,
  pdf: <FilePdfIcon />,
  html: <FileHtmlIcon />,
};

function ExportMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button>Export</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-80'>
        <DropdownMenuLabel>Mark 14</DropdownMenuLabel>
        {exportFormats.map(format => (
          <DropdownMenuItem
            description={format.hint}
            key={format.id}
            onSelect={() => toast(`Exporting Mark 14 as ${format.label}`)}
          >
            {formatIcons[format.id]}
            {format.label}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          description='The latest take for each passage'
          onSelect={() => toast('Exporting the audio for Mark 14, one file a passage')}
        >
          <SpeakerHighIcon />
          Audio, by passage
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={() => toast('Exporting the whole project isn’t in this prototype')}
        >
          <ExportIcon />
          Whole project…
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function NotePanel({
  note,
  list,
  resolved,
  forAna,
  onClose,
  onResolve,
  onForAna,
  onOpen,
}: {
  note: StageNote;
  list: StageNote[];
  resolved: boolean;
  forAna: boolean;
  onClose: () => void;
  onResolve: () => void;
  onForAna: () => void;
  onOpen: (id: string) => void;
}) {
  const index = list.findIndex(item => item.id === note.id);
  const step = (by: number) => {
    const next = list[(index + by + list.length) % list.length];
    if (next) onOpen(next.id);
  };
  const status = note.isNew
    ? 'New'
    : note.forWhom
      ? `For ${personName(note.forWhom).split(' ')[0]}`
      : undefined;
  return (
    <NoteCard
      aria-label={`${personName(note.author)}’s note`}
      className='w-full'
      resolved={resolved}
    >
      <NoteCardHeader
        author={personName(note.author)}
        avatar={
          <Avatar size='sm'>
            <AvatarFallback>{note.author}</AvatarFallback>
          </Avatar>
        }
        closeLabel='Close note'
        meta={[`v${note.verse}`, note.at ?? note.when].join(' · ')}
        status={status}
        statusEmphasis={Boolean(status)}
        onClose={onClose}
      />
      {note.recording ? (
        <AudioClip
          bars={Array.from(
            { length: 28 },
            (_, i) => 0.25 + 0.7 * Math.abs(Math.sin(i * 1.7 + note.verse))
          )}
          duration={note.recording}
          pauseLabel='Pause'
          playLabel={`Play ${personName(note.author)}’s note`}
        />
      ) : null}
      <NoteCardTranscript lang={note.translation ? 'es' : undefined}>
        {note.text}
      </NoteCardTranscript>
      {note.translation ? <NoteCardTranslation>{note.translation}</NoteCardTranslation> : null}
      <NoteCardActions>
        <Button
          size='sm'
          variant='outline'
          onClick={() => toast('Replies aren’t in this prototype')}
        >
          Reply
        </Button>
        <Button
          aria-pressed={resolved}
          size='sm'
          variant={resolved ? 'soft' : 'outline'}
          onClick={onResolve}
        >
          {resolved ? 'Resolved' : 'Resolve'}
        </Button>
        {note.author !== 'AR' ? (
          <Button
            aria-pressed={forAna}
            size='sm'
            variant={forAna ? 'soft' : 'outline'}
            onClick={onForAna}
          >
            {forAna ? 'Marked for Ana' : 'For Ana'}
          </Button>
        ) : null}
      </NoteCardActions>
      {note.history ? (
        <div className='flex flex-col gap-1 border-t border-border-subtle pt-3'>
          <span className='text-overline text-fg-secondary'>Settled in {note.history.stage}</span>
          <span className='text-label'>{note.history.change}</span>
          <span className='text-body-sm text-fg-secondary'>{note.history.by}</span>
        </div>
      ) : null}
      {list.length > 1 ? (
        <NoteCardFooter
          nextLabel='Next note'
          position={`Note ${index + 1} of ${list.length}`}
          previousLabel='Previous note'
          onNext={() => step(1)}
          onPrevious={() => step(-1)}
        />
      ) : null}
    </NoteCard>
  );
}

function ReopenDialog({
  open,
  onOpenChange,
  onReopen,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onReopen: (label: string, status: Status) => void;
}) {
  const [to, setTo] = React.useState<Status>('consultant_check');
  const [reason, setReason] = React.useState('');
  const label = reopenTo.find(item => item.status === to)?.label ?? '';
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent closeLabel='Close'>
        <DialogHeader>
          <DialogTitle>Reopen Mark 14</DialogTitle>
          <DialogDescription>
            It goes back to the stage you pick, and everyone from there on sees why.
          </DialogDescription>
        </DialogHeader>
        <Field>
          <FieldLabel>Back to</FieldLabel>
          <Select value={to} onValueChange={value => setTo(value as Status)}>
            <SelectTrigger>
              <SelectValue>{label}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {reopenTo.map(item => (
                <SelectItem key={item.status} value={item.status}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field>
          <FieldLabel>Reason</FieldLabel>
          <Textarea
            placeholder='Like: the consultant asked to hear verse 24 again'
            value={reason}
            onChange={event => setReason(event.target.value)}
          />
        </Field>
        <DialogFooter>
          <Button variant='ghost' onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button disabled={!reason.trim()} onClick={() => onReopen(label, to)}>
            Reopen to {label}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
