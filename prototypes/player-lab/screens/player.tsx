'use client';

import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';

import { draft, source } from '../data';
import { useLabPlayer } from '../player';
import { phaseOf, stageOfAny } from '@/registry/web/lib/workflow';

import { PassageText, PlayerDock, StageHeader, useLabState } from '../text';

/**
 * One page, one player, working as it does on a stage. It opens small; the player itself expands
 * and shrinks. The panel sets the takes, who's signed in and the column without drawing a new
 * player, so those changes animate too. The player and the text share a clock: playing lights the
 * verse, and picking a verse plays from it.
 */
export function PlayerScreen() {
  const { stage, follow, takes, canKeep, side } = useLabState();
  const [expanded, setExpanded] = React.useState(false);
  const { player, verse, conflict, playing, playFrom } = useLabPlayer({
    expanded,
    onExpandedChange: setExpanded,
    takes,
    canKeep,
  });

  return (
    <div
      className='flex h-full flex-col bg-bg-default'
      data-phase={phaseOf(stage)}
      data-stage={stageOfAny(stage)}
    >
      <StageHeader stage={stage} />
      <div
        className={cn('grid min-h-0 flex-1', side ? 'grid-cols-[1fr_1fr_320px]' : 'grid-cols-1')}
      >
        {side ? (
          <section aria-label='Source' className='overflow-y-auto border-e border-border-subtle'>
            <div className='px-8 pt-8 pb-48'>
              <p className='mb-4 text-meta text-fg-secondary'>BSB</p>
              <PassageText
                conflict={false}
                follow={follow}
                playing={playing}
                text={source}
                verse={verse}
              />
            </div>
          </section>
        ) : null}
        {/* The same section in both layouts, so the player isn't drawn again when it moves. */}
        <section aria-label='Draft' className='relative min-w-0'>
          <div className='h-full overflow-y-auto'>
            <div className={cn('pt-8 pb-48', side ? 'px-8' : 'mx-auto max-w-[760px] px-10')}>
              {side ? (
                <p className='mb-4 text-meta text-fg-secondary'>Spanish · your draft</p>
              ) : null}
              <PassageText
                conflict={conflict}
                follow={follow}
                lang='es'
                playing={playing}
                text={draft}
                verse={verse}
                onPick={playFrom}
              />
            </div>
          </div>
          {/* Docked to the text column, not the window. */}
          <div
            className={cn('pointer-events-none absolute inset-0', !side && 'mx-auto max-w-[760px]')}
          >
            <PlayerDock>{player}</PlayerDock>
          </div>
        </section>
        {side ? (
          <aside
            aria-label='Resources'
            className='flex flex-col gap-3 border-s border-border-subtle bg-surface-sunken p-5'
          >
            <p className='text-label'>Resources</p>
            {['Translation notes', 'Key terms', 'Images & maps'].map(name => (
              <div
                className='h-20 rounded-card border border-border-subtle bg-surface-raised p-3 text-body-sm text-fg-secondary'
                key={name}
              >
                {name}
              </div>
            ))}
          </aside>
        ) : null}
      </div>
    </div>
  );
}
