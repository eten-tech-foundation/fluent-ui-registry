'use client';

import {
  CaretLeftIcon,
  CaretRightIcon,
  CheckIcon,
  KeyReturnIcon,
  ListBulletsIcon,
  MicrophoneIcon,
  ParagraphIcon,
  TextHIcon,
} from '@phosphor-icons/react';
import * as React from 'react';

import { ProtoFlag } from '@/components/prototype/flag';
import { cn } from '@/registry/web/lib/cn';
import { Avatar } from '@/registry/web/ui/avatar';
import { Button } from '@/registry/web/ui/button';
import { Checkbox } from '@/registry/web/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/registry/web/ui/dropdown-menu';
import { IconButton } from '@/registry/web/ui/icon-button';
import { Tabs, TabsList, TabsTrigger } from '@/registry/web/ui/tabs';
import { Textarea } from '@/registry/web/ui/textarea';
import { toast } from '@/registry/web/ui/toaster';
import { VerseMark } from '@/registry/web/ui/verse-text';

import {
  type ChangeKind,
  findings,
  notes,
  passage,
  personName,
  sections,
  source,
  type Wording,
  wordings,
} from './stage-data';

/* Marks. --------------------------------------------------------------------------------------- */

type Piece = string | { id: string; words: string };

/** Splits `{id:words}` marks out of a verse. */
export function pieces(text: string): Piece[] {
  const out: Piece[] = [];
  let at = 0;
  for (const match of text.matchAll(/\{([^:}]+):([^}]+)\}/g)) {
    const index = match.index ?? 0;
    if (index > at) out.push(text.slice(at, index));
    out.push({ id: match[1] ?? '', words: match[2] ?? '' });
    at = index + match[0].length;
  }
  if (at < text.length) out.push(text.slice(at));
  return out;
}

/** The verse without its marks, for a text box. */
export function plain(text: string): string {
  return pieces(text)
    .map(piece => (typeof piece === 'string' ? piece : piece.words))
    .join('');
}

/** What the marks on the page are doing right now. */
export interface MarkState {
  /** The note or finding that's open. */
  selected?: string;
  resolved?: ReadonlySet<string>;
  /** Findings ignored here. */
  ignored?: ReadonlySet<string>;
  onSelect?: (id: string) => void;
  /** Every note is settled: the text reads plain. */
  quiet?: boolean;
}

function Mark({ id, words, marks }: { id: string; words: string; marks: MarkState }) {
  if (marks.quiet) return <>{words}</>;
  if (id.startsWith('edit-')) return <VerseMark edited>{words}</VerseMark>;
  const finding = findings.find(item => item.id === id);
  if (finding) {
    if (marks.ignored?.has(id)) return <>{words}</>;
    return (
      <VerseMark
        kind='note'
        selected={marks.selected === id}
        onSelect={marks.onSelect ? () => marks.onSelect?.(id) : undefined}
      >
        {words}
      </VerseMark>
    );
  }
  // A note belongs to its verse, not to words in it: the verse carries the mark (see NoteVerse).
  return <>{words}</>;
}

/** The note on a verse, from the `{id:words}` marks in its text. */
export function noteOnVerse(text: string): string | undefined {
  for (const match of text.matchAll(/\{([^:}]+):/g)) {
    const id = match[1];
    if (id && notes[id]) return id;
  }
  return undefined;
}

/**
 * A verse with a note. The note is about the whole verse, as notes are today: its open note fills
 * the verse a step deeper in the comment amber, with an underline. Colour never means a stage here.
 */
function NoteVerse({
  id,
  marks,
  children,
}: {
  id?: string;
  marks: MarkState;
  children: React.ReactNode;
}) {
  if (!id || marks.quiet || marks.selected !== id) return <>{children}</>;
  return (
    <span className='rounded-chip bg-accent-comment/24 [box-decoration-break:clone] px-0.5 underline decoration-accent-comment decoration-2 underline-offset-4'>
      {children}
    </span>
  );
}

/** A verse number; with a note on the verse, it opens the note and wears the comment amber. */
function NoteNum({ n, id, marks }: { n: number; id?: string; marks: MarkState }) {
  if (!id || marks.quiet) return <Num n={n} />;
  const resolved = marks.resolved?.has(id);
  return (
    <button
      aria-label={`${personName(notes[id]?.author ?? '')}’s note on verse ${n}`}
      aria-pressed={marks.selected === id}
      className={cn(
        'me-1.5 cursor-pointer rounded-chip px-1 font-display text-label tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-tone-ink',
        resolved
          ? 'inset-ring-border-default text-fg-secondary inset-ring-1'
          : 'bg-accent-comment/24 text-fg-primary'
      )}
      type='button'
      onClick={() => marks.onSelect?.(id)}
    >
      {n}
    </button>
  );
}

export function MarkedText({ text, marks }: { text: string; marks: MarkState }) {
  return (
    <>
      {pieces(text).map((piece, index) =>
        typeof piece === 'string' ? (
          <React.Fragment key={index}>{piece}</React.Fragment>
        ) : (
          <Mark id={piece.id} key={index} marks={marks} words={piece.words} />
        )
      )}
    </>
  );
}

/* Change marks. -------------------------------------------------------------------------------- */

const changeTone: Record<ChangeKind, string> = {
  added: 'success',
  edited: 'warning',
  removed: 'danger',
};

export const changeLabels: Record<ChangeKind, string> = {
  added: 'Added',
  edited: 'Edited',
  removed: 'Removed',
};

/** Paints a changed verse while Show changes is on. */
function Changed({ kind, children }: { kind?: ChangeKind; children: React.ReactNode }) {
  if (!kind) return <>{children}</>;
  return (
    <span
      className='rounded-chip bg-tone-tint [box-decoration-break:clone] px-0.5'
      data-tone={changeTone[kind]}
    >
      {children}
    </span>
  );
}

export function ChangeLegend() {
  return (
    <div className='flex items-center gap-4 text-meta text-fg-secondary'>
      {(Object.keys(changeTone) as ChangeKind[]).map(kind => (
        <span className='flex items-center gap-1.5' key={kind}>
          <span
            aria-hidden
            className='size-2.5 rounded-full bg-tone'
            data-tone={changeTone[kind]}
          />
          {changeLabels[kind]}
        </span>
      ))}
    </div>
  );
}

/* Shared pieces. ------------------------------------------------------------------------------- */

function Num({ n, className }: { n: number; className?: string }) {
  return (
    <span
      className={cn(
        'me-1.5 font-display text-label text-fg-secondary tabular-nums select-none',
        className
      )}
    >
      {n}
    </span>
  );
}

/**
 * The format bar, as the app has it: Paragraph, Section heading and Poetry line. The heading's
 * level opens from its button as a menu instead of lining up in the bar.
 */
export function FormatBar({
  current = 'p',
  disabled,
  className,
}: {
  current?: string;
  disabled?: boolean;
  className?: string;
}) {
  const [on, setOn] = React.useState(current);
  const level = on.startsWith('h') ? Number(on.slice(1)) : null;
  return (
    <div aria-label='Format' className={cn('flex items-center gap-0.5', className)} role='toolbar'>
      <IconButton
        disabled={disabled}
        label='Paragraph'
        selected={on === 'p'}
        size='sm'
        variant='ghost'
        onClick={() => setOn('p')}
      >
        <ParagraphIcon />
      </IconButton>
      <DropdownMenu>
        <DropdownMenuTrigger asChild disabled={disabled}>
          <IconButton
            disabled={disabled}
            label={level ? `Section heading, level ${level}` : 'Section heading'}
            selected={level !== null}
            size='sm'
            variant='ghost'
          >
            <TextHIcon />
          </IconButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent align='start'>
          {[1, 2, 3, 4].map(n => (
            <DropdownMenuItem key={n} onSelect={() => setOn(`h${n}`)}>
              Level {n}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <IconButton
        disabled={disabled}
        label='Poetry line'
        selected={on === 'q'}
        size='sm'
        variant='ghost'
        onClick={() => setOn('q')}
      >
        <ListBulletsIcon />
      </IconButton>
    </div>
  );
}

/** BSB source or back translation, for the left column. */
export function SourcePicker({
  value,
  onChange,
}: {
  value: 'bsb' | 'back';
  onChange: (value: 'bsb' | 'back') => void;
}) {
  return (
    <Tabs value={value} onValueChange={next => onChange(next as 'bsb' | 'back')}>
      <TabsList aria-label='Read alongside'>
        <TabsTrigger className='text-overline' value='bsb'>
          BSB source
        </TabsTrigger>
        <TabsTrigger className='text-overline' value='back'>
          Back translation
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
}

/* Verse view. ---------------------------------------------------------------------------------- */

export interface VerseViewProps {
  drafts: Record<number, string>;
  active: number;
  editable: boolean;
  /** The text is read-only for this person, but they can still read the verse being written. */
  readOnly?: boolean;
  onActive: (verse: number) => void;
  onDraft: (verse: number, text: string) => void;
  onNext: () => void;
}

const CHAPTER_VERSES = 72;
const PER_PAGE = 10;
/** Outside the passage, the verses drafted already: those before it and the next 14 after. */
const draftedOutside = (verse: number) =>
  verse < (passage.verses[0] ?? 0) || (verse > (passage.verses.at(-1) ?? 0) && verse <= 39);

/**
 * Drafting, verse by verse. The chips cover the whole chapter, ten at a time. In the passage, the
 * verses done sit above the box for the one being written, and the ones still to come show greyed
 * below it. An empty verse opens with a suggested draft in faint text.
 */
export function VerseView({
  drafts,
  active,
  editable,
  readOnly,
  onActive,
  onDraft,
  onNext,
}: VerseViewProps) {
  const [side, setSide] = React.useState<'bsb' | 'back'>('bsb');
  const [page, setPage] = React.useState(() => Math.floor((active - 1) / PER_PAGE));
  const pages = Math.ceil(CHAPTER_VERSES / PER_PAGE);
  const from = page * PER_PAGE + 1;
  const to = Math.min(from + PER_PAGE - 1, CHAPTER_VERSES);
  const last = passage.verses.at(-1) ?? active;
  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-col gap-2'>
        <span className='text-overline text-fg-secondary'>
          {passage.title} · {passage.range}
        </span>
        <div className='flex flex-wrap items-center gap-2'>
          <IconButton
            disabled={page === 0}
            label='Earlier verses'
            size='sm'
            variant='ghost'
            onClick={() => setPage(page - 1)}
          >
            <CaretLeftIcon />
          </IconButton>
          {Array.from({ length: to - from + 1 }, (_, i) => from + i).map(verse => {
            const inPassage = passage.verses.includes(verse);
            const done = inPassage
              ? verse !== active && (drafts[verse] ?? '').trim().length > 0
              : draftedOutside(verse);
            const reachable = inPassage ? verse <= active || done : done;
            return (
              <Button
                aria-current={verse === active ? 'step' : undefined}
                className='min-w-11 rounded-full'
                disabled={!reachable}
                key={verse}
                size='sm'
                variant={verse === active ? 'inverse' : 'outline'}
                onClick={() =>
                  inPassage
                    ? onActive(verse)
                    : toast(`Only ${passage.range} is written out in this prototype`)
                }
              >
                {done ? <CheckIcon /> : null}
                {verse}
              </Button>
            );
          })}
          <IconButton
            disabled={page === pages - 1}
            label='Later verses'
            size='sm'
            variant='ghost'
            onClick={() => setPage(page + 1)}
          >
            <CaretRightIcon />
          </IconButton>
          <span className='text-meta text-fg-secondary'>
            {from}–{to} of {CHAPTER_VERSES}
          </span>
        </div>
      </div>

      <div className='grid grid-cols-2 gap-x-10'>
        <SourcePicker value={side} onChange={setSide} />
        <span className='self-end pb-2 text-overline text-fg-secondary'>Spanish · Your draft</span>
      </div>

      {passage.verses.map(verse => {
        const upcoming = verse > active && !(drafts[verse] ?? '').trim();
        const suggestion = plain(wordings.peer[verse] ?? '');
        const empty = !(drafts[verse] ?? '').trim();
        return (
          <div
            className={cn('grid grid-cols-2 items-start gap-x-10', upcoming && 'opacity-50')}
            key={verse}
          >
            <p className='text-reading text-fg-secondary'>
              <Num n={verse} />
              {source[side][verse]}
            </p>
            {verse === active && !readOnly ? (
              <div className='flex flex-col gap-2'>
                <div className='flex items-start gap-2'>
                  <Num className='pt-3' n={verse} />
                  <div className='relative flex-1'>
                    <Textarea
                      aria-label={`Verse ${verse}`}
                      autoFocus={editable}
                      className='min-h-28 pb-14'
                      disabled={!editable}
                      placeholder={editable && empty ? suggestion : undefined}
                      size='reading'
                      value={drafts[verse] ?? ''}
                      onChange={event => onDraft(verse, event.target.value)}
                      onKeyDown={event => {
                        if (event.key === 'Tab' && !event.shiftKey && empty && suggestion) {
                          event.preventDefault();
                          onDraft(verse, suggestion);
                        } else if (event.key === 'Enter' && !event.shiftKey) {
                          event.preventDefault();
                          onNext();
                        }
                      }}
                    />
                    <div className='absolute end-3 bottom-3 flex items-center gap-1'>
                      <Button
                        disabled={!editable || verse === last}
                        size='sm'
                        variant='soft'
                        onClick={onNext}
                      >
                        Next verse
                        <KeyReturnIcon />
                      </Button>
                      <IconButton disabled={!editable} label='Dictate' size='sm' variant='ghost'>
                        <MicrophoneIcon />
                      </IconButton>
                    </div>
                  </div>
                </div>
                {editable && empty && suggestion ? (
                  <ProtoFlag
                    className='ms-8 self-start'
                    kind='backlog'
                    label='A suggested draft that shows on its own is a future feature.'
                  >
                    <span className='text-meta text-fg-secondary'>
                      Suggested draft · Tab to use it, or start typing
                    </span>
                  </ProtoFlag>
                ) : null}
              </div>
            ) : upcoming ? (
              <p className='text-reading text-fg-secondary'>
                <Num n={verse} />
                Not written yet
              </p>
            ) : (
              <p className='text-reading'>
                <Num n={verse} />
                {drafts[verse]}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* Pericope view. ------------------------------------------------------------------------------- */

export interface PericopeViewProps {
  wording: Wording;
  marks: MarkState;
  /** Whose draft the column is, like "Ana's draft". */
  draftLabel: string;
  /** Shows the format bar, and lets the person type into the verses. */
  editable?: boolean;
  /** Peer check's tick for the passage. */
  checked?: boolean;
  onChecked?: (checked: boolean) => void;
  /** Avatars in the side column, for verses with notes. */
  gutter?: boolean;
  changes?: Record<number, ChangeKind>;
  /** The verse the take is on, ruled in the accent. */
  playing?: number;
  leftSide?: 'bsb' | 'back';
}

/** One passage: its heading, the source beside the draft, verse for verse. */
export function PericopeView({
  wording,
  marks,
  draftLabel,
  editable,
  checked,
  onChecked,
  gutter,
  changes,
  playing,
  leftSide,
}: PericopeViewProps) {
  const [side, setSide] = React.useState<'bsb' | 'back'>(leftSide ?? 'bsb');
  const columns = gutter ? 'grid-cols-[1fr_1fr_2rem]' : 'grid-cols-2';
  return (
    <div className='flex flex-col gap-6'>
      <div className={cn('grid items-end gap-x-10', columns)}>
        <div className='flex flex-col gap-1'>
          <span className='text-meta text-fg-secondary'>{passage.range}</span>
          <h2 className='text-title'>{passage.title}</h2>
        </div>
        {onChecked ? (
          <ProtoFlag
            className='self-center'
            kind='new'
            label='A tick per passage is new: the app has one peer check status for the whole chapter.'
          >
            <label className='flex items-center gap-2 text-label'>
              <Checkbox checked={checked} onCheckedChange={value => onChecked(value === true)} />
              Passage checked
            </label>
          </ProtoFlag>
        ) : null}
      </div>
      <div className={cn('grid items-center gap-x-10', columns)}>
        <SourcePicker value={side} onChange={setSide} />
        <div className='flex items-center gap-3'>
          <span className='text-overline text-fg-secondary'>Spanish · {draftLabel}</span>
          {editable ? <FormatBar /> : null}
        </div>
      </div>
      {passage.verses.map(verse => {
        const text = wordings[wording][verse] ?? '';
        const noteId = noteOnVerse(text);
        const note = gutter && noteId ? notes[noteId] : undefined;
        return (
          <div className={cn('grid items-start gap-x-10', columns)} key={verse}>
            <p className='text-reading text-fg-secondary'>
              <Num n={verse} />
              {source[side][verse]}
            </p>
            <p
              className={cn(
                'text-reading outline-none',
                playing === verse && '-ms-4 border-s-2 border-accent-primary ps-4'
              )}
              contentEditable={editable}
              suppressContentEditableWarning
            >
              {playing === verse ? (
                <Num className='text-accent-primary' n={verse} />
              ) : (
                <NoteNum id={noteId} marks={marks} n={verse} />
              )}
              <Changed kind={changes?.[verse]}>
                <NoteVerse id={noteId} marks={marks}>
                  <MarkedText marks={marks} text={text} />
                </NoteVerse>
              </Changed>
            </p>
            {gutter ? (
              note ? (
                <button
                  aria-label={`${personName(note.author)}’s note on verse ${verse}`}
                  className='mt-2 cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-tone-ink'
                  type='button'
                  onClick={() => marks.onSelect?.(note.id)}
                >
                  <Avatar name={personName(note.author)} seed={note.author} size='sm' />
                </button>
              ) : (
                <span />
              )
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

/* Chapter view. -------------------------------------------------------------------------------- */

/** The whole chapter as one surface: its number, headings, and run-on verses. */
export function ChapterView({
  wording,
  marks,
  editable,
  withSource,
}: {
  wording: Wording;
  marks: MarkState;
  editable?: boolean;
  /** The source beside the chapter, as Verse and Pericope have it. */
  withSource?: boolean;
}) {
  const [side, setSide] = React.useState<'bsb' | 'back'>('bsb');
  const surface = (
    <div className='flex flex-col gap-3'>
      {editable ? <FormatBar className='-ms-2' current='h1' /> : null}
      <article className='flex flex-col gap-4 rounded-card border border-border-subtle bg-surface-default px-10 py-8'>
        <span className='text-heading'>14</span>
        {sections.map((section, index) => (
          <section className='flex flex-col gap-3' key={section.range}>
            <h2
              className={cn(
                'text-lead font-medium outline-none',
                editable && index === 1 && '-mx-3 rounded-box bg-surface-sunken px-3 py-1'
              )}
              contentEditable={editable}
              suppressContentEditableWarning
            >
              {section.heading}
            </h2>
            <p
              className='text-reading outline-none'
              contentEditable={editable}
              suppressContentEditableWarning
            >
              {section.verses.map(verse => {
                const text = wordings[wording][verse] ?? '';
                const noteId = noteOnVerse(text);
                return (
                  <React.Fragment key={verse}>
                    <NoteNum id={noteId} marks={marks} n={verse} />
                    <NoteVerse id={noteId} marks={marks}>
                      <MarkedText marks={marks} text={text} />
                    </NoteVerse>{' '}
                  </React.Fragment>
                );
              })}
            </p>
          </section>
        ))}
      </article>
    </div>
  );
  if (!withSource) return surface;
  return (
    <div className='grid grid-cols-2 items-start gap-x-8'>
      <div className='flex flex-col gap-3'>
        <SourcePicker value={side} onChange={setSide} />
        <article className='flex flex-col gap-4 px-2 py-8'>
          <span className='text-heading text-fg-secondary'>14</span>
          {sections.map(section => (
            <section className='flex flex-col gap-3' key={section.range}>
              <h2 className='text-lead font-medium text-fg-secondary'>
                {sourceHeadings[section.range] ?? section.range}
              </h2>
              <p className='text-reading text-fg-secondary'>
                {section.verses.map(verse => (
                  <React.Fragment key={verse}>
                    <Num n={verse} />
                    {source[side][verse]}{' '}
                  </React.Fragment>
                ))}
              </p>
            </section>
          ))}
        </article>
      </div>
      {surface}
    </div>
  );
}

const sourceHeadings: Record<string, string> = {
  '14:17–21': 'Jesus Predicts His Betrayal',
  '14:22–25': 'The Lord’s Supper',
};
