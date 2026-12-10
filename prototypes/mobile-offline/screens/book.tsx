'use client';

import { CaretRightIcon } from '@phosphor-icons/react';

import { MobileScreen, ScreenHeader } from '@/components/prototype/mobile/screen';
import { ProtoLink } from '@/components/prototype/proto-link';
import { cn } from '@/registry/web/lib/cn';
import { StageLabel } from '@/registry/web/ui/stage-label';

import { markPassages, type PassageRow, project } from '../data';

function Row({ row }: { row: PassageRow }) {
  const content = (
    <>
      <span className='flex min-w-0 flex-1 flex-col gap-1'>
        <span className='text-meta text-fg-secondary tabular-nums'>{row.reference}</span>
        <span className='truncate text-label'>{row.title}</span>
        <StageLabel className='text-fg-secondary' stage={row.stage}>
          {row.stageLabel}
        </StageLabel>
      </span>
      {row.linked ? <CaretRightIcon className='size-5 text-fg-secondary rtl:-scale-x-100' /> : null}
    </>
  );
  const className =
    'flex w-full items-center gap-3 rounded-box bg-surface-highlight px-4 py-3 text-start';
  return row.linked ? (
    <ProtoLink link='book.passage'>
      <button
        className={cn(
          className,
          'cursor-pointer hover:bg-surface-default focus-visible:ring-2 focus-visible:ring-tone-ink focus-visible:outline-none'
        )}
        type='button'
      >
        {content}
      </button>
    </ProtoLink>
  ) : (
    <div className={className}>{content}</div>
  );
}

export function BookScreen() {
  return (
    <MobileScreen
      className='flex flex-col gap-6'
      header={<ScreenHeader eyebrow={project.name} title='Mark' />}
    >
      {markPassages.map(({ chapter, passages }) => (
        <section className='flex flex-col gap-2' key={chapter}>
          <h2 className='text-overline text-fg-secondary'>Chapter {chapter}</h2>
          {passages.map(row => (
            <Row key={row.reference} row={row} />
          ))}
        </section>
      ))}
    </MobileScreen>
  );
}
