'use client';

import {
  CaretDownIcon,
  CaretUpIcon,
  CheckCircleIcon,
  CloudArrowUpIcon,
  CloudCheckIcon,
  DownloadSimpleIcon,
  LockIcon,
  PauseIcon,
  PlayIcon,
  SlidersHorizontalIcon,
  TrashIcon,
  XIcon,
} from '@phosphor-icons/react';
import * as React from 'react';

import {
  LegacyButton,
  LegacyCheckbox,
  LegacyListCard,
  LegacyScreen,
  LegacyStackHeader,
} from '@/components/prototype/mobile/legacy';
import { ProtoLink } from '@/components/prototype/proto-link';
import { useProto } from '@/components/prototype/provider';
import { cn } from '@/registry/web/lib/cn';

import {
  assignedChapterKeys,
  bytesPerTick,
  catalogEntries,
  chapterCount,
  chapterKey,
  copy,
  device,
  formatByteSize,
  formatStorageCapacity,
  kindLabel,
  type PrepareBook,
  type PrepareProject,
  prepareProjects,
  preparedProjectId,
  type ResourceKind,
  type ResourceTier,
  seededStorage,
  type StoredResource,
} from '../prepare-data';

/*
 * fluent-mobile src/app/screens/PrepareForOfflineScreen.tsx and src/app/prepare-offline/*, still on
 * the Legacy look. Step 1 picks a project; step 2 picks chapters and resources, downloads them
 * inline, and manages what's on the phone. The download queue is simulated: one session at a time,
 * ticking while online and not paused.
 */

const focusRing =
  'outline-none focus-visible:ring-2 focus-visible:ring-accent-primary focus-visible:ring-inset';

/** Bordered radius-16 surface, the card every prepare-offline section sits in. */
const card = 'rounded-[16px] border border-border-rim bg-surface-default';

/** The 12px semibold labels in step 2. Mobile writes them in capitals rather than transforming. */
const sectionLabel = 'text-[12px] font-semibold tracking-[0.4px]! text-fg-secondary';

/** A downloaded piece of a resource: `<entry id>|<chapter key>`. */
type Downloaded = ReadonlySet<string>;

interface QueueMember {
  key: string;
  bytes: number;
}

interface Session {
  projectId: number;
  queue: readonly QueueMember[];
  /** Members before this index are on the phone. */
  index: number;
  /** Bytes of the member at `index` already fetched. */
  done: number;
  paused: boolean;
}

const empty: Downloaded = new Set();

function memberKey(entryId: string, chapter: string) {
  return `${entryId}|${chapter}`;
}

function entryOf(key: string) {
  return key.slice(0, key.indexOf('|'));
}

function sum(values: readonly number[]) {
  return values.reduce((total, value) => total + value, 0);
}

/** What the `preparedForOffline` knob means when nothing was downloaded in this visit. */
const preparedDefault: Downloaded = (() => {
  const project = prepareProjects.find(p => p.id === preparedProjectId);
  const chapters = project ? assignedChapterKeys(project) : [];
  return new Set(
    catalogEntries
      .filter(entry => !entry.displayValue)
      .flatMap(entry => chapters.map(chapter => memberKey(entry.id, chapter)))
  );
})();

export function PrepareForOfflineScreen() {
  const { state, setState, back, embed } = useProto();
  const prepared = state.preparedForOffline === true;
  const online = state.online !== false;
  // The canvas shows step 2, where the storage link lives. Mobile opens there too when a
  // `?projectId=` deep link names the project.
  const [pickedId, setPickedId] = React.useState<number | null>(() =>
    embed === 'canvas' ? preparedProjectId : null
  );
  const [records, setRecords] = React.useState<Readonly<Record<number, Downloaded>>>({});
  const [deletedSeed, setDeletedSeed] = React.useState<ReadonlySet<string>>(empty);
  const [session, setSession] = React.useState<Session | null>(null);

  const committedFor = React.useCallback(
    (projectId: number): Downloaded => {
      const record = records[projectId];
      if (projectId === preparedProjectId && prepared) return record ?? preparedDefault;
      return record ?? empty;
    },
    [records, prepared]
  );

  // Turning the knob off clears what the prepared project had on the phone.
  const [seenPrepared, setSeenPrepared] = React.useState(prepared);
  if (seenPrepared !== prepared) {
    setSeenPrepared(prepared);
    if (!prepared && records[preparedProjectId]) {
      const next = { ...records };
      delete next[preparedProjectId];
      setRecords(next);
    }
  }

  const commit = React.useCallback(
    (finished: Session) => {
      const fetched = finished.queue.slice(0, finished.index).map(member => member.key);
      if (fetched.length === 0) return;
      const base = committedFor(finished.projectId);
      setRecords(current => ({
        ...current,
        [finished.projectId]: new Set([...base, ...fetched]),
      }));
    },
    [committedFor]
  );

  // One tick per 100 ms while online and not paused. The last tick lands the session.
  const ticking = session !== null && !session.paused && online && embed !== 'canvas';
  React.useEffect(() => {
    if (!ticking || !session) return;
    const timer = window.setTimeout(() => {
      let { index, done } = session;
      let budget = bytesPerTick;
      while (budget > 0 && index < session.queue.length) {
        const left = (session.queue[index]?.bytes ?? 0) - done;
        if (left <= budget) {
          budget -= left;
          index += 1;
          done = 0;
        } else {
          done += budget;
          budget = 0;
        }
      }
      if (index < session.queue.length) {
        setSession({ ...session, index, done });
        return;
      }
      commit({ ...session, index });
      setSession(null);
      if (session.projectId === preparedProjectId) setState({ preparedForOffline: true });
    }, 100);
    return () => window.clearTimeout(timer);
  }, [ticking, session, commit, setState]);

  /** On the phone for a project, counting what the running session has fetched so far. */
  const downloadedFor = (projectId: number): Downloaded => {
    const committed = committedFor(projectId);
    if (session?.projectId !== projectId || session.index === 0) return committed;
    return new Set([...committed, ...session.queue.slice(0, session.index).map(m => m.key)]);
  };

  /** Everything each project keeps on the phone, as Manage device storage lists it. */
  const storageFor = (project: PrepareProject): StoredResource[] => {
    const seeded = (seededStorage[project.id] ?? []).filter(item => !deletedSeed.has(item.id));
    const byEntry = new Map<string, number>();
    for (const key of downloadedFor(project.id)) {
      const entry = entryOf(key);
      const bytes = catalogEntries.find(e => e.id === entry)?.bytesPerChapter ?? 0;
      byEntry.set(entry, (byEntry.get(entry) ?? 0) + bytes);
    }
    const downloaded = [...byEntry].flatMap(([entryId, bytes]) => {
      const entry = catalogEntries.find(e => e.id === entryId);
      return entry
        ? [
            {
              id: `p${project.id}~${entryId}`,
              resourceName: entry.groupName,
              kind: entry.kind,
              bytes,
            },
          ]
        : [];
    });
    return [...seeded, ...downloaded];
  };

  const deleteResources = (ids: ReadonlySet<string>) => {
    const seeded = new Set(deletedSeed);
    const nextRecords: Record<number, Downloaded> = { ...records };
    let clearedPrepared = false;
    for (const id of ids) {
      const match = /^p(\d+)~(.+)$/.exec(id);
      if (!match) {
        seeded.add(id);
        continue;
      }
      const projectId = Number(match[1]);
      const entryId = match[2];
      const remaining = new Set(
        [...committedFor(projectId)].filter(key => entryOf(key) !== entryId)
      );
      nextRecords[projectId] = remaining;
      if (projectId === preparedProjectId && remaining.size === 0) clearedPrepared = true;
    }
    setDeletedSeed(seeded);
    setRecords(nextRecords);
    if (clearedPrepared) setState({ preparedForOffline: false });
  };

  const project = prepareProjects.find(p => p.id === pickedId) ?? null;

  return (
    <LegacyScreen
      className='p-4 pb-6'
      header={
        <LegacyStackHeader
          subtitle={copy.instruction}
          subtitleLines={2}
          title='Prepare for Offline'
          // Back from a project returns to the list (#503), then leaves.
          onBack={() => (project ? setPickedId(null) : back())}
        />
      }
    >
      {project ? (
        <ProjectDetail
          downloaded={downloadedFor(project.id)}
          key={project.id}
          online={online}
          otherStorage={prepareProjects
            .filter(other => other.id !== project.id)
            .map(other => ({ project: other, resources: storageFor(other) }))
            .filter(group => group.resources.length > 0)}
          project={project}
          session={session?.projectId === project.id ? session : null}
          started={
            records[project.id] !== undefined || (project.id === preparedProjectId && prepared)
          }
          usedBytes={
            device.appBytes +
            sum(prepareProjects.flatMap(p => storageFor(p).map(resource => resource.bytes)))
          }
          onCancel={() => {
            if (session) commit(session);
            setSession(null);
          }}
          onDelete={deleteResources}
          onDownload={queue => {
            if (session) commit(session);
            setSession({ projectId: project.id, queue, index: 0, done: 0, paused: false });
          }}
          onPause={() => setSession(current => current && { ...current, paused: true })}
          onResume={() => setSession(current => current && { ...current, paused: false })}
        />
      ) : (
        <ProjectPicker onSelect={setPickedId} />
      )}
    </LegacyScreen>
  );
}

/* ---------------------------------------------------------------------------------------------- */
/* Step 1                                                                                          */
/* ---------------------------------------------------------------------------------------------- */

/** ProjectPickerStep: "Select a project" and a ProjectRow per project. */
function ProjectPicker({ onSelect }: { onSelect: (projectId: number) => void }) {
  return (
    <div className='flex flex-col gap-2'>
      <h2 className='text-[14px] font-medium tracking-[0.5px]! text-fg-secondary uppercase'>
        Select a project
      </h2>
      <div className='flex flex-col gap-2 pb-4'>
        {prepareProjects.map(project => (
          <LegacyListCard key={project.id} onClick={() => onSelect(project.id)}>
            <span className='flex flex-col gap-1'>
              <span className='flex items-center gap-2'>
                <span className='min-w-0 shrink truncate text-[16px] font-semibold'>
                  {project.name}
                </span>
                <SyncIndicator state={project.syncState} />
              </span>
              <span className='text-[14px] text-fg-secondary'>
                {project.language} · {chapterCount(project)}{' '}
                {chapterCount(project) === 1 ? 'chapter' : 'chapters'}
              </span>
            </span>
          </LegacyListCard>
        ))}
      </div>
    </div>
  );
}

/** SyncIndicator: the project's cloud, green when synced, amber when work is only on the phone. */
function SyncIndicator({ state }: { state: PrepareProject['syncState'] }) {
  if (state === 'none') return null;
  const synced = state === 'synced';
  const Icon = synced ? CloudCheckIcon : CloudArrowUpIcon;
  return (
    <span className='shrink-0 text-tone' data-tone={synced ? 'success' : 'warning'}>
      <Icon aria-label={synced ? 'Synced to cloud' : 'On device only'} size={18} />
    </span>
  );
}

/* ---------------------------------------------------------------------------------------------- */
/* Step 2                                                                                          */
/* ---------------------------------------------------------------------------------------------- */

type ItemStatus = 'selected' | 'completed' | 'downloading' | 'paused';

interface CatalogItem {
  id: string;
  tier: ResourceTier;
  kind: ResourceKind;
  groupName: string;
  label: string;
  bytes: number;
  displayValue?: string;
  members: QueueMember[];
  status: ItemStatus;
  progress: number;
}

interface ProjectDetailProps {
  project: PrepareProject;
  downloaded: Downloaded;
  session: Session | null;
  /** A download has finished for this project before, so a full selection reads as complete. */
  started: boolean;
  online: boolean;
  otherStorage: { project: PrepareProject; resources: StoredResource[] }[];
  usedBytes: number;
  onDownload: (queue: QueueMember[]) => void;
  onPause: () => void;
  onResume: () => void;
  onCancel: () => void;
  onDelete: (ids: ReadonlySet<string>) => void;
}

function toggled<T>(set: ReadonlySet<T>, value: T): Set<T> {
  const next = new Set(set);
  if (next.has(value)) next.delete(value);
  else next.add(value);
  return next;
}

function ProjectDetail({
  project,
  downloaded,
  session,
  started,
  online,
  otherStorage,
  usedBytes,
  onDownload,
  onPause,
  onResume,
  onCancel,
  onDelete,
}: ProjectDetailProps) {
  // usePrepareOfflineSelection: start from the chapters assigned to you. Assigned translators
  // see a collapsed "Assigned chapters (n)"; anyone else starts open on "Selected chapters (0)".
  const [selected, setSelected] = React.useState<ReadonlySet<string>>(
    () => new Set(assignedChapterKeys(project))
  );
  const isAssigned = React.useMemo(() => assignedChapterKeys(project).length > 0, [project]);
  const [accordionOpen, setAccordionOpen] = React.useState(!isAssigned);
  const [openBooks, setOpenBooks] = React.useState<ReadonlySet<string>>(empty);
  const [deselected, setDeselected] = React.useState<ReadonlySet<string>>(empty);

  const chapters = project.books.flatMap(book =>
    Array.from({ length: book.chapters }, (_, index) => chapterKey(book, index + 1)).filter(key =>
      selected.has(key)
    )
  );

  const current = session ? session.queue[session.index] : undefined;
  const items: CatalogItem[] =
    chapters.length === 0
      ? []
      : catalogEntries.map(entry => {
          const members = entry.displayValue
            ? []
            : chapters.map(chapter => ({
                key: memberKey(entry.id, chapter),
                bytes: entry.bytesPerChapter,
              }));
          const bytes = sum(members.map(member => member.bytes));
          const fetched = sum(members.filter(m => downloaded.has(m.key)).map(m => m.bytes));
          const active = current !== undefined && members.some(m => m.key === current.key);
          const status: ItemStatus =
            members.length > 0 && members.every(m => downloaded.has(m.key))
              ? 'completed'
              : active
                ? session?.paused
                  ? 'paused'
                  : 'downloading'
                : 'selected';
          return {
            id: entry.id,
            tier: entry.tier,
            kind: entry.kind,
            groupName: entry.groupName,
            label: kindLabel(entry.kind),
            bytes,
            displayValue: entry.displayValue,
            members,
            status,
            progress: bytes > 0 ? (fetched + (active ? (session?.done ?? 0) : 0)) / bytes : 0,
          };
        });

  // Tier 1 and anything already on the phone can't be left out (isItemCustomizeLocked).
  const locked = (item: CatalogItem) => item.tier === 1 || item.status === 'completed';
  const effective = items.filter(
    item => !item.displayValue && (locked(item) || !deselected.has(item.id))
  );
  const pending = effective.flatMap(item => item.members.filter(m => !downloaded.has(m.key)));
  const totalBytes = sum(effective.map(item => item.bytes));
  const pendingBytes = sum(pending.map(member => member.bytes));
  const allOnDevice = effective.length > 0 && effective.every(item => item.status === 'completed');

  const phase: FooterPhase = session
    ? session.paused
      ? 'paused'
      : 'downloading'
    : started && allOnDevice
      ? 'complete'
      : 'idle';

  const downloadLabel =
    pendingBytes > 0
      ? `Download ${formatByteSize(pendingBytes)}`
      : totalBytes > 0
        ? 'All on device'
        : `Download ${formatByteSize(0)}`;

  return (
    <>
      <ChapterAccordion
        books={project.books}
        open={accordionOpen}
        openBooks={openBooks}
        selected={selected}
        title={
          isAssigned
            ? `Assigned chapters (${selected.size})`
            : `Selected chapters (${selected.size})`
        }
        onToggleBook={book => {
          const keys = Array.from({ length: book.chapters }, (_, i) => chapterKey(book, i + 1));
          const all = keys.every(key => selected.has(key));
          const next = new Set(selected);
          for (const key of keys) {
            if (all) next.delete(key);
            else next.add(key);
          }
          setSelected(next);
        }}
        onToggleBookOpen={bookId => setOpenBooks(toggled(openBooks, bookId))}
        onToggleChapter={key => setSelected(toggled(selected, key))}
        onToggleOpen={() => setAccordionOpen(!accordionOpen)}
      />
      {items.length > 0 ? (
        <ResourcesSection
          deselected={deselected}
          items={items}
          locked={locked}
          onToggleItem={id => setDeselected(toggled(deselected, id))}
        />
      ) : null}
      <DownloadFooter
        blocked={!online}
        canDownload={pendingBytes > 0 && online}
        downloadLabel={downloadLabel}
        phase={phase}
        totalBytes={totalBytes}
        onCancel={onCancel}
        onDownload={() => onDownload(pending)}
        onPause={onPause}
        onResume={onResume}
      />
      <StorageSection
        downloadInProgress={session !== null}
        groups={otherStorage}
        usedBytes={usedBytes}
        onDelete={onDelete}
      />
    </>
  );
}

/* Chapters ------------------------------------------------------------------------------------- */

function Caret({ open }: { open: boolean }) {
  const Icon = open ? CaretUpIcon : CaretDownIcon;
  return <Icon className='shrink-0 text-fg-secondary' size={18} />;
}

interface ChapterAccordionProps {
  title: string;
  open: boolean;
  books: readonly PrepareBook[];
  selected: ReadonlySet<string>;
  openBooks: ReadonlySet<string>;
  onToggleOpen: () => void;
  onToggleBookOpen: (bookId: string) => void;
  onToggleBook: (book: PrepareBook) => void;
  onToggleChapter: (key: string) => void;
}

/** ChapterSelectionAccordion: a radius-16 card that opens onto one card per book. */
function ChapterAccordion({
  title,
  open,
  books,
  selected,
  openBooks,
  onToggleOpen,
  onToggleBookOpen,
  onToggleBook,
  onToggleChapter,
}: ChapterAccordionProps) {
  return (
    <div className={cn(card, 'px-3')}>
      <button
        aria-expanded={open}
        className={cn(
          'flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 py-2 text-start active:opacity-70',
          focusRing
        )}
        type='button'
        onClick={onToggleOpen}
      >
        <span className='flex-1 text-[14px] font-medium'>{title}</span>
        <Caret open={open} />
      </button>
      {open ? (
        <div className='flex flex-col gap-1 pb-3'>
          {books.map(book => (
            <BookSection
              book={book}
              key={book.id}
              open={openBooks.has(book.id)}
              selected={selected}
              onToggleBook={() => onToggleBook(book)}
              onToggleChapter={onToggleChapter}
              onToggleOpen={() => onToggleBookOpen(book.id)}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

interface BookSectionProps {
  book: PrepareBook;
  open: boolean;
  selected: ReadonlySet<string>;
  onToggleOpen: () => void;
  onToggleBook: () => void;
  onToggleChapter: (key: string) => void;
}

/** BookChapterSection: BookSectionHeader, then the 5-column ChapterSelectorGrid. */
function BookSection({
  book,
  open,
  selected,
  onToggleOpen,
  onToggleBook,
  onToggleChapter,
}: BookSectionProps) {
  const keys = Array.from({ length: book.chapters }, (_, index) => chapterKey(book, index + 1));
  const count = keys.filter(key => selected.has(key)).length;
  const all = count === keys.length;
  return (
    <div className='overflow-hidden rounded-[8px] border border-border-rim bg-surface-default'>
      <div className='flex min-h-10 items-center gap-2 px-2'>
        <button
          aria-expanded={open}
          aria-label={`${book.name}, ${count} of ${keys.length} chapters selected`}
          className={cn(
            'flex min-h-10 shrink cursor-pointer items-center text-[14px] font-semibold active:opacity-70',
            focusRing
          )}
          type='button'
          onClick={onToggleOpen}
        >
          {book.name}
        </button>
        <button
          aria-label={`Select all chapters in ${book.name}`}
          className={cn(
            'flex min-h-10 cursor-pointer items-center gap-1 active:opacity-70',
            focusRing
          )}
          type='button'
          onClick={onToggleBook}
        >
          <LegacyCheckbox selected={all} showCheck={count > 0} />
          <span className='text-[12px] text-fg-secondary'>Select all</span>
        </button>
        <button
          aria-label={`${open ? 'Collapse' : 'Expand'} ${book.name}`}
          className={cn(
            'ms-auto flex min-h-10 min-w-9 cursor-pointer items-center justify-end active:opacity-70',
            focusRing
          )}
          type='button'
          onClick={onToggleOpen}
        >
          <Caret open={open} />
        </button>
      </div>
      {open ? (
        <div className='grid grid-cols-5 px-2 pb-2'>
          {keys.map((key, index) => {
            const on = selected.has(key);
            return (
              <button
                aria-checked={on}
                aria-label={`Chapter ${index + 1}`}
                className={cn(
                  'flex min-h-9 cursor-pointer items-center justify-center gap-1 px-1 py-2 active:opacity-70',
                  focusRing
                )}
                key={key}
                role='checkbox'
                type='button'
                onClick={() => onToggleChapter(key)}
              >
                <LegacyCheckbox selected={on} />
                <span className='min-w-3.5 text-[14px] tabular-nums'>{index + 1}</span>
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

/* Resources ------------------------------------------------------------------------------------ */

const tierLabels: Record<ResourceTier, string> = {
  1: 'TIER 1 — REQUIRED',
  2: 'TIER 2 — RECOMMENDED',
  3: 'TIER 3 — OPTIONAL',
};

function groupByName(items: readonly CatalogItem[]) {
  const groups: { name: string; items: CatalogItem[] }[] = [];
  for (const item of items) {
    const group = groups.find(g => g.name === item.groupName);
    if (group) group.items.push(item);
    else groups.push({ name: item.groupName, items: [item] });
  }
  return groups;
}

function TierHeader({ tier }: { tier: ResourceTier }) {
  return (
    <div className='flex items-center justify-between'>
      <span className={sectionLabel}>{tierLabels[tier]}</span>
      {tier === 1 ? (
        <LockIcon aria-label='Required' className='text-fg-secondary' size={24} />
      ) : null}
    </div>
  );
}

/** Full-bleed rule inside a padded resource card. */
function GroupDivider() {
  return <div aria-hidden className='-mx-3 h-px bg-border-rim' />;
}

function Completed({ label }: { label: string }) {
  return (
    <span className='flex text-tone' data-tone='success'>
      <CheckCircleIcon aria-label={label} size={24} />
    </span>
  );
}

/** ResourceDownloadProgressRing: a 22px ring with a small download arrow that bobs. */
function ProgressRing({ progress, animate }: { progress: number; animate: boolean }) {
  const { embed } = useProto();
  const arrow = React.useRef<HTMLSpanElement>(null);
  const size = 22;
  const stroke = 2.5;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(1, progress));

  React.useEffect(() => {
    const element = arrow.current;
    if (!animate || embed === 'canvas' || !element?.animate) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const bob = element.animate(
      [
        { transform: 'translateY(0)' },
        { transform: 'translateY(-2px)' },
        { transform: 'translateY(0)' },
      ],
      { duration: 1800, iterations: Infinity, easing: 'ease-in-out' }
    );
    return () => bob.cancel();
  }, [animate, embed]);

  return (
    <span
      aria-label={`${Math.round(clamped * 100)}%`}
      className='relative flex size-[22px] shrink-0 items-center justify-center text-accent-primary'
      role='img'
    >
      <svg aria-hidden className='absolute inset-0' height={size} width={size}>
        <circle
          className='stroke-fg-secondary'
          cx={size / 2}
          cy={size / 2}
          fill='none'
          r={radius}
          strokeOpacity={0.3}
          strokeWidth={stroke}
        />
        {clamped > 0 ? (
          <circle
            className='stroke-accent-primary'
            cx={size / 2}
            cy={size / 2}
            fill='none'
            r={radius}
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={circumference * (1 - clamped)}
            strokeLinecap='round'
            strokeWidth={stroke}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        ) : null}
      </svg>
      <span className='relative flex' ref={arrow}>
        <DownloadSimpleIcon size={10} weight='bold' />
      </span>
    </span>
  );
}

interface ResourceRowProps {
  item: CatalogItem;
  mode: 'summary' | 'customize';
  selected?: boolean;
  locked?: boolean;
  onToggle?: () => void;
}

/** ResourceItemRow: a lead icon or checkbox, the kind, then a progress ring and the size. */
function ResourceRow({ item, mode, selected = true, locked = false, onToggle }: ResourceRowProps) {
  const transferring = item.status === 'downloading' || item.status === 'paused';
  let lead: React.ReactNode;
  if (mode === 'summary') {
    lead =
      item.status === 'completed' ? (
        <Completed label='On device' />
      ) : (
        <LockIcon aria-hidden className='text-fg-secondary' size={24} />
      );
  } else if (locked && item.status === 'completed') {
    lead = <Completed label='On device' />;
  } else {
    lead = <LegacyCheckbox selected={selected} />;
  }

  const content = (
    <>
      <span className='flex w-5 shrink-0 items-center justify-center'>{lead}</span>
      <span className='flex-1 text-[14px]'>{item.label}</span>
      <span className='flex items-center gap-1'>
        {transferring ? (
          <ProgressRing animate={item.status === 'downloading'} progress={item.progress} />
        ) : null}
        <span className='min-w-12 text-end text-[14px] text-fg-secondary tabular-nums'>
          {item.displayValue ?? formatByteSize(item.bytes)}
        </span>
      </span>
    </>
  );

  const rowStyles = 'flex min-h-8 w-full items-center gap-2 text-start';
  if (mode === 'customize' && onToggle && !locked) {
    return (
      <button
        aria-checked={selected}
        className={cn(rowStyles, 'cursor-pointer active:opacity-70', focusRing)}
        role='checkbox'
        type='button'
        onClick={onToggle}
      >
        {content}
      </button>
    );
  }
  return <div className={rowStyles}>{content}</div>;
}

interface ResourcesSectionProps {
  items: readonly CatalogItem[];
  deselected: ReadonlySet<string>;
  locked: (item: CatalogItem) => boolean;
  onToggleItem: (id: string) => void;
}

/** PrepareOfflineResourcesSection: the Tier 1 summary, then Customize download for tiers 2–3. */
function ResourcesSection({ items, deselected, locked, onToggleItem }: ResourcesSectionProps) {
  const [customizeOpen, setCustomizeOpen] = React.useState(false);
  const required = groupByName(items.filter(item => item.tier === 1));
  const optional = groupByName(items.filter(item => item.tier !== 1));

  return (
    <section className='mt-4 flex flex-col gap-3'>
      <h2 className={sectionLabel}>RESOURCES TO DOWNLOAD</h2>
      <div className={cn(card, 'flex flex-col gap-2 p-3')}>
        <TierHeader tier={1} />
        {required.map((group, index) => (
          <React.Fragment key={group.name}>
            {index > 0 ? <GroupDivider /> : null}
            <div className='flex flex-col gap-1'>
              <h3 className='text-[14px] font-medium tracking-normal!'>{group.name}</h3>
              {group.items.map(item => (
                <ResourceRow item={item} key={item.id} mode='summary' />
              ))}
            </div>
          </React.Fragment>
        ))}
      </div>
      {optional.length > 0 ? (
        <div className={cn(card, 'px-3')}>
          <button
            aria-expanded={customizeOpen}
            className={cn(
              'flex min-h-11 w-full cursor-pointer items-center gap-2 py-2 text-start active:opacity-70',
              focusRing
            )}
            type='button'
            onClick={() => setCustomizeOpen(!customizeOpen)}
          >
            <SlidersHorizontalIcon className='shrink-0 text-fg-secondary' size={18} />
            <span className='flex-1 text-[14px] font-medium'>Customize download</span>
            <Caret open={customizeOpen} />
          </button>
          {customizeOpen ? (
            <div className='pb-3'>
              <div className='flex flex-col gap-2 rounded-[16px] border border-border-rim p-3'>
                {optional.map((group, index) => {
                  const tier = group.items[0]?.tier ?? 2;
                  const firstOfTier = optional.findIndex(g => g.items[0]?.tier === tier) === index;
                  return (
                    <React.Fragment key={group.name}>
                      {index > 0 ? <GroupDivider /> : null}
                      {firstOfTier ? <TierHeader tier={tier} /> : null}
                      <div className='flex flex-col gap-1 ps-1'>
                        <h3 className='text-[14px] font-medium tracking-normal!'>{group.name}</h3>
                        {group.items.map(item => (
                          <ResourceRow
                            item={item}
                            key={item.id}
                            locked={locked(item)}
                            mode='customize'
                            selected={!deselected.has(item.id)}
                            onToggle={() => onToggleItem(item.id)}
                          />
                        ))}
                      </div>
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

/* Download ------------------------------------------------------------------------------------- */

type FooterPhase = 'idle' | 'downloading' | 'paused' | 'complete';

interface DownloadFooterProps {
  phase: FooterPhase;
  totalBytes: number;
  downloadLabel: string;
  canDownload: boolean;
  /** No connection: Download and Resume are off and the hint says why. */
  blocked: boolean;
  onDownload: () => void;
  onPause: () => void;
  onResume: () => void;
  onCancel: () => void;
}

/** PrepareOfflineDownloadFooter: inline in the scroll, not pinned. */
function DownloadFooter({
  phase,
  totalBytes,
  downloadLabel,
  canDownload,
  blocked,
  onDownload,
  onPause,
  onResume,
  onCancel,
}: DownloadFooterProps) {
  const cancel = (
    <LegacyButton className='w-full' icon={<XIcon size={18} />} onClick={onCancel}>
      Cancel
    </LegacyButton>
  );
  return (
    <div className='mt-3 flex flex-col gap-2 bg-bg-default py-3'>
      <div className='flex items-center justify-between text-[14px] font-medium'>
        <span>Total download</span>
        <span className='tabular-nums'>{formatByteSize(totalBytes)}</span>
      </div>
      {phase === 'complete' ? (
        <div className='flex items-center justify-center gap-1 py-2' data-tone='success'>
          <CheckCircleIcon aria-hidden className='text-tone' size={24} />
          <span className='text-[14px] font-medium text-tone-ink'>Download complete</span>
        </div>
      ) : phase === 'downloading' ? (
        <div className='flex w-full flex-col gap-2'>
          <LegacyButton className='w-full' icon={<PauseIcon size={18} />} onClick={onPause}>
            Pause
          </LegacyButton>
          {cancel}
        </div>
      ) : phase === 'paused' ? (
        <div className='flex w-full flex-col gap-2'>
          <LegacyButton
            className='w-full'
            disabled={blocked}
            icon={<PlayIcon size={18} />}
            variant='primary'
            onClick={onResume}
          >
            Resume
          </LegacyButton>
          {cancel}
        </div>
      ) : (
        <LegacyButton
          className='w-full'
          disabled={!canDownload}
          icon={<DownloadSimpleIcon size={24} />}
          variant='primary'
          onClick={onDownload}
        >
          {downloadLabel}
        </LegacyButton>
      )}
      {blocked ? (
        <p className='text-center text-[14px] text-fg-secondary'>{copy.transferOffline}</p>
      ) : null}
    </div>
  );
}

/* Storage -------------------------------------------------------------------------------------- */

interface StorageSectionProps {
  groups: { project: PrepareProject; resources: StoredResource[] }[];
  usedBytes: number;
  downloadInProgress: boolean;
  onDelete: (ids: ReadonlySet<string>) => void;
}

/**
 * ManageDeviceStorageSection: the device summary, other projects' downloads with checkboxes, and
 * Delete Selected. Mobile asks to confirm the delete in a system alert; here it deletes straight
 * away. The summary card opens the Manage device storage page the flow is designing.
 */
function StorageSection({ groups, usedBytes, downloadInProgress, onDelete }: StorageSectionProps) {
  const [selected, setSelected] = React.useState<ReadonlySet<string>>(empty);
  const [open, setOpen] = React.useState<ReadonlySet<number>>(() => new Set());
  const all = groups.flatMap(group => group.resources);
  const live = new Set([...selected].filter(id => all.some(resource => resource.id === id)));
  const toFree = sum(all.filter(resource => live.has(resource.id)).map(r => r.bytes));
  const available = device.freeBytes - (usedBytes - device.appBytes);

  return (
    <section className='mt-6 flex flex-col gap-3 border-t-[0.5px] border-border-rim pt-4'>
      <h2 className={sectionLabel}>MANAGE DEVICE STORAGE</h2>
      <ProtoLink link='prepare.storage'>
        <button
          className={cn(
            card,
            'flex w-full cursor-pointer flex-col gap-2 p-3 text-start active:opacity-70',
            focusRing
          )}
          type='button'
        >
          <span className='flex w-full items-center justify-between text-[14px]'>
            <span className='text-fg-secondary'>Available on device</span>
            <span className='tabular-nums'>
              {formatStorageCapacity(available)} of {formatStorageCapacity(device.totalBytes)}
            </span>
          </span>
          <span className='flex w-full items-center justify-between text-[14px]'>
            <span className='text-fg-secondary'>Used by Fluent</span>
            <span className='tabular-nums'>{formatStorageCapacity(usedBytes)}</span>
          </span>
        </button>
      </ProtoLink>
      {groups.length === 0 ? (
        <p className='text-[14px] text-fg-secondary'>{copy.storageEmptyOtherProjects}</p>
      ) : (
        <>
          <div className='flex flex-col gap-2'>
            {groups.map(({ project, resources }) => {
              const expanded = open.has(project.id);
              return (
                <div className={cn(card, 'flex flex-col gap-2 px-3 py-2')} key={project.id}>
                  <button
                    aria-expanded={expanded}
                    className={cn(
                      'flex min-h-10 w-full cursor-pointer items-center gap-2 text-start active:opacity-70',
                      focusRing
                    )}
                    type='button'
                    onClick={() => setOpen(toggled(open, project.id))}
                  >
                    <span className='flex-1 text-[14px] font-medium'>{project.name}</span>
                    <span className='text-[14px] text-fg-secondary tabular-nums'>
                      {formatByteSize(sum(resources.map(r => r.bytes)))}
                    </span>
                    <Caret open={expanded} />
                  </button>
                  {expanded ? (
                    <div className='flex flex-col gap-3 pb-1'>
                      {[...new Set(resources.map(r => r.resourceName))].map(name => (
                        <div className='flex flex-col gap-1' key={name}>
                          <h3 className='text-[14px] font-medium tracking-normal!'>{name}</h3>
                          {resources
                            .filter(resource => resource.resourceName === name)
                            .map(resource => {
                              const on = live.has(resource.id);
                              return (
                                <button
                                  aria-checked={on}
                                  className={cn(
                                    'flex min-h-8 w-full cursor-pointer items-center gap-2 text-start active:opacity-70',
                                    focusRing
                                  )}
                                  key={resource.id}
                                  role='checkbox'
                                  type='button'
                                  onClick={() => setSelected(toggled(selected, resource.id))}
                                >
                                  <LegacyCheckbox selected={on} />
                                  <span className='flex-1 text-[14px]'>
                                    {kindLabel(resource.kind)}
                                  </span>
                                  <span className='min-w-14 text-end text-[14px] text-fg-secondary tabular-nums'>
                                    {formatByteSize(resource.bytes)}
                                  </span>
                                </button>
                              );
                            })}
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
          <div className='flex items-center justify-between gap-3 pt-2'>
            <span className='flex-1 text-[14px] text-fg-secondary'>
              {live.size > 0 ? `${formatByteSize(toFree)} to free` : copy.storageSelectToDelete}
            </span>
            <LegacyButton
              disabled={live.size === 0 || downloadInProgress}
              icon={<TrashIcon size={24} />}
              variant='destructive'
              onClick={() => {
                onDelete(live);
                setSelected(empty);
              }}
            >
              {copy.storageDeleteSelected}
            </LegacyButton>
          </div>
        </>
      )}
    </section>
  );
}
