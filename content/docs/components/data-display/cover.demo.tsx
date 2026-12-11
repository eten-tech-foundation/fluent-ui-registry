import {
  countFills,
  fillsTotal,
  MAX_SEGMENTS,
  ringFills,
  ringFillsOf,
  type WorkUnit,
} from '@/registry/web/lib/workflow';
import { BookCover, PassageCover } from '@/registry/web/ui/cover';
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
    units: [
      ...Array.from({ length: 10 }, () => ({ status: 'complete' as const })),
      ...Array.from({ length: 18 }, () => ({ status: 'peer_check' as const })),
    ],
  },
  {
    name: 'Mark',
    detail: '16 chapters · all complete',
    units: Array.from({ length: 16 }, () => ({ status: 'complete' as const })),
  },
  {
    name: 'Luke',
    detail: '24 chapters · 3 drafting',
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
          <div key={book.name} className='flex flex-col gap-1'>
            <BookCover
              badge={<StageRing label={book.detail} value={complete / book.units.length} />}
              eyebrow='Book'
              heading={book.name}
              progress={fillsTotal(fills)}
              seed={book.name}
            />
            <span className='text-meta text-fg-secondary'>{book.detail}</span>
          </div>
        );
      })}
    </div>
  );
}
// #endregion CoverBooks
