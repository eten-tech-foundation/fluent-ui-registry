'use client';

import {
  ArrowClockwiseIcon,
  CheckCircleIcon,
  CloudArrowUpIcon,
  CloudCheckIcon,
  WarningCircleIcon,
  CloudSlashIcon,
  CloudWarningIcon,
  DownloadSimpleIcon,
  type Icon,
  PauseIcon,
  WifiHighIcon,
} from '@phosphor-icons/react';
import * as React from 'react';

import type { FlowState } from '@/components/prototype/define';
import { useProto } from '@/components/prototype/provider';
import { cn } from '@/registry/web/lib/cn';
import { IconButton } from '@/registry/web/ui/icon-button';
import { Switch } from '@/registry/web/ui/switch';

import {
  type OfflineBook,
  type OfflineChapter,
  chapterBytes,
  finished,
  formatBytes,
  myChapters,
  sumBytes,
} from './data';

export type DownloadState = 'done' | 'downloading' | 'waiting' | 'failed' | 'full' | 'none';

/** How far the queue is, while it runs. */
export const PROGRESS = 0.46;

/** The flow's state, read the way every screen needs it. */
export function useOffline(pin?: FlowState) {
  const proto = useProto();
  const setState = proto.setState;
  const state = { ...proto.state, ...pin };
  const online = state.online !== false;
  const auto = state.auto !== false;
  const images = state.images === true;
  const mobileData = state.mobileData === true;
  const markWhole = state.markWhole === true;
  // Work that hasn't reached the server: waiting its turn, or tried and failed.
  const uploads = state.uploads === 'waiting';
  const uploadFailed = state.uploads === 'failed';
  const offerDismissed = state.offerDismissed === true;
  const raw = (typeof state.download === 'string' ? state.download : 'done') as DownloadState;
  // A chapter that didn't fit means the phone is full, whatever the knob says.
  const lowStorage = state.lowStorage === true || raw === 'full';
  // Finished chapters removed in Free up space, as "jonah,luke-4".
  const freed = typeof state.freed === 'string' && state.freed ? state.freed.split(',') : [];
  const finishedHere = finished.filter(f => !freed.includes(f.id));
  // With mobile data allowed there's nothing to wait for, and with automatic downloads on, chapters
  // that aren't here yet are already on their way.
  const download: DownloadState =
    raw === 'waiting' && mobileData
      ? 'downloading'
      : raw === 'none' && auto && online
        ? 'downloading'
        : raw;
  // Mark chapters downloaded one at a time, as "3,7".
  const extra =
    typeof state.extra === 'string' && state.extra ? state.extra.split(',').map(Number) : [];
  const mine = myChapters.map(m => m.chapter);
  const myBytes = sumBytes(mine, images);
  return {
    online,
    auto,
    images,
    mobileData,
    markWhole,
    lowStorage,
    freed,
    finishedHere,
    uploads,
    uploadFailed,
    offerDismissed,
    download,
    extra,
    myBytes,
    myCount: mine.length,
    setState,
  };
}

export type ChapterStatus =
  | { kind: 'on-phone' }
  | { kind: 'downloading'; progress: number }
  | { kind: 'queued' }
  | { kind: 'waiting' }
  | { kind: 'paused' }
  | { kind: 'failed' }
  | { kind: 'not-on-phone' };

/** Where one chapter stands. Mark's first chapter of Joseph's is done first while the queue runs. */
export function useChapterStatus(pin?: FlowState) {
  const { online, download, markWhole, extra, finishedHere } = useOffline(pin);
  return (book: OfflineBook, chapter: OfflineChapter): ChapterStatus => {
    if (book.id === 'mark' && (markWhole || extra.includes(chapter.number)))
      return { kind: 'on-phone' };
    // Chapters you've finished with stay until you free up space.
    if (finishedHere.some(f => f.book === book.id && f.chapters.some(n => n === chapter.number)))
      return { kind: 'on-phone' };
    if (!chapter.mine) return { kind: 'not-on-phone' };
    if (download === 'done') return { kind: 'on-phone' };
    if (download === 'none') return { kind: 'not-on-phone' };
    const index = myChapters.findIndex(m => m.chapter === chapter && m.book === book);
    if (index === 0) return { kind: 'on-phone' };
    if (download === 'failed') return index === 1 ? { kind: 'failed' } : { kind: 'queued' };
    if (download === 'full') return index === 1 ? { kind: 'not-on-phone' } : { kind: 'queued' };
    if (!online) return { kind: 'paused' };
    if (download === 'waiting') return { kind: 'waiting' };
    return index === 1 ? { kind: 'downloading', progress: PROGRESS } : { kind: 'queued' };
  };
}

/** The words for a chapter's state, for its row and its screen-reader label. */
export function statusWords(status: ChapterStatus, chapter: OfflineChapter, images: boolean) {
  switch (status.kind) {
    case 'on-phone':
      return 'On this phone';
    case 'downloading':
      return `Downloading · ${Math.round(status.progress * 100)}%`;
    case 'queued':
      return 'Next to download';
    case 'waiting':
      return 'Waiting for Wi‑Fi';
    case 'paused':
      return 'Paused while you’re offline';
    case 'failed':
      return 'Didn’t download · Try again';
    case 'not-on-phone':
      return `Not downloaded · ${formatBytes(chapterBytes(chapter, images))}`;
  }
}

/** A 24pt ring that fills as a chapter downloads. Decorative: the row says the percentage. */
export function ProgressRing({ value, className }: { value: number; className?: string }) {
  const r = 9;
  const c = 2 * Math.PI * r;
  return (
    <svg aria-hidden className={cn('size-6 shrink-0 -rotate-90', className)} viewBox='0 0 24 24'>
      <circle className='stroke-fg-inactive/30' cx='12' cy='12' fill='none' r={r} strokeWidth='3' />
      <circle
        className='stroke-accent-primary'
        cx='12'
        cy='12'
        fill='none'
        r={r}
        strokeDasharray={c}
        strokeDashoffset={c * (1 - value)}
        strokeLinecap='round'
        strokeWidth='3'
      />
    </svg>
  );
}

/** A setting: title, one line on what it does, and a switch, the whole row its label. */
export function SwitchRow({
  title,
  description,
  checked,
  onCheckedChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  const id = React.useId();
  return (
    <div className='flex min-h-16 items-center gap-4 rounded-[24px] px-4 py-3'>
      <label className='flex min-w-0 flex-1 cursor-pointer flex-col gap-0.5' htmlFor={id}>
        <span className='text-body text-fg-primary'>{title}</span>
        <span className='text-label text-fg-secondary'>{description}</span>
      </label>
      <Switch checked={checked} id={id} onCheckedChange={onCheckedChange} />
    </div>
  );
}

/** A section heading inside Settings and Offline. */
export function SectionLabel({ children }: { children: React.ReactNode }) {
  return <h2 className='px-4 pt-6 pb-1 text-meta text-fg-secondary'>{children}</h2>;
}

/**
 * The one line that says how the phone stands, for Home and Offline alike, so both say it the same
 * way. `short` is the same in a few words, for Home's status line and Sync's row into Offline.
 */
export function useReadiness(pin?: FlowState) {
  const o = useOffline(pin);
  const left = Math.max(1, Math.round(o.myCount * (1 - PROGRESS)));
  if (o.download === 'none') {
    return o.online
      ? {
          icon: DownloadSimpleIcon,
          title: 'Your chapters aren’t on this phone',
          line: `${o.myCount} chapters · ${formatBytes(o.myBytes)}`,
          short: 'Not ready to work offline',
          tone: 'needs-you' as const,
        }
      : {
          icon: CloudSlashIcon,
          title: 'You’re offline, and your chapters aren’t on this phone',
          line: 'They download when you’re back online.',
          short: 'Download paused',
          tone: 'needs-you' as const,
        };
  }
  if (o.download === 'full') {
    const stuck = myChapters[1]!;
    return {
      icon: WarningCircleIcon,
      title: `${stuck.book.name} ${stuck.chapter.number} didn’t fit on this phone`,
      line: 'Free up space to download it.',
      short: 'Phone too full to download',
      tone: 'needs-you' as const,
    };
  }
  if (o.download === 'failed') {
    const failed = myChapters[1]!;
    return {
      icon: WarningCircleIcon,
      title: `${failed.book.name} ${failed.chapter.number} didn’t download`,
      line: o.online
        ? 'The connection dropped partway. Try again, or it retries on its own.'
        : 'It tries again when you’re back online.',
      short: 'A chapter didn’t download',
      tone: 'needs-you' as const,
    };
  }
  if (o.download === 'done')
    return {
      icon: CheckCircleIcon,
      title: o.online ? 'Ready to work offline' : 'You’re offline. Your chapters are here.',
      line: `${o.myCount} chapters · ${formatBytes(o.myBytes)} on this phone`,
      short: o.online ? 'Ready to work offline' : 'Your chapters are on this phone',
      tone: 'ready' as const,
    };
  if (!o.online)
    return {
      icon: PauseIcon,
      title: 'Download paused while you’re offline',
      line: `${left} of ${o.myCount} chapters left. It picks up when you’re back online.`,
      short: 'Download paused',
      tone: 'busy' as const,
    };
  if (o.download === 'waiting')
    return {
      icon: WifiHighIcon,
      title: 'Waiting for Wi‑Fi',
      line: `${left} of ${o.myCount} chapters left · ${formatBytes(o.myBytes * (1 - PROGRESS))}`,
      short: 'Waiting for Wi‑Fi to download',
      tone: 'busy' as const,
    };
  // A failed upload waits for Try again; it doesn't hold the downloads behind it.
  if (o.uploads)
    return {
      icon: CloudArrowUpIcon,
      title: 'Downloads wait for your uploads',
      line: 'Your new take goes up first. Then your chapters download.',
      short: 'Downloads wait for your uploads',
      tone: 'busy' as const,
    };
  return {
    icon: DownloadSimpleIcon,
    title: `Downloading your chapters · ${Math.round(PROGRESS * 100)}%`,
    line: `${left} of ${o.myCount} chapters left. Keeps going if you leave the app.`,
    short: `Downloading · ${Math.round(PROGRESS * 100)}%`,
    tone: 'busy' as const,
    progress: PROGRESS,
  };
}

export { myChapters };

/** What's waiting to go up, newest first. */
export const pendingUploads = [
  { id: 'take', title: 'Mark 14:17–21 · Take 3', detail: 'Recorded this morning · 4 MB' },
  { id: 'send', title: 'Send Mark 14 to Peer Check', detail: 'Goes once the take is up' },
] as const;

/**
 * The header cloud: whether your work has reached the server. It never shows downloads; the line
 * under My work does that.
 */
/** The header cloud: whether your work reached the server. Tactile, since it shows a state. */
export const SyncButton = React.forwardRef<
  HTMLButtonElement,
  { pin?: FlowState } & React.ComponentPropsWithoutRef<'button'>
>(function SyncButton({ pin, ...props }, ref) {
  const sync = useSyncState(pin);
  return (
    <IconButton label={sync.label} ref={ref} size='xl' variant='tactile' {...props}>
      <sync.icon
        className={sync.failed ? 'text-tone-ink' : undefined}
        data-tone={sync.failed ? 'danger' : undefined}
      />
    </IconButton>
  );
});

interface SyncState {
  icon: Icon;
  label: string;
  title: string;
  line: string;
  /** Something tried to go up and didn't. */
  failed?: boolean;
}

export function useSyncState(pin?: FlowState): SyncState {
  const o = useOffline(pin);
  if (!o.online)
    return o.uploads || o.uploadFailed
      ? {
          icon: CloudSlashIcon,
          label: 'Offline. 2 changes saved on this phone',
          title: 'Saved on this phone',
          line: '2 changes go up as soon as you’re back online.',
        }
      : {
          icon: CloudSlashIcon,
          label: 'Offline. Nothing waiting to upload',
          title: 'You’re offline',
          line: 'Everything you’ve made is on the server.',
        };
  if (o.uploadFailed)
    return {
      icon: CloudWarningIcon,
      label: 'Your take didn’t upload. Open Sync to try again',
      title: 'Your take didn’t upload',
      line: 'It’s still on this phone. Try again to send it.',
      failed: true,
    };
  if (o.uploads)
    return {
      icon: CloudArrowUpIcon,
      label: o.mobileData ? 'Uploading 2 changes' : 'Waiting for Wi‑Fi to upload 2 changes',
      title: o.mobileData ? 'Uploading 2 changes' : 'Waiting for Wi‑Fi to upload',
      line: o.mobileData
        ? 'Your work goes up before any downloads.'
        : 'Your work goes up first, as soon as you’re on Wi‑Fi.',
    };
  return {
    icon: CloudCheckIcon,
    label: 'All your work is on the server',
    title: 'All your work is on the server',
    line: 'Last synced 2 minutes ago',
  };
}
