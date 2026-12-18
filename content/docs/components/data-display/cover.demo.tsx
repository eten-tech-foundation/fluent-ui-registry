import {
  countFills,
  fillsTotal,
  MAX_SEGMENTS,
  ringFills,
  ringFillsOf,
  type WorkUnit,
} from '@/registry/web/lib/workflow';
import { Avatar } from '@/registry/web/ui/avatar';
import { BookCover, CoverFace, PassageCover } from '@/registry/web/ui/cover';
import { StageRing } from '@/registry/web/ui/stage-ring';

// #region CoverDemo
const passages: {
  id: string;
  chapter: string;
  verses: string;
  title: string;
  status: string;
  unit: WorkUnit;
}[] = [
  {
    id: 'mrk-14-12',
    chapter: 'Mark 14',
    verses: '12–21',
    title: 'Preparing the Passover',
    status: 'Complete',
    unit: { status: 'complete', totalVerses: 10 },
  },
  {
    id: 'mrk-14-22',
    chapter: 'Mark 14',
    verses: '22–26',
    title: 'The Last Supper',
    status: 'Community review',
    unit: { status: 'community_review', totalVerses: 5 },
  },
  {
    id: 'mrk-14-27',
    chapter: 'Mark 14',
    verses: '27–31',
    title: 'Peter’s denial foretold',
    status: 'Drafting · 2 of 5 verses',
    unit: { status: 'draft', versesDone: 2, totalVerses: 5 },
  },
];

/** One segment per verse drafted, or one arc past 12 verses. */
function verseRing({ status, versesDone = 0 }: WorkUnit, total: number) {
  const done = status === 'not_started' ? 0 : status === 'draft' ? versesDone : total;
  return total > MAX_SEGMENTS ? { value: done / total } : { fills: countFills(done, total) };
}

export function CoverDemo() {
  return (
    <div className='grid w-full max-w-2xl grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3'>
      {passages.map(passage => {
        const fills = ringFills(passage.unit);
        return (
          <PassageCover
            key={passage.id}
            asChild
            badge={
              <StageRing
                label={passage.status}
                {...verseRing(passage.unit, passage.unit.totalVerses ?? 0)}
              />
            }
            eyebrow={passage.chapter}
            groupSeed='Mark 14'
            heading={passage.verses}
            progress={fillsTotal(fills)}
            seed={passage.id}
            title={passage.title}
          >
            <a href={`#${passage.id}`} />
          </PassageCover>
        );
      })}
    </div>
  );
}
// #endregion CoverDemo

// #region CoverBooks
const books = [
  {
    name: 'Matthew',
    detail: '28 chapters · 10 complete',
    yours: '4 yours',
    units: [
      ...Array.from({ length: 10 }, () => ({ status: 'complete' as const })),
      ...Array.from({ length: 18 }, () => ({ status: 'peer_check' as const })),
    ],
  },
  {
    name: 'Mark',
    detail: '16 chapters · all complete',
    yours: undefined,
    units: Array.from({ length: 16 }, () => ({ status: 'complete' as const })),
  },
  {
    name: 'Luke',
    detail: '24 chapters · 3 drafting',
    yours: '3 yours',
    units: [
      ...Array.from({ length: 3 }, () => ({
        status: 'draft' as const,
        versesDone: 20,
        totalVerses: 40,
      })),
      ...Array.from({ length: 21 }, () => ({ status: 'not_started' as const })),
    ],
  },
];

export function CoverBooks() {
  return (
    <div className='grid w-full max-w-2xl grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3'>
      {books.map(book => {
        const fills = ringFillsOf(book.units);
        const complete = book.units.filter(unit => unit.status === 'complete').length;
        return (
          <BookCover
            key={book.name}
            badge={<StageRing label={book.detail} value={complete / book.units.length} />}
            heading={book.name}
            meta={book.yours}
            progress={fillsTotal(fills)}
            seed={book.name}
          />
        );
      })}
    </div>
  );
}
// #endregion CoverBooks

// #region CoverBookRows
/** At row size, the row says the name and the count, so the cover carries neither. */
export function CoverBookRows() {
  return (
    <ul className='flex w-full max-w-sm flex-col gap-4'>
      {books.map(book => (
        <li className='flex items-center gap-3' key={book.name}>
          <BookCover
            className='w-10 shrink-0'
            heading=''
            progress={fillsTotal(ringFillsOf(book.units))}
            seed={book.name}
          />
          <span className='flex min-w-0 flex-col'>
            <span className='text-body text-fg-primary'>{book.name}</span>
            <span className='text-meta text-fg-secondary'>{book.detail}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
// #endregion CoverBookRows

// #region CoverAnatomy
/** Each kind of tile: what sits on the art, and the one line under it when something needs me. */
export function CoverAnatomy() {
  return (
    <div className='grid w-full max-w-2xl grid-cols-2 items-start gap-x-6 gap-y-8 sm:grid-cols-4'>
      <div className='flex flex-col gap-3'>
        <BookCover
          badge={<StageRing label='7 of 16 chapters recorded' value={7 / 16} />}
          groupSeed='Mark'
          heading='Mark'
          meta='3 yours'
          progress={7 / 16}
          seed='Mark:book'
        />
        <span className='text-fg-tertiary text-meta'>Book</span>
      </div>
      <div className='flex flex-col gap-3'>
        <PassageCover
          badge={<StageRing fills={countFills(2, 5)} label='2 of 5 passages recorded' />}
          groupSeed='Mark'
          heading='Mark 14'
          meta={
            <span className='flex items-center gap-1.5'>
              <Avatar name='Joseph' size={20} />
              Joseph
            </span>
          }
          progress={2 / 5}
          seed='Mark 14'
        />
        <span className='text-fg-tertiary text-meta'>Chapter, someone else’s</span>
      </div>
      <div className='flex flex-col gap-3'>
        <PassageCover
          badge={<StageRing complete={false} fills={countFills(5, 5)} label='Recorded' />}
          eyebrow='Mark 14'
          groupSeed='Mark'
          heading='17–21'
          progress={1}
          seed='mrk-14-17'
          title='One of you will betray me'
        />
        <span className='text-fg-tertiary text-meta'>Passage</span>
      </div>
      <div className='flex flex-col gap-3'>
        <PassageCover
          badge={<StageRing complete={false} fills={countFills(5, 5)} label='Changes requested' />}
          eyebrow='Mark 14'
          groupSeed='Mark'
          heading='22–26'
          meta='2 comments'
          progress={1}
          seed='mrk-14-22'
          title='The Last Supper'
        />
        <span className='text-fg-tertiary text-meta'>Passage, changes requested</span>
      </div>
    </div>
  );
}
// #endregion CoverAnatomy

// #region CoverLarge
/** A cover blown up as a hero: the passage's name joins the heading on the art. */
export function CoverLarge() {
  return (
    <div className='w-full max-w-sm'>
      <CoverFace
        badge={<StageRing fills={countFills(3, 5)} label='3 of 5 verses recorded' />}
        eyebrow='Mark 14'
        groupSeed='Mark'
        heading='17–21'
        progress={0.6}
        seed='mrk-14-17-large'
        title='One of you will betray me'
      />
    </div>
  );
}
// #endregion CoverLarge
