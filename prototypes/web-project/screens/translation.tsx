'use client';

import { CheckIcon } from '@phosphor-icons/react';
import * as React from 'react';

import { useProto } from '@/components/prototype/provider';
import { cn } from '@/registry/web/lib/cn';
import { Badge } from '@/registry/web/ui/badge';
import { StageLabel } from '@/registry/web/ui/stage-label';
import { Textarea } from '@/registry/web/ui/textarea';
import { Verse, VerseText } from '@/registry/web/ui/verse-text';

import { markOne, type Pericope } from '../data';

const displayNames: Record<string, string> = {
  verse: 'Verse by verse',
  pericope: 'By pericope',
  chapter: 'Whole chapter',
};

const columns = 'grid gap-x-8 gap-y-3 lg:grid-cols-2';

function Source({ verses }: { verses: Pericope['verses'] }) {
  return (
    <VerseText className='text-body text-fg-secondary'>
      {verses.map(verse => (
        <Verse key={verse.number} number={verse.number}>
          {verse.source}
        </Verse>
      ))}
    </VerseText>
  );
}

function VerseByVerse() {
  return (
    <div className='flex flex-col gap-8'>
      {markOne
        .flatMap(pericope => pericope.verses)
        .map(verse => (
          <div className={columns} key={verse.number}>
            <Source verses={[verse]} />
            <Textarea
              aria-label={`Verse ${verse.number}`}
              defaultValue={verse.draft}
              placeholder='Draft this verse'
              rows={2}
            />
          </div>
        ))}
    </div>
  );
}

function ByPericope() {
  return (
    <div className='flex flex-col gap-10'>
      {markOne.map(pericope => (
        <section className='flex flex-col gap-3' key={pericope.heading}>
          <h2 className='text-title'>{pericope.heading}</h2>
          <div className={columns}>
            <Source verses={pericope.verses} />
            <Textarea
              aria-label={pericope.heading}
              defaultValue={pericope.verses
                .map(verse => verse.draft)
                .filter(Boolean)
                .join(' ')}
              placeholder='Draft this passage'
              rows={8}
            />
          </div>
        </section>
      ))}
    </div>
  );
}

function WholeChapter() {
  const verses = markOne.flatMap(pericope => pericope.verses);
  return (
    <div className={columns}>
      <Source verses={verses} />
      <Textarea
        aria-label='Mark 1'
        className='min-h-96'
        defaultValue={verses
          .map(verse => verse.draft)
          .filter(Boolean)
          .join(' ')}
        placeholder='Draft the chapter'
      />
    </div>
  );
}

export function TranslationScreen() {
  const { state } = useProto();
  const display = String(state.display);
  return (
    <div className='flex flex-col gap-8 px-4 py-6 sm:px-8 sm:py-8'>
      <div className='flex flex-wrap items-end justify-between gap-4'>
        <div className='flex flex-col gap-2'>
          <StageLabel stage='drafting'>Drafting</StageLabel>
          <h1 className='text-display'>Mark 1</h1>
        </div>
        <div className='flex items-center gap-3'>
          <Badge title='Change this in the account menu'>{displayNames[display] ?? display}</Badge>
          <span className='flex items-center gap-1.5 text-meta text-fg-secondary'>
            <CheckIcon className='size-3.5' />
            Saved
          </span>
        </div>
      </div>
      <div
        className={cn(
          columns,
          'border-b border-border-subtle pb-2 text-overline text-fg-secondary'
        )}
      >
        <span>Berean Standard Bible</span>
        <span className='max-lg:hidden'>Spanish draft</span>
      </div>
      {display === 'chapter' ? (
        <WholeChapter />
      ) : display === 'pericope' ? (
        <ByPericope />
      ) : (
        <VerseByVerse />
      )}
    </div>
  );
}
