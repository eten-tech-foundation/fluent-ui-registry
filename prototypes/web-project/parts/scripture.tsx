'use client';

import {
  CheckIcon,
  KeyReturnIcon,
  ListBulletsIcon,
  MicrophoneIcon,
  ParagraphIcon,
  TextHFourIcon,
  TextHOneIcon,
  TextHThreeIcon,
  TextHTwoIcon,
} from '@phosphor-icons/react';
import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import { Avatar, AvatarFallback } from '@/registry/web/ui/avatar';
import { Button } from '@/registry/web/ui/button';
import { Checkbox } from '@/registry/web/ui/checkbox';
import { IconButton } from '@/registry/web/ui/icon-button';
import { Tabs, TabsList, TabsTrigger } from '@/registry/web/ui/tabs';
import { Textarea } from '@/registry/web/ui/textarea';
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
  if (!notes[id]) return <>{words}</>;
  return (
    <VerseMark
      resolved={marks.resolved?.has(id)}
      selected={marks.selected === id}
      onSelect={marks.onSelect ? () => marks.onSelect?.(id) : undefined}
    >
      {words}
    </VerseMark>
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

/** The format bar: paragraph, four heading levels, and a poetry line. Flat icons, one on. */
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
  const items = [
    { id: 'p', label: 'Paragraph', icon: <ParagraphIcon /> },
    { id: 'h1', label: 'Heading 1', icon: <TextHOneIcon /> },
    { id: 'h2', label: 'Heading 2', icon: <TextHTwoIcon /> },
    { id: 'h3', label: 'Heading 3', icon: <TextHThreeIcon /> },
    { id: 'h4', label: 'Heading 4', icon: <TextHFourIcon /> },
    { id: 'q', label: 'Poetry line', icon: <ListBulletsIcon /> },
  ];
  return (
    <div aria-label='Format' className={cn('flex items-center gap-0.5', className)} role='toolbar'>
      {items.map(item => (
        <IconButton
          disabled={disabled}
          key={item.id}
          label={item.label}
          selected={on === item.id}
          size='sm'
          variant='ghost'
          onClick={() => setOn(item.id)}
        >
          {item.icon}
        </IconButton>
      ))}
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

/**
 * Drafting, verse by verse. The verses done sit above the box for the one being written; later ones
 * stay hidden until it's their turn.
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
  const shown = passage.verses.filter(verse => verse <= active);
  const last = passage.verses.at(-1) ?? active;
  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-wrap items-center gap-2'>
        <span className='me-1 text-overline text-fg-secondary'>
          {passage.title} · {passage.range}
        </span>
        {passage.verses.map(verse => {
          const done = verse !== active && (drafts[verse] ?? '').trim().length > 0;
          const reachable = verse <= active || done;
          return (
            <Button
              aria-current={verse === active ? 'step' : undefined}
              className='min-w-11 rounded-full'
              disabled={!reachable}
              key={verse}
              size='sm'
              variant={verse === active ? 'inverse' : 'outline'}
              onClick={() => onActive(verse)}
            >
              {done ? <CheckIcon /> : null}
              {verse}
            </Button>
          );
        })}
      </div>

      <div className='grid grid-cols-2 gap-x-10'>
        <SourcePicker value={side} onChange={setSide} />
        <span className='self-end pb-2 text-overline text-fg-secondary'>Spanish · Your draft</span>
      </div>

      {shown.map(verse => (
        <div className='grid grid-cols-2 items-start gap-x-10' key={verse}>
          <p className='text-reading text-fg-secondary'>
            <Num n={verse} />
            {source[side][verse]}
          </p>
          {verse === active && !readOnly ? (
            <div className='flex flex-col gap-2'>
              <FormatBar disabled={!editable} />
              <div className='flex items-start gap-2'>
                <Num className='pt-3' n={verse} />
                <div className='relative flex-1'>
                  <Textarea
                    aria-label={`Verse ${verse}`}
                    autoFocus={editable}
                    className='min-h-28 pb-14'
                    disabled={!editable}
                    size='reading'
                    value={drafts[verse] ?? ''}
                    onChange={event => onDraft(verse, event.target.value)}
                    onKeyDown={event => {
                      if (event.key === 'Enter' && !event.shiftKey) {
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
            </div>
          ) : (
            <p className='text-reading'>
              <Num n={verse} />
              {drafts[verse]}
            </p>
          )}
        </div>
      ))}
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
          <label className='flex items-center gap-2 self-center text-label'>
            <Checkbox checked={checked} onCheckedChange={value => onChecked(value === true)} />
            Passage checked
          </label>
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
        const note = gutter
          ? Object.values(notes).find(item => item.verse === verse && text.includes(`{${item.id}:`))
          : undefined;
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
              <Num className={cn(playing === verse && 'text-accent-primary')} n={verse} />
              <Changed kind={changes?.[verse]}>
                <MarkedText marks={marks} text={text} />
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
                  <Avatar size='sm'>
                    <AvatarFallback>{note.author === 'MA' ? 'M' : note.author}</AvatarFallback>
                  </Avatar>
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
}: {
  wording: Wording;
  marks: MarkState;
  editable?: boolean;
}) {
  return (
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
              {section.verses.map(verse => (
                <React.Fragment key={verse}>
                  <Num n={verse} />
                  <MarkedText marks={marks} text={wordings[wording][verse] ?? ''} />{' '}
                </React.Fragment>
              ))}
            </p>
          </section>
        ))}
      </article>
    </div>
  );
}
