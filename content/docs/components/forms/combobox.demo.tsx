'use client';

import * as React from 'react';

import { Badge } from '@/registry/web/ui/badge';
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
} from '@/registry/web/ui/combobox';
import { Field, FieldLabel } from '@/registry/web/ui/field';

const languages = [
  { code: 'spa', name: 'Spanish' },
  { code: 'fra', name: 'French' },
  { code: 'quz', name: 'Quechua (Cusco)' },
  { code: 'cak', name: 'Kaqchikel' },
  { code: 'hau', name: 'Hausa' },
  { code: 'yor', name: 'Yoruba' },
];

// #region ComboboxDemo
export function ComboboxDemo() {
  const [value, setValue] = React.useState<string | null>(null);
  const [query, setQuery] = React.useState('');
  return (
    <Field className='w-full max-w-xs'>
      <FieldLabel>Target language</FieldLabel>
      <Combobox
        query={query}
        value={value}
        onQueryChange={setQuery}
        onValueChange={next => {
          setValue(next);
          setQuery(languages.find(language => language.code === next)?.name ?? '');
        }}
      >
        <ComboboxInput placeholder='Search by name or code' />
        <ComboboxContent>
          <ComboboxEmpty>No language matches.</ComboboxEmpty>
          {languages.map(language => (
            <ComboboxItem key={language.code} keywords={[language.code]} value={language.code}>
              {language.name}
            </ComboboxItem>
          ))}
        </ComboboxContent>
      </Combobox>
    </Field>
  );
}
// #endregion ComboboxDemo

// #region ComboboxGroups
export function ComboboxGroups() {
  return (
    <Combobox>
      <ComboboxInput aria-label='Source Bible' className='max-w-sm' placeholder='Search Bibles' />
      <ComboboxContent>
        <ComboboxEmpty>No Bible matches.</ComboboxEmpty>
        <ComboboxGroup label='Spanish'>
          <ComboboxItem
            description='RVR60'
            end={<Badge tone='success'>Audio</Badge>}
            keywords={['spa']}
            textValue='Reina Valera 1960'
            value='rvr60'
          >
            Reina Valera 1960
          </ComboboxItem>
        </ComboboxGroup>
        <ComboboxGroup label='French'>
          <ComboboxItem
            description='LSG'
            end={<Badge>DBL</Badge>}
            keywords={['fra']}
            textValue='Louis Segond 1910'
            value='lsg'
          >
            Louis Segond 1910
          </ComboboxItem>
        </ComboboxGroup>
      </ComboboxContent>
    </Combobox>
  );
}
// #endregion ComboboxGroups
