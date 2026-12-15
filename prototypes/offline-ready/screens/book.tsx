'use client';

import { DownloadSimpleIcon } from '@phosphor-icons/react';

import { BackButton, NextHeader, NextScreen } from '@/components/prototype/mobile/next-skin';
import { ProtoLink } from '@/components/prototype/proto-link';
import { IconButton } from '@/registry/web/ui/icon-button';
import { toast } from '@/registry/web/ui/toaster';

import { chapterBytes, formatBytes, mark, sumBytes } from '../data';
import { ChapterControl, statusWords, useChapterStatus, useOffline } from '../parts';

/**
 * Mark's chapters. Each row says in words whether the chapter is on the phone; where it isn't,
 * Download sits at the row's end. The header's button downloads more at once.
 */
export function BookScreen() {
  const o = useOffline();
  const status = useChapterStatus();
  const here = mark.chapters.filter(c => status(mark, c).kind === 'on-phone');

  const download = (n: number) => {
    const chapter = mark.chapters[n - 1]!;
    const size = formatBytes(chapterBytes(chapter, o.images));
    if (o.download === 'waiting' && !o.mobileData) {
      toast.info(`Mark ${n} downloads when you’re on Wi‑Fi.`);
      return;
    }
    o.setState({ extra: [...o.extra, n].join(',') });
    toast.info(`Downloaded Mark ${n} · ${size}`);
  };

  const header = (
    <NextHeader>
      <BackButton />
      <ProtoLink link='book.download'>
        <IconButton label='Download Mark' size='xl' variant='tactile'>
          <DownloadSimpleIcon />
        </IconButton>
      </ProtoLink>
    </NextHeader>
  );

  return (
    <NextScreen header={header}>
      <div className='flex flex-col gap-1 px-5 pt-2 pb-4'>
        <h1 className='text-heading text-fg-primary'>Mark</h1>
        <p className='text-meta text-fg-secondary'>
          {here.length === mark.chapters.length
            ? `All on this phone · ${formatBytes(sumBytes(here, o.images))}`
            : `${here.length} of ${mark.chapters.length} chapters on this phone · ${formatBytes(sumBytes(here, o.images))}`}
        </p>
      </div>
      {[
        { label: 'Yours', list: mark.chapters.filter(c => c.mine) },
        { label: 'Other chapters', list: mark.chapters.filter(c => !c.mine) },
      ].map(group => (
        <section key={group.label}>
          <h2 className='px-5 pt-4 pb-1 text-meta text-fg-secondary'>{group.label}</h2>
          <ul className='flex flex-col px-1'>
            {group.list.map(chapter => {
              const s = status(mark, chapter);
              const words = statusWords(s, chapter, o.images);
              const whose =
                chapter.mine === 'draft'
                  ? 'Yours to draft'
                  : chapter.mine === 'peer-check'
                    ? 'Yours to check'
                    : null;
              const missing = s.kind === 'not-on-phone' || s.kind === 'failed';
              const body = (
                <button
                  aria-label={`Mark ${chapter.number}. ${[whose, words].filter(Boolean).join('. ')}`}
                  className='flex min-w-0 flex-1 cursor-pointer flex-col gap-0.5 py-3 text-start outline-none focus-visible:ring-2 focus-visible:ring-tone-ink active:opacity-70'
                  type='button'
                >
                  <span className='text-body text-fg-primary'>Chapter {chapter.number}</span>
                  <span className='text-label text-fg-secondary'>
                    {[whose, words].filter(Boolean).join(' · ')}
                  </span>
                </button>
              );
              return (
                <li
                  className='flex min-h-16 items-center gap-4 rounded-[24px] px-4'
                  key={chapter.number}
                >
                  {missing ? (
                    // Offline, a chapter that isn't here explains itself instead of opening empty.
                    <ProtoLink link='book.not-on-phone' when={!o.online}>
                      {body}
                    </ProtoLink>
                  ) : (
                    body
                  )}
                  {o.online || !missing ? (
                    <ChapterControl
                      label={`Download Mark ${chapter.number}, ${formatBytes(chapterBytes(chapter, o.images))}`}
                      onDownload={() =>
                        s.kind === 'failed'
                          ? o.setState({ download: 'downloading' })
                          : download(chapter.number)
                      }
                      status={s}
                    />
                  ) : null}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </NextScreen>
  );
}
