/*
 * Mock data for Settings and Prepare for Offline, shaped like fluent-mobile's prepare-offline types
 * (src/types/prepareOffline/types.ts). Names, sizes and assignments are made up; resource names,
 * tiers and kinds follow the mobile catalog (Tier 1 Source Bible and Translation Notes, Tier 2
 * Translation Words and Questions, Tier 3 reference material).
 */

const MB = 1024 * 1024;
const GB = MB * 1024;

export type ResourceTier = 1 | 2 | 3;
export type ResourceKind = 'text' | 'audio' | 'image';

export interface PrepareBook {
  /** Stable key, used in chapter keys like `mark:3`. */
  id: string;
  name: string;
  chapters: number;
  /** Chapters assigned to the signed-in translator. */
  assigned?: readonly number[];
}

export interface PrepareProject {
  id: number;
  name: string;
  language: string;
  /** Mobile's ProjectRow cloud: CloudCheck when synced, CloudUpload when pending, none otherwise. */
  syncState: 'synced' | 'pending' | 'none';
  books: readonly PrepareBook[];
}

/** The project the `preparedForOffline` knob stands for. */
export const preparedProjectId = 1;

export const prepareProjects: readonly PrepareProject[] = [
  {
    id: 1,
    name: 'Living Water Initiative',
    language: 'Spanish',
    syncState: 'synced',
    books: [
      { id: 'mark', name: 'Mark', chapters: 16, assigned: [1, 2, 3] },
      { id: 'ruth', name: 'Ruth', chapters: 4 },
      { id: 'jonah', name: 'Jonah', chapters: 4 },
    ],
  },
  {
    id: 2,
    name: 'Río de Vida',
    language: 'Spanish',
    syncState: 'none',
    books: [{ id: 'luke', name: 'Luke', chapters: 24 }],
  },
];

export function chapterCount(project: PrepareProject): number {
  return project.books.reduce((sum, book) => sum + book.chapters, 0);
}

export function chapterKey(book: PrepareBook, chapter: number): string {
  return `${book.id}:${chapter}`;
}

export function assignedChapterKeys(project: PrepareProject): string[] {
  return project.books.flatMap(book =>
    (book.assigned ?? []).map(chapter => chapterKey(book, chapter))
  );
}

export interface CatalogEntry {
  /** `<group>:<kind>`, as mobile ids aggregated rows. */
  id: string;
  tier: ResourceTier;
  kind: ResourceKind;
  groupName: string;
  /** Bytes per selected chapter. */
  bytesPerChapter: number;
  /** Shown instead of a size, for rows sync handles (Source Bible text). Never downloaded. */
  displayValue?: string;
}

/** The catalog for any selection, in mobile's order: tier, then group, text before audio. */
export const catalogEntries: readonly CatalogEntry[] = [
  {
    id: 'source-bible-text-synced',
    tier: 1,
    kind: 'text',
    groupName: 'Source Bible',
    bytesPerChapter: 0,
    displayValue: 'Included',
  },
  {
    id: 'Source Bible:audio',
    tier: 1,
    kind: 'audio',
    groupName: 'Source Bible',
    bytesPerChapter: 7.6 * MB,
  },
  {
    id: 'Translation Notes:text',
    tier: 1,
    kind: 'text',
    groupName: 'Translation Notes',
    bytesPerChapter: 0.3 * MB,
  },
  {
    id: 'Translation Notes:audio',
    tier: 1,
    kind: 'audio',
    groupName: 'Translation Notes',
    bytesPerChapter: 4.2 * MB,
  },
  {
    id: 'Translation Words:text',
    tier: 2,
    kind: 'text',
    groupName: 'Translation Words',
    bytesPerChapter: 0.6 * MB,
  },
  {
    id: 'Translation Words:audio',
    tier: 2,
    kind: 'audio',
    groupName: 'Translation Words',
    bytesPerChapter: 3.1 * MB,
  },
  {
    id: 'Translation Questions:text',
    tier: 2,
    kind: 'text',
    groupName: 'Translation Questions',
    bytesPerChapter: 0.1 * MB,
  },
  {
    id: 'Reference Images:image',
    tier: 3,
    kind: 'image',
    groupName: 'Reference Images',
    bytesPerChapter: 2.4 * MB,
  },
  {
    id: 'Bible Commentary:text',
    tier: 3,
    kind: 'text',
    groupName: 'Bible Commentary',
    bytesPerChapter: 0.5 * MB,
  },
];

export interface StoredResource {
  id: string;
  resourceName: string;
  kind: ResourceKind;
  bytes: number;
}

/** What other projects already keep on the phone, for Manage device storage. */
export const seededStorage: Readonly<Record<number, readonly StoredResource[]>> = {
  2: [
    { id: 'rdv:Source Bible:audio', resourceName: 'Source Bible', kind: 'audio', bytes: 30.4 * MB },
    {
      id: 'rdv:Translation Notes:text',
      resourceName: 'Translation Notes',
      kind: 'text',
      bytes: 1.2 * MB,
    },
    {
      id: 'rdv:Translation Notes:audio',
      resourceName: 'Translation Notes',
      kind: 'audio',
      bytes: 16.8 * MB,
    },
  ],
};

/** The phone's disk, and what Fluent keeps outside downloads (database, drafts). */
export const device = { totalBytes: 64 * GB, freeBytes: 21.4 * GB, appBytes: 18 * MB };

/** Simulated download speed, in bytes per tick of 100 ms. */
export const bytesPerTick = 2.5 * MB;

/** `formatByteSize` from fluent-mobile src/utils/formatByteSize.ts. */
export function formatByteSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < MB) return `${Math.round(bytes / 1024)} KB`;
  const mb = bytes / MB;
  if (Math.abs(mb - Math.round(mb)) < 0.05) return `${Math.round(mb)} MB`;
  return `${mb.toFixed(1)} MB`;
}

/** `formatStorageCapacity`: GB once it's large. */
export function formatStorageCapacity(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes >= GB) {
    const gb = bytes / GB;
    if (Math.abs(gb - Math.round(gb)) < 0.05) return `${Math.round(gb)} GB`;
    return `${gb.toFixed(1)} GB`;
  }
  return formatByteSize(bytes);
}

/** `kindLabel` from src/utils/prepareOfflineResourceId.ts. */
export function kindLabel(kind: ResourceKind): string {
  if (kind === 'text') return 'Text';
  if (kind === 'image') return 'Image';
  return 'Audio';
}

/** Mobile copy, from src/constants/messages.ts. */
export const copy = {
  instruction: 'Download project resources to work without a connection.',
  transferOffline: 'Connect to the internet to upload and download.',
  storageEmptyOtherProjects: 'No resources from other projects on this device.',
  storageSelectToDelete: 'Select items to delete',
  storageDeleteSelected: 'Delete Selected',
} as const;
