'use client';

import type { Stage } from '@/registry/web/lib/workflow';
import { StageColumnPicker, StageColumns } from '@/registry/web/ui/stage-columns';

import { type Chapter, chapterName, passageStage, progressLine } from './data';

function countsOf(chapter: Chapter): Partial<Record<Stage, number>> {
  const counts: Partial<Record<Stage, number>> = {};
  for (const passage of chapter.passages) {
    const stage = passageStage(chapter, passage);
    counts[stage] = (counts[stage] ?? 0) + 1;
  }
  return counts;
}

/** A book at a glance: a column per chapter, as tall as its passage count. */
export function ChapterBars({
  chapters,
  label,
  className,
}: {
  chapters: Chapter[];
  label: string;
  className?: string;
}) {
  return (
    <StageColumns
      className={className}
      columns={chapters.map(chapter => ({ id: chapter.id, counts: countsOf(chapter) }))}
      label={label}
    />
  );
}

/** The book tab's chapter picker, by chapter number. */
export function ChapterStrip({
  chapters,
  selected,
  onSelect,
}: {
  chapters: Chapter[];
  selected: Set<number>;
  onSelect: (numbers: Set<number>) => void;
}) {
  const byId = new Map(chapters.map(chapter => [chapter.id, chapter.number]));
  return (
    <StageColumnPicker
      columns={chapters.map(chapter => ({
        id: chapter.id,
        counts: countsOf(chapter),
        label: `${chapterName(chapter)}, ${progressLine(chapter)}`,
        marker: chapter.number,
      }))}
      listLabel='Chapters'
      pageLabels={{
        previous: 'Earlier chapters',
        next: 'Later chapters',
        page: (first, last, total) => `Chapters ${first}–${last} of ${total}`,
      }}
      selected={
        new Set(chapters.filter(chapter => selected.has(chapter.number)).map(chapter => chapter.id))
      }
      onSelectedChange={ids =>
        onSelect(new Set([...ids].map(id => byId.get(id)).filter(n => n !== undefined)))
      }
    />
  );
}
