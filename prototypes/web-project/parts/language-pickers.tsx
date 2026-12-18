'use client';

import { ArrowLeftIcon, HeadphonesIcon, XIcon } from '@phosphor-icons/react';
import * as React from 'react';

import { Badge } from '@/registry/web/ui/badge';
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  comboboxMatches,
  ComboboxItem,
} from '@/registry/web/ui/combobox';
import { IconButton } from '@/registry/web/ui/icon-button';

export interface SourceBible {
  id: string;
  name: string;
  abbreviation: string;
  audio: boolean;
  dbl: boolean;
}

export interface SourceLanguage {
  code: string;
  name: string;
  bibles: SourceBible[];
}

/** Languages with a source Bible on the platform. Mock data. */
export const sourceLanguages: SourceLanguage[] = [
  {
    code: 'eng',
    name: 'English',
    bibles: [
      { id: 'bsb', name: 'Berean Standard Bible', abbreviation: 'BSB', audio: true, dbl: true },
      { id: 'web', name: 'World English Bible', abbreviation: 'WEB', audio: true, dbl: true },
    ],
  },
  {
    code: 'spa',
    name: 'Spanish',
    bibles: [
      { id: 'rvr60', name: 'Reina Valera 1960', abbreviation: 'RVR60', audio: true, dbl: true },
      { id: 'rv1909', name: 'Reina-Valera 1909', abbreviation: 'RV1909', audio: false, dbl: true },
    ],
  },
  {
    code: 'fra',
    name: 'French',
    bibles: [
      { id: 'lsg', name: 'Louis Segond 1910', abbreviation: 'LSG', audio: false, dbl: true },
    ],
  },
  {
    code: 'por',
    name: 'Portuguese',
    bibles: [{ id: 'blt', name: 'Bíblia Livre', abbreviation: 'BLT', audio: false, dbl: false }],
  },
];

/** Languages a team can translate into. Mock data. */
export const targetLanguages = [
  { code: 'quz', name: 'Quechua (Cusco)' },
  { code: 'cak', name: 'Kaqchikel' },
  { code: 'hau', name: 'Hausa' },
  { code: 'yor', name: 'Yoruba' },
  { code: 'tzo', name: 'Tzotzil' },
  { code: 'eng', name: 'English' },
  { code: 'spa', name: 'Spanish' },
  { code: 'fra', name: 'French' },
] as const;

export interface SourceChoice {
  language: SourceLanguage;
  bible: SourceBible;
}

function languageLabel(language: { code: string; name: string }) {
  return `${language.name} (${language.code})`;
}

function bibleCount(language: SourceLanguage) {
  const n = language.bibles.length;
  return `${n} Bible${n === 1 ? '' : 's'} available`;
}

function BibleChips({ bible }: { bible: SourceBible }) {
  return (
    <>
      {bible.audio ? (
        <Badge tone='success'>
          <HeadphonesIcon aria-hidden />
          Audio
        </Badge>
      ) : null}
      {bible.dbl ? <Badge variant='outline'>DBL</Badge> : null}
    </>
  );
}

/**
 * One field for the source language and Bible. Search by either; a language steps into its
 * Bibles, and a Bible chooses both.
 */
export function SourcePicker({
  value,
  onChange,
}: {
  value: SourceChoice | null;
  onChange: (value: SourceChoice | null) => void;
}) {
  const [query, setQuery] = React.useState('');
  const [open, setOpen] = React.useState(false);
  const [language, setLanguage] = React.useState<SourceLanguage | null>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  if (value) {
    return (
      <div className='flex items-start gap-3 rounded-control bg-surface-highlight py-2.5 ps-3.5 pe-1.5 shadow-[inset_0_0_0_1px_var(--sys-border-subtle)]'>
        <div className='flex min-w-0 flex-1 flex-col gap-0.5'>
          <span className='text-label'>{languageLabel(value.language)}</span>
          <span className='flex flex-wrap items-center gap-1.5 text-body-sm text-fg-secondary'>
            {value.bible.name} ({value.bible.abbreviation})
            <BibleChips bible={value.bible} />
          </span>
          {value.bible.audio ? (
            <span className='text-meta text-fg-secondary'>
              Audio available, included as an offline source
            </span>
          ) : null}
        </div>
        <IconButton
          label='Clear source Bible'
          size='sm'
          variant='ghost'
          onClick={() => {
            onChange(null);
            setLanguage(null);
            setQuery('');
            requestAnimationFrame(() => inputRef.current?.focus());
          }}
        >
          <XIcon />
        </IconButton>
      </div>
    );
  }

  const choose = (bibleId: string) => {
    for (const each of sourceLanguages) {
      const bible = each.bibles.find(candidate => candidate.id === bibleId);
      if (bible) onChange({ language: each, bible });
    }
    setLanguage(null);
    setQuery('');
  };

  const languageHits = sourceLanguages.filter(each => comboboxMatches(query, each.name, each.code));
  const bibleHits = sourceLanguages.flatMap(each =>
    each.bibles
      .filter(bible => comboboxMatches(query, bible.name, bible.abbreviation))
      .map(bible => ({ language: each, bible }))
  );

  return (
    <Combobox
      filter={false}
      open={open}
      query={query}
      value={null}
      onOpenChange={setOpen}
      onQueryChange={next => {
        setQuery(next);
        setLanguage(null);
      }}
      onValueChange={choose}
    >
      <ComboboxInput
        placeholder='Search by language or Bible, like French, LSG or Reina Valera'
        ref={inputRef}
      />
      <ComboboxContent>
        {language ? (
          <>
            <ComboboxItem
              textValue='All results'
              value='__back'
              onSelect={event => {
                event.preventDefault();
                setLanguage(null);
              }}
            >
              <span className='flex items-center gap-1.5 text-fg-secondary'>
                <ArrowLeftIcon aria-hidden className='size-3.5' />
                All results
              </span>
            </ComboboxItem>
            <ComboboxGroup label={`${languageLabel(language)} · Bibles`}>
              {language.bibles.map(bible => (
                <ComboboxItem
                  description={bible.abbreviation}
                  end={<BibleChips bible={bible} />}
                  key={bible.id}
                  textValue={bible.name}
                  value={bible.id}
                >
                  {bible.name}
                </ComboboxItem>
              ))}
            </ComboboxGroup>
          </>
        ) : query.trim() === '' ? (
          <p className='px-2 py-3 text-body-sm text-fg-secondary'>
            Start typing to search languages that have a source Bible, or search a Bible by name.
          </p>
        ) : (
          <>
            <ComboboxEmpty>No language or Bible matches “{query.trim()}”.</ComboboxEmpty>
            {languageHits.length ? (
              <ComboboxGroup label='Languages'>
                {languageHits.map(each => (
                  <ComboboxItem
                    description={bibleCount(each)}
                    key={each.code}
                    textValue={languageLabel(each)}
                    value={`lang:${each.code}`}
                    onSelect={event => {
                      event.preventDefault();
                      setLanguage(each);
                    }}
                  >
                    {languageLabel(each)}
                  </ComboboxItem>
                ))}
              </ComboboxGroup>
            ) : null}
            {bibleHits.length ? (
              <ComboboxGroup label='Bibles'>
                {bibleHits.map(({ language: each, bible }) => (
                  <ComboboxItem
                    description={`${bible.abbreviation} · ${each.name}`}
                    end={<BibleChips bible={bible} />}
                    key={bible.id}
                    textValue={bible.name}
                    value={bible.id}
                  >
                    {bible.name}
                  </ComboboxItem>
                ))}
              </ComboboxGroup>
            ) : null}
          </>
        )}
      </ComboboxContent>
    </Combobox>
  );
}

/** The target language: search by name or code. Leaves out the source language. */
export function TargetPicker({
  value,
  exclude,
  onChange,
}: {
  value: string | null;
  exclude?: string;
  onChange: (code: string | null) => void;
}) {
  const label = (code: string | null) =>
    targetLanguages.find(language => language.code === code)?.name ?? '';
  const [query, setQuery] = React.useState(label(value));
  const options = targetLanguages.filter(language => language.code !== exclude);

  return (
    <Combobox
      query={query}
      value={value}
      onQueryChange={next => {
        setQuery(next);
        if (value && next !== label(value)) onChange(null);
      }}
      onValueChange={code => {
        onChange(code);
        setQuery(label(code));
      }}
    >
      <ComboboxInput placeholder='Search by language name or code' />
      <ComboboxContent>
        <ComboboxEmpty>No language matches.</ComboboxEmpty>
        {options.map(language => (
          <ComboboxItem
            description={language.code}
            key={language.code}
            keywords={[language.code]}
            textValue={language.name}
            value={language.code}
          >
            {language.name}
          </ComboboxItem>
        ))}
      </ComboboxContent>
    </Combobox>
  );
}
