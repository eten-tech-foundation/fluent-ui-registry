'use client';

import * as React from 'react';

import type { Flow } from '../define';
import type { Layout } from '../layout';
import { NoteByline, noteTones } from '../note';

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
            <span className='flex items-center justify-between gap-[0.75em] text-[0.75em]'>
              <span className='font-semibold tracking-wide uppercase'>{label}</span>
              <NoteByline avatarSize={Math.round(size * 1.5)} note={note} showName={false} />
            </span>
            <span className='text-fg-primary'>{note.text}</span>
          </div>
        );
      })}
    </>
  );
});
