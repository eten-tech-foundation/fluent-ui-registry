'use client';

import { ArrowSquareOutIcon } from '@phosphor-icons/react';

import { cn } from '@/registry/web/lib/cn';
import { Button } from '@/registry/web/ui/button';

import { useProto } from './provider';

/** Diagonal hatching for anything not built yet, on the board and in the prototype. */
export const hatched =
  'bg-[repeating-linear-gradient(135deg,var(--color-border-subtle)_0_2px,transparent_2px_14px)]';

/** What a stub screen shows when someone clicks through to it. */
export function StubScreen({ id }: { id: string }) {
  const { flow, stack, back } = useProto();
  const screen = flow.screens[id];
  return (
    <div
      className={cn(
        'flex h-full flex-col items-center justify-center gap-4 bg-surface-default p-8 text-center',
        hatched
      )}
      data-slot='proto-stub'
    >
      <div className='flex max-w-sm flex-col items-center gap-3 rounded-box bg-surface-highlight p-6 shadow-soft'>
        <p className='text-overline text-fg-secondary'>Not built yet</p>
        <h1 className='text-title text-fg-primary'>{screen?.title ?? id}</h1>
        {screen?.description ? (
          <p className='text-body-sm text-fg-secondary'>{screen.description}</p>
        ) : null}
        <div className='flex flex-wrap justify-center gap-2 pt-1'>
          {stack.length > 1 ? (
            <Button size='sm' variant='outline' onClick={back}>
              Back
            </Button>
          ) : null}
          {screen?.figma ? (
            <Button asChild size='sm' variant='soft'>
              <a href={screen.figma} rel='noreferrer' target='_blank'>
                Open in Figma
                <ArrowSquareOutIcon />
              </a>
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
