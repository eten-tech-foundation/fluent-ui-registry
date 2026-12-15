'use client';

import { WarningIcon } from '@phosphor-icons/react';
import * as React from 'react';

import { useProto } from '@/components/prototype/provider';
import { cn } from '@/registry/web/lib/cn';
import { phaseOf, stageOfAny, type Status } from '@/registry/web/lib/workflow';
import { StageLabel } from '@/registry/web/ui/stage-label';
import { Verse, VerseText } from '@/registry/web/ui/verse-text';

import { CONFLICT_VERSE, stages, verses } from './data';

/** What the panel sets. */
export function useLabState() {
  const { state } = useProto();
  return {
    stage: String(state.stage) as Status,
    follow: state.follow !== false,
    takes: Number(state.takes) || 1,
    canKeep: state.role === 'manager',
    side: state.column === 'side',
  };
}

/** The chapter's header: its name and the stage it's in, coloured by phase. */
export function StageHeader({ stage }: { stage: Status }) {
  return (
    <header
      className='flex h-14 shrink-0 items-center gap-3 border-b border-phase-border bg-phase-tint px-6'
      data-phase={phaseOf(stage)}
      data-stage={stageOfAny(stage)}
    >
      <span className='text-title'>Mark 14</span>
      <span className='text-body-sm text-fg-primary'>The Last Supper · 14:22–25</span>
      <StageLabel className='ms-auto' stage={stage}>
        {stages.find(({ value }) => value === stage)?.label}
      </StageLabel>
    </header>
  );
}

export interface PassageTextProps {
  text: Record<number, string>;
  /** The verse the player is on. */
  verse: number;
  playing: boolean;
  conflict: boolean;
  /** Light the verse playing and fade the rest. */
  follow: boolean;
  /** Picking a verse plays from it. Missing, the text can't be picked, like the source. */
  onPick?: (verse: number) => void;
  lang?: string;
}

/**
 * The passage, set for listening along. While the take plays, the verse being heard lights up in
 * the stage's colour. Picking a verse plays from it.
 */
export function PassageText({
  text,
  verse,
  playing,
  conflict,
  follow,
  onPick,
  lang,
}: PassageTextProps) {
  return (
    <VerseText lang={lang}>
      {verses.map(number => {
        const current = follow && (playing || conflict) && number === verse;
        const takes = conflict && number === CONFLICT_VERSE;
        return (
          <Verse
            aria-current={current ? 'true' : undefined}
            aria-label={onPick ? `Play from verse ${number}` : undefined}
            className={cn(
              '-mx-3 rounded-control px-3 py-1',
              current && 'bg-phase-tint shadow-[inset_3px_0_0_var(--phase-vivid)]',
              onPick &&
                'cursor-pointer outline-none hover:bg-surface-sunken focus-visible:ring-2 focus-visible:ring-tone-ink'
            )}
            dimmed={follow && playing && !current}
            key={number}
            number={number}
            role={onPick ? 'button' : undefined}
            tabIndex={onPick ? 0 : undefined}
            onClick={onPick ? () => onPick(number) : undefined}
            onKeyDown={
              onPick
                ? event => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      onPick(number);
                    }
                  }
                : undefined
            }
          >
            {text[number]}
            {takes ? (
              <span
                className='ms-2 inline-flex items-center gap-1 align-middle text-meta text-tone-ink'
                data-tone='warning'
              >
                <WarningIcon aria-hidden className='size-4' weight='fill' />
                Two people recorded this verse
              </span>
            ) : null}
          </Verse>
        );
      })}
    </VerseText>
  );
}

/** Floats its child in the bottom end corner of the column it sits in. */
export function PlayerDock({ children }: { children: React.ReactNode }) {
  return (
    <div className='pointer-events-none absolute inset-x-0 bottom-6 flex justify-end px-6'>
      {children}
    </div>
  );
}
