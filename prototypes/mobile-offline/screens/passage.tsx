'use client';

import { ArrowDownIcon, BooksIcon, PlayIcon, RecordIcon } from '@phosphor-icons/react';
import * as React from 'react';

import {
  BackButton,
  NextScreen,
  SyncCloud,
  useOnline,
} from '@/components/prototype/mobile/next-skin';
import { ProtoLink } from '@/components/prototype/proto-link';
import { useProto } from '@/components/prototype/provider';
import { cn } from '@/registry/web/lib/cn';
import { ColorModeScope } from '@/registry/web/lib/scope';
import { IconButton } from '@/registry/web/ui/icon-button';

import { passage } from '../data';

type TextState = 'on-phone' | 'downloading' | 'missing';

/** Online, a passage page fetches its chapter's text on its own, as the app does on open. */
function useText(): TextState {
  const { state, setState } = useProto();
  const online = useOnline();
  const onPhone = state.passageDownloaded === true || state.preparedForOffline === true;
  const downloading = online && !onPhone;
  React.useEffect(() => {
    if (!downloading) return;
    const done = window.setTimeout(() => setState({ passageDownloaded: true }), 1200);
    return () => window.clearTimeout(done);
  }, [downloading, setState]);
  if (onPhone) return 'on-phone';
  return downloading ? 'downloading' : 'missing';
}

/** The hero's script: one run-on paragraph, verse numbers in title type, four lines and a fade. */
function Script({ text }: { text: TextState }) {
  if (text !== 'on-phone') {
    return (
      <p className='px-5 text-body text-fg-secondary'>
        {text === 'downloading' ? 'Downloading the text…' : 'The text isn’t on this phone yet.'}
      </p>
    );
  }
  return (
    <div className='relative px-5'>
      <p className='line-clamp-4 text-body text-fg-primary'>
        {passage.verses.map(verse => (
          <React.Fragment key={verse.number}>
            <span className='text-title leading-none text-fg-secondary'>{verse.number}</span>{' '}
            {verse.text}{' '}
          </React.Fragment>
        ))}
      </p>
      <span
        aria-hidden
        className='pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-linear-to-t from-bg-default'
      />
    </div>
  );
}

/** Record: a flat round button with a red dot, ringed in accent/record. */
function RecordAction() {
  return (
    <span className='rounded-full border-2 border-accent-record p-0.5'>
      <IconButton label='Record, not recorded yet' size='xl' variant='flat'>
        <RecordIcon className='text-accent-record' weight='fill' />
      </IconButton>
    </span>
  );
}

/** Under the script: Listen, Record, and Download while the text isn't on the phone. */
function Actions({ text }: { text: TextState }) {
  const online = useOnline();
  return (
    <div className='flex flex-col gap-4 px-5 pt-4'>
      <div className='flex items-center justify-center gap-3'>
        <IconButton className='px-5' label='Listen' size='xl' text='Listen' variant='flat'>
          <PlayIcon weight='fill' />
        </IconButton>
        <RecordAction />
        {text === 'on-phone' ? null : (
          <ProtoLink link='passage.download-offline' when={!online}>
            <IconButton
              disabled={text === 'downloading'}
              label={text === 'downloading' ? 'Downloading the text' : 'Download the text'}
              size='xl'
              variant='flat'
            >
              <ArrowDownIcon />
            </IconButton>
          </ProtoLink>
        )}
      </div>
      <span aria-hidden className='flex justify-center py-2'>
        <span className='h-1 w-9 rounded-full bg-fg-secondary' />
      </span>
    </div>
  );
}

/** The Resources card, docked at the bottom of the page, with a few previews in line. */
function ResourcesCard() {
  return (
    <div
      className='absolute inset-x-3 bottom-0 rounded-t-[24px] bg-bg-default shadow-floating'
      data-slot='resources-card'
    >
      <span aria-hidden className='flex justify-center pt-2'>
        <span className='h-1 w-9 rounded-full bg-fg-inactive' />
      </span>
      <div className='flex items-center gap-4 px-4 pt-2 pb-4'>
        <span className='flex flex-1 items-center gap-2'>
          <BooksIcon className='size-6 text-fg-secondary' />
          <span className='text-body text-fg-primary'>Resources</span>
        </span>
        <span aria-hidden className='flex gap-1'>
          {[0, 1, 2].map(index => (
            <span className='size-9 rounded-[8px] bg-surface-sunken' key={index} />
          ))}
        </span>
      </div>
    </div>
  );
}

/** After Fluent Mobile Next's passage page, closed: the dark hero over the page, Resources docked. */
export function PassageScreen() {
  const text = useText();
  return (
    <NextScreen className='pb-0' dock={<ResourcesCard />}>
      <ColorModeScope className='bg-bg-default pb-2 text-fg-primary' mode='canvas'>
        <header className='relative flex items-center justify-between gap-3 px-5 py-3'>
          <BackButton variant='flat' />
          <h1
            className={cn(
              'absolute inset-x-[80px] truncate text-center text-overline text-fg-primary'
            )}
          >
            {passage.title}
          </h1>
          <SyncCloud variant='flat' />
        </header>
        <Script text={text} />
        <Actions text={text} />
      </ColorModeScope>
    </NextScreen>
  );
}
