'use client';

import * as React from 'react';

import { Verse, VerseMark, VerseText } from '@/registry/web/ui/verse-text';

// #region VerseTextDemo
export function VerseTextDemo() {
  const [selected, setSelected] = React.useState<string | null>('b');
  const mark = (id: string) => ({
    onSelect: () => setSelected(selected === id ? null : id),
    selected: selected === id,
  });
  return (
    <div className='rounded-card bg-bg-default p-6 text-fg-primary' data-mode='accent'>
      <VerseText className='max-w-md' lang='es'>
        <Verse number={22}>
          Mientras comían, Jesús tomó pan,{' '}
          <VerseMark {...mark('a')}>lo bendijo, lo partió</VerseMark> y se lo dio a sus discípulos,
          diciendo: <VerseMark {...mark('b')}>«Tomen, esto es mi cuerpo»</VerseMark>.
        </Verse>
        <Verse number={23}>
          Luego tomó la copa, <VerseMark resolved>dio gracias</VerseMark> y se la dio, y todos
          bebieron de ella.
        </Verse>
        <Verse number={24}>
          Y les dijo: «Esta es{' '}
          <VerseMark joinEnd {...mark('c')}>
            mi sangre{' '}
          </VerseMark>
          <VerseMark joinStart {...mark('d')}>
            del pacto
          </VerseMark>
          , que es derramada por muchos.
        </Verse>
      </VerseText>
    </div>
  );
}
// #endregion VerseTextDemo

// #region VerseNotesDemo
export function VerseNotesDemo() {
  return (
    <VerseText className='max-w-md' lang='es'>
      <Verse number={24}>
        Y les dijo: «Esta es mi sangre{' '}
        <VerseMark count={2} kind='note'>
          del pacto
        </VerseMark>
        , que es <VerseMark kind='note'>derramada</VerseMark> por muchos.
      </Verse>
    </VerseText>
  );
}
// #endregion VerseNotesDemo

// #region VerseFollowDemo
export function VerseFollowDemo() {
  return (
    <div className='rounded-card bg-bg-default p-6 text-fg-primary' data-mode='accent'>
      <VerseText className='max-w-md' lang='es'>
        <Verse dimmed number={22}>
          Mientras comían, Jesús tomó pan, lo bendijo, lo partió y se lo dio a sus discípulos.
        </Verse>
        <Verse number={23}>
          Luego tomó la copa, <VerseMark recording>dio gracias</VerseMark> y se la dio, y todos
          bebieron de ella.
        </Verse>
        <Verse dimmed number={24}>
          Y les dijo: «Esta es mi sangre del pacto, que es derramada por muchos.
        </Verse>
      </VerseText>
    </div>
  );
}
// #endregion VerseFollowDemo

// #region VerseEditedDemo
export function VerseEditedDemo() {
  return (
    <div className='rounded-card bg-bg-default p-6 text-fg-primary' data-mode='accent'>
      <VerseText className='max-w-md' lang='es'>
        <Verse number={23}>
          Luego tomó la copa, <VerseMark edited>dio gracias</VerseMark> y se la dio, y{' '}
          <VerseMark edited recording>
            todos bebieron
          </VerseMark>{' '}
          de ella.
        </Verse>
      </VerseText>
    </div>
  );
}
// #endregion VerseEditedDemo
