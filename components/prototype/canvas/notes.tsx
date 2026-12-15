'use client';

import * as React from 'react';

import type { Tone } from '@/registry/web/lib/tone';

import type { Flow, NoteKind } from '../define';
import type { Layout } from '../layout';

export const noteTones: Record<NoteKind, { tone: Tone; label: string }> = {
  question: { tone: 'info', label: 'Question' },
  todo: { tone: 'warning', label: 'To do' },
  decision: { tone: 'success', label: 'Decision' },
  note: { tone: 'neutral', label: 'Note' },
  new: { tone: 'info', label: 'New' },
  backlog: { tone: 'neutral', label: 'Backlog' },
};

/** Sticky notes from the flow, stacked under the frame they're about. */
export const Notes = React.memo(function Notes({ flow, layout }: { flow: Flow; layout: Layout }) {
  const placed = new Map<string, number>();
  return (
    <>
      {(flow.notes ?? []).map((note, index) => {
        const box = layout.frames[note.on];
        if (!box) return null;
        const slot = placed.get(note.on) ?? 0;
        placed.set(note.on, slot + 1);
        const { tone, label } = noteTones[note.kind];
        const size = layout.noteSlot / 10;
        return (
          <div
            className='absolute flex flex-col gap-[0.4em] overflow-hidden rounded-box bg-tone-tint p-[0.9em] text-tone-ink shadow-soft'
            data-tone={tone}
            key={index}
            style={{
              left: box.x,
              top: box.y + box.height + 32 + slot * layout.noteSlot,
              width: Math.min(box.width, layout.noteSlot * 2.6),
              maxHeight: layout.noteSlot - 24,
              fontSize: size,
              lineHeight: 1.35,
            }}
          >
            <span className='text-[0.75em] font-semibold tracking-wide uppercase'>{label}</span>
            <span className='text-fg-primary'>{note.text}</span>
          </div>
        );
      })}
    </>
  );
});
