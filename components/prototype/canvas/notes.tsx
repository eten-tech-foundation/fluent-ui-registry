'use client';

import * as React from 'react';

import type { Flow } from '../define';
import { notesOn } from '../graph';
import { type Layout, noteSpacing, noteWidth } from '../layout';
import { NoteByline, noteTones } from '../note';

/** Sticky notes from the flow, stacked under the frame they're about, each as tall as its text. */
export const Notes = React.memo(function Notes({ flow, layout }: { flow: Flow; layout: Layout }) {
  const size = layout.noteSlot / 10;
  return (
    <>
      {Object.values(layout.frames).map(box => {
        const notes = notesOn(flow, box.id);
        if (!notes.length) return null;
        return (
          <div
            className='absolute flex flex-col'
            key={box.id}
            style={{
              left: box.x,
              top: box.y + box.height + noteSpacing.top,
              width: noteWidth(layout.noteSlot, box.width),
              gap: noteSpacing.gap,
              fontSize: size,
              lineHeight: 1.35,
            }}
          >
            {notes.map((note, index) => {
              const { tone, label } = noteTones[note.kind];
              return (
                <div
                  className='flex flex-col gap-[0.4em] rounded-box bg-tone-tint p-[0.9em] text-tone-ink shadow-soft'
                  data-tone={tone}
                  key={index}
                >
                  <span className='flex items-center justify-between gap-[0.75em] text-[0.75em]'>
                    <span className='font-semibold tracking-wide uppercase'>{label}</span>
                    <NoteByline avatarSize={Math.round(size * 1.5)} note={note} showName={false} />
                  </span>
                  <span className='text-fg-primary'>{note.text}</span>
                </div>
              );
            })}
          </div>
        );
      })}
    </>
  );
});
