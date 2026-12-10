'use client';

import * as React from 'react';

import type { Stage } from '@/registry/web/lib/workflow';
import {
  type PickableColumn,
  type StageColumn,
  StageColumnPicker,
  StageColumns,
} from '@/registry/web/ui/stage-columns';

const stages: Stage[] = [
  'complete',
  'consultant',
  'theological',
  'linguist',
  'community',
  'peer',
  'drafting',
  'not-started',
];
const stageNames: Record<Stage, string> = {
  complete: 'complete',
  consultant: 'in consultant check',
  theological: 'in theological check',
  linguist: 'in linguist check',
  community: 'in community review',
  peer: 'in peer check',
  drafting: 'drafting',
  'not-started': 'not started',
};

function chapters(total: number, sizes: number[], reached: number[]): PickableColumn[] {
  return Array.from({ length: total }, (_, i) => {
    const size = sizes[i % sizes.length] ?? 3;
    const stage = stages[Math.min(stages.length - 1, reached[i] ?? stages.length - 1)] as Stage;
    return {
      id: String(i + 1),
      counts: { [stage]: size },
      label: `Chapter ${i + 1}, ${size} passages ${stageNames[stage]}`,
      marker: i + 1,
    };
  });
}

const mark = chapters(
  16,
  [4, 3, 3, 5, 4, 6, 3, 4, 5, 6, 4, 5, 3, 7, 5, 2],
  [0, 0, 0, 1, 1, 2, 3, 3, 4]
);

// #region StageColumnsDemo
const books: { name: string; summary: string; columns: StageColumn[] }[] = [
  { name: 'Mark', summary: 'Mark, 16 chapters: 3 complete, 6 in progress', columns: mark },
  {
    name: 'Luke',
    summary: 'Luke, 24 chapters: 2 in peer check, 4 drafting',
    columns: chapters(24, [5, 6, 4, 7, 5, 3], [5, 5, 6, 6, 6, 6]),
  },
  {
    name: 'John',
    summary: 'John, 21 chapters, none started',
    columns: chapters(21, [4, 3, 5, 6, 4], []),
  },
];

export function StageColumnsDemo() {
  return (
    <div className='flex w-full max-w-lg flex-col gap-4'>
      {books.map(book => (
        <div key={book.name} className='grid grid-cols-[4rem_1fr] items-end gap-3'>
          <span className='text-body-sm text-fg-secondary'>{book.name}</span>
          <StageColumns columns={book.columns} label={book.summary} />
        </div>
      ))}
    </div>
  );
}
// #endregion StageColumnsDemo

// #region StageColumnPickerDemo
export function StageColumnPickerDemo() {
  const [selected, setSelected] = React.useState<ReadonlySet<string>>(new Set(['4', '5']));
  return (
    <div className='flex w-full max-w-lg flex-col gap-3'>
      <StageColumnPicker
        columns={mark}
        listLabel='Chapters'
        pageLabels={{
          previous: 'Earlier chapters',
          next: 'Later chapters',
          page: (first, last, total) => `Chapters ${first}–${last} of ${total}`,
        }}
        selected={selected}
        onSelectedChange={setSelected}
      />
      <p className='text-body-sm text-fg-secondary'>
        {selected.size === 0 ? 'No chapters picked' : `Picked: ${[...selected].join(', ')}`}
      </p>
    </div>
  );
}
// #endregion StageColumnPickerDemo

// #region StageColumnPickerPaged
const psalms = chapters(
  150,
  [6, 4, 8, 5, 12, 3, 7, 9, 4, 10],
  Array.from({ length: 60 }, (_, i) => Math.floor(i / 12))
);

export function StageColumnPickerPaged() {
  const [selected, setSelected] = React.useState<ReadonlySet<string>>(new Set());
  return (
    <StageColumnPicker
      className='w-full'
      columns={psalms}
      listLabel='Psalms'
      pageLabels={{
        previous: 'Earlier psalms',
        next: 'Later psalms',
        page: (first, last, total) => `Psalms ${first}–${last} of ${total}`,
      }}
      pageSize={50}
      selected={selected}
      onSelectedChange={setSelected}
    />
  );
}
// #endregion StageColumnPickerPaged
