'use client';

import { DownloadSimpleIcon } from '@phosphor-icons/react';

import { BackButton, NextHeader, NextScreen } from '@/components/prototype/mobile/next-skin';
import { ProtoLink } from '@/components/prototype/proto-link';
import { countFills } from '@/registry/web/lib/workflow';
import { Button } from '@/registry/web/ui/button';
import { PassageCover } from '@/registry/web/ui/cover';
import { IconButton } from '@/registry/web/ui/icon-button';
import { StageRing } from '@/registry/web/ui/stage-ring';
import { toast } from '@/registry/web/ui/toaster';

import {
  chapterBytes,
  formatBytes,
  mark,
  markPassages,
  type OfflineChapter,
  project,
  recordedPassages,
  sumBytes,
} from '../data';
import { statusWords, SyncButton, useChapterStatus, useOffline } from '../parts';

const whose = (chapter: OfflineChapter) =>
  chapter.mine === 'draft'
    ? 'Draft · Yours'
    : chapter.mine === 'peer-check'
      ? 'Peer check · Yours'
      : 'Someone else’s';

/**
 * After Fluent Mobile Next's book page: a section per chapter, its passages as covers. Whether a
 * chapter is on the phone is said in its meta line, like the app's "Upload pending"; the covers
 * stay bare. A chapter that isn't here gets a download button beside its heading.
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
      <ProtoLink link='book.sync'>
        <SyncButton />
      </ProtoLink>
    </NextHeader>
  );

  return (
    <NextScreen header={header}>
      <div className='flex flex-col items-start gap-1 px-5 pt-2 pb-3'>
        <h1 className='text-heading text-fg-primary'>{mark.name}</h1>
        <p className='text-meta text-fg-secondary'>{project.milestone}</p>
        <p className='text-meta text-fg-secondary'>
          {here.length === mark.chapters.length
            ? `All on this phone · ${formatBytes(sumBytes(here, o.images))}`
            : `${here.length} of ${mark.chapters.length} chapters on this phone · ${formatBytes(sumBytes(here, o.images))}`}
        </p>
        <ProtoLink link='book.download'>
          <Button className='mt-2' size='sm' variant='outline'>
            <DownloadSimpleIcon />
            Download chapters
          </Button>
        </ProtoLink>
      </div>

      {mark.chapters.map(chapter => {
        const s = status(mark, chapter);
        const missing = s.kind === 'not-on-phone' || s.kind === 'failed';
        const meta = [whose(chapter), statusWords(s, chapter, o.images)].join(' · ');
        const list = markPassages[chapter.number] ?? [];
        const recorded = recordedPassages(mark, chapter);
        const name = `${mark.name} ${chapter.number}`;
        return (
          <section className='flex flex-col gap-3 pt-6' key={chapter.number}>
            <div className='flex items-center gap-3 px-5'>
              <div className='flex min-w-0 flex-1 flex-col gap-0.5'>
                <h2 className='text-title text-fg-primary'>Chapter {chapter.number}</h2>
                <p className='text-meta text-fg-secondary'>{meta}</p>
              </div>
              {missing && o.online ? (
                <IconButton
                  label={`Download ${name}, ${formatBytes(chapterBytes(chapter, o.images))}`}
                  size='xl'
                  variant='tactile'
                  onClick={() =>
                    s.kind === 'failed'
                      ? o.setState({ download: 'downloading' })
                      : download(chapter.number)
                  }
                >
                  <DownloadSimpleIcon />
                </IconButton>
              ) : null}
            </div>
            <div className='flex flex-wrap justify-between gap-y-5 px-5'>
              {list.map(([from, to, title], i) => {
                const verses = to - from + 1;
                const cover = (
                  <PassageCover
                    asChild
                    badge={
                      <StageRing
                        complete={false}
                        fills={countFills(i < recorded ? verses : 0, verses)}
                      />
                    }
                    className='w-[47%]'
                    eyebrow={name}
                    groupSeed={mark.name}
                    heading={`${from}–${to}`}
                    progress={i < recorded ? 1 : 0}
                    seed={`${name}:${from}–${to}`}
                    title={title}
                  >
                    <button type='button' />
                  </PassageCover>
                );
                // Offline, a passage in a chapter that isn't here explains itself instead of
                // opening empty.
                return missing ? (
                  <ProtoLink key={from} link='book.not-on-phone' when={!o.online}>
                    {cover}
                  </ProtoLink>
                ) : (
                  <span className='contents' key={from}>
                    {cover}
                  </span>
                );
              })}
            </div>
          </section>
        );
      })}
    </NextScreen>
  );
}
